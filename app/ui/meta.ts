import type { Metadata } from "next";
import { profile } from "../../lib/profile";

// Next doesn't mix these with the ones in app/layout.tsx. A page that sets one loses all of the others, so each page gets the full set.
export const card = { url: "/og.png", alt: "ksw.dev: I build networks. Then I figure out how they break." };
/** What the site is about, for a search result and a shared link of Home. */
export const about = `I'm ${profile.name}, a cybersecurity BS/MS student at RIT and a network tech in ${profile.area}. I run a homelab and a live honeypot, and write up what breaks.`;
/** Home's name in a search result and in the tab. */
export const homeTitle = `${profile.name}, RIT cybersecurity student | ksw.dev`;
export const feed = { "application/rss+xml": [{ url: "/writeups/feed.xml", title: "ksw.dev writeups" }] };

/** The title, the description, the address and the share picture of a page: `export const metadata = meta({ ... })`. Home has no title of its own.
 *  `picture: null` is for a page with its own opengraph-image.tsx, as Next puts that one in. */
export function meta({ title, description, path, picture = card }: { title?: string; description: string; path: string; picture?: { url: string; alt: string } | null }): Metadata {
    const name = title || profile.name;
    return {
        ...(title && { title }), description, alternates: { canonical: path, types: feed },
        openGraph: { title: name, description, url: path, siteName: "ksw.dev", type: "website", ...(picture && { images: [{ ...picture, width: 1200, height: 630 }] }) },
        twitter: { card: "summary_large_image", title: name, description, ...(picture && { images: [picture.url] }) },
    };
}
