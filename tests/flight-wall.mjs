// Flight Wall: the sign is dimmed at night, it comes apart and turns round, the live numbers say no more than the feed, and the message goes from stop to stop.
import { BASE, PAGES, show, size, visit } from "./lib.mjs";
const URL = "projects/flight-wall/", NOON = "2026-12-22T17:00:00Z", NIGHT = "2026-12-23T05:30:00Z", DIM = ". Dimmed, I sleep in there.";
export default async (browser, { app }) => {
  if (!PAGES.includes(URL)) return null; const problems = [], bad = x => problems.push(x), feed = (p, f) => p.evaluate(f => document.querySelector(`[data-feed=${f}]`).textContent, f), picture = p => p.evaluate(() => document.querySelector("#top .box img").src.split("/").at(-1)), said = p => p.locator("#signsay").innerText();
  /** Opens the page with a feed that `change` made out of the loud one. */
  const open = async (at, change, more = {}) => { const doc = await (await fetch(BASE + "live.json")).json(), by = Math.round((new Date(at) - Date.now()) / 1000); doc.updated = Math.round(Date.now() / 1000) + by - 60; change?.(doc); const c = await browser.newContext({ reducedMotion: "reduce", viewport: size("1280x800"), ...more }), p = await c.newPage(); await p.route("**/live.json", r => change === null ? r.abort() : r.fulfill({ json: doc }));
    await p.addInitScript(by => { const Real = Date; globalThis.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + by); } static now() { return Real.now() + by; } }; }, by * 1000); await p.goto(BASE + URL); await p.waitForTimeout(500); return { p, c }; };
  app.feed = "loud";

  // By day: example flights, and the buttons change the picture without the 3D.
  { const { p, c, faults } = await visit(browser, URL, { world: false, at: NOON }); if (await said(p) !== "Example flights") bad(`by day it says "${await said(p)}"`); if (await p.locator("#round,.tip").filter({ visible: true }).count() > 1) bad("it can't turn without the 3D, and there is a button for it");
    await p.click("#apart"); if (!/-apart\./.test(await picture(p)) || await p.locator("#apart").innerText() !== "Put it back") bad(`apart shows ${await picture(p)}`); if ((await c.request.get(await p.evaluate(() => document.querySelector("#top .box img").src))).status() !== 200) bad("no picture of it apart"); await p.click("#apart"); if (!/still-flight-wall\.webp/.test(await picture(p))) bad(`together shows ${await picture(p)}`); problems.push(...faults); await c.close(); }

  // At night it is on and dimmed, with the examples and with a real plane.
  { const { p, c } = await open(NIGHT, d => { d.flights.on_board = null; }); if (await said(p) !== "Example flights" + DIM) bad(`at night it says "${await said(p)}"`); if (!/-dim\./.test(await picture(p))) bad(`at night it shows ${await picture(p)}`); if (await feed(p, "on_board") !== "No plane right now") bad(`at night the board says "${await feed(p, "on_board")}"`); await c.close(); }
  { const { p, c } = await open(NIGHT, d => { d.flights.on_board = { type: "Airbus A320", alt_ft: 34000 }; }); if (await said(p) !== "On the real one right now" + DIM) bad(`a real plane is on at night, and it says "${await said(p)}"`); if (await feed(p, "on_board") !== "Airbus A320, 34,000 ft") bad(`on the board: ${await feed(p, "on_board")}`); await c.close(); }

  // The numbers: from the feed, with their age, and a dash when there is none.
  for (const [what, change, when, n] of [["fresh", d => d, /^Updated/, /\d/], ["old", d => { d.updated -= 7200; }, /2 hours ago/, /\d/], ["not answering", d => { d.flights.stale = true; }, /last good answer/, /\d/], ["empty", d => { d.flights = null; }, /^No feed/, /–/], ["gone", null, /^No feed/, /–/], ["from the future", d => { d.updated += 172800; }, /^No feed/, /–/], ["half", d => { delete d.flights.heard_today; }, /^Updated/, /–/]]) {
    const { p, c } = await open(NOON, change), a = await feed(p, "when"), b = await feed(p, "heard_today"); if (!when.test(a) || !n.test(b)) bad(`${what} feed: heard today is "${b}" and it says "${a}"`); await c.close(); }

  // Five stops: the scroll moves it, a click and the arrow keys pick one, and after that the scroll leaves it alone.
  { const { p, c } = await visit(browser, URL, { world: false, at: NOON }), at = () => p.evaluate(() => document.querySelector("#stops").dataset.at), roll = k => p.evaluate(k => { const r = document.querySelector("#dots").getBoundingClientRect(); scrollBy({ top: r.top + r.height / 2 - innerHeight * k, behavior: "instant" }); }, k), lit = () => p.evaluate(() => { const v = document.querySelector("#dots"), d = v.getContext("2d").getImageData(0, 0, v.width, v.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 90) n++; return n; });
    await roll(0.8); await p.waitForTimeout(150); if (await at() !== "0") bad(`below the middle it is at stop ${await at()}`); await roll(0.2); await p.waitForTimeout(150); if (await at() !== "4") bad(`above the middle it is at stop ${await at()}`);
    const seen = new Set(); for (let i = 0; i < 5; i++) { await p.click(`[data-stop="${i}"]`); await p.waitForTimeout(80); const n = await lit(), say = await p.locator("#dots-say").innerText(); if (n < 300) bad(`stop ${i}: the board is dark`); seen.add(n + say); } if (seen.size !== 5) bad("two stops look the same");
    await p.keyboard.press("ArrowRight"); if (await at() !== "0") bad("the arrow keys don't go round"); await roll(0.2); await p.waitForTimeout(150); if (await at() !== "0") bad("the scroll moves it after a pick"); await c.close(); }
  { const { p, c } = await visit(browser, URL, { world: false, javaScriptEnabled: false }); if (await p.locator("#stops li p:visible").count() !== 5) bad("without scripts the five stops aren't all there"); if (await p.locator("#signbar,.dots").filter({ visible: true }).count()) bad("without scripts there are buttons that do nothing"); await c.close(); }

  // The 3D: it lights up, comes apart and turns, and a tap on the sign brings the next plane.
  { const { p, c, faults } = await visit(browser, URL, { at: NOON }); await show(p, "#top"); const wall = () => p.evaluate(() => window.ksw.wall()), one = await wall(); if (one.lit < 1000 || one.apart) bad(`3D: at first ${JSON.stringify(one)}`); await p.evaluate(() => window.ksw.next()); await p.waitForTimeout(400); const two = await wall(); if (two.lit === one.lit) bad("3D: no next plane");
    await p.click("#apart"); await p.click("#round"); await p.mouse.move(5, 5); await p.waitForTimeout(500); const three = await wall(); if (three.apart !== 1 || !three.back || Math.abs(three.yaw - two.yaw) < 2) bad(`3D: apart and round: ${JSON.stringify(three)}`); await p.evaluate(() => { window.ksw.sign.asleep = true; window.ksw.show(); }); await p.waitForTimeout(400); { const four = await wall(); if (!four.lit || four.sum >= three.sum * 0.7) bad(`3D: at night it isn't dimmed: ${JSON.stringify(four)}`); } problems.push(...faults); await c.close(); }

  { const { p, c } = await visit(browser, URL, { viewport: size("390x844"), world: false }), tall = await p.evaluate(() => document.documentElement.scrollHeight / 844); if (tall > 9.05) bad(`it is ${tall.toFixed(2)} phone screens. The limit is 9`); await c.close(); }
  return problems;
};
