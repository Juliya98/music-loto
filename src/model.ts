import { cards, defaults, library, shuffle, themes, type Song } from "./game";
import { get } from "idb-keyval";
export function setup(t = 0) {
  return {
    t,
    external: false,
    playlist: "",
    name: themes[t],
    songs: library(t),
    known: library(t),
    size: 3,
    count: 20,
    style: t ? "Фиолетовый" : "Праздничный",
    artist: true,
    per: 2,
    logo: "",
    settings: { ...defaults, seconds: 20 },
  };
}
export type Setup = ReturnType<typeof setup>;
export function create(p: Setup) {
  return {
    ...p,
    pack: cards(p.songs, p.size, p.count),
    queue: shuffle(p.songs),
    index: 0,
    round: 0,
    heard: [] as string[],
    prizes: [] as string[],
    reveal: !p.settings.guess,
    ticketId: uniqueId(),
    id: uniqueId(),
  };
}
export type Game = ReturnType<typeof create>;
export async function url(song: Song) {
  if (!song.source) throw Error("Добавьте аудио");
  if (song.source.startsWith("./demo/")) return song.source;
  const f = await get(song.source);
  if (!f) throw Error("Файл недоступен");
  return URL.createObjectURL(f);
}
export function probe(src: string) {
  return new Promise<number>((resolve, reject) => {
    const a = new Audio();
    a.onloadedmetadata = () => resolve(a.duration);
    a.onerror = () => reject(Error("Не удалось прочитать аудио"));
    a.src = src;
  });
}
export function read<T>(key: string, fallback: T): T {
  return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    alert("Нет места для сохранения. Уменьшите логотип или комплект.");
  }
}
export function uniqueId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}
export function clubSetup() {
  const base = setup(14);
  return {
    ...base,
    name: "Ночной танцпол",
    songs: [
      "Зеркальный шар",
      "Неоновый рассвет",
      "Лунная волна",
      "Пульс города",
      "Высота",
      "Тёплый ветер",
      "После полуночи",
      "Электричество",
      "На орбите",
    ].map((title, i) => ({
      id: "club" + i,
      title,
      artist: "Loto Studio",
      category: "Ночной танцпол",
      source: "./demo/club/" + i + ".mp3",
      duration: 24,
    })),
    settings: { ...base.settings, seconds: 0 },
  };
}
