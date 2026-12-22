// Who gets the 3D: a machine with a graphics chip gets it without asking. No chip, no WebGL or a data saver gets the still pictures, and a way to ask.
import { BASE, PAGES, name, size } from "./lib.mjs";
// This machine draws on its processor, so the page is told a story about the chip.
const story = ({ webgl, saveData }) => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, o) {
    if (!/webgl/.test(kind)) return real.call(this, kind, o); if (!webgl) return null; const g = real.call(this, kind, { ...o, failIfMajorPerformanceCaveat: false });
    if (g && !g.told) { g.told = true; const ask = g.getParameter; g.getParameter = function (n) { return n === 0x9246 ? "A real chip" : ask.call(this, n); }; } return g;
  };
  if (saveData) Object.defineProperty(navigator, "connection", { value: { saveData: true } });
};
export default async browser => {
  const problems = []; let looked = 0;
  for (const url of PAGES) for (const [who, what, wants] of [["a chip", { webgl: true }, true], ["a chip and a data saver", { webgl: true, saveData: true }, false], ["no WebGL", { webgl: false }, false]]) {
    const c = await browser.newContext({ viewport: size("1280x800"), reducedMotion: "reduce" }), p = await c.newPage(), errors = [], bad = x => problems.push(`/${name(url)}, ${who}: ${x}`); p.on("pageerror", e => errors.push(e.message.slice(0, 120))); await p.addInitScript(story, what); await p.goto(BASE + url);
    if (!await p.locator("#world").count()) { await c.close(); continue; } looked++;
    const on = await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: wants ? 60000 : 5000 }).then(() => true, () => false), offer = p.locator("#site a", { hasText: "Turn on the 3D" });
    if (on !== wants) bad(wants ? "the 3D doesn't load by itself" : "the 3D loads, and it shouldn't"); if (await offer.count() !== (wants ? 0 : 1)) bad(`the Menu ${wants ? "offers what is already on" : "has no way to turn on the 3D"}`);
    if (!wants && await offer.count()) {
      if (await p.evaluate(() => performance.getEntriesByType("resource").some(r => /\/(part-|home|kit)[^/]*\.js$/.test(r.name) && r.encodedBodySize > 50000))) bad("the 3D engine was downloaded for nothing");
      if (await p.evaluate(() => [...document.querySelectorAll(".box>img,.ob img")].some(i => getComputedStyle(i).opacity !== "1"))) bad("a still picture is hidden");
      await p.click("#menu"); await offer.click(); const went = await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: what.webgl ? 60000 : 3000 }).then(() => true, () => false);
      if (went !== what.webgl) bad("asking for the 3D does the wrong thing"); if (!what.webgl && !/can't run here/.test(await p.locator("#cliout").innerText())) bad("asking for the 3D gives no answer");
    }
    errors.forEach(bad); await c.close();
  }
  return looked ? problems : null;
};
