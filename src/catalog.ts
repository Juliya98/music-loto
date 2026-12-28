import type { Song } from "./game";
const modern = `ANNA ASTI|Царица
ANNA ASTI|Верю в тебя
ANNA ASTI|Высшие силы
Мари Краймбрери|Мне так повезло
Мари Краймбрери|Иначе всё это зря
Мари Краймбрери|Нравится жить
Мари Краймбрери|Всё на своих местах
Дима Билан|Острой бритвой
Zivert|Бери и беги
Zivert|Мутки
Zivert|Эгоистка
Моя Мишель|Ветер меняет направление
Моя Мишель|Облака
Моя Мишель|Город ангелов
Три дня дождя и MONA|Прощание
Jakone и Kiliana|Асфальт
Jakone и Kiliana|Жиганская
Jakone|Дороги
MACAN|ASPHALT 8
MACAN|За всех
Xolidayboy|Моя хулиганка
Xolidayboy|Пожары
Xolidayboy|Океаны
Татьяна Куртукова|Матушка
Бонд с кнопкой|Кухни
Ваня Дмитриенко|Шёлк
Ваня Дмитриенко|Настоящая
Ваня Дмитриенко и Аня Пересильд|Силуэт
Ваня Дмитриенко|Цветаева
LYRIQ|Громче города
LYRIQ|Все в шоке
Сергей Лазарев|Я видел свет
Сергей Лазарев|Самообман
Сергей Лазарев|Вкус малины
Клава Кока и FEDUK|Кабы не было тебя
JONY|Воздушный сарафан
JONY|Мне не больно
5УТРА|Давай сбежим
5УТРА|Искорки
bearwolf|Годзилла
bearwolf|Один в поле воин
ICEGERGERT и Zivert|Банк
Егор Крид и Баста|Завтра
Егор Крид|Плакал Голливуд
Егор Крид и JONY|Дым
Джиган, Artik & Asti и NILETTO|Худи
Artik & Asti|Качели
Artik & Asti|Кукла
NILETTO|Счастливым
NILETTO, Олег Майами и Лёша Свик|Не вспоминай
A.V.G|Я плачу
A.V.G и Jakone|Платина
Мот|Случайности не случайны
Мот и Artik & Asti|За горизонт
Dabro|Дальше — больше
Dabro|Ты знаешь, мам
Dabro|С Новым годом
SEREBRO|Надоело
MONA|Дороже золота`;
const nineties = `Руки Вверх!|Крошка моя
Руки Вверх!|Студент
Руки Вверх!|Песенка
Иванушки International|Тучи
Иванушки International|Кукла
Иванушки International|Тополиный пух
Иванушки International|Снегири
Демо|Солнышко
Вирус!|Ты меня не ищи
Блестящие|Облака
Стрелки|Ты бросил меня
Стрелки|На вечеринке
Гости из будущего|Беги от меня
Гости из будущего|Зима в сердце
Отпетые мошенники|Люби меня, люби
Отпетые мошенники|Всяко-разно
Дискотека Авария|Новогодняя
Мумий Тролль|Владивосток 2000
Мумий Тролль|Утекай
Земфира|Ариведерчи
Земфира|Ромашки
Сплин|Выхода нет
Сплин|Орбит без сахара
Агата Кристи|Как на войне
Агата Кристи|Сказочная тайга
Наутилус Помпилиус|Прогулки по воде
Чиж & Co|О любви
Ляпис Трубецкой|Ау
Жуки|Батарейка
Маша и Медведи|Любочка
Линда|Ворона
Натали|Ветер с моря дул
Леонид Агутин|Хоп-хей, ла-ла-лей
Леонид Агутин|Остров
Валерий Меладзе|Сэра
Валерий Меладзе|Самба белого мотылька
Алсу|Зимний сон
Филипп Киркоров|Зайка моя
Наталья Ветлицкая|Посмотри в глаза
Комбинация|Бухгалтер
Комбинация|Два кусочека колбаски
Кар-Мэн|Лондон, гудбай
Технология|Нажми на кнопку
Андрей Губин|Мальчик-бродяга
Андрей Губин|Зима-холода
Андрей Губин|Ночь
Татьяна Буланова|Ясный мой свет
Aqua|Barbie Girl
Spice Girls|Wannabe
Backstreet Boys|Everybody (Backstreet’s Back)
Britney Spears|…Baby One More Time
Eiffel 65|Blue (Da Ba Dee)
Los del Río|Macarena
Haddaway|What Is Love
Gala|Freed from Desire
Dr. Alban|It’s My Life
Ace of Base|All That She Wants
La Bouche|Be My Lover
Corona|The Rhythm of the Night
Snap!|Rhythm Is a Dancer
Scatman John|Scatman
Cher|Believe
Ricky Martin|Livin’ la Vida Loca`;
const zero = `t.A.T.u.|Нас не догонят
t.A.T.u.|Я сошла с ума
МакSим|Знаешь ли ты
МакSим|Отпускаю
МакSим|Мой рай
МакSим|Нежность
МакSим|Ветром стать
Звери|Районы-кварталы
Звери|До скорой встречи
Звери|Всё, что тебя касается
Звери|Дожди-пистолеты
Би-2|Полковнику никто не пишет
Би-2|Серебро
Би-2 и Чичерина|Мой рок-н-ролл
Чичерина|Ту-лу-ла
Город 312|Останусь
Город 312|Вне зоны доступа
Уматурман|Прасковья
Уматурман|Проститься
Уматурман|Ночной дозор
Бумбокс|Вахтёрам
Бумбокс|Та4то
Дискотека Авария|Если хочешь остаться
Дискотека Авария|Небо
Дискотека Авария|Малинки
Дима Билан|На берегу неба
Дима Билан|Невозможное возможно
Дима Билан|Я ночной хулиган
Дима Билан|Believe
Сергей Лазарев|Зачем придумали любовь
ВИА Гра|Попытка № 5
ВИА Гра|Не оставляй меня, любимый
ВИА Гра|Стоп! Стоп! Стоп!
ВИА Гра и Валерий Меладзе|Притяженья больше нет
ВИА Гра и Валерий Меладзе|Океан и три реки
Валерий Меладзе|Салют, Вера
Валерий Меладзе|Красиво
Фабрика|Про любовь
Фабрика|Рыбка
Корни|Ты узнаешь её
Корни|Плакала берёза
Катя Лель|Мой мармеладный
Катя Лель|Муси-пуси
Глюкоза|Невеста
Глюкоза|Снег идёт
Глюкоза|Шуга
Жанна Фриске|Ла-ла-ла
Жанна Фриске|А на море белый песок
Руки Вверх!|18 мне уже
Руки Вверх!|Он тебя целует
Винтаж|Ева
Винтаж|Плохая девочка
Гости из будущего|Он чужой
Иракли|Лондон — Париж
Иракли|Вова-чума
O-Zone|Dragostea Din Tei
Britney Spears|Toxic
Lady Gaga|Poker Face
Rihanna|Umbrella
Shakira|Whenever, Wherever
Shakira|Hips Don’t Lie
Beyoncé|Crazy in Love
Kylie Minogue|Can’t Get You Out of My Head
The Black Eyed Peas|I Gotta Feeling
Nelly Furtado|Say It Right
Justin Timberlake|SexyBack
Madonna|Hung Up
Katy Perry|Hot N Cold
Outkast|Hey Ya!
Gorillaz|Feel Good Inc.
Linkin Park|In the End`;
const globalHits = `Dua Lipa|Houdini
Dua Lipa|Dance the Night
Dua Lipa|Training Season
Dua Lipa|Levitating
Dua Lipa|Don’t Start Now
Sabrina Carpenter|Espresso
Sabrina Carpenter|Please Please Please
Sabrina Carpenter|Taste
Sabrina Carpenter|Manchild
ROSÉ & Bruno Mars|APT.
Lady Gaga & Bruno Mars|Die With a Smile
Lady Gaga|Abracadabra
Lady Gaga|Disease
Miley Cyrus|Flowers
Miley Cyrus|Midnight Sky
Tate McRae|Greedy
Tate McRae|Sports Car
Chappell Roan|Good Luck, Babe!
Chappell Roan|Pink Pony Club
Billie Eilish|Birds of a Feather
Billie Eilish|Lunch
Tyla|Water
Doja Cat|Paint the Town Red
Olivia Rodrigo|Vampire
Taylor Swift|Cruel Summer
Taylor Swift|Anti-Hero
Ariana Grande|Yes, And?
Ariana Grande|We Can’t Be Friends
Teddy Swims|Lose Control
Benson Boone|Beautiful Things
Harry Styles|As It Was
The Weeknd|Blinding Lights
The Weeknd|Save Your Tears
The Weeknd|Dancing in the Flames
Post Malone & Morgan Wallen|I Had Some Help
Ed Sheeran|Bad Habits
Ed Sheeran|Shivers
Ed Sheeran|Azizam
BTS|Dynamite
Jung Kook|Standing Next to You
David Guetta & Bebe Rexha|I’m Good (Blue)
David Guetta & OneRepublic|I Don’t Wanna Wait
David Guetta, Anne-Marie & Coi Leray|Baby Don’t Hurt Me
Calvin Harris & Ellie Goulding|Miracle
Calvin Harris & Dua Lipa|One Kiss
Calvin Harris & Sam Smith|Desire
Peggy Gou|(It Goes Like) Nanana
Kenya Grace|Strangers
Tiësto|The Business
Tiësto & Tate McRae|10:35
Tiësto & Ava Max|The Motto
Purple Disco Machine & Sophie and the Giants|Hypnotized
Sophie Ellis-Bextor|Murder on the Dancefloor
MEDUZA, OneRepublic & Leony|Fire
Adam Port & Stryv|Move
Artemas|I Like the Way You Kiss Me
cassö, RAYE & D-Block Europe|Prada
RAYE & 070 Shake|Escapism.
Ofenbach & Norma Jean Martine|Overdrive
Ofenbach & Quarterhead|Head Shoulders Knees & Toes
Bennett|Vois sur ton chemin (Techno Mix)
CYRIL|Stumblin’ In
Lost Frequencies & Calum Scott|Where Are You Now
Alok & Ava Max|Car Keys (Ayla)
Shouse|Love Tonight
Rema & Selena Gomez|Calm Down
Jain|Makeba
Loreen|Tattoo
Rosa Linn|Snap
OneRepublic|I Ain’t Worried
Imagine Dragons|Bones
Imagine Dragons|Enemy
Elton John & Dua Lipa|Cold Heart (PNAU Remix)
Clean Bandit & Mabel|Tick Tock
Joel Corry & MNEK|Head & Heart`;
const party = `Юрий Шатунов|Седая ночь
Мираж|Музыка нас связала
Каролина|Летний дискобар
Игорь Николаев|Выпьем за любовь
Валерий Меладзе|Небеса
Леонид Агутин|На сиреневой луне
Браво|Этот город
Браво|Любите, девушки
Секрет|Моя любовь на пятом этаже
Кино|Видели ночь
Кино|Звезда по имени Солнце
Чайф|Аргентина — Ямайка 5:0
Машина времени|Поворот
Чиж & Co|Перекрёсток
Градусы|Режиссёр
Градусы|Голая
Ёлка|Прованс
Ёлка|На большом воздушном шаре
IOWA|Улыбайся
IOWA|Маршрутка
Елена Ваенга|Курю
Григорий Лепс|Самый лучший день
Стас Михайлов|Всё для тебя
Николай Басков|Шарманка
Натали|О боже, какой мужчина
Слава|Одиночество
Вера Брежнева|Любовь спасёт мир
Вера Брежнева|Реальная жизнь
Винтаж|Роман
Нюша|Выше
Нюша|Выбирать чудо
Дима Билан|Держи
Полина Гагарина|Спектакль окончен
Полина Гагарина|Драмы больше нет
Сергей Лазарев|Это всё она
Мот|Капкан
Мот и Бьянка|Абсолютно всё
Artik & Asti|Девочка, танцуй
Artik & Asti|Грустный дэнс
Zivert|Life
Zivert|Credo
Мари Краймбрери|Океан
Хабиб|Ягода малинка
Dabro|Юность
Dabro|На часах ноль-ноль
NILETTO|Любимка
JONY|Комета
Моя Мишель|Зима в сердце
Ваня Дмитриенко|Венера-Юпитер
Винтаж, Травма, SKIDRI и DVRKLXGHT|Плохая девочка
ABBA|Dancing Queen
Boney M.|Sunny
Queen|Don’t Stop Me Now
Earth, Wind & Fire|September
Gloria Gaynor|I Will Survive
Modern Talking|Cheri Cheri Lady
a-ha|Take On Me
Eurythmics|Sweet Dreams
Michael Jackson|Billie Jean
Whitney Houston|I Wanna Dance with Somebody
Daft Punk|Get Lucky
Pharrell Williams|Happy
Mark Ronson & Bruno Mars|Uptown Funk
Maroon 5|Moves Like Jagger
Justin Timberlake|Can’t Stop the Feeling!
Avicii|Wake Me Up
Pitbull & Kesha|Timber
PSY|Gangnam Style`;
const rows = (s: string) => s.split("\n");
const mixes: Record<number, string[]> = {
  2: rows(nineties),
  3: rows(zero),
  5: rows(modern),
  8: rows(globalHits),
  12: [
    ...rows(party),
    ...rows(modern).slice(0, 6),
    ...rows(globalHits).slice(0, 6),
    ...rows(nineties).slice(0, 2),
    ...rows(zero).slice(0, 3),
  ],
};
export function curated(t: number, category: string): Song[] | undefined {
  return mixes[t]?.map((row, i) => {
    const [artist, title] = row.split("|");
    return { id: t + "c" + i, artist, title, category };
  });
}
