import { ogCard } from "../../lib/og";
import { getProject } from "../../lib/profile";

/** The share picture of a project. Each project has a small opengraph-image.tsx beside its page that asks for it. */
export function shareCard(slug: string) { const p = getProject(slug)!; return ogCard("Project · " + p.kind, p.name + ".", p.summary); }
