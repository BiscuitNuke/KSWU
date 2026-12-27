/** The last thing on a project page: a full-width link to the next one. */
export function Next({ href, name, label = "Next" }: { href: string; name: string; label?: string }) { return <a className="k next" href={href}><span>{label}</span><strong>{name}</strong></a>; }
