import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ offline: true });
page.on("pageerror", (e) => console.log(e));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(-1500));
});
await page.goto(new URL("../index.html", import.meta.url).href);
for (let [width, height, k] of [
  [1440, 900, "start"],
  [320, 660, "mobile"],
  [512, 320, "wide"],
  [820, 1180, "tablet"],
]) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(740);
  await page.screenshot({ path: "proof/" + k + ".png" });
  console.log(
    k,
    await page.evaluate(() => [
      !!document.querySelector("#island")?.getContext("webgl2"),
      document.body.scrollWidth,
    ]),
  );
}
await browser.close();
