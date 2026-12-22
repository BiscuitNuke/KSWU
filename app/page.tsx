import Link from "next/link";
import { Navigation } from "./components/nav";
import Footer from "./components/footer";
import SystemMap from "./components/system-map";
import { LabStatus } from "./components/live";
import { AttackMap } from "./components/attack-map";
import { Rack, NodeN2, Desktop, Icon, Fig } from "./components/drawings";
import { MaskText, InView } from "./components/reveal";
import { experience, offClock, profile, projects, skills, work } from "../lib/profile";

const build = {
    sha: (process.env.GITHUB_SHA || "local").slice(0, 7),
    date: new Date().toISOString().slice(0, 10),
};

const terminal = [
    { cmd: "whoami", out: "kieran wittstruck · K2KSW" },
    { cmd: "cat roles", out: "infrastructure · security engineering · IR" },
    { cmd: "ls ~/builds", out: "honeypot-soc/  raskal/  hamlab/  raskal-ai/  hambot/  flightwall/" },
    { cmd: "systemctl is-active soc", out: "active · T-Pot → Wazuh 5 → attackfeed → you" },
    { cmd: "git log -1 --oneline", out: build.sha + " · built " + build.date },
];

const infra = [
    { slug: "hamlab", name: "HamLab", role: "The house's production rack", points: ["vSphere HA on Dell EPYC hosts", "512 GB RAM · 100 TB raw storage", "AD, two-tier PKI, 802.1X", "Juniper EX4400 core"] },
    { slug: "raskal", name: "Raskal", role: "My own little enterprise", points: ["One MS-01 under my monitor", "Passwordless SSO with a YubiKey", "Caddy gateway in a DMZ zone", "Nightly patches, backups, config commits"] },
    { slug: "honeypot", name: "Honeypot SOC", role: "Real attackers, real alerts", points: ["T-Pot in an isolated zone", "Wazuh 5 SIEM with MITRE-tagged findings", "Correlation against my real servers", "One malware sample a night into CAPE"] },
    { slug: "raskalai", name: "Raskal AI", role: "Local first, frontier on approval", points: ["M5 Max Mac, RTX 5090 desktop, CPU box", "Router that escalates by difficulty", "Agents in gVisor sandboxes", "Reverse-engineering lane, local only"] },
];

export default function Home() {
    return <>
        <Navigation />
        <main id="main">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
                "@context": "https://schema.org", "@type": "Person", name: "Kieran Wittstruck", url: "https://ksw.dev",
                jobTitle: "Network Engineering Technician", affiliation: { "@type": "CollegeOrUniversity", name: "Rochester Institute of Technology" },
                address: { "@type": "PostalAddress", addressLocality: "Rochester", addressRegion: "NY", addressCountry: "US" },
                knowsAbout: ["Network engineering", "Cybersecurity", "Identity and access", "SIEM", "Homelab"],
                sameAs: ["https://github.com/BiscuitNuke", "https://www.linkedin.com/in/kieranwittstruck/"],
            }) }} />
            <section className="hero wrap" aria-labelledby="hero-title">
                <p className="label hero-label" data-profile="K. WITTSTRUCK|ROLE:Network tech, RIT NetComm|STUDY:Computing Security BS/MS|CALL:K2KSW|THREAT:Friendly · low">Kieran Wittstruck — Rochester, NY</p>
                <MaskText as="h1" id="hero-title" className="hero-title" lines={["I build networks.", "Then I figure out", "how they break."]} />
                <div className="glow-line" aria-hidden="true" />
                <div className="hero-grid">
                    <p className="hero-lead">
                        I'm a cybersecurity BS/MS student at RIT and a network tech on RIT's NetComm team.
                        At home I run a vSphere cluster, my own passwordless SSO, a honeypot with a Wazuh SIEM behind it,
                        a local-first AI stack, and a Discord bot that patches my servers. This site runs on that stuff too,
                        as does the <Link className="text-link" href="/attacks/">live attack map</Link>.
                    </p>
                    <div className="term" aria-label="Terminal readout">
                        <div className="term-bar"><span /><span /><span /><em>kieran@ksw.dev: ~</em></div>
                        <div className="term-body">
                            {terminal.map((line, i) => <div className="term-line" key={line.cmd} style={{ ["--i" as string]: i }}>
                                <p><b>$</b> {line.cmd}</p>
                                <p className="term-out">{line.out}</p>
                            </div>)}
                            <p className="term-line" style={{ ["--i" as string]: terminal.length }}><b>$</b> <i className="cursor" /></p>
                        </div>
                    </div>
                    <div className="hero-side">
                        <p className="label">Looking for</p>
                        <p>Infrastructure, security engineering, or incident response. Full-time after I finish my MS in December 2027.</p>
                        <div className="hero-links">
                            <Link className="button" href="/#work">See the work</Link>
                            <Link className="text-link" href="/resume/">Resume</Link>
                        </div>
                    </div>
                </div>
            </section>

            <section className="infra-section wrap" aria-labelledby="infra-title">
                <div className="section-head">
                    <p className="label">The infrastructure</p>
                    <MaskText id="infra-title" lines={["What it all runs on."]} />
                    <p className="section-note">Everything here is real, in my house, and running right now. Each one links to the full build, and <Link className="text-link" href="/matrix/">the ATT&amp;CK matrix</Link> shows what each piece stops.</p>
                </div>
                <ol className="infra-grid">
                    {infra.map(x => <li key={x.slug}>
                        <Link className="infra-card" href={"/projects/" + x.slug + "/"}>
                            <span className="label">{x.role}</span>
                            <b>{x.name}</b>
                            <ul>{x.points.map(p => <li key={p}>{p}</li>)}</ul>
                            <em>Read the build →</em>
                        </Link>
                    </li>)}
                </ol>
            </section>

            <section className="work-section wrap" id="work" aria-labelledby="work-title">
                <div className="section-head">
                    <p className="label">01 / Work</p>
                    <MaskText id="work-title" lines={["Stuff I've built."]} />
                    <p className="section-note">Some for school, most because I wanted it to exist.</p>
                </div>
                <ol className="work-list">
                    {work.slice(0, 6).map((project, i) => <li key={project.slug}>
                        <Link className="work-row" href={"/projects/" + project.slug + "/"} data-profile={project.name.toUpperCase() + "|TYPE:" + project.kind + "|STATUS:" + project.status + "|SINCE:" + project.dates + "|THREAT:low"}>
                            <span className="work-num">{String(i + 1).padStart(2, "0")}</span>
                            <span className="work-name">{project.name}</span>
                            <span className="work-summary">{project.summary}</span>
                            <span className="work-meta"><span>{project.kind}</span><span className="status">{project.status}</span></span>
                        </Link>
                    </li>)}
                </ol>
                <p className="work-more"><Link className="text-link" href="/projects/">All {projects.length} projects, including the hardware and the truck →</Link></p>
            </section>

            <section className="exp-section wrap" id="experience" aria-labelledby="exp-title">
                <div className="section-head">
                    <p className="label">02 / Experience</p>
                    <MaskText id="exp-title" lines={["Where I work."]} />
                </div>
                {experience.map(job => <InView className="exp-row" key={job.company}>
                    <div>
                        <p className="label">{job.dates}</p>
                        <h3>{job.company}</h3>
                        <p className="muted">{job.team}</p>
                    </div>
                    <div>
                        <h4>{job.role}</h4>
                        {job.note && <p className="muted">{job.note}</p>}
                        <ul>{job.points.map(point => <li key={point}>{point}</li>)}</ul>
                    </div>
                </InView>)}
                <div className="skills">
                    {skills.map(skill => <div key={skill.name}><p className="label">{skill.name}</p><p>{skill.tools}</p></div>)}
                    <div><p className="label">School & certs</p><p>RIT Cybersecurity BS (May 2027) / MS (Dec 2027). Security+ CE. FCC General, {profile.callsign}. 3rd at IRSeC 2024. Education Chair, Pi Kappa Phi.</p></div>
                </div>
            </section>

            <section className="lab-section" id="lab" aria-labelledby="lab-title">
                <div className="wrap section-head">
                    <p className="label">03 / The lab</p>
                    <MaskText id="lab-title" lines={["What's running", "right now."]} />
                    <p className="section-note">All of this is real and in my house. This page is one of the boxes.</p>
                </div>
                <div className="wrap"><Fig n="01" title="Everything I run, one page" meta="live layout · no IPs"><SystemMap /></Fig><LabStatus /><Fig n="02" title="Who's knocking, live" meta="honeypot · country level · 5 min delay"><AttackMap compact /></Fig></div>
            </section>

            <section className="metal-section wrap" id="metal" aria-labelledby="metal-title">
                <div className="section-head">
                    <p className="label">04 / The metal</p>
                    <MaskText id="metal-title" lines={["Three boxes", "I actually run."]} />
                    <p className="section-note">The real hardware behind the map. Built, racked, and wired by me. Drawn simple on purpose.</p>
                </div>
                <div className="metal-grid">
                    <div className="metal-rack">
                        <Fig n="03" title="N1 · HamLab rack" meta="basement · 48U" className="fig-rack" profile="N1|ROLE:HamLab core|SIZE:48U|HOSTS:4× PowerEdge, HL15|STATUS:Online"><Rack /></Fig>
                        <p className="metal-copy">Every Ethernet run in the house lands here. Four PowerEdge hosts run vSphere HA. The HL15 is TrueNAS, their shared storage over iSCSI. The UDM up top is the edge for everything. <Link className="text-link" href="/projects/hamlab/">HamLab</Link></p>
                    </div>
                    <div className="metal-side">
                        <Fig n="04" title="N2 · Raskal" meta="under my monitor" profile="N2|ROLE:Raskal host|HW:Minisforum MS-01|HYPERVISOR:ESXi|STATUS:Online"><NodeN2 /></Fig>
                        <p className="metal-copy">One MS-01 runs every Raskal VM: the gateway, Authentik, GitLab, the game server, and the Docker host this site is on. 10G fiber back to the rack, and a GL.iNet Comet KVM on top for when ESXi won't answer. <Link className="text-link" href="/projects/raskal/">Raskal</Link></p>
                        <Fig n="05" title="The desk PC" meta="2 systems · 2 loops" profile="DESK|SYSTEMS:2 in one case|COOLING:2 hardline loops|CARD:8 of clubs|STATUS:Online"><Desktop /></Fig>
                        <p className="metal-copy">Two PCs in one case on red hardline, two flow meters, two pump/res combos. Yes, that's an eight of clubs in there.</p>
                    </div>
                </div>
            </section>





            <section className="off-section wrap" aria-labelledby="off-title">
                <div className="section-head">
                    <p className="label">05 / Off the clock</p>
                    <MaskText id="off-title" lines={["The rest of me."]} />
                </div>
                <dl className="off-list">
                    {offClock.map(item => <div key={item.label}>
                        <Icon name={item.label} />
                        <dt className="label">{item.label}</dt>
                        <dd>{item.text}</dd>
                        {item.href && <dd><Link className="text-link" href={item.href}>{item.link}</Link></dd>}
                    </div>)}
                </dl>
                <p className="section-note">The less serious stuff goes on <a className="text-link" href={profile.chipnuke}>Chipnuke</a>.</p>
            </section>

            <section className="contact-section wrap" aria-labelledby="contact-title">
                <p className="label">06 / Contact</p>
                <MaskText id="contact-title" lines={["Got a system", "I should work on?"]} />
                <a className="contact-email" href={"mailto:" + profile.email}>{profile.email}</a>
                <div className="contact-links">
                    <a href={profile.linkedin}>LinkedIn</a>
                    <a href={profile.github}>GitHub</a>
                    <Link href="/resume/">Resume</Link>
                </div>
            </section>
        </main>
        <Footer />
    </>;
}
