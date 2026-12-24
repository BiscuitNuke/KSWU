/** "Running", "In the shop". The kind and the dates follow in plain text. */
export function Status({ status, kind, dates }: { status: string; kind?: string; dates?: string }) {
    return <p className="status"><b>{status}</b>{kind && <span>{kind}</span>}{dates && <span>{dates.replace(" — ", " to ")}</span>}</p>;
}
