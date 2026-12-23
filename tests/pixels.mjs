// Reads what the 3D drew inside a box, for the picture tests.
/** The pixels of a scene's box from the canvas, scaled down by `k`. `part` is [top, bottom] in px from the top of the box. Runs in the page. */
export const grab = (p, id, k = 1, part) => p.evaluate(([id, k, part]) => new Promise(done => {
  // The canvas is empty again after each frame, and with less motion only a scroll draws a new one. So ask for a frame and read it before it goes.
  const ask = f => { dispatchEvent(new Event("scroll")); requestAnimationFrame(f); };
  ask(() => ask(() => {
    const src = document.getElementById("world"), box = document.querySelector(id + " .box") || document.querySelector(id), r = box.getBoundingClientRect(), s = src.width / document.documentElement.clientWidth, whole = Math.round;
    // Whole pixels only. A copy that starts between two pixels is blurred, and then nothing has a clean edge.
    const y0 = whole(Math.max(0, r.top + (part?.[0] ?? 0))), y1 = whole(Math.min(innerHeight, part ? r.top + part[1] : r.bottom)), x0 = whole(Math.max(0, r.left)), x1 = whole(Math.min(innerWidth, r.right));
    const a = Object.assign(document.createElement("canvas"), { width: Math.round((x1 - x0) * k), height: Math.round((y1 - y0) * k) }), g = a.getContext("2d", { willReadFrequently: true }); g.drawImage(src, x0 * s, y0 * s, (x1 - x0) * s, (y1 - y0) * s, 0, 0, a.width, a.height);
    const d = g.getImageData(0, 0, a.width, a.height).data; let out = ""; for (let i = 0; i < d.length; i += 8192) out += String.fromCharCode(...d.subarray(i, i + 8192)); done({ w: a.width, h: a.height, d: btoa(out) });
  }));
}), [id, k, part]).then(({ w, h, d }) => {
  d = Buffer.from(d, "base64"); let any = false; for (let i = 3; i < d.length && !any; i += 4) any = d[i] > 0;
  if (!any) throw new Error(`the box ${id} is empty`);   // every picture test passes on an empty picture, so that must be an error
  return { w, h, d };
});
/** Keeps the engine drawing for `ms`. Without a graphics chip it only draws when something moves, so "nothing moves" would be true for the wrong reason. */
export const keepDrawing = (p, ms) => p.evaluate(ms => new Promise(done => { const end = performance.now() + ms, f = () => { dispatchEvent(new Event("scroll")); performance.now() < end ? requestAnimationFrame(f) : done(); }; f(); }), ms);
/** The pixels of the page behind a scene's box: the same part that grab() reads, without the 3D, its labels and its still picture. */
export async function behind(p, id) {
  const clip = await p.evaluate(id => {
    const r = (document.querySelector(id + " .box") || document.querySelector(id)).getBoundingClientRect(), x = Math.round(Math.max(0, r.left)), y = Math.round(Math.max(0, r.top)); for (const e of document.querySelectorAll("#world,[data-tag],.box > *,.ob > *,#cli,#cliout")) { e.dataset.was = e.style.visibility; e.style.visibility = "hidden"; }
    return { x, y, width: Math.round(Math.min(innerWidth, r.right)) - x, height: Math.round(Math.min(innerHeight, r.bottom)) - y };
  }, id), shot = await pixels(p, clip);
  await p.evaluate(() => { for (const e of document.querySelectorAll("[data-was]")) { e.style.visibility = e.dataset.was; delete e.dataset.was; } });
  return shot;
}
/** The pixels of a part of the window, as a visitor sees them. */
export async function pixels(p, clip) {
  // The browser reads the picture, in an empty page, as the policy of this one doesn't allow it.
  const png = await p.screenshot({ clip }), desk = await p.context().newPage(), size = [clip.width, clip.height];
  const d = await desk.evaluate(async ([src, w, h]) => { const i = new Image(); i.src = src; await i.decode(); const g = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d"); g.drawImage(i, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let out = ""; for (let i = 0; i < d.length; i += 8192) out += String.fromCharCode(...d.subarray(i, i + 8192)); return btoa(out); }, ["data:image/png;base64," + png.toString("base64"), ...size]);
  await desk.close(); return { w: size[0], h: size[1], d: Buffer.from(d, "base64") };
}
