import Link from "next/link";
import { Ld } from "../../ui/ld";
import { meta } from "../../ui/meta";
import { trail } from "../../../lib/seo";
import { Navigation } from "../components/nav";
import Footer from "../components/footer";
import { MaskText } from "../components/reveal";
import { AttackMap, PasswordWall } from "../components/attack-map";

export const metadata = meta({ title: "Live attack map from my honeypot", description: "Real attacks on my home honeypot, live. Country level, a few minutes behind.", path: "/attacks/", picture: null });

export default function AttacksPage() {
    return <>
        <Ld data={trail(["Attacks", "/attacks/"])} /><Navigation />
        <main id="main" className="wrap case">
            <p className="label">/attacks · live from the lab</p>
            <MaskText as="h1" lines={["Who's knocking."]} className="case-title" />
            <div className="glow-line" aria-hidden="true" />
            <p className="case-lede">My honeypot sits on the open internet and pretends to be about 20 different things: SSH servers, web apps, Windows shares, industrial controllers, printers. Nothing real is behind it. Every arc below is a real connection attempt from the last 24 hours, drawn from the attacker&apos;s country to Rochester.</p>
            <AttackMap />
            <section className="atk-section">
                <p className="label">Passwords tried this week</p>
                <h2 className="atk-h2">The password wall.</h2>
                <p className="muted">The most common passwords bots tried on my fake SSH and Telnet servers in the last 7 days. Bigger means more tries. A password only shows up here if at least five different sources tried it, so these are wordlist entries, not anyone&apos;s real password.</p>
                <PasswordWall />
            </section>
            <Link className="atk-link mx-promo" href="/matrix/"><span>What they try after they get in, what catches it, and what stops it on my real servers.</span><b>Open the ATT&amp;CK matrix →</b></Link>
            <section className="atk-section">
                <p className="label">How this works</p>
                <h2 className="atk-h2">The pipeline.</h2>
                <div className="prose"><ol>
                    <li><b>Honeypot.</b> <a className="text-link" href="https://github.com/telekom-security/tpotce">T-Pot</a> runs on its own VM in an isolated VLAN. It can&apos;t reach anything else in my network, and it can only make new outbound connections on ports 80 and 443, capped at 20 Mbps.</li>
                    <li><b>SIEM.</b> A Wazuh 5 agent ships every honeypot log to my Wazuh server, which decodes them and raises findings (MITRE-mapped) for things like commands typed into the fake shell or malware downloads.</li>
                    <li><b>Feed.</b> A small service reads Wazuh with a read-only account, looks up each source&apos;s country, and alerts me on Discord. It writes a public copy every minute.</li>
                    <li><b>This page.</b> The public copy is country level only and at least 5 minutes old. No IP addresses, usernames, commands, URLs or file hashes leave my network.</li>
                </ol>
                <p>The same feed drives an LED wall in my room. How it all fits together: <Link className="text-link" href="/writeups/honeypot-soc/">the full write-up</Link>.</p></div>
            </section>
        </main>
        <Footer />
    </>;
}
