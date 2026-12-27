import { Channel } from "../parts/hambot";
import { Hub, hubMeta } from "../hub";
import { Hint } from "../../ui/hint";
import { Pic } from "../../ui/pic";

export const metadata = hubMeta("hambot");

export default function HamBot() {
    return <Hub slug="hambot" object={<><Pic name="hub/still-hambot" phone={900} alt="Clover, my orange and white cat, as a thick cut-out on a small stand with her name on it." first /><p className="pet"><Hint>Clover runs the place. Pet the cat.</Hint></p></>}
        own={[{ id: "house", title: "Everything reports here.", lead: "Everyone at home uses it for chores and the cat's litter box. I use it to patch my VMs, approve AI requests, and get security alerts before stuff breaks.", body: <Channel /> }]} main={["What happened today?", "#house"]}
        script="hub-hambot-ui" css="hub-hambot" scene="hub/hambot" />;
}
