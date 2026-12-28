import { uniqueId } from "./model";
import { useState } from "react";
import Papa from "papaparse";
import { set } from "idb-keyval";
import { probe, url, type Setup } from "./model";
import { demo, groups, library, type Song } from "./game";
const key = (s: Song) =>
  s.title.trim().toLowerCase() + "|" + s.artist.trim().toLowerCase();
export function Library({
  p,
  edit,
}: {
  p: Setup;
  edit: (v: Partial<Setup>) => void;
}) {
  const [selected, choose] = useState(groups),
    [busy, wait] = useState(false),
    [src, play] = useState("");
  async function upload(files: File[], replace?: Song) {
    wait(true);
    const songs = p.songs.slice(),
      errors: string[] = [];
    for (const f of files) {
      try {
        let rows: Song[] = [];
        if (/\.csv$/i.test(f.name)) {
          rows = Papa.parse<Record<string, string>>(await f.text(), {
            header: true,
            skipEmptyLines: true,
          }).data.map((r) => ({
            id: uniqueId(),
            title: r.title || r["Название"],
            artist: r.artist || r["Исполнитель"] || "",
            year: r.year,
            genre: r.genre,
            category: r.category || "CSV",
          }));
        } else {
          const u = URL.createObjectURL(f),
            duration = await probe(u);
          URL.revokeObjectURL(u);
          const source = uniqueId();
          await set(source, f);
          const parts = f.name.replace(/\.[^.]+$/, "").split(" - "),
            title = parts.pop()!;
          const match =
            replace ||
            songs.find(
              (s) => !s.source && s.title.toLowerCase() === title.toLowerCase(),
            );
          rows = [
            {
              ...match,
              id: match?.id || source,
              title: match?.title || title,
              artist: match?.artist || parts.join(" - "),
              source,
              duration,
              category: match?.category || "Моя музыка",
            },
          ];
        }
        for (const s of rows) {
          const i = songs.findIndex((x) => x.id === s.id);
          if (!s.title || songs.some((x) => x.id !== s.id && key(s) === key(x)))
            errors.push(s.title || f.name);
          else if (i >= 0) songs[i] = s;
          else songs.push(s);
        }
      } catch {
        errors.push(f.name);
      }
    }
    edit({ songs });
    wait(false);
    if (errors.length)
      alert("Дубликаты или повреждённые файлы: " + errors.join(", "));
  }
  return (
    <section>
      <h2>Музыка · {p.songs.length}</h2>
      {p.t !== 14 && (
        <details>
          <summary>Каталог хитов · требуется ваше аудио</summary>
          {!p.t &&
            groups.map((g) => (
              <label key={g}>
                <input
                  type="checkbox"
                  checked={selected.includes(g)}
                  onChange={() =>
                    choose(
                      selected.includes(g)
                        ? selected.filter((x) => g !== x)
                        : selected.concat(g),
                    )
                  }
                />
                {g}
              </label>
            ))}
          <div className="row">
            <button
              onClick={() =>
                edit({
                  songs: library(p.t).filter(
                    (s) => p.t || selected.includes(s.category),
                  ),
                })
              }
            >
              Выбрать хиты
            </button>
            <button onClick={() => edit({ songs: demo(p.t) })}>
              Вернуть демо
            </button>
          </div>
          <small>Выбор заменит текущий список.</small>
        </details>
      )}
      <label className="upload">
        {busy ? "Проверяем…" : "＋ Добавить аудио или CSV"}
        <input
          hidden
          disabled={busy}
          type="file"
          multiple
          accept="audio/*,.csv,.m4a"
          onChange={(e) => {
            upload(Array.from(e.target.files!));
            e.target.value = "";
          }}
        />
      </label>
      <small>
        Исполнитель - Название.mp3 или CSV с колонками title, artist. Файлы
        хранятся на устройстве.
      </small>
      {src && <audio controls autoPlay src={src} />}
      <div className="tracks">
        {p.songs.map((s, i) => (
          <details key={s.id}>
            <summary>
              {i + 1}. {s.title} ·{" "}
              {s.source ? s.artist || "Аудио" : "Нет аудио"}
            </summary>
            {(
              [
                "title",
                "artist",
                "year",
                "genre",
                "category",
                "start",
                "end",
              ] as const
            ).map((k, j) => (
              <label key={k}>
                {
                  [
                    "Название",
                    "Исполнитель",
                    "Год",
                    "Жанр",
                    "Категория",
                    "Начало, с",
                    "Конец, с",
                  ][j]
                }
                <input
                  value={s[k] ?? ""}
                  type={j > 4 ? "number" : "text"}
                  min="0"
                  onChange={(e) =>
                    edit({
                      songs: p.songs.map((x) =>
                        s === x
                          ? {
                              ...x,
                              [k]:
                                j > 4 ? Number(e.target.value) : e.target.value,
                            }
                          : x,
                      ),
                    })
                  }
                />
              </label>
            ))}
            <div className="row">
              {s.source && (
                <button onClick={async () => play(await url(s))}>
                  ▶ {Math.round(s.duration || 0)} с
                </button>
              )}
              <label className="upload">
                Заменить
                <input
                  hidden
                  type="file"
                  accept="audio/*"
                  onChange={(e) => upload(Array.from(e.target.files!), s)}
                />
              </label>
              <button
                onClick={() => edit({ songs: p.songs.filter((x) => x !== s) })}
              >
                Удалить
              </button>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
