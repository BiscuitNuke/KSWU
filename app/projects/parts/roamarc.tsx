import type { ReactNode } from "react";
import { Fig } from "../../ui/fig";
import { Pic } from "../../ui/pic";

/** The opening. The button is for a finger and for the keys, and it shows when the 3D is there. */
export function Phone() {
    return <><Pic name="hub/still-roamarc" phone={900} alt="A phone with a map on it. A road comes out of the screen, goes around the phone and back in from behind, and my Baja drives on it." first />
        <button className="btn" id="lap" data-late="" type="button" hidden>Drive a lap</button></>;
}

/* ── The screens. Drawn again from the app, in large type, as they are small here. Every place on them is made up. ── */

type Box = [x: number, y: number, w: number, h: number];
const Card = ({ at: [x, y, w, h], r = 26, c }: { at: Box; r?: number; c?: string }) => <rect x={x} y={y} width={w} height={h} rx={r} className={c} />;
const Stats = ({ y, list }: { y: number; list: [value: ReactNode, label: string][] }) => <>{list.map(([v, l], i) => <g key={l} transform={`translate(${78 + i * 117} ${y})`} className="mid">{typeof v === "string" ? <text className="big">{v}</text> : v}<text y="30" className="dim">{l}</text></g>)}</>;
const Bar = ({ y, part = 1 }: { y: number; part?: number }) => <><rect x="46" y={y} width="298" height="8" rx="4" className="c3" /><rect x="46" y={y} width={298 * part} height="8" rx="4" className="grow lit" /></>;
/** The marker on the map, from above. Its nose is up. */
const Car = ({ at }: { at: string }) => <g transform={at}><rect x="-25" y="-46" width="50" height="94" rx="13" className="lit" /><path d="M-19-17Q0-27 19-17L15-4H-15zM-15 24H15L18 36Q0 41-18 36z" className="glass" /><rect x="-15" y="-3" width="30" height="26" rx="5" className="roof" /><path d="M-20-44h11M9-44h11" className="lamps" /><path d="M-20 46h11M9 46h11" className="brakes" /></g>;

// Four corners of land with a border each. The numbers are how far each corner is off the grid.
const off = [[0, 0], [14, -8], [-16, 6], [0, 0], [0, 10], [-18, -14], [12, 16], [0, -8], [0, -12], [20, 8], [-14, -10], [0, 12], [0, 6], [-10, 14], [18, -12], [0, -6], [0, 0], [12, 0], [-8, 0], [0, 0]];
const corner = (c: number, r: number) => { const [x, y] = off[r * 4 + c]; return `${c * 130 + x} ${130 + r * 122 + y}`; };
const towns = Array.from({ length: 12 }, (_, i) => { const c = i % 3, r = Math.floor(i / 3); return `M${corner(c, r)}L${corner(c + 1, r)} ${corner(c + 1, r + 1)} ${corner(c, r + 1)}z`; });
/** The towns that fill in, in the order in which they do. */
const filled = [7, 4, 5, 8, 10, 1, 3];
const names: [x: number, y: number, t: string][] = [[196, 324, "Longway"], [325, 330, "Detour"], [193, 446, "Nowhere"], [66, 320, "Dirt Rd"], [196, 206, "Left Turn"]];
/** One lap, cut at the corners. The color of each piece is how fast it was. */
const lap: [d: string, speed: number][] = [["M88 604V544", 0], ["M88 544V470", 1], ["M88 470L150 420", 2], ["M150 420V372", 1], ["M150 372H214", 2], ["M214 372H272", 3], ["M272 372L312 412", 4], ["M312 412V486", 4], ["M312 486V540", 3], ["M312 540H238", 2], ["M238 540V604", 1], ["M238 604H160", 2], ["M160 604H88", 0]];
const R = "M0 100V0H40a29 29 0 0 1 0 58H0M38 58 74 100";

const scenes: { id: string; title: string; sub: string; points?: ReactNode[]; more?: ReactNode; screen: ReactNode }[] = [
    {
        id: "welcome", title: "Discover the drive.", sub: "An iPhone app that turns the roads you already drive into something you collect.",
        screen: <><circle cx="195" cy="262" r="160" className="c0" /><circle cx="195" cy="262" r="124" className="c1" /><Card at={[118, 185, 154, 154]} r={38} c="ink" />
            <g transform="translate(159 212)"><path d={R} className="r" /><path d={R} className="r-dash" /></g>
            <g className="mid"><text x="195" y="494" className="huge">RoamArc</text><text x="195" y="536">Discover the drive.</text></g>
            <Card at={[24, 574, 342, 136]} c="c1" /><text x="50" y="628" className="b">Make every turn count</text><text x="50" y="676" className="b">Fill your passport</text>
            <Card at={[24, 734, 342, 76]} r={38} c="white" /><text x="195" y="781" className="mid on">Let&apos;s explore</text></>,
    },
    {
        id: "drive", title: "Every road counts.", sub: "Start a drive and forget about it. New roads light up as you go.",
        points: ["Exploration mode collects roads as you go.", "Speedrun mode times a free drive or a saved route.", "Live Activity on the lock screen and in CarPlay."],
        screen: <><rect width="390" height="844" className="land" />
            <g data-move=""><path d="M54-640h116v104H54zM222 20h92v96h-92zM60 470h112v90H60z" className="park" /><path d="M38-740V900M330-740V900M-10-660H400M-10-392H400M-10-250H400M-10 0H400M-10 292H400M-10 590H400" className="lane" /><path d="M-10-520H400M-10-120 195-60H400M-10 136H400M-10 446H400M-10 700H400" className="lane two" /><path d="M195-740V900" className="lane main" /></g>
            <path d="M195 420V844" className="way" /><Car at="translate(195 430)" />
            <g data-pop=""><Card at={[92, 300, 206, 58]} r={29} c="lit" /><text x="195" y="338" className="mid on">+1 new road</text></g>
            <Card at={[16, 62, 358, 88]} c="pane" /><text x="42" y="116" className="b">Exploration</text><text x="296" y="118" className="big lit end">29</text><text x="304" y="117" className="dim">mph</text>
            <Card at={[16, 604, 358, 224]} r={34} c="pane" /><Stats y={666} list={[[<g key="n" className="lit"><text className="big" data-no="">0</text><text className="big" data-yes="">1</text></g>, "new roads"], ["0.7", "miles"], ["24.1", "avg mph"]]} />
            <Card at={[34, 730, 322, 78]} r={28} c="lit" /><text x="195" y="778" className="mid on">Finish drive</text></>,
    },
    {
        id: "heatmap", title: "Watch it draw.", sub: "Every drive comes back as a map you can replay, colored by speed.",
        points: [<>Replay a trip at up to <span data-count="">64×</span> with speed and distance.</>, "Name, search, and favorite your drives."],
        screen: <><text x="24" y="116" className="head">Evening explorer</text><Card at={[24, 142, 342, 104]} c="c1" /><g className="less"><Stats y={188} list={[["0.8", "miles"], ["14.8", "avg mph"], ["3m 18s", "elapsed"]]} /></g>
            <Card at={[24, 262, 342, 54]} r={27} c="c1" /><Card at={[29, 267, 196, 44]} r={22} c="c3" /><g className="mid small"><text x="127" y="296">Speed heatmap</text><text x="296" y="296">Route</text></g>
            <Card at={[24, 332, 342, 312]} c="land" /><path d="M24 372H366M24 420H366M24 540H366M24 604H366M88 332V644M150 332V644M238 332V644M312 332V644M24 520 150 420 214 332" className="lane fine" />
            {lap.map(([d, speed]) => <path key={d} d={d} className={`run s${speed}`} data-part="" />)}<circle cx="88" cy="604" r="13" className="start" />
            <g>{[0, 1, 2, 3, 4].map(i => <rect key={i} x={24 + i * 68.4} y="668" width="68.4" height="10" className={`s${i} full`} />)}</g><text x="24" y="710" className="dim">slow</text><text x="195" y="710" className="dim mid">drive speed</text><text x="366" y="710" className="dim end">fast</text>
            <path d="M24 804H60V786H92V758H140V742H172V764H214V738H262V752H296V780H330V804H366" className="graph" /></>,
    },
    {
        id: "regions", title: "Fill in the map.", sub: "Towns, counties, states. See how much of each one you've actually driven.",
        points: ["Real towns and townships from Census boundaries.", "A town's percentage only shows once every road in it is loaded.", "A passport for towns, counties, states, parks, and byways."],
        screen: <><rect y="120" width="390" height="724" className="land" />{towns.map((d, i) => <path key={d} d={d} className="town" data-n={i} />)}{filled.map(i => <path key={i} d={towns[i]} className="lit wash" data-part="" />)}<path d={towns.join("")} className="border" /><g className="mid small b">{names.map(([x, y, t]) => <text key={t} x={x} y={y}>{t}</text>)}</g>
            <rect width="390" height="132" className="ink" /><text x="24" y="112" className="head">Regions</text>
            <Card at={[16, 640, 358, 178]} r={34} c="pane" /><text x="42" y="696" className="b">Your collection</text><text x="348" y="696" className="end b lit">50 roads</text><path d="M42 726H348" className="rule" /><text x="42" y="776">State passport</text><path d="m336 758 11 11-11 11" className="go-on" /></>,
    },
    {
        id: "badges", title: "Earn the long way.", sub: "Badges and quests for taking the road you haven't.",
        points: ["39 badges, weekly challenges, and yearly recaps."],
        screen: <><text x="24" y="116" className="head">8 / 39 badges</text>
            <Card at={[24, 146, 342, 176]} c="c1" /><text x="46" y="188" className="dim">Next achievement</text><text x="46" y="226" className="b">A day of discovery</text><Bar y={250} part={0.72} /><text x="46" y="296" className="dim">18 of 25 roads in one drive</text>
            <Card at={[24, 338, 342, 144]} c="c1" /><text x="46" y="384" className="b">October quest</text><Bar y={408} /><text x="46" y="454" className="dim">50 of 50 new roads this month</text>
            {["First contact", "Off the beaten path", "Side-street scout"].map((t, i) => <g key={t} transform={`translate(0 ${498 + i * 110})`}><Card at={[24, 0, 342, 96]} c="c1" /><g data-part=""><circle cx="70" cy="48" r="23" className="lit" /><path d="m59 48 8 8 14-15" className="check" /></g><text x="110" y="42" className="b">{t}</text><text x="110" y="72" className="dim">Earned</text></g>)}</>,
    },
    {
        id: "garage", title: "Bring your ride.", sub: "Your cars, your stats, your skin. Drives are private until you share them.",
        points: ["Add your cars. Each drive counts toward its mileage.", "System, light, dark, OLED, and six skins.", "Game Center leaderboards for unique roads."],
        more: <div className="pick" id="skins" role="group" aria-label="Pick a skin for the phone" hidden>{["Retro arcade", "Modern mint", "Glacier", "Nebula", "Sunset", "Forest"].map((s, i) => <button key={s} type="button" data-skin={s.split(" ").at(-1)!.toLowerCase()} aria-pressed={!i}>{s}</button>)}</div>,
        screen: <><text x="24" y="116" className="head">Garage</text><Card at={[24, 146, 342, 480]} c="c1" /><text x="48" y="194" className="b">Your ride</text><text x="342" y="194" className="dim end">2 in garage</text><ellipse cx="195" cy="330" rx="116" ry="104" className="c0" /><Car at="translate(195 330) scale(1.9)" />
            <text x="48" y="486" className="big">Weekend car</text><Card at={[46, 520, 298, 80]} r={30} c="white" /><text x="195" y="569" className="mid on">Open my garage</text>
            <Card at={[24, 646, 342, 164]} c="c1" /><text x="48" y="694" className="dim">Skin</text>{["Retro arcade", "Modern mint", "Glacier", "Nebula", "Sunset", "Forest"].map((s, i) => <g key={s}><text x="48" y="734" className={i ? "b name" : "b name now"}>{s}</text><rect x={48 + i * 50} y="762" width="42" height="14" rx="7" className={`k${i}`} /></g>)}</>,
    },
];

/** My truck from above, nose down, as it drives down the page. */
const Truck = () => <svg viewBox="0 0 44 100" className="truck"><path d="M4 16h4v18H4zM36 16h4v18h-4zM4 68h4v18H4zM36 68h4v18h-4z" className="tire" /><path d="M7 8Q7 3 12 3H32Q37 3 37 8L38 84Q37 95 22 97 7 95 6 84z" className="paint" /><path d="M11 7H33V31H11z" className="bed" /><path d="M15 9V29M20 9V29M24 9V29M29 9V29" className="ribs" /><path d="M10 34H34L33 58H11z" className="cab" /><path d="M11 58H33L36 67Q22 72 8 67z" className="pane" /><path d="M14 72Q22 75 30 72L29 88Q22 90 15 88z" className="hood" /><path d="M11 24H33M11 32H33M11 40H33M11 48H33M11 56H33M11 22V58M33 22V58" className="rack" /><path d="M9 89l6 3M35 89l-6 3" className="lights" /></svg>;

export function Film() {
    return <Fig n={1} title="One drive, six stops" note="drawn from the app, on made-up roads"><div className="film" id="film">
        {/* What is on the phone is in the words beside it, too. */}
        <div className="stand" aria-hidden="true" data-count=""><div className="phone" id="phone">{scenes.map((s, i) => <svg key={s.id} viewBox="0 0 390 844" className={i ? "screen" : "screen on"} data-screen={s.id}>{s.screen}</svg>)}<i className="isle" /></div></div>
        <div className="way-down" aria-hidden="true"><div className="ride" id="ride"><Truck /></div></div>
        <ol className="stops">{scenes.map(s => <li key={s.id} data-stop={s.id}><div><h3>{s.title}</h3><p>{s.sub}</p>{s.points && <ul>{s.points.map((p, i) => <li key={i}>{p}</li>)}</ul>}{s.more}</div></li>)}</ol>
    </div></Fig>;
}

/* ── What a shared drive leaves out ── */

export function Share() {
    return <Fig n={2} title="What a shared drive leaves out" note="route clipped, stats kept"><div className="share">
        <div><div className="pick" id="copy" role="group" aria-label="Which copy of the drive" hidden><button type="button" data-copy="mine" aria-pressed="false">On my phone</button><button type="button" data-copy="yours" aria-pressed="true">What you get</button></div>
            <p>Recaps can hide where a drive starts and ends. Private zones cut the route anywhere you set one, even if you drive straight through.</p><p>The original stays on your phone, untouched. Only the preview goes in the share sheet.</p></div>
        <svg viewBox="0 0 620 440" id="map" data-shows="yours" role="img" aria-label="A drive on a made-up street map. Its start, its end and the piece inside a private zone are cut out.">
            <path d="M20 250H600M20 340H600M20 190H600M20 80H600M80 20V420M200 20V420M330 20V420M450 20V420M545 20V420M20 130 200 80M330 340 545 250" className="lane fine" />
            {[[80, 340, 50], [330, 190, 58], [545, 80, 50]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} className="zone" />)}
            <path d="M80 290V250H200V190H272M388 190H450V80H495" className="route" /><path d="M80 340V290M272 190H388M495 80H545" className="route cut" /><g className="cut"><circle cx="80" cy="340" r="11" className="end-dot" /><circle cx="545" cy="80" r="11" className="end-dot" /></g>
            <g className="mid" aria-hidden="true"><g className="cut"><text x="80" y="422">Start</text><text x="545" y="162">End</text></g><g className="gone"><text x="92" y="422">Start hidden</text><text x="545" y="162">End hidden</text></g><text x="330" y="282">Private zone</text></g>
        </svg>
    </div></Fig>;
}
