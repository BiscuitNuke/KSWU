import { Hub, hubMeta } from "../hub";
import { Film, Phone, Share } from "../parts/roamarc";

export const metadata = hubMeta("roamarc");

export default function RoamArc() {
    return <Hub slug="roamarc" object={<Phone />} main={["Take it for a drive", "#drive"]}
        own={[{ id: "drive", title: "Take it for a drive.", lead: "Keep scrolling. That's the drive.", body: <Film /> },
            { id: "share", title: "Share the drive. Not your driveway.", name: "What a shared drive leaves out", body: <Share /> }]}
        script="hub-roamarc-ui" css="hub-roamarc" scene="hub/roamarc" />;
}
