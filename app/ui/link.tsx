import type { ComponentPropsWithoutRef } from "react";

// A plain link. Each click loads a full page, so each page's script starts clean. A link to another site opens beside this one.
export function A({ href, ...rest }: ComponentPropsWithoutRef<"a"> & { href: string }) {
    return href.startsWith("http") ? <a href={href} target="_blank" rel="noopener" {...rest} /> : <a href={href} {...rest} />;
}
