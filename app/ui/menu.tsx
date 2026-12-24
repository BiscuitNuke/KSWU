import { groups } from "../../lib/site";
import { A } from "./link";

const Item = ({ name, href, note, here }: { name: string; href: string; note?: string; here?: string }) =>
    <li><A href={href} aria-current={href === here ? "page" : undefined}><b>{name}</b>{note && <span>{note}</span>}</A></li>;

// A sheet over the page. The browser opens it, so it works without scripts. ui.js folds it on a phone, searches it and closes it.
// .wipe is the window that moves, .list is what you see through it, and .edge is the slab on its top.
export function Menu({ path, sections }: { path: string; sections: [string, string][] }) {
    return <nav id="site" popover="manual" aria-label="Site"><div className="wipe"><div className="list">
        <div className="here"><p id="found" role="status" />
            <details open><summary><b>This page</b><i>{sections.length}</i></summary><ul>{sections.map(([name, href]) => <Item key={href} name={name} href={href} />)}</ul></details>
        </div>
        <div className="there">{groups.map(g => {
            const pages = g.pages.filter(p => !p.planned);
            return <details open key={g.name}><summary><b>{g.name}</b><i>{pages.length}</i></summary><ul>
                {pages.map(p => <Item key={p.href} {...p} here={path} />)}
                {g.all && <li className="whole"><a href={g.all}><b>{`All ${pages.length} ${g.name.toLowerCase()}`}</b></a></li>}
            </ul></details>;
        })}</div>
    </div></div><i className="edge" /></nav>;
}
