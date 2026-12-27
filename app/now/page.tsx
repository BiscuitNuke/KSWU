import { Footer } from "../ui/footer";
import { Ld } from "../ui/ld";
import { meta } from "../ui/meta";
import { Opening } from "../ui/opening";
import { Page } from "../ui/frame";
import { built } from "../../lib/build";
import { niceDate } from "../../lib/content";
import { parts, plan, ports, updated } from "../../lib/plan";
import { trail } from "../../lib/seo";
import { start, today, word } from "../../src/k/plan.js";

export const metadata = meta({ title: "Now", description: "What I'm working on right now, in the lab, at school and in the garage.", path: "/now/" });

const stop = (month: number) => plan.find(s => month >= s.from && month <= s.to), from = plan.length ? Math.max(0, ports.indexOf(start(plan, today(new Date(built * 1000))))) : 0;
const sections: [string, string][] = [["The time", "#top"], ...(plan.length ? [["The plan", "#plan"] as [string, string]] : []), ...parts.map(p => [p.name, `#${p.id}`] as [string, string])];

export default function Now() {
    return <Page path="/now/" script="now-ui" css="now" sections={sections} data={{ updated, plan, first: ports[0] }} footer={<Footer clock={false} />}>
        <Ld data={trail(["Now", "/now/"])} />
        <Opening className="now"><div className="when"><h1>Right now.</h1><p>Updated <time dateTime={updated}>{niceDate(updated)}</time>.</p><div id="old" hidden>This is getting old. <a href="/contact/">Poke me.</a></div></div>
            <div className="hands"><div id="hands" hidden><p id="time" /><p id="doing" /></div></div></Opening>

        {plan.length > 0 && <section className="k" id="plan" aria-labelledby="plan-h"><div className="copy sec">
            <div className="stack"><h2 id="plan-h">Here's the plan.</h2><p>One port for each month. <span className="tip" hidden>Drag the plug, or tap a port.</span></p></div>
            <div className="rig"><Rig /></div>
            <p id="port" role="status" />
            <ul className="stops">{plan.map(s => <li key={s.name}><b>{s.name}</b><span>{s.when}</span><i data-count="" /></li>)}</ul>
        </div></section>}

        <section className="o" id="news" aria-label="What I'm on"><div className="copy sec">
            <p className="lede">This is a <a href="https://nownownow.com/about" target="_blank" rel="noopener">now page</a>. If you haven't talked to me in a while, this is what I'd tell you.</p>
            {parts.map(p => <article key={p.id} id={p.id}><h2>{p.name}</h2><div dangerouslySetInnerHTML={{ __html: p.html }} /></article>)}
        </div></section>
    </Page>;
}

/** A reel of cable, a tray on the wall, and a patch panel with a port for each month. The cable goes from the reel to the next date. now-ui.js lets you move it. */
function Rig() {
    return <div className="board" data-at={from}>
        <i className="tray" />{[1, 2, 3].map(i => <svg className="arm" viewBox="0 0 20 40" aria-hidden="true" key={i}><path d="M0 0H20V40H0Z" /><circle cx="10" cy="27" r="4" /></svg>)}
        <div className="panel" aria-hidden="true">{[1, 2].map(i => <svg className="ear" viewBox="0 0 24 60" key={i}><rect x="3" y="5" width="18" height="10" rx="5" /><rect x="3" y="45" width="18" height="10" rx="5" /></svg>)}
            <ol>{ports.map(m => <li key={m} className={stop(m) ? "stop" : undefined}><svg viewBox="0 0 96 84"><path className="frame" d="M0 0H96V84H0Z" /><path className="hole" d="M10 77V30H28V20H36V11H60V20H68V30H86V77Z" /><path className="pins" d="M26 77V62M32.3 77V62M38.6 77V62M44.9 77V62M51.1 77V62M57.4 77V62M63.7 77V62M70 77V62" /></svg><b>{word(m)[0]}<i>{word(m).slice(1, 3)}</i></b></li>)}</ol></div>
        <div className="pull" aria-hidden="true"><div className="lead-in"><i className="cable" /><i className="fall" /></div></div>
        <svg className="reel" viewBox="-100 -100 200 200" aria-hidden="true"><g className="turn"><circle className="wound" r="74" /><path className="lay" d="M-69 0A69 69 0 1 0 69 0A69 69 0 1 0 -69 0M-60 0A60 60 0 1 0 60 0A60 60 0 1 0 -60 0M-51 0A51 51 0 1 0 51 0A51 51 0 1 0 -51 0M-42 0A42 42 0 1 0 42 0A42 42 0 1 0 -42 0" /></g></svg>
        <svg className="reel over" viewBox="-100 -100 200 200" aria-hidden="true"><g className="turn"><path className="flange" fillRule="evenodd" d={flange} /><circle className="rim" r="94" /><circle className="hub" r="25" />{[0, 120, 240].map(a => <circle className="bolt" key={a} cy="-84" r="4" transform={`rotate(${a + 60})`} />)}</g><path className="nut" d="M-12 0L-6 -10.4H6L12 0L6 10.4H-6Z" /></svg>
        <div id="plug"><svg viewBox="0 0 96 84" aria-hidden="true"><path className="sleeve" d="M36 30L38 -14H58L60 30Z" /><path className="rib" d="M38 -5H58M37 4H59M37 13H59" /><path className="body" d="M36 34V19H60V34H76V76H20V34Z" /><path className="rib" d="M41 34V25H55V34M20 47H76" /><path className="gold" d="M26 76V60M32.3 76V60M38.6 76V60M44.9 76V60M51.1 76V60M57.4 76V60M63.7 76V60M70 76V60" /></svg></div>
    </div>;
}
/** The side of the reel: a disc with three windows, so you see the cable on it. */
const p = (r: number, a: number) => `${(r * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(-r * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
const flange = `M-98 0A98 98 0 1 0 98 0A98 98 0 1 0 -98 0Z` + [0, 120, 240].map(a => `M${p(70, a - 42)}A70 70 0 0 1 ${p(70, a + 42)}L${p(36, a + 32)}A36 36 0 0 0 ${p(36, a - 32)}Z`).join("");
