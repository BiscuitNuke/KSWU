import { Hop, vms } from "../parts/raskal";
import { Hub, hubMeta } from "../hub";
import { Pic } from "../../ui/pic";

export const metadata = hubMeta("raskal");

export default function Raskal() {
    return <Hub slug="raskal" object={<><Pic name="hub/still-raskal" phone={900} alt="N2, the small rack under my monitor: a gateway, a mini PC with a red N2 plate, and a KVM with a small screen on top." first />
        {vms.map(([name, fact], i) => <span key={name} data-tag={`v-${i}`} aria-hidden="true">{name}<small>{fact}</small></span>)}
        <button className="btn two" id="lid" data-late="" type="button" aria-pressed="false" hidden>Let the VMs out</button></>}
        own={[{ id: "trace", title: "Opening GitLab from a coffee shop.", name: "Six hops to GitLab", body: <Hop /> }]} main={["Follow one request", "#trace"]}
        links={[["The twelve things that broke on the way", "/writeups/one-login/"], ["Look under the box", "/#n2"]]} script="hub-raskal-ui" css="hub-raskal" scene="hub/raskal" />;
}
