import type { Song } from "./game";
export function playlistLink(raw: string) {
  try {
    const u = new URL(raw.trim());
    if (
      u.origin !== "https://music.yandex.ru" ||
      u.username ||
      u.password ||
      !/^\/(users\/[^/]+\/playlists\/\d+|playlists?\/[\w.-]+)\/?$/.test(
        u.pathname,
      )
    )
      return "";
    return u.origin + u.pathname;
  } catch {
    return "";
  }
}
export function lookup(song: Song) {
  return (
    "https://music.yandex.ru/search?text=" +
    encodeURIComponent((song.artist + " " + song.title).trim())
  );
}
export function parseTitles(input: string) {
  const seen = new Set<string>();
  return input.split(/\r?\n/).flatMap((line, i) => {
    const clean = line.trim().replace(/^\d+[.)]\s+/, "");
    const pair = clean.split(/\s+[-–—]\s+|\t+/);
    const artist = pair.length > 1 ? pair.shift()!.trim() : "",
      title = pair.join(" — ").trim();
    const key = (artist + "|" + title).toLowerCase();
    if (!title || seen.has(key)) return [];
    seen.add(key);
    return [{ id: "manual-" + i, title, artist, category: "Мой список" }];
  });
}
