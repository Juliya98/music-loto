import { clubCards } from "./clubCards";
import { Pocket } from "./Ticket";
import { Source } from "./Source";
import { playlistLink } from "./external";
import { clubSetup, uniqueId } from "./model";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  LayoutGrid,
  Layers,
  FolderHeart,
  CircleHelp,
  Plus,
  Play,
  Download,
  SlidersHorizontal,
  Sparkles,
  Music2,
  Users,
  Clock3,
  ArrowLeft,
  Search,
  Heart,
  Ticket,
  ChevronRight,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { themes, shuffle, library, demo } from "./game";
import {
  setup,
  create,
  probe,
  url,
  read,
  save,
  type Setup,
  type Game,
} from "./model";
import { Host, TV } from "./Host";
import { Join } from "./Room";
import { Rules } from "./Rules";
import { Print } from "./Print";
import { Library } from "./Library";
const labels = ["Все игры", "Генератор карточек", "Мои игры", "Правила игры"];
const descriptions = [
  "Зимние мелодии для праздничного вечера",
  "Синтезаторы и сияние диско",
  "Танцы под любимые кассеты",
  "Поп и R&B эпохи MTV",
  "Главные танцполы десятилетия",
  "Русскоязычные хиты последних лет · ANNA ASTI, Zivert, Ваня Дмитриенко",
  "Знакомые припевы",
  "Гитарные гимны",
  "Зарубежные хиты и танцевальная поп-музыка · Dua Lipa, Sabrina Carpenter, David Guetta",
  "Мелодии с экрана",
  "Поём вместе",
  "Встреча разных эпох",
  "Для гостей от 25 до 55 лет · от ABBA и «Браво» до Мари Краймбрери",
  "Для детей и взрослых",
  "Соберите свой плейлист",
];
function App() {
  const [page, go] = useState(
      location.hash === "#tv"
        ? 9
        : location.hash.startsWith("#join")
          ? 8
          : read("page", 0),
    ),
    [p, P] = useState<Setup>(() => read("draft", setup())),
    [pack, B] = useState<Game | null>(() => read("pack", null)),
    [game, G] = useState<Game | null>(() => read("game", null)),
    [mine, M] = useState<Setup[]>(() => read("mine", [])),
    [likes, L] = useState<number[]>(read("likes", [])),
    [search, Q] = useState(""),
    [filter, F] = useState(0),
    [busy, H] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (page < 8) save("page", page);
  }, [page]);
  function edit(v: Partial<Setup>) {
    const a = { ...p, ...v };
    P(a);
    save("draft", a);
    const unchanged =
      a.songs.length === p.songs.length &&
      a.songs.every(
        (song, i) =>
          song.id === p.songs[i].id &&
          song.title === p.songs[i].title &&
          (!p.songs[i].artist || song.artist === p.songs[i].artist),
      );
    if (
      pack &&
      unchanged &&
      Object.keys(v).every((k) =>
        ["settings", "per", "songs", "external", "playlist"].includes(k),
      )
    ) {
      const b = { ...pack, ...v };
      B(b);
      save("pack", b);
    } else {
      B(null);
      save("pack", null);
    }
  }
  function prepare(a: Setup) {
    try {
      if (!a.name.trim() || a.songs.some((x) => !x.title.trim()))
        throw Error("Введите названия");
      if (
        new Set(
          a.songs.map((x) =>
            (x.title.trim() + "|" + x.artist.trim()).toLowerCase(),
          ),
        ).size !== a.songs.length
      )
        throw Error("Есть повторяющиеся песни");
      const b = create(a);
      B(b);
      save("pack", b);
      return b;
    } catch (e) {
      alert((e as Error).message);
    }
  }
  function session(g: Game | null) {
    G(g);
    save("game", g);
  }
  async function launch(a = p, b = pack) {
    if (game && !confirm("Заменить текущую игру новой?")) return;
    const g = b || prepare(a);
    if (!g) return;
    H(true);
    try {
      if (a.settings.min > a.size ** 2 && a.settings.rule === 4)
        throw Error("Слишком много клеток для победы");
      if (a.external && a.playlist && !playlistLink(a.playlist))
        throw Error("Исправьте ссылку на плейлист или очистите поле");
      if (!a.external)
        for (const x of a.songs) {
          if (!x.source) throw Error("Нет аудио: " + x.title);
          if (!x.source.startsWith("./demo/")) {
            const u = await url(x);
            await probe(u);
            URL.revokeObjectURL(u);
          }
          const start = x.start || a.settings.offset;
          if (
            a.settings.seconds &&
            ((x.duration && start >= x.duration) || (x.end && x.end <= start))
          )
            throw Error("Проверьте фрагмент: " + x.title);
        }
      session({
        ...g,
        external: a.external,
        playlist: a.external ? playlistLink(a.playlist) : "",
        queue: shuffle(a.songs),
        settings: a.settings,
        reveal: !a.external && !a.settings.guess,
        ticketId: g.ticketId || g.id,
        id: uniqueId(),
      });
      go(6);
    } catch (e) {
      alert((e as Error).message);
      go(1);
    } finally {
      H(false);
    }
  }
  function preset() {
    const a = clubSetup();
    const fixed = {
      ...create(a),
      ticketId: "club2027set1",
      pack: clubCards.map((row) => Array.from(row, (i) => "club" + i)),
    };
    edit(a);
    B(fixed);
    save("pack", fixed);
    go(1);
  }
  useEffect(() => {
    if (location.hash === "#club20") {
      history.replaceState(null, "", location.pathname);
      preset();
    }
  }, []);
  function demoSetup() {
    const a = {
      ...setup(0),
      name: "Демо · проверка звука",
      songs: demo(0),
      settings: { ...setup(0).settings, seconds: 10 },
    };
    edit(a);
    go(1);
  }
  function pick(t: number, action = "edit") {
    const reuse =
      t === p.t && !p.songs.some((x) => x.source?.startsWith("./demo/"));
    const a = reuse ? p : setup(t),
      b = reuse ? pack : null;
    if (!reuse) edit(a);
    if (action === "play" && a.songs.every((s) => s.source)) launch(a, b);
    else {
      if (action === "print" && !b) prepare(a);
      go(1);
      if (action === "print")
        setTimeout(
          () =>
            document
              .querySelector(".preview")
              ?.scrollIntoView({ block: "center" }),
          80,
        );
    }
  }
  function nav(i: number) {
    if (location.hash) history.replaceState(null, "", location.pathname);
    go(i);
  }
  function tiles(ids: number[]) {
    return (
      <div className="tiles">
        {ids.map((t) => (
          <article key={t}>
            <button
              className="cover"
              style={{ backgroundImage: "url(./" + t + ".webp)" }}
              onClick={() => pick(t)}
            >
              <span className="tag">
                <Music2 />
                {library(t).length} песен
              </span>
              <strong>{themes[t]}</strong>
            </button>
            <button
              className="heart"
              aria-label="В избранное"
              onClick={() => {
                const l = likes.includes(t)
                  ? likes.filter((x) => x !== t)
                  : likes.concat(t);
                L(l);
                save("likes", l);
              }}
            >
              <Heart fill={likes.includes(t) ? "#ff6296" : "none"} />
            </button>
            <div className="row">
              <button onClick={() => pick(t, "play")}>
                <Play fill="currentColor" />
                Выбрать песни
              </button>
              <button
                aria-label="Скачать карточки"
                onClick={() => pick(t, "print")}
              >
                <Download />
              </button>
              <button aria-label="Настроить игру" onClick={() => pick(t)}>
                <SlidersHorizontal />
              </button>
            </div>
          </article>
        ))}
      </div>
    );
  }
  if (page === 9) return <TV />;
  const ids = themes
    .map((_, i) => i)
    .filter(
      (i) =>
        i > 0 &&
        i < 14 &&
        (!filter ||
          (filter === 1 ? i <= 4 : filter === 2 ? i > 4 && i <= 9 : i > 9)) &&
        (
          themes[i] +
          " " +
          descriptions[i] +
          " " +
          library(i)
            .map((s) => s.artist + " " + s.title)
            .join(" ")
        )
          .toLowerCase()
          .includes(search.toLowerCase()),
    );
  return (
    <>
      <header>
        <nav>
          <button className="brand" onClick={() => nav(0)}>
            <span>
              <AudioLines />
            </span>
            Музыкальное лото
          </button>
          <div className="links">
            {[LayoutGrid, Layers, FolderHeart, CircleHelp].map((Icon, i) => (
              <button
                key={i}
                className={page === i ? "active" : ""}
                onClick={() => nav(i)}
              >
                <Icon />
                {labels[i]}
              </button>
            ))}
          </div>
          <button className="primary create" onClick={() => pick(14)}>
            <Plus />
            Создать игру
          </button>
        </nav>
      </header>
      <main>
        {page !== 0 && (
          <button className="back" onClick={() => nav(0)}>
            <ArrowLeft />
            Все игры
          </button>
        )}
        {game && page !== 6 && (
          <button className="resume" onClick={() => nav(6)}>
            Продолжить · {game.name} <ChevronRight />
          </button>
        )}
        {page === 0 && (
          <>
            <div className="hero">
              <div className="snow" />
              <span className="badge">
                <Sparkles />
                Праздничная подборка
              </span>
              <h1>
                Новогоднее
                <br />
                музыкальное лото <em>2027</em>
              </h1>
              <div className="meta">
                <span>
                  <Music2 />
                  {library(0).length} песен
                </span>
                <span>
                  <Users />
                  2–300 игроков
                </span>
                <span>
                  <Clock3 />
                  20 с / трек
                </span>
              </div>
              <div className="row">
                <button
                  className="gold"
                  disabled={busy}
                  onClick={() => pick(0, "play")}
                >
                  <Play fill="currentColor" />
                  Выбрать песни
                </button>
                <button onClick={() => pick(0, "print")}>
                  <Download />
                  Скачать карточки
                </button>
                <button title="Настроить игру" onClick={() => pick(0)}>
                  <SlidersHorizontal />
                </button>
              </div>
            </div>
            <div className="toolbar">
              <h2>Все игры</h2>
              <div className="filters">
                {["Все", "По десятилетиям", "Жанры", "Для праздника"].map(
                  (x, i) => (
                    <button
                      key={x}
                      className={filter === i ? "chosen" : ""}
                      onClick={() => F(i)}
                    >
                      {x}
                    </button>
                  ),
                )}
              </div>
              <label className="search">
                <Search />
                <input
                  placeholder="Поиск игр"
                  value={search}
                  onChange={(e) => Q(e.target.value)}
                />
              </label>
            </div>
            <div className="night">
              <div>
                <b>Ночной танцпол</b>
                <div>9 оригинальных треков · 3 × 3 · без загрузки</div>
              </div>
              <button
                onClick={() => {
                  if (p.songs[0]?.id !== "club0") {
                    preset();
                    return;
                  }
                  go(1);
                }}
              >
                <Play fill="currentColor" />
                Открыть игру
              </button>
            </div>
            <div className="row intro">
              <span>
                Играйте дома с Яндекс Музыкой или загрузите свои записи.
              </span>
              <button onClick={demoSetup}>Демо без загрузки</button>
            </div>
            {ids.length ? (
              tiles(
                [5, 2, 3, 8, 12, 1, 4, 6, 7, 9, 10, 11, 13].filter((i) =>
                  ids.includes(i),
                ),
              )
            ) : (
              <p>Игр не найдено</p>
            )}
            <section className="row">
              <Ticket />
              Есть код комнаты?
              <button onClick={() => go(8)}>Войти в игру</button>
            </section>
          </>
        )}
        {page === 1 && (
          <>
            <h1>{p.name}</h1>
            {p.songs[0]?.id === "club0" && (
              <p>
                {pack?.ticketId === "club2027set1" ? (
                  "Стандартный комплект · 20 билетов"
                ) : (
                  <button onClick={preset}>
                    Вернуть стандартные 20 билетов
                  </button>
                )}
              </p>
            )}
            <p>
              {p.songs[0]?.id === "club0"
                ? "Мини-игра · 9 инструментальных треков по 24 секунды. Рекомендуем играть на одну или две линии."
                : p.songs.some((s) => s.source?.startsWith("./demo/"))
                  ? "Оригинальные фрагменты для проверки плеера"
                  : descriptions[p.t]}
            </p>
            {!p.songs.some((x) => x.source?.startsWith("./demo/")) && (
              <Source key={p.t} p={p} edit={edit} />
            )}
            {!p.external &&
              (!p.songs.length || p.songs.some((s) => !s.source)) && (
                <div className="row intro">
                  <span>
                    Аудио: {p.songs.filter((s) => s.source).length} из{" "}
                    {p.songs.length} · для поля {p.size} × {p.size} нужно
                    минимум {p.size ** 2}
                  </span>
                  <button
                    className="primary"
                    onClick={() =>
                      document
                        .querySelector<HTMLInputElement>("input[multiple]")
                        ?.click()
                    }
                  >
                    Добавить файлы
                  </button>
                  <button
                    onClick={() =>
                      document
                        .querySelector(".tracks")
                        ?.scrollIntoView({ block: "center" })
                    }
                  >
                    Список песен
                  </button>
                </div>
              )}
            <div className="row">
              <button
                className="primary"
                disabled={busy}
                onClick={() => launch()}
              >
                <Play />
                Начать игру
              </button>
              <button
                onClick={() => {
                  const a = [p, ...mine.filter((x) => x.name !== p.name)];
                  M(a);
                  save("mine", a);
                  go(2);
                }}
              >
                Сохранить в мои игры
              </button>
            </div>
            <div className="columns">
              <div>
                <section>
                  <h2>Генератор карточек</h2>
                  <label>
                    Подборка
                    <select
                      value={p.t}
                      onChange={(e) => edit(setup(+e.target.value))}
                    >
                      {themes.map((t, i) => (
                        <option key={t} value={i}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Мероприятие
                    <input
                      value={p.name}
                      onChange={(e) => edit({ name: e.target.value })}
                    />
                  </label>
                  <label>
                    Количество
                    <input
                      type="number"
                      min={1}
                      max={300}
                      value={p.count}
                      onChange={(e) => edit({ count: +e.target.value })}
                    />
                  </label>
                  <label>
                    Поле
                    <select
                      value={p.size}
                      onChange={(e) => edit({ size: +e.target.value })}
                    >
                      {[3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} × {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Оформление
                    <select
                      value={p.style}
                      onChange={(e) => edit({ style: e.target.value })}
                    >
                      {["Праздничный", "Фиолетовый", "Монохром"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    На листе A4
                    <select
                      value={p.per}
                      onChange={(e) => edit({ per: +e.target.value })}
                    >
                      {[1, 2, 4].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={p.artist}
                      onChange={() => edit({ artist: !p.artist })}
                    />
                    Показывать исполнителей
                  </label>
                  <label>
                    Логотип
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const img = new Image();
                          img.onload = () => {
                            const c = document.createElement("canvas");
                            c.width = c.height = 200;
                            c.getContext("2d")!.drawImage(img, 0, 0, 200, 200);
                            edit({ logo: c.toDataURL("image/webp") });
                            URL.revokeObjectURL(img.src);
                          };
                          img.src = URL.createObjectURL(f);
                        }
                      }}
                    />
                  </label>
                  <button className="primary" onClick={() => prepare(p)}>
                    {pack ? "Новый комплект" : "Сгенерировать карточки"}
                  </button>
                </section>
              </div>
              <div>
                {pack && <Print key={pack.id} g={pack} />}
                <Library key={p.t} p={p} edit={edit} />
                <Rules
                  external={p.external}
                  s={p.settings}
                  change={(settings) => edit({ settings })}
                />
              </div>
            </div>
          </>
        )}
        {page === 2 && (
          <>
            <h1>Мои игры</h1>
            {mine.map((x) => (
              <section className="row" key={x.name}>
                {x.name}
                <button
                  onClick={() => {
                    edit(x);
                    go(1);
                  }}
                >
                  Открыть
                </button>
                <button
                  onClick={() => {
                    const a = mine.filter((v) => v !== x);
                    M(a);
                    save("mine", a);
                  }}
                >
                  Удалить
                </button>
              </section>
            ))}
            <h2>Избранное</h2>
            {likes.length ? (
              tiles(likes)
            ) : (
              <p>Нажмите на сердце на обложке, чтобы добавить игру.</p>
            )}
            <button onClick={() => go(8)}>Войти по коду</button>
          </>
        )}
        {page === 3 && (
          <section>
            <h1>Как играть</h1>
            <h2>1. Выберите музыку</h2>
            <p>
              Для дома выберите Яндекс Музыку и вручную подтверждайте сыгранные
              песни. Для автоматической игры добавьте свои записи. В «Угадай
              мелодию» название скрыто до конца фрагмента.
            </p>
            <h2>2. Раздайте карточки</h2>
            <p>
              Создайте комплект и распечатайте PDF. Не меняйте его после печати.
              Для игры на телефонах раздайте каждому свой QR-код с билета или из
              раздела «Электронная карточка». Один номер — одному игроку.
            </p>
            <h2>3. Слушайте и отмечайте</h2>
            <p>
              Зачеркните название, когда услышите песню. Закройте линию, две
              линии, углы или всё поле по правилам ведущего. В многоэтапной игре
              сохраняйте отметки.
            </p>
            <h2>4. Объявите ЛОТО!</h2>
            <p>
              Назовите номер билета или отправьте заявку с телефона. Ведущий
              может проверить несколько победителей до завершения раунда.
            </p>
            <button className="primary" onClick={() => go(8)}>
              Войти по коду
            </button>
          </section>
        )}
        {page === 6 && game && (
          <Host
            key={game.id}
            g={game}
            update={(v) => {
              G((prev) => {
                const a = { ...prev!, ...v };
                save("game", a);
                return a;
              });
            }}
            finish={() => {
              session(null);
              go(0);
            }}
          />
        )}
        {page === 8 && <Join />}
      </main>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
function renderPage() {
  root.render(
    location.hash.startsWith("#card/") ? (
      <Pocket key={location.hash} />
    ) : (
      <App />
    ),
  );
}
window.addEventListener("hashchange", renderPage);
renderPage();
