import type { ReactNode } from "react";
import { Header } from "./header";

/** The first section of every page but Home: the header, the words on the left, a box on the right, and the slanted black edge below.
 *  What comes after it is black, so that the edge runs into it. Home has a version of its own, as its edge moves with the scroll. */
export function Opening({ children, box, className = "" }: { children: ReactNode; box?: ReactNode; className?: string }) {
    return <header className={`o open ${className}`.trim()} id="top"><div className="slab" aria-hidden="true" /><div className="copy"><Header />
        <div className="lead"><div className="stack">{children}</div>{box && <div className="box">{box}</div>}</div>
    </div></header>;
}
