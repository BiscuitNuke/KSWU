import type { ReactNode } from "react";
import { Fig } from "../../ui/fig";
import { Hint } from "../../ui/hint";
import { Pic } from "../../ui/pic";

/** What each part of the sign is, for the 3D. A name, then what you can't see. */
const tags: [string, string, string][] = [
    ["face", "Face", "black, so the dots show"], ["leds", "LEDs", "two panels, side by side"], ["frame", "Mount", "3D-printed, version 2"], ["frame2", "Mount", "3D-printed, version 2"],
    ["pi", "Raspberry Pi 4", "does all of it"], ["hat", "Panel adapter", "one soldered jumper"], ["radio", "SDR and filter", "1090 MHz"], ["power", "Power", "Pi and panels share it"],
];

/** The opening. The buttons need a script, so they show when there is one. Turning it round needs the 3D too. */
export function Sign() {
    return <><Pic name="hub/still-flight-wall" alt="A long, low LED sign in a dark frame. Its dots spell an example flight: a callsign, a route, a type, a height and a speed. A white antenna stands behind it, and a cable goes down to a power supply." phone={900} first />
        <div className="signbar" id="signbar" hidden><p id="signsay" aria-live="polite">Example flights</p>
            <div><button className="btn" id="wake" type="button" hidden>Wake it up</button><button className="btn" id="apart" type="button" aria-pressed="false">Take it apart</button><button className="btn two" id="round" type="button" aria-pressed="false" hidden>Turn it round</button></div></div>
        {tags.map(([id, name, note]) => <span key={id} data-tag={`s-${id}`} aria-hidden="true">{name}<small>{note}</small></span>)}</>;
}

/** Each stop has a drawing in lines, 48 by 48. `say` is the line under the board while it shows this stop. */
const stops: { name: string; text: string; say: string; draw: ReactNode }[] = [
    { name: "The antenna", say: "One message, the way it comes out of the air. Example.", text: "Planes say where they are on 1090 MHz. Mine sits in the window and listens.",
        draw: <><path className="f" d="M22 8h4v24h-4z" /><path d="M24 32v9M16 41h16M15 12c-3 5-3 11 0 16M33 12c3 5 3 11 0 16M9 8c-5 7-5 17 0 24M39 8c5 7 5 17 0 24" /></> },
    { name: "Filter and SDR", say: "The same message as bits. The bright ones spell the callsign.", text: "The filter drops most of what isn't 1090. The USB stick turns the rest into ones and zeros.",
        draw: <><path d="M17 17h21v14H17zM38 20h6v8h-6zM17 24h-4" /><path className="f" d="M4 19h9v10H4z" /><path d="M22 24h11" /></> },
    { name: "readsb", say: "A few messages later: who, how high, how fast, how far.", text: "Runs on the Pi and decodes ADS-B. The bits become a callsign, a height, a speed and a position.",
        draw: <><path d="M6 11h36v26H6z" /><path className="f" d="M17 18h11v11H17z" /><path d="M10 15h24M35 21h7M35 29h7M12 33h4" /></> },
    { name: "The board", say: "All of them want the wall. One gets it.", text: "My Python. Airliners first, rare types highlighted. Lookups are cached on disk, so a slow API never stalls the panel.",
        draw: <><path d="M8 9h32v9H8zM8 30h32v9H8z" /><path className="f" d="M5 20h38v8H5z" /></> },
    { name: "The wall", say: "And that's what I look at.", text: "256×64 LED pixels, at about 176 Hz. When the sky's quiet, it draws attacks on my honeypot.",
        draw: <><path d="M3 15h42v18H3zM24 15v18" /><path className="f" d="M7 19h3v10H7z" /><path d="M14 21h6M14 27h4M28 21h13M28 27h8" /></> },
];
const live: [id: string, name: string][] = [["in_range", "In range now"], ["heard_today", "Heard today"], ["farthest_nm", "Farthest today"], ["on_board", "On the board"]];

export function Path() {
    return <><Fig n={1} title="Live from my receiver"><dl className="heard" id="heard">{live.map(([id, name]) => <div key={id}><dt>{name}</dt><dd data-feed={id}>–</dd></div>)}</dl>
        <p id="heard-say" data-feed="when">The live numbers need a script. The rest of this page doesn&apos;t.</p></Fig>
        <Fig n={2} title="One plane, five stops" note="example message"><div className="path" id="stops" data-at="0">
            <div className="dots" hidden><canvas id="dots" aria-hidden="true" /><p id="dots-say" aria-live="polite" /></div>
            <ol><li className="lead-in" aria-hidden="true"><i /></li>{stops.map((s, i) => <li key={s.name}><h3><button type="button" data-stop={i} data-say={s.say} aria-pressed={i === 0}><svg viewBox="0 0 48 48" aria-hidden="true">{s.draw}</svg><span>{s.name}</span></button></h3><p>{s.text}</p></li>)}</ol>
            <p className="tips"><Hint>Scroll and it moves along. Or pick a stop.</Hint></p>
        </div></Fig></>;
}
