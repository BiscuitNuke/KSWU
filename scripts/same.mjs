// Same source, same bytes: builds the site two times, each in a folder of its own, and compares every file. Run it with: npm run same
// Two folders, because that is what somebody else has. The pages in the new look, their files in /k/ and all that isn't a page must be equal.
// The old pages carry module numbers that depend on the folder. They are counted and not hidden, and they go away with the last old page.
import { execFileSync, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { done } from "../lib/done.ts";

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

// A file belongs to an old page if it is a page that isn't in lib/done.ts, its navigation data, or a bundle of the old code.
const old = f => existsSync("app/(old)") && (f.startsWith("_next/") || (/(\.html|\/index\.txt|__next\.[^/]*\.txt|^index\.txt)$/.test(f) && !done.includes("/" + f.replace(/index\.html$/, ""))));
const all = [...new Set([...one.keys(), ...two.keys()])], differ = all.filter(f => one.get(f) !== two.get(f)), bad = differ.filter(f => !old(f)), late = differ.length - bad.length, strict = all.filter(f => !old(f)).length;
bad.slice(0, 20).forEach(f => console.log("     " + f));
console.log(`     ${late} of ${all.length - strict} files of the old pages differ`);
console.log(bad.length ? `FAIL same: ${bad.length} of ${strict} files differ` : `ok   same: ${strict} files, two builds in two folders, no difference`);
process.exitCode = bad.length ? 1 : 0;
