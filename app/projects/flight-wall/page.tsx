import { Hub, hubMeta } from "../hub";
import { Path, Sign } from "../parts/flight-wall";

export const metadata = hubMeta("flight-wall");

export default function FlightWall() {
    return <Hub slug="flight-wall" object={<Sign />} main={["From antenna to wall", "#path"]} wide
        own={[{ id: "path", title: "Antenna to wall.", body: <Path />, figs: 2 }]} links={[["The attack map it draws from", "/attacks/"]]}
        script="hub-flight-wall-ui" css="hub-flight-wall" scene="hub/flight-wall" />;
}
