import { getWriteup, getWriteups } from "../../../../lib/content";
import { ogCard, ogSize } from "../../../../lib/og";

export const dynamic = "force-static";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "ksw.dev writeup";

export function generateStaticParams() {
    return getWriteups().map(p => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
    const p = getWriteup((await params).slug);
    return ogCard("Writeup · " + (p?.tags.slice(0, 2).join(" · ") || ""), p?.title || "ksw.dev", p?.summary);
}
