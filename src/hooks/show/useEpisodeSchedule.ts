import { useQueries, useQueryClient } from "@tanstack/react-query";
import type { Show } from "@/types/Show";
import { fetchShowSchedule, EPISODE_STALE_TIME } from "@/services/episodeSchedule";
import { groupUpcomingEpisodes } from "@/utils/episodeSchedule";

export function useEpisodeSchedule(shows: Show[]) {
  const queryClient = useQueryClient();
  const queries = useQueries({ queries: shows.map(show => ({
    queryKey: ["episodeSchedule", show.tmdbId, show.seasonNumber, show.nextSeasonAirDate, show.releasedEpisodes, show.totalEpisodes],
    queryFn: () => fetchShowSchedule(show, queryClient),
    enabled: Boolean(show.tmdbId),
    staleTime: EPISODE_STALE_TIME,
    refetchInterval: EPISODE_STALE_TIME,
    retry: 1,
  })) });
  const entries = shows.flatMap((show, index) => (queries[index]?.data?.episodes ?? []).map(episode => ({ show, episode })));
  const finaleDates = new Map(shows.map((show, index) => [show.id, queries[index]?.data?.finaleDate]));
  return {
    groups: groupUpcomingEpisodes(entries),
    finaleDates,
    isLoading: queries.some(query => query.isLoading),
    hasError: queries.some(query => query.isError),
    retry: () => { queries.filter(query => query.isError).forEach(query => void query.refetch()); },
  };
}