import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LatestEpisode } from "@/types/Show";
import { fetchSeasonEpisodes, seasonEpisodeQueryKey, EPISODE_STALE_TIME } from "@/services/episodeSchedule";
import type { QueryClient } from "@tanstack/react-query";

export const latestEpisodeQueryKey = (
  tmdbId: number | undefined,
  seasonNumber: number | undefined
) => ["latestEpisode", tmdbId ?? null, seasonNumber ?? null] as const;

async function fetchLatestEpisode(
  tmdbId: number,
  seasonNumber: number,
  queryClient: QueryClient
): Promise<LatestEpisode | null> {
  const episodes = await queryClient.fetchQuery({
    queryKey: seasonEpisodeQueryKey(tmdbId, seasonNumber),
    queryFn: () => fetchSeasonEpisodes(tmdbId, seasonNumber),
    staleTime: EPISODE_STALE_TIME,
  });

  const today = new Date();
  const airedEpisodes =
    episodes.filter((episode) => {
      if (!episode.air_date) return false;
      return new Date(episode.air_date) <= today;
    }) || [];

  if (airedEpisodes.length === 0) {
    return null;
  }

  const latest = airedEpisodes.reduce((prev, current) =>
    current.episode_number > prev.episode_number ? current : prev
  );

  return {
    episodeNumber: latest.episode_number,
    name: latest.name,
    airDate: latest.air_date,
    overview: latest.overview,
  };
}

// Episodes rarely change, so keep results cached long enough that reopening a
// show's details renders instantly without a layout shift.
const STALE_TIME = 1000 * 60 * 30;
const GC_TIME = 1000 * 60 * 60;

export function useLatestEpisode(
  tmdbId: number | undefined,
  seasonNumber: number | undefined
) {
  const queryClient = useQueryClient();
  const {
    data,
    isLoading,
    error,
  } = useQuery({
    queryKey: latestEpisodeQueryKey(tmdbId, seasonNumber),
    queryFn: () => fetchLatestEpisode(tmdbId as number, seasonNumber as number, queryClient),
    enabled: !!tmdbId && !!seasonNumber,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });

  return {
    latestEpisode: data ?? null,
    isLoading,
    error: error ? (error as Error).message : null,
  };
}

/**
 * Returns a function that warms the latest-episode cache ahead of time (e.g. on
 * card hover/focus) so the detail modal has data ready and doesn't shift.
 */
export function usePrefetchLatestEpisode() {
  const queryClient = useQueryClient();

  return (tmdbId: number | undefined, seasonNumber: number | undefined) => {
    if (!tmdbId || !seasonNumber) return;
    queryClient.prefetchQuery({
      queryKey: latestEpisodeQueryKey(tmdbId, seasonNumber),
      queryFn: () => fetchLatestEpisode(tmdbId, seasonNumber, queryClient),
      staleTime: STALE_TIME,
      gcTime: GC_TIME,
    });
  };
}
