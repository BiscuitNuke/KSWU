import type { ReactNode } from "react";
import { Page } from "../ui/frame";
import { Ld } from "../ui/ld";
import { A } from "../ui/link";
import { meta } from "../ui/meta";
import { Opening } from "../ui/opening";
import { experience, profile, projects, skills, work } from "../../lib/profile";
import { author, SITE, trail } from "../../lib/seo";

export const metadata = meta({ title: `Resume of ${profile.name}`, description: `${profile.name}, cybersecurity BS/MS student at RIT and network tech. Looking for infrastructure, security engineering or incident response work.`, path: "/resume/" });

const to = (dates: string) => dates.replace(" — ", " to "), short = (url: string) => url.replace(/^https:\/\/(www\.)?|\/$/g, "");
/** The security projects show what I did. The others are one line each, as each project has a page of its own. */
const main = projects.filter(p => p.groups.includes("security")), rest = work.filter(p => !main.includes(p));
/** A plain list on purpose. The last three are still to come, and their words say so. */
const path: [when: string, what: string, more: string][] = [
    ["Apr 2023", "iVue", "Sysadmin and photographer. Windows Server, AD."],
    ["Aug 2023", "Vital Air Services", "Rebuilt the company site, run their IT."],
    ["May 2024", "Security+", "CompTIA Security+ CE."],
    ["2024", "HamLab", "The rack in the basement starts."],
    ["2024", "IRSeC, 3rd place", "Red vs. blue at RITSEC."],
    ["Jan 2026", "RIT NetComm", "Student employee, then intern for the summer."],
    ["2026", "Raskal", "One login for everything I run."],
    ["May 2027", "B.S.", "Cybersecurity, RIT. Expected."],
    ["Summer 2027", "Co-op", "Lined up."],
    ["Dec 2027", "M.S.", "Expected. Then full time: infrastructure, security engineering, IR."],
];
const sections: [string, string][] = [["School and certs", "#school"], ["Work experience", "#work"], ["Stuff I've built", "#built"], ["Technical skills", "#skills"], ["Leadership & activities", "#lead"], ["The path so far", "#path"]];

const Part = ({ id, children }: { id: string; children: ReactNode }) => <section id={id} aria-labelledby={`${id}-h`}><h2 id={`${id}-h`}>{sections.find(s => s[1] === `#${id}`)![0]}</h2>{children}</section>;
/** One job or one project: the name and its dates, then what I did. */
const Entry = ({ name, dates, about, points }: { name: ReactNode; dates: string; about: ReactNode; points: string[] }) => <article><div className="who"><h3>{name}</h3><p className="when">{to(dates)}</p>{about}</div><ul>{points.map(p => <li key={p}>{p}</li>)}</ul></article>;

export default function Resume() {
    return <Page path="/resume/" script="resume-ui" css="resume" sections={sections} skip={["Skip to the resume", "#school"]}>
        <Ld data={trail(["Resume", "/resume/"])} />
        <Ld data={{ "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE}/resume/#page`, url: `${SITE}/resume/`, name: `Resume of ${profile.name}`, isPartOf: { "@id": `${SITE}/#site` }, about: author }} />
        <Opening className="cv"><h1>{profile.name}</h1>
            <div className="top">
                <div><p>{`${profile.location}. I'm a cybersecurity BS/MS student at RIT and a network tech on the NetComm team.`}</p>
                    <p><strong>Looking for:</strong> infrastructure, security engineering or incident response. <span className="nb">Full-time</span> after I finish my MS in December 2027.</p></div>
                <div><ul className="reach"><li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>{[profile.linkedin, profile.github].map(u => <li key={u}><A href={u}>{short(u)}</A></li>)}<li className="paper-only">{short(SITE)}</li></ul>
                    <button className="btn" id="print" type="button" hidden>Print or save as PDF</button></div>
            </div></Opening>

        <div className="k under"><div className="sheet">
            <div className="a">
                <Part id="school"><h3>Rochester Institute of Technology</h3><p>B.S./M.S. in Cybersecurity</p><p>B.S. May 2027, M.S. December 2027, expected.</p><p>Coursework: cyber defense techniques, network security administration, reverse engineering, security policy.</p>
                    <h3>CompTIA Security+ CE</h3><p>May 2024, active through May 2027.</p>
                    <h3>FCC Amateur Radio License</h3><p>{`General Class, ${profile.callsign}.`}</p></Part>
            </div>
            <div className="b">
                <Part id="work">{experience.map(j => <Entry key={j.company} name={j.company} dates={j.dates} points={j.points} about={<><p><strong>{j.role}</strong></p><p>{j.note ? to(j.note) : j.team}</p></>} />)}</Part>
                <Part id="built">{main.map(p => <Entry key={p.slug} name={<a href={`/projects/${p.slug}/`}>{p.name}</a>} dates={p.dates} points={p.did.slice(0, 3)} about={<p className="stack-of">{p.stack.replaceAll(" / ", ", ")}</p>} />)}
                    <ul className="also">{rest.map(p => <li key={p.slug}><a href={`/projects/${p.slug}/`}>{p.name}</a><span>{`${p.kind}, ${to(p.dates)}`}</span><span className="stack-of">{p.stack.replaceAll(" / ", ", ")}</span></li>)}</ul></Part>
            </div>
            <div className="c">
                <Part id="skills"><dl>{[...skills, { name: "Additional", tools: "Sentinel (personal lab), MITRE ATT&CK (risk registers), NIST CSF, CIS Controls, DNS/DNSSEC, DHCP, WAF, Azure, AWS" }].map(s => <div key={s.name}><dt>{s.name}</dt><dd>{s.tools}</dd></div>)}</dl></Part>
                <Part id="lead"><p><strong>Associate Member Education Chair, Pi Kappa Phi.</strong> Run education and onboarding for new members.</p><p><strong>3rd Place, IRSeC 2024 (RITSEC).</strong> Red vs. blue competition defending services against a student red team.</p><p>RITSEC, Film Photography Club. Amateur radio, ADS-B tracking, engine rebuilds, photography.</p></Part>
                <Part id="path"><ol>{path.map(([when, what, more]) => <li key={what}><span>{when}</span><p><strong>{what}</strong> <span>{more}</span></p></li>)}</ol></Part>
            </div>
        </div></div>
    </Page>;
}
