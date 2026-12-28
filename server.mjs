import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { Server } from "socket.io";
import { randomInt } from "node:crypto";
import { wins } from "./src/game.ts";
const server = createServer(async (req, res) => {
  const path = req.url.split("?")[0].replace(/^\/$/, "/index.html");
  try {
    if (!/^\/[\w./-]+$/.test(path) || path.includes("..")) throw Error();
    const data = await readFile("dist" + path);
    res.setHeader(
      "Content-Type",
      {
        js: "text/javascript",
        css: "text/css",
        html: "text/html",
        mp3: "audio/mpeg",
        webp: "image/webp",
        woff2: "font/woff2",
      }[path.split(".").pop()] || "application/octet-stream",
    );
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const io = new Server(server, {
    maxHttpBufferSize: 2000000,
    cors: { origin: process.env.CLIENT_ORIGIN || false },
  }),
  rooms = new Map();
io.on("connection", (socket) => {
  let room, player;
  socket.on("host", (g, cb) => {
    if (
      typeof cb !== "function" ||
      room ||
      !Array.isArray(g?.pack) ||
      !g.pack.length ||
      g.pack.length > 300 ||
      !g.pack.every(
        (c) => Array.isArray(c) && [9, 16, 25, 36].includes(c.length),
      ) ||
      !Array.isArray(g.songs) ||
      !g.songs.every((s) => typeof s?.id === "string")
    )
      return;
    let code;
    do {
      code = String(randomInt(100000, 1000000));
    } while (rooms.has(code));
    room = { code, g, players: new Map(), socket };
    rooms.set(code, room);
    cb(code);
  });
  socket.on("state", (state) => {
    if (
      room?.socket === socket &&
      Array.isArray(state?.heard) &&
      [0, 1, 2].includes(state.round) &&
      [0, 1, 2, 3, 4, 5].includes(state.settings?.rule)
    ) {
      const { heard, round, settings } = state;
      Object.assign(room.g, { heard, round, settings });
      io.to(room.code).emit("round", state.round);
    }
  });
  socket.on("join", (code, name, token, cb) => {
    const r = rooms.get(code);
    if (typeof cb !== "function") return;
    if (!r || typeof name !== "string" || typeof token !== "string")
      return cb({ error: "Комната не найдена" });
    const i = r.players.size;
    if (!r.players.has(token) && i >= r.g.pack.length)
      return cb({ error: "Свободных карточек нет" });
    if (!r.players.has(token))
      r.players.set(token, { i, name: name.slice(0, 40), wins: new Set() });
    player = r.players.get(token);
    const { pack, songs, round } = r.g;
    socket.join(code);
    socket.data.code = code;
    cb({
      i: player.i,
      round,
      card: pack[player.i].map((id) => songs.find((s) => s.id === id)),
    });
  });
  socket.on("claim", (marks, cb) => {
    const r = rooms.get(socket.data.code);
    if (typeof cb !== "function") return;
    if (!r || !player || !Array.isArray(marks)) return cb("Подключитесь снова");
    const { pack, heard, settings, round } = r.g;
    if (
      !Array.isArray(heard) ||
      !settings ||
      ![0, 1, 2, 3, 4, 5].includes(settings.rule) ||
      ![0, 1, 2].includes(round) ||
      !wins(
        pack[player.i],
        heard.filter((id) => marks.includes(id)),
        settings,
        round,
      )
    )
      return cb("Условие пока не выполнено");
    if (!player.wins.has(round)) {
      player.wins.add(round);
      r.socket.emit("winner", player.i, player.name);
    }
    cb("ЛОТО! Вы победили!");
  });
  socket.on("disconnect", () => {
    if (room) {
      rooms.delete(room.code);
      io.to(room.code).emit("closed");
    }
  });
});
server.listen(Number(process.env.PORT) || 3000, "0.0.0.0");
