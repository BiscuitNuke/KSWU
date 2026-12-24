import type { ReactNode } from "react";
import { Facts } from "../ui/facts";
import { Page } from "../ui/frame";
import { Header } from "../ui/header";
import { Ld } from "../ui/ld";
import { A } from "../ui/link";
import { meta } from "../ui/meta";
import { Parts } from "../ui/parts";
import { Pic } from "../ui/pic";
import data from "../../lib/attack-data.json";
import { day } from "../../lib/day";
import { doors, savedKnock as saved, sections, steps } from "../../lib/knock";
import { trail } from "../../lib/seo";
import { WORLD } from "../../lib/world-dots";
import { n } from "../../src/k/day.js";
import { DID, busy, inside, kind, lands, rest, strip, traps, week } from "../../src/k/knock.js";

export const metadata = meta({ title: "Live attack map from my honeypot", description: "Real attacks on my home honeypot, live. Country level, a few minutes behind.", path: "/attacks/", picture: null });

/* The names that MITRE gives to what they do. The build stops if one of them is gone. */
const names = Object.fromEntries(Object.keys(DID).map(id => { const t = (data.techniques as Record<string, { name: string }>)[id]; if (!t) throw new Error(`${id} is not in lib/attack-data.json`); return [id, t.name]; }));
const from = lands(saved), got = inside(saved, "saved"), TOP = 8, GUESSES = 6, most = saved.countries[0][2];

/** What can be done by hand. Only the 3D can do it, so the 3D shows these lines. */
const Hint = ({ children, mouse }: { children: ReactNode; mouse?: boolean }) => <span className={mouse ? "tip mouse" : "tip"} hidden>{children}</span>;
const Tag = ({ name }: { name: string }) => <span data-tag={name} aria-hidden="true"><b /><small /></span>;

/* All of it shows a saved day, with its date. attacks-ui.js puts the live one here. */
export default function Attacks() {
    return <Page path="/attacks/" script="attacks-ui" scene="attacks" css="attacks" sections={sections} skip={["Skip the globe", "#from"]} data={{ land: WORLD, saved: { ...saved, date: day.snapshot }, names }}>
        <Ld data={trail(["Attacks", "/attacks/"])} />
        <div className="walk" id="globe">
            <header className="o" id="top"><div className="slab" aria-hidden="true" /><div className="copy">
                <Header />
                <div className="words stack"><h1>Who's <span className="nb">knocking.</span></h1>
                    <p>My honeypot sits on the open internet and pretends to be about 20 different things: SSH servers, web apps, Windows shares, industrial controllers, printers. Nothing real is behind it.</p>
                    <p>Each line runs from a country that knocked to my honeypot in Rochester. <Hint>Grab the globe.</Hint></p>
                    <Facts facts={[{ value: n(saved.attacks), label: "attacks in 24 hours" }, { value: n(saved.sources), label: "sources" }, { value: n(saved.countries.length), label: "countries" }]} />
                    <p id="age" data-feed>{`A saved day, up to ${day.snapshot}.`}</p>
                    <div className="acts" data-late="" hidden><button className="btn" id="play" type="button">Play the day</button><output id="say" /></div></div>
            </div></header>
            <div className="box"><img src="/globe.svg" alt="A globe with a line from each country that knocked to my honeypot in Rochester, New York." width="1000" height="1000" fetchPriority="low" /></div>
            <section className="k" id="from" aria-labelledby="f-h"><div className="steps"><div className="copy" data-step=""><div className="stack long"><h2 id="f-h">{from.title}</h2>
                <p><strong id="f-text">{from.text}</strong> <span id="f-note">{from.note}</span></p>
                <ol id="lands">{saved.countries.slice(0, TOP).map(([cc, name, k]) => <li key={cc}><span>{name}</span><svg className="n" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect width={Math.max(0.6, k / most * 100).toFixed(1)} height="10" /></svg><b>{n(k)}</b></li>)}</ol>
                <p id="f-more">{rest(saved.countries.length, TOP, "country", "countries")}</p></div></div></div></section>
            <Tag name="where" />
        </div>

        <section className="o" id="doors" aria-labelledby="d-h"><div className="copy sec"><h2 id="d-h">Five doors. All fake.</h2>
            <p className="why">Each one writes down whatever you do to it. <strong id="d-day">{kind(saved, "saved")}</strong> <Hint>Go ahead, touch one.</Hint></p>
            <div className="rows">{doors.map(({ id, k, name, text }) => <div className="row" key={id} data-k={k}><span className="ob" data-ob={`door-${id}`}><Pic name={`objects/door-${id}`} /></span><h3>{name}</h3><p>{text}</p>
                <div><b>{n(saved.kinds[k])}</b> <i>{busy(saved.hours, saved.end, k)}</i><svg className="day" viewBox="0 0 239 20" preserveAspectRatio="none" aria-hidden="true">{strip(saved.hours, k).map((v, i) => <rect key={i} x={i * 10} width="9" height="20" fillOpacity={v} />)}</svg></div></div>)}</div>
            <p className="more">The blocks are 24 hours, one each. Darker is busier. <span id="traps">{traps(saved.pots)}</span></p></div></section>

        <section className="k" id="guess" aria-labelledby="g-h"><div className="copy sec split"><div className="stack"><h2 id="g-h">They guess like this.</h2>
            <p>These are the passwords that bots tried the most on my fake SSH and Telnet servers <span id="g-week">{week("saved", "", day.snapshot)}</span>. If one of them is yours, go change it. I'll wait.</p>
            <ol id="tries">{saved.passwords.slice(0, GUESSES).map(([word, k]) => <li key={word}><span>{word}</span><b>{`${n(k)} tries`}</b></li>)}</ol>
            <p id="g-more" />
            <p>A password only shows up here if at least five different sources tried it, so these are wordlist entries, not anyone's real password. <Hint>Pick one and the keyboard types it. Every key works.</Hint></p></div>
            <div className="box"><Pic name="attacks/still-keys" phone={900} /></div></div></section>

        <section className="o" id="inside" aria-labelledby="i-h"><div className="copy sec split"><div className="stack"><h2 id="i-h">{got.title}</h2><p><span id="i-text">{got.text}</span></p><p>Everything they do in there gets a MITRE ATT&amp;CK label. The matrix has what they try after they get in, what catches it, and what stops it on my real servers.</p><a className="go" href="/matrix/">Open the ATT&amp;CK matrix</a></div>
            <ol id="did">{got.list.map(([id, what, k]) => <li key={id}><b>{n(k)}</b><span>{what}</span><small>{`${id} ${names[id]}`}</small></li>)}</ol></div></section>

        <section className="k" id="kept" aria-labelledby="k-h"><div className="copy sec stack"><h2 id="k-h">What I keep. What you see.</h2>
            <Parts parts={steps} />
            <p>I also put the addresses on a CrowdSec blocklist at my gateway. It only reports for now, until a week of data says it's safe to block. The same feed drives an LED wall in my room.</p>
            <p><a href="/writeups/honeypot-soc/">Read the full write-up</a>, look at <A href="https://github.com/telekom-security/tpotce">T-Pot</A>, or <a href="/attacks.json">take the data</a>.</p>
            <p className="fine">IP geolocation by <A href="https://db-ip.com">DB-IP</A>, CC BY 4.0. Map: Natural Earth. MITRE ATT&amp;CK and ATT&amp;CK are registered trademarks of The MITRE Corporation.</p></div></section>
    </Page>;
}
