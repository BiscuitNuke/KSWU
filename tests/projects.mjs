// The list of projects: the filter by mouse, by key and by address, without scripts, and with ten times the rows. Then the three objects that only this page has.
import { BASE, PAGES, visit } from "./lib.mjs";
const AT = "projects/", KINDS = ["security", "infrastructure", "software", "hardware"];
export default async browser => {
  if (!PAGES.includes(AT)) return null; const problems = [], bad = x => problems.push(x);
  { // Without scripts all rows are there, and there is no filter that does nothing.
    const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(BASE + AT + "#security"); const n = await p.locator("#work .row:visible").count(), all = await p.locator("#work .row").count();
    if (!all || n !== all) bad(`without scripts ${n} of ${all} rows show`); if (await p.locator("#sift").isVisible()) bad("without scripts the filter shows"); await c.close();
  }
  const { p, c, faults } = await visit(browser, AT, { world: false }), all = await p.locator("#work .row").count(), look = () => p.evaluate(() => ({ n: document.querySelectorAll("#work .rows>li:not([hidden])").length, on: [...document.querySelectorAll("#sift [aria-pressed=true]")].map(b => b.dataset.g).join(), says: document.getElementById("shown").textContent, hash: location.hash }));
  const check = async (what, g) => { const s = await look(), want = g ? await p.locator(`#work .rows>li[data-g~=${g}]`).count() : all; if (s.n !== want || s.on !== g || !want) bad(`${what}: ${s.n} rows and "${s.on}" is on, not ${want} and "${g}"`); if (g && s.says !== `Showing ${want} of ${all}`) bad(`${what}: a screen reader hears "${s.says}"`); return s; };
  await check("at first", ""); const steps = await p.evaluate(() => history.length);
  for (const g of [...KINDS, ""]) {
    const b = p.locator(`#sift [data-g="${g}"]`), count = +await b.locator("small").textContent(); await b.click(); const s = await check(`a click on ${g || "all"}`, g); if (s.n !== count) bad(`the button ${g || "all"} says ${count}, and ${s.n} rows show`); if (s.hash !== (g && "#" + g)) bad(`after a click on ${g || "all"} the address ends in "${s.hash}"`);
    const small = await b.boundingBox(); if (small.height < 44) bad(`the button ${g || "all"} is ${small.height} px high`);
  }
  if (await p.evaluate(() => history.length) !== steps) bad("each click on the filter is a step for the Back button");
  // By key: Tab goes from one button to the next, and Enter or the space bar picks it.
  await p.locator('#sift [data-g=""]').focus(); await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); await check("Tab and Enter", KINDS[0]); await p.keyboard.press("Tab"); await p.keyboard.press("Space"); await check("Tab and the space bar", KINDS[1]);
  // By address, when it changes and when it is there from the start. A word that is no filter shows everything.
  await p.evaluate(() => { location.hash = "hardware"; }); await p.waitForTimeout(100); await check("a new address", "hardware"); await p.evaluate(() => { location.hash = "nothing"; }); await p.waitForTimeout(100); await check("an address that is no filter", "");
  await p.fill("#cmd", "clover"); await p.keyboard.press("Enter"); await p.waitForTimeout(200); await check("the command clover", ""); faults.forEach(bad); await c.close();
  for (const g of KINDS) { const { p, c } = await visit(browser, AT + "#" + g, { world: false }), s = await p.evaluate(() => { const r = document.getElementById("sift").getBoundingClientRect(); return [document.querySelector("#sift [aria-pressed=true]").dataset.g, r.top >= 0 && r.bottom < innerHeight]; }); if (s[0] !== g) bad(`/projects/#${g} opens with "${s[0]}"`); if (!s[1]) bad(`/projects/#${g} doesn't open at the list`); await c.close(); }

  // The headline has the same margin on both sides, or more on the right, where the page is wide.
  for (const width of [320, 360, 390, 600, 768, 844, 900, 1280, 1440, 1920, 2560]) { const { p, c } = await visit(browser, AT, { world: false, viewport: { width, height: 800 } }), [l, r] = await p.evaluate(() => { const t = document.createRange(); t.selectNodeContents(document.querySelector("h1")); const q = t.getBoundingClientRect(); return [q.left, document.documentElement.clientWidth - q.right]; }); if (r < l - 1.5) bad(`${width} px: the headline has ${Math.round(l)} px on its left and ${Math.round(r)} px on its right`); if (width < 900 && r > l + 12) bad(`${width} px: the headline leaves ${Math.round(r)} px on its right`); await c.close(); }

  // Ten times the rows, before the scripts look at them.
  { const c = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } }), p = await c.newPage(); await p.route("**/projects-ui.js", async r => { await p.evaluate(() => { const l = document.querySelector("#work .rows"), one = [...l.children]; for (let i = 1; i < 10; i++) l.append(...one.map(e => e.cloneNode(true))); }); r.continue(); }); await p.goto(BASE + AT);
    await p.waitForFunction(() => document.documentElement.dataset.js); const [n, some, ms, wide] = await p.evaluate(() => { const show = () => document.querySelectorAll("#work .rows>li:not([hidden])").length, a = show(), t = performance.now(); document.querySelector("#sift [data-g=security]").click(); document.body.offsetHeight; return [a, show(), performance.now() - t, document.documentElement.scrollWidth > innerWidth]; });
    if (n !== all * 10 || !(some > 0 && some < n)) bad(`with ${all * 10} rows it shows ${n}, then ${some}`); if (ms > 100) bad(`with ${n} rows the filter takes ${Math.round(ms)} ms`); if (wide) bad(`with ${n} rows the page scrolls sideways`); await c.close(); }

  // The padlock, the phone and the truck stand still, open when somebody comes, and shut again. With less motion they wait for the keyboard.
  const live = p => p.waitForFunction(() => { dispatchEvent(new Event("scroll")); return document.querySelector("#work.live"); }, null, { timeout: 90000 }), run = (p, ms) => p.evaluate(ms => new Promise(done => { const end = performance.now() + ms, f = () => { dispatchEvent(new Event("scroll")); performance.now() < end ? requestAnimationFrame(f) : done(); }; f(); }), ms);
  const read = (p, at) => p.evaluate(at => new Promise(done => { const ask = f => { dispatchEvent(new Event("scroll")); requestAnimationFrame(f); }; ask(() => ask(() => { const w = document.getElementById("world"), k = w.width / document.documentElement.clientWidth, r = at ? document.querySelector(at).getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight }, W = at ? 70 : 320, H = at ? 60 : 200, g = Object.assign(document.createElement("canvas"), { width: W, height: H }).getContext("2d"); g.drawImage(w, r.left * k, r.top * k, r.width * k, r.height * k, 0, 0, W, H); done([...g.getImageData(0, 0, W, H).data]); })); }), at);
  const apart = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 3] - b[i + 3]) > 60) n++; return n / (a.length / 4); };
  for (const motion of [true, false]) {
    const { p, c, faults } = await visit(browser, AT, { motion });
    for (const id of ["wannacry", "roamarc", "baja"]) {
      const at = `#work [data-ob=${id}]`, e = p.locator(at), who = id + (motion ? "" : " with less motion"); await p.mouse.move(2, 2); await e.evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await live(p); await run(p, 1500);
      const shut = await read(p, at); if (!shut.some((v, i) => i % 4 === 3 && v > 200)) { bad(`${who} isn't there`); continue; } await run(p, 300); if (apart(shut, await read(p, at)) > 0) bad(`${who} moves while nobody is there`);
      const b = await e.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); let far = 0; for (let i = 0; i < 16 && far < 0.03; i++) { await run(p, motion ? 500 : 100); far = apart(shut, await read(p, at)); if (!motion && i > 2) break; } if (motion && far < 0.03) bad(`${who} stays shut under the mouse`);
      if (!motion) { const under = await read(p, at); await p.mouse.move(2, 2); await p.locator("#work .row", { has: p.locator(`[data-ob=${id}]`) }).focus(); await run(p, 300); if (apart(under, await read(p, at)) < 0.03) bad(`${who} stays shut for the keyboard, or opens under the mouse`); await p.evaluate(() => document.activeElement.blur()); }
      await p.mouse.move(2, 2); let left = 1; for (let i = 0; i < 24 && left > 0.002; i++) { await run(p, 500); left = apart(shut, await read(p, at)); } if (left > 0.002) bad(`${who} doesn't shut again: ${(left * 100).toFixed(1)}% of it is different`);
    }
    // The objects go where their rows go. An object whose row is away isn't drawn.
    await p.evaluate(() => { document.querySelector("#sift [data-g=hardware]").click(); document.getElementById("work").scrollIntoView({ behavior: "instant" }); }); await run(p, 1200); const seen = await p.evaluate(() => [...document.querySelectorAll("#work [data-ob]")].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return [r.left - 14, r.top - 14, r.right + 14, r.bottom + 14].map((v, i) => v / (i % 2 ? innerHeight : innerWidth)); })), d = await read(p); let stray = 0, hit = new Set();
    for (let y = 0; y < 200; y++) for (let x = 0; x < 320; x++) if (d[(y * 320 + x) * 4 + 3] > 60) { const i = seen.findIndex(([l, t, r, b]) => x / 320 >= l && x / 320 <= r && y / 200 >= t && y / 200 <= b); i < 0 ? stray++ : hit.add(i); }
    if (stray) bad(`with the filter on, ${stray} points of 3D lie outside of the rows that show`); if (hit.size !== seen.length) bad(`with the filter on, ${hit.size} of ${seen.length} rows have their object`);
    faults.forEach(bad); await c.close();
  }
  return problems;
};
