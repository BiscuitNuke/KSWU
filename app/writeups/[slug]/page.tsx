import { notFound } from "next/navigation";
import { Page } from "../../ui/frame";
import { Ld } from "../../ui/ld";
import { meta } from "../../ui/meta";
import { Next } from "../../ui/next";
import { Opening } from "../../ui/opening";
import { Row } from "../../ui/row";
import { getWriteup, getWriteups, niceDate } from "../../../lib/content";
import { getProject, profile } from "../../../lib/profile";
import { author, pages, SITE, trail } from "../../../lib/seo";
import { About } from "../about";
import { bind, parts, projectOf } from "../post";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return getWriteups().map(p => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props) {
    const post = getWriteup((await params).slug)!, m = meta({ title: post.title, description: post.summary, path: `/writeups/${post.slug}/`, picture: null });
    return { ...m, openGraph: { ...m.openGraph, type: "article", publishedTime: post.date, authors: [profile.name] } };
}

/** The words of a post. They come from a file in content/, are made into HTML while the site is built, and no visitor can add to them. */
const Words = ({ html }: { html: string }) => <div className="words" dangerouslySetInnerHTML={{ __html: html }} />;

export default async function Writeup({ params }: Props) {
    const all = getWriteups(), slug = (await params).slug, post = all.find(p => p.slug === slug);
    if (!post) notFound();
    const path = `/writeups/${slug}/`, next = all[(all.indexOf(post) + 1) % all.length], project = getProject(projectOf(slug))!, { lead, parts: said } = parts(post.html);
    return <Page path={path} css="writing" script="writing-ui" sections={[["The start", "#top"], ...said.map((s): [string, string] => [s.title, `#${s.id}`]), ["The project behind it", "#project"]]}>
        <i className="read" aria-hidden="true" />
        <Ld data={trail(["Write-ups", "/writeups/"], [post.title, path])} />
        <Ld data={{
            "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.summary,
            datePublished: post.date, dateModified: pages.find(p => p.path === path)?.changed || post.date, keywords: post.tags.join(", "), url: SITE + path,
            image: `${SITE}${path}opengraph-image`, author,
        }} />
        <Opening className="post"><a className="go" href="/writeups/">All write-ups</a><h1>{bind(post.title)}</h1><p>{post.summary}</p>
            <p className="about"><time dateTime={post.date}>{niceDate(post.date)}</time> · <About items={[`${post.minutes} min read`, ...post.tags]} /></p></Opening>
        <div className="k piece"><div className="copy">
            {said.length > 1 && <details className="toc"><summary>On this page</summary><nav aria-label="On this page"><i className="mark" aria-hidden="true" /><ol>{said.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ol></nav></details>}
            <article>
                {lead && <section className="first"><Words html={lead} /></section>}
                {said.map(s => <section key={s.id} id={s.id} className={s.broke ? "o fell" : undefined} aria-labelledby={`${s.id}-h`}><h2 id={`${s.id}-h`} dangerouslySetInnerHTML={{ __html: s.heading }} /><Words html={s.html} /></section>)}
            </article>
        </div></div>
        <section className="k" id="project" aria-labelledby="project-h"><div className="copy"><h2 id="project-h">The project behind it.</h2><div className="rows">
            <Row href={`/projects/${project.slug}/`} name={project.name} object={project.slug} status={project.status} label={project.dates.replace(" — ", " to ")}>{project.hook}</Row></div></div></section>
        <Next href={`/writeups/${next.slug}/`} name={bind(next.title)} label="Next write-up" />
    </Page>;
}
