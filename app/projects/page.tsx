import { Page } from "../ui/frame";
import { Ld } from "../ui/ld";
import { A } from "../ui/link";
import { meta } from "../ui/meta";
import { Opening } from "../ui/opening";
import { Row } from "../ui/row";
import { profile, projects } from "../../lib/profile";
import { pages, trail } from "../../lib/seo";
import { word } from "../../src/k/day.js";

export const metadata = meta({ title: "Projects", description: "Everything I've built: the lab, the bots, the apps, and the truck.", path: "/projects/" });

const KINDS: Record<(typeof projects)[number]["groups"][number], string> = { security: "Security", infrastructure: "Infrastructure", software: "Software & AI", hardware: "Hardware" };
const all = projects.length, big = (s: string) => s.replace(/^./, c => c.toUpperCase());
/* The day that the facts below last changed, from the history of their file. A copy without its history doesn't know, and then the page doesn't say. */
const touched = pages.find(p => p.path === "/projects/")?.changed;

export default function Projects() {
    return <Page path="/projects/" script="projects-ui" scene="projects" css="projects" sections={[["Everything I've built", "#top"], ["The list", "#work"]]} skip={["Skip to the list", "#work"]}>
        <Ld data={trail(["Projects", "/projects/"])} />
        <Opening><h1><span className="nb">Everything</span> <span className="nb">I've built.</span></h1><p>The lab, the bots, the apps, and the truck. Some for school, most because I wanted it to exist.</p></Opening>
        <section className="k" id="work" aria-labelledby="w-h"><div className="copy sec">
            <h2 id="w-h">{`${big(word(all))} so far.`}</h2>
            <p className="why">{touched && `I last touched this list on ${new Date(touched).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }).replaceAll(" ", "\u00a0")}. `}<span className="tip mouse" hidden>Point at one and it opens. The truck gives up its engine.</span></p>
            {/* The buttons need scripts, so they stay hidden without them. The address does the same: /projects/#security */}
            <div className="sift" id="sift" hidden><div className="pick" role="group" aria-label="Show one kind">
                <button type="button" data-g="" aria-pressed="true">All <small>{all}</small></button>
                {Object.entries(KINDS).map(([k, name]) => <button key={k} type="button" data-g={k} aria-pressed="false">{name} <small>{projects.filter(p => p.groups.includes(k as keyof typeof KINDS)).length}</small></button>)}
            </div><p id="shown" role="status" /></div>
            <ul className="rows">{projects.map(p => <li key={p.slug} data-g={p.groups.join(" ")}>
                <Row href={`/projects/${p.slug}/`} name={p.name} object={p.slug} status={p.status} label={`${p.kind}, ${p.dates.replace(" — ", " to ").replaceAll(" ", "\u00a0")}`}>{p.hook}</Row></li>)}</ul>
            <p className="more">The less serious stuff goes on <A href={profile.chipnuke}>Chipnuke</A>.</p>
        </div></section>
    </Page>;
}
