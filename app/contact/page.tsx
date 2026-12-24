import { Fig } from "../ui/fig";
import { Page } from "../ui/frame";
import { Ld } from "../ui/ld";
import { A } from "../ui/link";
import { meta } from "../ui/meta";
import { Opening } from "../ui/opening";
import { Pic } from "../ui/pic";
import key from "../../lib/key.json";
import { profile } from "../../lib/profile";
import { trail } from "../../lib/seo";

export const metadata = meta({ title: "Contact", description: `How to reach ${profile.name}: email, LinkedIn, GitHub, and ham radio as ${profile.callsign}.`, path: "/contact/" });

const call = `CQ CQ DE ${profile.callsign} K`;
const ways: [name: string, handle: string, href: string][] = [
    ["LinkedIn", profile.name, profile.linkedin],
    ["GitHub", "@BiscuitNuke", profile.github],
    ["Radio", profile.callsign, "https://www.qrz.com/db/" + profile.callsign],
];
const print = "E31A 2EAC 2821 6EF1 71E6 3534 C64E D3AA 54AD 6937";

/** The key, its cable and the box that the cable goes into. scripts/key.mjs draws the three pictures, and contact-ui.js moves the lever. */
const Rig = () => <div id="rig">
    <div className="bench">
        <Pic name="contact/key-still" alt="A straight key for Morse code: a steel lever with a black knob, on a black base, with a cable to a small radio." first /><Pic name="contact/key-shade" first /><Pic name="contact/key-lever" first />
        <canvas id="run" aria-hidden="true" />
        <button id="key" type="button" aria-label="The Morse key. A short press is a dot, and a long press is a dash." hidden />
    </div>
    <div className="radio"><svg className="socket" viewBox="0 0 60 24" aria-hidden="true"><path className="far" d="M0 4H15V20L12 24H4L0 20Z" /><path className="near" d="M15 4H45V20L41 24H19L15 20Z" /><path className="side" d="M45 4H60V20L56 24H48L45 20Z" /><path className="near" d="M10 0H50V4H10Z" /></svg>
        <p id="heard">{call}</p><p id="code">Morse, 17 wpm</p><svg id="lamp" viewBox="0 0 24 24" aria-hidden="true"><circle className="ring" cx="12" cy="12" r="12" /><circle cx="12" cy="12" r="8" /><circle className="lit" cx="12" cy="12" r="8" /></svg></div>
    <div className="acts" id="ctl" hidden><button className="btn" id="send" type="button">Send it</button><button className="btn two" id="mute" type="button">Mute it</button>
        <div className="how"><p id="keysay" role="status" /><p className="tip" id="how" hidden>Or press the key yourself. Short is a dot, long is a dash. <span className="mouse">Space works too.</span></p></div></div>
</div>;

export default function Contact() {
    return <Page path="/contact/" script="contact-ui" css="contact" sections={[["Say hi", "#top"], ["Other ways in", "#ways"], ["PGP", "#pgp"]]} data={{ call, ...key }}>
        <Ld data={trail(["Contact", "/contact/"])} />
        <Opening className="hi" box={<Rig />}>
            <h1>Say hi.</h1>
            <p>I'm looking for an entry-level SOC analyst or security role. Part-time now, full-time in summer 2027 and after December 2027. Also happy to just talk about any of the projects here.</p>
            <p><strong>Email's the fastest way to reach me.</strong></p>
            <div className="cmd mail"><a href={"mailto:" + profile.email}>{profile.email}</a><button className="cp" type="button" data-copy={profile.email} aria-label="Copy my email address" hidden>Copy</button></div>
        </Opening>
        <section className="k" id="ways" aria-labelledby="w-h"><div className="copy sec">
            <h2 id="w-h">Other ways in.</h2>
            <ul className="ways">{ways.map(([name, handle, href]) => <li key={name}><A href={href}><b>{name}</b> <span>{handle}</span></A></li>)}</ul>
            <Fig n={1} title="PGP fingerprint" id="pgp">
                <p className="print">{print.split(" ").map((four, i) => <span key={i}>{i ? " " : ""}{four}</span>)}</p>
                <div className="acts"><button className="cp" type="button" data-copy={print} aria-label="Copy the fingerprint" hidden>Copy</button><a href="/pgp.asc">pgp.asc</a></div>
            </Fig>
            <p className="last">RIT Cybersecurity BS May 2027, MS December 2027. Based in {profile.location}. <a href="/resume/">Resume</a></p>
        </div></section>
    </Page>;
}
