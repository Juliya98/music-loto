import { curated } from "./catalog.ts";
export type Song = {
  id: string;
  title: string;
  artist: string;
  source?: string;
  gain?: number;
  genre?: string;
  year?: string;
  category: string;
  start?: number;
  end?: number;
  duration?: number;
};
export const themes =
  "Новогоднее музыкальное лото 2027|Хиты 80-х|Хиты 90-х|Хиты 2000-х|Хиты 2010-х|Новые русские хиты|Русская поп-музыка|Русский рок|Мировой танцпол|Кино и мультфильмы|Караоке-вечеринка|Дискотека поколений|Корпоратив 25–55|Семейное лото|Своя музыкальная подборка".split(
    "|",
  );
export const groups = [
  "Русские новогодние песни",
  "Зарубежные рождественские композиции",
  "Песни из новогодних фильмов",
  "Новогодняя дискотека",
  "Корпоративный новогодний микс",
];
const lists = [
  "Новогодняя|Три белых коня|Пять минут|Снег идёт|Зима|Белая зима|Снег кружится|Звенит январская вьюга|Расскажи, Снегурочка",
  "Take On Me|Billie Jean|Like a Prayer|Africa|The Final Countdown|Sweet Dreams|Careless Whisper|Thriller|Forever Young",
  "Крошка моя|Wannabe|Barbie Girl|Macarena|Тучи|Тополиный пух|Музыка нас связала|Владивосток 2000|Лондон, гудбай",
  "Нас не догонят|Остаться в живых|Знаешь ли ты|Танцы|Hips Don’t Lie|Toxic|Umbrella|In the End|Poker Face",
  "Happy|Rolling in the Deep|Get Lucky|Shape of You|Chandelier|Despacito|Uptown Funk|Roar|Radioactive",
  "Flowers|Espresso|As It Was|Beautiful Things|APT.|Birds of a Feather|Houdini|Greedy|Good Luck, Babe!",
  "Мой мармеладный|Мало половин|Выше|Солнце Монако|Всё для тебя|Прованс|Седая ночь|Зимний сон|Аэропорты",
  "Группа крови|Звезда по имени Солнце|Выхода нет|Полковнику никто не пишет|Лесник|Как на войне|Кукушка|Орбит без сахара|Беспечный ангел",
  "Yesterday|Bad Romance|Hotel California|Dancing Queen|Wonderwall|Smooth Criminal|Counting Stars|Believer|Zombie",
  "Песенка мамонтёнка|Пусть бегут неуклюже|Отпусти и забудь|Прекрасное далёко|Крылатые качели|My Heart Will Go On|Skyfall|Ghostbusters|Shallow",
  "Рюмка водки на столе|Батарейка|Ой, мороз, мороз|Районы-кварталы|Вахтёрам|Конь|Миллион алых роз|Бухгалтер|Катюша",
  "Sunny|You’re My Heart|Самба белого мотылька|Медуза|Розовое вино|Blue|Freed from Desire|Dragostea Din Tei|Шоколадный заяц",
  "Праздник к нам приходит|Мы желаем счастья вам|Команда молодости нашей|Лучший день|На лабутенах|Пчеловод|Зацепила|Выходной|We Are the Champions",
  "Облака|Голубой вагон|Улыбка|Антошка|Чунга-Чанга|Кабы не было зимы|Лесной олень|Вместе весело шагать|Добрый жук",
  "",
  "Last Christmas|All I Want for Christmas Is You|Jingle Bells|White Christmas|Santa Baby|Let It Snow|Winter Wonderland|Silent Night|Feliz Navidad",
  "Мне нравится|На Тихорецкую|Снежинка|Песенка о медведях|Если у вас нету тёти|Где-то на белом свете|Хорошее настроение|Somewhere in My Memory|Believe",
  "Happy New Year|В лесу родилась ёлочка|Новый год к нам мчится|Christmas Tree Farm|Mistletoe|Underneath the Tree|Snowman|Jingle Bell Rock|Shake Up Christmas",
  "Потолок ледяной|Зимняя сказка|Снегопад|С новым годом, крошка|Пока часы двенадцать бьют|Ой, снег-снежок|Синий иней|Снегири|Маленькой ёлочке холодно",
];
export function library(t: number): Song[] {
  return (
    curated(t, themes[t]) ??
    (t ? [t] : [0, 15, 16, 17, 18]).flatMap((n, i) =>
      lists[n]
        .split("|")
        .filter(Boolean)
        .map((title, j) => ({
          id: n + "-" + j,
          title,
          artist: "",
          category: t ? themes[t] : groups[i],
        })),
    )
  );
}
export function shuffle<T>(input: T[]) {
  const a = input.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function demo(t: number): Song[] {
  const names =
    "Первая звезда|Вьюга|Хрусталь|Лунный свет|Серпантин|Север|Снежный вальс|Подарок|Искры|Конфетти|Неон|Танцпол|Фейерверк|Ритм ночи|До утра|Мандарин|Декабрь|В полночь|Зимний лес|Ледяной замок|Огоньки|Санки|Метель|У камина|Фонари|Волшебство|Загадай желание|Громче|Мороз|На крыше|Звёздный лёд|Снегопад над городом|Улыбнись|Вместе|Бенгальский огонь|Новый рассвет".split(
      "|",
    );
  return names.map((_, i) => {
    const j = (i + t * 9) % 36;
    return {
      id: "d" + j,
      title: names[j],
      artist: "Loto Studio",
      category: "Демо",
      source: "./demo/" + j + ".mp3",
      duration: 10,
    };
  });
}
export function cards(s: Song[], size: number, count: number) {
  const ids = [...new Set(s.map((x) => x.id))],
    n = size ** 2;
  if (!Number.isInteger(count) || count < 1 || count > 300)
    throw Error("Нужно от 1 до 300 карточек");
  if (
    ids.length < n ||
    Array.from({ length: n }, (_, i) => ids.length - i).reduce(
      (a, b) => a * b,
      1,
    ) < count
  )
    throw Error("Недостаточно песен для выбранного поля");
  const out = new Map<string, string[]>();
  while (out.size < count) {
    const c = shuffle(ids).slice(0, n);
    out.set(JSON.stringify(c), c);
  }
  return [...out.values()];
}
export const rules = [
  "Одна линия",
  "Две линии",
  "Четыре угла",
  "Полная карточка",
  "Свои правила",
  "Многоэтапная игра",
];
export const defaults = {
  rule: 0,
  h: true,
  v: true,
  d: true,
  min: 5,
  guess: false,
  auto: false,
  seconds: 10,
  offset: 0,
  fade: true,
};
export type Settings = typeof defaults;
export function wins(c: string[], played: string[], s: Settings, round = 0) {
  const n = Math.sqrt(c.length),
    r = Array.from({ length: n }, (_, i) => i),
    hit = (i: number) => played.includes(c[i]);
  const lines = [
    ...(s.h ? r.map((i) => r.map((j) => i * n + j)) : []),
    ...(s.v ? r.map((i) => r.map((j) => i + j * n)) : []),
    ...(s.d
      ? [r.map((i) => i * (n + 1)), r.map((i) => (i + 1) * (n - 1))]
      : []),
  ];
  return [
    () => lines.some((l) => l.every(hit)),
    () => lines.filter((l) => l.every(hit)).length >= 2,
    () => [0, n - 1, c.length - n, c.length - 1].every(hit),
    () => c.every((_, i) => hit(i)),
    () => c.filter((_, i) => hit(i)).length >= s.min,
  ][s.rule === 5 ? [0, 1, 3][round] : s.rule]();
}
