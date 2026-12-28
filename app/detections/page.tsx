import { Page } from "../ui/frame";
import { Ld } from "../ui/ld";
import { A } from "../ui/link";
import { meta } from "../ui/meta";
import { Next } from "../ui/next";
import { Opening } from "../ui/opening";
import data from "../../lib/attack-data.json";
import { techniques } from "../../lib/attack";
import { detections as saved, type Rule } from "../../lib/detect";
import { trail } from "../../lib/seo";
import { LEVEL, SOURCE, STATE, date, facts, hits, tested, where } from "../../src/k/detect.js";

export const metadata = meta({ title: "Detection rules from my homelab", description: "The Wazuh rules I write for my honeypot, my servers and my gateway: what each one catches, and if it passed its tests.", path: "/detections/", picture: null });

const NAME = Object.fromEntries(techniques.map(t => [t.id, (data.techniques as Record<string, { name: string }>)[t.id].name]));   // the ones that my matrix has a place for
const count = (key: "source" | "level", is: string) => saved.rules.filter(r => r[key] === is).length;

export default function Detections() {
    return <Page path="/detections/" script="detections-ui" css="detections" sections={[["What this is", "#top"], ["The rules", "#rules"], ["How far to trust it", "#trust"]]} skip={["Skip to the rules", "#rules"]} data={{ names: NAME, saved: { generated: saved.made, last_run: saved.run } }}>
        <Ld data={trail(["Detection rules", "/detections/"])} />
        <Opening>
            <h1><span>What trips</span> <span>the alarm.</span></h1>
            <p>These are the detection rules I write for my own Wazuh, and I keep them in Git like any other code. Each one comes with a log line that has to set it off and one that looks close but has to stay quiet.</p>
            <dl className="num" id="facts">{facts(saved).map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <p id="run" data-feed="">{`Saved copy from ${date(saved.made, true)}. ${where(saved)}`}</p>
            <p id="stale" role="status" hidden />
        </Opening>

        <section className="k" id="rules" aria-labelledby="r-h"><div className="copy sec">
            <h2 id="r-h">What each one looks for.</h2>
            <p className="why">Tap a rule for the logic and a sample. &quot;Not live yet&quot; means it only ran in my own checker, and my real server doesn&apos;t have it yet.</p>
            {/* These need the script, so they stay hidden without it. The address does the same: /detections/#gateway */}
            <div className="sift" id="sift" hidden>
                <div className="pick" role="group" aria-label="Where the logs come from">{[["all", "All", saved.rules.length] as const, ...Object.entries(SOURCE).map(([id, name]) => [id, name, count("source", id)] as const)].map(([id, name, many]) => <button key={id} id={id} type="button" aria-pressed={id === "all"} disabled={!many}>{name}{" "}<small>{many}</small></button>)}</div>
                <label className="lvl"><span className="vh">Level</span><select id="level" defaultValue=""><option value="">Any level</option>{Object.entries(LEVEL).map(([id, name]) => <option key={id} value={id} disabled={!count("level", id)}>{name}</option>)}</select></label>
                <p id="shown" role="status" />
            </div>
            <ul id="list">{saved.rules.map(r => <Card key={r.id} r={r} />)}</ul>
            {/* The live feed can have a rule that this build doesn't know. detections-ui.js makes its card from this one. */}
            <template id="blank"><Card /></template>
        </div></section>

        <section className="o" id="trust" aria-labelledby="t-h"><div className="copy sec stack">
            <h2 id="t-h">How far to trust it.</h2>
            <ul className="broke">
                <li><h3>Tested isn&apos;t live.</h3><p>My own checker runs every sample against every rule before anything ships, but it isn&apos;t Wazuh. A rule only says &quot;passing&quot; after the same samples passed on the real server.</p></li>
                <li><h3>Every rule misses something.</h3><p>The honeypot rules list the ways around them that I know of. For my real servers and the gateway I keep that list to myself.</p></li>
                <li><h3>You only get honeypot hits.</h3><p>Bots hit <a href="/projects/honeypot/">the honeypot</a> all day, so those counts are fine to share. What goes off on my real servers and my gateway stays with me.</p></li>
                <li><h3>The samples are made up.</h3><p>The addresses and names in them come from the ranges set aside for examples. Nobody&apos;s real log line is on this page.</p></li>
            </ul>
        </div></section>
        <Next href="/matrix/" name="ATT&CK matrix" />
    </Page>;
}

/** One rule. The browser opens and closes it by itself. Each data-f is a part that detections-ui.js fills again from the live feed. Without a rule it's the empty form. */
function Card({ r }: { r?: Rule }) {
    const said = r ? hits(r, saved.made) : "";
    return <li data-source={r?.source} data-level={r?.level} data-state={r?.state}><details>
        <summary id={r?.id}>
            <span className="lv" data-f="level">{r && LEVEL[r.level as keyof typeof LEVEL]}</span>
            <h3 data-f="title">{r?.title}</h3>
            <span className="ids" data-f="ids">{r?.techniques.join(" ")}</span>
            <span className="src" data-f="source">{r && SOURCE[r.source as keyof typeof SOURCE]}</span>
            <span className="st" data-f="state">{r && STATE[r.state as keyof typeof STATE]}</span>
        </summary>
        <div className="pn">
            <dl>
                <div><dt>What it catches</dt><dd data-f="what">{r?.what}</dd></div>
                <div><dt>Blind spot</dt><dd data-f="blind">{r?.blind ?? (r && "I keep this one to myself.")}</dd></div>
                <div><dt>Tested</dt><dd data-f="tested">{r && tested(r, saved.run)}</dd></div>
                <div hidden={!said}><dt>Hits on the honeypot</dt><dd data-f="hits">{said}</dd></div>
                <div hidden={!r?.techniques.length}><dt>ATT&amp;CK</dt><dd data-f="links">{r?.techniques.map(t => NAME[t] ? <a key={t} href={`/matrix/#${t}`}>{t} {NAME[t]}</a> : <A key={t} href={`https://attack.mitre.org/techniques/${t.replace(".", "/")}/`}>{t} on attack.mitre.org</A>)}</dd></div>
            </dl>
            <h4>The logic</h4><pre data-f="logic">{r?.logic ?? (r && "I left this one out, as the check on my feed found something internal in it.")}</pre>
            <div hidden={!r?.sample}><h4>A sample that sets it off</h4><pre data-f="sample">{r?.sample}</pre></div>
        </div>
    </details></li>;
}
