import type { Metadata } from "next";

// Next doesn't mix these with the ones in app/layout.tsx. A page that sets one loses all of the others, so each page gets the full set.
export const card = { url: "/og.png", alt: "ksw.dev: I build networks. Then I figure out how they break." };
/** What the site is about, for a search result and a shared link of Home. */
export const about = "Cybersecurity BS/MS at RIT. I build networks, run a homelab with my own SSO, and work on keeping it all secure. Looking for infrastructure, security engineering, and IR work.";
export const feed = { "application/rss+xml": [{ url: "/writeups/feed.xml", title: "ksw.dev writeups" }] };

/** The title, the description, the address and the share picture of a page: `export const metadata = meta({ ... })`. Home has no title of its own. */
export function meta({ title, description, path, picture = card }: { title?: string; description: string; path: string; picture?: { url: string; alt: string } }): Metadata {
    const name = title || "Kieran Wittstruck", images = [{ ...picture, width: 1200, height: 630 }];
    return {
        ...(title && { title }), description, alternates: { canonical: path, types: feed },
        openGraph: { title: name, description, url: path, siteName: "ksw.dev", type: "website", images },
        twitter: { card: "summary_large_image", title: name, description, images: [picture.url] },
    };
}
