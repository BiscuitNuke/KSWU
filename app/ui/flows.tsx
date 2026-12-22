/** The firewall rules in words: who gets to what, who gets stopped, and why. The word says it, not only the color. */
export function Flows({ flows }: { flows: { from: string; to: string; what: string; ok: boolean }[] }) {
    return <ul className="flows">{flows.map(f => <li key={f.from + f.to + f.what} className={f.ok ? undefined : "no"}><span>{f.from}</span><b>{`${f.ok ? "Gets to" : "Stopped at"} ${f.to}`}</b><p>{f.what}</p></li>)}</ul>;
}
