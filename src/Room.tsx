import { uniqueId } from "./model";
import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { QRCodeSVG } from "qrcode.react";
import { read, save, type Game } from "./model";
import type { Song } from "./game";
const server = import.meta.env.VITE_ROOM_SERVER || location.origin;
export function Room({
  g,
  win,
}: {
  g: Game;
  win: (i: number, name: string) => void;
}) {
  const socket = useRef<Socket | null>(null),
    [code, set] = useState(""),
    latest = useRef(win);
  latest.current = win;
  useEffect(
    () => () => {
      socket.current?.disconnect();
    },
    [],
  );
  useEffect(() => {
    socket.current?.emit("state", {
      heard: g.heard,
      settings: g.settings,
      round: g.round,
    });
  }, [g, code]);
  function open() {
    socket.current?.disconnect();
    const s = (socket.current = io(server, {
      reconnection: false,
      transports: ["websocket"],
    }));
    s.on("connect", () =>
      s.emit(
        "host",
        {
          pack: g.pack,
          heard: g.heard,
          settings: g.settings,
          round: g.round,
          songs: g.songs.map(({ id, title, artist }) => ({
            id,
            title,
            artist,
          })),
        },
        set,
      ),
    );
    s.on("winner", (i, n) => latest.current(i, n));
    s.on("connect_error", () => set("Нет связи с сервером"));
    s.on("disconnect", () => set(""));
  }
  return (
    <section>
      <h2>Онлайн-комната</h2>
      {code.length === 6 ? (
        <>
          <h1>{code}</h1>
          <QRCodeSVG
            marginSize={3}
            value={location.href.split("#")[0] + "#join" + code}
          />
          <p>
            Первые номера комплекта выдаются по порядку. Не раздавайте эти
            номера на бумаге.
          </p>
          <button onClick={() => socket.current?.disconnect()}>
            Закрыть комнату
          </button>
        </>
      ) : (
        <>
          <p>{code}</p>
          <button onClick={open}>Создать комнату</button>
        </>
      )}
    </section>
  );
}
export function Join() {
  const [code, C] = useState(location.hash.slice(5)),
    [name, N] = useState(""),
    [card, A] = useState<Song[]>([]),
    [marks, M] = useState<string[]>([]),
    [msg, S] = useState(""),
    [i, I] = useState(0),
    [round, R] = useState(0),
    socket = useRef<Socket | null>(null);
  useEffect(
    () => () => {
      socket.current?.disconnect();
    },
    [],
  );
  function join() {
    const token = read("player", uniqueId());
    save("player", token);
    socket.current?.disconnect();
    const s = (socket.current = io(server, { transports: ["websocket"] }));
    s.on("connect", () =>
      s.emit(
        "join",
        code,
        name,
        token,
        (a: { error?: string; card: Song[]; i: number; round: number }) => {
          S(a.error || "");
          if (!a.error) {
            I(a.i);
            A(a.card);
            R(a.round);
            M(read("marks" + code, []));
          }
        },
      ),
    );
    s.on("connect_error", () => S("Нет связи с сервером"));
    s.on("closed", () => {
      A([]);
      S("Комната закрыта");
    });
    s.on("round", R);
  }
  return (
    <section>
      <h2>
        {card.length
          ? "Карточка № " + (i + 1) + " · Раунд " + (round + 1)
          : "Войти в игру"}
      </h2>
      {!card.length ? (
        <>
          <label>
            Код комнаты
            <input value={code} onChange={(e) => C(e.target.value)} />
          </label>
          <label>
            Имя
            <input value={name} onChange={(e) => N(e.target.value)} />
          </label>
          <button
            className="primary"
            disabled={!name.trim() || code.length !== 6}
            onClick={join}
          >
            Получить карточку
          </button>
        </>
      ) : (
        <>
          <div
            className="board"
            style={{
              gridTemplateColumns: "repeat(" + Math.sqrt(card.length) + ",1fr)",
            }}
          >
            {card.map((s) => (
              <button
                key={s.id}
                className={marks.includes(s.id) ? "primary" : ""}
                onClick={() => {
                  const m = marks.includes(s.id)
                    ? marks.filter((x) => x !== s.id)
                    : marks.concat(s.id);
                  M(m);
                  save("marks" + code, m);
                }}
              >
                {s.title}
              </button>
            ))}
          </div>
          <button
            className="primary"
            onClick={() => socket.current?.emit("claim", marks, S)}
          >
            ЛОТО!
          </button>
        </>
      )}
      <p>{msg}</p>
    </section>
  );
}
