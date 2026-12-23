import Link from "next/link";
import { Ld } from "../../ui/ld";
import { meta } from "../../ui/meta";
import { trail } from "../../../lib/seo";
import { Navigation } from "../components/nav";
import Footer from "../components/footer";
import { MaskText } from "../components/reveal";
import { getWriteups, niceDate } from "../../../lib/content";
import { GitLog } from "../components/pages";

export const metadata = meta({ title: "Write-ups", description: "Build logs from my homelab, my honeypot and this site, and the stuff that broke along the way.", path: "/writeups/" });

export default function WriteupsPage() {
    const posts = getWriteups();
    return <>
        <Ld data={trail(["Write-ups", "/writeups/"])} /><Navigation />
        <main id="main" className="wrap case">
            <p className="label">Writeups · <a className="text-link" href="/writeups/feed.xml">RSS</a></p>
            <MaskText as="h1" lines={["Notes from", "the lab."]} className="case-title" />
            <div className="glow-line" aria-hidden="true" />
            <GitLog posts={posts.map(p => ({ slug: p.slug, title: p.title, date: p.date }))} />
            <ol className="post-list">
                {posts.map(p => <li key={p.slug}>
                    <Link className="post-row" href={"/writeups/" + p.slug + "/"}>
                        <span className="post-date">{niceDate(p.date)}</span>
                        <span className="post-title">{p.title}</span>
                        <span className="post-summary">{p.summary}</span>
                        <span className="post-tags">{p.tags.join(" · ")} · {p.minutes} min read</span>
                    </Link>
                </li>)}
            </ol>
        </main>
        <Footer />
    </>;
}
