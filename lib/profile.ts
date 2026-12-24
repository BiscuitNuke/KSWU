// Everything the site says about me lives here.
// Pro facts come from my resume (Nov 2026). Project facts come from the repos.
// Keep it public-safe: no internal IPs, VLAN numbers, ports, or hostnames.
export const profile = {
    name: "Kieran Wittstruck",
    email: "kieran@ksw.dev",
    location: "North Chili, NY",
    area: "Rochester, NY",         // the city that people know
    github: "https://github.com/BiscuitNuke",
    linkedin: "https://www.linkedin.com/in/kieranwittstruck/",
    chipnuke: "https://chipnuke.com",
    callsign: "K2KSW",
    focus: "SOC, security engineering & infrastructure",
};

export const experience = [
    {
        company: "RIT ITS",
        team: "Network Communications",
        role: "Network Communications Student Employee",
        dates: "Jan 2026 — now",
        note: "Network Communications Intern · May — Sep 2026",
        points: [
            "Helped roll out RIT's campus-wide Wi-Fi 7 refresh. That's 8,000+ access points, and I installed about 1,000 of them.",
            "Replaced and configured 200+ switches, with 802.1X and port security.",
        ],
    },
    {
        company: "Vital Air Services",
        team: "Norcross, GA · Hybrid",
        role: "Website Developer & IT Manager",
        dates: "Aug 2023 — now",
        note: "",
        points: ["Rebuilt the company site with HTTPS/TLS and WAF rules. I also run their mix of on-prem and cloud IT."],
    },
    {
        company: "iVue",
        team: "Cumming, GA",
        role: "System Administrator & Photographer",
        dates: "Apr — Aug 2023",
        note: "",
        points: ["Ran Windows Server and Active Directory across hybrid cloud and on-prem systems."],
    },
];

export const skills = [
    { name: "Infrastructure", tools: "ESXi / vCenter, Docker, K3s / Rancher, Windows Server, RHEL / Rocky, TrueNAS" },
    { name: "Identity & access", tools: "Authentik, OIDC, Active Directory, two-tier PKI, LDAPS, 802.1X / RADIUS" },
    { name: "Detection & monitoring", tools: "Wazuh, Prometheus, Loki, Grafana, Wireshark, incident response" },
    { name: "Networks & automation", tools: "Junos, VLANs, iptables, Caddy, TLS, Python, PowerShell, Bash, Ansible" },
];

export type Group = "security" | "infrastructure" | "software" | "hardware";

/** Something that a bot is plugged into, and what a channel gets to see of it. `ask` is for a card that waits for a yes. */
export type Plug = { id: string; name: string; what: string; cmd?: string; says: Say[] };
export type Say = { who: "bot" | "kieran"; text?: string; title?: string; lines?: string[]; ask?: { yes: [button: string, answer: string]; no: [button: string, answer: string] } };

export type Project = {
    slug: string;
    name: string;
    title: string;                // for a search result and the tab, where the name alone says too little
    kind: string;
    status: string;
    dates: string;
    summary: string;
    hook: string;                 // the line under the name
    groups: Group[];              // for the filter on /projects/
    stack: string;
    facts: { value: string; label: string }[];
    story: string[];
    did: string[];
    now: string;
    broke: string[];
    brokeTitles: string[];        // one for each line in broke, same order
    wired?: [slug: string, line: string][];   // the other projects it talks to
    photos?: { src: string; alt: string; w: number; h: number }[];
    parts?: { name: string; what: string }[];
    tools?: { name: string; phase: string; lines: string[]; note?: string }[];   // WannaCry: what each tool showed
    learned?: string[];
    day?: Plug[];                 // a sample day: what is plugged into it, in the order in which it speaks up
    sheet?: { block: [name: string, value: string][]; items: { n?: number; name: string; note: string }[] };   // a drawing with numbers, and the list of what they are
    zones?: { title: string; meta: string; zones: { name: string; note: string; items: string[] }[]; flows: { from: string; to: string; what: string; ok: boolean }[] };
};

export const projects: Project[] = [
    {
        slug: "honeypot",
        name: "Honeypot SOC",
        title: "Honeypot SOC with T-Pot and Wazuh",
        kind: "Detection & response",
        status: "Running",
        dates: "2026 — now",
        summary: "A honeypot on my home internet with a Wazuh 5 SIEM behind it, and a pipeline that turns every attack into alerts, correlation, a live map, and one malware sample a day for my sandbox.",
        hook: "About 20 fake machines on my home internet. Every attack turns into an alert, and only the logs get into the house.",
        groups: ["security"],
        stack: "T-Pot / Wazuh 5 / OpenSearch / Python / CrowdSec / CAPE / UniFi zones",
        facts: [
            { value: "~20", label: "honeypots on one sensor" },
            { value: "1", label: "port from the sensor to my servers, for the logs" },
            { value: "1/day", label: "captured sample into the malware lab" },
        ],
        story: [
            "I wanted a real SOC project instead of another lab exercise, as labs never have real attackers in them. So I put T-Pot on my home internet, gave it its own firewall zone, and built everything else around it.",
            "T-Pot runs about 20 honeypots on one VM (SSH and Telnet shells, web apps, SMB, databases, industrial protocols, printers), and Wazuh 5 collects every log they write. I also wrote a small service called attackfeed that reads Wazuh and feeds the rest: Discord alerts through HamBot, the public map on this site, my Flight Wall, a second LED wall, and a weekly write-up draft.",
            "The sensor is treated like it's already owned, as it's the most attacked thing I run. Nothing on it can open a connection into the house, and when I want a captured file, my server pulls it through an account that can only list files and send one by hash.",
            "Overall, it went from an empty VM to a working detection pipeline in one day, and the first real scanners showed up within minutes of the ports opening.",
        ],
        did: [
            "Isolated the sensor in its own zone with no route into the house except one port for the logs, then proved it from the box itself (every other internal address times out).",
            "Limited egress to web updates and the SIEM, and added a block for everything else after a test showed a non-web port still open. Upload is also capped at 20 Mbps, so a bot that lands there can't be much use to anyone.",
            "Deployed Wazuh 5 and mapped the honeypot logs: successful logins on the fake shell, typed commands, downloads, brute-force bursts, and industrial protocol hits, all MITRE-tagged.",
            "Wrote attackfeed (Python, aiohttp, SQLite). It reads the indexer with a read-only user and a pinned certificate, keeps 30 days of history, and serves separate feeds for HamBot, the walls, CrowdSec and this site.",
            "Alerting to Discord: high and critical post at once, medium is batched every 15 minutes, and there's a cap of 30 posts an hour, so a busy night doesn't bury the channel.",
            "Correlation: every 2 minutes, attackfeed checks my real servers' logs for addresses that hit the honeypot. A match is a high alert, once per address and host every 6 hours.",
            "A blocklist feed for CrowdSec on the gateway, running in report-only mode for a week before it blocks anything.",
            "A public map that only gets country, attack type, and time, 5 minutes late. Passwords only show if 5 or more different sources tried them, so nothing personal leaks.",
            "One new captured file a night goes into triage, Ghidra and a CAPE detonation, with the report kept local.",
            "Built a Raskal SOC dashboard in Wazuh: honeypot activity by log, findings by level, MITRE techniques, top rules, attacker IPs, and events per real host.",
        ],
        now: "Running every day. Every real server has a Wazuh agent now, so correlation has more to look at. Next is turning the blocklist from report-only to blocking once a week of data says it's safe.",
        broke: [
            "The first version was written for Wazuh 4. Wazuh 5 changed the ports, index names and field names, so the reader had to be redone.",
            "The agent couldn't connect for a while, as Wazuh 5 agents use one new port and the firewall was still open on the old ones.",
            "UniFi only takes 15 ports per forward and no port can be in two rules. The sensor listens on about 50, so that took 5 rules (and one fix for a port I had in two of them).",
            "Only Cowrie had its own decoder, so a dashboard filter by integration hid every other honeypot. Filtering by the T-Pot log path fixed it.",
            "The live map sat empty most of the time, as real traffic comes in bursts. Then one loud scanner filled the whole feed in 25 minutes. The map now loops through a spread-out sample of the last 24 hours.",
        ],
        brokeTitles: ["Written for the wrong version", "The agent couldn't get in", "15 ports a rule, about 50 to open", "One filter hid the rest", "One loud scanner filled the map"],
        wired: [["raskal", "Everything it writes lands there."], ["hambot", "Posts the alerts."], ["raskalai", "Takes one sample a night."], ["flight-wall", "Shows the attacks when the sky's quiet."]],
        parts: [
            { name: "T-Pot sensor", what: "About 20 honeypots in an isolated zone" },
            { name: "Wazuh 5", what: "Collects and decodes every log, raises MITRE-tagged findings" },
            { name: "attackfeed", what: "Reads Wazuh, keeps history, correlates, serves feeds" },
            { name: "HamBot", what: "Discord alerts, digests and /attacker lookups" },
            { name: "CrowdSec", what: "Blocklist on the gateway, report-only for now" },
            { name: "ksw.dev and LED walls", what: "Delayed, country-level public view" },
            { name: "CAPE lab", what: "One captured sample a night" },
        ],
        learned: [
            "A honeypot is only useful with a pipeline behind it. The raw logs are noise until something correlates them with what's real.",
            "Overall, the most valuable part was treating the sensor as hostile from day one, as every design choice after that got easier.",
        ],
        zones: {"title": "Who can talk to whom", "meta": "zone firewall · tested from the sensor", "zones": [{"name": "Internet", "note": "Scanners and bots", "items": ["SSH and Telnet", "Web apps", "SMB, RDP, databases", "Industrial protocols"]}, {"name": "Honeypot zone", "note": "Treated as already owned", "items": ["T-Pot sensor", "About 20 honeypots"]}, {"name": "Raskal", "note": "My real servers", "items": ["Wazuh 5 SIEM", "attackfeed", "HamBot"]}, {"name": "Lab sandbox", "note": "Malware stays here", "items": ["Triage and Ghidra", "CAPE detonation"]}], "flows": [{"from": "Internet", "to": "Honeypot", "what": "forwarded honeypot ports only", "ok": true}, {"from": "Honeypot", "to": "Wazuh", "what": "agent traffic, one port, one address", "ok": true}, {"from": "Honeypot", "to": "Internet", "what": "web updates only", "ok": true}, {"from": "Honeypot", "to": "Internet", "what": "everything else (no using it to attack others)", "ok": false}, {"from": "Honeypot", "to": "anything in the house", "what": "every other internal address times out", "ok": false}, {"from": "Raskal server", "to": "Honeypot", "what": "pulls one sample by hash, read-only account", "ok": true}, {"from": "attackfeed", "to": "ksw.dev", "what": "country, type and time, 5 minutes late", "ok": true}]},
    },
    {
        slug: "raskal",
        name: "Raskal",
        title: "Raskal, self-hosted single sign-on",
        kind: "Identity & access",
        status: "Running",
        dates: "2026 — now",
        summary: "My own little enterprise. One passwordless login with a YubiKey in front of everything I run, a hardened gateway at the edge, and servers that patch, back up, and report on themselves.",
        hook: "My own little enterprise. One passwordless login, a YubiKey, in front of the private stuff. This site runs on it too.",
        groups: ["security", "infrastructure"],
        stack: "Authentik / OIDC / Caddy / GitLab / Guacamole / Docker / ESXi",
        facts: [
            { value: "1", label: "login for every app" },
            { value: "9", label: "VMs on one MS-01" },
            { value: "Nightly", label: "updates, backups, config commits" },
        ],
        story: [
            "I wanted to reach my stuff from anywhere without opening a pile of ports, so I built it the way a company would. Raskal is the practice run for the bigger HamLab portal, as I'd rather break things here first.",
            "Everything comes in through one gateway running Caddy. The private apps behind it need an Authentik session and a fresh YubiKey tap before they see a single request, and they only ever accept traffic from that gateway.",
            "It all runs on one Minisforum MS-01 under my monitor, with a GL.iNet Comet KVM on top for when ESXi won't answer. Overall, it's the closest thing I have to a production environment that I fully designed, and this site runs on it.",
        ],
        did: [
            "Set up Authentik as the identity provider with a passwordless flow: identify, then YubiKey. Sensitive apps also need a step-up tap every 5 minutes.",
            "Put Caddy at the edge with forward auth, ACME TLS, HSTS and security headers. GitLab, Guacamole and the game panel sign in through OIDC, and the IdP admin UI isn't reachable from outside.",
            "Split it into zones on the UDM, with every rule written as a row in form order, so the matrix I expect is the matrix I get.",
            "Locked down Docker's published ports with iptables in the DOCKER-USER chain, as Docker skips the host firewall.",
            "Internal DNS records point every public name at the right inside address, so nothing hairpins through the WAN. Public DNS is kept current by a DDNS updater.",
            "Every VM commits its own config to Git each night. A secret scan runs first, and if it finds anything, nothing gets pushed and I get a Discord ping.",
            "Self-hosted GitLab with SSO, plus a small container that mirrors my GitHub repos into it every 15 minutes.",
            "Moved this site off Vercel in November 2026. It now builds in GitHub Actions and deploys to a container behind the same gateway.",
        ],
        now: "Running every day. Next up is an SNI router so HamLab and Raskal can share one public IP without either gateway holding the other's keys.",
        broke: [
            "Docker skips the host firewall, so my published ports were wide open until I put rules in the DOCKER-USER chain.",
            "Moving this site over, the gateway couldn't reach it. A tcpdump showed SYNs with no replies, and the culprit was my own iptables chain. I fixed it in the script that builds the rules, not with a one-off.",
            "Caddy doesn't reload on docker compose up -d. You have to restart it.",
            "A new firewall zone defaulted to allowing everything toward the gateway. Two rules now limit it to DNS and NTP.",
            "A single-file bind mount kept the old config after a Git pull, so a config change now means a container restart.",
        ],
        brokeTitles: ["Docker walked past my firewall", "I blocked my own site", "Caddy didn't notice", "New zone, wide open", "The config that wouldn't change"],
        wired: [["honeypot", "Watched from here, kept away from here."], ["hambot", "Patches these servers."], ["hamlab", "The rehearsal for its portal."]],
        parts: [
            { name: "Internet", what: "Only the ports I chose" },
            { name: "Caddy gateway", what: "TLS, headers and forward auth in the DMZ" },
            { name: "Authentik", what: "Passwordless login with a YubiKey and step-up" },
            { name: "Apps", what: "GitLab, VS Code, remote desktop, game panel, AI portal" },
            { name: "Docker host", what: "This site, HamBot and the monitoring stack" },
            { name: "Nightly jobs", what: "Patches, backups and config commits" },
        ],
        learned: [
            "Identity is the real perimeter. Once every app sits behind one login, adding a new one is a 10-minute job instead of a new attack surface.",
            "Overall, writing every firewall rule down before clicking it saved me more time than any tool did.",
        ],
        zones: {"title": "The zones", "meta": "UDM zone firewall", "zones": [{"name": "Internet", "note": "Only what I forward", "items": ["HTTPS to the gateway", "Minecraft to the game server"]}, {"name": "DMZ", "note": "The only thing facing out", "items": ["Caddy gateway", "Guacamole"]}, {"name": "Internal", "note": "Apps behind SSO", "items": ["Authentik", "GitLab", "Browser VS Code", "Docker host (this site)"]}, {"name": "Games", "note": "Can't talk back in", "items": ["AMP panel", "Minecraft server"]}], "flows": [{"from": "Internet", "to": "Gateway", "what": "HTTPS only", "ok": true}, {"from": "Gateway", "to": "Internal apps", "what": "only after Authentik says yes", "ok": true}, {"from": "Internet", "to": "Internal", "what": "no direct path", "ok": false}, {"from": "Games", "to": "Internal", "what": "blocked, except the SSO token exchange through the gateway", "ok": false}, {"from": "Any new zone", "to": "Gateway", "what": "DNS and NTP only (the default was allow all)", "ok": true}]},
    },
    {
        slug: "hamlab",
        name: "HamLab",
        title: "HamLab, my homelab rack",
        kind: "Infrastructure & detection",
        status: "Running",
        dates: "2024 — now",
        summary: "The rack in my house. A vSphere cluster, real storage, real identity, and real monitoring. The house runs on it, so I can't just break it whenever I want.",
        hook: "The rack in my house. The house runs on it, so I can't just break it whenever I want.",
        groups: ["security", "infrastructure"],
        stack: "ESXi / vCenter / TrueNAS / iSCSI / AD / PKI / Wazuh / Junos",
        facts: [
            { value: "512 GB", label: "RAM across four hosts" },
            { value: "100 TB", label: "raw storage" },
            { value: "2-tier", label: "PKI with an offline root" },
        ],
        story: [
            "HamLab started as a couple of boxes and a domain name, and it's grown into the house's production environment. I wired every Ethernet run in the house myself, and they all land at this rack.",
            "It's where I learn the stuff classes only talk about: clustering, storage multipathing, certificate chains, 802.1X, and keeping all of it monitored. If something breaks here, the house notices, which keeps me honest about change control.",
            "Overall, it's the reason I'm comfortable on a production network at work, as I've already made most of the mistakes at home.",
        ],
        did: [
            "Built a vSphere HA cluster on Dell PowerEdge EPYC hosts, backed by TrueNAS over iSCSI with MPIO.",
            "Stood up Active Directory and a two-tier PKI (offline root, issuing CA, and working AIA/CDP), so vCenter signs in over LDAPS.",
            "Segmented the network on a Juniper EX4400 core and a UniFi UDM Pro Max, so household Wi-Fi stays away from the lab.",
            "Run FreeRADIUS for 802.1X and Technitium for split-horizon DNS.",
            "Monitoring with Prometheus, Loki and Grafana, scraping servers, switches and storage through iDRAC, SNMPv3 and vCenter. Alertmanager sends memory, swap and target-down alerts to Discord.",
            "Moved the monitoring stack into its own Git repo with secrets kept as deployment variables, so a redeploy can't leak a password into a file.",
            "Wazuh agents across the VMs, now feeding the same SIEM as my honeypot.",
        ],
        now: "Always changing. Next is Wazuh tuning and a remote access portal using the same model as Raskal.",
        broke: [
            "iSCSI mutual CHAP kept failing with \"Invalid parameter\" from the ESXi side. One-way CHAP works, and mutual is still on the list.",
            "I swapped a PSU in the 45Drives HL15 and 3 backplane segments went dark. That one went to their support.",
            "LDAPS to vCenter wouldn't trust the cert until the PKI's AIA and CDP paths were published correctly, as both CA certs have to be reachable.",
            "On Junos, channelized subports have to be set per interface. Putting them in an interface-range block overlaps and breaks.",
            "The switch's SNMP scrape was quietly down for a week. It turned out to be a firewall rule and an auth password mismatch, both found from the switch's own \"wrong digests\" counter.",
        ],
        brokeTitles: ["\"Invalid parameter\"", "One power supply, three dark segments", "vCenter didn't trust me", "Junos wants it one at a time", "Quietly down for a week"],
        wired: [["honeypot", "Same Wazuh, very different neighbors."], ["raskal", "Where I break things first, so the house doesn't have to."], ["hambot", "Tells me before the house does."]],
        parts: [
            { name: "Edge", what: "UDM Pro Max with zone-based firewall" },
            { name: "Core", what: "Juniper EX4400 and UniFi switching" },
            { name: "Compute", what: "vSphere HA on EPYC hosts" },
            { name: "Storage", what: "TrueNAS over iSCSI with MPIO" },
            { name: "Identity", what: "AD, two-tier PKI, 802.1X" },
            { name: "Watch", what: "Prometheus, Loki, Grafana, Wazuh" },
        ],
        learned: [
            "Monitoring that nobody checks is the same as no monitoring. Every scrape target now has an alert for when it goes quiet.",
            "Overall, running the house on it forces me to plan changes like a real change window, which is the habit I wanted to build.",
        ],
        zones: {"title": "Who can talk to whom", "meta": "Juniper core · UniFi edge", "zones": [{"name": "Household", "note": "Family Wi-Fi", "items": ["Phones and laptops"]}, {"name": "IoT", "note": "Things I don't trust", "items": ["Smart home devices"]}, {"name": "Lab", "note": "The cluster", "items": ["vSphere hosts", "VMs", "AD and PKI"]}, {"name": "Storage", "note": "Two separate paths", "items": ["iSCSI path A", "iSCSI path B", "TrueNAS"]}], "flows": [{"from": "Household", "to": "Lab", "what": "kept apart", "ok": false}, {"from": "IoT", "to": "Lab", "what": "kept apart", "ok": false}, {"from": "ESXi", "to": "TrueNAS", "what": "two iSCSI paths, MPIO", "ok": true}, {"from": "Monitoring", "to": "Hosts and switches", "what": "iDRAC, SNMPv3, vCenter", "ok": true}, {"from": "Clients", "to": "Network", "what": "802.1X with FreeRADIUS", "ok": true}]},
    },
    {
        slug: "raskalai",
        name: "Raskal AI",
        title: "Raskal AI, a local AI dev stack",
        kind: "AI stack",
        status: "Running",
        dates: "2026 — now",
        summary: "My own AI dev stack. Local models on my Mac and desktop do the work first. A frontier model only gets a turn when the local ones are stuck and I tap approve on my phone.",
        hook: "Local models do the work first. The big ones only get a turn when the local ones are stuck and I tap approve on my phone.",
        groups: ["software"],
        stack: "Local models / Python router / Coding agent / gVisor / Authentik / CAPE",
        facts: [
            { value: "3", label: "machines serving models" },
            { value: "0", label: "frontier calls without my approval" },
            { value: "1", label: "portal for jobs, models and approvals" },
        ],
        story: [
            "I've been poking at language models since GPT-2. I wanted to know how far my own hardware could go before I had to pay someone else's API.",
            "So every request goes to one router. It picks a model by how hard the task looks, from a small fast one up to a 35B coder and a heavy model. Only when they try and stay unsure does it ask me, and that ask shows up as a card in Discord or on the portal.",
            "None of the machines are always on. My desktop sleeps, the aux box powers off when idle, and the Mac is a laptop. The router knows which nodes are up and routes around the rest. The hub can wake the aux box when a job needs it.",
        ],
        did: [
            "A router with tiers and automatic escalation, model-aware routing across the Mac, my desktop and a CPU box.",
            "An agent hub. Jobs run in gVisor sandboxes on an isolated VLAN, write code on a branch, and open a pull request. The sandbox never holds push credentials.",
            "An approval gate for frontier models: local-first, one scrubbed question at a time, approved by me. Usage is measured, never capped by credits.",
            "A Flow lane for unrestricted local models that can never reach a frontier provider. That block is in code, not a config switch.",
            "A reverse-engineering lane: upload a sample, it gets triaged, decompiled with Ghidra and detonated in a CAPE sandbox, then the agents write a report. The samples never leave the house.",
            "A model store that deploys pinned, hash-checked weights as pull requests, plus a daily update check.",
            "A web portal behind Authentik for jobs, models, projects and approvals.",
        ],
        now: "Running every day. My honeypot feeds it one captured sample a night, and it drafts my weekly honeypot write-up. Next is waking the desktop on demand so big jobs can use it.",
        broke: [
            "Every node being optional broke a lot of assumptions. Jobs now move to another machine when theirs goes away mid-pass.",
            "A single-file bind mount kept serving the old config after a Git pull. Now a config change means a container restart, and it's in the runbook.",
            "The disk on the Docker host hit 99% from model images. I moved containerd to the NVMe.",
            "A long Ghidra run made the runner drop the connection. Long commands now run in the background and the hub polls them.",
        ],
        brokeTitles: ["The machine left mid-job", "The config that wouldn't change, again", "99% full", "Ghidra took too long"],
        wired: [["honeypot", "Sends it one sample a night."], ["hambot", "Where the approval card shows up."], ["wannacry", "The first sample it took apart."]],
        parts: [
            { name: "Clients", what: "My Mac, a coding agent, a chat page, HamBot" },
            { name: "Router", what: "Picks a model by difficulty, routes around sleeping machines" },
            { name: "Local models", what: "Mac, my desktop, CPU box" },
            { name: "Approval gate", what: "A frontier model, only after I tap approve" },
            { name: "Agent hub", what: "Jobs in gVisor sandboxes, results as pull requests" },
            { name: "RE lane", what: "Triage, Ghidra and CAPE, local only" },
        ],
        learned: [
            "Most work doesn't need a frontier model. Making local the default, and asking before going out, cut how often I reach for one.",
            "Overall, building it taught me more about how agents and models actually behave than using any single product did.",
        ],
        zones: {"title": "The lanes", "meta": "enforced in the router", "zones": [{"name": "Main lane", "note": "Most of my work", "items": ["Local models first", "A frontier model on approval"]}, {"name": "Flow lane", "note": "Unrestricted local models", "items": ["Mac or my desktop only"]}, {"name": "RE lane", "note": "Malware jobs", "items": ["Triage, Ghidra, CAPE", "Local only"]}, {"name": "Sandboxes", "note": "Where agents run", "items": ["gVisor runners", "Isolated network"]}], "flows": [{"from": "Main lane", "to": "Frontier model", "what": "only after I tap approve", "ok": true}, {"from": "Flow lane", "to": "Frontier model", "what": "refused in code, no config switch", "ok": false}, {"from": "RE lane", "to": "Frontier model", "what": "samples never leave the house", "ok": false}, {"from": "Sandbox", "to": "GitHub", "what": "no push credentials, the runner pushes the branch", "ok": false}, {"from": "Sandbox", "to": "Internet", "what": "allowlisted proxy only", "ok": true}]},
    },
    {
        slug: "wannacry",
        name: "WannaCry",
        title: "WannaCry, reverse engineered",
        kind: "Malware analysis",
        status: "Done",
        dates: "CSEC 202",
        summary: "I took WannaCry apart for my reverse engineering final, both statically and dynamically, down to the x86.",
        hook: "I took it apart for my reverse engineering final, down to the x86.",
        groups: ["security"],
        stack: "IDA / x32dbg / x86 assembly",
        facts: [
            { value: "4", label: "analysis phases" },
            { value: "x86", label: "read by hand" },
            { value: "2017", label: "the outbreak it came from" },
        ],
        story: [
            "This was my CSEC 202 final. Reading about ransomware is one thing. Stepping through it in a debugger is another.",
        ],
        did: [
            "Basic static analysis: strings, imports, and resources.",
            "Advanced static analysis in IDA, working through the disassembly.",
            "Basic and advanced dynamic analysis in x32dbg, watching what it actually does when it runs.",
        ],
        now: "Done. The report isn't public, and I'm not claiming any new research here. It's coursework.",
        broke: [
            "The kill-switch domain is sitting right there in the strings. Static analysis gets it before anything runs.",
            "Dynamic analysis only works in a box that can't reach anything, with a snapshot to roll back to.",
        ],
        brokeTitles: ["It's right there in the strings", "Only in a sealed box"],
        wired: [["raskalai", "Has a lane for this now."]],
        // What the tools showed about the kill switch. It explains the analysis: only the four lines of the check are in here, and the domain stays text.
        tools: [
            { name: "Strings", phase: "Basic static", lines: ["strings -n 8 wannacry.exe | grep -i http", "http://www.iuqerfsodp9ifjaposdfjhgosurijfaewrwergwea.com"], note: "One very long, very fake-looking domain. Hold that thought." },
            { name: "Imports", phase: "Basic static", lines: ["WININET.dll: InternetOpenA, InternetOpenUrlA", "ADVAPI32.dll: CreateServiceA, CryptAcquireContextA"] },
            { name: "IDA", phase: "Advanced static", lines: ["Kill-switch domain answers?", "Yes: Exit quietly.", "No: Encrypt files, drop the ransom note. Scan SMB 445 and spread with EternalBlue.", "call    ds:InternetOpenUrlA", "mov     edi, eax", "test    edi, edi", "jnz     short exit_quietly"], note: "The famous part." },
            { name: "x32dbg", phase: "Basic and advanced dynamic", lines: ["Break on InternetOpenUrlA.", "Run. It stops, and the URL is the kill-switch domain.", "Set EAX = 1 (pretend it resolved).", "The process exits. Nothing encrypted. Snapshot restored."], note: "It thought the domain answered, so it quit." },
        ],
        learned: [
            "Stepping through ransomware in a debugger made the kill switch and the SMB spreading code click in a way reading about it never did.",
            "Overall, it's why I built a reverse-engineering lane into my AI stack, and WannaCry was the first sample I ran through it.",
        ],
    },
    {
        slug: "hambot",
        name: "HamBot",
        title: "HamBot, a Discord bot for the house",
        kind: "Automation & ops",
        status: "Running",
        dates: "2026 — now",
        summary: "A Discord bot for the house. Everyone at home uses it for chores and the cat's litter box. I use it to patch my VMs, approve AI requests, and get security alerts before stuff breaks.",
        hook: "A Discord bot for the house. It runs the chores, the cat's litter box and my server patches.",
        groups: ["infrastructure"],
        stack: "Python / discord.py / Docker / GitHub Actions / GHCR / Dockhand",
        facts: [
            { value: "20", label: "modules" },
            { value: "15 min", label: "from push to running" },
            { value: "0", label: "third-party alert services" },
        ],
        story: [
            "This started as 2 webhooks: a morning cyber briefing and a ping when the Litter-Robot drawer got full. Now it's the house's control panel and my ops console.",
            "There's one rule: nothing leaves my server. No hosted price trackers or alert services, as I'd rather build it and run it myself than hand my data to someone else.",
            "Overall, it's become the place where all my projects meet, as the honeypot, the Flight Wall, the AI stack and the servers all report through it.",
        ],
        did: [
            "Each bot runs in its own container. GitHub Actions builds only what changed and pins the image, and Dockhand sees the commit and swaps just that container (about 15 minutes from push to running).",
            "Wrote /update and /ops, which patch, snapshot and reboot my Raskal VMs over SSH. Each VM only accepts a fixed set of commands from HamBot's key.",
            "A security module for the honeypot: high and critical alerts at once, batched medium alerts, a morning digest, /attacker lookups with defanged output, and controls for the LED attack wall.",
            "Approval cards for my AI stack, so a frontier model only gets a question after I tap approve.",
            "Built pricewatch, a headless-browser price tracker, as its own container instead of signing up for a service.",
            "Morning and night digests: weather and SPC risk, power use from the Emporia monitor, chores, packages, and the litter box.",
            "Reads the Flight Wall's API for rare and military aircraft alerts.",
        ],
        now: "Running. I keep adding modules when the house (or another project) asks for something.",
        broke: [
            "GitLab CE can't pull-mirror, as that's a paid feature. So I wrote a small container that pushes copies from GitHub every 15 minutes.",
            "The Litter-Robot carbon filter reset kept getting stuck, so I pulled the feature instead of shipping something flaky.",
            "Letting a bot reboot servers is scary. Each VM only takes a fixed list of verbs from HamBot's key, so a bad command can't become a shell.",
            "Attacker text in alerts could break Discord formatting (or ping people), so every attacker string is escaped and every IP and URL is defanged.",
        ],
        brokeTitles: ["Mirrors cost money", "The reset that kept sticking", "A bot that can reboot servers", "Attackers can type too"],
        parts: [
            { name: "Sources", what: "Honeypot, servers, Flight Wall, AI stack, sensors" },
            { name: "HamBot modules", what: "About 20, each in its own container" },
            { name: "Discord", what: "Topics for security, infra and the house" },
            { name: "Actions", what: "Patch, snapshot, reboot, approve" },
        ],
        // The numbers are the ones of the sample day that this page always had. The address is one of those that are set aside for examples.
        day: [
            { id: "house", name: "The house", cmd: "/digest", what: "Morning and night: weather, SPC risk, power use, chores and packages.", says: [{ who: "bot", title: "Morning digest", lines: ["Clear, 28°F to 41°F. No SPC risk.", "House used 31 kWh yesterday.", "2 chores due. 1 package out for delivery."] }] },
            { id: "raskal", name: "Raskal", cmd: "/update", what: "Patch, snapshot and reboot my VMs, from a fixed list.", says: [{ who: "kieran", text: "/update raskal" }, { who: "bot", title: "Patching 6 VMs", lines: ["Snapshot. Patch. Reboot.", "6 of 6 healthy, in 4m 12s."] }] },
            { id: "litter", name: "Litter-Robot", cmd: "/litter status", what: "Pings when the drawer gets full.", says: [{ who: "bot", title: "Litter box", lines: ["Drawer is 90% full. Someone's turn: check /chores"] }, { who: "kieran", text: "/chores done litter" }, { who: "bot", text: "Logged." }] },
            { id: "pricewatch", name: "pricewatch", cmd: "/price add", what: "My own price tracker, in its own container.", says: [{ who: "bot", title: "Price drop", lines: ["Something on my list got cheaper."] }] },
            { id: "honeypot", name: "Honeypot", cmd: "/attacker", what: "High and critical alerts at once, medium ones in batches.", says: [{ who: "bot", title: "High alert", lines: ["203[.]0[.]113[.]7 hit the honeypot, and now it's in my real servers' logs."] }] },
            { id: "raskalai", name: "Raskal AI", what: "A frontier model only gets a question after I tap approve.", says: [{ who: "bot", title: "Send one question out?", lines: ["The local models are stuck."], ask: { yes: ["Approve", "Sent. One question, scrubbed first."], no: ["Not this time", "Fine. It stays in the house."] } }] },
            { id: "flights", name: "Flight Wall", cmd: "/flights now", what: "Rare and military aircraft over the house.", says: [{ who: "bot", title: "Rare aircraft overhead", lines: ["C-17A, 29,000 ft, heading east."] }] },
        ],
        wired: [["honeypot", "Its alerts come out here."], ["raskal", "The servers it patches and reboots."], ["hamlab", "I hear it here first when something's off."], ["raskalai", "Asks here before a question leaves the house."], ["flight-wall", "Tells it when something rare flies over."]],
        learned: [
            "A bot with server access needs the same thinking as any other privileged account: least privilege and a fixed command list.",
            "Overall, building small modules that each do one thing has kept it maintainable, even at 20 of them.",
        ],
    },
    {
        slug: "flight-wall",
        name: "Flight Wall",
        title: "Flight Wall, an ADS-B LED sign",
        kind: "Hardware & radio",
        status: "On the wall",
        dates: "2026",
        summary: "An LED sign in my room that shows the planes flying over the house, decoded live by my own ADS-B receiver. It also shows my honeypot's attacks when the sky is quiet, and it dims itself at night because I sleep in there.",
        hook: "An LED sign in my room that shows the planes over the house, heard by my own antenna.",
        groups: ["hardware"],
        stack: "Raspberry Pi 4 / RTL-SDR / readsb / Python / HUB75 matrix",
        facts: [
            { value: "~100 nm", label: "range, up from 5" },
            { value: "256×64", label: "LED pixels" },
            { value: "1 min", label: "from git push to the wall" },
        ],
        story: [
            "I wanted something on my wall that was actually live. A USB SDR, a 1090 MHz filter, and an antenna jammed between my window and the screen got me about 100 nautical miles of planes.",
            "The Pi doesn't take SSH from outside. It pulls main from GitHub every minute and deploys itself, and if a commit doesn't compile, it rolls back and never tries that one again.",
            "When nothing interesting is overhead, it cycles idle pages, and one of them is a live map of attacks on my honeypot, drawn from the attacker's country to Rochester.",
            "Overall, it's the project people actually notice when they walk into my room, which is a nice change from servers nobody sees.",
        ],
        did: [
            "Soldered the GPIO 4 to 18 jumper for hardware PWM. Flicker gone, about 176 Hz refresh.",
            "Wrote the board: airliners first, rare types highlighted, overhead alerts, distance and direction, logos and themes.",
            "Lookups cached on disk first (adsbdb, AeroAPI and photos), so a slow API never stalls the panel.",
            "Presence detection: it signs off when the devices I watch have no network traffic, using UniFi client rates.",
            "A web control page with a live mirror of the panels, a map, stats and a PIN lock.",
            "Self-deploy, daily backups to a Git branch, a network watchdog, and status reports pushed back to the repo.",
            "A honeypot attack-map idle page that only shows when the feed answers, and gets country and attack type only.",
            "Feeds Flightradar24, and sends rare and military aircraft alerts through HamBot.",
        ],
        now: "On the wall and running. The 3D-printed mount is still on version 2, and a second wall for the honeypot is waiting on parts.",
        broke: [
            "The stock whip antenna got about 5 nm, and max gain gave zero messages. A real 1090 antenna in the window fixed it.",
            "The logo flickered at about 60 Hz until I soldered the PWM jumper.",
            "Under systemd there's no HOME, so git threw \"dubious ownership\" and the updater kept retrying a bad commit every minute.",
            "The Pi dropped off Wi-Fi at night, so it got a watchdog that restarts Wi-Fi, then reboots.",
            "A smoke test on a fake panel caught a crash that py_compile missed. Now it runs before every push.",
        ],
        brokeTitles: ["Five nautical miles of range", "Flicker at 60 Hz", "No HOME, no updates", "It fell off Wi-Fi at night", "The crash the checker missed"],
        wired: [["hambot", "Tells me when something rare flies over."], ["honeypot", "Fills the board when nobody's flying."]],
        parts: [
            { name: "Antenna and SDR", what: "1090 MHz, filtered, in the window" },
            { name: "readsb", what: "Decodes ADS-B on the Pi" },
            { name: "Board", what: "Python on a 256x64 HUB75 panel" },
            { name: "Lookups", what: "Cached aircraft, routes and photos" },
            { name: "Control page", what: "Live mirror, map, stats" },
            { name: "GitHub", what: "Self-deploy every minute with rollback" },
        ],
        learned: [
            "Hardware fails in ways software tests don't catch, so the smoke test runs against a fake panel before anything reaches the wall.",
            "Overall, a device that updates itself needs a way to refuse a bad update, as I won't always be home to fix it.",
        ],
    },
    {
        slug: "roamarc",
        name: "RoamArc",
        title: "RoamArc, an iPhone app for exploring roads",
        kind: "iOS app",
        status: "In progress",
        dates: "2026 — now",
        summary: "An iPhone app that turns driving into exploring. It tracks the roads you've actually driven, the towns you've covered, and gives you a reason to take the long way home.",
        hook: "An iPhone app that gives you a reason to take the long way home.",
        groups: ["software"],
        stack: "Swift / SwiftUI / MapKit / ActivityKit / Live Activities",
        facts: [
            { value: "0", label: "third-party packages" },
            { value: "39", label: "badges to earn" },
            { value: "4", label: "tabs: Drive, Explore, Roadbook, Garage" },
        ],
        story: [
            "I road trip a lot. I drove Rochester to Spokane on I-90. I wanted an app that cared about where I'd been, not just where I'm going.",
            "A road only counts once you've actually moved along it. Driving through an intersection doesn't count. Getting that right took most of the work.",
            "Road data comes straight from the Census Bureau's TIGER service, and towns are real Census boundaries. No API keys, no accounts, no third-party code.",
        ],
        did: [
            "Road discovery from GPS movement, with nearby ambiguous roads held back so you can't get credit by accident.",
            "Drive recaps, town and state progress, badges, and NPS site details.",
            "Live Activities on the lock screen and in CarPlay's dashboard, including pause, finish, and delayed-GPS states.",
            "GPX import, private zones, and hidden endpoints so a shared recap doesn't give away where you live.",
            "Walking detection that pauses recording when you get out of the car, so a gas station stop doesn't count as a road.",
            "Speedrun mode: time a free drive or race a saved route in order.",
        ],
        now: "In progress. The full CarPlay app is waiting on Apple's category approval.",
        broke: [
            "Early builds gave you credit for a road just by passing its intersection. Now you have to actually move along it.",
            "Live Activity updates could land out of order and overwrite a finished drive with old data. Updates are ordered now.",
            "Town maps flickered while panning because every redraw rebuilt the shapes. Boundaries now wait for the camera to settle and build off the main thread.",
        ],
        brokeTitles: ["Free roads at every intersection", "Updates out of order", "The map that flickered"],
        wired: [["baja", "What I'd drive it in."]],
        parts: [
            { name: "GPS", what: "Movement, not intersections" },
            { name: "Census TIGER", what: "Road and town data, no API keys" },
            { name: "Roadbook", what: "Drives, towns, states and badges" },
            { name: "Live Activities", what: "Lock screen and CarPlay" },
        ],
        // Real screens, and only the ones without a map: no street and no car maker is on them.
        photos: [
            { src: "/images/roamarc/parks-800.webp", alt: "Park emblems, off my phone.", w: 800, h: 1739 },
            { src: "/images/roamarc/badges-800.webp", alt: "The badges in the Roadbook.", w: 800, h: 1739 },
            { src: "/images/roamarc/skins-800.webp", alt: "The six skins, and none.", w: 800, h: 1739 },
        ],
        learned: [
            "Location data is personal, so privacy zones and hidden endpoints were built before sharing, not after.",
            "Overall, the hard part of a GPS app isn't the map, it's deciding what counts as actually having driven somewhere.",
        ],
    },
    {
        slug: "baja",
        name: "Baja",
        title: "Baja, a 2005 Subaru project",
        kind: "Garage",
        status: "In the shop",
        dates: "2025 — now",
        summary: "A 2005 Subaru Baja Turbo with a stick. It's turning into a wardriving and overlanding rig, with a closed-deck engine to back it up.",
        hook: "A 2005 Subaru Baja Turbo with a stick. Half Outback, half pickup, and almost nobody bought one.",
        groups: ["hardware"],
        stack: "IAG 750 closed-deck / FP Red turbo / ETS FMIC / ID1300 injectors",
        facts: [
            { value: "2005", label: "Baja Turbo, manual" },
            { value: "750", label: "closed-deck long block" },
            { value: "Rust", label: "the real enemy up here" },
        ],
        story: [
            "I'm a Subaru guy and I always wanted one. The Baja is half Outback, half pickup, and almost nobody bought one. That's exactly why I wanted it.",
            "The plan is servers and radios in the bed for wardriving, antennas on the roof, and enough gear to camp out of it.",
        ],
        did: [
            "Replaced control arms and CV axles first. Rochester salt eats old Subarus.",
            "Engine's being built at a shop: closed-deck IAG long block, FP Red turbo, front-mount intercooler, bigger injectors, dual-pump fuel.",
            "Planning the bed: power, networking, and radios for wardriving off-grid.",
        ],
        now: "In the shop. Then it's on to the wardriving setup.",
        broke: [
            "Rust. Control arms and CV axles were shot before I did anything fun.",
        ],
        brokeTitles: ["Rust."],
        wired: [["roamarc", "Where the road trips go."]],
        photos: [
            { src: "/images/baja/baja-1200.webp", w: 1200, h: 1600, alt: "My 2005 Subaru Baja." },
            { src: "/images/baja/bajahood-1200.webp", w: 1200, h: 1600, alt: "Under the hood of the Baja." },
            { src: "/images/baja/bajaenginepull-1200.webp", w: 1200, h: 1600, alt: "The Baja's engine coming out." },
        ],
        sheet: {
            block: [["Model", "2005, 5-speed, AWD"], ["Dwg no", "BAJA-01"], ["Scale", "None"], ["Drawn", "K. Wittstruck"]],
            items: [
                { n: 1, name: "Hood scoop", note: "IAG 750 closed-deck long block, FP Red turbo, ETS front-mount intercooler under it" },
                { n: 2, name: "Roof lights", note: "Four on the roof bar. Antennas go up here next" },
                { n: 3, name: "Grille lights", note: "Two auxiliary lights in the grille" },
                { n: 4, name: "Bumper lights", note: "Two auxiliary lights in the lower bumper" },
                { n: 5, name: "Fog light", note: "Round fog light in the lower bumper" },
                { n: 6, name: "Tires", note: "All-terrains on black wheels. Control arms and CV axles replaced first" },
                { n: 7, name: "Bed", note: "Wardriving rig, planned: power, network, radios" },
                { name: "Vehicle", note: "2005 Subaru Baja Turbo, 5-speed manual, AWD" },
                { name: "Engine, stock", note: "2.5 L turbo flat-four, 210 hp" },
                { name: "Fuel", note: "ID1300XDS injectors, Radium dual-pump hanger" },
                { name: "Dimensions", note: "193.3 in long, 104.3 in wheelbase, 41.5 in bed" },
            ],
        },
        learned: [
            "On an old Subaru, the suspension and the rust come before the fun parts.",
            "Overall, it's a long project, but it's the one I'm building to take everything else on the road.",
        ],
    },
];

for (const p of projects) {
    if (p.broke.length !== p.brokeTitles.length) throw new Error(`${p.slug}: ${p.broke.length} lines in broke, ${p.brokeTitles.length} titles`);
    for (const [slug] of p.wired || []) if (!projects.some(o => o.slug === slug)) throw new Error(`${p.slug}: wired into ${slug}, which is not a project`);
}

// The stuff that doesn't fit on a resume.
export const offClock: { label: string; text: string; href?: string; link?: string }[] = [
    { label: "Photos", text: "Astro, lightning, and storm chasing on a Sony A7R V. Dark skies and supercells are worth the drive." },
    { label: "Subarus", text: "I daily a 2025 WRX tS on E50 and drove it Rochester to Spokane on I-90. The project car is a 2005 Baja Turbo.", href: "/projects/baja/", link: "The Baja build" },
    { label: "Radio", text: "General class, K2KSW. HF, mobile, and digital modes, plus the ADS-B antenna in my window." },
    { label: "FPV", text: "Building my first 5-inch quad from scratch. Cinewhoops are the end goal." },
];

// Baja is a garage project. It has a page but isn't in the work list.
export const work = projects.filter(project => project.kind !== "Garage");

export function getProject(slug: string) {
    return projects.find(project => project.slug === slug);
}
