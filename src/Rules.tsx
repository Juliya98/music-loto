import { rules, type Settings } from "./game";
export function Rules({
  s,
  external,
  change,
}: {
  s: Settings;
  external?: boolean;
  change: (v: Settings) => void;
}) {
  return (
    <section>
      <h2>Правила раунда</h2>
      <label>
        Условие победы
        <select
          value={s.rule}
          onChange={(e) => change({ ...s, rule: +e.target.value })}
        >
          {rules.map((r, i) => (
            <option key={r} value={i}>
              {r}
            </option>
          ))}
        </select>
      </label>
      {s.rule === 4 && (
        <label>
          Сколько клеток закрыть
          <input
            type="number"
            min={1}
            value={s.min}
            onChange={(e) =>
              change({ ...s, min: Math.max(1, +e.target.value) })
            }
          />
        </label>
      )}
      {s.rule === 5 && <p>Одна линия → Две линии → Полная карточка</p>}
      {(["h", "v", "d", "guess", "auto", "fade"] as const).map(
        (k, i) =>
          (!external || i < 4) &&
          (i > 2 || [0, 1, 5].includes(s.rule)) && (
            <label key={k}>
              <input
                type="checkbox"
                checked={s[k]}
                onChange={() => {
                  const a = { ...s, [k]: !s[k] };
                  if (a.h || a.v || a.d) change(a);
                }}
              />
              {
                [
                  "Горизонтали",
                  "Вертикали",
                  "Диагонали",
                  "Угадай мелодию",
                  "Автопереход",
                  "Затухание",
                ][i]
              }
            </label>
          ),
      )}
      <label>
        {external ? "Таймер ответа" : "Фрагмент"}
        <select
          value={s.seconds}
          onChange={(e) => change({ ...s, seconds: +e.target.value })}
        >
          {[0, 10, 15, 20, 30, 45, 60].map((n) => (
            <option value={n} key={n}>
              {n ? n + " с" : external ? "Без таймера" : "Весь трек"}
            </option>
          ))}
        </select>
      </label>
      {!external && (
        <label>
          Старт фрагмента, с
          <input
            type="number"
            value={s.offset}
            onChange={(e) =>
              change({ ...s, offset: Math.max(0, +e.target.value) })
            }
          />
        </label>
      )}
    </section>
  );
}
