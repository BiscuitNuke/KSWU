import Link from "next/link";
import data from "../../../lib/attack-data.json";
import { controls, techniques } from "../../../lib/attack";

const NAME = data.techniques as Record<string, { name: string }>;

/** Small strip for a project page: the techniques this project catches or stops. */
export function DefendsAgainst({ slug }: { slug: string }) {
    const mine = new Set(controls.filter(c => c.project === slug).map(c => c.id));
    const list = techniques.filter(t => t.stops?.some(([c]) => mine.has(c)));
    if (!list.length) return null;
    return <section className="mx-tags" aria-labelledby="defends-title">
        <p className="label" id="defends-title">What it stops · MITRE ATT&amp;CK</p>
        <ul>{list.map(t => <li key={t.id}><Link href={"/matrix/#" + t.id}><span>{t.id}</span>{NAME[t.id].name}</Link></li>)}</ul>
        <p className="muted small-note">Every tag opens on <Link className="text-link" href="/matrix/">my ATT&amp;CK matrix</Link>, with the control that does it.</p>
    </section>;
}
