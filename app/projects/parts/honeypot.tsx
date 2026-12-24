import type { ReactNode } from "react";
import { Fig } from "../../ui/fig";
import { Pic } from "../../ui/pic";
import { day, savedClock, savedStory } from "../../../lib/day";
import { bars, hour, peak } from "../../../src/k/day.js";

/** The fake machines that are in the pot, and the honeypot behind each one, if the feed counts it by its own name. */
export const machines: { name: string; pot?: string }[] = [
    { name: "Fake industrial controller", pot: "conpot" }, { name: "Fake shell, SSH and Telnet", pot: "cowrie" }, { name: "Fake web app" },
    { name: "Fake remote desktop", pot: "rdphoneypot" }, { name: "Fake file share and databases", pot: "dionaea" }, { name: "Fake printer" },
];

/** The opening. The button is for a finger and for the keys, and it shows when the 3D is there. */
export function Pot() {
    return <><Pic name="hub/still-honeypot" phone={900} alt="A dark honey pot with the Raskal logo on its belly. Honey runs over the rim and down to the floor, and a few red bugs are stuck in it." first />
        <div className="potbar" id="potbar" data-late="" hidden><button className="btn" id="lift" type="button" aria-expanded="false">What&apos;s in it?</button><output id="which" /></div></>;
}

const saved = day.snapshot.split(/, \d+:/)[0], now = peak(day.hourly);

export function Day() {
    return <Fig n={1} title="What it caught"><div className="day">
        <p className="count"><b data-feed="attacks">{day.attacks.toLocaleString("en-US")}</b><span id="count-say" data-feed="when">{`attacks in 24 hours, saved ${saved}`}</span></p>
        <div className="tale"><p id="tale" data-feed="tale">{savedStory.title}</p><p id="tale-more" data-feed="more">{savedStory.text}</p></div>
        <div className="chart" id="chart"><svg className="bars" viewBox="0 0 239 100" preserveAspectRatio="none" aria-hidden="true">{bars(day.hourly).map(([flood, rest], i) => <g key={i} className={i === now ? "on" : undefined}><rect className="m" x={i * 10} width="9" height="100" /><rect className="a" x={i * 10} y={100 - flood} width="9" height={flood} /><rect className="b" x={i * 10} y={100 - flood - rest} width="9" height={rest} /></g>)}</svg></div>
        <div className="hours" id="hours" data-feed="hours" aria-hidden="true">{savedClock.map((c, i) => <i key={i}>{/^(12|6) /.test(c) ? c : ""}</i>)}</div>
        <div className="dial"><label htmlFor="hour">Drag through the 24 hours</label><input id="hour" type="range" min="0" max="23" defaultValue={now} /><output id="hourout" htmlFor="hour" data-feed="hour">{hour(day.hourly[now], savedClock[now])}</output></div>
        <div className="under"><p className="key"><span className="a">Remote desktop, file shares and databases</span><span className="b">Everything else</span></p>
        <p id="age" data-feed="age">{`A saved day, up to ${day.snapshot}.`}</p></div>
    </div></Fig>;
}

/** Each stop has a drawing in lines, 48 by 48. The parts with the class f are filled. */
const steps: { id: string; name: string; text: ReactNode; draw: ReactNode }[] = [
    { id: "trap", name: "The trap", text: "Something finds one of the fake machines. It's in, and it can't go anywhere. Every login, command and download gets written down.", draw: <><path d="M15 13h18M16 13c0 5-7 7-7 15 0 7 4 12 7 12h16c3 0 7-5 7-12 0-8-7-10-7-15" /><path className="f" d="M14 9h20v6h-3v7a2 2 0 0 1-4 0v-5h-5v3a2 2 0 0 1-4 0v-5h-4z" /></> },
    { id: "wazuh", name: "Wazuh", text: "Collects the log, decodes it, and raises a finding with a MITRE tag on it.", draw: <><path d="M9 12h24M9 21h14M9 30h10M9 39h14" /><circle cx="31" cy="28" r="8" /><path d="m37 34 5 6" /></> },
    { id: "attackfeed", name: "attackfeed", text: "My own service. It reads Wazuh and keeps 30 days of history. Every 2 minutes it checks my real servers' logs for the same address. A match is a high alert.", draw: <><path d="M8 24h9M31 24l8-12M31 24h9M31 24l8 12" /><circle className="f" cx="24" cy="24" r="7" /><circle cx="40" cy="10" r="3" /><circle cx="42" cy="24" r="3" /><circle cx="40" cy="38" r="3" /></> },
    { id: "hambot", name: "HamBot", text: "High and critical go to Discord at once. Medium goes out every 15 minutes, so a busy night doesn't bury the channel.", draw: <><path d="M10 40V9l9 7h10l9-7v31z" /><path className="f" d="M17 24h4v5h-4zM27 24h4v5h-4z" /><path d="M21 35h6" /></> },
    { id: "map", name: "You", text: "Country, type and time, 5 minutes late. That's all you get about it.", draw: <><circle cx="24" cy="24" r="16" /><path d="M8 24h32M24 8c-9 9-9 23 0 32M24 8c9 9 9 23 0 32" /><circle className="f" cx="31" cy="18" r="4" /></> },
];
/** What the logs keep about an attack, and what the map gets. Only the last three go out. */
const fields: [id: string, name: string, kept: string][] = [["address", "Address", "logged"], ["user", "User name", "logged, if it tried one"], ["command", "Commands", "logged, if it typed any"], ["link", "Links", "logged, if it used any"], ["hash", "File hash", "logged, if it left a file"], ["country", "Country", "logged"], ["type", "Type", "logged"], ["time", "Time", "logged"]];
const open = new Set(["country", "type", "time"]);

export function Follow() {
    return <Fig n={2} title="One attack, start to alert"><div className="follow">
        <div className="line"><i className="track" aria-hidden="true" /><i className="track done" aria-hidden="true" /><span className="bug" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 9 3 6M6 13H2M7 17l-4 3M17 9l4-3M18 13h4M17 17l4 3M10 5 8 2M14 5l2-3" /><ellipse cx="12" cy="13" rx="6" ry="8" /></svg></span>
            <div className="stops" id="stops-pick" role="group" aria-label="The five stops of an attack">{steps.map((s, i) => <button key={s.id} type="button" data-step={s.id} aria-pressed={!i}><svg viewBox="0 0 48 48" aria-hidden="true">{s.draw}</svg><span>{s.name}</span></button>)}</div></div>
        <div className="told" aria-live="polite">{steps.map((s, i) => <div key={s.id} data-step={s.id} className={i ? "mute" : undefined}><h3>{s.name}</h3><p>{s.text}</p></div>)}</div>
        <div className="acts"><button className="btn" id="next" type="button" hidden>Next</button></div>
        <div className="slip"><p id="slip-h">What the map gets</p><dl>{fields.map(([id, name, kept]) => <div key={id} className={open.has(id) ? "out" : undefined}><dt>{name}</dt><dd data-field={id} data-kept={kept}>{open.has(id) ? "goes out" : "stays here"}</dd></div>)}</dl></div>
    </div></Fig>;
}
