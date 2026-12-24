// Draws the straight key on /contact/. Run it by hand after a change to the model: node scripts/key.mjs [passes]
// The key is a real 3D model, but the page gets three flat pictures of it: all that stands still, the lever, and the shadow of the lever.
// So the page needs no graphics chip and no 3D code, and a press only moves two pictures.
// It draws the scene once for each of a few hundred small lights and takes the mean, so the shadows are as soft as in a room.
import { statSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import sharp from "sharp";
import { launch } from "../tests/lib.mjs";

const passes = +process.argv[2] || 256, OUT = "src/k/img/contact";
const { outputFiles: [{ text }] } = await build({ entryPoints: ["scripts/key-model.js"], bundle: true, write: false, format: "iife", globalName: "model" });
const browser = await launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] }), p = await browser.newPage();
p.on("console", m => /error|warn/i.test(m.type()) && console.log(m.text().slice(0, 300))); p.on("pageerror", e => { throw e; });
await p.setContent("<canvas></canvas>"); await p.addScriptTag({ content: text });
const { layers, plan } = await p.evaluate(n => model.draw(n), passes);
for (const [name, png] of Object.entries(layers)) {
    // The shadow has no edges, so a small picture of it is enough.
    const soft = name === "shade", file = `${OUT}/key-${name}.webp`, img = sharp(Buffer.from(png, "base64"));
    // The best quality that stays below 60 KB, the limit for a still picture. The see-through part loses little, or the soft shadows get steps.
    for (const [quality, alphaQuality] of soft ? [[60, 100]] : [[86, 100], [82, 95], [80, 90], [78, 85], [76, 80], [74, 75], [70, 70], [64, 60]]) { const data = await (soft ? img.clone().resize(Math.round(plan.width / 3)) : img.clone()).webp({ quality, alphaQuality, effort: 6, smartSubsample: true }).toBuffer(); writeFileSync(file, data); if (data.length < 60 * 1024) { console.log(`quality ${quality}, ${alphaQuality}`); break; } }
    console.log(`${file}: ${(statSync(file).size / 1024).toFixed(1)} KB`);
}
// Where the cable lies and how the lever turns, for the page.
writeFileSync("lib/key.json", JSON.stringify(plan) + "\n"); console.log(JSON.stringify(plan).slice(0, 400));
await browser.close();
