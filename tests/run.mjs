// node tests/run.mjs all | header menu ... [--motion] [--sizes=390x844,1440x900] [--pages=/,/attacks/]
import { serve } from "./serve.mjs"; import { open3d } from "./lib.mjs";
const ALL = ["leaks", "deploy", "words", "links", "seo", "glyphs", "facts", "pipes", "rows", "weight", "noscript", "policy", "details", "boot", "chip", "header", "menu", "glide", "a11y", "feeds", "lost", "cost", "rest", "reads", "shot", "flick", "eggs", "desk", "apart", "home", "sharp", "ends", "net", "hub", "hamlab", "wannacry", "overlap", "now", "writing", "projects", "resume", "matrix", "detections", "hambot", "attacks", "raskalai", "contact", "gone", "honeypot", "raskal", "roamarc", "flight-wall", "baja", "steady", "taps"];
const flag = n => process.argv.find(a => a.startsWith("--" + n)), options = { motion: !!flag("motion"), sizes: flag("sizes")?.split("=")[1].split(",") };
let names = process.argv.slice(2).filter(a => !a.startsWith("--")); if (names[0] === "all") names = ALL.filter(n => !flag("not")?.split("=")[1].split(",").includes(n));   // all --not=home,overlap leaves two out
const app = await serve(), browser = await open3d(); let bad = 0;
for (const name of names) {
  const start = Date.now(); app.feed = "loud"; let problems;
  try { problems = await (await import(`./${name}.mjs`)).default(browser, { ...options, app }); } catch (e) { problems = ["it stopped: " + e.message.split("\n")[0]]; }
  if (!problems) { console.log(`--   ${name}: no page for it yet`); continue; }   // a test that had nothing to test must not look like a pass
  bad += problems.length; console.log(`${problems.length ? "FAIL" : "ok  "} ${name} (${Math.round((Date.now() - start) / 1000)} s)`); problems.forEach(x => console.log("     " + x));
}
await browser.close(); app.close(); app.closeAllConnections(); process.exitCode = bad ? 1 : 0;
