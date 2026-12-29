// Runs before `next build`. Bundles src/k into public/k/<hash>/ and writes the address to lib/assets.ts.
// The hash is made from the files themselves, so a browser can keep them for a year and still get each change.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import swc from "next/dist/build/swc/index.js";   // the minifier that Next itself uses. It is an inside part: if an update moves it, the build stops here

const SRC = "src/k", OUT = "public/k", TMP = path.join(OUT, "new");
const files = d => readdirSync(d).sort().flatMap(f => { const p = path.join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; });
const posix = p => p.split(path.sep).join("/"), ships = f => process.env.KSW_KIT || !posix(f).split("/").some(p => /^kit\b/.test(p));   // kit.js, kit-ui.js and img/kit/ are for the tests

rmSync(OUT, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });

// The 3D library comes with every material and with VR. This site draws with the standard, the basic and the shadow material, so the rest stays out.
// If a new version of the library names something differently, the build stops here and says so.
const UNUSED = { mats: ["backgroundCube", "cube", "distance", "equirect", "linedashed", "meshlambert", "meshmatcap", "meshnormal", "meshphong", "meshtoon", "points", "sprite"], parts: "alphahash_fragment alphahash_pars_fragment aomap_fragment aomap_pars_fragment dithering_fragment dithering_pars_fragment lightmap_pars_fragment normalmap_pars_fragment batching_pars_vertex batching_vertex bumpmap_pars_fragment clearcoat_normal_fragment_begin clearcoat_normal_fragment_maps clearcoat_pars_fragment clipping_planes_fragment clipping_planes_pars_fragment clipping_planes_pars_vertex clipping_planes_vertex displacementmap_pars_vertex displacementmap_vertex gradientmap_pars_fragment iridescence_fragment iridescence_pars_fragment lights_lambert_fragment lights_lambert_pars_fragment lights_phong_fragment lights_phong_pars_fragment lights_toon_fragment lights_toon_pars_fragment logdepthbuf_fragment logdepthbuf_pars_fragment logdepthbuf_pars_vertex logdepthbuf_vertex morphcolor_vertex morphinstance_vertex morphnormal_vertex morphtarget_pars_vertex morphtarget_vertex skinbase_vertex skinning_pars_vertex skinning_vertex skinnormal_vertex transmission_fragment transmission_pars_fragment".split(" ") };
const VR = `class WebXRManager { constructor() { this.enabled = this.isPresenting = false; for (const f of ["addEventListener", "removeEventListener", "dispose", "setAnimationLoop"]) this[f] = () => {}; this.hasDepthSensing = () => false; this.getEnvironmentBlendMode = () => "opaque"; } }\n`;
const lean = { name: "lean", setup(b) { b.onLoad({ filter: /three[\\/]build[\\/]three\.module\.js$/ }, ({ path: file }) => {
    let code = readFileSync(file, "utf8"); const need = (ok, what) => { if (!ok) throw new Error(`scripts/assets.mjs: the 3D library has no ${what} any more. Look at UNUSED and VR.`); };
    const empty = name => { const was = code; code = code.replace(new RegExp(`^((?:const|var) ${name.replace("$", "\\$")} = )"(?:[^"\\\\]|\\\\.)*";$`, "m"), '$1"";'); need(was !== code, name); };
    for (const m of UNUSED.mats) for (const end of ["vert", "frag"]) { const name = code.match(new RegExp(`^\\t${m}_${end}: ([\\w$]+),?$`, "m"))?.[1]; need(name, `${m}_${end}`); empty(name); }
    UNUSED.parts.forEach(empty);
    const from = code.indexOf("class WebXRManager extends"), to = code.indexOf("\n}\n", from); need(from > 0 && to > from, "WebXRManager"); return { contents: code.slice(0, from) + VR + code.slice(to + 3), loader: "js" };
});
    // The names of the 148 colors of CSS. All colors here are written as numbers, so nobody asks for a name.
    b.onLoad({ filter: /three[\\/]build[\\/]three\.core\.js$/ }, ({ path: file }) => { const was = readFileSync(file, "utf8"), code = was.replace(/^const _colorKeywords = \{[^}]*\};$/m, "const _colorKeywords = {};"); if (was === code) throw new Error("scripts/assets.mjs: the 3D library has no list of color names any more."); return { contents: code, loader: "js" }; });
} };

// A page loads ui.js or its own <page>-ui.js, and later the scene file that calls run([...]). All the others are parts of those.
const scripts = files(SRC).filter(f => f.endsWith(".js") && (/(^|[/-])ui\.js$/.test(posix(f)) || /^run\(\[/m.test(readFileSync(f, "utf8"))) && ships(f));
// What a page loads first is one file with all it needs. In parts it is 1 KB more, and most visitors see one page. The scenes share the 3D engine, so those are in parts.
const first = scripts.filter(f => /ui\.js$/.test(f)), scene = scripts.filter(f => !first.includes(f));
await build({ entryPoints: first, outdir: TMP, outbase: SRC, bundle: true, format: "esm", minify: true, target: "es2022", legalComments: "none", logLevel: "warning" });
await build({ entryPoints: scene, outdir: TMP, outbase: SRC, bundle: true, splitting: true, format: "esm", minify: true, target: "es2022", legalComments: "none", chunkNames: "part-[hash]", logLevel: "warning", plugins: [lean] });
await build({ entryPoints: files(SRC).filter(f => f.endsWith(".css") && ships(f)), outdir: TMP, outbase: SRC, bundle: true, minify: true, external: ["*.woff2", "*.webp"], target: ["chrome120", "safari17", "firefox128"], logLevel: "warning" });
// "svh" should stay the same while the address bar of a phone comes and goes. In some browsers it doesn't, and then the whole page jumps.
// So each svh becomes a part of --s. ui.js holds --s still on a phone, and without a script it is the browser's own svh.
for (const f of files(TMP).filter(f => f.endsWith(".css"))) writeFileSync(f, readFileSync(f, "utf8").replace(/(\d*\.?\d+)svh\b/g, "calc(var(--s,1svh)*$1)"));
// A second pass over each script. It takes out 4% more, mostly in the 3D library.
await swc.loadBindings();
for (const f of files(TMP).filter(f => f.endsWith(".js"))) writeFileSync(f, (await swc.minify(readFileSync(f, "utf8"), { module: true, ecma: 2022, compress: { module: true, toplevel: true, ecma: 2022, passes: 3 }, mangle: { toplevel: true } })).code);
for (const d of ["fonts", "img"]) cpSync(path.join(SRC, d), path.join(TMP, d), { recursive: true, filter: f => !path.basename(f).startsWith(".") && ships(f) });
// The licenses of the fonts and of the 3D library travel with them.
cpSync("licenses", path.join(TMP, "licenses"), { recursive: true });

/** Width and height of a webp file, from its first bytes. */
function size(file) {
    const b = readFileSync(file), kind = b.toString("latin1", 12, 16);
    if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    if (kind === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    throw new Error(`${file} is not a webp file`);
}

const all = files(TMP), sum = createHash("sha256"), pictures = {};
for (const f of all) {
    const name = posix(path.relative(TMP, f));
    sum.update(name + "\0").update(readFileSync(f));
    if (name.endsWith(".webp")) pictures[name.slice(4, -5)] = size(f);
}
const hash = sum.digest("hex").slice(0, 10), scenes = scripts.map(f => posix(path.relative(SRC, f)).slice(0, -3));
cpSync(TMP, path.join(OUT, hash), { recursive: true });
rmSync(TMP, { recursive: true });
writeFileSync("lib/assets.ts", `// Made by scripts/assets.mjs before each build. Don't edit it, and don't commit it.
export const K = "/k/${hash}/";
export const SCRIPTS: readonly string[] = ${JSON.stringify(scenes)};
export const PICTURES: Record<string, [number, number]> = ${JSON.stringify(pictures)};
`);
console.log(`${all.length} files in ${OUT}/${hash}: ${scenes.join(", ")}`);
