// RoamArc: the scroll picks what is on the phone, the phone and the truck stand still while the words go by, and a lap ends where it began.
import { PAGES, size, visit } from "./lib.mjs"; import { readFileSync } from "node:fs";
const URL = "projects/roamarc/", STOPS = ["welcome", "drive", "heatmap", "regions", "badges", "garage"];
const seen = p => p.evaluate(() => [...document.querySelectorAll("#phone .screen")].filter(e => +getComputedStyle(e).opacity > 0.5).map(e => e.dataset.screen).join());
/** Puts the truck `k` of the way through a stop. */
const at = (p, id, k) => p.evaluate(([id, k]) => { document.getElementById("film").scrollIntoView({ behavior: "instant" }); for (let i = 0; i < 15; i++) { const s = document.querySelector(`[data-stop=${id}]`).getBoundingClientRect(), t = document.getElementById("ride").getBoundingClientRect(); scrollBy({ top: s.top + s.height * k - t.top - t.height * 0.7, behavior: "instant" }); } }, [id, k]);
export default async browser => {
  if (!PAGES.includes(URL)) return null; const problems = [], bad = x => problems.push(x);

  for (const s of ["320x568", "390x844", "844x390", "768x1024", "1280x800", "1920x1080", "2560x1440"]) {
    const { p, c, faults } = await visit(browser, URL, { world: false, viewport: size(s) }), { height } = size(s), spots = [];
    for (const id of STOPS) {
      // On a phone the words of a stop go by under the picture, so the headline is there at the start of it.
      await at(p, id, 0.45); await p.waitForTimeout(120); const on = await seen(p); if (on !== id) bad(`${s}: at ${id} the phone shows ${on || "nothing"}`); if (await p.evaluate(() => { const a = document.getElementById("phone").getBoundingClientRect(), b = document.querySelector(".stops").getBoundingClientRect(); return a.left < b.right - 1; })) { await at(p, id, 0.12); await p.waitForTimeout(120); }
      const q = await p.evaluate(id => { const r = e => { const { top, bottom, left, right } = e.getBoundingClientRect(); return { top, bottom, left, right }; }, stop = document.querySelector(`[data-stop=${id}]`); return { phone: r(document.getElementById("phone")), truck: r(document.getElementById("ride")), title: r(stop.querySelector("h3")), words: r(stop.firstElementChild), bar: document.getElementById("cli").getBoundingClientRect().top }; }, id);
      // The film is still coming up during the first stop. From the second one on it is pinned.
      if (id !== "welcome" && (q.phone.top < 0 || q.phone.bottom > q.bar)) bad(`${s}: at ${id} the phone goes from ${Math.round(q.phone.top)} to ${Math.round(q.phone.bottom)}, and the window ends at ${Math.round(q.bar)}`); if (q.truck.bottom > q.bar || q.truck.top < 0) bad(`${s}: at ${id} the truck is out of the window`);
      const beside = q.title.right <= q.phone.left + 1; if (!beside && q.title.top < q.phone.bottom) bad(`${s}: at ${id} the phone is over the headline`); if (q.title.bottom > q.bar || q.title.top < 0) bad(`${s}: at ${id} the headline is out of the window`); if (height > 800 && q.phone.left < q.words.right && id !== "garage" && q.words.bottom - 48 > q.bar) bad(`${s}: at ${id} the words end ${Math.round(q.words.bottom - 48 - q.bar)} px below the window`);
      spots.push([Math.round(q.phone.top), Math.round(q.truck.top)].join());
    }
    if (new Set(spots.slice(1, 5)).size > 1) bad(`${s}: the phone or the truck moves while the words go by: ${[...new Set(spots)].join(" and ")}`); problems.push(...faults); await c.close();
  }

  // With the full motion: how much of a stop has happened goes with the scroll, forth and back.
  { const { p, c } = await visit(browser, URL, { world: false, motion: true }), parts = () => p.evaluate(() => [...document.querySelectorAll("[data-screen=heatmap] [data-part]")].reduce((n, e) => n + +e.style.opacity, 0)); const n = []; for (const k of [0.05, 0.25, 0.7, 0.25]) { await at(p, "heatmap", k); await p.waitForTimeout(150); n.push(await parts()); }
    if (!(n[0] < 2 && n[1] > n[0] + 2 && n[2] > n[1] + 2 && Math.abs(n[3] - n[1]) < 0.6)) bad(`the drive doesn't draw with the scroll: ${n.map(x => x.toFixed(1)).join(", ")}`);
    const moved = await p.evaluate(() => [...document.querySelectorAll("#film *")].flatMap(e => getComputedStyle(e).transitionProperty.split(", ")).filter(x => !/^(all|none|opacity|transform)$/.test(x))); if (moved.length) bad(`something animates its ${moved[0]}`);
    // The skins and the two copies of the drive, by mouse and by key.
    await at(p, "garage", 0.6); const color = () => p.evaluate(() => getComputedStyle(document.querySelector("[data-screen=garage] .lit")).fill), was = await color(); await p.click("[data-skin=mint]"); if (await color() === was) bad("a skin changes nothing"); await p.keyboard.press("ArrowRight"); if (await p.getAttribute("#phone", "data-skin") !== "glacier") bad("the arrow keys don't pick a skin"); if (await p.locator(".name.now").count() !== 1) bad("the phone doesn't show the name of one skin");
    const cut = () => p.evaluate(() => [...document.querySelectorAll("#map .cut")].map(e => getComputedStyle(e).opacity)); if ((await cut()).some(x => x !== "0")) bad("the shared drive shows a part that it leaves out"); await p.click("[data-copy=mine]"); await p.waitForTimeout(400); if ((await cut()).some(x => x !== "1")) bad("my own copy isn't whole"); await c.close(); }

  // Without scripts: all six screens, all words, and no button that does nothing.
  { const { p, c } = await visit(browser, URL, { world: false, javaScriptEnabled: false }); if ((await seen(p)).split(",").length !== 6) bad(`without scripts the page shows ${await seen(p)}`); if (await p.locator("#lap:visible,#skins:visible,#copy:visible").count()) bad("without scripts a button shows"); await c.close(); }

  // The lap: by button, by tap and by key.
  { const { p, c, faults } = await visit(browser, URL, { motion: true }), now = () => p.evaluate(() => window.ksw.drive()); await p.waitForTimeout(1500); const a = await now(); if (!a.out) bad("3D: at first the truck isn't on the road"); await p.click("#lap"); await p.waitForFunction(() => { const d = window.ksw.drive(); return d.lap > 1.9 && Math.abs(d.lap % 1 - 0.44) < 0.002; }, null, { timeout: 60000 }).catch(() => bad("3D: the lap doesn't end")); const b = await now(); if (Math.abs(b.lap - a.lap - 1) > 0.01) bad(`3D: a lap goes from ${a.lap.toFixed(2)} to ${b.lap.toFixed(2)}`);
    await p.focus("#lap"); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(300); if (!(await now()).turned) bad("3D: the arrow keys don't turn it"); const q = await p.locator("#top .box").boundingBox(); await p.mouse.click(q.x + q.width * 0.6, q.y + q.height * 0.5); if ((await now()).goal !== b.goal + 1) bad("3D: a click on it doesn't start a lap"); problems.push(...faults); await c.close(); }

  // Nothing real: no maker, no real street, no real town. The screenshots of the app have those, so they stay off this page.
  const page = readFileSync("out/projects/roamarc/index.html", "utf8"); for (const no of [/images\/roamarc\/(?!parks|badges|skins)/, /\bApple Maps\b/i, /Toyota|GR86/i, /Brooklyn|Rochester, NY|Chili/i]) if (no.test(page.split("<footer")[0])) bad(`the page has ${no} on it`);
  { const { p, c } = await visit(browser, URL, { viewport: size("390x844"), world: false }), tall = await p.evaluate(() => document.documentElement.scrollHeight / 844); console.log(`     ${tall.toFixed(2)} phone screens`); if (tall > 11) bad(`it is ${tall.toFixed(2)} phone screens. The limit is 11`); await c.close(); }
  return problems;
};
