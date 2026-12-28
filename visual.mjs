import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage();
p.on("pageerror", console.log);
for (const width of [1440, 390]) {
  await p.setViewportSize({ width, height: 980 });
  await p.goto("http://localhost:3000");
  await p.waitForTimeout(600);
  await p.screenshot({ path: "/tmp/" + width + ".jpg" });
}
await b.close();
