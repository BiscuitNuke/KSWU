// Shared by every test. The 3D runs on the processor here, so it's slow but it draws the same thing.
import { chromium } from "playwright";
import { done } from "../lib/done.ts";
import { PORT } from "./serve.mjs";
export const BASE = `http://localhost:${PORT}/`;
// --pages=/,/attacks/ runs a test on a few pages only.
const only = process.argv.find(a => a.startsWith("--pages="))?.slice(8).split(",");
export const PAGES = [...done, "/kit/"].filter(p => !only || only.includes(p)).map(p => p.slice(1));
/** Each address that worked on the first site. They all have to go on working. */
export const OLD = ["", "projects/", ...["honeypot", "raskal", "hamlab", "raskalai", "wannacry", "hambot", "flight-wall", "roamarc", "baja"].map(s => `projects/${s}/`), "attacks/", "matrix/", "writeups/", "writeups/honeypot-soc/", "writeups/one-login/", "writeups/self-hosting-ksw-dev/", "now/", "resume/", "contact/", "writeups/feed.xml", "pgp.asc", "humans.txt", ".well-known/security.txt", "robots.txt", "sitemap.xml"];
export const HOME = PAGES.includes("");
export const name = url => url || "home";
// The small browser without a window rounds the width of each letter. A phone and a Mac don't, and then a line breaks at another word, so that is off here.
const flags = ["--font-render-hinting=none", ...(process.env.CI || process.getuid?.() === 0 ? ["--no-sandbox"] : [])];
export const launch = (more = {}) => chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: flags, ...more });
export const open3d = () => launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", ...flags] });
export const size = s => { const [width, height] = s.split("x").map(Number); return { width, height }; };
/** Opens a page. `world` turns the 3D on and waits for it. `at` sets the clock, for the things that only happen at night. */
export async function visit(browser, url, { viewport = size("1280x800"), motion = false, world = true, at, ...more } = {}) {
  const c = await browser.newContext({ viewport, reducedMotion: motion ? "no-preference" : "reduce", ...more }), p = await c.newPage(), faults = [];
  // A slow machine draws fewer frames, so each wait gets longer there. SLOW=3 makes it three times as long.
  if (process.env.SLOW) { const wait = p.waitForTimeout.bind(p); p.waitForTimeout = ms => wait(ms * process.env.SLOW); }
  p.on("pageerror", e => faults.push("script error: " + e.message.slice(0, 200))); p.on("console", m => /Content Security|Refused|TrustedScript|violat|did not start|Shader Error|WebGLProgram/i.test(m.text()) && faults.push("blocked: " + m.text().slice(0, 200)));
  // Only what the clock says changes. A made-up clock for the timers and the frames too would break the tests that read the canvas.
  if (at) await p.addInitScript(by => { const Real = Date; globalThis.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + by); } static now() { return Real.now() + by; } }; }, new Date(at) - Date.now());
  await p.goto(BASE + url);
  if (world && await p.locator("#world").count()) { await p.locator("#cmd").fill("3d"); await p.keyboard.press("Enter"); await p.keyboard.press("Escape"); await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 60000 }); }
  return { p, c, faults };
}
/** Puts a scene in the middle of the window and waits until it is drawn. */
export async function show(p, id) {
  await p.evaluate(id => { const b = document.querySelector(id + " .box") || document.querySelector(id), r = b.getBoundingClientRect(); scrollBy({ top: r.top + r.height / 2 - innerHeight / 2 + 20, behavior: "instant" }); }, id);
  await p.waitForFunction(id => { const b = document.querySelector(id + " .box") || document.querySelector(id); return b.classList.contains("live"); }, id, { timeout: 60000 }); await p.waitForTimeout(700);
}
export const scenes = p => p.evaluate(() => window.ksw.stats?.().scenes.map(s => s.id) || []);
