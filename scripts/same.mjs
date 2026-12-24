// Same source, same bytes: builds the site two times, each in a folder of its own, and compares every file. Run it with: npm run same
// Two folders, because that is what somebody else has. Every file must be equal.
import { execFileSync, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1e8 });
const files = d => readdirSync(d).sort().flatMap(f => { const p = path.join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; });
const sums = d => new Map(files(d).map(f => [path.relative(d, f).split(path.sep).join("/"), createHash("sha256").update(readFileSync(f)).digest("hex")]));
// Tell both builds which commit it is. The copy also gets the history, as the dates for search engines come from it.
const env = { ...process.env, KSW_KIT: "", KSW_COMMIT: git("rev-parse", "HEAD").trim(), SOURCE_DATE_EPOCH: git("log", "-1", "--format=%ct").trim() };
const build = cwd => { rmSync(path.join(cwd, "out"), { recursive: true, force: true }); rmSync(path.join(cwd, ".next"), { recursive: true, force: true }); execSync("npm run build", { cwd, env, stdio: ["ignore", "ignore", "inherit"] }); return sums(path.join(cwd, "out")); };

const other = path.join(mkdtempSync(path.join(tmpdir(), "ksw-")), "a-folder-with-another-name");
let one, two;
try {
    git("clone", "-q", "--no-checkout", process.cwd(), other);
    for (const f of git("ls-files", "-coz", "--exclude-standard").split("\0")) if (f && existsSync(f)) { mkdirSync(path.dirname(path.join(other, f)), { recursive: true }); cpSync(f, path.join(other, f)); }
    cpSync("node_modules", path.join(other, "node_modules"), { recursive: true, verbatimSymlinks: true });
    one = build(process.cwd()); two = build(other);
} finally { rmSync(path.dirname(other), { recursive: true, force: true }); }

const all = [...new Set([...one.keys(), ...two.keys()])], bad = all.filter(f => one.get(f) !== two.get(f));
bad.slice(0, 20).forEach(f => console.log("     " + f));
console.log(bad.length ? `FAIL same: ${bad.length} of ${all.length} files differ` : `ok   same: ${all.length} files, two builds in two folders, no difference`);
process.exitCode = bad.length ? 1 : 0;
