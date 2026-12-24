---
title: I put a honeypot on the internet and watched who knocked
date: 2026-12-21
summary: T-Pot on its own VLAN, Wazuh 5 as the SIEM, alerts in Discord, a live map on this site, two LED walls, and one captured sample a day into a malware sandbox.
tags: Security, Honeypot, Wazuh, SOC
---

I wanted a real SOC project, not a lab exercise. Real attackers, real logs, real alerts. So I put a honeypot on my home internet and built the pipeline around it.

The [live map](/attacks/) is the public end of it. This is how the rest works.

## The shape of it

- **Sensor:** T-Pot Hive on one VM. About 20 honeypots: SSH and Telnet, web apps, SMB, databases, industrial protocols, printers.
- **SIEM:** Wazuh 5 on its own VM. An agent on the sensor ships every honeypot log.
- **Glue:** a small service I wrote, attackfeed. It reads Wazuh, keeps a short history, and feeds everything else.
- **Outputs:** Discord alerts through my house bot, this site, my Flight Wall, a second LED wall, a weekly write-up draft, and a malware sandbox.

## Isolation first

The honeypot is the most attacked thing I own, so I treat it like it's already owned.

- It lives on its own VLAN and its own firewall zone. It can't open a connection to anything in the house. I tested that from the box itself: every internal address times out.
- The only way out is web traffic for updates, plus the Wazuh agent port to one address. Everything else outbound is blocked, so a bot that lands there can't use it to attack someone else.
- Upload is capped at 20 Mbps.
- Nothing connects from the honeypot into the house. When I want a captured file, my server pulls it, through a locked-down account that can only list files and send one by hash.

## Detection

Wazuh 5 changed a lot from 4.x: new index layout, findings separate from events, rules in a new format. I mapped the honeypot logs and wrote detections for the parts I care about: logins that succeed on the fake shell, commands typed after login, file downloads, brute force bursts, and anything touching the industrial honeypots.

The alerts go to Discord. High and critical post right away. Medium gets batched every 15 minutes, so a busy night doesn't bury me. There's a daily digest at 8 AM.

## Correlation

A honeypot is noisy on its own. The useful question is: did anyone who hit the honeypot also touch something real?

attackfeed keeps the last 30 days of attacker addresses. Every two minutes it checks the logs from my real servers (the gateway, the identity provider, GitLab and the rest) for those addresses. A match is a high alert in Discord, once per address and host every six hours.

## What gets public, and what doesn't

The map on this site shows the country and the type of attack, five minutes late. No addresses, usernames, commands, URLs or file hashes ever leave the house. Passwords only show if five or more different sources tried them, so nothing personal slips through.

## Samples

Every night one new captured file goes to my malware lab: triage, Ghidra, and a detonation run in CAPE. The report stays local.

## What broke

- I wrote the first version for Wazuh 4. Wazuh 5 uses different ports, index names and fields, so the reader had to be redone.
- The agent couldn't connect for a while. Wazuh 5 agents talk on one new port, and the firewall still had the old ones open.
- My first egress rule let more out than I thought. A test from the box showed a non-web port still open, so I added a block for everything else.
- UniFi only takes 15 ports per forward rule, and no port can be in two rules. The honeypot listens on about 50, so that took five rules.
- The live map was empty most of the time. Real traffic is bursty, and one loud scanner could fill the whole feed in 25 minutes. The map now loops through a spread-out sample of the last 24 hours.

## Next

- Wazuh agents on every real server, so correlation has more to look at. (Done.)
- Turn the blocklist from report-only to actually blocking at the gateway, once a week of data says it's safe.
- Build the second LED wall when the parts show up.
