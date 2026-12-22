import type { ReactNode } from "react";
import { profile } from "../../lib/profile";
import { Clock } from "./clock";
import { A } from "./link";

/** The links and the last line. Home puts them under the card, and all other pages put them in <Footer />. */
export function Foot({ children }: { children?: ReactNode }) {
    return <>
        <div className="foot"><a href="/contact/">Contact me</a><A href={profile.github}>GitHub</A><A href={profile.linkedin}>LinkedIn</A><A href={profile.chipnuke}>Chipnuke</A><Clock /></div>
        <p className="sign">{profile.name} · {profile.location} · {profile.callsign}</p>
        <p className="sign">Self-hosted on Raskal. Pushed to GitHub, deployed by a bot.{children && <> {children}</>}</p>
    </>;
}

/** `dark` goes under a page that ends in the slant of its opening, so that the black goes on. */
export function Footer({ dark = false }: { dark?: boolean }) { return <footer className={dark ? "k end" : "o end"}><div className="copy"><Foot /></div></footer>; }
