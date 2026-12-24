// The page of a project. Every project has the same sections in the same order, and brings an object and a part of its own.
// The words all come from lib/profile.ts. A section that has no data isn't there.
import type { ReactNode } from "react";
import { Broke } from "../ui/broke";
import { Facts } from "../ui/facts";
import { Fig } from "../ui/fig";
import { Flows } from "../ui/flows";
import { Ld } from "../ui/ld";
import { A } from "../ui/link";
import { meta } from "../ui/meta";
import { Next } from "../ui/next";
import { Opening } from "../ui/opening";
import { Page } from "../ui/frame";
import { Parts } from "../ui/parts";
import { Row } from "../ui/row";
import { Status } from "../ui/status";
import { PICTURES } from "../../lib/assets";
import matrix from "../../lib/attack-data.json";
import { controls, techniques } from "../../lib/attack";
import { getProject, projects } from "../../lib/profile";
import { trail } from "../../lib/seo";

type Link = [words: string, href: string];
/** A part that only this project has. `figs` is how many frames are in it, so that the next frame gets the right number. */
export type Own = { id: string; title: string; name?: string; lead?: ReactNode; body: ReactNode; figs?: number };
type Props = {
    slug: string;
    object: ReactNode;       // what stands on the black side of the opening: a <Pic first />, and the scene draws over it
    own: Own[];              // one or two
    main: Link;              // the first button
    links?: Link[];          // under "Where it's at."
    scene?: string;          // src/k/hub/<slug>.js, as "hub/<slug>"
    script?: string;         // src/k/hub-<slug>-ui.js, as "hub-<slug>-ui", if the page does something without the 3D
    css?: string;            // src/k/hub-<slug>.css, as "hub-<slug>", if hub.css isn't enough
    data?: object;           // what its scripts need to know
    broke?: string;          // the headline, if "What broke." isn't it
    wide?: boolean;          // more room for an object that is wider than it is high
};

const find = (slug: string) => { const p = getProject(slug); if (!p) throw new Error(`${slug} is not in lib/profile.ts`); return p; };
/** The title, the description and the address. The share picture is the opengraph-image.tsx beside the page. A search result cuts a long text off, so the long ones use the short line. */
export const hubMeta = (slug: string) => { const p = find(slug); return meta({ title: p.title, description: p.summary.length > 160 ? p.hook : p.summary, path: `/projects/${slug}/`, picture: null }); };

export function Hub({ slug, object, own, main, links = [], scene, script = "hub-ui", css = "hub", data, broke = "What broke.", wide }: Props) {
    const p = find(slug), path = `/projects/${slug}/`, next = projects[(projects.indexOf(p) + 1) % projects.length], figs = own.reduce((n, o) => n + (o.figs ?? 1), 0);
    const mine = controls.filter(c => c.project === slug && !c.status).map(c => c.id), stops = techniques.filter(t => t.stops?.some(([c]) => mine.includes(c))), names = matrix.techniques as Record<string, { name: string }>;
    // The first sentence of what I learned is the one to remember.
    const [first = "", ...others] = p.learned ?? [], [, point, rest] = first.match(/^(.+?[.!?])(?:\s+(.*))?$/) ?? [];
    const long = Math.max(...p.name.split(" ").map(w => w.length)) > 6;
    // A long list folds after the first few.
    const many = stops.length > 12 ? 4 : stops.length, tag = ({ id }: { id: string }) => <li key={id}><a href={`/matrix/#${id}`}><span>{id}</span>{names[id].name}</a></li>;
    const sections: [string, string][] = [["What it is", "#what"], ...own.map(o => [o.name ?? o.title.replace(/\.$/, ""), "#" + o.id] as [string, string]), ...(p.parts ? [["How it fits together", "#fits"] as [string, string]] : []), ["What I did", "#did"], [broke.replace(/\.$/, ""), "#broke"],
        ...(p.learned ? [["What I learned", "#learned"] as [string, string]] : []), ["Where it's at", "#now"], ...(stops.length ? [["What it stops", "#stops"] as [string, string]] : []), ...(p.wired ? [["It's wired into", "#wired"] as [string, string]] : [])];

    return <Page path={path} sections={sections} css={css} script={script} scene={scene} skip={["Skip to the page", "#what"]} data={data}>
        <Ld data={trail(["Projects", "/projects/"], [p.name, path])} />
        <Opening className={`hub${wide ? " wide" : ""}${long ? " long" : ""}`} box={object}>
            <h1>{p.name}</h1><p className="hook">{p.hook}</p><Facts facts={p.facts} /><Status status={p.status} kind={p.kind} dates={p.dates} />
            <div className="acts"><A className="btn" href={main[1]}>{main[0]}</A><a className="btn two" href="#broke">{broke.replace(/\.$/, "")}</a></div>
        </Opening>

        <section className="k" id="what"><div className="copy sec pair"><h2>What it is.</h2><div className="stack story">{p.story.map(t => <p key={t}>{t}</p>)}<p className="tools">{p.stack}</p></div></div></section>

        {own.map(o => <section className="k own" id={o.id} key={o.id}><div className="copy sec stack"><h2>{o.title}</h2>{o.lead && <p>{o.lead}</p>}{o.body}</div></section>)}

        {p.parts && <section className="k" id="fits"><div className="copy sec stack"><h2>How it fits together.</h2><Parts parts={p.parts} />
            {p.zones && <Fig n={figs + 1} title={p.zones.title} note={p.zones.meta}>
                <dl className="zones">{p.zones.zones.map(z => <div key={z.name}><dt>{z.name}</dt><dd>{z.note}</dd>{z.items.map(i => <dd key={i}>{i}</dd>)}</div>)}</dl><Flows flows={p.zones.flows} /></Fig>}</div></section>}

        <section className="k" id="did"><div className="copy sec pair"><h2>What I did.</h2><div><ul className="did">{p.did.slice(0, 4).map(t => <li key={t}>{t}</li>)}</ul>
            {p.did.length > 4 && <details className="others"><summary>All <span data-count="">{p.did.length}</span> things</summary><ul className="did">{p.did.slice(4).map(t => <li key={t}>{t}</li>)}</ul></details>}</div></div></section>

        <section className="o" id="broke"><div className="slab" aria-hidden="true" /><div className="copy sec stack"><h2>{broke}</h2><Broke titles={p.brokeTitles} texts={p.broke} /></div></section>

        {point && <section className="k" id="learned"><div className="copy sec stack"><h2>What I learned.</h2><p className="point">{point}</p>{rest && <p>{rest}</p>}{others.map(t => <p key={t}>{t}</p>)}</div></section>}

        <section className="k" id="now"><div className="copy sec pair"><h2>Where it's at.</h2><div className="stack"><p>{p.now}</p>{links.map(([words, href]) => <p key={href}><A className="go" href={href}>{words}</A></p>)}</div></div></section>

        {stops.length > 0 && <section className="k" id="stops"><div className="copy sec pair"><h2>What it stops.</h2><div className="stack"><ul className="tags">{stops.slice(0, many).map(tag)}</ul>
            {stops.length > many && <details className="others"><summary>All <span data-count="">{stops.length}</span> of them</summary><ul className="tags">{stops.slice(many).map(tag)}</ul></details>}
            <p>Every tag opens on <a href="/matrix/">my ATT&amp;CK matrix</a>, with the control that does it.</p></div></div></section>}

        {p.wired && <section className="k" id="wired"><div className="copy sec"><h2>It's wired into</h2><div className="rows">{p.wired.map(([to, line]) => { const w = find(to); return <Row key={to} href={`/projects/${to}/`} name={w.name} object={PICTURES[`objects/${to}`] ? to : undefined} status={w.status} label={w.dates.replace(" — ", " to ")}>{line}</Row>; })}</div>
            <p className="more"><a href="/projects/">All <span data-count="">{projects.length}</span> projects</a></p></div></section>}

        {p.photos && <section className="k" id="photos" aria-label="Photos"><div className="copy sec photos">{p.photos.map(f => <figure key={f.src}><img src={f.src} srcSet={f.w < f.h ? `${f.src.replace("-800", "-420")} 420w, ${f.src} 800w` : `${f.src.replace("-1200", "-720")} 720w, ${f.src} 1200w`} sizes={f.w < f.h ? "(max-width:600px) 30vw, 13rem" : "(max-width:600px) 90vw, 30vw"} width={f.w} height={f.h} alt={f.alt} loading="lazy" decoding="async" /><figcaption>{f.alt}</figcaption></figure>)}</div></section>}

        <Next href={`/projects/${next.slug}/`} name={next.name} />
    </Page>;
}
