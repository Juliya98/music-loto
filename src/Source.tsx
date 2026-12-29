import { useState } from "react";
import {
  ExternalLink,
  AudioLines,
  Search,
  Check,
  ListMusic,
  FolderOpen,
} from "lucide-react";
import { playlistLink, lookup, parseTitles } from "./external";
import type { Game, Setup } from "./model";
export function Source({
  p,
  edit,
}: {
  p: Setup;
  edit: (v: Partial<Setup>) => void;
}) {
  const [lines, set] = useState("");
  const rows = parseTitles(lines),
    link = playlistLink(p.playlist || "");
  return (
    <section className="source">
      <h2>Где звучит музыка?</h2>
      <div className="modes">
        <button
          aria-pressed={!p.external}
          onClick={() => edit({ external: false })}
        >
          <FolderOpen />
          Свои файлы
        </button>
        <button
          aria-pressed={!!p.external}
          onClick={() => edit({ external: true })}
        >
          <AudioLines />
          Яндекс Музыка
        </button>
      </div>
      {p.external ? (
        <>
          <p>
            Для домашней игры. Музыка звучит в отдельной вкладке. Ведущий
            отмечает сыгранные песни, а лото проверяет карточки.
          </p>
          <div className="row">
            <label>
              Ссылка на плейлист (необязательно)
              <input
                placeholder="https://music.yandex.ru/…"
                type="url"
                value={p.playlist || ""}
                onChange={(e) => edit({ playlist: e.target.value })}
              />
            </label>
            <a
              href={link || "https://music.yandex.ru/"}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink />
              {link ? "Открыть плейлист" : "Проверить звук в Яндексе"}
            </a>
          </div>
          {p.playlist && !link && (
            <p role="alert">
              Проверьте ссылку на плейлист с music.yandex.ru или очистите поле.
            </p>
          )}
          <p>
            Ссылка открывает плеер. Список для карточек берётся из игры. Сверьте
            его с плейлистом перед печатью или вставьте свои названия.
          </p>
          <details open={p.songs.length === 0 || undefined}>
            <summary>Вставить список песен</summary>
            <label>
              По одной песне в строке
              <textarea
                rows={6}
                placeholder="Исполнитель — Название"
                value={lines}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <button
              disabled={!rows.length}
              onClick={() => {
                if (
                  !p.songs.length ||
                  confirm(
                    "Заменить текущий список и сбросить комплект карточек?",
                  )
                ) {
                  edit({ songs: rows });
                  set("");
                }
              }}
            >
              Использовать список · {rows.length}
            </button>
          </details>
          <small>
            Плюс предназначен для личного некоммерческого использования. Для
            мероприятий проверьте права на музыку.
          </small>
        </>
      ) : (
        <p>
          Плеер лото автоматически управляет фрагментами и ведёт историю. Файлы
          остаются в вашем браузере.
        </p>
      )}
    </section>
  );
}
export function Remote({
  g,
  update,
  next,
  toggle,
  playing,
  left,
}: {
  g: Game;
  update: (x: Partial<Game>) => void;
  next: () => void;
  toggle: () => void;
  playing: boolean;
  left: number;
}) {
  const [filter, Q] = useState("");
  const s = g.queue[g.index],
    heard = g.heard.includes(s.id),
    link = playlistLink(g.playlist);
  return (
    <>
      <div className="row">
        {link && (
          <a href={link} target="_blank" rel="noreferrer">
            <ListMusic />
            Плейлист
          </a>
        )}
        <a href={lookup(s)} target="_blank" rel="noreferrer">
          <Search />
          Найти в Яндекс Музыке
        </a>
      </div>
      {!heard && (
        <details>
          <summary>Звучит другая песня?</summary>
          <input
            aria-label="Найти в очереди"
            placeholder="Поиск по очереди"
            value={filter}
            onChange={(e) => Q(e.target.value)}
          />
          <div className="tracks">
            {g.queue
              .slice(g.index + 1)
              .filter((x) =>
                (x.title + " " + x.artist)
                  .toLowerCase()
                  .includes(filter.toLowerCase()),
              )
              .map((x) => (
                <button
                  key={x.id}
                  onClick={() => {
                    const queue = g.queue.slice(),
                      i = queue.indexOf(x);
                    queue[i] = s;
                    queue[g.index] = x;
                    update({ queue, reveal: false });
                  }}
                >
                  {x.artist} · {x.title}
                </button>
              ))}
          </div>
        </details>
      )}
      <p>
        {heard
          ? "Песня в истории. Остановите звук в Яндекс Музыке вручную."
          : "Запустите запись в Яндексе. Когда услышите песню, подтвердите её здесь."}
      </p>
      <div className="row">
        {!heard ? (
          <button
            className="gold"
            onClick={() => {
              toggle();
              update({ heard: [...g.heard, s.id], reveal: !g.settings.guess });
            }}
          >
            <Check />
            Песня звучит
          </button>
        ) : (
          <>
            {left > 0 && (
              <button onClick={toggle}>
                {playing ? "Пауза таймера" : "Продолжить таймер"} · {left} с
              </button>
            )}
            <button onClick={() => update({ reveal: !g.reveal })}>
              {g.reveal ? "Скрыть" : "Раскрыть ответ"}
            </button>
            {g.index + 1 < g.queue.length ? (
              <button className="primary" onClick={next}>
                Следующая песня
              </button>
            ) : (
              <b>Все песни сыграны</b>
            )}
          </>
        )}
      </div>
    </>
  );
}
