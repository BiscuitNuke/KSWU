import { Footer } from "./ui/footer";
import { Opening } from "./ui/opening";
import { Page } from "./ui/frame";

export const metadata = { title: "Nothing here", robots: { index: false } };

const hops: [string, string][] = [["edge", "3 ms"], ["gateway", "7 ms"], ["ksw.dev", "11 ms"], ["nginx", "15 ms"], ["???", "no route"], ["* * *", "request timed out"]];

// nginx sends this page for each address that doesn't exist, with status 404. lost-ui.js writes in the path that the visitor typed.
export default function NotFound() {
    return <Page path="/404.html" script="lost-ui" sections={[["Nothing here", "#top"]]} footer={<Footer dark />}>
        <Opening className="lost"><h1>Nothing here.</h1>
            <p>Either I moved it or it never existed. The gateway let you in, though, so that part works.</p>
            <pre className="trace"><b>{"$ traceroute ksw.dev"}<span id="typed" /></b>{hops.map(([name, time], i) => <span key={name}>{`\n${i + 1} ${name.padEnd(8)} ${time}`}</span>)}<span className="end-of-line">{"\nROUTE NOT FOUND"}</span></pre>
            <div className="acts"><a className="btn" href="/">Back home</a><button className="btn two" type="button" popoverTarget="site">Open the menu</button></div>
        </Opening>
    </Page>;
}
