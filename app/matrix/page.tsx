import { Fragment } from "react";
import { Page } from "../ui/frame";
import { Ld } from "../ui/ld";
import { A } from "../ui/link";
import { meta } from "../ui/meta";
import { Next } from "../ui/next";
import { Opening } from "../ui/opening";
import data from "../../lib/attack-data.json";
import { controls, techniques, type Technique } from "../../lib/attack";
import { built } from "../../lib/build";
import { detections } from "../../lib/detect";
import { getProject } from "../../lib/profile";
import { trail } from "../../lib/seo";
import { word } from "../../src/k/day.js";
import { short } from "../../src/k/detect.js";

export const metadata = meta({ title: "ATT&CK matrix of my homelab", description: "My homelab mapped to MITRE ATT&CK: what bots try on my honeypot, what catches it, and what stops it on my real servers.", path: "/matrix/", picture: null });

const MITRE = data.techniques as Record<string, { name: string; parent?: string; tactics: string[]; mitigations: string[] }>, MITIGATION = data.mitigations as Record<string, string>;
const CONTROL = Object.fromEntries(controls.map(c => [c.id, c])), project = (slug: string) => { const p = getProject(slug); if (!p) throw new Error(`lib/attack.ts names the project ${slug}, and lib/profile.ts doesn't have it`); return p.name; };
const tactics = data.tactics.map(t => ({ ...t, items: techniques.filter(x => x.tactic === t.name) })).filter(t => t.items.length), BAND = 7;
const lost = techniques.filter(t => !tactics.some(x => x.items.includes(t))); if (lost.length) throw new Error(`MITRE has no tactic "${lost[0].tactic}", so ${lost[0].id} has no place`);

/** A gap is a technique that MITRE lists a way to stop, and that none of my controls is tied to. If MITRE lists none, catching it is all there is. */
/** Checked: something of mine looks for it, and nothing stops it. A control with a status only looks or reports. */
type State = "stopped" | "checked" | "caught" | "gap";
const stateOf = (t: Technique): State => t.stops ? t.stops.some(([c]) => !CONTROL[c].status) ? "stopped" : "checked" : MITRE[t.id].mitigations.length ? "gap" : "caught";
const WORD: Record<State, string> = { stopped: "Stopped", checked: "Checked", caught: "Caught", gap: "Caught" };
const stopped = techniques.filter(t => stateOf(t) === "stopped").length, checked = techniques.filter(t => stateOf(t) === "checked").length, caught = techniques.filter(t => t.caught).length, gaps = techniques.filter(t => stateOf(t) === "gap").length;
const big = (s: string) => s.replace(/^./, c => c.toUpperCase()), small = (s: string) => s.replace(/^./, c => c.toLowerCase());
const covers = (id: string) => techniques.filter(t => t.stops?.some(([c]) => c === id)).length;
// The first tactic that has more to show than one technique. On a phone the page starts there.
const first = tactics.find(t => t.items.length > 1)!;

const filters: [id: string, name: string, many?: number][] = [["all", "All", techniques.length], ["stopped", "Stopped", stopped], ["caught", "Caught", caught], ["gaps", "Not tied yet", gaps], ["seen", "Last 24 h"]];

export default function Matrix() {
    return <Page path="/matrix/" script="matrix-ui" css="matrix" sections={[["What they try", "#top"], ["The matrix", "#matrix"], ["What's in the way", "#controls"], ["How to read it", "#read"]]} skip={["Skip to the matrix", "#matrix"]}>
        <Ld data={trail(["ATT&CK matrix", "/matrix/"])} />
        <Opening>
            <h1><span>What they try.</span> <span>What stops it.</span></h1>
            <p>This is my whole setup on one ATT&amp;CK matrix. The counts are real attacks on <a href="/attacks/">my honeypot</a> from the last 24 hours. &quot;Caught&quot; means something raises an alert, and &quot;stopped&quot; means there&apos;s a control in front of my real servers. Tap any technique for the details.</p>
            <dl className="num"><div><dt>With a control in front</dt><dd>{stopped}</dd></div><div><dt>With an alert behind it</dt><dd>{caught}</dd></div><div><dt>Not tied yet</dt><dd>{gaps}</dd></div></dl>
        </Opening>

        <section className="k" id="matrix" aria-labelledby="m-h"><div className="copy sec">
            <h2 id="m-h">{gaps ? `${big(word(gaps))} I haven't tied yet.` : "All of them are tied."}</h2>
            <p className="why">Solid orange is stopped. An orange line is only caught. A dashed line is caught too. MITRE lists a way to stop it, and I haven&apos;t tied one of mine to it yet.{checked > 0 && ` ${big(word(checked))} say checked: Wazuh looks at my servers for it, but nothing stops it.`} &quot;Tested&quot; means <a href="/detections/">a rule I wrote</a> covers it and passed its tests on my live Wazuh. <span className="tip" hidden>Type T1110.001 in the bar below and it opens.</span></p>
            {/* These need the script, so they stay hidden without it. The address does the same: /matrix/#gaps */}
            <div className="sift" id="sift" hidden>
                <div className="pick" role="group" aria-label="Which techniques to show">{filters.map(([id, name, many]) => <button key={id} id={id} type="button" aria-pressed={id === "all"} disabled={many === undefined}>{name}{" "}<small>{many}</small></button>)}</div>
                <div className="turn"><button type="button" data-by="-1" aria-label="The tactic before this one">Back</button><label><span className="vh">Tactic</span><select id="tactic" defaultValue={first.id}><option value="">All tactics</option>{tactics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label><button type="button" data-by="1" aria-label="The tactic after this one">Next</button></div>
                <p id="shown" role="status" />
            </div>
            <p id="live" data-feed="" />
            {/* On a wide screen each tactic is a column, and seven of them fit side by side. */}
            {Array.from({ length: Math.ceil(tactics.length / BAND) }, (_, b) => <div className="band" key={b}>{tactics.slice(b * BAND, b * BAND + BAND).map(t => <section className="tac" key={t.id} id={t.id} aria-labelledby={`h-${t.id}`} data-off={t === first ? undefined : ""}>
                <div className="hd"><h3 id={`h-${t.id}`}>{t.name}</h3><p data-feed="" /></div>
                <ul>{t.items.map(x => <Cell key={x.id} t={x} />)}</ul></section>)}</div>)}
        </div></section>

        <section className="o" id="controls" aria-labelledby="c-h"><div className="slab" aria-hidden="true" /><div className="copy sec stack">
            <h2 id="c-h">What&apos;s in the way.</h2><p>These are the parts of my setup that do the stopping. Tap one to see which techniques it covers.</p>
            {[...new Set(controls.map(c => c.project))].map(slug => <div className="from" key={slug}><h3><a href={`/projects/${slug}/`}>{project(slug)}</a></h3>
                <ul>{controls.filter(c => c.project === slug).map(c => <li key={c.id} id={c.id}><h4>{c.name}{c.status && <> <em>{c.status}</em></>}</h4><p>{c.what}</p><p className="cov">{`Covers ${covers(c.id)}`}</p><button type="button" data-c={c.id} hidden>{`Show ${covers(c.id) === 1 ? "the one" : `the ${covers(c.id)}`} it covers`}</button></li>)}</ul></div>)}
        </div></section>

        <section className="k" id="read" aria-labelledby="r-h"><div className="copy sec stack">
            <h2 id="r-h">What this does and doesn&apos;t say.</h2>
            <ul className="broke">
                <li><h3>It&apos;s not full coverage.</h3><p>ATT&amp;CK {data.version} has {data.total} enterprise techniques, and I only list the {techniques.length} I can point at something real for (sub-techniques and one industrial technique included).</p></li>
                <li><h3>Seen means tried.</h3><p>The shell on the honeypot is fake, so nothing a bot types there touches a real system. A label comes from what it typed or which trap it hit.</p></li>
                <li><h3>The counts are safe to share.</h3><p>Only the technique, a number and the hour of the last one leave my network. The counts have no addresses, commands or passwords in them.</p></li>
                <li><h3>The pairs are MITRE&apos;s, not mine.</h3><p>Every control is matched to a mitigation that MITRE lists for that technique. A script checks all of it against MITRE&apos;s data every day, so when they renumber something, I find out.</p></li>
            </ul>
            <p className="legal">© {new Date(built * 1000).getUTCFullYear()} The MITRE Corporation. This work is reproduced and distributed with the permission of The MITRE Corporation. MITRE ATT&amp;CK and ATT&amp;CK are registered trademarks of The MITRE Corporation.</p>
        </div></section>
        <Next href="/attacks/" name="Who's knocking" />
    </Page>;
}

/** One technique. The browser opens and closes it by itself, and matrix-ui.js adds the rest: the counts, the keys and the filter.
 *  The ID is on the line that you tap and not on the box around it, as the box has no place of its own in the columns. */
function Cell({ t }: { t: Technique }) {
    const m = MITRE[t.id], state = stateOf(t), others = m.tactics.filter(x => x !== t.tactic), rules = detections.rules.filter(r => r.techniques.includes(t.id));
    return <li data-is={[state === "stopped" && "stopped", t.caught && "caught", state === "gap" && "gaps"].filter(Boolean).join(" ")} data-c={t.stops?.map(([c]) => c).join(" ")}><details name="t">
        <summary id={t.id} className={state}><code>{t.id}{t.id.startsWith("T0") && " · ICS"}</code><b>{m.name}</b><em hidden={!rules.some(r => r.state === "passing")}>Tested</em><i data-feed="" /><span>{WORD[state]}{t.stops && t.caught && <span className="vh"> and caught</span>}</span></summary>
        <div className="pn" tabIndex={-1} role="group" aria-label={`${t.id} ${m.name}`}>
            <div className="hw"><h4>{m.parent && <span>{m.parent}: </span>}{m.name}</h4><p>{t.what}</p></div>
            <dl>
                {t.counts && <div><dt>Seen</dt><dd><span data-feed="" /> What I count: {small(t.counts)}</dd></div>}
                {t.caught && <div><dt>Caught by</dt><dd>{t.caught}</dd></div>}
                <div className="by"><dt>{state === "checked" ? "Checked by" : "Stopped by"}</dt>{t.stops ? t.stops.map(([c, mid]) => <dd key={c}><b>{CONTROL[c].name}{CONTROL[c].status && <> <em>{CONTROL[c].status}</em></>}</b> {CONTROL[c].what} <small>MITRE {mid} {MITIGATION[mid]} · <a href={`/projects/${CONTROL[c].project}/`}>{project(CONTROL[c].project)}</a></small></dd>)
                    : <dd>{state === "gap" ? "MITRE lists ways to stop this one, but I haven't tied one of mine to it yet." : "MITRE doesn't list a way to stop this one, as it only uses normal parts of the system. Catching it is the job."}</dd>}</div>
            </dl>
            <p className="mine" hidden={!rules.length}>{rules.length > 0 && <>My rules for it: {rules.map((r, i) => <Fragment key={r.id}>{i > 0 && ", "}<a href={`/detections/#${r.id}`}>{r.title}</a>{` (${short(r, detections.run)})`}</Fragment>)}.</>}</p>
            <p className="at">{others.length > 0 && <>Also under {others.join(", ")}. </>}<A href={`https://attack.mitre.org/techniques/${t.id.replace(".", "/")}/`}>{t.id} on attack.mitre.org</A></p>
        </div></details></li>;
}
