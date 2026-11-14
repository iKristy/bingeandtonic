import { CalendarDays, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Show } from "@/types/Show";
import { formatEpisodeDate, type ScheduledEpisode } from "@/utils/episodeSchedule";

interface UpcomingEpisodesProps {
  groups: [string, ScheduledEpisode[]][];
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
  onViewDetails: (show: Show) => void;
}

export default function UpcomingEpisodes({ groups, isLoading, hasError, onRetry, onViewDetails }: UpcomingEpisodesProps) {
  return <div className="space-y-8">
    {isLoading && <p role="status" className="py-4 text-muted-foreground">Loading episode dates...</p>}
    {hasError && <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
      <p>Some episode dates couldn’t be loaded.</p><Button variant="outline" size="md" onClick={onRetry}>Try again</Button>
    </div>}
    {!isLoading && !hasError && groups.length === 0 && <p className="py-12 text-center text-muted-foreground">No upcoming episode dates announced for your shows.</p>}
    {groups.map(([date, entries]) => <section key={date}>
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold"><CalendarDays className="h-4 w-4 text-primary" /><time dateTime={date}>{formatEpisodeDate(date)}</time></h2>
      <div className="divide-y divide-border border-y border-border">
        {entries.map(({ show, episode }) => <Button
          key={`${show.id}:${episode.season_number}:${episode.episode_number}`}
          variant="ghost"
          onClick={() => onViewDetails(show)}
          aria-label={`View ${show.title}, season ${episode.season_number} episode ${episode.episode_number}: ${episode.name}`}
          className="h-auto min-h-20 w-full justify-start gap-3 whitespace-normal rounded-none px-2 py-3 text-left sm:gap-5"
        >
          <img src={show.imageUrl} alt="" className="h-14 w-10 shrink-0 rounded-sm object-cover" />
          <span className="grid min-w-0 flex-1 gap-1 sm:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] sm:items-center sm:gap-4">
            <span className="break-words font-semibold">{show.title}</span>
            <span className="text-xs text-muted-foreground sm:text-sm">S{episode.season_number} · E{episode.episode_number}</span>
            <span className="break-words text-sm text-muted-foreground">{episode.name || "Episode name not announced"}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Button>)}
      </div>
    </section>)}
  </div>;
}