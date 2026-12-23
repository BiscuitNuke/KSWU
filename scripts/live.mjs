// npm run dev    builds the site, serves it as the live site does, and builds again when a file changes.
// npm run live   does the same, and also takes new commits of this branch from GitHub every minute.
// `next dev` can't show these pages: the build takes React out of them, and there it stays in and fights with the page's own scripts.
import { execFileSync, spawnSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
import { serve, PORT } from "../tests/serve.mjs";

const pull = process.argv.includes("--pull"), git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim(), time = () => new Date().toLocaleTimeString();
const ROOT = path.resolve("node_modules/.cache/preview"), NEXT = ROOT + "-next", WATCH = ["app", "src", "lib", "content", "public", "scripts"], MADE = ["public/k", "public/activity.json", "lib/attack-data.json", "lib/assets.ts"];   // the last ones are written by the build itself

// The new pages are built next to the old ones and then take their place, so the page never breaks while it is being built.
function build() {
  console.log(`${time()}  building...`);
  const done = spawnSync("npm", ["run", "build"], { encoding: "utf8", shell: process.platform === "win32" });
  spawnSync("git", ["checkout", "-q", "--", "next-env.d.ts"]);   // the build changes it, and that would stop the next pull
  if (done.status) { console.log((done.stdout + done.stderr).split("\n").slice(-30).join("\n")); console.log(`${time()}  the build failed. The last good one stays.`); return false; }
  fs.rmSync(NEXT, { recursive: true, force: true }); fs.cpSync("out", NEXT, { recursive: true }); fs.rmSync(ROOT, { recursive: true, force: true }); fs.renameSync(NEXT, ROOT);
  console.log(`${time()}  ready, ${git("log", "-1", "--format=%h %s")}. Refresh http://localhost:${PORT}/`); return true;
}
function fetchNew() {
  const was = git("rev-parse", "HEAD");
  try { git("pull", "-q", "--ff-only"); } catch (e) { console.log(`${time()}  no pull: ${(String(e.stderr || e.message).trim().split("\n")[0])}`); return false; }
  const now = git("rev-parse", "HEAD"); if (now === was) return false;
  if (git("diff", "--name-only", was, now).split("\n").includes("package-lock.json")) spawnSync("npm", ["ci"], { stdio: "inherit" });
  return true;
}
const stamp = () => { let last = 0; const walk = p => { if (MADE.includes(p)) return; const s = fs.statSync(p, { throwIfNoEntry: false }); if (!s) return; if (s.isDirectory()) for (const f of fs.readdirSync(p)) walk(`${p}/${f}`); else last = Math.max(last, s.mtimeMs); }; WATCH.forEach(walk); return last; };

if (pull) fetchNew();
let seen = stamp();
if (!build() && !fs.existsSync(ROOT)) process.exit(1);
const app = await serve(PORT, ROOT).catch(e => { console.log(e.code === "EADDRINUSE" ? `Something already runs on port ${PORT}. Stop it, or start this one with PORT=4400.` : e); process.exit(1); }); app.feed = process.argv.slice(2).find(a => !a.startsWith("--")) ?? "loud";
console.log(`The attack numbers are a sample day ("${app.feed}"). Ctrl+C stops it.`);
let tick = 0;
setInterval(() => { const fresh = pull && ++tick % 30 === 0 && fetchNew(), now = stamp(); if (!fresh && now === seen) return; build(); seen = now; }, 2000);
