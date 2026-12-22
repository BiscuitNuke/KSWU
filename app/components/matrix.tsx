"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import data from "../../lib/attack-data.json";
import { controls, techniques, type Technique } from "../../lib/attack";
import { useFeed } from "./attack-map";

type Mitre = { name: string; parent?: string; tactics: string[]; mitigations: string[] };
const MITRE = data.techniques as Record<string, Mitre>;
const MITIGATION = data.mitigations as Record<string, string>;
const CONTROL = Object.fromEntries(controls.map(c => [c.id, c]));
const PROJECT: Record<string, string> = { raskal: "Raskal", hambot: "HamBot", honeypot: "Honeypot SOC", hamlab: "HamLab", raskalai: "Raskal AI" }; // names only, so the client bundle stays small
const ROWS = data.tactics.map(t => ({ ...t, items: techniques.filter(x => x.tactic === t.name) })).filter(t => t.items.length);
type Show = "all" | "seen" | "caught" | "stopped";

const mitreUrl = (id: string) => "https://attack.mitre.org/techniques/" + id.replace(".", "/") + "/";

function ago(ts: number) {
    const h = Math.floor((Date.now() / 1000 - ts) / 3600);
    if (h < 2) return "in the last 2 hours";
    if (h < 48) return h + " hours ago";
    return Math.floor(h / 24) + " days ago";
}
const heat = (n: number) => (n <= 0 ? 0 : Math.min(5, 1 + Math.floor(Math.log10(n))));

function Panel({ t, seen, since }: { t: Technique; seen?: [number, number, number]; since: string }) {
    const m = MITRE[t.id];
    const others = m.tactics.filter(x => x !== t.tactic);
    const n = Math.max(seen?.[0] || 0, seen?.[1] || 0);
    return <div className="mx-panel" id={"p-" + t.id} role="region" aria-label={t.id + " " + m.name}>
        <div className="mx-panel-head">
            <p className="mx-panel-name">{m.parent && <span>{m.parent}: </span>}{m.name}</p>
            <p className="mx-what">{t.what}</p>
        </div>
        <dl className="mx-rows">
            {t.counts && <div>
                <dt>Seen</dt>
                <dd>{n > 0 ? <><b>{n.toLocaleString()}</b> {n === 1 ? "time" : "times"} {since}, last one {ago(seen![2])}. </> : since ? <>Not {since}. </> : null}
                    <span className="muted">What I count: {t.counts.charAt(0).toLowerCase() + t.counts.slice(1)}</span></dd>
            </div>}
            {t.caught && <div><dt>Caught by</dt><dd>{t.caught}</dd></div>}
            <div>
                <dt>Stopped by</dt>
                <dd>{t.stops ? <ul className="mx-stops">{t.stops.map(([c, mid]) => <li key={c}>
                    <b>{CONTROL[c].name}{CONTROL[c].status && <em className="mx-badge">{CONTROL[c].status}</em>}</b>
                    <span>{CONTROL[c].what}</span>
                    <span className="mx-src">MITRE {mid} {MITIGATION[mid]} · <Link className="text-link" href={"/projects/" + CONTROL[c].project + "/"}>{PROJECT[CONTROL[c].project]}</Link></span>
                </li>)}</ul>
                    : m.mitigations.length ? "MITRE lists ways to stop this one, but I haven't tied one of mine to it yet."
                        : "MITRE doesn't list a way to stop this one, as it only uses normal parts of the system. Catching it is the job."}</dd>
            </div>
        </dl>
        <p className="mx-foot">
            {others.length > 0 && <span>Also under {others.join(", ")}</span>}
            <a className="text-link" href={mitreUrl(t.id)}>{t.id} on attack.mitre.org</a>
        </p>
    </div>;
}

export function Matrix() {
    const { feed } = useFeed();
    const [open, setOpen] = useState<string | null>(null);
    const [show, setShow] = useState<Show>("all");
    const [control, setControl] = useState<string | null>(null);
    const top = useRef<HTMLDivElement>(null);
    const live = feed?.techniques_7d;
    const seen = live?.seen || {};
    const count = (id: string) => Math.max(seen[id]?.[0] || 0, seen[id]?.[1] || 0);
    const since = useMemo(() => {
        if (!live) return "";
        const days = (Date.now() / 1000 - live.since) / 86400;
        return days >= 7 ? "in the last 7 days" : "since " + new Date(live.since * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    }, [live?.since]);

    // /matrix/#T1110.001 opens that technique, #yubikey picks a control. Project pages link here like that.
    useEffect(() => {
        const go = () => {
            const id = decodeURIComponent(location.hash.slice(1));
            if (MITRE[id] && techniques.some(t => t.id === id)) {
                setShow("all"); setControl(null); setOpen(id);
                requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "center" }));
            } else if (CONTROL[id]) { setShow("all"); setOpen(null); setControl(id); top.current?.scrollIntoView(); }
        };
        go();
        window.addEventListener("hashchange", go);
        return () => window.removeEventListener("hashchange", go);
    }, []);

    const match = (t: Technique) => (!control || !!t.stops?.some(([c]) => c === control)) &&
        (show === "all" || (show === "seen" ? count(t.id) > 0 : show === "caught" ? !!t.caught : !!t.stops));
    const n = { all: techniques.length, seen: techniques.filter(t => count(t.id) > 0).length, caught: techniques.filter(t => t.caught).length, stopped: techniques.filter(t => t.stops).length };
    const toggle = (id: string) => {
        const next = open === id ? null : id;
        setOpen(next);
        history.replaceState(null, "", next ? "#" + next : location.pathname);
    };
    const pickControl = (id: string) => {
        const next = control === id ? null : id;
        setControl(next); setShow("all"); setOpen(null);
        if (next) top.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    const chips: { id: Show; label: string }[] = [{ id: "all", label: "All" }, { id: "seen", label: "Seen live" }, { id: "caught", label: "Caught" }, { id: "stopped", label: "Stopped" }];

    return <>
        <dl className="live-stats mx-stats">
            <div><dt>Seen live {since}</dt><dd>{live ? n.seen : "–"}</dd></div>
            <div><dt>With an alert behind it</dt><dd>{n.caught}</dd></div>
            <div><dt>With a control in front</dt><dd>{n.stopped}</dd></div>
            <div><dt>ATT&amp;CK version</dt><dd>{data.version}</dd></div>
        </dl>

        <div className="mx" ref={top}>
            <div className="mx-bar" role="radiogroup" aria-label="Which techniques to show">
                {chips.map(c => <button key={c.id} type="button" role="radio" aria-checked={show === c.id && !control}
                    disabled={c.id === "seen" && !n.seen} className={"atk-chip" + (show === c.id && !control ? " on" : "")}
                    onClick={() => { setShow(c.id); setControl(null); setOpen(null); }}>{c.label}<em>{c.id === "seen" && !live ? "–" : n[c.id]}</em></button>)}
                {control && <button type="button" className="atk-chip on" onClick={() => pickControl(control)} aria-label={"Clear filter: " + CONTROL[control].name}>{CONTROL[control].name}<em>×</em></button>}
                <span className="mx-key"><i className="mx-dot caught" />caught<i className="mx-dot stopped" />stopped</span>
            </div>
            {ROWS.map(row => {
                const items = row.items.filter(match);
                if (!items.length) return null;
                const total = row.items.reduce((a, t) => a + count(t.id), 0);
                return <section className="mx-row" key={row.id} aria-labelledby={row.id}>
                    <div className="mx-tactic">
                        <h3 id={row.id}>{row.name}</h3>
                        <p>{total > 0 ? total.toLocaleString() + " seen" : live && row.items.some(t => t.counts) ? "nothing yet" : row.id}</p>
                    </div>
                    <div className="mx-cells">
                        {items.map(t => {
                            const c = count(t.id);
                            return [<button key={t.id} id={t.id} type="button" className={"mx-cell h" + heat(c) + (open === t.id ? " on" : "")}
                                aria-expanded={open === t.id} aria-controls={"p-" + t.id} onClick={() => toggle(t.id)}>
                                <span className="mx-id">{t.id}{t.id.startsWith("T0") && " · ICS"}<span className="mx-marks">
                                    {t.caught && <i className="mx-dot caught" title="Caught" />}{t.stops && <i className="mx-dot stopped" title="Stopped" />}</span></span>
                                <span className="mx-name">{MITRE[t.id].name}</span>
                                <span className="mx-n">{c > 0 ? c.toLocaleString() : t.counts && live ? "not yet" : "\u00a0"}</span>
                                <span className="sr-only">{t.caught ? "Caught. " : ""}{t.stops ? "Stopped." : ""}</span>
                            </button>,
                            open === t.id && <Panel key={"p" + t.id} t={t} seen={seen[t.id]} since={since} />];
                        })}
                    </div>
                </section>;
            })}
        </div>

        <section className="atk-section" aria-labelledby="controls-title">
            <p className="label">The controls</p>
            <h2 className="atk-h2" id="controls-title">What&apos;s in the way.</h2>
            <p className="muted mx-lead">These are the parts of my setup that do the stopping. Tap one to see which techniques it covers.</p>
            <ul className="mx-controls">
                {controls.map(c => {
                    const covers = techniques.filter(t => t.stops?.some(([x]) => x === c.id)).length;
                    return <li key={c.id}>
                        <button type="button" className={"mx-control" + (control === c.id ? " on" : "")} aria-pressed={control === c.id} onClick={() => pickControl(c.id)}>
                            <span className="mx-control-top"><b>{c.name}</b>{c.status && <em className="mx-badge">{c.status}</em>}</span>
                            <span>{c.what}</span>
                            <span className="mx-src">{PROJECT[c.project]} · covers {covers}</span>
                        </button>
                    </li>;
                })}
            </ul>
        </section>
    </>;
}
