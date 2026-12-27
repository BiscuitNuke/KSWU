import { rack } from "../../../lib/home";
import { Layers, layers } from "../parts/hamlab";
import { Hub, hubMeta } from "../hub";
import { Pic } from "../../ui/pic";

export const metadata = hubMeta("hamlab");

export default function HamLab() {
    return <Hub slug="hamlab" object={<Pic name="hub/still-hamlab" phone={900} alt="N1, my homelab: a rack with switches, patch panels, servers and storage." first />}
        own={[{ id: "layers", title: "Pick a layer.", body: <Layers /> }]} main={["Go through the layers", "#layers"]} links={[["Take the rack apart", "/#n1"]]}
        script="hub-hamlab-ui" css="hub-hamlab" scene="hub/hamlab"
        data={{ units: rack.map(u => [u.slot, u.height, u.kind, u.name]), layers: Object.fromEntries(layers.map(l => [l.id, l.units])) }} />;
}
