import { clubSetup } from "./model";
import { clubCards } from "./clubCards";
import { deflateSync, inflateSync, strToU8, strFromU8 } from "fflate";
import type { Game } from "./model";
import { library, demo } from "./game";
type Cell = [string, string];
type Ticket = { n: number; game: string; pack: string; cells: Cell[] };
export function ticketLink(g: Game, i: number, base: string) {
  if (g.ticketId === "club2027set1")
    return base.split("#")[0].split("?")[0] + "#card/night-" + (i + 1);
  const ids = g.pack[i];
  const songs = ids.map((id) => g.songs.find((s) => s.id === id)!);
  const t = songs.every((s) => s.source?.startsWith("./demo/")) ? -1 : g.t;
  const ref = t === -1 ? demo(0) : library(t);
  const indexes = songs.map((s) =>
    ref.findIndex((r) => s.title === r.title && s.artist === r.artist),
  );
  const raw = [
    1,
    i + 1,
    g.name.slice(0, 120),
    (g.ticketId || g.id).slice(0, 12),
    g.artist,
    t,
    indexes.includes(-1)
      ? songs.map((x) => [x.title, g.artist ? x.artist : ""])
      : indexes,
  ];
  return (
    base.split("#")[0].split("?")[0] +
    "#card/" +
    btoa(String.fromCharCode(...deflateSync(strToU8(JSON.stringify(raw)))))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "")
  );
}
export function parseTicket(hash: string): Ticket | null {
  try {
    if (/^#card\/night-([1-9]|1\d|20)$/.test(hash)) {
      const n = Number(hash.split("-")[1]),
        game = clubSetup();
      return {
        n,
        game: game.name,
        pack: "club2027set1",
        cells: Array.from(
          clubCards[n - 1],
          (i) => [game.songs[+i].title, game.songs[+i].artist] as Cell,
        ),
      };
    }
    if (!hash.startsWith("#card/") || hash.length > 32000) return null;
    const compressed = Uint8Array.from(
      atob(hash.slice(6).replaceAll("-", "+").replaceAll("_", "/")),
      (x) => x.charCodeAt(0),
    );
    const [version, n, game, pack, artists, t, items] = JSON.parse(
      strFromU8(inflateSync(compressed, { out: new Uint8Array(64000) })),
    );
    if (
      version !== 1 ||
      !Number.isInteger(n) ||
      n < 1 ||
      n > 300 ||
      typeof game !== "string" ||
      typeof pack !== "string" ||
      !Number.isInteger(t) ||
      t < -1 ||
      t > 14 ||
      !Array.isArray(items) ||
      ![9, 16, 25, 36].includes(items.length)
    )
      return null;
    const ref = t === -1 ? demo(0) : library(t);
    const cells = items.map((item: number | Cell) =>
      typeof item === "number"
        ? [ref[item].title, artists ? ref[item].artist : ""]
        : item,
    );
    if (
      !cells.every(
        (c) =>
          Array.isArray(c) &&
          c.length === 2 &&
          c.every((x) => typeof x === "string"),
      )
    )
      return null;
    return { n, game, pack, cells: cells as Cell[] };
  } catch {
    return null;
  }
}
