// Runs after `next build`. A finished page has only server components, so it doesn't need React in the browser. This takes it out.
// The page keeps its own scripts. A finished page that still needs React, or that has an inline script or style, stops the build.
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { done } from "../lib/done.ts";

const OUT = "out", all = [...done, ...(process.env.KSW_KIT ? ["/kit/"] : [])];
const files = d => readdirSync(d).flatMap(f => { const p = path.join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; });
let saved = 0;

for (const page of all) {
    const dir = path.join(OUT, page), file = page.endsWith(".html") ? dir : path.join(dir, "index.html");
    if (!existsSync(file)) throw new Error(`${page} is in lib/done.ts, but the build didn't make it`);
    const old = readFileSync(file, "utf8");
    const html = old
        .replace(/<script\b[^>]*\bsrc="\/_next\/[^"]*"[^>]*><\/script>/g, "")
        .replace(/<link\b[^>]*\bhref="\/_next\/[^"]*\.js[^"]*"[^>]*>/g, "")
        .replace(/<script\b(?![^>]*\b(?:src|type)=)[^>]*>[\s\S]*?<\/script>/g, "")
        .replace(/<!--\/?\$[^>]*-->/g, "").replace(/<div hidden="">\s*(<!--[^>]*-->)?\s*<\/div>/g, "");
    const inline = html.match(/<script\b(?![^>]*\bsrc=)(?![^>]*\btype="application\/(?:ld\+)?json")[^>]*>/);
    if (inline) throw new Error(`${file}: an inline script is left: ${inline[0]}`);
    if (/\sstyle="/.test(html)) throw new Error(`${file}: a style attribute is left`);
    if (/["(]\/_next\//.test(html)) throw new Error(`${file}: it still asks for ${html.match(/["(](\/_next\/[^")]*)/)[1]}`);
    writeFileSync(file, html);
    saved += old.length - html.length;
    // The data for moving between pages without a load. A finished page is always loaded in full, also from an old page.
    if (!page.endsWith(".html")) for (const f of readdirSync(dir)) if (/^(index|__next\..*)\.txt$/.test(f)) rmSync(path.join(dir, f));
}

// Next makes the page for a wrong address three times. nginx uses 404.html.
for (const d of ["404", "_not-found"]) rmSync(path.join(OUT, d), { recursive: true, force: true });
// Once the last old page is gone, so is the code that it needed.
if (!existsSync("app/(old)")) {
    for (const f of files(OUT)) if (f.endsWith(".txt") && !/(robots|security|humans)\.txt$|\/licenses\//.test(f)) rmSync(f);
    rmSync(path.join(OUT, "_next/static/chunks"), { recursive: true, force: true });
}
console.log(`${all.length} finished pages, ${Math.round(saved / 1024)} KB of page code taken out`);
