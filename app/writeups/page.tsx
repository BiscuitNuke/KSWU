import { Page } from "../ui/frame";
import { Ld } from "../ui/ld";
import { feed, meta } from "../ui/meta";
import { Opening } from "../ui/opening";
import { getWriteups, niceDate } from "../../lib/content";
import { commits, trail } from "../../lib/seo";
import { About } from "./about";
import { bind } from "./post";

export const metadata = meta({ title: "Write-ups", description: "Build logs from my homelab, my honeypot and this site, and the stuff that broke along the way.", path: "/writeups/" });

// The list is the Git log of the folder. Each hash is the commit that brought the file, read while the site is built.
// A copy of the site without its history has no hashes. The rest of the row is in the file itself, so it is the same.
export default function Writeups() {
    const posts = getWriteups().map(p => ({ ...p, git: commits(`content/writeups/${p.slug}.md`) }));
    return <Page path="/writeups/" css="writing" script="writing-ui" sections={[["Notes from the lab", "#top"], ["The log", "#log"]]}>
        <Ld data={trail(["Write-ups", "/writeups/"])} />
        <Opening className="notes"><h1>Notes from the lab.</h1>
            <p>Build logs and the stuff that broke along the way.</p>
            <div className="acts"><a className="btn two" href={feed["application/rss+xml"][0].url}>RSS</a></div></Opening>
        <section className="k" id="log" aria-label="The log"><div className="copy">
            <p className="ask"><code><b>$</b> git log content/writeups</code> <span className="tip" hidden>The prompt down there knows that one too.</span></p>
            <ol className="log">{posts.map(p => <li key={p.slug} data-tags={p.tags.join(",")}><a className="entry" href={`/writeups/${p.slug}/`}>
                <span className="when">{p.git && <b>{p.git.first}</b>}<time dateTime={p.date}>{niceDate(p.date)}</time></span>
                <div><h2>{bind(p.title)}</h2><p>{p.summary}</p>
                    <span className="about"><About items={[...p.tags, `${p.minutes} min read`, p.git?.edited && `edited ${niceDate(p.git.edited)}`]} /></span></div>
            </a></li>)}</ol>
            <p className="over" aria-hidden="true"><span>(END)</span></p>
        </div></section>
    </Page>;
}
