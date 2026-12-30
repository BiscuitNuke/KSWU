import type { ReactNode } from "react";
import { preload } from "react-dom";
import { K, SCRIPTS } from "../../lib/assets";
import { Footer } from "./footer";
import { Menu } from "./menu";

type Props = {
    path: string;                       // "/projects/hamlab/". Marks the page in the Menu
    sections: [string, string][];       // the parts of the page, for "This page" in the Menu
    css?: string;                       // a stylesheet in src/k, next to site.css
    script?: string;                    // <name>-ui.js in src/k: what the page does without the 3D
    scene?: string;                     // a scene file in src/k. ui.js loads it only if the device can draw it
    skip?: [string, string];            // the skip link: words, then where it goes
    data?: object;                      // what the scripts need to know
    footer?: ReactNode;
    children: ReactNode;
};

// This file is not called page.tsx, as Next would make an address out of it.
/** The frame of every page. The title and the description are not here: they come from meta() in meta.ts. */
export function Page({ path, sections, css, script = "ui", scene, skip = ["Skip to the page", "#main"], data = {}, footer = <Footer />, children }: Props) {
    for (const s of [script, scene]) if (s && !SCRIPTS.includes(s)) throw new Error(`${path} asks for src/k/${s}.js, and scripts/assets.mjs didn't build that`);
    preload(`${K}fonts/display.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });   // the headline is the first thing to read
    return <>
        <link rel="stylesheet" href={`${K}site.css`} precedence="k" />
        {css && <link rel="stylesheet" href={`${K}${css}.css`} precedence="k" />}
        <a className="skip" href={skip[1]}>{skip[0]}</a>
        {scene && <canvas id="world" data-scene={scene} aria-hidden="true" />}
        <main id="main">{children}</main>
        {footer}
        <div id="cliout" role="status" hidden />
        <form id="cli" aria-label="Command line" autoComplete="off"><label htmlFor="cmd">guest:~$</label><input id="cmd" placeholder="type help" autoCapitalize="none" spellCheck={false} enterKeyHint="go" /><button id="menu" type="button" popoverTarget="site">Menu</button></form>
        <Menu path={path} sections={sections} />
        {/* The one place that writes raw text into a page. Data can't close its own script tag. */}
        <script type="application/json" id="data" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }} />
        <script type="module" src={`${K}${script}.js`} />
    </>;
}
