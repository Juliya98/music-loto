import { it, expect } from "vitest";
import { cards, wins, defaults, demo, shuffle } from "./game";
const songs = demo(0),
  c = "abcdefghi".split("");
it.each([3, 4, 5, 6])("300 unique cards of size %i", (n) => {
  const a = cards(songs, n, 300);
  expect(new Set(a.map((x) => JSON.stringify(x))).size).toBe(300);
  for (const card of a) {
    expect(new Set(card).size).toBe(n * n);
    expect(card.every((id) => songs.some((s) => s.id === id))).toBe(true);
  }
});
it("validates input", () => {
  expect(() => cards(songs.slice(0, 8), 3, 1)).toThrow();
  expect(() => cards(songs, 3, 301)).toThrow();
});
it("shuffle preserves each song once", () => {
  const q = shuffle(songs);
  expect(new Set(q)).toEqual(new Set(songs));
  expect(q).not.toEqual(songs);
});
it.each([
  [0, "abc"],
  [0, "adg"],
  [0, "aei"],
  [0, "ceg"],
  [1, "abcdef"],
  [2, "acgi"],
  [3, "abcdefghi"],
  [4, "abcde"],
  [5, "abc"],
] as const)("rule %i checks %s", (rule, ids) => {
  expect(wins(c, ids.split(""), { ...defaults, rule })).toBe(true);
  expect(wins(c, ids.slice(1).split(""), { ...defaults, rule })).toBe(false);
});
it("rejects disabled diagonal", () =>
  expect(wins(c, ["a", "e", "i"], { ...defaults, d: false })).toBe(false));
it("simultaneous winners and staged prizes", () => {
  for (const x of [c, c.slice().reverse()]) {
    expect(wins(x, c.slice(0, 6), { ...defaults, rule: 5 }, 1)).toBe(true);
    expect(wins(x, c.slice(0, 6), { ...defaults, rule: 5 }, 2)).toBe(false);
  }
});
import { library } from "./game";
it.each([2, 3, 5, 8, 12])(
  "curated theme %i has 50–100 unique attributed titles and no demo audio",
  (t) => {
    const songs = library(t);
    expect(songs.length).toBeGreaterThanOrEqual(50);
    expect(songs.length).toBeLessThanOrEqual(100);
    expect(songs.every((x) => x.title && x.artist && !x.source)).toBe(true);
    expect(new Set(songs.map((x) => x.title.toLowerCase())).size).toBe(
      songs.length,
    );
  },
);
import { playlistLink, parseTitles, lookup } from "./external";
it("accepts Yandex public playlist paths and removes query parameters", () => {
  expect(
    playlistLink(
      "https://music.yandex.ru/users/test/playlists/17?utm_source=abc",
    ),
  ).toBe("https://music.yandex.ru/users/test/playlists/17");
  expect(playlistLink("https://music.yandex.ru/playlists/lk.abc")).toBeTruthy();
  for (const x of [
    "https://music.yandex.ru.evil.org/playlists/1",
    "javascript:alert(1)",
    "http://music.yandex.ru/playlists/3",
  ])
    expect(playlistLink(x)).toBe("");
});
it("import deduplicates titles while retaining distinct artists", () => {
  const songs = parseTitles("1. Один — Хит\nОдин - Хит\nДва\tХит\n");
  expect(songs).toHaveLength(2);
  expect(new URL(lookup(songs[0])).searchParams.get("text")).toBe("Один Хит");
});
import { ticketLink, parseTicket } from "./ticket";
import { create, setup } from "./model";
it.each([3, 4, 5, 6])("phone and paper agree for size %i", (size) => {
  const g = create({ ...setup(5), size });
  const url = new URL(ticketLink(g, 1, "https://example.org/music-loto/"));
  expect(parseTicket(url.hash)?.cells).toEqual(
    g.pack[1].map((id) => {
      const s = g.songs.find((x) => x.id === id)!;
      return [s.title, s.artist];
    }),
  );
  expect(parseTicket("#card/invalid")).toBeNull();
});
