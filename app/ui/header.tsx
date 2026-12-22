// One line, always. It measures itself and drops links in this order when there is no room: Proof or Attacks, Jobs, Work.
// The wordmark and Resume stay. The rules are in site.css, and the header test checks each width.
export function Header({ home = false }: { home?: boolean }) {
    return <nav className="bar" aria-label="Main">
        <b>{home ? "ksw.dev" : <a href="/">ksw.dev</a>}</b>
        {home ? <><a href="#proof">Proof</a><a href="#work">Work</a><a href="#jobs">Jobs</a></> : <><a href="/attacks/">Attacks</a><a href="/projects/">Work</a></>}
        <a href="/resume/">Resume</a>
    </nav>;
}
