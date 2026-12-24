import { done } from "../../../../lib/done";
import { getProject, projects } from "../../../../lib/profile";
import { ogCard, ogSize } from "../../../../lib/og";

export const dynamic = "force-static";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "ksw.dev project";

export function generateStaticParams() {
    return projects.filter(p => !done.includes(`/projects/${p.slug}/`)).map(p => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
    const p = getProject((await params).slug);
    return ogCard("Project · " + (p?.kind || ""), (p?.name || "ksw.dev") + ".", p?.summary);
}
