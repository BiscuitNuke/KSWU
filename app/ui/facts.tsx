/** Three numbers with a label each. They don't count up from zero, as a number that isn't true yet is still a number. */
export function Facts({ facts }: { facts: { value: string; label: string }[] }) {
    return <dl className="num">{facts.map(f => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>;
}
