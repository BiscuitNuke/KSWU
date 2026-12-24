// The address bar of a phone comes and goes while somebody scrolls, and the window gets higher and lower with it. In some browsers (Brave on an iPhone) even
// svh changes then. Nothing on the page may move by that, and the 3D keeps its canvas. When the phone is turned, the page takes its new height.
import { PAGES, visit } from "./lib.mjs";
const SIZES = [[402, 682, 760], [375, 553, 635], [430, 740, 830], [360, 660, 740], [874, 300, 360]];
export default async browser => {
  const problems = [];
  for (const [width, low, high] of SIZES) for (const url of PAGES) {
    const { p, c, faults } = await visit(browser, url, { viewport: { width, height: low }, screen: { width, height: Math.max(high + 60, width > high ? 402 : 0) }, isMobile: true, hasTouch: true, world: false }), bad = x => problems.push(`/${url} ${width} px wide: ${x}`); await p.waitForTimeout(300);
    const tops = () => p.evaluate(() => [...document.querySelectorAll("main section,main header,main h2,main h3,footer")].map(e => [Math.round(e.getBoundingClientRect().top + scrollY), e.id || e.textContent.trim().slice(0, 24)]));
    const a = await tops(); await p.evaluate(() => { const e = document.getElementById("world"); if (!e) return; window.made = 0; const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "height"); Object.defineProperty(e, "height", { get() { return d.get.call(this); }, set(v) { window.made++; d.set.call(this, v); } }); });
    for (const height of [(low + high) >> 1, high, low]) { await p.setViewportSize({ width, height }); await p.waitForTimeout(120); const b = await tops(), i = b.findIndex(([y], k) => Math.abs(y - a[k][0]) > 1); if (i >= 0) { bad(`"${b[i][1]}" moves by ${b[i][0] - a[i][0]} px when the window is ${height} px high`); break; } }
    if (await p.evaluate(() => window.made)) bad("the 3D gets a new canvas"); faults.forEach(bad); await c.close();
  }
  { const { p, c } = await visit(browser, "", { viewport: { width: 402, height: 682 }, screen: { width: 402, height: 874 }, isMobile: true, hasTouch: true, world: false }), one = () => p.evaluate(() => parseFloat(getComputedStyle(document.body).minHeight)); const a = await one(); await p.setViewportSize({ width: 874, height: 330 }); await p.waitForTimeout(200); const b = await one(); if (Math.abs(a - 682) > 1 || Math.abs(b - 330) > 1) problems.push(`turned: the page counts with ${a} and then ${b} px, not 682 and 330`); await c.close(); }
  return problems;
};
