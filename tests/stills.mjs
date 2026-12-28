// Takes the still picture that each 3D box shows before its scene is ready, or instead of it. Run it after each change to a scene: npm run stills
// The pages say what to take: each picture with the name still-<something> in a .box. A box that changes has more pictures, and those are in MORE.
// A box with a <source> has another shape on a phone, so it gets each picture twice: <name>.webp and <name>-phone.webp.
import { existsSync, statSync, writeFileSync } from "node:fs"; import sharp from "sharp"; import { PAGES, name, scenes, show, size, visit } from "./lib.mjs";
const LIMIT = 60 * 1024;   // the same limit as in weight.mjs
const MORE = {
  "": [
    ["home/still-n1", "#walk", (p, phone) => p.evaluate(phone => scrollTo({ top: phone ? document.getElementById("top").offsetHeight : document.getElementById("n1").offsetTop + 5, behavior: "instant" }), phone)],
    ["home/still-zones-internet", "#zones", p => p.click("#own [data-z=internet]")],
    ["home/still-zones-servers", "#zones", p => p.click("#own [data-z=servers]")],
    ["home/still-desk-off", "#me", p => p.evaluate(() => { const b = document.getElementById("power"); b.hidden = false; b.click(); })],
  ],
};
// The flat pictures of the rows and of the card are not stills by name, but they stand in for the 3D in the same way.
const ALSO = { "": [["gear/card", "#contact"], ...["honeypot", "raskal", "hamlab", "raskalai", "hambot", "flight-wall"].map(n => ["objects/" + n, "#work"])], "projects/": ["wannacry", "roamarc", "baja"].map(n => ["objects/" + n, "#work"]), "attacks/": ["windows", "ssh", "web", "ics", "odds"].map(n => ["objects/door-" + n, "#doors"]) };
/** The best webp that stays under the limit. If none does, the picture gets smaller, a step at a time: the map over the whole width doesn't fit at 2 pixels for each pixel of the page. The see-through part costs the most, so it loses its fine steps first. sharp comes with Next.
 *  `solid` is for the map. It always lies on black, and a see-through picture weighs much more. */
async function pack(png, solid) { if (solid) png = await sharp(png).flatten({ background: "#070606" }).png().toBuffer(); const { width } = await sharp(png).metadata(); for (let k = 1; k > 0.4; k -= 0.1) for (const [quality, alphaQuality] of [[82, 90], [76, 70], [70, 50], [64, 40], [58, 30], [52, 20], [46, 10]]) { const data = await sharp(png).resize(Math.round(width * k)).webp({ quality, alphaQuality, effort: 6, smartSubsample: true }).toBuffer(); if (data.length <= LIMIT) return { data, quality, k }; } return {}; }
/** The fiber of N2 runs on over the page in the 3D. In the picture it fades out, or it would end in the air. */
const faded = async png => { const { width, height } = await sharp(png).metadata(); return sharp(png).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><linearGradient id="a" x2="0" y2="1"><stop offset=".88"/><stop offset=".99" stop-opacity="0"/></linearGradient><rect width="${width}" height="${height}" fill="url(#a)"/></svg>`), blend: "dest-in" }]).png().toBuffer(); };
// On a phone the first picture of the rack is the one at the top of the page. It starts to come apart with the first scroll.
const PHONE = { "home/still-top": p => p.evaluate(() => scrollTo({ top: 60, behavior: "instant" })) };
// The pictures of a project page that change are in a file of its own: tests/stills/<slug>.mjs, with the same kind of list.
for (const url of PAGES) { const file = `./stills/${url.split("/")[1]}.mjs`; if (/^projects\/./.test(url) && existsSync(new URL(file, import.meta.url))) MORE[url] = (await import(file)).default; }
export default async browser => {
  const problems = [];
  for (const url of PAGES) for (const phone of [false, true]) {
    // At noon, as the desk PC is shut down at night.
    const { p, c, faults } = await visit(browser, url, { ...(phone ? { viewport: size("390x844"), deviceScaleFactor: 2 } : { viewport: size("1280x800"), deviceScaleFactor: 2 }), at: "2026-12-22T17:00:00Z" }), live = await scenes(p);
    const list = await p.evaluate(ids => ids.flatMap(id => [...document.querySelectorAll(id + ' .box img[src*="/still-"]')].map(i => [i.getAttribute("src").match(/img\/(.+)\.webp$/)[1], id])), live), two = phone ? await p.evaluate(ids => ids.filter(id => document.querySelector(id + " .box source")), live) : live;
    for (const [plain, id, first = phone && PHONE[plain]] of [...list, ...(MORE[url] || []), ...(!phone && ALSO[url] || [])]) {
      if (!live.includes(id)) { problems.push(`/${name(url)} has no scene ${id}`); continue; } if (!two.includes(id)) continue; const picture = plain + (phone ? "-phone" : "");
      await show(p, id); if (plain.startsWith("objects/")) await p.evaluate(n => document.querySelector(`[data-ob="${n}"]`).scrollIntoView({ block: "center", behavior: "instant" }), plain.slice(8)); if (first) await first(p, phone); await p.waitForTimeout(1600);
      const { png, w, h } = await p.evaluate(take, [id, plain.startsWith("objects/") ? plain.slice(8) : ""]), file = `src/k/img/${picture}.webp`, was = existsSync(file) ? statSync(file).size : 0;
      if (!png) { problems.push(`${file}: the scene draws nothing`); continue; } const { data, quality, k } = await pack(/still-n2/.test(plain) ? await faded(Buffer.from(png, "base64")) : Buffer.from(png, "base64"), /still-dots/.test(plain)); if (!data) { problems.push(`${file}: ${w} x ${h} is still over ${LIMIT / 1024} KB`); continue; }
      writeFileSync(file, data); console.log(`     ${file}: ${w} x ${h}, ${(data.length / 1024).toFixed(1)} KB (was ${(was / 1024).toFixed(1)}), quality ${quality}${k < 1 ? `, at ${k.toFixed(1)} of its size` : ""}`);
    }
    problems.push(...faults); await c.close();
  }
  console.log("     Build again, so that the pages get the new pictures."); return problems;
};
// Runs in the page. Copies the part of the box that the shot was made for, so that the picture and the 3D have the same size in a box of any shape.
const take = ([id, row]) => new Promise(done => { dispatchEvent(new Event("scroll")); requestAnimationFrame(() => {   // read the canvas in the frame that drew it, as it is empty after that
  // The page puts the picture in the middle of the box. If the shot is not in the middle, give the picture some empty space on the other side.
  const middle = f => { const dx = f.x + f.w / 2 - r.width / 2, dy = f.y + f.h / 2 - r.height / 2; return { x: f.x - Math.max(0, dx * 2), y: f.y - Math.max(0, dy * 2), w: f.w + Math.abs(dx * 2), h: f.h + Math.abs(dy * 2) }; };
  const src = document.getElementById("world"), k = src.width / document.documentElement.clientWidth, r = document.querySelector(row ? `[data-ob="${row}"]` : id + " .box").getBoundingClientRect(), f = row ? { x: 0, y: 0, w: r.width, h: r.height } : id === "#contact" ? card(r) : middle(window.ksw.stats().scenes.find(s => s.id === id).frame || { x: 0, y: 0, w: r.width, h: r.height }), paper = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  // The 3D gives the card 94% of the width or 86% of the height of its box. With the same room around it, the picture has the same size in a box of any shape.
  function card(r) { const h = Math.min(r.height, r.width * 0.94 * 0.6306 / 0.86), w = h * 0.86 / 0.6306 / 0.94; return { x: (r.width - w) / 2, y: (r.height - h) / 2, w, h }; }
  const names = id === "#me" ? [...document.querySelectorAll('[data-tag^="d-"]')].filter(e => e.style.opacity === "1") : [];
  const a = paper(Math.round(f.w * k), Math.round(f.h * k)), g = a.getContext("2d"), w = a.width, h = a.height;
  // Only from inside the box. The part under it can have something of the next scene.
  const l = Math.max(0, r.left), t = Math.max(0, r.top), e = Math.min(innerWidth, r.right), m = Math.min(innerHeight, r.bottom); g.drawImage(src, l * k, t * k, (e - l) * k, (m - t) * k, (l - r.left - f.x) * k, (t - r.top - f.y) * k, (e - l) * k, (m - t) * k);
  // The names on the desk PC are words over the 3D. Without the 3D nobody puts them there, so they go into the picture.
  // Each name keeps the side that its line comes to. If a name is wider than its room, all of them get smaller, so none is cut and none runs into its line.
  const put = names.map(e => { const q = e.getBoundingClientRect(), right = getComputedStyle(e).textAlign === "right", x = ((right ? q.right : q.left) - r.left - f.x) * k; return { e, q, right, x, fits: (right ? x : w - x) / (q.width * k) }; }), small = Math.min(1, ...put.map(p => p.fits * 0.99));
  for (const { e, q, right, x } of put) for (const part of [e.firstChild, e.querySelector("small")].filter(Boolean)) { const own = part.nodeType === 3 ? e : part, css = getComputedStyle(own), n = document.createRange(); n.selectNodeContents(part); const t = n.getBoundingClientRect(), mid = q.top + q.height / 2, size = parseFloat(css.fontSize) * k * small; g.font = `${css.fontWeight} ${size}px ${css.fontFamily}`; g.letterSpacing = `${(parseFloat(css.letterSpacing) || 0) * k * small}px`; g.fillStyle = css.color; g.textBaseline = "alphabetic"; g.textAlign = right ? "right" : "left"; g.fillText(part.textContent, x, (mid + (t.top + t.height / 2 - mid) * small - r.top - f.y) * k + size * 0.35); }
  if (!g.getImageData(0, 0, w, h).data.some((v, i) => i % 4 === 3 && v > 8)) return done({ w: 0 });
  done({ png: a.toDataURL("image/png").split(",")[1], w, h });
}); });
