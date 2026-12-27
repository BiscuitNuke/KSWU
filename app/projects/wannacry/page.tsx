import { Switch, START } from "../parts/wannacry";
import { Hub, hubMeta } from "../hub";
import { Hint } from "../../ui/hint";
import { Pic } from "../../ui/pic";

export const metadata = hubMeta("wannacry");

export default function WannaCry() {
    return <Hub slug="wannacry" object={<><Pic name="hub/still-wannacry" phone={900} alt="A padlock with four wheels, each with the sixteen signs of a hex number on it. It's shut." first /><Hint>The wheels turn. Dial what I read by hand.</Hint></>}
        own={[{ id: "switch", title: "Find the kill switch.", body: <Switch /> }]} main={["Find the kill switch", "#switch"]}
        broke="What stood out." script="hub-wannacry-ui" css="hub-wannacry" scene="hub/wannacry" data={{ start: START }} />;
}
