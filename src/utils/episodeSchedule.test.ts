import { describe, expect, test } from "bun:test";
import { groupUpcomingEpisodes, seasonFinaleDate } from "./episodeSchedule";
import type { TMDbEpisode } from "../services/tmdbApi";
import type { Show } from "../types/Show";

const show: Show = { id: "one", title: "My show", imageUrl: "", totalEpisodes: 3, releasedEpisodes: 1, status: "waiting" };
const episode = (number: number, date: string, season = 2): TMDbEpisode => ({ id: number, name: `Episode ${number}`, air_date: date, season_number: season, episode_number: number, overview: "", runtime: 40, still_path: null });
describe("upcoming episode dates", () => {
  test("groups episodes by air date, soonest first", () => {
    const groups = groupUpcomingEpisodes([episode(3, "2026-11-20"), episode(2, "2026-11-15"), episode(4, "2026-11-20")].map(episode => ({ show, episode })), "2026-11-14");
    expect(groups.map(([date]) => date)).toEqual(["2026-11-15", "2026-11-20"]);
    expect(groups[1]?.[1].map(row => row.episode.episode_number)).toEqual([3, 4]);
  });
  test("includes today's episodes but excludes past, unknown dates and specials", () => {
    const groups = groupUpcomingEpisodes([episode(1, "2026-11-13"), episode(2, "2026-11-14"), episode(3, ""), episode(4, "2026-11-15", 0)].map(episode => ({ show, episode })), "2026-11-14");
    expect(groups.flatMap(([, rows]) => rows.map(row => row.episode.episode_number))).toEqual([2]);
  });
  test("retains watched shows in the user's upcoming list", () => {
    expect(groupUpcomingEpisodes([{ show: { ...show, watched: true }, episode: episode(2, "2026-11-15") }], "2026-11-14")[0]?.[1][0]?.show.id).toBe("one");
  });
  test("only uses the final season episode's known date for a finale", () => {
    expect(seasonFinaleDate([episode(2, "2026-11-15"), episode(3, "2026-11-20")], 3)).toBe("2026-11-20");
    expect(seasonFinaleDate([episode(2, "2026-11-15"), episode(3, "")], 3)).toBeUndefined();
    expect(seasonFinaleDate([episode(2, "2026-11-15")], 3)).toBeUndefined();
  });
});