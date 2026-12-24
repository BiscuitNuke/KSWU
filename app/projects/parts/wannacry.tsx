import type { ReactNode } from "react";
import { Fig } from "../../ui/fig";
import { Hint } from "../../ui/hint";
import { Pic } from "../../ui/pic";
import { getProject } from "../../../lib/profile";

// What each tool showed. The words are in lib/profile.ts, and here each tool gets the shape that its own window has. The one line that matters is orange.
const tools = getProject("wannacry")!.tools!, id = (name: string) => name.toLowerCase();
/** The one that is open at first. */
export const START = id(tools[0].name);

const shapes: Record<string, (lines: string[]) => ReactNode> = {
    // A command, and the one line that it finds. The domain is text and never a link.
    strings: ([command, found]) => <><p className="cmdline">{command}</p><p className="found">{found}</p></>,
    // The functions that it asks Windows for, under the library that has them.
    imports: lines => <dl>{lines.map(l => l.split(": ")).map(([dll, names]) => <div key={dll}><dt>{dll}</dt>{names.split(", ").map(n => <dd key={n} className={n === "InternetOpenUrlA" ? "found" : undefined}>{n}</dd>)}</div>)}</dl>,
    // A fork, drawn as IDA draws one.
    ida: ([ask, yes, no, ...x86]) => <><pre tabIndex={0} aria-label="The x86 of the check">{x86.map((l, i) => <span key={l} className={i === x86.length - 1 ? "found" : undefined}>{l}{"\n"}</span>)}</pre><div className="fork"><p className="found">{ask}</p><ul>{[yes, no].map(l => l.split(": ")).map(([way, what]) => <li key={way}><b>{way}</b><span>{what}</span></li>)}</ul></div></>,
    x32dbg: lines => <ol>{lines.map((l, i) => <li key={l} className={i === lines.length - 1 ? "found" : undefined}>{l}</li>)}</ol>,
};

export function Switch() {
    return <Fig n={1} title="How the kill switch shows up" note="analysis VM, no network"><div className="tools-four">
        <div><div className="pick" id="pick" role="group" aria-label="Pick a tool" hidden>{tools.map(t => <button key={t.name} type="button" data-tool={id(t.name)} aria-pressed={id(t.name) === START}>{t.name}</button>)}</div>
            <div id="said" aria-live="polite">{tools.map(t => <div key={t.name} data-tool={id(t.name)} className={id(t.name) === START ? undefined : "mute"}><h3>{t.name}</h3><p className="phase">{t.phase}</p><div className="out">{shapes[id(t.name)](t.lines)}</div>{t.note && <p>{t.note}</p>}</div>)}</div>
            <p><Hint>Each one dials a wheel. Or click the lock.</Hint></p></div>
        <div className="box"><Pic name={`hub/still-wannacry-${START}`} alt="The same padlock. Its first wheel is on the right digit." phone={900} /></div>
    </div></Fig>;
}
