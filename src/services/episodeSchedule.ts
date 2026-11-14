import type { Show } from "@/types/Show";
import { getShowDetails, getSeasonDetails, type TMDbEpisode } from "@/services/tmdbApi";
import type { QueryClient } from "@tanstack/react-query";
import { seasonFinaleDate } from "@/utils/episodeSchedule";

export const seasonEpisodeQueryKey = (tmdbId: number, seasonNumber: number) => ["seasonEpisodes", tmdbId, seasonNumber] as const;
export const EPISODE_STALE_TIME = 1000 * 60 * 30;

export async function fetchSeasonEpisodes(tmdbId: number, seasonNumber: number): Promise<TMDbEpisode[]> {
  const data = await getSeasonDetails(tmdbId, seasonNumber);
  if (!data || !Array.isArray(data.episodes)) throw new Error("Episode dates are unavailable");
  return data.episodes;
}

// Bound requests across large libraries rather than launching every TMDb call at once.
let active = 0;
const waiting: (() => void)[] = [];
async function limited<T>(task: () => Promise<T>): Promise<T> {
  if (active >= 4) await new Promise<void>(resolve => waiting.push(resolve));
  else active += 1;
  try { return await task(); }
  finally {
    const next = waiting.shift();
    if (next) next();
    else active -= 1;
  }
}

export async function fetchShowSchedule(show: Show, queryClient: QueryClient) {
  const tmdbId = show.tmdbId;
  if (!tmdbId) return { episodes: [] as TMDbEpisode[], finaleDate: undefined as string | undefined };
  return limited(async () => {
    const details = await getShowDetails(tmdbId);
    if (!details) throw new Error("Show dates are unavailable");
    const seasons = details.seasons.filter(season => season.season_number > 0 && season.season_number >= (show.seasonNumber ?? 1));
    const episodes: TMDbEpisode[] = [];
    let finaleDate: string | undefined;
    const finaleSeason = show.nextSeasonAirDate ? details.next_episode_to_air?.season_number ?? show.seasonNumber : show.seasonNumber;
    for (const season of seasons) {
      const seasonEpisodes = await queryClient.fetchQuery({
        queryKey: seasonEpisodeQueryKey(tmdbId, season.season_number),
        queryFn: () => fetchSeasonEpisodes(tmdbId, season.season_number),
        staleTime: EPISODE_STALE_TIME,
      });
      episodes.push(...seasonEpisodes);
      if (season.season_number === finaleSeason) finaleDate = seasonFinaleDate(seasonEpisodes, season.episode_count);
    }
    return { episodes, finaleDate };
  });
}