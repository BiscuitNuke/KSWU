// The Baja page: a number on the drawing shows its place on the truck and its line in the list, and the hood of the 3D truck opens by button, by key, by tap and by command.
import { readFileSync } from "node:fs"; import { PAGES, show, size, visit } from "./lib.mjs"; import { projects } from "../lib/profile.ts";
const URL = "projects/baja/", { sheet, photos } = projects.find(p => p.slug === "baja"), numbered = sheet.items.filter(i => i.n);
const lit = p => p.evaluate(() => [".manual a.on", ".manual svg>g.on", ".manual tr.on"].map(s => [...document.querySelectorAll(s)].map(e => e.dataset.n).join()));
export default async browser => {
  if (!PAGES.includes(URL)) return null; const problems = [], bad = x => problems.push(x);

  // The photos have no hidden data about where or when they were taken.
  for (const { src } of photos) for (const f of [src, src.replace("-1200", "-720")]) if (/EXIF|XMP |ICCP/.test(readFileSync("public" + f).toString("latin1", 0, 4096))) bad(`${f} carries hidden data`);

  // The whole list and all numbers are there without scripts. A number is a link to its line then.
  { const { p, c } = await visit(browser, URL, { world: false, javaScriptEnabled: false }); const words = await p.locator(".manual table").innerText(); for (const i of sheet.items) if (!words.includes(i.name) || !words.includes(i.note)) bad(`without scripts the list has no "${i.name}"`);
    for (const { n } of numbered) if (!await p.locator(`tr#item-${n}`).count() || await p.locator(`.manual a[data-n="${n}"]`).getAttribute("href") !== `#item-${n}`) bad(`without scripts number ${n} goes nowhere`); if (await p.locator("#hood").isVisible()) bad("without scripts the button for the hood shows"); await c.close(); }

  for (const s of ["390x844", "844x390", "1280x800"]) { const { p, c, faults } = await visit(browser, URL, { viewport: size(s), world: false }); if (await p.locator(".tip:visible").count()) bad(`${s}: a hint for the 3D shows without the 3D`);
    await p.evaluate(() => { const r = document.querySelector(".manual .draw").getBoundingClientRect(); scrollBy({ top: r.top - 6, behavior: "instant" }); }); const img = await p.evaluate(async () => { const i = document.querySelector(".plan img"); i.loading = "eager"; await i.decode(); return i.naturalWidth; }); if (!img) bad(`${s}: the lines of the truck don't load`);
    for (const { n, name, note } of numbered) { await p.locator(`.manual a[data-n="${n}"]`).click(); await p.waitForTimeout(80); const on = await lit(p); if (on.join("|") !== `${n}|${n}|${n}`) bad(`${s}: number ${n} lights ${on.join(" | ")}`); if (await p.locator("#told").innerText() !== `${name}. ${note}`) bad(`${s}: number ${n} isn't read out`);
      const seen = await p.evaluate(n => { const bar = document.getElementById("cli").getBoundingClientRect().top, q = e => e.getBoundingClientRect(), row = q(innerWidth < 1100 ? document.getElementById("told") : document.querySelector(`tr[data-n="${n}"]`)), knob = q(document.querySelector(`.manual a[data-n="${n}"] .knob`)); return { row: row.height > 20 && row.top >= 0 && row.bottom <= bar + 1, knob: knob.bottom > 0 && knob.top < bar }; }, n); if (!seen.row) bad(`${s}: what number ${n} is, isn't in view`); if (!seen.knob) bad(`${s}: number ${n} is out of view while its words show`); }
    await p.locator('.manual a[data-n="7"]').click(); if ((await lit(p)).join("")) bad(`${s}: the same number again doesn't put it out`); await p.locator('tr[data-n="4"] td').last().click(); if ((await lit(p))[0] !== "4") bad(`${s}: a click on a line doesn't show its number`);
    await p.locator('.manual a[data-n="2"]').focus(); await p.keyboard.press("Enter"); if ((await lit(p))[2] !== "2") bad(`${s}: Enter on a number does nothing`); await p.fill("#cmd", "part 6"); await p.keyboard.press("Enter"); if ((await lit(p))[2] !== "6") bad(`${s}: the command part does nothing`);
    // Each number can be hit with a finger, and none lies on another one.
    const hits = await p.evaluate(() => [...document.querySelectorAll(".manual .plan a")].map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; })); hits.forEach(([x, y, w], i) => { if (w < 43.5) bad(`${s}: number ${i + 1} is ${w.toFixed(0)} px for a finger`); for (const [X, Y] of hits.slice(i + 1)) if (Math.hypot(x - X, y - Y) < w * 0.75) bad(`${s}: number ${i + 1} is too close to another one`); });
    problems.push(...faults); await c.close(); }

  // The truck: the hood and the engine, in each way that a visitor can ask for it.
  { const { p, c, faults } = await visit(browser, URL, { viewport: size("1280x800") }); await show(p, "#top"); const now = () => p.evaluate(() => window.ksw.baja()), b = p.locator("#hood button"); if ((await now()).p) bad("the hood is open at first"); if (!await p.locator("#hood .tip").isVisible()) bad("3D: no hint");
    const until = async want => { for (let k = 0; k < 25 && (await now()).p !== want; k++) await p.waitForTimeout(200); };
    await b.click(); await until(1); if ((await now()).p !== 1 || await b.getAttribute("aria-pressed") !== "true") bad("the button doesn't open the hood"); await b.focus(); await p.keyboard.press("Enter"); await until(0); if ((await now()).p) bad("Enter doesn't shut the hood"); await p.fill("#cmd", "hood"); await p.keyboard.press("Enter"); await until(1); if ((await now()).p !== 1) bad("the command hood does nothing"); await p.keyboard.press("Escape");
    const r = await p.locator("#top .box").boundingBox(), x = r.x + r.width / 2, y = r.y + r.height * 0.45; await p.mouse.click(x, y); await until(0); if ((await now()).p) bad("a tap on the truck doesn't shut the hood");
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 200, y, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(300); const t = await now(); if (!(t.hand[0] > 0.5)) bad("a pull doesn't turn the truck"); if (t.open) bad("a pull opens the hood"); problems.push(...faults); await c.close(); }

  { const { p, c } = await visit(browser, URL, { viewport: size("390x844"), world: false }), tall = await p.evaluate(() => document.documentElement.scrollHeight / 844); console.log(`     /projects/baja/: ${tall.toFixed(2)} phone screens`); if (tall > 9.05) bad(`it is ${tall.toFixed(2)} phone screens. The limit is 9`); await c.close(); }
  return problems;
};
