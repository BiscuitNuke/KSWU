"use client";
import { useEffect, useRef, useState } from "react";
import { WORLD } from "../../lib/world-dots";

// Reads /attacks.json, which the lab feed rewrites every minute from the honeypot.
// Country level only, and at least 5 minutes old. No addresses, usernames, passwords,
// commands, URLs or hashes ever reach this file.
type Kind = "ssh" | "web" | "smb" | "ics" | "other";
type Ev = { t: number; cc: string; kind: Kind; lat: number; lon: number };
type Feed = {
    generated: number;
    delay_s: number;
    events: Ev[];
    attacks_24h: number;
    sources_24h: number;
    countries: [string, string, number][];
    kinds: Partial<Record<Kind, number>>;
    honeypots: [string, number][];
    top_passwords_7d?: [string, number][];
    techniques_7d?: { since: number; seen: Record<string, [number, number, number]> } | null; // ATT&CK ID: events, alerts, hour of the last one
    sample_family: string | null;
    attribution: string;
};

export const KINDS: { id: Kind; label: string; color: string; what: string }[] = [
    { id: "ssh", label: "SSH / Telnet", color: "#ff5a4e", what: "Logins and shell commands (Cowrie)" },
    { id: "web", label: "Web", color: "#f2b33d", what: "Web apps, APIs, Elasticsearch, printers" },
    { id: "smb", label: "SMB / RDP / DB", color: "#b07cff", what: "Windows shares, remote desktop, databases" },
    { id: "ics", label: "Industrial", color: "#3fd0e0", what: "Modbus, IEC 104, BACnet, Kamstrup meters" },
    { id: "other", label: "Other", color: "#c9c2ba", what: "Android debug, mail, SIP, scans" },
];
const COLOR: Record<Kind, string> = Object.fromEntries(KINDS.map(k => [k.id, k.color])) as Record<Kind, string>;
const HOME = { lat: 43.16, lon: -77.61 }; // Rochester, city level
const ARC_MS = 1700;
const FLASH_MS = 2400;
const MAX_ARCS = 60;

function flag(cc: string) {
    return /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map(c => 0x1f1e6 + c.charCodeAt(0) - 65)) : "";
}

export function useFeed() {
    const [feed, setFeed] = useState<Feed | null>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let alive = true;
        const load = () => fetch("/attacks.json", { cache: "no-store" })
            .then(r => (r.ok ? r.json() : Promise.reject()))
            .then((d: Feed) => { if (alive && d && Array.isArray(d.events)) { setFeed(d); setFailed(false); } })
            .catch(() => { if (alive) setFailed(true); });
        load();
        const t = setInterval(load, 60000);
        return () => { alive = false; clearInterval(t); };
    }, []);
    return { feed, failed };
}

type Arc = { x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; color: string; start: number; hit?: boolean };
type Burst = { x: number; y: number; color: string; start: number; big: boolean };

function MapCanvas({ feed, onReplay, only, onFire }: {
    feed: Feed | null; onReplay?: (on: boolean) => void; only?: Kind | null; onFire?: (ev: Ev) => void;
}) {
    const ref = useRef<HTMLCanvasElement>(null);
    const onlyRef = useRef<Kind | null>(null);
    const fireRef = useRef<((ev: Ev) => void) | undefined>(undefined);
    onlyRef.current = only || null;
    fireRef.current = onFire;
    const feedRef = useRef<Feed | null>(feed);
    feedRef.current = feed;
    const queue = useRef<{ at: number; ev: Ev }[]>([]);
    const lastT = useRef(0);
    const lastLive = useRef(0);
    const reduced = useRef(false);

    const schedule = (evs: Ev[], over: number) => {
        if (!evs.length) return;
        const t0 = evs[0].t;
        const span = Math.max(1, evs[evs.length - 1].t - t0);
        const now = performance.now();
        for (const ev of evs) queue.current.push({ at: now + ((ev.t - t0) / span) * over + Math.random() * 800, ev });
        queue.current.sort((a, b) => a.at - b.at);
        if (queue.current.length > 3000) queue.current.splice(0, queue.current.length - 3000);
    };

    // New events from each fetch are replayed over the next minute, in their real order.
    useEffect(() => {
        if (!feed) return;
        const all = [...feed.events].sort((a, b) => a.t - b.t);
        const fresh = all.filter(e => e.t > lastT.current);
        const first = lastT.current === 0;
        if (fresh.length) lastT.current = fresh[fresh.length - 1].t;
        const newest = all.length ? all[all.length - 1].t : 0;
        const liveNow = fresh.filter(e => e.t >= newest - 600 && newest >= feed.generated - feed.delay_s - 900);
        if (first && liveNow.length < 8 && all.length) {
            // Quiet start: a fast catch-up of the latest attacks, so the map is never empty on arrival.
            schedule(all.slice(-40), 20000);
            lastLive.current = performance.now();
            onReplay?.(true);
        } else if (first ? liveNow.length : fresh.length) {
            schedule(first ? liveNow.slice(-150) : fresh, 55000);
            lastLive.current = performance.now();
            onReplay?.(false);
        }
    }, [feed]);

    // A new filter: drop what is queued and replay the latest attacks of that type straight away.
    const firstOnly = useRef(true);
    useEffect(() => {
        if (firstOnly.current) { firstOnly.current = false; return; }
        queue.current = [];
        const evs = [...(feed?.events || [])].filter(e => !only || e.kind === only).sort((a, b) => a.t - b.t).slice(-30);
        if (evs.length) { schedule(evs, 15000); lastLive.current = performance.now(); onReplay?.(true); }
    }, [only]);

    // Quiet: no live attack for 20 s and nothing queued. Replay the last hours (up to 60 arcs over a minute).
    useEffect(() => {
        const t = setInterval(() => {
            if (!feed || queue.current.length) return;
            if (performance.now() - lastLive.current < 20000) return;
            const evs = [...feed.events].filter(e => !onlyRef.current || e.kind === onlyRef.current).sort((a, b) => a.t - b.t).slice(-60);
            if (!evs.length) return;
            onReplay?.(true);
            schedule(evs, 60000);
        }, 5000);
        return () => clearInterval(t);
    }, [feed]);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const bits = WORLD.rows.map(r => [...r].map(h => parseInt(h, 16).toString(2).padStart(4, "0")).join(""));
        let w = 0, h = 0, cell = 0, dpr = 1, raf = 0;
        const base = document.createElement("canvas");
        let arcs: Arc[] = [];
        let bursts: Burst[] = [];
        let originsFor: Feed | null = null;
        let originsKind: Kind | null = null;
        let origins: { x: number; y: number; r: number; color: string; phase: number }[] = [];
        const buildOrigins = () => {
            const f = feedRef.current;
            originsFor = f;
            const m = new Map<string, { n: number; lat: number; lon: number; k: Partial<Record<Kind, number>> }>();
            for (const e of f?.events || []) {
                if (onlyRef.current && e.kind !== onlyRef.current) continue;
                const c = m.get(e.cc) || { n: 0, lat: e.lat, lon: e.lon, k: {} };
                c.n++; c.k[e.kind] = (c.k[e.kind] || 0) + 1; m.set(e.cc, c);
            }
            origins = [...m.values()].map((c, i) => {
                const top = (Object.entries(c.k).sort((a, b) => (b[1] || 0) - (a[1] || 0))[0]?.[0] || "other") as Kind;
                const [x, y] = xy(c.lat, c.lon);
                return { x, y, r: Math.min(9, 1.6 + Math.sqrt(c.n) * 1.1), color: COLOR[top], phase: i * 0.7 };
            });
        };
        const css = () => getComputedStyle(canvas);

        const xy = (lat: number, lon: number) => [
            ((lon + 180) / 360) * w,
            ((WORLD.top - lat) / (WORLD.top - WORLD.bottom)) * h,
        ];

        let dark = true;
        const drawBase = () => {
            const bg = (css().getPropertyValue("--bg").trim() || "#070606").replace("#", "");
            const lum = bg.length >= 6 ? (parseInt(bg.slice(0, 2), 16) + parseInt(bg.slice(2, 4), 16) + parseInt(bg.slice(4, 6), 16)) / 3 : 0;
            dark = lum < 128;
            const rect = canvas.getBoundingClientRect();
            dpr = Math.min(2, window.devicePixelRatio || 1);
            w = rect.width; h = rect.width * (WORLD.h / WORLD.w); cell = w / WORLD.w; originsFor = null;
            canvas.width = base.width = Math.round(w * dpr);
            canvas.height = base.height = Math.round(h * dpr);
            canvas.style.height = h + "px";
            const b = base.getContext("2d")!;
            b.setTransform(dpr, 0, 0, dpr, 0, 0);
            b.clearRect(0, 0, w, h);
            b.fillStyle = css().getPropertyValue("--dim").trim() || "#4d433c";
            const r = Math.max(0.6, cell * 0.28);
            for (let y = 0; y < WORLD.h; y++) for (let x = 0; x < WORLD.w; x++) {
                if (bits[y][x] !== "1") continue;
                b.beginPath(); b.arc((x + 0.5) * cell, (y + 0.5) * cell, r, 0, Math.PI * 2); b.fill();
            }
        };

        const home = () => xy(HOME.lat, HOME.lon);

        const spawn = (ev: Ev, now: number) => {
            if (arcs.length >= MAX_ARCS) return;
            const [x0, y0] = xy(ev.lat + (Math.random() - 0.5) * 3, ev.lon + (Math.random() - 0.5) * 3);
            const [x1, y1] = home();
            const d = Math.hypot(x1 - x0, y1 - y0);
            arcs.push({ x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: Math.min(y0, y1) - d * 0.3, color: COLOR[ev.kind] || COLOR.other, start: now });
            bursts.push({ x: x0, y: y0, color: COLOR[ev.kind] || COLOR.other, start: now, big: false });
        };

        const at = (a: Arc, u: number) => {
            const p = 1 - u;
            return [p * p * a.x0 + 2 * p * u * a.cx + u * u * a.x1, p * p * a.y0 + 2 * p * u * a.cy + u * u * a.y1];
        };

        const drawStatic = () => {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(base, 0, 0, w, h);
            const counts = new Map<string, { n: number; lat: number; lon: number; kind: Kind }>();
            for (const e of feed?.events || []) {
                const c = counts.get(e.cc) || { n: 0, lat: e.lat, lon: e.lon, kind: e.kind };
                c.n++; counts.set(e.cc, c);
            }
            for (const c of counts.values()) {
                const [x, y] = xy(c.lat, c.lon);
                ctx.fillStyle = COLOR[c.kind]; ctx.globalAlpha = 0.75;
                ctx.beginPath(); ctx.arc(x, y, Math.min(14, 2 + Math.sqrt(c.n) * 1.5), 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
            const [hx, hy] = home();
            ctx.fillStyle = css().getPropertyValue("--orange").trim() || "#f2850d";
            ctx.beginPath(); ctx.arc(hx, hy, 4, 0, Math.PI * 2); ctx.fill();
        };

        const frame = (now: number) => {
            while (queue.current.length && queue.current[0].at <= now) {
                const ev = queue.current.shift()!.ev;
                if (onlyRef.current && ev.kind !== onlyRef.current) continue;
                spawn(ev, now);
                fireRef.current?.(ev);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(base, 0, 0, w, h);
            ctx.globalCompositeOperation = dark ? "lighter" : "source-over"; // additive glow only on dark
            ctx.lineCap = "round";
            if (originsFor !== feedRef.current || originsKind !== onlyRef.current) { buildOrigins(); originsKind = onlyRef.current; }
            for (const o of origins) { // every country seen in the window keeps a soft, breathing marker
                const b = 0.5 + 0.5 * Math.sin(now / 900 + o.phase);
                ctx.fillStyle = o.color;
                ctx.globalAlpha = 0.10 + 0.08 * b;
                ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (2.2 + b * 0.6), 0, Math.PI * 2); ctx.fill();
                ctx.globalAlpha = 0.55 + 0.25 * b;
                ctx.beginPath(); ctx.arc(o.x, o.y, Math.max(1.2, o.r * 0.45), 0, Math.PI * 2); ctx.fill();
            }
            let landed = 0;
            arcs = arcs.filter(a => {
                const t = now - a.start;
                if (t > Math.max(ARC_MS + 700, FLASH_MS)) return false;
                if (t < FLASH_MS) { // origin flash
                    const k = 1 - t / FLASH_MS;
                    ctx.fillStyle = a.color; ctx.globalAlpha = k;
                    ctx.beginPath(); ctx.arc(a.x0, a.y0, 2 + (1 - k) * 6, 0, Math.PI * 2); ctx.fill();
                }
                if (t < ARC_MS + 700) { // comet along the arc, fading tail
                    const u = 1 - Math.pow(1 - Math.min(1, t / ARC_MS), 2);
                    const fade = t > ARC_MS ? 1 - (t - ARC_MS) / 700 : 1;
                    const steps = 18;
                    for (let i = 0; i < steps; i++) {
                        const v = u - i * 0.018;
                        if (v < 0) break;
                        const [x, y] = at(a, v);
                        ctx.globalAlpha = (1 - i / steps) * fade;
                        ctx.fillStyle = a.color;
                        ctx.beginPath(); ctx.arc(x, y, Math.max(0.8, cell * 0.45 * (1 - i / steps)), 0, Math.PI * 2); ctx.fill();
                    }
                    if (t >= ARC_MS && !a.hit) { a.hit = true; landed++; bursts.push({ x: a.x1, y: a.y1, color: a.color, start: now, big: true }); }
                }
                return true;
            });
            bursts = bursts.filter(bu => { // ripples: small at the origin, bigger "hit" rings at Rochester
                const life = bu.big ? 1400 : 1100;
                const t = now - bu.start;
                if (t > life) return false;
                const k = t / life;
                ctx.strokeStyle = bu.color;
                ctx.lineWidth = bu.big ? 1.6 : 1;
                for (const lag of bu.big ? [0, 0.22, 0.44] : [0, 0.3]) {
                    const kk = k - lag;
                    if (kk <= 0) continue;
                    ctx.globalAlpha = (1 - kk) * (bu.big ? 0.9 : 0.6);
                    ctx.beginPath(); ctx.arc(bu.x, bu.y, 2 + kk * (bu.big ? 26 : 12), 0, Math.PI * 2); ctx.stroke();
                }
                if (bu.big && t < 260) { ctx.globalAlpha = 1 - t / 260; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bu.x, bu.y, 5, 0, Math.PI * 2); ctx.fill(); }
                return true;
            });
            if (bursts.length > 400) bursts.splice(0, bursts.length - 400);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = "source-over";
            const [hx, hy] = home();
            const ring = (now % 2200) / 2200;
            ctx.strokeStyle = css().getPropertyValue("--orange").trim() || "#f2850d";
            ctx.globalAlpha = 0.6 * (1 - ring) + (landed ? 0.3 : 0);
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(hx, hy, 3 + ring * 14, 0, Math.PI * 2); ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.fillStyle = ctx.strokeStyle;
            ctx.beginPath(); ctx.arc(hx, hy, 3.2, 0, Math.PI * 2); ctx.fill();
            raf = requestAnimationFrame(frame);
        };

        const start = () => {
            cancelAnimationFrame(raf);
            drawBase();
            if (reduced.current) drawStatic(); else raf = requestAnimationFrame(frame);
        };
        start();
        const ro = new ResizeObserver(() => start());
        ro.observe(canvas);
        const mo = new MutationObserver(() => start()); // theme toggle changes the dot color
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
        const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else start(); };
        document.addEventListener("visibilitychange", vis);
        return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); document.removeEventListener("visibilitychange", vis); };
    }, [feed]);

    return <canvas ref={ref} className="atk-canvas" role="img"
        aria-label="World map. Each attack on my honeypot draws an arc from the attacker's country to Rochester." />;
}

function ago(ts: number) {
    const s = Math.max(0, Math.round(Date.now() / 1000 - ts));
    if (s < 90) return "just now";
    if (s < 3600) return Math.round(s / 60) + " min ago";
    return Math.round(s / 3600) + " h ago";
}

function CountUp({ value }: { value: number }) {
    const [shown, setShown] = useState(value);
    const from = useRef(value);
    useEffect(() => {
        const start = from.current, end = value;
        if (start === end) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(end); from.current = end; return; }
        const t0 = performance.now(); let raf = 0;
        const step = (now: number) => {
            const k = Math.min(1, (now - t0) / 900);
            setShown(Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))));
            if (k < 1) raf = requestAnimationFrame(step); else from.current = end;
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [value]);
    return <>{shown.toLocaleString()}</>;
}

const HP_NAME: Record<string, string> = {
    cowrie: "Cowrie · SSH/Telnet shell", dionaea: "Dionaea · SMB, FTP, malware", heralding: "Heralding · login traps",
    h0neytr4p: "h0neytr4p · web exploits", rdphoneypot: "RDP honeypot", conpot: "Conpot · industrial",
    tanner: "Tanner · web app", honeytrap: "Honeytrap · any port", mailoney: "Mailoney · SMTP",
    redishoneypot: "Redis", adbhoney: "ADB · Android", ciscoasa: "Cisco ASA", citrixhoneypot: "Citrix",
    elasticpot: "Elasticsearch", miniprint: "Printer", sentrypeer: "SIP · VoIP", wordpot: "WordPress",
    dicompot: "DICOM · medical imaging", medpot: "HL7 · medical", ipphoney: "IPP printer", endlessh: "Endlessh · SSH tarpit",
};

function Timeline({ events }: { events: Ev[] }) {
    if (!events.length) return <p className="muted small-note">No events in the window yet.</p>;
    const now = Math.max(...events.map(e => e.t));
    const bins = 24, size = 900; // 24 x 15 min = 6 h
    const counts = Array.from({ length: bins }, () => ({ n: 0, k: {} as Partial<Record<Kind, number>> }));
    for (const e of events) {
        const i = bins - 1 - Math.floor((now - e.t) / size);
        if (i < 0 || i >= bins) continue;
        counts[i].n++; counts[i].k[e.kind] = (counts[i].k[e.kind] || 0) + 1;
    }
    const max = Math.max(1, ...counts.map(c => c.n));
    return <div className="atk-timeline" role="img" aria-label={"Attacks per 15 minutes over the last 6 hours, " + events.length + " in total"}>
        {counts.map((c, i) => <span key={i} title={c.n + " in 15 min"} style={{ height: Math.max(3, (c.n / max) * 100) + "%" }}>
            {KINDS.filter(k => c.k[k.id]).map(k => <i key={k.id} style={{ flexGrow: c.k[k.id], background: k.color }} />)}
        </span>)}
        <em className="atk-tl-l">6 h ago</em><em className="atk-tl-r">now</em>
    </div>;
}

type Tick = { id: number; ev: Ev; at: number };

let regionNames: Intl.DisplayNames | null = null;
function region(cc: string) {
    try { regionNames ??= new Intl.DisplayNames(["en"], { type: "region" }); return regionNames.of(cc) || cc; } catch { return cc; }
}

export function AttackMap({ compact = false }: { compact?: boolean }) {
    const { feed, failed } = useFeed();
    const [replay, setReplay] = useState(false);
    const [only, setOnly] = useState<Kind | null>(null);
    const [ticks, setTicks] = useState<Tick[]>([]);
    const tickId = useRef(0);
    const [, force] = useState(0);
    useEffect(() => { const t = setInterval(() => force(x => x + 1), 15000); return () => clearInterval(t); }, []);
    const onFire = (ev: Ev) => setTicks(t => [{ id: ++tickId.current, ev, at: Date.now() }, ...t].slice(0, 5));
    const pick = (k: Kind | null) => { setOnly(k); setTicks([]); };
    const shown = (feed?.events || []).filter(e => !only || e.kind === only);
    const names = new Map((feed?.countries || []).map(([cc, name]) => [cc, name]));
    const stale = feed ? Date.now() / 1000 - feed.generated > 900 : false;
    const top = feed?.countries.slice(0, 8) || [];
    const max = top.length ? top[0][2] : 1;
    const kindTotal = feed ? Object.values(feed.kinds).reduce((a, b) => a + (b || 0), 0) : 0;
    const hps = feed?.honeypots.slice(0, 6) || [];
    const hpMax = hps.length ? hps[0][1] : 1;
    return <div className="atk">
        <div className={"live-strip atk-head" + (stale || failed ? " stale" : "")} aria-live="polite">
            <p className="live-head">
                <span className={"live-dot" + (stale || failed || !feed ? " warn" : "")} />
                <span>{!feed ? (failed ? "Feed offline" : "Loading") : stale ? "Feed stale" : replay ? "Quiet right now: replaying the last 6 hours" : "Live, about 5 min behind"}</span>
                {feed && <span className="live-ago">updated {ago(feed.generated)}</span>}
            </p>
        </div>
        <div className="atk-map">
            <MapCanvas feed={feed} onReplay={setReplay} only={only} onFire={compact ? undefined : onFire} />
            {!compact && ticks.length > 0 && <ol className="atk-ticker" aria-label="Latest attacks on the map">
                {ticks.map(t => <li key={t.id} className="atk-tick">
                    <span className="atk-swatch" style={{ background: COLOR[t.ev.kind] }} />
                    <span>{flag(t.ev.cc)} {names.get(t.ev.cc) || region(t.ev.cc)}</span>
                    <b>{KINDS.find(k => k.id === t.ev.kind)?.label}</b>
                    <em>{ago(t.ev.t)}</em>
                </li>)}
            </ol>}
        </div>
        {compact ? <p className="atk-compact muted">
            {feed ? <><CountUp value={feed.attacks_24h} /> attacks from {feed.countries.length} countries in the last 24 h. </> : null}
            <a href="/attacks/">Full map, top countries and passwords →</a>
        </p> : <>
        <div className="atk-filters" role="radiogroup" aria-label="Show one type of attack on the map, ticker and timeline">
            <span className="atk-filters-label">Show</span>
            {[null, ...KINDS.map(k => k.id)].map(id => {
                const k = KINDS.find(x => x.id === id);
                const n = id ? (feed?.events || []).filter(e => e.kind === id).length : (feed?.events.length || 0);
                return <button key={id || "all"} type="button" role="radio" aria-checked={only === id} disabled={!!id && !n}
                    className={"atk-chip" + (only === id ? " on" : "")} onClick={() => pick(id)}>
                    {k && <span className="atk-swatch" style={{ background: k.color }} />}{k ? k.label : "All"}<em>{n}</em>
                </button>;
            })}
            <span className="atk-filters-note">last 6 h</span>
        </div>
        <div className="atk-grid">
            <dl className="live-stats atk-stats">
                <div><dt>Attacks · 24h</dt><dd>{feed ? <CountUp value={feed.attacks_24h} /> : "–"}</dd></div>
                <div><dt>Sources · 24h</dt><dd>{feed ? <CountUp value={feed.sources_24h} /> : "–"}</dd></div>
                <div><dt>Countries · 24h</dt><dd>{feed ? <CountUp value={feed.countries.length} /> : "–"}</dd></div>
                <div><dt>Latest malware</dt><dd className="live-small">{feed?.sample_family || "None analyzed yet"}</dd></div>
            </dl>
            <div className="atk-panel atk-wide">
                <p className="label">Last 6 hours · per 15 min</p>
                <Timeline events={shown} />
            </div>
            <div className="atk-panel">
                <p className="label">Top countries · 24h</p>
                <ol className="atk-bars">
                    {top.map(([cc, name, n]) => <li key={cc}>
                        <span className="atk-cc">{flag(cc)} {name}</span>
                        <span className="atk-bar"><i style={{ width: Math.max(2, (n / max) * 100) + "%" }} /></span>
                        <span className="atk-n">{n.toLocaleString()}</span>
                    </li>)}
                    {!top.length && <li className="muted">No data yet.</li>}
                </ol>
            </div>
            <div className="atk-panel">
                <p className="label">Which trap they hit · 24h</p>
                <ol className="atk-bars">
                    {hps.map(([hp, n]) => <li key={hp}>
                        <span className="atk-cc">{HP_NAME[hp] || hp}</span>
                        <span className="atk-bar"><i style={{ width: Math.max(2, (n / hpMax) * 100) + "%" }} /></span>
                        <span className="atk-n">{n.toLocaleString()}</span>
                    </li>)}
                    {!hps.length && <li className="muted">No data yet.</li>}
                </ol>
            </div>
            <div className="atk-panel">
                <p className="label">What they go after</p>
                <ul className="atk-legend">
                    {KINDS.map(k => {
                        const n = feed?.kinds[k.id] || 0;
                        return <li key={k.id}>
                            <span className="atk-swatch" style={{ background: k.color }} />
                            <span><b>{k.label}</b><em>{k.what}</em></span>
                            <span className="atk-n">{kindTotal ? Math.round((n / kindTotal) * 100) + "%" : "–"}</span>
                        </li>;
                    })}
                </ul>
            </div>
        </div>
        </>}
        {feed && !compact && <p className="muted small-note">{feed.attribution}</p>}
    </div>;
}

export function AttackCount() {
    const { feed } = useFeed();
    if (!feed || !feed.attacks_24h) return null;
    return <span className="atk-inline">{feed.attacks_24h.toLocaleString()} attacks on my honeypot in the last 24 hours</span>;
}

// The most-tried passwords this week. attackfeed only publishes ones that 5+ different
// sources tried (dictionary lists, never one person's real password).
export function PasswordWall() {
    const { feed } = useFeed();
    const pws = feed?.top_passwords_7d || [];
    if (!pws.length) return null;
    const max = pws[0][1];
    return <div className="atk-pw" aria-label="Most tried passwords this week">
        {pws.map(([pw, n]) => <span key={pw} title={n.toLocaleString() + " tries"}
            style={{ fontSize: (0.8 + (n / max) * 1.4).toFixed(2) + "rem", opacity: (0.45 + (n / max) * 0.55).toFixed(2) }}>{pw}</span>)}
    </div>;
}
