import { Fragment, type ReactNode } from "react";
import { Page } from "../ui/frame";
import { Ld } from "../ui/ld";
import { A } from "../ui/link";
import { meta } from "../ui/meta";
import { Opening } from "../ui/opening";
import { profile, work } from "../../lib/profile";
import { built, certs, type Entry as Item, jobs, lead, school, skills } from "../../lib/resume";
import { author, SITE, trail } from "../../lib/seo";

export const metadata = meta({ title: `Resume of ${profile.name}`, description: `${profile.name}, cybersecurity BS/MS student at RIT and network tech. Looking for an entry-level SOC or security role, part-time now.`, path: "/resume/" });

const to = (dates: string) => dates.replace(" — ", " to "), short = (url: string) => url.replace(/^https:\/\/(www\.)?|\/$/g, "");
/** The projects that the resume describes come first. The others are one line each, as each project has a page of its own. */
const rest = work.filter(p => !built.some(b => b.href === `/projects/${p.slug}/`));
/** A plain list on purpose. The last three are still to come, and their words say so. */
const path: [when: string, what: string][] = [["Apr 2023", "iVue"], ["Aug 2023", "Vital Air Services"], ["May 2024", "Security+"], ["2024", "HamLab"], ["2024", "IRSeC, 3rd place"], ["Jan 2026", "RIT NetComm"], ["2026", "Raskal"], ["May 2027", "B.S., expected"], ["Summer 2027", "Co-op, lined up"], ["Dec 2027", "M.S., expected"]];
const sections: [string, string][] = [["School and certs", "#school"], ["Work experience", "#work"], ["Stuff I've built", "#built"], ["Technical skills", "#skills"], ["Leadership & activities", "#lead"], ["The path so far", "#path"]];

/** Keeps a word with a dash in one piece, so that "Wi-Fi" never ends a line as "Wi-". */
const whole = (text: string) => text.split(/(\b(?:Wi-Fi(?: \d)?|on-prem|two-tier|step-up|non-web|Co-op|ADS-B|full-time|Full-time)\b)/).map((t, i) => i % 2 ? <span className="nb" key={i}>{t}</span> : t);
const Part = ({ id, children }: { id: string; children: ReactNode }) => <section id={id} aria-labelledby={`${id}-h`}><h2 id={`${id}-h`}>{sections.find(s => s[1] === `#${id}`)![0]}</h2>{children}</section>;
/** One job or one project: the name and its dates, then what I did. */
const Entry = ({ name, href, dates, role, note, stack, points }: Item) => <article><div className="who"><h3>{href ? <a href={href}>{name}</a> : name}</h3><p className="when">{dates}</p><div className="about">{role && <><p><strong>{role}</strong></p> <p>{whole(note!)}</p></>}{stack && <p className="stack-of">{stack}</p>}</div></div><ul>{points.map(p => <li key={p}>{whole(p)}</li>)}</ul></article>;

export default function Resume() {
    return <Page path="/resume/" script="resume-ui" css="resume" sections={sections} skip={["Skip to the resume", "#school"]}>
        <Ld data={trail(["Resume", "/resume/"])} />
        <Ld data={{ "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE}/resume/#page`, url: `${SITE}/resume/`, name: `Resume of ${profile.name}`, isPartOf: { "@id": `${SITE}/#site` }, about: author }} />
        <Opening className="cv"><h1>{profile.name}</h1>
            <div className="top">
                <div><p>{`${profile.location}. I'm a cybersecurity BS/MS student at RIT and a network tech on the NetComm team.`}</p>{" "}
                    <p><strong>Looking for:</strong> an entry-level SOC analyst or security role. Part-time now, <span className="nb">full-time</span> in summer 2027 and after I finish my MS in December 2027.</p></div>
                <div><ul className="reach"><li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>{[profile.linkedin, profile.github].map(u => <li key={u}><A href={u}>{short(u)}</A></li>)}<li className="paper-only">{short(SITE)}</li></ul>
                    <button className="btn" id="print" type="button" hidden>Print or save as PDF</button></div>
            </div></Opening>

        <div className="k under"><div className="sheet">
            <div className="a">
                <Part id="school"><h3>{school.name}</h3><p>{school.degree}</p><p>{school.dates}</p><p>{school.coursework}</p>
                    {certs.map(([name, note]) => <Fragment key={name}><h3>{name}</h3><p>{note}</p></Fragment>)}</Part>
            </div>
            <div className="b">
                <Part id="work">{jobs.map(j => <Entry key={j.name} {...j} />)}</Part>
                <Part id="built">{built.map(b => <Entry key={b.name} {...b} />)}
                    <ul className="also">{rest.map(p => <li key={p.slug}><a href={`/projects/${p.slug}/`}>{p.name}</a><span>{`${p.kind}, ${to(p.dates)}`}</span><span className="stack-of">{p.stack.replaceAll(" / ", ", ")}</span></li>)}</ul></Part>
            </div>
            <div className="c">
                <Part id="skills"><dl>{skills.map(s => <div key={s.name}><dt>{s.name}</dt><dd>{whole(s.tools)}</dd></div>)}</dl></Part>
                <Part id="lead">{lead.map(([name, note]) => <p key={name}><strong>{name}</strong> {whole(note)}</p>)}</Part>
                <Part id="path"><ol>{path.map(([when, what]) => <li key={what}><span>{when}</span><strong>{whole(what)}</strong></li>)}</ol></Part>
            </div>
        </div></div>
    </Page>;
}
