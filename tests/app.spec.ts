import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  page.on("console", (m) => {
    if (m.type() === "error") throw Error(m.text());
  });
  await page.goto("/");
});
test("real audio, pause, replay, history and recovery", async ({ page: p }) => {
  await p.getByText("Демо без загрузки").click();
  await p.getByText("Начать игру").click();
  const audio = p.locator("audio");
  await expect
    .poll(() => audio.evaluate((x: HTMLAudioElement) => x.currentTime))
    .toBeGreaterThan(0.25);
  await p.getByLabel("Пауза").click();
  await expect(audio).toHaveJSProperty("paused", true);
  await p.getByLabel("Повтор").click();
  await expect(audio).toHaveJSProperty("paused", false);
  await p.getByRole("button", { name: "Проверить ЛОТО!" }).click();
  await expect(p.getByText("Условие пока не выполнено")).toBeVisible();
  await p.getByText("Следующая песня").click();
  await expect(p.getByText("История · 2")).toBeVisible();
  const title = await p.locator("h1").innerText();
  await p.reload();
  await expect(p.locator("h1")).toHaveText(title);
  await expect(p.getByText("История · 2")).toBeVisible();
});
test("PDF, PNG and frozen pack", async ({ page: p }) => {
  await p.getByText("Демо без загрузки").click();
  await p.getByLabel("Количество").fill("2");
  await p.getByText("Сгенерировать карточки").click();
  const raw = await p.evaluate(() => JSON.parse(localStorage.pack).pack);
  for (const [name, ext] of [
    ["Скачать PDF", "pdf"],
    ["PNG", "png"],
  ]) {
    const promise = p.waitForEvent("download");
    await p.getByText(name, { exact: true }).click();
    const d = await promise;
    expect(d.suggestedFilename()).toContain(ext);
    expect(readFileSync(await d.path()).length).toBeGreaterThan(5000);
  }
  await p.getByText("Начать игру").click();
  await expect(p.getByText("Следующая песня")).toBeVisible();
  expect(await p.evaluate(() => JSON.parse(localStorage.game).pack)).toEqual(
    raw,
  );
});
test("mobile, catalog navigation and long titles", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.getByPlaceholder("Поиск игр").fill("рок");
  await p.locator(".cover").filter({ hasText: "Русский рок" }).click();
  await p.locator(".tracks summary").first().click();
  await p
    .getByLabel("Название", { exact: true })
    .first()
    .fill(
      "Очень длинное название песни для проверки автоматических переносов и размера шрифта",
    );
  await p.getByText("Сгенерировать карточки").click();
  await expect(p.locator(".preview")).toBeVisible();
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await p.getByText("Сохранить в мои игры").click();
  await expect(p.getByText("Открыть")).toBeVisible();
});
test("missing and damaged files", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("dialog", async (d) => {
    errors.push(d.message());
    await d.accept();
  });
  await p.getByText("Генератор карточек", { exact: true }).first().click();
  await p.getByText(/Каталог хитов/).click();
  await p.getByText("Выбрать хиты").click();
  await p.getByText("Начать игру").click();
  await expect.poll(() => errors.join()).toContain("Нет аудио");
  await p.locator("input[multiple]").setInputFiles({
    name: "bad.mp3",
    mimeType: "audio/mpeg",
    buffer: Buffer.from("bad"),
  });
  await expect.poll(() => errors.join()).toContain("повреждённые");
});
test("different clients receive unique cards, server rejects premature claims", async ({
  page: p,
  browser,
}) => {
  await p.getByText("Демо без загрузки").click();
  await p.getByText("Начать игру").click();
  await p.getByText("Создать комнату").click();
  const code = await p.getByText(/^\d{6}$/).innerText();
  for (const i of [1, 2]) {
    const a = await browser.newPage();
    await a.goto("/#join" + code);
    await a.getByLabel("Имя").fill("Гость " + i);
    await a.getByText("Получить карточку").click();
    await expect(a.getByText("Карточка № " + i)).toBeVisible();
    await a.getByText("ЛОТО!", { exact: true }).click();
    await expect(a.getByText("Условие пока не выполнено")).toBeVisible();
    await a.close();
  }
});
test("guest reveal and real winning claim", async ({ page: p, browser }) => {
  await p.getByText("Демо без загрузки").click();
  await p.getByLabel("Угадай мелодию").check();
  await p.getByLabel("Условие победы").selectOption("4");
  await p.getByLabel("Сколько клеток").fill("1");
  await p.getByLabel("Поле").selectOption("6");
  await p.getByText("Начать игру").click();
  await expect(p.getByText("История · 1")).toBeVisible();
  await p.getByLabel("Пауза").click();
  const popup = p.waitForEvent("popup");
  await p.getByText("Экран гостей").click();
  const tv = await popup;
  await expect(tv.getByText("Угадай мелодию")).toBeVisible();
  await p.getByText("Раскрыть ответ").click();
  const song = await p.locator("h1").innerText();
  await expect(tv.getByText(song, { exact: true })).toBeVisible();
  await p.getByText("Создать комнату").click();
  const code = await p.getByText(/^\d{6}$/).innerText();
  const a = await browser.newPage();
  await a.goto("/#join" + code);
  await a.getByLabel("Имя").fill("Анна");
  await a.getByText("Получить карточку").click();
  await a.getByText(song, { exact: true }).click();
  await a.getByText("ЛОТО!", { exact: true }).click();
  await expect(a.getByText("ЛОТО! Вы победили!")).toBeVisible();
  await expect(tv.getByText("ЛОТО! № 1 Анна")).toBeVisible();
  await a.close();
});
test("CSV and local audio survive reload", async ({ page: p }) => {
  await p.getByText("Создать игру").click();
  const files = p.locator("input[multiple]");
  await files.setInputFiles({
    name: "titles.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "title,artist\n" +
        Array.from({ length: 9 }, (_, i) => i + ",Студия").join("\n"),
    ),
  });
  await expect(p.getByText("Музыка · 9")).toBeVisible();
  await p.getByText("Сгенерировать карточки").click();
  const frozen = await p.evaluate(() => JSON.parse(localStorage.pack).pack);
  await files.setInputFiles(
    Array.from({ length: 9 }, (_, i) => "public/demo/" + i + ".mp3"),
  );
  await expect(p.getByText("1. 0 · Студия ✓")).toBeVisible();
  await p.reload();
  expect(await p.evaluate(() => JSON.parse(localStorage.pack).pack)).toEqual(
    frozen,
  );
  await p.getByText("Начать игру").click();
  await expect(p.getByText("История · 1")).toBeVisible();
});
test("new catalog search, attach real files and play a subset", async ({
  page: p,
}) => {
  await p.getByPlaceholder("Поиск игр").fill("Sabrina Carpenter");
  await p.locator(".cover").filter({ hasText: "Мировой танцпол" }).click();
  await expect(p.locator("audio")).toHaveCount(0);
  const names = await p.evaluate(() =>
    JSON.parse(localStorage.draft)
      .songs.slice(0, 9)
      .map(
        (s: { artist: string; title: string }) =>
          s.artist + " - " + s.title + ".mp3",
      ),
  );
  await p.locator("input[multiple]").setInputFiles(
    names.map((name: string, i: number) => ({
      name,
      mimeType: "audio/mpeg",
      buffer: readFileSync("public/demo/" + i + ".mp3"),
    })),
  );
  p.on("dialog", (d) => d.accept());
  await p.getByText("Оставить с аудио (9)").click();
  await p.getByText("Начать игру").click();
  await expect(p.getByText("История · 1")).toBeVisible();
  expect(
    await p.evaluate(() =>
      JSON.parse(localStorage.game).queue.every(
        (x: { source: string }) => !x.source.includes("demo"),
      ),
    ),
  ).toBe(true);
});
test("external playback is confirmed by host and never streams in the game", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 850 });
  await p.locator(".cover").first().click();
  await p.getByRole("button", { name: "Яндекс Музыка" }).click();
  await p
    .getByLabel("Ссылка на плейлист")
    .fill("https://music.yandex.ru/users/test/playlists/17");
  await p.getByText("Вставить список песен").click();
  await p
    .locator("textarea")
    .fill(
      Array.from({ length: 10 }, (_, i) => "Группа — Песня " + i).join("\n"),
    );
  p.on("dialog", (d) => d.accept());
  await p.getByText(/Использовать список/).click();
  await p.getByLabel("Угадай мелодию").check();
  await p.getByText("Начать игру").click();
  await expect(p.locator("audio")).toHaveCount(0);
  await expect(p.getByText("История · 0")).toBeVisible();
  await expect(p.getByText("Плейлист", { exact: true })).toHaveAttribute(
    "href",
    "https://music.yandex.ru/users/test/playlists/17",
  );
  await p.getByText("Звучит другая песня?").click();
  await p.locator(".tracks button").first().click();
  await p.getByText("Песня звучит").click();
  await expect(p.getByText("История · 1")).toBeVisible();
  expect(await p.evaluate(() => JSON.parse(localStorage.screen).song)).toBe("");
  await p.getByText("Раскрыть ответ").click();
  await expect
    .poll(() => p.evaluate(() => JSON.parse(localStorage.screen).song))
    .toMatch(/Песня/);
  await p.getByText("Следующая песня").click();
  await p.reload();
  await expect(p.getByText("История · 1")).toBeVisible();
  await expect(p.getByText("Песня звучит")).toBeVisible();
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});
import jsQR from "jsqr";
import { PNG } from "pngjs";
test("printed QR opens the exact matching mobile card and retains taps", async ({
  page: p,
  browser,
}) => {
  await p.locator(".night button").click();
  const src = await p.locator(".preview").getAttribute("src");
  const png = PNG.sync.read(Buffer.from(src!.split(",")[1], "base64"));
  const link = jsQR(
    new Uint8ClampedArray(png.data),
    png.width,
    png.height,
  )!.data;
  await p.locator(".ticketQR summary").click();
  expect(await p.getByText("Открыть поле").getAttribute("href")).toEqual(link);
  const phone = await browser.newPage({
    viewport: { width: 375, height: 812 },
  });
  await phone.goto(link);
  const titles = await p.evaluate(() => {
    const a = JSON.parse(localStorage.pack);
    return a.pack[0].map(
      (id: string) => a.songs.find((s: { id: string }) => s.id === id).title,
    );
  });
  await expect(phone.locator(".pocketGrid span")).toHaveText(titles);
  await phone.locator(".pocketGrid button").first().click();
  await phone.reload();
  await expect(phone.locator("[aria-pressed=true]")).toHaveCount(1);
  await p.getByText("→", { exact: true }).click();
  const second = await p.getByText("Открыть поле").getAttribute("href");
  expect(second).not.toEqual(link);
  await phone.goto(second!);
  await expect(phone.locator("[aria-pressed=true]")).toHaveCount(0);
  await p.getByText("Начать игру").click();
  await expect(p.getByText("История · 1")).toBeVisible();
  await p.getByText("Карточки игры").click();
  await p.locator(".ticketQR summary").click();
  expect(await p.getByText("Открыть поле").getAttribute("href")).toEqual(link);
  await phone.close();
});
