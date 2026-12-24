import Link from "next/link";
import { AttackMap } from "../../components/attack-map";
import { notFound } from "next/navigation";
import { Ld } from "../../../ui/ld";
import { meta } from "../../../ui/meta";
import { trail } from "../../../../lib/seo";
import { Navigation } from "../../components/nav";
import Footer from "../../components/footer";
import { MaskText, InView } from "../../components/reveal";
import { Fig, ProjectDrawing, ZoneDiagram, drawingCount } from "../../components/drawings";
import { LabStatus, FlightsNow } from "../../components/live";
import { RoamDemo } from "../../components/roam-demo";
import { RoamTabs, RoamGallery } from "../../components/roam-more";
import { RoamPrivacy } from "../../components/roam-privacy";
import { CountUp, LedBoard, DiscordDemo, RevTerminal, RequestTrace } from "../../components/showcase";
import { DefendsAgainst } from "../../components/defends";
import { done } from "../../../../lib/done";
import { getProject, projects } from "../../../../lib/profile";

export const dynamicParams = false;

// A finished project has a folder of its own in app/projects/. Next takes that one first, and this page makes the others.
export function generateStaticParams() {
    return projects.filter(project => !done.includes(`/projects/${project.slug}/`)).map(project => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
    const project = getProject((await params).slug);
    if (!project) return {};
    // A search result cuts a long text off, so the long ones use the short line.
    return meta({ title: project.title, description: project.summary.length > 160 ? project.hook : project.summary, path: `/projects/${project.slug}/`, picture: null });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
    const project = getProject((await params).slug);
    if (!project) notFound();

    const i = projects.findIndex(p => p.slug === project.slug);
    const next = projects[(i + 1) % projects.length];

    return <>
        <Ld data={trail(["Projects", "/projects/"], [project.name, `/projects/${project.slug}/`])} />
        <Navigation />
        <main id="main" className="wrap case">
            <Link className="text-link back" href="/projects/">All projects</Link>
            <p className="label">{String(i + 1).padStart(2, "0")} / {project.kind} / {project.dates}</p>
            <MaskText as="h1" lines={[project.name + "."]} className="case-title" />
            <div className="glow-line" aria-hidden="true" />
            <div className="case-intro">
                <p className="case-summary">{project.summary}</p>
                <div>
                    <p className="label">Status</p>
                    <p className="status">{project.status}</p>
                    <p className="label">Stack</p>
                    <p className="muted">{project.stack}</p>
                </div>
            </div>

            <InView className="facts">
                {project.facts.map(fact => <div key={fact.label}><CountUp value={fact.value} /><span>{fact.label}</span></div>)}
            </InView>

            {(() => {
                // Visuals, spread between the text sections instead of stacked at the top.
                const visuals: React.ReactNode[] = [];
                let fig = 0;
                const drawing = (i: number) => <div className="case-drawing case-visual" key={"d" + i}><ProjectDrawing slug={project.slug} index={i} n={++fig} /></div>;
                const count = drawingCount(project.slug);
                if (count > 0) visuals.push(drawing(0));
                const widget = {
                    "flight-wall": <><FlightsNow /><LedBoard /></>,
                    raskal: <><LabStatus /><RequestTrace /></>,
                    honeypot: <AttackMap compact />,
                    hambot: <DiscordDemo />,
                    wannacry: <RevTerminal />,
                    roamarc: <><RoamDemo /><RoamTabs /></>,
                }[project.slug];
                if (widget) visuals.push(<div className="case-visual" key="w">{widget}</div>);
                if (project.parts) visuals.push(<div className="case-visual" key="p"><section className="parts" aria-labelledby="parts-title">
                    <p className="label" id="parts-title">How it fits together</p>
                    <ol className="parts-flow">
                        {project.parts.map((part, i) => <li key={part.name}>
                            <span className="parts-n">{String(i + 1).padStart(2, "0")}</span>
                            <b>{part.name}</b>
                            <span>{part.what}</span>
                        </li>)}
                    </ol>
                </section></div>);
                if (project.zones) { const z = project.zones; const n = ++fig; visuals.push(<div className="case-drawing case-visual" key="z"><Fig n={String(n).padStart(2, "0")} title={z.title} meta={z.meta}><ZoneDiagram data={z} /></Fig></div>); }
                for (let i = 1; i < count; i++) visuals.push(drawing(i));
                if (project.slug === "roamarc") visuals.push(<div className="case-visual" key="rp"><RoamPrivacy /></div>);

                const sections: React.ReactNode[] = [
                    <section key="s"><p className="label">What it is</p>{project.story.map(p => <p key={p}>{p}</p>)}</section>,
                    <section key="d"><p className="label">What I did</p><ul className="did">{project.did.map(item => <li key={item}>{item}</li>)}</ul></section>,
                    <section key="b"><p className="label">What broke</p><ul className="did broke">{project.broke.map(item => <li key={item}>{item}</li>)}</ul></section>,
                    ...(project.learned ? [<section key="l"><p className="label">What I learned</p>{project.learned.map(p => <p key={p}>{p}</p>)}</section>] : []),
                    <section key="n"><p className="label">Where it&apos;s at</p><p>{project.now}</p>
                        {project.slug === "raskal" && <p><Link className="text-link" href="/writeups/one-login/">The twelve things that broke on the way</Link></p>}
                        {project.slug === "honeypot" && <p><Link className="text-link" href="/writeups/honeypot-soc/">The full write-up</Link> · <Link className="text-link" href="/attacks/">Live attack map</Link> · <Link className="text-link" href="/matrix/">ATT&amp;CK matrix</Link></p>}
                    </section>,
                ];
                const out: React.ReactNode[] = [];
                sections.forEach((sec, i) => {
                    out.push(<div className="case-body" key={"b" + i}>{sec}</div>);
                    if (i < sections.length - 1 && visuals.length) out.push(visuals.shift());
                });
                out.push(...visuals);
                return out;
            })()}

            <DefendsAgainst slug={project.slug} />

            {project.slug === "roamarc" && <RoamGallery />}

            {project.photos && <div className="case-photos">
                {project.photos.map(photo => <figure key={photo.src}>
                    <img src={photo.src} srcSet={photo.src.replace("-1200", "-720") + " 720w, " + photo.src + " 1200w"} sizes="(max-width: 600px) 100vw, 33vw" width={photo.w} height={photo.h} alt={photo.alt} loading="lazy" decoding="async" />
                    <figcaption>{photo.alt}</figcaption>
                </figure>)}
            </div>}

            <Link className="next-project" href={"/projects/" + next.slug + "/"}>
                <span className="label">Next</span>
                <span className="next-name">{next.name}</span>
            </Link>
        </main>
        <Footer />
    </>;
}
