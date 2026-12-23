// The network under "Where I work": HamLab is in the middle, each thing has one cable that leads to it, there is one flag, and nothing says what a tower is.
import { readFileSync } from "node:fs"; import { net, way, KINDS } from "../src/k/nodes.js"; import { HOME, show, size, visit } from "./lib.mjs"; import { grab, keepDrawing, pixels } from "./pixels.mjs";
const NEVER = /cell[\s-]*tower/i;
export default async browser => {
  const problems = [], bad = x => problems.push(x); if (!HOME) return null;
  for (const f of ["src/k/net.js", "src/k/nodes.js", "app/page.tsx", "out/index.html"]) if (NEVER.test(readFileSync(f, "utf8"))) bad(`${f} says "cell tower"`);
  for (const phone of [false, true]) { const { nodes, links } = net(phone), at = phone ? "phone" : "wide";
    for (const kind of KINDS) if (!nodes.some(n => n.kind === kind)) bad(`${at}: there is no "${kind}"`);
    if (nodes[0].kind !== "lab" || nodes[0].u || nodes[0].v) bad(`${at}: HamLab is not in the middle`);
    nodes.forEach((n, i) => { const kinds = way(nodes, i).map(j => nodes[j].kind).join(" ");
      if (!{ ap: /^ap sw lab$/, sw: /^sw lab$/, lab: /^lab$/, tower: /^tower lab$/ }[n.kind]?.test(kinds)) bad(`${at}: the way of thing ${i} to HamLab is "${kinds}"`);
      if (n.up >= 0 && links.filter(l => l.from === i).length !== 1) bad(`${at}: thing ${i} needs one link`);
      nodes.slice(i + 1).forEach((o, k) => { const d = Math.hypot(n.x - o.x, n.z - o.z); if (d < 1.35) bad(`${at}: things ${i} and ${i + 1 + k} stand inside each other (${d.toFixed(2)})`); }); }); }

  for (const [at, more] of [["1440x900", {}], ["2560x1440", {}], ["768x1024", { hasTouch: true }], ["390x844", { hasTouch: true, isMobile: true }]]) {
    const { p, c, faults } = await visit(browser, "", { viewport: size(at), ...more }); await show(p, "#jobs");
    const box = () => p.locator("#jobs .box").boundingBox(), flags = () => p.evaluate(() => [...document.querySelectorAll("[data-tag^=n-]")].filter(t => t.style.opacity === "1").map(t => { const r = t.getBoundingClientRect(); return { text: t.textContent, l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
    /* One flag, whole and inside the box. */
    let r = await box(); const first = await flags(); if (first.map(f => f.text).join() !== "HAMLAB") bad(`${at}: the flags are "${first.map(f => f.text)}"`);
    first.forEach(f => { if (f.l < 0 || f.r > size(at).width || f.t < r.y - 1 || f.b > r.y + r.height + 1) bad(`${at}: the flag "${f.text}" is cut off or leaves the box`); });
    /* Pointing at things changes the light, and no words. */
    const orange = g => { let n = 0; for (let i = 0; i < g.d.length; i += 4) if (g.d[i] > 215 && g.d[i + 1] > 105 && g.d[i + 1] < 175 && g.d[i + 2] < 70) n++; return n; }, point = async ([x, y]) => { const px = r.x + r.width * x, py = r.y + r.height * y; await (more.hasTouch ? p.touchscreen.tap(px, py) : p.mouse.move(px, py)); await p.waitForTimeout(260); return grab(p, "#jobs", 0.5); };
    const looks = new Set([(await grab(p, "#jobs", 0.5)).d.toString("base64")]); let most = [0]; for (const y of [0.35, 0.55, 0.72]) for (const x of [0.08, 0.18, 0.28, 0.5, 0.65, 0.75, 0.85]) { const g = await point([x, y]), n = orange(g); looks.add(g.d.toString("base64")); if (n > most[0]) most = [n, [x, y]]; if (JSON.stringify(await flags()) !== JSON.stringify(first)) bad(`${at}: the flag changes at ${x}, ${y}`); }
    if (looks.size < 6) bad(`${at}: pointing at 21 places gives only ${looks.size} pictures`); if (most[0] < (size(at).width < 700 ? 30 : 60)) bad(`${at}: only ${most[0]} px of light on the links`);
    if (NEVER.test(await p.evaluate(() => document.documentElement.outerHTML))) bad(`${at}: the page says "cell tower"`);
    /* Less motion: one still picture, with the way of one thing lit. */
    if (most[1]) await point(most[1]); const a = await grab(p, "#jobs", 0.5); await keepDrawing(p, 1200); const b = await grab(p, "#jobs", 0.5); if (!a.d.equals(b.d)) bad(`${at}: the picture moves with less motion`);
    /* The lowest lines are as dark as the page, so nothing looks cut off. */
    r = await box(); const low = await pixels(p, { x: 0, y: Math.round(r.y + r.height) - 5, width: size(at).width, height: 4 }); let top = 0; for (let i = 0; i < low.d.length; i += 4) top = Math.max(top, low.d[i]); if (top > 26) bad(`${at}: the scene is cut off at the bottom, with a brightness of ${top}`);
    if (!/^8,000 dots\. RIT has more access points than that\./.test(await p.locator("#jobs .dots").textContent())) bad(`${at}: the line under it lost its 8,000`);
    faults.forEach(x => bad(`${at}: ${x}`)); await c.close(); }
  return problems;
};
