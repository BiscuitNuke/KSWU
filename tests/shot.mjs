// The still picture is the same view as the first 3D frame, so nothing jumps when the 3D takes over.
import { PAGES, name, scenes, show, size, visit } from "./lib.mjs"; import { grab } from "./pixels.mjs";
const LIMIT = 0.04, K = 0.5;
// A still without see-through parts lies on a black section, so then only the colors count.
const apart = (a, b) => { const solid = !b.some((v, i) => i % 4 === 3 && v < 250); let n = 0; for (let i = 0; i < b.length; i += 4) { const A = a[i + 3] / 255, B = b[i + 3] / 255; if ([0, 1, 2].reduce((d, k) => d + Math.abs(a[i + k] * A - b[i + k] * B), solid ? 0 : Math.abs(A - B) * 255) > 190) n++; } return n / (b.length / 4); };
export default async browser => {
  const problems = []; let looked = 0;
  // A phone is only for your information, as a scene can have a different view there on purpose.
  for (const url of PAGES) for (const s of ["1280x800", "390x844"]) {
    const { p, c } = await visit(browser, url, { viewport: size(s), at: "2026-12-22T17:00:00Z" });   // at noon, as the desk PC sleeps at night and the pictures are from the day
    for (const id of await scenes(p)) {
      if (!await p.locator(`${id} .box img[src*="/still-"]`).count()) continue;
      await show(p, id); const a = await grab(p, id, K), b = await p.evaluate(still, [id, K]); looked++; if (b.length !== a.d.length) { problems.push(`/${name(url)} ${id}, ${s}: the two pictures don't have the same size`); continue; }
      // Compare the colors as they look on black, plus how see-through they are.
      const share = apart(a.d, b); console.log(`     /${name(url)} ${id}, ${s}: ${(share * 100).toFixed(1)}% differs`);
      if (share > LIMIT && s !== "390x844") problems.push(`/${name(url)} ${id}: ${(share * 100).toFixed(1)}% of the still picture differs from the 3D. The limit is ${LIMIT * 100}%. Run npm run stills`);
    }
    // The rack has a second picture, for all that comes after the opening. It has to show the rack under "Here's mine, taken apart".
    if (url === "") { await p.evaluate(() => { const n = document.getElementById("n1"); scrollTo({ top: innerWidth < 700 ? document.getElementById("top").offsetHeight : n.offsetTop, behavior: "instant" }); }); await p.waitForTimeout(900); const a = await grab(p, "#walk", K), b = await p.evaluate(still, ["#walk", K]), share = apart(a.d, b); console.log(`     /home, the rack in its intro, ${s}: ${(share * 100).toFixed(1)}% differs`); if (share > LIMIT) problems.push(`/home, ${s}: the picture in the intro of the rack isn't the one that the 3D shows (${(share * 100).toFixed(1)}%)`); }
    await c.close();
  }
  return looked ? problems : null;
};
// Runs in the page. Draws the picture in the way that object-fit: contain and object-position put it in the box.
const still = async ([id, K]) => {
  const box = document.querySelector(id + " .box"), img = box.querySelector("img"), r = box.getBoundingClientRect(), i = img.getBoundingClientRect(), y0 = Math.round(Math.max(0, r.top)), y1 = Math.round(Math.min(innerHeight, r.bottom)), x0 = Math.round(Math.max(0, r.left)), x1 = Math.round(Math.min(innerWidth, r.right));   // whole pixels, as in grab()
  const c = Object.assign(document.createElement("canvas"), { width: Math.round((x1 - x0) * K), height: Math.round((y1 - y0) * K) }), g = c.getContext("2d"), k = Math[getComputedStyle(img).objectFit === "cover" ? "max" : "min"](i.width / img.naturalWidth, i.height / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k, [px, py] = getComputedStyle(img).objectPosition.split(" ").map(v => parseFloat(v) / 100);
  await img.decode(); g.drawImage(img, (i.left - x0 + (i.width - w) * px) * K, (i.top - y0 + (i.height - h) * py) * K, w * K, h * K); return [...g.getImageData(0, 0, c.width, c.height).data];
};
