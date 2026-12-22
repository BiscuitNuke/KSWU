// The Menu moves cleanly. Every frame is measured: the edge only goes one way, nothing behind it shifts, a second tap turns it around, and a tapped group stays in view.
import { PAGES, size, visit } from "./lib.mjs";
const SIZES = ["390x844", "320x568", "700x900", "1440x900"];
export default async browser => {
  const problems = [];
  for (const url of PAGES) for (const s of SIZES) {
    const { p, c, faults } = await visit(browser, url, { viewport: size(s), motion: true, world: false }), bad = x => problems.push(`${url} ${s}: ${x}`), phone = size(s).width < 900;
    await p.evaluate(() => {
      const site = document.getElementById("site"), menu = document.getElementById("menu"), h1 = document.querySelector("h1");
      // How far up the left and right ends of the edge are, in px from the bottom of the sheet.
      const edge = () => { const cs = getComputedStyle(site); if (cs.display === "none") return null; const n = cs.clipPath.match(/polygon\((.*)\)/)?.[1].split(",").map(x => x.trim().split(" ").slice(1).join(" ")); return n; };
      window.film = (act, ms, look) => new Promise(done => { const out = [], t0 = performance.now(); act(); const f = () => { out.push({ t: performance.now() - t0, ...look() }); performance.now() - t0 < ms ? requestAnimationFrame(f) : done(out); }; requestAnimationFrame(f); });
      window.lookSheet = () => { const r = h1.getBoundingClientRect(), b = menu.getBoundingClientRect(), a = site.getAnimations().find(x => x.transitionProperty === "clip-path"); return { shown: getComputedStyle(site).display !== "none", way: a ? a.effect.getComputedTiming().progress : null, clip: edge()?.[0], x: r.left, w: r.width, bx: b.left, bw: b.width, tall: site.scrollHeight }; };
      window.lookFold = i => { const d = document.querySelectorAll("#site details"), s = site.getBoundingClientRect(), g = d[i].getBoundingClientRect(); return { top: g.top - s.top, first: d[0].getBoundingClientRect().top - s.top, bottom: g.bottom - s.bottom, tall: g.height, all: site.scrollHeight, side: site.scrollWidth - site.clientWidth }; };
    });
    const same = (f, k, what) => { const v = f.filter(x => k !== "tall" || x.shown).map(x => x[k]);   // the list has no size while it is closed, but the page behind it does
      if (Math.max(...v) - Math.min(...v) > .6) bad(`${what} moves by ${(Math.max(...v) - Math.min(...v)).toFixed(1)} px`); };
    const start = await p.evaluate(() => window.lookSheet());
    const open = await p.evaluate(() => window.film(() => document.getElementById("menu").click(), 700, window.lookSheet));
    if (!open.some(x => x.way > 0 && x.way < 1)) bad("the Menu opens with no transition"); if (open.at(-1).way !== null) bad("still opening after 0.7 s");
    for (const [k, what] of [["x", "the headline behind the Menu"], ["w", "the headline's width"], ["bx", "the Menu button"], ["bw", "the Menu button's width"]]) same([start, ...open], k, what); same(open, "tall", "the list, while it opens,");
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
    const close = await p.evaluate(() => window.film(() => document.getElementById("menu").click(), 450, window.lookSheet));
    if (!close.some(x => x.shown && x.way > 0)) bad("the Menu closes with no transition"); if (close.at(-1).shown) bad("still there 0.45 s after closing"); same(close, "tall", "the list, while it closes,"); same(close, "x", "the headline behind the Menu"); same(close, "bw", "the Menu button's width");
    // Turn around halfway. The edge has to go on from where it is.
    const turn = await p.evaluate(() => window.film(() => { document.getElementById("menu").click(); setTimeout(() => document.getElementById("menu").click(), 110); }, 700, window.lookSheet)); if (turn.at(-1).shown) bad("a second tap doesn't close it");
    const ys = turn.filter(x => x.shown && x.clip).map(x => { const m = x.clip.match(/(-?[\d.]+)%/), q = x.clip.match(/([+-]) (-?[\d.]+)px/) || x.clip.match(/()(-?[\d.]+)px/); return (m ? +m[1] / 100 : 0) * size(s).height + (q ? (q[1] === "-" ? -1 : 1) * +q[2] : 0); });
    const low = ys.indexOf(Math.min(...ys)); if (ys.slice(1).some((y, k) => k + 1 > low && y < ys[k] - 1)) bad("the edge jumps when it turns around");
    await p.keyboard.press("/"); await p.keyboard.type("wanna"); const now = await p.evaluate(() => [...document.querySelectorAll("#site details")].filter(d => !d.hidden).some(d => d.getAnimations({ subtree: true }).length)); if (now) bad("the list moves while you type"); await p.keyboard.press("Escape");
    faults.forEach(bad); await c.close();
    const q = await visit(browser, url, { viewport: size(s), world: false }); await q.p.click("#menu"); if (await q.p.evaluate(() => document.getElementById("site").getAnimations({ subtree: true }).length)) bad("it moves when the visitor asked for less motion"); await q.c.close();
  }
  // A mouse on Windows has a scroll bar that takes up room. It goes away while the Menu is open, and the page must not notice.
  const { launch } = await import("./lib.mjs"), wide = await launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  for (const url of PAGES) { const { p, c } = await visit(wide, url, { viewport: size("1440x900"), world: false }), at = () => p.evaluate(() => { const r = document.querySelector("h1").getBoundingClientRect(), m = document.getElementById("menu").getBoundingClientRect(); return [document.body.clientWidth, r.left, r.width, m.left].map(Math.round).join(); }), was = await at(), bar = await p.evaluate(() => innerWidth - document.documentElement.clientWidth); await p.click("#menu"); const then = await at(); if (!bar) problems.push(`${url}: this browser shows no scroll bar, so the check means nothing`); if (was !== then) problems.push(`${url} with a scroll bar: the page shifts, ${was} to ${then}`); await p.mouse.move(700, 400); await p.mouse.wheel(0, 600); await p.waitForTimeout(200); if (await p.evaluate(() => scrollY)) problems.push(`${url} with a scroll bar: the page scrolls behind the Menu`); await c.close(); }
  await wide.close();
  return problems;
};
