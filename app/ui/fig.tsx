import type { ReactNode } from "react";

/** The frame for a diagram or a widget, from the first ksw.dev: corner ticks, a number, a title, and a short note on the right. */
export function Fig({ n, title, note, children, id }: { n: number; title: string; note?: string; children: ReactNode; id?: string }) {
    return <figure className="fig" id={id}><figcaption><span><b>{`Fig. ${String(n).padStart(2, "0")}`}</b>{title}</span>{note && <i>{note}</i>}</figcaption><div className="in">{children}</div></figure>;
}
