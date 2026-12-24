import type { ReactNode } from "react";
import { A } from "./ui/link";
import { Foot } from "./ui/footer";
import { Page } from "./ui/frame";
import { Header } from "./ui/header";
import { Ld } from "./ui/ld";
import { about, meta } from "./ui/meta";
import { Pic } from "./ui/pic";
import { Row } from "./ui/row";
import checks from "../content/checks.json";
import { built, commit } from "../lib/build";
import { day, savedClock, savedDay, savedStory } from "../lib/day";
import { builds, desk, flows, labels, rack, school, sections, zones } from "../lib/home";
import { experience, getProject, offClock, profile, projects } from "../lib/profile";
import { home } from "../lib/seo";
import { WORLD } from "../lib/world-dots";
import { bars, hour, n, peak, word } from "../src/k/day.js";

export const metadata = meta({ description: about, path: "/" });

const date = (t: string | number) => new Date(t).toLocaleDateString("en-US", { timeZone: typeof t === "string" ? "UTC" : "America/New_York", month: "short", day: "numeric", year: "numeric" });
const to = (dates: string) => dates.replace(" — ", " to "), big = (s: string) => s.replace(/^./, c => c.toUpperCase());

/* What the checks came to, in words. The counts come from the results, so the text stays right when a check turns green. */
const good = checks.filter(c => c.state === "pass").length, bad = checks.length - good;
const verdict = !bad ? `All ${word(good)} of these pass.` : !good ? "None of these pass yet, and they stay up until they do." : `${big(word(good))} of these pass${good === 1 ? "es" : ""}. ${bad === 1 ? "One doesn't yet, and it stays up until it does." : `${big(word(bad))} don't yet, and they stay up until they do.`}`;

/* The last time that somebody read these numbers by hand. The feed takes over as soon as it answers. */
const saved = { attacks: `attacks in 24 hours, saved ${date(day.end * 1000)}`, heard: `aircraft heard, saved ${date(day.end * 1000)}` };
const more = projects.filter(p => !builds.some(b => b.slug === p.slug));

/* The drawings beside the four names, on a grid of 64. The first line of each is the orange one. */
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const drawings: Record<string, [string, string]> = {
    Photos: ["M8 22H20L24 15H40L44 22H56V50H8Z", `M8 28H15V50${ring(34, 36, 11)}${ring(34, 36, 5.5)}M27 15V12H37V15M48 27h4`],
    // My Baja from the side: a scoop, four doors, a roof rail, and the open bed with its sloped panel and sport bar.
    Subarus: ["M7 44H2V37L5 35L18 32.5L26 24H40L49 33H62V44H55", `M20 44H42${ring(13.5, 44, 6)}${ring(48.5, 44, 6)}M10 33.5L12 31H17M27 20.5H40M22 33H40V24M31 24V44M40 24H51L56 33`],
    Radio: ["M22 24H40V58H22Z", "M27 24V5M26 29H36V37H26ZM26 42h2M31 42h2M36 42h.5M26 47h2M31 47h2M36 47h.5M26 52h2M31 52h2M36 52h.5M45 14q6 6 0 12M50 9q11 11 0 22"],
    FPV: ["M17 17L47 47M47 17L17 47", `${ring(14, 14, 10)}${ring(50, 14, 10)}${ring(14, 50, 10)}${ring(50, 50, 10)}M25 25H39V39H25ZM29 25V20H35V25`],
};

/** Keeps a word with a dash in one piece, so that "ADS-B" never ends a line as "ADS-". */
const whole = (text: string) => text.split(/(\b(?:ADS-B|I-90|5-inch|Wi-Fi 7)\b)/).map((t, i) => i % 2 ? <span className="nb" key={i}>{t}</span> : t);

const Step = ({ title, id, children }: { title: string; id?: string; children: ReactNode }) => <div data-step=""><div className="stack"><h3 id={id}>{title}</h3>{children}</div></div>;
/** The name of a piece of the rack. With the 3D it is a button that pulls the piece out, and without it these are just words. */
const Pull = ({ slot, children }: { slot: number; children: ReactNode }) => <span data-pull={slot}>{children}</span>;
const Tag = ({ name, children }: { name: string; children: ReactNode }) => <span data-tag={name} aria-hidden="true">{children}</span>;

const data = {
    land: WORLD, units: rack.map(u => [u.slot, u.height, u.kind, u.name, u.note, u.state]), flows: flows.map(f => [f.source, f.target, +f.open, f.why]),
    names: zones, sha: commit, saved: { ...savedDay, date: day.snapshot }, verdict,
};

export default function Home() {
    return <Page path="/" script="home-ui" scene="home" css="home" sections={sections} skip={["Skip to the rack", "#n1"]} data={data} footer={<Contact />}>
        <Ld data={home(about)} />
        <div className="walk" id="walk">
            <header className="o" id="top"><div className="slab" aria-hidden="true" /><div className="copy">
                <Header home />
                <div className="words"><h1>I build networks.</h1>
                    <p className="then">Then I figure out how they <span className="brk">break.</span></p>
                    <p>{profile.name}, {profile.area}. I'm a cybersecurity BS/MS student at RIT and a network tech on the NetComm team. This site runs on a server in my house.</p>
                    <p><strong>Looking for:</strong> an entry-level SOC or security role. Part-time now, <span className="nb">full-time</span> in summer 2027 and after my MS in December 2027.</p>
                    <div className="acts"><a className="btn" href="/resume/">Resume</a><a className="btn two" href="#n1">Take my rack apart</a></div></div>
            </div></header>
            <div className="box"><Pic name="home/still-top" alt="My homelab: a 48U rack with switches, patch panels, servers and storage." phone={700} first /></div>
            <section className="k" id="n1"><div className="copy" id="lab">
                <div className="intro" data-step=""><div className="stack"><h2><span className="nb">Here's mine,</span> <span className="nb">taken apart.</span></h2>
                    <p>N1 is my homelab, a 48U rack in my basement, and the house runs on it. Every Ethernet run lands here. Built, racked, and wired by me. <Hint>Click or tap a piece to pull it out, then drag to turn it.</Hint></p>
                    <div className="acts" id="pulls" data-late="" hidden><button className="btn two" type="button">Pull one out</button><button className="btn two" type="button" hidden>Next</button></div><p id="pulled" role="status" /></div></div>
                <div className="steps">
                    <Step title="Everything comes in here"><p>The <Pull slot={4}>UDM Pro Max</Pull> is the edge. Every zone has its own rules, and the honeypot gets one with no route home.</p></Step>
                    <Step title="One switch in the middle"><p>A <Pull slot={10}>Juniper EX4400</Pull> is the core. It also runs 10G fiber up to Raskal, the little box this site lives on.</p></Step>
                    <Step title="Four hosts" id="hosts-h"><p><Pull slot={17}>Dell EPYC hosts</Pull> with 512 GB of RAM, plus AD, a two-tier PKI and 802.1X. The middle two are the HamCluster, with vSphere HA. The first one runs vCenter, and it stands alone like the fourth. <span id="hosts-say" /></p><a className="go" href="/projects/hamlab/">Read the HamLab build</a></Step>
                    <Step title="Two paths to every disk"><p>The <Pull slot={24}>HL15</Pull> is TrueNAS, 100 TB raw, shared over iSCSI on two separate paths. I swapped a power supply once and 3 backplane segments went dark.</p></Step>
                    <Step title="And it stays up"><p>Two <Pull slot={43}>UPS units</Pull> sit at the bottom. When memory, swap or a machine goes, Alertmanager tells me on Discord. <Hint>Somebody walked on the top one.</Hint></p></Step>
                </div></div>{labels.map(([slot, name]) => <Tag key={slot} name={`u${slot}`}>{name}</Tag>)}</section>
        </div>
        <div id="scan" aria-hidden="true"><b /><p /><span /></div>

        {/* A saved day, with its date. home-ui.js puts the live one here. */}
        <section className="o" id="attack" aria-labelledby="a-h"><div className="copy">
            <div className="words"><h2 id="a-h">{savedStory.title}</h2><p><span id="a-text">{savedStory.text}</span> <span id="a-key">Black is remote desktop, file shares and databases. White is everything else.</span></p><p id="a-age">{`A saved day, up to ${day.snapshot}.`}</p><a className="go" href="/attacks/">See who's knocking</a></div>
            <div className="box"><svg className="bars" viewBox="0 0 239 100" preserveAspectRatio="none" aria-hidden="true">{bars(day.hourly).map(([flood, rest], i) => <g key={i}><rect className="m" x={i * 10} width="9" height="100" /><rect className="a" x={i * 10} y={100 - flood} width="9" height={flood} /><rect className="b" x={i * 10} y={100 - flood - rest} width="9" height={rest} /></g>)}</svg></div>
            <div className="dial"><label htmlFor="hour">Drag through the 24 hours</label><input id="hour" type="range" min="0" max="23" defaultValue={peak(day.hourly)} /><output id="hourout" htmlFor="hour">{hour(day.hourly[peak(day.hourly)], savedClock[peak(day.hourly)])}</output></div>
        </div><Tag name="hour">{null}</Tag></section>

        <section className="k" id="zones" aria-labelledby="z-h"><div className="copy sec split">
            <div className="stack"><h2 id="z-h">OK, you're in. Now what?</h2><div className="lede">Pick something to own and see how far you get. <Hint>The boards work as buttons too.</Hint></div><p>These are my real rules. I tested the honeypot's from the box itself. <a href="/matrix/">The ATT&amp;CK matrix</a> shows what each piece stops.</p>
                <div id="own" className="pick" role="group" aria-label="Pick a zone to own" hidden>{(["honeypot", "internet", "servers"] as const).map((z, i) => <button key={z} type="button" data-z={z} aria-pressed={!i}>{big(zones[z].replace("the ", ""))}</button>)}</div>
                <div id="flows" aria-live="polite">{(["honeypot", "internet", "servers"] as const).map((z, i) => <ul key={z} data-z={z} className={i ? "mute" : undefined}>{flows.filter(f => f.source === z).map(f => <li key={f.why} className={f.open ? undefined : "no"}><i>{big(zones[f.source].replace("the ", ""))}: </i><b>{`${f.open ? "Gets to" : "Stopped at"} ${zones[f.target]}`}</b> {f.why}</li>)}</ul>)}</div></div>
            <div className="box"><Pic name="home/still-zones" phone={900} /></div>
        </div>{Object.entries(zones).map(([k, name]) => <Tag key={k} name={`z-${k}`}>{name}{k === "internet" ? <small>you, probably</small> : k === "site" ? <small>you are here</small> : null}</Tag>)}</section>

        <section className="o" id="n2" aria-labelledby="n-h"><div className="copy sec split">
            <div className="stack"><h2 id="n-h">This page came out of this box.</h2><p>N2 sits under my monitor. One MS-01 runs every Raskal VM: the gateway, Authentik, GitLab, the game server, and the Docker host this site is on. One passwordless login, a YubiKey, sits in front of the private stuff. <Hint>There are seven things hidden under it. One of them purrs.</Hint></p><a className="go" href="/writeups/one-login/">{builds.find(b => b.slug === "raskal")!.proof}</a>
                <div className="acts" id="matctl" data-late="" hidden><button className="btn" id="matbtn" type="button" aria-pressed="false">Look under it</button></div><p id="matsay" role="status" /></div>
            <div className="box"><Pic name="home/still-n2" alt="N2, the small server that this site runs on." phone={900} /><div id="eggs" hidden /></div></div></section>

        <section className="k" id="work" aria-labelledby="w-h"><div className="copy sec"><h2 id="w-h">Stuff I've built.</h2><p className="why">Some for school, most because I wanted it to exist. <Hint mouse>Point at one and see. The cat does tricks.</Hint></p>
            <div className="rows">{builds.map(b => { const p = getProject(b.slug)!; return <Row key={b.slug} href={`/projects/${b.slug}/`} name={p.name} object={b.slug} num={b.live ? <span data-feed={b.live}>{b.num}</span> : b.num} label={b.live ? saved[b.live] : b.label}
                scan={[p.name, p.status, `TYPE   ${p.kind}`, `SINCE  ${to(p.dates)}`, "THREAT low"].join("|")}>{p.hook}</Row>; })}</div>
            <p className="more">Also: {more.map((p, i) => <span key={p.slug}>{i ? i === more.length - 1 ? " and " : ", " : ""}<a href={`/projects/${p.slug}/`}>{p.name}</a></span>)}. <a href="/projects/">{`All ${projects.length} projects`}</a>, including the hardware and the truck.</p></div></section>

        <section className="o" id="proof" aria-labelledby="p-h"><div className="copy sec split">
            <div className="stack"><h2 id="p-h">Don't take my word for it.</h2><p>{verdict} Run them from <A href={`${profile.github}/KSWU`}>the repo</A>.</p>
                <div className="checks">{checks.map(c => <div key={c.id} className={`chk ${c.state}`}><b>{c.state === "pass" ? "Pass" : "Fail"}</b>
                    <div><strong>{c.claim}</strong><p>{c.result}</p></div><time dateTime={c.checked}>{`Checked ${date(c.checked)}`}</time>
                    <details><summary>Check it</summary><div className="cmd"><code tabIndex={0}>{c.command}</code><button className="cp" type="button">Copy</button></div></details></div>)}</div></div>
            <div className="box"><img src="/knot.svg" alt="" width="800" height="800" loading="lazy" /></div></div>
            <p className="knot copy">The knot is tied from this build's commit, <span>{commit}</span>{`, from ${date(built * 1000)}. Change the code and it ties itself differently. `}<Hint>Drag it.</Hint></p></section>

        <section className="k" id="jobs" aria-labelledby="j-h"><div className="copy sec"><h2 id="j-h">Where I work.</h2><div className="jb">
            {experience.map(j => <div key={j.company}><h3>{j.company}</h3><p>{j.role}<time>{to(j.dates)}{j.role.startsWith(j.team) ? "" : ` · ${j.team}`}{j.note && ` · ${to(j.note).replace(j.team + " ", "").replace(" · ", " ")}`}</time></p><p>{whole(j.points.join(" "))}</p></div>)}
            <div><h3>School and certs</h3><p>{school}</p></div></div></div><div className="box floor"><Pic name="home/still-dots" phone={900} /></div><p className="dots copy">All cables lead to HamLab. <Hint>Point at one or tap it to see where its cable goes.</Hint></p><Tag name="n-lab">HAMLAB</Tag></section>

        <section className="k" id="me" aria-labelledby="m-h"><div className="copy sec split">
            <div className="stack"><h2 id="m-h">The rest of me.</h2><p>This is my desk. Two PCs in one case on red hardline, two flow meters, two pump/res combos. Yes, that's an eight of clubs in there. <Hint>Click or tap it, or any other part, to take it out. Then drag to turn it.</Hint></p>
                <div className="acts"><button className="btn" id="power" type="button" hidden>Shut it down</button><button className="btn two" id="apart" type="button" aria-pressed="false" hidden>Take it apart</button></div><p id="mesay" role="status" /></div>
            <div className="box"><Pic name="home/still-desk" alt="My desk PC: two computers in one case, with red water cooling tubes." phone={900} /></div></div>
            {Object.entries(desk).map(([k, [name, note]]) => <Tag key={k} name={`d-${k}`}>{name}<small>{note}</small></Tag>)}
            <dl className="copy off">{offClock.map(o => <div key={o.label}><dt>{o.label}{o.href ? <a href={o.href} tabIndex={-1} aria-hidden="true">{sketch(o.label)}</a> : sketch(o.label)}</dt><dd>{whole(o.text)}{o.href && <> <a href={o.href}>{o.link}</a>. <Hint>Its engine is on the mat under N2.</Hint></>}</dd></div>)}</dl></section>
    </Page>;
}

/** What can be done by hand. Only the 3D can do it, so the 3D shows these lines. */
function Hint({ children, mouse }: { children: string; mouse?: boolean }) { return <span className={mouse ? "tip mouse" : "tip"} hidden>{children}</span>; }
const sketch = (label: string) => <svg viewBox="0 0 64 64" aria-hidden="true">{drawings[label].map(d => <path key={d} d={d} />)}</svg>;

/** The end of Home is his card, and the footer sits below it. */
function Contact() {
    return <footer className="o" id="contact" data-side="back"><div className="copy">
        <h2 className="swap"><span className="b">Got a system I should build?</span><span className="f" aria-hidden="true">Or break, I do that second.</span></h2>
        <div id="cardctl" className="acts" data-late="" hidden><button className="btn" id="flip" type="button">Flip it</button><button className="btn two" id="near" type="button" aria-pressed="false">Look closer</button></div>
        <div className="box"><Pic name="gear/card" alt="My circuit board business card: K2KSW in gold on black, with a QR code to ksw.dev." /><button id="spin" type="button" aria-label="Flip my business card. One side has my callsign, K2KSW, and a QR code. The other has my name and a drawing of my network." /></div>
        <p className="say swap"><span className="b">Or break, I do that second.</span><span className="f" aria-hidden="true">Got a system I should build?</span></p>
        <Foot /></div></footer>;
}
