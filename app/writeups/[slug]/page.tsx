import Link from "next/link";
import { notFound } from "next/navigation";
import { Navigation } from "../../components/nav";
import Footer from "../../components/footer";
import { getWriteup, getWriteups, niceDate } from "../../../lib/content";
import { ReadingAids } from "../../components/pages";

export const dynamicParams = false;

export function generateStaticParams() {
    return getWriteups().map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
    const post = getWriteup((await params).slug);
    return {
        title: post?.title || "Not found", description: post?.summary,
        alternates: { canonical: `/writeups/${post?.slug}/` },
        openGraph: { title: post?.title, description: post?.summary, type: "article", publishedTime: post?.date, authors: ["Kieran Wittstruck"], url: `/writeups/${post?.slug}/` },
        twitter: { card: "summary_large_image", title: post?.title, description: post?.summary },
    };
}

export default async function WriteupPage({ params }: { params: Promise<{ slug: string }> }) {
    const post = getWriteup((await params).slug);
    if (!post) notFound();
    return <>
        <Navigation />
        <main id="main" className="wrap case">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
                "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.summary,
                datePublished: post.date, keywords: post.tags.join(", "), url: `https://ksw.dev/writeups/${post.slug}/`,
                image: `https://ksw.dev/writeups/${post.slug}/opengraph-image.png`,
                author: { "@type": "Person", name: "Kieran Wittstruck", url: "https://ksw.dev" },
            }).replace(/</g, "\\u003c") }} />
            <Link className="text-link back" href="/writeups/">All writeups</Link>
            <p className="label">{niceDate(post.date)} · {post.minutes} min read · {post.tags.join(" · ")}</p>
            <h1 className="post-h1">{post.title}</h1>
            <p className="case-summary">{post.summary}</p>
            <div className="glow-line" aria-hidden="true" />
            <div className="post-grid">
                <article className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
                <ReadingAids />
            </div>
        </main>
        <Footer />
    </>;
}
