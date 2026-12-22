// MITRE ATT&CK data for /matrix.
//
// Default (runs in every build): check MITRE's index. If a newer version is out, download it,
// check lib/attack.ts against it, and rewrite lib/attack-data.json. If the network is down or the
// new version breaks my map, keep the old file, so the site always builds.
// --strict (daily CI job): exit 1 when my map no longer fits the newest version, so GitHub emails me.
//
// Only names, IDs and links between them are kept. Everything is length and pattern checked.
import { readFile, writeFile } from "node:fs/promises";
import { controls, techniques } from "../lib/attack.ts";

const BASE = "https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/";
const OUT = new URL("../lib/attack-data.json", import.meta.url);
const strict = process.argv.includes("--strict");
const DOMAINS = [["enterprise", /^T1\d{3}(\.\d{3})?$/, /^M1\d{3}$/], ["ics", /^T0\d{3}$/, /^M0\d{3}$/]];

async function get(path, ms) {
    const r = await fetch(BASE + path, { signal: AbortSignal.timeout(ms), redirect: "error" });
    if (!r.ok) throw new Error(`MITRE returned ${r.status}`);
    return r.json();
}

const text = (s, max = 80) => {
    if (typeof s !== "string" || !s.length || s.length > max || /[\u0000-\u001f<>]/.test(s)) throw new Error("Unexpected text in MITRE data");
    return s;
};

/** Newest version of each domain, from the small index file. */
async function newest() {
    const index = await get("index.json", 15000);
    const versions = {};
    for (const [domain] of DOMAINS) {
        const c = index.collections.find(x => x.versions?.[0]?.url?.includes(`/${domain}-attack/`));
        const v = c?.versions.map(x => x.version).filter(x => /^\d+\.\d+$/.test(x))
            .sort((a, b) => Number(b.split(".")[0]) - Number(a.split(".")[0]) || Number(b.split(".")[1]) - Number(a.split(".")[1]))[0];
        if (!v) throw new Error("No version for " + domain);
        versions[domain] = v;
    }
    return versions;
}

async function build(versions) {
    const out = { version: versions.enterprise, ics: versions.ics, total: 0, tactics: [], techniques: {}, mitigations: {} };
    const want = new Set(techniques.map(t => t.id));
    for (const [domain, tid, mid] of DOMAINS) {
        const { objects } = await get(`${domain}-attack/${domain}-attack-${versions[domain]}.json`, 240000);
        const live = objects.filter(o => !o.revoked && !o.x_mitre_deprecated);
        const by = new Map(live.map(o => [o.id, o]));
        const ext = o => o?.external_references?.find(r => r.source_name === "mitre-attack")?.external_id;
        const tactic = new Map(live.filter(o => o.type === "x-mitre-tactic").map(o => [o.x_mitre_shortname, { id: ext(o), name: text(o.name) }]));
        if (domain === "enterprise") {
            const matrix = live.find(o => o.type === "x-mitre-matrix");
            out.tactics = matrix.tactic_refs.map(r => ({ id: ext(by.get(r)), name: text(by.get(r).name) }));
            out.total = live.filter(o => o.type === "attack-pattern" && !o.x_mitre_is_subtechnique).length;
        }
        const parents = new Map(live.filter(o => o.type === "attack-pattern").map(o => [ext(o), o.name]));
        for (const o of live) {
            if (o.type !== "attack-pattern" || !want.has(ext(o)) || !tid.test(ext(o))) continue;
            const id = ext(o);
            out.techniques[id] = {
                name: text(o.name), ...(id.includes(".") ? { parent: text(parents.get(id.split(".")[0])) } : {}),
                tactics: o.kill_chain_phases.map(k => tactic.get(k.phase_name)?.name).filter(Boolean), mitigations: [],
            };
        }
        for (const r of live) {
            if (r.type !== "relationship" || r.relationship_type !== "mitigates") continue;
            const m = by.get(r.source_ref), t = by.get(r.target_ref);
            if (m && t && out.techniques[ext(t)] && mid.test(ext(m))) {
                out.techniques[ext(t)].mitigations.push(ext(m));
                out.mitigations[ext(m)] = text(m.name);
            }
        }
    }
    for (const t of Object.values(out.techniques)) t.mitigations.sort();
    out.techniques = Object.fromEntries(Object.entries(out.techniques).sort(([a], [b]) => a.localeCompare(b)));
    out.mitigations = Object.fromEntries(Object.entries(out.mitigations).sort(([a], [b]) => a.localeCompare(b)));
    return out;
}

/** Problems between my map and one version of MITRE's data. Empty = fits. */
function problems(data) {
    const bad = [], ids = new Set(controls.map(c => c.id)), used = new Set(), seen = new Set();
    for (const t of techniques) {
        const d = data.techniques[t.id];
        if (seen.has(t.id)) bad.push(`${t.id}: listed twice`);
        seen.add(t.id);
        if (!d) { bad.push(`${t.id}: not in ATT&CK ${data.version} (retired or renumbered)`); continue; }
        if (!d.tactics.includes(t.tactic)) bad.push(`${t.id}: MITRE has it under ${d.tactics.join(", ")}, not ${t.tactic}`);
        for (const [c, m] of t.stops || []) {
            used.add(c);
            if (!ids.has(c)) bad.push(`${t.id}: no control "${c}"`);
            if (!d.mitigations.includes(m)) bad.push(`${t.id}: MITRE doesn't list ${m} for it`);
        }
        if (!t.counts && !t.caught && !t.stops) bad.push(`${t.id}: nothing to show`);
    }
    for (const c of ids) if (!used.has(c)) bad.push(`control "${c}": not used`);
    return bad;
}

const old = await readFile(OUT, "utf8").then(JSON.parse).catch(() => null);
let data = old;
try {
    const v = await newest();
    const missing = !old || problems(old).length > 0;
    if (missing || old.version !== v.enterprise || old.ics !== v.ics) {
        const fresh = await build(v);
        const bad = problems(fresh);
        if (!bad.length || !old) {
            data = fresh;
            await writeFile(OUT, JSON.stringify(fresh, null, 1) + "\n");
            console.log(`ATT&CK data: now ${fresh.version}`);
        }
        if (bad.length) {
            console.warn(`ATT&CK ${fresh.version} doesn't fit lib/attack.ts:\n  ` + bad.join("\n  "));
            if (strict) process.exit(1);
        }
    } else console.log(`ATT&CK data: ${old.version} is the newest`);
} catch (e) {
    console.warn("ATT&CK data: kept the old copy (" + e.message + ")");
    if (strict) process.exit(1);
}
// The data that ships must always fit the map, online or not.
const bad = data ? problems(data) : ["no data file"];
if (bad.length) { console.error("lib/attack.ts has mistakes:\n  " + bad.join("\n  ")); process.exit(1); }
