import { useState } from "react";
import { Check, Music2 } from "lucide-react";
import { parseTicket } from "./ticket";
import { read, save } from "./model";
export function Pocket() {
  const ticket = parseTicket(location.hash);
  const key = "card:" + ticket?.pack + ":" + ticket?.n;
  const [marks, set] = useState<number[]>(() => read(key, []));
  if (!ticket)
    return (
      <main>
        <h1>Не удалось открыть карточку</h1>
        <p>
          Отсканируйте код полностью или попросите у ведущего ссылку на ваш
          номер.
        </p>
      </main>
    );
  const size = Math.sqrt(ticket.cells.length);
  function mark(i: number) {
    const next = marks.includes(i)
      ? marks.filter((x) => x !== i)
      : [...marks, i];
    set(next);
    save(key, next);
  }
  return (
    <main className="pocket">
      <div className="row">
        <Music2 />
        Музыкальное лото <b>№ {ticket.n}</b>
      </div>
      <h1>{ticket.game}</h1>
      <p>Нажмите на услышанную песню. Повторное нажатие снимет отметку.</p>
      <div
        className={"pocketGrid size" + size}
        style={{ gridTemplateColumns: "repeat(" + size + ",minmax(0,1fr))" }}
      >
        {ticket.cells.map(([title, artist], i) => (
          <button
            key={i}
            aria-pressed={marks.includes(i)}
            onClick={() => mark(i)}
          >
            {marks.includes(i) && <Check />}
            <span>{title}</span>
            {artist && <small>{artist}</small>}
          </button>
        ))}
      </div>
      <div className="row">
        Отмечено {marks.length} из {ticket.cells.length}
        <progress value={marks.length} max={ticket.cells.length} />
      </div>
      <p>
        Собрали выигрышную комбинацию? Скажите «ЛОТО!» и назовите ведущему номер{" "}
        {ticket.n}.
      </p>
      {marks.length > 0 && (
        <button
          onClick={() => {
            if (confirm("Снять все отметки?")) {
              set([]);
              save(key, []);
            }
          }}
        >
          Очистить отметки
        </button>
      )}
    </main>
  );
}
