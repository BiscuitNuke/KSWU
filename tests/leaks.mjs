// Nothing private goes out: no internal addresses, network numbers, hostnames, keys or mail addresses. The repository is public,
// so this reads every file that Git tracks or would add, and then the build.
// The names of real machines are private too, so they are not in here. They come from a file that Git ignores (.leaks) or from the
// variable LEAK_PATTERNS: one pattern on each line. This test never prints one of them, as the log of a public repository is public.
import { execSync } from "node:child_process"; import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const RULES = [
  ["a private address", /\b10(?:\.\d{1,3}){3}\b|\b192\.168(?:\.\d{1,3}){2}\b|\b172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}\b|\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])(?:\.\d{1,3}){2}\b|\bf[cd][0-9a-f]{2}:(?:[0-9a-f]{0,4}:){1,6}[0-9a-f]{0,4}\b/i],
  ["a network number", /\bvlan\s?\d+/i], ["an internal hostname", /\b(?!env\.)[a-z0-9][\w-]*\.(?:lan|local|internal|intranet|home\.arpa)\b(?!\s*[=(:])/i],
  ["an address with a port", /\bhttps?:\/\/(?!localhost\b|127\.0\.0\.1\b|host\.docker\.internal\b)[\w.-]+:\d{2,5}\b/i],
  ["a key or token", /-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_\w{20,}|\bgithub_pat_\w{20,}|\bAKIA[0-9A-Z]{16}\b|discord(?:app)?\.com\/api\/webhooks/i],
  ["a mail address", /\b(?!kieran@ksw\.dev\b)(?!\d+\+github-actions\[bot\]@)[\w.+-]+@[\w-]+\.(?:com|edu|net|org|dev)\b/i],   // the public one is on the contact page on purpose
];
const mine = [existsSync(".leaks") ? readFileSync(".leaks", "utf8") : "", process.env.LEAK_PATTERNS || ""].join("\n").split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#")).map(l => new RegExp(l, "i"));
const SKIP = /^(package-lock\.json|licenses\/|tests\/leaks\.mjs|lib\/attack-data\.json)|\.(webp|png|ico|jpe?g|woff2?|ttf|pdf|asc)$/i, OUT = /\.(html|css|m?js|json|xml|txt|svg)$/, OK = /\bhost\.docker\.internal\b|\brc\.local\b/g;   // rc.local is a file on each Linux
const files = d => existsSync(d) ? readdirSync(d).flatMap(f => { const p = path.join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; }) : [];
const look = async () => {
  // -z: without it, Git puts a name with an accent in quotes, and then no file has that name.
  const problems = [], tracked = execSync("git ls-files -coz --exclude-standard", { maxBuffer: 1e8 }).toString().split("\0").filter(f => f && existsSync(f)), source = tracked.filter(f => !SKIP.test(f));
  if (!mine.length) console.log("     the private list is missing (.leaks or LEAK_PATTERNS), so only the general rules run");
  for (const f of tracked) { if (/(^|\/)\.DS_Store$/.test(f)) problems.push(`${f}: a file of the Finder, with names from his Mac in it`); if (mine.some(r => r.test(f))) problems.push("a file name has a private name in it"); }
  for (const f of [...source, ...files("out").filter(f => OUT.test(f) && !f.includes("_next/static/chunks"))]) {
    const t = readFileSync(f, "utf8").replace(OK, ""); for (const [name, rule] of RULES) { const m = t.match(rule); if (m) problems.push(`${f}: ${name} (${m[0].slice(0, 24)})`); }
    if (mine.some(r => r.test(t))) problems.push(`${f}: a name from the private list`);
  }
  return problems;
};
export default look;
// CI runs this file alone too, before anything is built.
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const problems = await look(); problems.forEach(x => console.log(x)); console.log(problems.length ? `FAIL leaks: ${problems.length}` : "ok   leaks"); process.exitCode = problems.length ? 1 : 0; }
