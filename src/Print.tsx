import QRCode from "qrcode";
import { QRCodeSVG } from "qrcode.react";
import { ticketLink } from "./ticket";
function link(g: Game, i: number) {
  return ticketLink(g, i, location.href);
}
const height = 1800;
import { useState, useEffect, useMemo } from "react";
import type { Game } from "./model";
function draw(g: Game, index: number, logo?: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = height;
  const x = c.getContext("2d")!,
    ink =
      g.style === "Праздничный"
        ? "#034636"
        : g.style === "Фиолетовый"
          ? "#502794"
          : "#222";
  x.fillStyle = "white";
  x.fillRect(0, 0, 1280, height);
  x.fillStyle = ink;
  x.fillRect(0, 0, 1280, 155);
  x.textAlign = "center";
  x.textBaseline = "middle";
  function label(
    str: string,
    w: number,
    cx: number,
    cy: number,
    font: number,
    maxH: number,
  ) {
    let lines: string[] = [];
    do {
      x.font = "bold " + font + "px Arial";
      lines = [""];
      for (const word of str.split(/\s+/)) {
        const l = lines.length - 1,
          add = (lines[l] + " " + word).trim();
        if (x.measureText(add).width > w && lines[l]) lines.push(word);
        else lines[l] = add;
      }
      if (
        lines.length * font * 1.14 <= maxH &&
        lines.every((a) => x.measureText(a).width <= w)
      )
        break;
    } while (--font > 13);
    lines.forEach((v, i) =>
      x.fillText(v, cx, cy + (i - (lines.length - 1) / 2) * font * 1.14, w),
    );
  }
  x.fillStyle = "#fff";
  label(g.name, 910, 610, 78, 50, 130);
  if (logo) x.drawImage(logo, 20, 20, 110, 110);
  else {
    x.fillStyle = "#f8cd76";
    label(g.style === "Праздничный" ? "❄" : "♫", 110, 80, 78, 86, 120);
  }
  label("№ " + (index + 1), 168, 1180, 78, 39, 80);
  const w = 1200 / g.size;
  g.pack[index].forEach((id, i) => {
    const s = g.songs.find((a) => a.id === id)!,
      l = 40 + (i % g.size) * w,
      t = 175 + Math.floor(i / g.size) * w;
    x.strokeStyle = ink;
    x.lineWidth = 2;
    x.strokeRect(l, t, w, w);
    x.fillStyle = ink;
    label(
      s.title,
      w - 16,
      l + w / 2,
      t + w * 0.45,
      Math.min(43, w * 0.16),
      w * 0.58,
    );
    if (g.artist) {
      x.fillStyle = g.style === "Праздничный" ? "#952338" : "#555";
      label(s.artist, w - 15, l + w / 2, t + w * 0.8, 25, w * 0.22);
    }
  });
  const address = link(g, index);
  x.fillStyle = ink;
  if (address.length <= 2000) {
    const qr = QRCode.create(address, { errorCorrectionLevel: "M" }).modules;
    const unit = Math.floor(380 / (qr.size + 8));
    x.fillStyle = "#000";
    for (let row = 0; row < qr.size; row++)
      for (let col = 0; col < qr.size; col++)
        if (qr.get(row, col))
          x.fillRect(
            220 + Math.floor((col - qr.size / 2) * unit),
            1585 + Math.floor((row - qr.size / 2) * unit),
            unit,
            unit,
          );
    x.fillStyle = ink;
    label("Играть на телефоне", 790, 815, 1520, 54, 80);
    label(
      "Наведите камеру на QR-код и отмечайте песни на экране.",
      790,
      815,
      1630,
      35,
      135,
    );
  } else
    label(
      "Для игры на телефоне попросите ссылку у ведущего",
      1150,
      640,
      1580,
      39,
      150,
    );
  return c;
}
async function logoFor(g: Game) {
  if (!g.logo) return;
  const a = new Image();
  a.src = g.logo;
  await a.decode();
  return a;
}
export function Print({ g }: { g: Game }) {
  const [i, set] = useState(0),
    [busy, status] = useState(""),
    [logo, show] = useState<HTMLImageElement>();
  useEffect(() => {
    void logoFor(g).then(show);
  }, [g.logo]);
  const address = link(g, i);
  const [copied, notify] = useState("");
  const src = useMemo(() => draw(g, i, logo).toDataURL(), [g.pack, i, logo]);
  async function pdf(print = false) {
    try {
      status("Подготовка…");
      const { jsPDF } = await import("jspdf"),
        p = new jsPDF({ orientation: g.per === 2 ? "landscape" : "portrait" }),
        cols = g.per === 1 ? 1 : 2,
        w = (p.internal.pageSize.getWidth() - 12) / cols,
        h = p.internal.pageSize.getHeight() / (g.per === 4 ? 2 : 1),
        l = Math.min(w - 4, ((h - 12) * 1280) / height),
        a = await logoFor(g);
      for (let j = 0; j < g.count; j++) {
        if (j && j % g.per === 0) p.addPage();
        p.addImage(
          draw(g, j, a).toDataURL("image/jpeg", 0.88),
          "JPEG",
          6 + w * (j % cols) + (w - l) / 2,
          h * Math.floor((j % g.per) / cols) + (h - (l * height) / 1280) / 2,
          l,
          (l * height) / 1280,
        );
        if (j % 8 === 0) {
          status(j + 1 + " / " + g.count);
          await new Promise((r) => setTimeout(r, 5));
        }
      }
      if (print) {
        const frame = document.createElement("iframe");
        frame.hidden = true;
        frame.src = p.output("bloburl").toString();
        frame.onload = () => frame.contentWindow?.print();
        document.body.append(frame);
      } else p.save("loto.pdf");
    } finally {
      status("");
    }
  }
  return (
    <section>
      <div className="row">
        <button onClick={() => set((i + g.count - 1) % g.count)}>←</button>
        Карточка {i + 1} из {g.count}
        <button onClick={() => set((i + 1) % g.count)}>→</button>
      </div>
      <details className="ticketQR">
        <summary>Электронная карточка № {i + 1}</summary>
        {address.length <= 2000 ? (
          <QRCodeSVG value={address} level="M" marginSize={4} size={350} />
        ) : (
          <p>Список слишком длинный для QR-кода. Поделитесь ссылкой.</p>
        )}
        <p>
          Покажите этот код одному игроку. Для следующего выберите другой номер.
        </p>
        <div className="row">
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(address);
                notify(address);
              } catch {
                prompt("Скопируйте ссылку", address);
              }
            }}
          >
            {copied === address ? "Скопировано" : "Скопировать ссылку"}
          </button>
          <a href={address} target="_blank" rel="noopener">
            Открыть поле
          </a>
        </div>
      </details>
      <img className="preview" src={src} />
      <div className="row">
        <button className="primary" disabled={!!busy} onClick={() => pdf()}>
          {busy || "Скачать PDF"}
        </button>
        <a download={"loto-" + (i + 1) + ".png"} href={src}>
          PNG
        </a>
        <button disabled={!!busy} onClick={() => pdf(true)}>
          Печать
        </button>
      </div>
    </section>
  );
}
