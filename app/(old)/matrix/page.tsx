import Link from "next/link";
import { Ld } from "../../ui/ld";
import { meta } from "../../ui/meta";
import { trail } from "../../../lib/seo";
import { Navigation } from "../components/nav";
import Footer from "../components/footer";
import { MaskText } from "../components/reveal";
import { Matrix } from "../components/matrix";
import data from "../../../lib/attack-data.json";
import { techniques } from "../../../lib/attack";

export const metadata = meta({ title: "ATT&CK matrix of my homelab", description: "My homelab mapped to MITRE ATT&CK: what bots try on my honeypot, what catches it, and what stops it on my real servers.", path: "/matrix/", picture: null });

export default function MatrixPage() {
    return <>
        <Ld data={trail(["ATT&CK matrix", "/matrix/"])} /><Navigation />
        <main id="main" className="wrap case">
            <p className="label">/matrix · MITRE ATT&amp;CK v{data.version}</p>
            <MaskText as="h1" lines={["What they try.", "What stops it."]} className="case-title mx-title" />
            <div className="glow-line" aria-hidden="true" />
            <p className="case-lede">This is my whole setup on one ATT&amp;CK matrix. The counts are real attacks on <Link className="text-link" href="/attacks/">my honeypot</Link> from the last 24 hours. &quot;Caught&quot; means something raises an alert, and &quot;stopped&quot; means there&apos;s a control in front of my real servers. Tap any technique for the details.</p>
            <Matrix />
            <section className="atk-section">
                <p className="label">How to read it</p>
                <h2 className="atk-h2">What this does and doesn&apos;t say.</h2>
                <div className="prose"><ul>
                    <li><b>It&apos;s not full coverage.</b> ATT&amp;CK {data.version} has {data.total} enterprise techniques, and I only list the {techniques.length} I can point at something real for (sub-techniques and one industrial technique included).</li>
                    <li><b>Seen means tried.</b> The shell on the honeypot is fake, so nothing a bot types there touches a real system. A label comes from what it typed or which trap it hit.</li>
                    <li><b>The counts are safe to share.</b> Only the technique, a number and the hour of the last one leave my network. No addresses, commands or passwords.</li>
                    <li><b>The pairs are MITRE&apos;s, not mine.</b> Every control is matched to a mitigation that MITRE lists for that technique. A script checks all of it against MITRE&apos;s data every day, so when they renumber something, I find out.</li>
                </ul></div>
                <p className="muted small-note">© {new Date().getFullYear()} The MITRE Corporation. This work is reproduced and distributed with the permission of The MITRE Corporation. MITRE ATT&amp;CK and ATT&amp;CK are registered trademarks of The MITRE Corporation.</p>
            </section>
        </main>
        <Footer />
    </>;
}
