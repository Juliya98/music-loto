import { level, canonical } from "./audio";
import { uniqueId } from "./model";
import { useState } from "react";
import Papa from "papaparse";
import { set } from "idb-keyval";
import { probe, url, type Setup } from "./model";
import { groups, library, type Song } from "./game";
const key = (s: Song) => canonical(s.title) + "|" + canonical(s.artist);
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
  const ready = p.songs.filter((x) => x.source);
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
          const parts = f.name
              .replace(/\.[^.]+$/, "")
              .replace(/^\d{1,2}\.\s+/, "")
              .split(/\s+[-–—]\s+/),
            title = parts.pop()!;
          const byTitle = songs.filter(
            (s) => canonical(s.title) === canonical(title),
          );
          const match =
            replace ||
            byTitle.find(
              (s) =>
                parts.length &&
                canonical(s.artist) === canonical(parts.join(" - ")),
            ) ||
            (byTitle.length === 1 ? byTitle[0] : undefined);
          if (!replace && match?.source) {
            errors.push(f.name);
            continue;
          }
          await set(source, f);
          rows = [
            {
              ...match,
              id: match?.id || source,
              title: match?.title || title,
              artist: match?.artist || parts.join(" - "),
              source,
              duration,
              gain: await level(f),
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
          </div>
          <small>Выбор заменит текущий список.</small>
        </details>
      )}
      {!p.external && (
        <>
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
        </>
      )}
      <div className="row">
        {!p.external && ready.length > 0 && ready.length < p.songs.length && (
          <button
            disabled={ready.length < p.size ** 2}
            onClick={() => {
              if (
                confirm(
                  "Оставить только загруженные песни? Карточки нужно будет создать заново.",
                )
              )
                edit({ songs: ready });
            }}
          >
            Оставить с аудио ({ready.length})
          </button>
        )}
        {p.songs.length > 0 && (
          <button
            onClick={() => {
              const blob = new Blob(
                [
                  "\ufeff",
                  Papa.unparse(
                    p.songs.map(({ title, artist }) => ({ title, artist })),
                    { escapeFormulae: true },
                  ),
                ],
                { type: "text/csv;charset=utf-8" },
              );
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = p.name + ".csv";
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            }}
          >
            Скачать список CSV
          </button>
        )}
      </div>
      {!p.external && (
        <small>
          Откройте песню, чтобы выбрать начало припева в секундах. При загрузке
          громкие записи автоматически приглушаются.
        </small>
      )}
      {!p.external && src && <audio controls autoPlay src={src} />}
      <div className="tracks">
        {p.songs.map((s, i) => (
          <details key={s.id}>
            <summary>
              {i + 1}. {s.title} · {s.artist}
              {p.external ? "" : s.source ? " ✓" : " · Нет аудио"}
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
              <label hidden={p.external && j > 4} key={k}>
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
              {!p.external && s.source && (
                <button onClick={async () => play(await url(s))}>
                  ▶ {Math.round(s.duration || 0)} с
                </button>
              )}
              <label hidden={p.external} className="upload">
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
