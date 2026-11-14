import type { Show } from "../types/Show";
import type { TMDbEpisode } from "../services/tmdbApi";

export interface ScheduledEpisode {
  show: Show;
  episode: TMDbEpisode;
}

export function calendarDate(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function groupUpcomingEpisodes(entries: ScheduledEpisode[], today = calendarDate()) {
  const grouped = new Map<string, ScheduledEpisode[]>();
  const seen = new Set<string>();
  entries.filter(({ episode }) => episode.season_number > 0 && /^\d{4}-\d{2}-\d{2}$/.test(episode.air_date ?? "") && episode.air_date >= today)
    .sort((a, b) => a.episode.air_date.localeCompare(b.episode.air_date) || a.show.title.localeCompare(b.show.title) || a.episode.season_number - b.episode.season_number || a.episode.episode_number - b.episode.episode_number)
    .forEach(entry => {
      const key = `${entry.show.id}:${entry.episode.season_number}:${entry.episode.episode_number}`;
      if (seen.has(key)) return;
      seen.add(key);
      const rows = grouped.get(entry.episode.air_date) ?? [];
      rows.push(entry);
      grouped.set(entry.episode.air_date, rows);
    });
  return [...grouped.entries()];
}

export function seasonFinaleDate(episodes: TMDbEpisode[], expectedCount: number): string | undefined {
  if (expectedCount <= 0) return undefined;
  const finale = episodes.find(episode => episode.episode_number === expectedCount);
  return finale?.air_date && /^\d{4}-\d{2}-\d{2}$/.test(finale.air_date) ? finale.air_date : undefined;
}

export function formatEpisodeDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}