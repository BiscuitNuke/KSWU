/** The last thing on a project page: a full-width link to the next one. */
export function Next({ href, name }: { href: string; name: string }) { return <a className="k next" href={href}><span>Next</span><strong>{name}</strong></a>; }
