import { savedDay } from "../../../lib/day";
import { Hub, hubMeta } from "../hub";
import { Day, Follow, Pot, machines } from "../parts/honeypot";

export const metadata = hubMeta("honeypot");

export default function Honeypot() {
    return <Hub slug="honeypot" object={<Pot />} main={["See who's knocking", "/attacks/"]}
        own={[{ id: "day", title: "One day in the pot.", body: <Day /> }, { id: "one", title: "Follow one in.", body: <Follow /> }]}
        links={[["The full write-up", "/writeups/honeypot-soc/"], ["Live attack map", "/attacks/"], ["ATT&CK matrix", "/matrix/"], ["The detection rules I write", "/detections/"]]}
        script="hub-honeypot-ui" css="hub-honeypot" scene="hub/honeypot" data={{ saved: savedDay, machines }} />;
}
