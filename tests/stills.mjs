// Takes the still picture that each 3D box shows before its scene is ready, or instead of it. Run it after each change to a scene: npm run stills
// The pages say what to take: each picture with the name still-<something> in a .box. A box that changes has more pictures, and those are in MORE.
// A box with a <source> has another shape on a phone, so it gets each picture twice: <name>.webp and <name>-phone.webp.
import { existsSync, statSync, writeFileSync } from "node:fs"; import { PAGES, name, scenes, show, size, visit } from "./lib.mjs";
const LIMIT = 60 * 1024;   // the same limit as in weight.mjs
const MORE = {
  "": [
    ["home/still-n1", "#walk", (p, phone) => p.evaluate(phone => scrollTo({ top: phone ? document.getElementById("top").offsetHeight : document.getElementById("n1").offsetTop + 5, behavior: "instant" }), phone)],
    ["home/still-zones-internet", "#zones", p => p.click("#own [data-z=internet]")],
    ["home/still-zones-servers", "#zones", p => p.click("#own [data-z=servers]")],
    ["home/still-desk-off", "#me", p => p.click("#power")],
  ],
};
// On a phone the first picture of the rack is the one at the top of the page. It starts to come apart with the first scroll.
const PHONE = { "home/still-top": p => p.evaluate(() => scrollTo({ top: 60, behavior: "instant" })) };
export default async browser => {
  const problems = [];
  for (const url of PAGES) for (const phone of [false, true]) {
    // At noon, as the desk PC is shut down at night.
    const { p, c, faults } = await visit(browser, url, { ...(phone ? { viewport: size("390x844"), deviceScaleFactor: 2 } : { viewport: size("1100x1000"), deviceScaleFactor: 1.4 }), at: "2026-12-22T17:00:00Z" }), live = await scenes(p);
    const list = await p.evaluate(ids => ids.flatMap(id => [...document.querySelectorAll(id + ' .box img[src*="/still-"]')].map(i => [i.getAttribute("src").match(/img\/(.+)\.webp$/)[1], id])), live), two = phone ? await p.evaluate(ids => ids.filter(id => document.querySelector(id + " .box source")), live) : live;
    for (const [plain, id, first = phone && PHONE[plain]] of [...list, ...(MORE[url] || [])]) {
      if (!live.includes(id)) { problems.push(`/${name(url)} has no scene ${id}`); continue; } if (!two.includes(id)) continue; const picture = plain + (phone ? "-phone" : "");
      await show(p, id); if (first) await first(p, phone); await p.waitForTimeout(1600);
      const { data, w, h, levels } = await p.evaluate(take, [id, LIMIT]), file = `src/k/img/${picture}.webp`, was = existsSync(file) ? statSync(file).size : 0;
      if (!data) { problems.push(`${file}: ${w ? `still over ${LIMIT / 1024} KB` : "the scene draws nothing"}`); continue; }
      writeFileSync(file, Buffer.from(data, "base64")); console.log(`     ${file}: ${w} x ${h}, ${(statSync(file).size / 1024).toFixed(1)} KB (was ${(was / 1024).toFixed(1)})${levels < 256 ? `, ${levels} steps of see-through` : ""}`);
    }
    problems.push(...faults); await c.close();
  }
  console.log("     Build again, so that the pages get the new pictures."); return problems;
};
// Runs in the page. Copies the part of the box that the shot was made for, so that the picture and the 3D have the same size in a box of any shape.
const take = ([id, limit]) => new Promise(done => { dispatchEvent(new Event("scroll")); requestAnimationFrame(() => {   // read the canvas in the frame that drew it, as it is empty after that
  // The page puts the picture in the middle of the box. If the shot is not in the middle, give the picture some empty space on the other side.
  const middle = f => { const dx = f.x + f.w / 2 - r.width / 2, dy = f.y + f.h / 2 - r.height / 2; return { x: f.x - Math.max(0, dx * 2), y: f.y - Math.max(0, dy * 2), w: f.w + Math.abs(dx * 2), h: f.h + Math.abs(dy * 2) }; };
  const src = document.getElementById("world"), k = src.width / document.documentElement.clientWidth, r = document.querySelector(id + " .box").getBoundingClientRect(), f = middle(window.ksw.stats().scenes.find(s => s.id === id).frame || { x: 0, y: 0, w: r.width, h: r.height }), paper = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const names = id === "#me" ? [...document.querySelectorAll('[data-tag^="d-"]')].filter(e => e.style.opacity === "1") : [];
  const a = paper(Math.round(f.w * k), Math.round(f.h * k)), g = a.getContext("2d"), w = a.width, h = a.height, s = Math.min(1, (names.length ? 1300 : 900) / w, 1100 / h);
  // Only from inside the box. The part under it can have something of the next scene.
  const l = Math.max(0, r.left), t = Math.max(0, r.top), e = Math.min(innerWidth, r.right), m = Math.min(innerHeight, r.bottom); g.drawImage(src, l * k, t * k, (e - l) * k, (m - t) * k, (l - r.left - f.x) * k, (t - r.top - f.y) * k, (e - l) * k, (m - t) * k);
  // The names on the desk PC are words over the 3D. Without the 3D nobody puts them there, so they go into the picture.
  // Each name keeps the side that its line comes to. If a name is wider than its room, all of them get smaller, so none is cut and none runs into its line.
  const put = names.map(e => { const q = e.getBoundingClientRect(), right = getComputedStyle(e).textAlign === "right", x = ((right ? q.right : q.left) - r.left - f.x) * k; return { e, q, right, x, fits: (right ? x : w - x) / (q.width * k) }; }), small = Math.min(1, ...put.map(p => p.fits * 0.99));
  for (const { e, q, right, x } of put) for (const part of [e.firstChild, e.querySelector("small")].filter(Boolean)) { const own = part.nodeType === 3 ? e : part, css = getComputedStyle(own), n = document.createRange(); n.selectNodeContents(part); const t = n.getBoundingClientRect(), mid = q.top + q.height / 2, size = parseFloat(css.fontSize) * k * small; g.font = `${css.fontWeight} ${size}px ${css.fontFamily}`; g.letterSpacing = `${(parseFloat(css.letterSpacing) || 0) * k * small}px`; g.fillStyle = css.color; g.textBaseline = "alphabetic"; g.textAlign = right ? "right" : "left"; g.fillText(part.textContent, x, (mid + (t.top + t.height / 2 - mid) * small - r.top - f.y) * k + size * 0.35); }
  if (!g.getImageData(0, 0, w, h).data.some((v, i) => i % 4 === 3 && v > 8)) return done({ w: 0 });
  // webp keeps the see-through part of a picture without loss, so thin lines on nothing get heavy. Fewer steps of it cost a lot less, and you can't see it.
  for (const levels of [256, 16, 8, 4]) {
    const z = paper(Math.round(w * s), Math.round(h * s)), q = z.getContext("2d"); q.drawImage(a, 0, 0, z.width, z.height);
    if (levels < 256) { const d = q.getImageData(0, 0, z.width, z.height), n = 255 / (levels - 1); for (let i = 3; i < d.data.length; i += 4) d.data[i] = Math.round(Math.round(d.data[i] / n) * n); q.putImageData(d, 0, 0); }
    const data = z.toDataURL("image/webp", 0.62).split(",")[1]; if (data.length * 0.75 <= limit) return done({ data, w: z.width, h: z.height, levels });
  }
  done({ w });
}); });
