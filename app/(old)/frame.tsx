import "../../global.css";
import { SmoothScroll } from "./components/animate";
import { PageTransitions } from "./components/transitions";
import { themeScript } from "./components/theme";
import { Boot, Profiler } from "./components/ctos";

// What every page of the first ksw.dev needs around it. It goes away with the last of them.
export function OldFrame({ children }: { children: React.ReactNode }) {
    return <>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <SmoothScroll />
        <PageTransitions />
        <Boot />
        <Profiler />
        <a className="skip-link" href="#main">Skip to content</a>
        {children}
    </>;
}
