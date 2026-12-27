import type { ReactNode } from "react";
import { A } from "./link";
import { Pic } from "./pic";

type Props = {
    href: string; name: string; children: ReactNode;      // children: one sentence
    object?: string;                                      // src/k/img/objects/<object>.webp, and the shape with that name in objects.js
    num?: ReactNode; label?: string; status?: string;     // at the end of the row: a number with a label, or a status
    scan?: string;                                        // what the scan card says on hover: TITLE|KEY:value|KEY:value
};

/** An object, a name, one sentence, and a number or a status. All of it is one link. */
export function Row({ href, name, children, object, num, label, status, scan }: Props) {
    return <A className="row" href={href} data-scan={scan}>
        <span className="ob" data-ob={object}>{object && <Pic name={`objects/${object}`} />}</span>
        <h3>{name}</h3><p>{children}</p>
        <div>{num != null && <b>{num}</b>} {label && <i>{label}</i>}{status && <b className="word">{status}</b>}</div>
    </A>;
}
