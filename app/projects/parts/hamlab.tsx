import type { ReactNode } from "react";
import { Fig } from "../../ui/fig";
import { Hint } from "../../ui/hint";
import { Pic } from "../../ui/pic";

/** What runs on what, from the wall to the wall. `units` are the slots in the rack that light up. */
export const layers: { id: string; name: string; gear: string; text: ReactNode; units: number[] }[] = [
    { id: "edge", name: "Edge", gear: "UDM Pro Max", units: [2, 4], text: "The way in. Household Wi-Fi stays away from the lab." },
    { id: "core", name: "Core", gear: "Juniper EX4400 and UniFi switching", units: [5, 6, 7, 8, 9, 10], text: "Every Ethernet run in the house, pulled and terminated by me." },
    {
        id: "compute", name: "Compute", gear: "Four Dell PowerEdge EPYC hosts", units: [15, 17, 19, 21],
        text: <>The first one runs vCenter and stands alone. The middle two are the HamCluster, with vSphere HA. The fourth stands alone too<span id="parked">, and it's parked on purpose</span>. 512 GB of RAM across all four. <span id="hosts-say" /></>,
    },
    { id: "storage", name: "Storage", gear: "TrueNAS on the HL15", units: [24], text: "Two separate paths. 100 TB raw, over iSCSI with MPIO." },
    { id: "identity", name: "Identity", gear: "Active Directory, two-tier PKI, LDAPS, 802.1X", units: [6, 10, 15, 17, 19, 21], text: "The root CA is offline." },
    { id: "watch", name: "Watch", gear: "Prometheus, Loki, Grafana, Wazuh", units: [4, 6, 10, 15, 17, 19, 21, 24], text: "Monitoring that nobody checks is the same as no monitoring." },
];
/** The one that is open at first. */
export const START = "compute";

export function Layers() {
    return <Fig n={1} title="N1, what runs on what"><div className="layers">
        <div><div className="pick" id="pick" role="group" aria-label="Pick a layer" hidden>{layers.map(l => <button key={l.id} type="button" data-layer={l.id} aria-pressed={l.id === START}>{l.name}</button>)}</div>
            <div id="said" aria-live="polite">{layers.map(l => <div key={l.id} data-layer={l.id} className={l.id === START ? undefined : "mute"}><h3>{l.name}</h3><p><b>{l.gear}</b></p><p>{l.text}</p></div>)}</div>
            <p><Hint>Or click the gear.</Hint></p></div>
        <div className="box"><Pic name="home/still-n1" alt="The rack with one layer lit up." /></div>
    </div></Fig>;
}
