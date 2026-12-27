import { Desk, Jobs } from "../parts/raskalai";
import { Hub, hubMeta } from "../hub";

export const metadata = hubMeta("raskalai");

export default function RaskalAI() {
    return <Hub slug="raskalai" object={<Desk />} wide own={[{ id: "job", title: "Give it a job.", body: <Jobs /> }]} main={["Give it a job", "#job"]} links={[["Take the whole desk PC apart", "/#me"]]}
        script="hub-raskalai-ui" css="hub-raskalai" scene="hub/raskalai" />;
}
