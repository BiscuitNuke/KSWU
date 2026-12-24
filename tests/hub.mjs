// The opening of each project page: the name is never broken inside a word and stays clear of the slant, at each width and with each of the nine names. On a phone the object stands whole above the command bar.
import { PAGES, name, size, visit } from "./lib.mjs"; import { projects } from "../lib/profile.ts";
const SIZES = ["320x568", "344x882", "360x740", "390x844", "412x915", "600x960", "768x1024", "844x390", "899x700", "900x600", "900x1200", "1024x768", "1100x700", "1280x640", "1280x800", "1440x900", "1600x900", "1920x1080", "2560x1080", "2560x1440"];
const look = names => {
  const out = [], hub = document.querySelector(".hub"), h1 = hub.querySelector("h1"), was = h1.textContent, long = hub.classList.contains("long"), W = document.documentElement.clientWidth, slab = hub.querySelector(".slab"), box = e => e.getBoundingClientRect();
  // Where the black starts at a height of y. On a phone it is below the words, so there is no edge beside them.
  const px = (v, all) => v.trim().endsWith("%") ? parseFloat(v) / 100 * all : parseFloat(v), edge = y => { if (!slab.checkVisibility()) return W; const r = box(slab), [a, , , d] = getComputedStyle(slab).clipPath.match(/polygon\((.*)\)/)[1].split(/,(?![^(]*\))/).map(p => p.trim()), x = p => { const t = p.replace(/\s+\S+$/, ""); if (!t.startsWith("calc")) return px(t, r.width); return [...t.matchAll(/(-?[\d.]+)(px|%)/g)].reduce((n, [, v, u]) => n + (u === "%" ? v / 100 * r.width : +v), 0); }; return r.left + x(a) + (x(d) - x(a)) * (y - r.top) / r.height; };
  for (const n of names) {
    h1.textContent = n; hub.classList.toggle("long", n === was ? long : Math.max(...n.split(" ").map(w => w.length)) > 6); const t = h1.firstChild; let at = 0;
    for (const w of n.split(" ")) { const r = document.createRange(); r.setStart(t, at); r.setEnd(t, at + w.length); at += w.length + 1; const q = [...r.getClientRects()], tops = new Set(q.map(x => Math.round(x.top))); if (tops.size > 1) out.push(`"${n}" breaks inside ${w}`); const right = Math.max(...q.map(x => x.right)), low = Math.max(...q.map(x => x.bottom)); if (right > edge(low) - 12) out.push(`"${n}" is ${Math.round(edge(low) - right)} px from the slant`); if (right > W - 8) out.push(`"${n}" runs off the side`); }
  }
  h1.textContent = was; hub.classList.toggle("long", long);
  // The other words of the opening too.
  for (const e of hub.querySelectorAll(".hook,dd,dt,.status span,.btn,.bar a")) if (e.checkVisibility() && !e.closest(".box")) { const r = document.createRange(); r.selectNodeContents(e); for (const q of r.getClientRects()) if (q.width && q.right > edge(q.bottom) - 12 && q.right < W && !(innerWidth < 900)) out.push(`"${e.textContent.slice(0, 24)}" is ${Math.round(edge(q.bottom) - q.right)} px from the slant`); }
  const b = box(hub.querySelector(".box")); return { out, over: Math.round(b.bottom + scrollY - box(document.getElementById("cli")).top), tall: Math.round(b.height) };
};
export default async browser => {
  const problems = [], hubs = PAGES.filter(u => /^projects\/./.test(u)); if (!hubs.length) return null;
  for (const url of hubs) for (const s of SIZES) {
    const { p, c } = await visit(browser, url, { viewport: size(s), world: false }); await p.evaluate(() => document.fonts.ready); const { out, over, tall } = await p.evaluate(look, projects.map(p => p.name));
    for (const x of new Set(out)) problems.push(`/${name(url)} ${s}: ${x}`); const { width, height } = size(s);
    if (width < 500 && height > 800 && (over > 2 || tall < 230)) problems.push(`/${name(url)} ${s}: the object is ${tall} px high and ends ${over} px below the edge of the command bar`); await c.close();
  }
  return problems;
};
