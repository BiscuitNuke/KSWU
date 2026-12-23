// The network under "Where I work": each thing has a way to the core, says what it is, and stays inside its box.
import { net, way, KINDS } from "../src/k/nodes.js"; import { HOME, show, size, visit } from "./lib.mjs"; import { grab, keepDrawing, pixels } from "./pixels.mjs";
export default async browser => {
  const problems = [], bad = x => problems.push(x); if (!HOME) return null;
  for (const phone of [false, true]) { const { nodes, links, size: s } = net(phone), at = phone ? "phone" : "wide";
    for (const kind of Object.keys(KINDS)) if (!nodes.some(n => n.kind === kind)) bad(`${at}: there is no ${KINDS[kind]}`);
    nodes.forEach((n, i) => { const kinds = way(nodes, i).map(j => nodes[j].kind).join(" ");
      if (!{ ap: /^ap sw core$/, sw: /^sw core$/, core: /^core$/, tower: /^(tower )+core$/ }[n.kind]?.test(kinds)) bad(`${at}: the way of thing ${i} to the core is "${kinds}"`);
      if (n.up >= 0 && links.filter(l => l.from === i).length !== 1) bad(`${at}: thing ${i} needs one link`);
      nodes.slice(i + 1).forEach((o, k) => { const d = Math.hypot(n.x - o.x, (n.z - o.z) * 1.6); if (d < 1.2 * s) bad(`${at}: things ${i} and ${i + 1 + k} stand inside each other (${d.toFixed(2)})`); }); }); }

  for (const [at, more] of [["1280x800", {}], ["390x844", { hasTouch: true, isMobile: true }]]) {
    const { p, c, faults } = await visit(browser, "", { viewport: size(at), ...more }), tag = p.locator("[data-tag=n-net]"); await show(p, "#jobs");
    const box = () => p.locator("#jobs .box").boundingBox(), seen = new Set(), known = Object.values(KINDS);
    if (!await tag.count()) { bad(`${at}: the scene has no tag that names its things`); await c.close(); continue; }
    /* Go over the whole box. Each kind has to turn up, and the tag must be whole and off the words. */
    let r = await box(); for (const y of [0.25, 0.45, 0.62, 0.8]) for (const x of [0.04, 0.2, 0.35, 0.5, 0.65, 0.8, 0.96]) {
      const [px, py] = [r.x + r.width * x, r.y + r.height * y]; await (more.hasTouch ? p.touchscreen.tap(px, py) : p.mouse.move(px, py)); await p.waitForTimeout(260);
      const word = await tag.textContent(); seen.add(word); if (!known.includes(word)) bad(`${at}: the tag says "${word}"`);
      const t = await tag.boundingBox(); r = await box(); if (!t) { bad(`${at}: no tag at ${x}, ${y}`); continue; }
      if (t.x < 0 || t.x + t.width > size(at).width || t.y < r.y - 1 || t.y + t.height > r.y + r.height + 1) bad(`${at}: the tag "${word}" at ${x}, ${y} is cut off or leaves the box`); }
    for (const k of known) if (!seen.has(k)) bad(`${at}: no place in the box shows "${k}"`);
    /* Less motion: one still picture, with the way of one thing lit. */
    const a = await grab(p, "#jobs", 0.5); await keepDrawing(p, 1200); const b = await grab(p, "#jobs", 0.5); if (!a.d.equals(b.d)) bad(`${at}: the picture moves with less motion`);
    let lit = 0; for (let i = 0; i < a.d.length; i += 4) if (a.d[i] > 215 && a.d[i + 1] > 105 && a.d[i + 1] < 160 && a.d[i + 2] < 60) lit++; if (lit < 60) bad(`${at}: only ${lit} px of light on the links`);
    /* The lowest lines are as dark as the page, so nothing looks cut off. */
    r = await box(); const low = await pixels(p, { x: 0, y: Math.round(r.y + r.height) - 5, width: size(at).width, height: 4 }); let top = 0; for (let i = 0; i < low.d.length; i += 4) top = Math.max(top, low.d[i]); if (top > 26) bad(`${at}: the scene is cut off at the bottom, with a brightness of ${top}`);
    if (!/^8,000 dots\./.test(await p.locator("#jobs .dots").textContent())) bad(`${at}: the line under it lost its 8,000`);
    faults.forEach(x => bad(`${at}: ${x}`)); await c.close(); }
  return problems;
};
