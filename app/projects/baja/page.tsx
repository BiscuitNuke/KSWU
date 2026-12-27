import { Hood, Sheet } from "../parts/baja";
import { Hub, hubMeta } from "../hub";

export const metadata = hubMeta("baja");

export default function Baja() {
    return <Hub slug="baja" object={<Hood />} own={[{ id: "sheet", title: "Pick a number.", body: <Sheet /> }]} main={["What's on it", "#sheet"]}
        script="hub-baja-ui" css="hub-baja" scene="hub/baja" wide />;
}
