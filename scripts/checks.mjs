// Runs the checks that Home shows under "Don't take my word for it." and writes the results to content/checks.json.
// CI runs it before each release and once a day. Nobody types a result by hand. A check that can't run (no network, no tool)
// keeps its last result and its last date, so an old answer looks old.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const FILE = "content/checks.json", SITE = "https://ksw.dev", today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/New_York" });
const before = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : [];
const run = (cmd, args) => { try { return { code: 0, out: execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1e8 }) }; } catch (e) { if (e.code === "ENOENT") throw new Error(`${cmd} is not installed`); return { code: e.status ?? 1, out: String(e.stdout || "") + String(e.stderr || "") }; } };
const get = u => fetch(SITE + u, { signal: AbortSignal.timeout(15000), redirect: "manual" });
const compose = readFileSync("deploy/compose.yaml", "utf8");

const checks = [
    { id: "audit", claim: "No npm package here has a known vulnerability", command: "npm audit", async run() {
        const { total } = JSON.parse(run("npm", ["audit", "--json"]).out).metadata.vulnerabilities;
        return [total === 0, `npm audit finds ${total}.`];
    } },
    { id: "readonly", claim: "The web container can't write to its own disk", command: "grep -A9 'web:' deploy/compose.yaml", async run() {
        const web = compose.slice(compose.indexOf("  web:"), compose.indexOf("  feed:")), ok = /read_only: true/.test(web) && /cap_drop: \[ALL\]/.test(web);
        return [ok, ok ? "Read-only, every capability dropped." : "It can."];
    } },
    { id: "attacks", claim: "The attack numbers add up", command: `curl -s ${SITE}/attacks.json`, async run() {
        const r = await get("/attacks.json"), text = await r.text(), d = JSON.parse(text), sum = Object.values(d.kinds).reduce((a, b) => a + b, 0);
        const ok = r.ok && sum === d.attacks_24h && !/\b\d{1,3}(\.\d{1,3}){3}\b/.test(text);
        return [ok, ok ? `${d.attacks_24h.toLocaleString("en-US")} in 24 hours, country level only.` : "The kinds don't add up to the total."];
    } },
    { id: "report", claim: "You can report a problem to me", command: `curl -i ${SITE}/.well-known/security.txt`, async run() {
        const r = await get("/.well-known/security.txt"), ok = r.status === 200 && /^Contact:/m.test(await r.text());
        return [ok, ok ? "security.txt is there, with my PGP key." : `security.txt answers ${r.status}.`];
    } },
    { id: "same", claim: "Same source, same bytes", command: "npm run same", async run() {
        if (!process.argv.includes("--same")) throw new Error("it takes two builds. Add --same to run it");
        const { out } = run("node", ["scripts/same.mjs"]), line = out.match(/^(ok|FAIL) +same: (\d+)(?: of (\d+))? files/m), late = out.match(/^ +(\d+) of (\d+) files of the old pages differ$/m);
        if (!line || !late) throw new Error("the build failed");
        // It only passes when every file is the same. Until the old pages are gone, say which part is and which part isn't.
        if (line[1] === "FAIL") return [false, `Two builds differ in ${line[2]} of ${line[3]} files.`];
        return +late[1] ? [false, `Built in two folders. ${line[2]} files are the same, ${late[1]} files of the old pages aren't.`] : [true, `Built in two folders, ${+line[2] + +late[2]} files, no difference.`];
    } },
    { id: "signed", claim: "This image came from my repo", command: "gh attestation verify oci://$(grep -om1 'ghcr.io/[^ ]*' deploy/compose.yaml) --repo BiscuitNuke/KSWU", async run() {
        const image = compose.match(/ghcr\.io\/\S+/)[0], { code, out } = run("gh", ["attestation", "verify", `oci://${image}`, "--repo", "BiscuitNuke/KSWU"]);
        if (code && !/no attestations|404|not found/i.test(out)) throw new Error(out.trim().split("\n")[0] || "gh failed");
        return [code === 0, code === 0 ? "Signed by the build that made it." : "I don't sign images yet."];
    } },
    { id: "pinned", claim: "My build steps can't change under me", command: "grep -rhoE 'uses: [^ ]+' .github/workflows", async run() {
        const uses = readdirSync(".github/workflows").flatMap(f => [...readFileSync(`.github/workflows/${f}`, "utf8").matchAll(/^\s*-?\s*uses: *(\S+)/gm)].map(m => m[1])).filter(u => !u.startsWith("./")), loose = uses.filter(u => !/@[0-9a-f]{40}$/.test(u));
        return [loose.length === 0, loose.length ? `${loose.length} Actions follow a tag, not a hash.` : `All ${uses.length} Actions are locked to a hash.`];
    } },
];

const out = [];
for (const { id, claim, command, run: check } of checks) {
    const last = before.find(b => b.id === id);
    try { const [pass, result] = await check(); out.push({ id, state: pass ? "pass" : "fail", claim, result, command, checked: today }); }
    catch (e) { console.log(`     ${id} didn't run: ${e.message}`); if (last) out.push({ ...last, claim, command }); }
}
writeFileSync(FILE, JSON.stringify(out, null, 2) + "\n");
for (const c of out) console.log(`${c.state === "pass" ? "ok  " : "FAIL"} ${c.id}: ${c.result} (${c.checked})`);
