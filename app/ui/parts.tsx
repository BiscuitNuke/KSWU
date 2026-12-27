/** How it fits together: a line of steps, each with a name and what it does. A list on a phone. */
export function Parts({ parts }: { parts: { name: string; what: string }[] }) {
    return <ol className="parts">{parts.map(p => <li key={p.name}><b>{p.name}</b><p>{p.what}</p></li>)}</ol>;
}
