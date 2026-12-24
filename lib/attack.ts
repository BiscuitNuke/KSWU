// My ATT&CK map: what bots try, what catches it, and what stops it on the servers I care about.
// Written by hand. scripts/attack-data.mjs checks it against MITRE's own data on every build:
// each technique must exist, and each [control, mitigation] pair must be one that MITRE lists.
// Keep it public-safe: no internal IPs, VLAN numbers, ports, or hostnames.
// Plain data only (no imports), as the check script loads this file with Node.

export type Control = { id: string; name: string; what: string; project: string; status?: string };   // status: it looks or reports, and stops nothing
export type Technique = {
    id: string;                     // ATT&CK ID. T0xxx is the ICS matrix.
    tactic: string;                 // the row it sits in here (many belong to more than one)
    what: string;
    counts?: string;                // what the honeypot counts for it
    caught?: string;                // what raises an alert or a label
    stops?: [string, string][];     // [control id, MITRE mitigation ID]
};

export const controls: Control[] = [
    { id: "zones", name: "Firewall zones", project: "raskal", what: "The gateway, my apps, the game server and the honeypot each sit in their own zone, and a zone only reaches what I wrote a rule for." },
    { id: "gateway", name: "One way in", project: "raskal", what: "Private apps only accept traffic from the Caddy gateway, and the gateway asks Authentik before it passes anything on." },
    { id: "yubikey", name: "Passwordless login", project: "raskal", what: "A YubiKey on the web side and keys only on SSH, so there's no password to guess or reuse." },
    { id: "stepup", name: "Step-up taps", project: "raskal", what: "Sensitive apps want a fresh YubiKey tap every 5 minutes, so a stolen session doesn't last long." },
    { id: "ports", name: "Closed by default", project: "raskal", what: "Only the ports I chose are forwarded, and Docker's published ports are locked down in iptables, as Docker skips the host firewall." },
    { id: "patching", name: "Nightly updates", project: "raskal", what: "Every VM patches itself at night, and HamBot can push an update from Discord when something can't wait." },
    { id: "backups", name: "Nightly backups", project: "raskal", what: "My servers back up every night and commit their config to Git, so a wiped box is a restore instead of a rebuild." },
    { id: "secrets", name: "Secret scan", project: "raskal", what: "A scan runs before every nightly config commit. If it finds anything, nothing gets pushed and I get a ping." },
    { id: "container", name: "Locked-down containers", project: "raskal", what: "This site runs as a normal user on a read-only filesystem with every Linux capability dropped." },
    { id: "pinned", name: "Pinned images", project: "hambot", what: "My own containers run one exact image that CI built and tested, and every update lands as a commit I can read." },
    { id: "forced", name: "Fixed commands", project: "hambot", what: "HamBot patches and reboots my servers over SSH, but its key can only run a short list of commands on each one." },
    { id: "egress", name: "Egress rules", project: "honeypot", what: "The honeypot can open web connections for updates and talk to the SIEM. Everything else going out is blocked, and upload is capped at 20 Mbps." },
    { id: "loghost", name: "Logs leave the box", project: "honeypot", what: "Every log line ships to Wazuh as it's written, so clearing history on the box doesn't clear the evidence." },
    { id: "audit", name: "Hardening checks", project: "honeypot", status: "Check only", what: "Wazuh agents check my servers against a hardening baseline and list the patches they're missing." },
    { id: "crowdsec", name: "Honeypot blocklist", project: "honeypot", status: "Report only", what: "Addresses that hit the honeypot go on a CrowdSec blocklist at the gateway. It only reports for now, until a week of data says it's safe to block." },
    { id: "dot1x", name: "802.1X", project: "hamlab", what: "FreeRADIUS checks who you are before the network lets you on." },
    { id: "tls", name: "Encrypted everywhere", project: "hamlab", what: "TLS at the gateway, LDAPS to Active Directory with certs from my own PKI, and SNMPv3 to the switches." },
    { id: "sandbox", name: "gVisor sandboxes", project: "raskalai", what: "AI agents run in gVisor on an isolated network, and they never hold the credentials that push code." },
    { id: "proxy", name: "Allowlisted proxy", project: "raskalai", what: "The sandboxes only reach the internet through a proxy with an allowlist." },
    { id: "approval", name: "Approval gate", project: "raskalai", what: "Nothing goes to a frontier model until I tap approve, and it only ever gets one scrubbed question at a time." },
];

const TYPED = "Wazuh raises a high alert on every command typed into the fake shell, and attackfeed adds the label.";

export const techniques: Technique[] = [
    { id: "T1595", tactic: "Reconnaissance", what: "Knocking on every address on the internet to see what answers.", counts: "Every connection to the honeypot, as nobody has a real reason to be there.", caught: "attackfeed checks my real servers' logs every 2 minutes. If a honeypot visitor shows up on one, I get a high alert." },

    { id: "T1190", tactic: "Initial Access", what: "Throwing an exploit at something that faces the internet.", counts: "Hits on the traps that copy products with known holes (Citrix, Cisco ASA, Elasticsearch and web apps).", caught: "Suricata signatures, sent through Wazuh. They caught DoublePulsar probes on the first night.", stops: [["zones", "M1030"], ["gateway", "M1035"], ["container", "M1048"], ["patching", "M1051"], ["audit", "M1016"], ["crowdsec", "M1037"]] },
    { id: "T1133", tactic: "Initial Access", what: "Walking in through a remote access service like RDP or VNC.", counts: "Connections to the fake remote desktop and VNC servers.", stops: [["yubikey", "M1032"], ["gateway", "M1035"], ["ports", "M1042"]] },
    { id: "T1078.001", tactic: "Initial Access", what: "Trying the login a device ships with, like admin/admin.", counts: "Logins that used a well-known factory default.", caught: "Wazuh alerts when a login works on the fake shell.", stops: [["yubikey", "M1032"]] },
    { id: "T0883", tactic: "Initial Access", what: "Finding industrial gear that should never have been online.", counts: "Hits on the fake industrial controllers.", caught: "Wazuh alerts on anything that touches the industrial traps." },
    { id: "T1200", tactic: "Initial Access", what: "Plugging something of their own into the network.", stops: [["dot1x", "M1035"]] },
    { id: "T1195.002", tactic: "Initial Access", what: "Slipping bad code into software I'd install anyway.", stops: [["pinned", "M1051"]] },

    { id: "T1059.004", tactic: "Execution", what: "Running commands in a Linux shell once they're in.", counts: "Every command typed into the fake shells.", caught: "Wazuh raises a high alert on every command typed into the fake shell.", stops: [["forced", "M1038"]] },
    { id: "T1698", tactic: "Execution", what: "Hiding instructions in a file or page so an AI agent follows them.", stops: [["sandbox", "M1026"]] },

    { id: "T1053.003", tactic: "Persistence", what: "Adding a cron job so the malware comes back.", counts: "Commands that touch cron.", caught: TYPED, stops: [["audit", "M1047"]] },
    { id: "T1098.004", tactic: "Persistence", what: "Dropping their own SSH key so they don't need the password again.", counts: "Commands that touch authorized_keys.", caught: TYPED },
    { id: "T1098", tactic: "Persistence", what: "Changing the account's password to lock out everyone else.", counts: "Commands that change a password.", caught: TYPED },
    { id: "T1136.001", tactic: "Persistence", what: "Making a new user to come back with.", counts: "Commands that add a user.", caught: TYPED },
    { id: "T1543.002", tactic: "Persistence", what: "Installing itself as a systemd service.", counts: "Commands that enable or write a service.", caught: TYPED, stops: [["container", "M1022"]] },
    { id: "T1037.004", tactic: "Persistence", what: "Editing a startup script so it runs at boot.", counts: "Commands that touch the boot scripts.", caught: TYPED, stops: [["container", "M1022"]] },
    { id: "T1546.004", tactic: "Persistence", what: "Hiding a command in the shell profile, so it runs at the next login.", counts: "Commands that touch .bashrc or a profile.", caught: TYPED, stops: [["container", "M1022"]] },

    { id: "T1611", tactic: "Privilege Escalation", what: "Breaking out of a container and onto the host.", stops: [["container", "M1026"], ["sandbox", "M1048"], ["patching", "M1051"]] },
    { id: "T1548.003", tactic: "Privilege Escalation", what: "Editing sudoers so they never get asked for a password.", counts: "Commands that touch sudoers.", caught: TYPED, stops: [["container", "M1022"]] },

    { id: "T1070.003", tactic: "Stealth", what: "Clearing the shell history on the way out.", counts: "Commands that clear or turn off history.", caught: TYPED, stops: [["loghost", "M1029"]] },
    { id: "T1070.004", tactic: "Stealth", what: "Deleting the dropper after it runs.", counts: "Commands that delete files.", caught: TYPED },
    { id: "T1564.001", tactic: "Stealth", what: "Hiding files behind a leading dot in a temp folder.", counts: "Commands that use a hidden file in a temp folder.", caught: TYPED },
    { id: "T1140", tactic: "Stealth", what: "Sending a script as base64 and decoding it on the box.", counts: "Commands that decode base64.", caught: TYPED },

    { id: "T1222.002", tactic: "Defense Impairment", what: "Changing file permissions, usually so a download can run.", counts: "Commands with chmod, chown or chattr.", caught: TYPED, stops: [["container", "M1022"]] },
    { id: "T1685", tactic: "Defense Impairment", what: "Turning off the security tools.", counts: "Commands that stop a security service.", caught: TYPED, stops: [["audit", "M1047"]] },
    { id: "T1686", tactic: "Defense Impairment", what: "Flushing the firewall rules.", counts: "Commands that flush or stop the firewall.", caught: TYPED, stops: [["audit", "M1047"]] },

    { id: "T1110.001", tactic: "Credential Access", what: "Guessing passwords from a list, thousands at a time.", counts: "Every login attempt with a password.", caught: "Wazuh alerts on a brute-force burst.", stops: [["yubikey", "M1032"]] },
    { id: "T1003.008", tactic: "Credential Access", what: "Reading the password hashes out of /etc/shadow.", counts: "Commands that read the shadow file.", caught: TYPED },
    { id: "T1552.001", tactic: "Credential Access", what: "Finding a password someone left in a file.", stops: [["secrets", "M1047"]] },
    { id: "T1539", tactic: "Credential Access", what: "Stealing a session cookie, so the login doesn't matter.", stops: [["stepup", "M1032"]] },
    { id: "T1621", tactic: "Credential Access", what: "Spamming push prompts until someone taps yes.", stops: [["yubikey", "M1032"]] },
    { id: "T1040", tactic: "Credential Access", what: "Listening to traffic for something useful.", stops: [["tls", "M1041"], ["zones", "M1030"]] },
    { id: "T1557", tactic: "Credential Access", what: "Sitting in the middle of a connection.", stops: [["tls", "M1041"], ["zones", "M1030"]] },

    { id: "T1082", tactic: "Discovery", what: "Checking what the box is and how many cores it has, usually to see if it's worth mining on.", counts: "Commands like uname or a read of /proc/cpuinfo.", caught: TYPED },
    { id: "T1033", tactic: "Discovery", what: "Checking which user they landed as.", counts: "Commands like whoami, id and w.", caught: TYPED },
    { id: "T1057", tactic: "Discovery", what: "Listing what's running, often to find another bot's miner and kill it.", counts: "Commands like ps and top.", caught: TYPED },
    { id: "T1016", tactic: "Discovery", what: "Looking at the network settings.", counts: "Commands like ifconfig and ip addr.", caught: TYPED },
    { id: "T1083", tactic: "Discovery", what: "Looking around the filesystem.", counts: "Commands like ls and find.", caught: TYPED },
    { id: "T1087.001", tactic: "Discovery", what: "Listing the accounts on the box.", counts: "Commands that read /etc/passwd.", caught: TYPED },
    { id: "T1046", tactic: "Discovery", what: "Scanning the inside of the network for something else to hit.", stops: [["zones", "M1030"], ["ports", "M1042"]] },

    { id: "T1210", tactic: "Lateral Movement", what: "Exploiting another machine from the one they already have.", stops: [["zones", "M1030"], ["patching", "M1051"], ["audit", "M1016"]] },
    { id: "T1021.004", tactic: "Lateral Movement", what: "Hopping between servers over SSH.", stops: [["forced", "M1018"]] },
    { id: "T1021.002", tactic: "Lateral Movement", what: "Moving through Windows file shares.", stops: [["zones", "M1037"]] },

    { id: "T1213", tactic: "Collection", what: "Reading through wikis and code repos for secrets.", stops: [["yubikey", "M1032"]] },

    { id: "T1105", tactic: "Command and Control", what: "Pulling the real malware down once they're in.", counts: "Download commands, and files the traps captured.", caught: "Wazuh alerts on every file download. One new file a night goes to my malware lab.", stops: [["proxy", "M1037"]] },
    { id: "T1071.001", tactic: "Command and Control", what: "Hiding the control channel in normal web traffic.", stops: [["proxy", "M1037"]] },
    { id: "T1095", tactic: "Command and Control", what: "Phoning home over a raw connection.", stops: [["egress", "M1037"]] },

    { id: "T1048", tactic: "Exfiltration", what: "Sending data out over a protocol nobody's watching.", stops: [["egress", "M1037"]] },
    { id: "T1567", tactic: "Exfiltration", what: "Leaking data into a web service that looks normal.", stops: [["approval", "M1057"]] },
    { id: "T1700", tactic: "Exfiltration", what: "Getting an AI agent to send out what it can read.", stops: [["sandbox", "M1048"]] },

    { id: "T1496.001", tactic: "Impact", what: "Mining crypto on someone else's power bill.", counts: "Commands that mention a miner or a mining pool.", caught: TYPED },
    { id: "T1498", tactic: "Impact", what: "Using the box to flood somebody else.", stops: [["egress", "M1037"]] },
    { id: "T1529", tactic: "Impact", what: "Rebooting or shutting the box down.", counts: "Commands that reboot or power off.", caught: TYPED },
    { id: "T1486", tactic: "Impact", what: "Encrypting everything for ransom.", stops: [["backups", "M1053"]] },
    { id: "T1485", tactic: "Impact", what: "Wiping the data just to do it.", stops: [["backups", "M1053"]] },
    { id: "T1490", tactic: "Impact", what: "Deleting the backups first, so there's nothing to restore.", stops: [["backups", "M1053"]] },
];
