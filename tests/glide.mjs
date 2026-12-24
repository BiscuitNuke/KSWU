// The Menu moves cleanly. Every frame is measured: the edge only goes one way, nothing behind it shifts, a second tap turns it around, and a tapped group stays in view.
// Opening and closing are measured in Firefox too, if it is installed. Firefox takes a closed popover off the page at once, so it needs its own look.
import { createRequire } from "node:module"; import { PAGES, size, visit } from "./lib.mjs";
const SIZES = ["390x844", "320x568", "700x900", "1440x900"];
const spy = () => {
  const $ = s => document.querySelector(s), site = $("#site"), menu = $("#menu"), h1 = $("h1"), wipe = $(".wipe"), list = $(".list"), slab = $(".edge");
  window.film = (act, ms, look, more) => new Promise(done => { const out = [], t0 = performance.now(); act(); const f = () => { out.push({ t: performance.now() - t0, ...look() }); const t = performance.now() - t0; t < ms || (more && t < 9000 && out.at(-1).way !== null) ? requestAnimationFrame(f) : done(out); }; requestAnimationFrame(f); });
  // Asking for the transform first brings Firefox up to date. It leaves a move to the graphics chip and answers with an old place otherwise.
  // `top` is the straight top of the window that moves, `y` is where the words are, `gap` is from that top to the slab.
  window.lookSheet = () => { getComputedStyle(wipe).transform; const r = h1.getBoundingClientRect(), b = menu.getBoundingClientRect(), w = wipe.getBoundingClientRect(), a = wipe.getAnimations().find(x => x.transitionProperty === "transform"); return { shown: getComputedStyle(site).display !== "none", way: a ? a.effect.getComputedTiming().progress : null, top: w.top, y: list.getBoundingClientRect().top, gap: w.top - slab.getBoundingClientRect().top, covered: !!window.ksw.covered, inFront: site.matches(":popover-open"), x: r.left, hy: r.top, w: r.width, bx: b.left, bw: b.width, tall: list.scrollHeight }; };
  window.lookFold = i => { const d = document.querySelectorAll("#site details"), s = site.getBoundingClientRect(), g = d[i].getBoundingClientRect(); return { top: g.top - s.top, first: d[0].getBoundingClientRect().top - s.top, bottom: g.bottom - s.bottom, tall: g.height, all: list.scrollHeight, side: list.scrollWidth - list.clientWidth }; };
};
const film = (p, taps, ms) => p.evaluate(([taps, ms]) => window.film(() => { for (let i = 0; i < taps; i++) i ? setTimeout(() => document.getElementById("menu").click(), i * 120) : document.getElementById("menu").click(); }, ms, window.lookSheet, true), [taps, ms]);
const same = (bad, f, looks) => { for (const [k, what] of looks) { const v = f.map(x => x[k]), by = Math.max(...v) - Math.min(...v); if (by > .6) bad(`${what} moves by ${by.toFixed(1)} px`); } };
const PAGE = [["x", "the headline behind the Menu"], ["hy", "the page behind the Menu"], ["w", "the headline's width"], ["bx", "the Menu button"], ["bw", "the Menu button's width"]];
/** What holds in each frame that shows the sheet, on the way in and on the way out. The list has no size while it is closed. */
const sheet = (bad, f, when) => {
  const on = f.filter(x => x.shown); if (!on.some(x => x.way > 0 && x.way < 1)) return bad(`the Menu ${when} with no transition`);
  same(bad, on, [["tall", `the list, while it ${when},`], ["y", `the words, while it ${when},`], ["gap", `the slab on the sheet's top, while it ${when},`]]); same(bad, f, PAGE);
  if (on.some(x => !x.inFront)) bad(`it falls behind the page while it ${when}`); if (on.some(x => !x.covered)) bad(`the 3D draws while it ${when}`);
};
const ways = f => { const on = f.filter(x => x.shown), d = on.slice(1).map((x, k) => x.top - on[k].top).filter(d => Math.abs(d) > 1).map(Math.sign); return d.filter((x, k) => k && x !== d[k - 1]).length; };
const opening = async (p, bad) => {
  const start = await p.evaluate(() => window.lookSheet()), open = await film(p, 1, 1000); sheet(bad, open, "opens"); same(bad, [start, ...open], PAGE); if (ways(open)) bad("the edge goes back while it opens"); if (open.at(-1).way !== null) bad("it never stops opening");
  const long = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".wipe")).transitionDuration)); if (!(long > 0.1 && long <= 0.5)) bad(`the Menu takes ${long} s`);   // a slow machine needs longer for the frames, but the move itself stays short
};
const closing = async (p, bad) => {
  const close = await film(p, 1, 900), end = close.at(-1); sheet(bad, close, "closes"); if (ways(close)) bad("the edge goes back while it closes"); if (end.shown) bad("still there 0.9 s after closing"); if (end.covered) bad("the 3D doesn't come back");
  // Turn around halfway, on the way in and on the way out. The edge has to go on from where it is, so it is measured at the tap itself.
  for (const [taps, ends] of [[2, false], [3, true]]) {
    const f = await film(p, taps, 1100), turns = ways(f); if (f.at(-1).shown !== ends) bad(`after ${taps} quick taps it is ${ends ? "closed" : "open"}`); if (turns > taps - 1) bad(`${taps} quick taps turn the edge ${turns} times`);
    // Firefox takes the place of this very moment, not of the last frame, so the edge may be as much further as it moves in that time.
    const jump = await p.evaluate(() => new Promise(d => { const m = document.getElementById("menu"), t = () => new DOMMatrix(getComputedStyle(document.querySelector(".wipe")).transform).f; m.click(); setTimeout(() => requestAnimationFrame(() => { const a = t(), then = document.timeline.currentTime; m.click(); const by = Math.abs(t() - a), may = (performance.now() - then) * innerHeight * 3 / 360; d(by > 2 + may ? by : 0); }), 100); })); if (jump) bad(`the edge jumps ${Math.round(jump)} px when it turns around`); await p.waitForTimeout(650);
    if ((await p.evaluate(() => window.lookSheet())).shown !== ends) bad("two quick taps don't bring it back to where it was");
  }
  await p.keyboard.press("Escape"); await p.waitForTimeout(650); if ((await p.evaluate(() => window.lookSheet())).shown) bad("Escape doesn't close it"); if (await p.evaluate(() => document.activeElement.id) !== "menu") bad("Escape doesn't go back to the button");
  await p.click("#menu"); await p.waitForTimeout(600); await p.click("#menu"); await p.waitForTimeout(500); if (await p.evaluate(() => document.activeElement.id) !== "menu") bad("Close doesn't go back to the button");
  // A link to a part of this page: the page stands there before the edge uncovers it.
  await p.click("#menu"); await p.waitForTimeout(600); const link = p.locator(".here a[href^='#']:visible").last(); if (await link.count() && await link.getAttribute("href") !== "#") {
    const f = await p.evaluate(a => window.film(() => a.click(), 900, () => ({ ...window.lookSheet(), at: scrollY })), await link.elementHandle()), i = f.findIndex(x => x.way > 0), at = f.at(-1).at; if (f.at(-1).shown || i < 0) bad("a link doesn't close it"); else if (f.slice(i).some(x => Math.abs(x.at - at) > 1)) bad("the page still scrolls while the edge uncovers it"); if (f.at(-1).covered) bad("the 3D doesn't come back after a link");
  } else { await p.keyboard.press("Escape"); await p.waitForTimeout(500); }
};
export default async browser => {
  const problems = [];
  for (const url of PAGES) for (const s of SIZES) {
    const { p, c, faults } = await visit(browser, url, { viewport: size(s), motion: true, world: false }), bad = x => problems.push(`${url} ${s}: ${x}`), phone = size(s).width < 900;
    await p.evaluate(spy); await opening(p, bad);
    if (phone) {
      const names = await p.locator("#site summary").count();
      for (const i of [...Array(names).keys(), 0, 2, 1]) {
        const was = await p.evaluate(i => document.querySelectorAll("#site details")[i].open, i); if (was) continue;
        const f = await p.evaluate(i => window.film(() => document.querySelectorAll("#site summary")[i].click(), 600, () => window.lookFold(i)), i), last = f.at(-1);
        const turns = f.slice(1).map((x, k) => x.top - f[k].top).filter(d => Math.abs(d) > 1.01).map(Math.sign); if (turns.some((d, k) => k && d !== turns[k - 1])) bad(`group ${i}: its name goes back and forth`);
        const drift = f.slice(1).map((x, k) => x.first - f[k].first).filter(d => Math.abs(d) > 1.01).map(Math.sign); if (drift.some((d, k) => k && d !== drift[k - 1])) bad(`group ${i}: the list goes back and forth`);
        const shrinks = f.slice(1).filter((x, k) => x.tall < f[k].tall - 1.01).length; if (shrinks) bad(`group ${i}: it shrinks ${shrinks} times while it opens`);
        if (new Set(f.map(x => Math.round(x.tall))).size < 5) bad(`group ${i}: it jumps open`); if (last.top < -1.5) bad(`group ${i}: its name ends ${Math.round(-last.top)} px above the screen`); if (last.bottom > 1.5 && last.top > 1.5) bad(`group ${i}: ${Math.round(last.bottom)} px of it stay out of view`); if (f.some(x => x.side > 0)) bad(`group ${i}: it scrolls sideways`);
      }
    }
    await closing(p, bad);
    await p.keyboard.press("/"); await p.keyboard.type("wanna"); const now = await p.evaluate(() => [...document.querySelectorAll("#site details")].filter(d => !d.hidden).some(d => d.getAnimations({ subtree: true }).length)); if (now) bad("the list moves while you type"); await p.keyboard.press("Escape");
    faults.forEach(bad); await c.close();
    const q = await visit(browser, url, { viewport: size(s), world: false }); await q.p.click("#menu"); if (await q.p.evaluate(() => document.getElementById("site").getAnimations({ subtree: true }).length)) bad("it moves when the visitor asked for less motion"); await q.c.close();
  }
  const { firefox } = createRequire(import.meta.url)("playwright"), fox = await firefox.launch().catch(() => null); if (!fox) console.log("  Firefox isn't installed here, so the Menu wasn't measured in it");
  if (fox) { for (const url of PAGES) for (const s of ["390x844", "1440x900"]) { const { p, c, faults } = await visit(fox, url, { viewport: size(s), motion: true, world: false }), bad = x => problems.push(`Firefox ${url} ${s}: ${x}`); await p.evaluate(spy); await opening(p, bad); await closing(p, bad); faults.forEach(bad); await c.close(); } await fox.close(); }
  // A mouse on Windows has a scroll bar that takes up room. It goes away while the Menu is open, and the page must not notice.
  const { launch } = await import("./lib.mjs"), wide = await launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  for (const url of PAGES) { const { p, c } = await visit(wide, url, { viewport: size("1440x900"), world: false }), at = () => p.evaluate(() => { const r = document.querySelector("h1").getBoundingClientRect(), m = document.getElementById("menu").getBoundingClientRect(); return [document.body.clientWidth, r.left, r.width, m.left].map(Math.round).join(); }), was = await at(), bar = await p.evaluate(() => innerWidth - document.documentElement.clientWidth); await p.click("#menu"); const then = await at(); if (!bar) problems.push(`${url}: this browser shows no scroll bar, so the check means nothing`); if (was !== then) problems.push(`${url} with a scroll bar: the page shifts, ${was} to ${then}`); await p.mouse.move(700, 400); await p.mouse.wheel(0, 600); await p.waitForTimeout(200); if (await p.evaluate(() => scrollY)) problems.push(`${url} with a scroll bar: the page scrolls behind the Menu`); await c.close(); }
  await wide.close();
  return problems;
};
