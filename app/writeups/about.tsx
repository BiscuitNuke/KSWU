import { Fragment } from "react";

/** Date, minutes and tags with a dot between them. A line breaks after a dot, and never inside one of them. */
export function About({ items }: { items: (string | false | undefined)[] }) {
    return items.filter(Boolean).map((x, i, all) => <Fragment key={i}><span className="nb">{x}{i < all.length - 1 && " ·"}</span>{" "}</Fragment>);
}
