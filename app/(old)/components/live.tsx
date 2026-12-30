"use client";
import { useEffect, useState } from "react";

// Reads /live.json, which a job in the lab rewrites every 2 minutes.
// If the file isn't there, these say so. An empty place would look like a page with nothing missing.
type Service = { name: string; up: boolean; uptime24: number | null; on?: number; of?: number; parked?: number; state?: "up" | "parked" | "down" | "nodata" };
type Live = {
    updated: number;
    lab?: { services: Service[]; up: number; total: number; stale?: boolean } | null;
    attacks?: { attacks_24h: number; countries_24h: number } | null;
    flights?: { in_range: number; heard_today: number; farthest_nm: number | null; board_on: boolean; on_board: { type: string; alt_ft: number | null } | null; stale?: boolean } | null;
};

function useLive() {
    const [live, setLive] = useState<Live | "gone" | null>(null);   // null: not here yet
    useEffect(() => {
        let alive = true;
        const load = () => fetch("/live.json", { cache: "no-store" })
            .then(r => r.ok ? r.json() : null)
            .then(d => { if (!d || typeof d.updated !== "number") throw new Error("no feed"); if (alive) setLive(d); })
            .catch(() => { if (alive) setLive(l => l ?? "gone"); });   // the last numbers stay, with their age
        load();
        const t = setInterval(load, 60000);
        return () => { alive = false; clearInterval(t); };
    }, []);
    return live;
}

function ago(ts: number) {
    const s = Math.max(0, Math.round(Date.now() / 1000 - ts));
    if (s < 90) return "just now";
    if (s < 3600) return Math.round(s / 60) + " min ago";
    if (s < 172800) return Math.round(s / 3600) + " h ago";
    return Math.round(s / 86400) + " days ago";
}

// Older than 15 minutes means the feed itself stopped. Say so instead of pretending.
const old = (l: Live) => Date.now() / 1000 - l.updated > 900;

const BUILT = Number(process.env.NEXT_PUBLIC_BUILT_AT || 0);

// "Off on purpose", "off" and "nobody answered" are three different things, so they get three different words.
const word = (s: Service) => s.state === "parked" ? `${s.on} of ${s.of} on, ${s.parked} parked` : s.state === "down" ? (s.of && s.of > 1 ? `Down, ${s.on} of ${s.of} on` : "Down") : s.state === "nodata" ? "No data" : s.up ? "" : "Down";

const NoFeed = () => <div className="live-strip stale" aria-live="polite"><p className="live-head"><span className="live-dot warn" /><span>No feed right now</span></p></div>;

export function LabStatus() {
    const live = useLive();
    if (!live) return null;
    const lab = live === "gone" ? null : live.lab;
    if (live === "gone" || !lab || !lab.total) return <NoFeed />;
    const stale = lab.stale || old(live);
    const all = lab.up === lab.total;
    return <div className={"live-strip" + (stale ? " stale" : "")} aria-live="polite">
        <p className="live-head">
            <span className={"live-dot" + (all && !stale ? "" : " warn")} />
            <span>{stale ? "Feed stale" : "Live"}</span>
            <span className="live-big">{lab.up}/{lab.total} up</span>
            <span className="live-ago">updated {ago(live.updated)}</span>
        </p>
        <ul className="live-list">
            {lab.services.map(s => <li key={s.name} className={s.state || (s.up ? "" : "down")}>
                <span className="live-dot small" />{s.name}{word(s) && <b>{word(s)}</b>}
                {s.uptime24 != null && <em>{s.uptime24.toFixed(s.uptime24 >= 99.95 ? 0 : 1)}% · 24h</em>}
            </li>)}
        </ul>
        <p className="live-foot">
            {live.attacks && <a href="/attacks/"><span className="nav-dot" aria-hidden="true" />Honeypot: {live.attacks.attacks_24h.toLocaleString()} attacks from {live.attacks.countries_24h} countries · 24h</a>}
            {BUILT > 0 && <span>Site built {ago(BUILT)}</span>}
        </p>
    </div>;
}

export function FlightsNow() {
    const live = useLive();
    if (!live) return null;
    const f = live === "gone" ? null : live.flights;
    if (live === "gone" || !f) return <NoFeed />;
    const stale = f.stale || old(live);
    return <div className={"live-strip" + (stale ? " stale" : "")} aria-live="polite">
        <p className="live-head">
            <span className={"live-dot" + (stale ? " warn" : "")} />
            <span>{stale ? "Feed stale" : "Live from my receiver"}</span>
            <span className="live-ago">updated {ago(live.updated)}</span>
        </p>
        <dl className="live-stats">
            <div><dt>In range now</dt><dd>{f.in_range}</dd></div>
            <div><dt>Heard today</dt><dd>{f.heard_today}</dd></div>
            {f.farthest_nm != null && <div><dt>Farthest today</dt><dd>{f.farthest_nm} nm</dd></div>}
            <div><dt>On the board</dt><dd className="live-small">{f.board_on && f.on_board ? f.on_board.type + (f.on_board.alt_ft ? " · " + f.on_board.alt_ft.toLocaleString() + " ft" : "") : "Board is off"}</dd></div>
        </dl>
    </div>;
}
