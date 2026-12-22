import { Broke } from "../ui/broke";
import { Facts } from "../ui/facts";
import { Fig } from "../ui/fig";
import { Flows } from "../ui/flows";
import { meta } from "../ui/meta";
import { Next } from "../ui/next";
import { Opening } from "../ui/opening";
import { Page } from "../ui/frame";
import { Parts } from "../ui/parts";
import { Pic } from "../ui/pic";
import { Row } from "../ui/row";
import { Status } from "../ui/status";
import { getProject } from "../../lib/profile";

export const metadata = meta({ title: "Kit", description: "Every shared part on one page, for the tests. It never ships.", path: "/kit/" });

// Real data in every part, so what you see here is what a project page gets.
export default function Kit() {
    const p = getProject("hamlab")!, rows = ["honeypot", "raskal", "hamlab", "raskalai", "hambot", "flight-wall"].map(s => getProject(s)!);
    // A row ends in a status, or in a number like the rows on Home.
    const numbers: Record<string, { num: string; label: string }> = Object.fromEntries([["raskal", 1], ["hamlab", 0]].map(([s, i]) => { const f = getProject(s as string)!.facts[i as number]; return [s, { num: f.value, label: f.label }]; }));
    return <Page path="/kit/" script="kit-ui" scene="kit" sections={[["Name", "#top"], ["The parts", "#parts"], ["Rows", "#work"], ["What broke", "#broke"]]}>
        <Opening box={<Pic name="kit/still-thing" first />}><h1>{p.name}</h1><p>{p.hook}</p><Facts facts={p.facts} /><Status status={p.status} kind={p.kind} dates={p.dates} />
            <div className="acts"><a className="btn" href="#parts">See the parts</a><a className="btn two" href="#broke">What broke</a></div></Opening>
        <section className="k" id="parts"><div className="copy sec stack">
            <h2>How it fits together.</h2><Parts parts={p.parts!} />
            <Fig n={1} title={p.zones!.title} note={p.zones!.meta}><Flows flows={p.zones!.flows} /></Fig>
            <h2>A frame, and a number.</h2><Facts facts={p.facts} /><Status status={p.status} kind={p.kind} dates={p.dates} />
            <p id="live" data-feed>No feed right now.</p><p id="age" />
            <div className="cmd"><code tabIndex={0}>npm audit</code><button className="cp" type="button">Copy</button></div>
        </div></section>
        <section className="k" id="work"><div className="copy sec"><h2>Rows.</h2><div className="rows">
            {rows.map(r => <Row key={r.slug} href={`/projects/${r.slug}/`} name={r.name} object={r.slug} {...numbers[r.slug] ?? { status: r.status, label: r.dates.replace(" — ", " to ") }}>{r.hook}</Row>)}
        </div></div></section>
        <section className="o" id="broke"><div className="copy sec stack"><h2>What broke.</h2><Broke titles={p.brokeTitles} texts={p.broke} /></div></section>
        <Next href="/projects/raskalai/" name="Raskal AI" />
    </Page>;
}
