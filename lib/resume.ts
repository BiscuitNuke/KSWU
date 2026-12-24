// The words of the resume, as Kieran wrote them. /resume/ shows them, and tests/resume.mjs looks for each one.
// This page is public. The PDF that goes to employers has more on it, and that part stays off this page.

export type Entry = { name: string; href?: string; dates: string; role?: string; note?: string; stack?: string; points: string[] };

export const school = {
    name: "Rochester Institute of Technology", degree: "B.S./M.S. in Cybersecurity, GPA 3.53", dates: "B.S. May 2027, M.S. December 2027, expected.",
    coursework: "Coursework: cyber defense techniques, network security administration, reverse engineering, cyber policy and law.",
};

export const certs: [name: string, note: string][] = [
    ["CompTIA Security+ CE", "May 2024, active through May 2027."],
    ["FCC Amateur Radio License", "General Class, K2KSW."],
    ["3rd Place, IRSeC 2024", "RITSEC blue-team competition."],
];

export const skills = [
    { name: "Security", tools: "SIEM (Wazuh), detection rules, alert triage, honeypots, log and malware analysis, MITRE ATT&CK" },
    { name: "Identity & network", tools: "Active Directory, OIDC/SSO, MFA, 802.1X/RADIUS, Juniper, Cisco, VLANs, firewalls" },
    { name: "Systems", tools: "Linux (RHEL), Windows Server, ESXi/vCenter, Docker, gVisor, GitLab, Authentik, Caddy" },
    { name: "Code & tools", tools: "Python, Bash, GitHub Actions CI, Wireshark, IDA, x32dbg" },
];

export const jobs: Entry[] = [
    {
        name: "RIT ITS, Network Communications", role: "Network Communications Student Employee", note: "20 hrs/week, full-time intern May to Sep 2026", dates: "Jan 2026 to now",
        points: [
            "Staged and installed about 1,000 access points for RIT's 8,000+ AP campus Wi-Fi 7 refresh",
            "Replaced and configured 200+ Juniper and Cisco switches with 802.1X, port security, and MAC filtering",
            "Troubleshoot RADIUS and 802.1X authentication failures for users on eduroam",
        ],
    },
    {
        name: "Vital Air Services", role: "Website Developer and Information Technology Manager", note: "Norcross, GA, hybrid", dates: "Aug 2023 to now",
        points: [
            "Manage IT for 30+ office users and field technicians across on-prem and cloud systems",
            "Enforced MFA on Google accounts",
            "Rebuilt the company website and secured it with HTTPS/TLS and WAF rules",
        ],
    },
];

export const built: Entry[] = [
    {
        name: "Raskal.dev (Secure Access and Monitoring)", href: "/projects/raskal/", stack: "Authentik, OIDC, Caddy, Wazuh, GitLab, Docker", dates: "2026 to now",
        points: [
            "Run Wazuh SIEM on about 10 hosts; wrote rules that ingest honeypot alerts and logs from 300+ firewall rules",
            "Use Wazuh to auto-triage alerts; honeypot hits were real attacks; published ATT&CK mappings on ksw.dev",
            "Deployed Authentik single sign-on (OIDC) for GitLab and Guacamole, with YubiKey login and step-up MFA",
            "Put every app behind one Caddy gateway in a DMZ VLAN with forward auth; blocked the admin UI from outside",
            "Hardened hosts with iptables container-port rules, HSTS, session recording, and automatic security patches",
        ],
    },
    {
        name: "HamLab (Homelab)", href: "/projects/hamlab/", stack: "ESXi/vCenter, JunOS, Active Directory, PKI, iSCSI, WireGuard", dates: "2024 to now",
        points: [
            "Run ESXi 8/vCenter on 4 Dell PowerEdge servers (512 GB RAM, 100 TB), including an iSCSI HA cluster",
            "Built a two-tier PKI (offline root, issuing CA) that backs LDAPS for vCenter; run AD, DNS, and 802.1X RADIUS",
            "Segmented 12 VLANs (management, storage, DMZ, IoT) on a Juniper EX4400 core behind a zone firewall",
        ],
    },
    {
        name: "Raskal AI (Local LLM Platform)", href: "/projects/raskalai/", stack: "Python, Docker, gVisor, Squid, GitHub Actions", dates: "Dec 2026 to now",
        points: ["Directed AI coding agents to build a local-LLM router; set human approval, secrets scanning, gVisor sandboxes"],
    },
    {
        name: "WannaCry Malware Analysis", href: "/projects/wannacry/", stack: "IDA, x32dbg, x86 Assembly", dates: "CSEC 202",
        points: ["Analyzed WannaCry ransomware in four phases, from basic static through advanced dynamic analysis"],
    },
];

export const lead: [name: string, note: string][] = [
    ["Associate Member Education Chair, Pi Kappa Phi.", "Run education and onboarding for new members."],
    ["Clubs & interests.", "RITSEC, Film Photography Club. Amateur radio, ADS-B flight tracking, engine rebuilds."],
];
