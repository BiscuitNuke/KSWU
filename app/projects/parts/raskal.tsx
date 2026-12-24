import { Fig } from "../../ui/fig";
import { Hint } from "../../ui/hint";
import { Pic } from "../../ui/pic";

/** The five of the VMs on N2 that this page talks about, from the top of the stack down. The others stay without a name. */
export const vms: [name: string, fact: string][] = [["Gateway", "TLS ends here"], ["Authentik", "asks who you are"], ["GitLab", "behind the login"], ["Docker host", "you are here"], ["Game server", "can't talk back in"]];

/** One request, from the coffee shop to GitLab. */
const hops: { id: string; name: string; text: string }[] = [
    { id: "dns", name: "DNS", text: "The GitLab name resolves to my one public IP." },
    { id: "edge", name: "Edge", text: "Only HTTPS gets in. The router hands it to the gateway in the DMZ." },
    { id: "caddy", name: "Caddy", text: "TLS ends here. HSTS and security headers go on. No session yet, so…" },
    { id: "authentik", name: "Authentik", text: "…forward auth bounces me to sign in. YubiKey, nothing else." },
    { id: "oidc", name: "OIDC", text: "Authentik signs a token. GitLab checks the signature and the redirect URI, exactly." },
    { id: "gitlab", name: "GitLab", text: "I'm in. GitLab only ever sees traffic from the gateway." },
];
/** What the labels in the picture say, and the rest of the map in words. */
const labels: [id: string, name: string, fact?: string][] = [["laptop", "Coffee shop", "you, probably"], ["edge", "Edge", "UDM Pro Max"], ["gateway", "Gateway", "Caddy"], ["authentik", "Authentik"], ["gitlab", "GitLab"], ["docker", "Docker host", "you are here"], ["games", "Game server"], ["house", "HamLab", "the house"]];
const map: [string, string][] = [
    ["On the Docker host", "ksw.dev, HamBot, pricewatch, Grafana, Jellyfin"],
    ["In the house", "vSphere HA, TrueNAS, AD + PKI, Wazuh, Flight Wall"],
    ["Deploys", "GitHub Actions, GHCR, Dockhand"],
];

export function Hop() {
    return <Fig n={1} title="The system map" note="simplified for the public"><div className="hops">
        <div><div className="pick" id="pick" role="group" aria-label="Pick a hop" hidden>{hops.map((h, i) => <button key={h.id} type="button" data-hop={h.id} aria-label={h.name} aria-pressed={!i}><i aria-hidden="true" data-count="">{i + 1}</i><span>{h.name}</span></button>)}</div>
            <ol id="said" aria-live="polite">{hops.map((h, i) => <li key={h.id} data-hop={h.id} className={i ? "mute" : undefined}><h3>{h.name}</h3><p>{h.text}</p></li>)}</ol>
            <div className="on"><button className="btn" id="next" type="button" hidden>Next hop</button><Hint>Or click a machine.</Hint></div></div>
        <div className="box"><Pic name="hub/still-hop-dns" phone={900} alt="A map: a laptop in a coffee shop, my router, the gateway, and behind it Authentik, GitLab, the Docker host with this site on it and the game server. The house hangs off the router." />
            {labels.map(([id, name, fact]) => <span key={id} data-tag={`t-${id}`} aria-hidden="true">{name}{fact && <small>{fact}</small>}</span>)}</div>
    </div>
        <dl className="map">{map.map(([where, what]) => <div key={where}><dt>{where}</dt><dd>{what}</dd></div>)}</dl><p id="lab-say" data-feed="" hidden /></Fig>;
}
