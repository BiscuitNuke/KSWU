import { built, commit } from "../../lib/build";
import { profile } from "../../lib/profile";
import { Clock } from "./clock";
import { A } from "./link";

/* The end of each page is a patch panel, as each cable in the house ends in one. A link is a port. The one to contact me has the cable in it. */
const ports: [string, string][] = [["Contact me", "/contact/"], ["Projects", "/projects/"], ["Attacks", "/attacks/"], ["Write-ups", "/writeups/"], ["Now", "/now/"], ["Resume", "/resume/"], ["GitHub", profile.github], ["LinkedIn", profile.linkedin], ["Chipnuke", profile.chipnuke]];
const date = new Date(built * 1000).toLocaleDateString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric" });

/** The port that matters: a real plug in it, with its latch, its boot and its eight contacts, and the two link lights on. */
const Port = () => <svg className="jack" viewBox="0 0 96 84" aria-hidden="true"><path d="M0 0H96V84H0Z" /><path className="hole" d="M12 75V30H28V20H36V12H60V20H68V30H84V75ZM7 7H23V16H7ZM73 7H89V16H73Z" /><path className="green" d="M9 9H21V14H9Z" /><path className="amber" d="M75 9H87V14H75Z" />
    <g className="plug"><path className="sleeve" d="M38 27L40 -13H56L58 27Z" /><path className="rib" d="M39 -4H57M39 4H57M38 12H58" /><path d="M36 34V20H60V34H75V69H21V34Z" /><path className="rib" d="M41 34V25H55V34M21 47H75" /><path className="gold" d="M26 69V55M32.3 69V55M38.6 69V55M44.9 69V55M51.1 69V55M57.4 69V55M63.7 69V55M70 69V55" /></g></svg>;

/** The panel, the clock and the last lines. Home puts them under the card, and all other pages put them in <Footer />. A page that has the time at the top leaves the clock out. */
export function Foot({ clock = true }: { clock?: boolean }) {
    return <div className="patch">
        <svg className="parts-of" aria-hidden="true"><symbol id="jack" viewBox="0 0 34 30"><path d="M0 0H34V30H0Z" /><path className="hole" d="M4 26V9H11V4H23V9H30V26Z" /><path className="pins" d="M8 26V20M11 26V20M14 26V20M17 26V20M20 26V20M23 26V20M26 26V20" /></symbol></svg>
        <div className="cord" aria-hidden="true"><i className="wire" /><i className="leg" /></div>
        <nav className="plate" aria-label="More of me">
            {[1, 2, 3, 4].map(i => <svg className="screw" viewBox="0 0 12 12" aria-hidden="true" key={i}><circle cx="6" cy="6" r="6" /><path d="M2.5 8.5L9.5 3.5" /></svg>)}
            <ul className="foot">{ports.map(([name, href], i) => <li key={name}><A href={href}>{i ? <svg className="jack" viewBox="0 0 34 30" aria-hidden="true"><use href="#jack" /><path className="plug" d="M7 24V11H12V-2H22V11H27V24Z" /></svg> : <Port />}<b>{name}</b></A></li>)}</ul>
        </nav>
        {clock && <Clock />}
        <p className="sign"><span>{`${profile.name} · ${profile.location}\u00a0· ${profile.callsign}`}</span> <span>Self-hosted on Raskal. Pushed to GitHub, deployed by a bot. <span className="nb">This copy is <code>{commit}</code>, {date}.</span></span></p>
    </div>;
}

/** `dark` goes under a page that ends in the slant of its opening, so that the black goes on. */
export function Footer({ dark = false, clock }: { dark?: boolean; clock?: boolean }) { return <footer className={dark ? "k end" : "o end"}><div className="copy"><Foot clock={clock} /></div></footer>; }
