import { Remote } from "./Source";
import { useEffect, useRef, useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Maximize,
  Monitor,
  Volume2,
} from "lucide-react";
import confetti from "canvas-confetti";
import { wins, rules } from "./game";
import { read, save, url, type Game } from "./model";
import { Print } from "./Print";
import { Room } from "./Room";
import { Rules } from "./Rules";
function burst() {
  confetti({
    particleCount: 180,
    spread: 115,
    colors: ["#ffd469", "#fff", "#ba66ff", "#ea3057"],
  });
}
const blank = {
  name: "",
  round: "",
  song: "",
  artist: "",
  timer: 0,
  progress: "",
  winner: "",
  playing: false,
};
export function TV() {
  const [a, set] = useState(read("screen", blank));
  useEffect(() => {
    const f = () => set(read("screen", blank));
    window.addEventListener("storage", f);
    return () => window.removeEventListener("storage", f);
  }, []);
  useEffect(() => {
    if (a.winner) burst();
  }, [a.winner]);
  return (
    <div
      className="tv"
      onDoubleClick={() => document.documentElement.requestFullscreen()}
    >
      <h2>{a.name}</h2>
      <p>
        {a.round} · {a.progress}
      </p>
      <div className={"wave " + (a.playing ? "on" : "")}>
        {Array.from({ length: 29 }, (_, i) => (
          <i key={i} style={{ animationDelay: -i * 0.37 + "s" }} />
        ))}
      </div>
      <h1>{a.winner || a.song || "Угадай мелодию"}</h1>
      <h2>{!a.winner && a.artist}</h2>
      {a.timer > 0 && <h1>{a.timer} с</h1>}
    </div>
  );
}
export function Host({
  g,
  update,
  finish,
}: {
  g: Game;
  update: (v: Partial<Game>) => void;
  finish: () => void;
}) {
  const audio = useRef<HTMLAudioElement>(null),
    [playing, P] = useState(false),
    [time, T] = useState(0),
    [duration, D] = useState(0),
    [volume, V] = useState(read("volume", 0.85)),
    [error, E] = useState(""),
    [num, N] = useState(1),
    [msg, S] = useState(""),
    [winner, W] = useState(""),
    done = useRef(false),
    timer = useRef<number>(0);
  const s = g.settings,
    song = g.queue[g.index],
    start = !g.external && s.seconds ? song.start || s.offset : 0,
    end = g.external
      ? s.seconds
      : Math.min(
          duration || song.duration || 0,
          s.seconds
            ? Math.min(song.end || Infinity, start + s.seconds)
            : Infinity,
        );
  const round =
      "Раунд " +
      (g.round + 1) +
      " · " +
      rules[s.rule === 5 ? [0, 1, 3][g.round] : s.rule],
    progress = g.index + 1 + " / " + g.queue.length;
  function play() {
    clearTimeout(timer.current);
    const a = audio.current!;
    if (done.current || a.currentTime < start || a.currentTime >= end)
      a.currentTime = start;
    done.current = false;
    E("");
    a.volume = volume * (song.gain ?? 1);
    a.play().catch(() => E("Нажмите ▶ для запуска или проверьте файл"));
  }
  useEffect(() => {
    if (g.external) return;
    let alive = true,
      src = "";
    const a = audio.current!;
    P(false);
    T(start);
    D(0);
    E("");
    done.current = false;
    url(song)
      .then((u) => {
        if (!alive) return;
        src = u;
        a.src = u;
        a.onloadedmetadata = () => {
          D(a.duration);
          if (start >= a.duration) return E("Старт позже конца записи");
          const resume = read("position" + g.id, { index: -1, time: 0 });
          a.currentTime =
            resume.index === g.index ? Math.max(start, resume.time) : start;
          if (resume.index !== g.index) play();
        };
      })
      .catch(() => E("Не найден файл"));
    return () => {
      clearTimeout(timer.current);
      alive = false;
      a.onloadedmetadata = null;
      a.pause();
      if (src.startsWith("blob:")) URL.revokeObjectURL(src);
    };
  }, [song.id]);
  useEffect(() => {
    save("screen", {
      name: g.name,
      round,
      progress,
      timer: Math.max(0, Math.ceil(end - time)),
      song: g.reveal ? song.title : "",
      artist: g.reveal ? song.artist : "",
      winner,
      playing,
    });
  }, [time, g, winner, playing, end]);
  useEffect(() => {
    if (!g.external || !playing || !s.seconds) return;
    const base = performance.now() - time * 1000;
    const interval = window.setInterval(() => {
      const now = (performance.now() - base) / 1000;
      T(Math.min(now, s.seconds));
      if (now >= s.seconds) {
        clearInterval(interval);
        P(false);
        update({ reveal: true });
      }
    }, 200);
    return () => clearInterval(interval);
  }, [playing, s.seconds, g.external, song.id]);
  function next() {
    clearTimeout(timer.current);
    if (g.index + 1 >= g.queue.length) return;
    audio.current?.pause();
    W("");
    S("");
    if (g.external) {
      P(false);
      T(0);
    }
    update({ index: g.index + 1, reveal: !g.external && !s.guess });
  }
  function stop() {
    if (done.current) return;
    done.current = true;
    audio.current?.pause();
    update({ reveal: true });
    if (s.auto && g.index + 1 < g.queue.length)
      timer.current = window.setTimeout(
        () => {
          if (done.current && audio.current) next();
        },
        s.guess ? 2500 : 250,
      );
  }
  function check(i: number, name = "") {
    if (!g.pack[i] || !wins(g.pack[i], g.heard, s, g.round))
      return S("Условие пока не выполнено");
    clearTimeout(timer.current);
    const title = "Раунд " + (g.round + 1) + " · № " + (i + 1);
    if (g.prizes.some((p) => p.split(" — ")[0] === title))
      return S("Победа уже учтена");
    audio.current?.pause();
    done.current = false;
    S("ЛОТО! " + title);
    if (g.external) P(false);
    W("ЛОТО! № " + (i + 1) + " " + name);
    burst();
    update({ prizes: g.prizes.concat(title + (name ? " — " + name : "")) });
  }
  return (
    <>
      <div className="row">
        <h2>{g.name}</h2>
        <button onClick={() => window.open("#tv", "loto-tv")}>
          <Monitor />
          Экран гостей
        </button>
        <button
          aria-label="Полный экран"
          onClick={() =>
            document.fullscreenElement
              ? document.exitFullscreen()
              : document.documentElement.requestFullscreen()
          }
        >
          <Maximize />
        </button>
      </div>
      <div className="columns">
        <div>
          <section className={g.t === 0 ? "holiday" : ""}>
            <b>{round}</b>
            <p>
              {progress} · Осталось {g.queue.length - 1 - g.index}
            </p>
            <h1>{g.external || g.reveal ? song.title : "Угадай мелодию"}</h1>
            <p>{(g.external || g.reveal) && song.artist}</p>
            {g.external ? (
              <>
                <small>
                  {g.reveal ? "Ответ виден гостям" : "Ответ скрыт от гостей"}
                </small>
                <Remote
                  key={song.id}
                  g={g}
                  update={update}
                  next={next}
                  playing={playing}
                  toggle={() => P((v) => !v && !!s.seconds)}
                  left={Math.max(0, Math.ceil(end - time))}
                />
              </>
            ) : (
              <>
                <audio
                  key={song.id}
                  ref={audio}
                  onPlaying={() => {
                    P(true);
                    if (!g.heard.includes(song.id))
                      update({ heard: g.heard.concat(song.id) });
                  }}
                  onPause={() => P(false)}
                  onError={() => E("Аудиофайл повреждён или недоступен")}
                  onEnded={stop}
                  onTimeUpdate={(e) => {
                    const a = e.currentTarget;
                    T(a.currentTime);
                    if (!a.paused) {
                      save("position" + g.id, {
                        time: a.currentTime,
                        index: g.index,
                      });
                      a.volume =
                        volume *
                        (song.gain ?? 1) *
                        (s.fade
                          ? Math.min(1, Math.max(0, end - a.currentTime))
                          : 1);
                      if (end && a.currentTime >= end) stop();
                    }
                  }}
                />
                <input
                  aria-label="Перемотка"
                  type="range"
                  min={start}
                  max={end || 1}
                  step=".01"
                  value={time}
                  onChange={(e) => {
                    audio.current!.currentTime = +e.target.value;
                    T(+e.target.value);
                  }}
                />
                <p>
                  {Math.floor(time)} / {Math.ceil(end)} с
                </p>
                <div className="row">
                  <button
                    aria-label="Повтор"
                    onClick={() => {
                      audio.current!.currentTime = start;
                      play();
                    }}
                  >
                    <RotateCcw />
                  </button>
                  <button
                    className="primary"
                    aria-label={playing ? "Пауза" : "Играть"}
                    onClick={() => {
                      if (playing) {
                        audio.current?.pause();
                        save("position" + g.id, {
                          index: g.index,
                          time: audio.current!.currentTime,
                        });
                      } else play();
                    }}
                  >
                    {playing ? <Pause /> : <Play />}
                  </button>
                  <button
                    disabled={g.index + 1 === g.queue.length}
                    onClick={next}
                  >
                    <SkipForward />
                    Следующая песня
                  </button>
                </div>
                <div className="row">
                  <Volume2 />
                  <input
                    aria-label="Громкость"
                    type="range"
                    min={0}
                    max={1}
                    step=".01"
                    value={volume}
                    onChange={(e) => {
                      V(+e.target.value);
                      save("volume", +e.target.value);
                      audio.current!.volume =
                        +e.target.value * (song.gain ?? 1);
                    }}
                  />
                  <button onClick={() => update({ reveal: !g.reveal })}>
                    {g.reveal ? "Скрыть" : "Раскрыть ответ"}
                  </button>
                </div>
                {error}
              </>
            )}
          </section>
          <section>
            <h2>Проверить ЛОТО!</h2>
            <div className="row">
              №
              <input
                type="number"
                min={1}
                max={g.count}
                value={num}
                onChange={(e) => N(+e.target.value)}
              />
              <button className="primary" onClick={() => check(num - 1)}>
                Проверить ЛОТО!
              </button>
            </div>
            <p>{msg}</p>
            <h3>Победители</h3>
            {g.prizes.map((x) => (
              <p key={x}>{x}</p>
            ))}
            <button
              onClick={() => {
                if (confirm("Завершить раунд?")) {
                  if (s.rule === 5 && g.round < 2) {
                    W("");
                    S("");
                    update({ round: g.round + 1 });
                  } else finish();
                }
              }}
            >
              Завершить раунд
            </button>
          </section>
          <Room g={g} win={check} />
        </div>
        <div>
          <section>
            <h2>История · {g.heard.length}</h2>
            {g.heard
              .slice()
              .reverse()
              .map((id) => (
                <p key={id}>
                  {song.id === id && !g.reveal
                    ? "•••"
                    : g.songs.find((a) => a.id === id)?.title}
                </p>
              ))}
            <details>
              <summary>Далее в очереди</summary>
              {g.queue.slice(g.index + 1).map((a) => (
                <p key={a.id}>{a.title}</p>
              ))}
            </details>
          </section>
          <details>
            <summary>Карточки игры</summary>
            <Print g={g} />
          </details>
          <Rules
            external={g.external}
            s={s}
            change={(settings) =>
              update({
                settings,
                round: settings.rule !== s.rule ? 0 : g.round,
              })
            }
          />
        </div>
      </div>
    </>
  );
}
