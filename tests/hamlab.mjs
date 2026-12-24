// HamLab: a layer of the rack lights up in the 3D, in the picture and in the words, and nothing says more about the servers than the feed or he does.
import { BASE, PAGES, show, size, visit } from "./lib.mjs";
const URL = "projects/hamlab/", LAYERS = { edge: [2, 4], core: [5, 6, 7, 8, 9, 10], compute: [15, 17, 19, 21], storage: [24], identity: [10, 17, 19], watch: [6, 10, 15, 17, 19, 21, 24] };
const words = p => p.evaluate(() => [...document.querySelectorAll("#said>div")].filter(d => d.checkVisibility({ visibilityProperty: true })).map(d => d.dataset.layer).join());
export default async (browser, { app }) => {
  if (!PAGES.includes(URL)) return null; const problems = [], bad = x => problems.push(x);

  // The buttons, the arrow keys and the command, without the 3D.
  { const { p, c, faults } = await visit(browser, URL, { world: false });
    if (await words(p) !== "compute") bad(`at first it shows ${await words(p)}`);
    for (const l in LAYERS) { await p.click(`#pick [data-layer=${l}]`); const [src, on] = await p.evaluate(() => [document.querySelector("#layers .box img").src, document.querySelector("#pick [aria-pressed=true]").dataset.layer]); if (await words(p) !== l || on !== l || !src.endsWith(`still-hamlab-${l}.webp`)) bad(`${l}: the words are ${await words(p)}, the button is ${on}, the picture is ${src.split("/").at(-1)}`); if ((await c.request.get(src)).status() !== 200) bad(`${l} has no picture`); }
    await p.focus("#pick [data-layer=watch]"); await p.keyboard.press("ArrowRight"); if (await words(p) !== "edge") bad("the arrow keys don't go round"); await p.keyboard.press("ArrowLeft"); if (await words(p) !== "watch") bad("the arrow keys don't go back");
    await p.fill("#cmd", "layer storage"); await p.keyboard.press("Enter"); if (await words(p) !== "storage") bad("the command layer does nothing");
    const tall = async () => p.evaluate(() => document.querySelector("#said").offsetHeight), a = await tall(); await p.click("#pick [data-layer=edge]"); if (a !== await tall()) bad("the words of a layer move the page"); if (await p.locator(".tip:visible").count()) bad("a hint for the 3D shows without the 3D"); problems.push(...faults); await c.close(); }
  { const { p, c } = await visit(browser, URL, { world: false, javaScriptEnabled: false }); if ((await words(p)).split(",").length !== 6) bad("without scripts not all of the layers are there"); if (await p.locator("#pick").isVisible()) bad("without scripts the buttons show"); await c.close(); }

  // What it says about the servers. Parked is his plan, and all else comes from the feed.
  for (const feed of ["loud", "stale", ""]) { app.feed = feed; const { p, c } = await visit(browser, URL, { world: false }); await p.waitForTimeout(500); const t = await p.locator("#said [data-layer=compute]").innerText(), n = (t.match(/parked/gi) || []).length;
    if (n !== 1) bad(`${feed || "no"} feed: it says ${n} times that a server is parked: ${t}`); if (!feed && /right now|are on|is on/.test(t)) bad(`no feed: it says "${t}"`); if (feed === "stale" && !/ago/.test(t)) bad(`old feed: it doesn't say how old: ${t}`); await c.close(); }
  app.feed = "loud"; { const c = await browser.newContext(), p = await c.newPage(), doc = await (await fetch(BASE + "live.json")).json(); doc.lab.hosts = ["on", "on", "on", "on"]; Object.assign(doc.lab.services.find(s => s.name === "PowerEdge hosts"), { on: 4, parked: 0, state: "up" }); await p.route("**/live.json", r => r.fulfill({ json: doc })); await p.goto(BASE + URL); await p.waitForTimeout(500); const t = await p.locator("#said [data-layer=compute]").innerText(); if (/parked/i.test(t)) bad(`the fourth server runs, and it still says parked: ${t}`); await c.close(); }

  // The 3D: the units of the layer are lit and all others are at a fifth. The parked server stays dark and shut.
  { const { p, c, faults } = await visit(browser, URL, { viewport: size("1280x800") }); await show(p, "#layers"); const floors = () => p.evaluate(() => { const f = window.ksw.floors(); return { layer: f.layer, units: f.units }; });
    for (const [l, mine] of Object.entries(LAYERS)) { await p.click(`#pick [data-layer=${l}]`); await p.mouse.move(5, 5); await p.waitForTimeout(500); const f = await floors(); if (f.layer !== l) bad(`3D: ${f.layer} is lit, not ${l}`);
      for (const u of f.units) { const want = mine.includes(u.n) ? u.kind === "parked" ? 0.5 : 1 : 0.2; if (Math.abs(u.lit - want) > 0.01) bad(`3D, ${l}: the unit at ${u.n} is at ${u.lit}, not ${want}`); if (u.kind === "parked" && u.open) bad(`3D, ${l}: the parked server is open`); if (!mine.includes(u.n) && u.out) bad(`3D, ${l}: the unit at ${u.n} comes out`); }
      if (!f.units.some(u => u.n === 21 && u.kind === "parked")) bad("3D: the fourth server isn't parked"); }
    for (const [n, l] of [[24, "storage"], [15, "compute"], [10, "core"]]) { const [x, y] = await p.evaluate(n => window.ksw.floors().at(n), n); await p.mouse.click(x, y); await p.waitForTimeout(400); if (await words(p) !== l) bad(`3D: a click on the unit at ${n} shows ${await words(p)}, not ${l}`); }
    if (!await p.locator("#layers .tip:visible").count()) bad("3D: no hint"); problems.push(...faults); await c.close(); }

  // The labels: none touches another one or leaves its frame, and none has a maker's model number on it.
  for (const s of ["900x600", "1024x768", "1280x800", "1920x1080", "2560x1440"]) { const { p, c } = await visit(browser, URL, { viewport: size(s) }); await show(p, "#layers"); for (const l in LAYERS) { await p.click(`#pick [data-layer=${l}]`); await p.waitForTimeout(500);
    const tags = await p.evaluate(() => { const f = document.querySelector("#layers .fig").getBoundingClientRect(); return [...document.querySelectorAll("[data-tag^=l-]")].filter(t => t.style.opacity === "1").map(t => { const q = t.getBoundingClientRect(); return { t: t.textContent, l: q.left, r: q.right, a: q.top, b: q.bottom, out: q.left < f.left || q.right > f.right || q.top < f.top || q.bottom > f.bottom }; }); });
    if (!tags.length) bad(`${s}, ${l}: no labels`); tags.forEach((a, i) => { if (a.out) bad(`${s}, ${l}: "${a.t}" leaves the frame`); if (/HL15|EX4400|Pro Max/.test(a.t)) bad(`"${a.t}" is a model number`); for (const b of tags.slice(i + 1)) if (a.l < b.r && b.l < a.r && a.a < b.b + 2 && b.a < a.b + 2) bad(`${s}, ${l}: "${a.t}" touches "${b.t}"`); }); } await c.close(); }

  { const { p, c } = await visit(browser, URL, { viewport: size("390x844"), world: false }), tall = await p.evaluate(() => document.documentElement.scrollHeight / 844); if (tall > 9.05) bad(`it is ${tall.toFixed(2)} phone screens. The limit is 9`); await c.close(); }
  return problems;
};
