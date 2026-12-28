// Serves out/ the way nginx does on the live site: the same addresses, the same 404 page and the same headers.
// Run it alone with: npm run serve
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import zlib from "node:zlib"; import { pathToFileURL } from "node:url";
import { VARIANTS } from "./feeds/variants.mjs";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".asc": "text/plain" };
export const PORT = +(process.env.PORT || 4300);
export const POLICY = fs.readFileSync("deploy/nginx.conf", "utf8").match(/"(default-src 'none'[^"]*)"/)[1];   // one policy, in one place

const ENDINGS = [...fs.readFileSync("deploy/nginx.conf", "utf8").matchAll(/\$\{uri\}(-\w+)/g)].map(m => m[1]);

/** A saved feed, moved to now. The ones in tests/feeds/variants.mjs are the loud feed with a change. `old` is its age in seconds. Without a sample, the feed is missing. */
export const FEEDS = { loud: 200, quiet: 200, stale: 7200, empty: 200 };
export function feed(name, file) {
  if (!name) return null;
  const from = `tests/feeds/${name === "stale" || VARIANTS[name] ? "loud" : name}/${file}`; if (!fs.existsSync(from)) return null;
  const doc = JSON.parse(fs.readFileSync(from, "utf8")), then = doc.generated || doc.updated, move = Math.round(Date.now() / 1000) - (FEEDS[name] ?? 200) - then;
  if (doc.generated) { doc.generated += move; for (const e of doc.events || []) e.t += move; for (const v of Object.values(doc.techniques_24h?.seen || {})) v[1] += move; } if (doc.updated) doc.updated += move;
  // The tests of the rules run once a day, so in the stale feed the last run is three days old.
  if (doc.last_run) doc.last_run.t += move - (name === "stale" ? 252000 : 0); for (const r of doc.rules || []) if (r.last_hit) r.last_hit += Math.floor(move / 3600) * 3600;
  VARIANTS[name]?.(doc, file); return JSON.stringify(doc);
}

export function serve(port = PORT, root = path.resolve("out")) {
  const app = http.createServer((q, r) => {
    let at; try { at = decodeURIComponent(new URL(q.url, "http://x").pathname); } catch { r.writeHead(400); return r.end(); }
    let f = path.join(root, at), status = 200, body;
    if (f !== root && !f.startsWith(root + path.sep)) { r.writeHead(400); return r.end(); }
    if (["/live.json", "/attacks.json", "/detections.json"].includes(at)) { body = feed(app.feed, at.slice(1)); if (!body) { r.writeHead(404); return r.end(); } }
    else {
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!at.endsWith("/")) { r.writeHead(301, { location: at + "/" }); return r.end(); } f = path.join(f, "index.html"); }
      if (/\/opengraph-image$/.test(at) && !fs.existsSync(f)) f = ENDINGS.map(e => f + e).find(x => fs.existsSync(x)) || f;
      if (!fs.existsSync(f) || at === "/404.html") { status = 404; f = path.join(root, "404.html"); }
      body = fs.readFileSync(f);
    }
    const type = at.endsWith(".json") ? "application/json" : TYPES[path.extname(f)] || (/opengraph-image/.test(f) ? "image/png" : "application/octet-stream"), head = { "content-type": type, "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "cross-origin-opener-policy": "same-origin", "cache-control": at.startsWith("/k/") ? "public, max-age=31536000, immutable" : at.endsWith(".json") ? "no-store" : "public, max-age=0, must-revalidate" };
    head["content-security-policy"] = POLICY;
    if (/text|json|xml|svg/.test(type)) { body = zlib.gzipSync(body); head["content-encoding"] = "gzip"; }
    r.writeHead(status, { ...head, "content-length": body.length }); r.end(body);
  });
  app.feed = "loud";
  return new Promise((ok, no) => app.on("error", no).listen(port, "127.0.0.1", () => ok(app)));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const app = await serve(); app.feed = process.argv[2] ?? "loud"; console.log(`http://localhost:${PORT}/  with the ${app.feed || "missing"} feed`); }
