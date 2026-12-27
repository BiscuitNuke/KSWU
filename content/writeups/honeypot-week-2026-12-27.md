---
title: Honeypot week, Dec 20 to Dec 27
date: 2026-12-27
summary: 304,347 hits from 2,928 sources in 103 countries. Most came from United States.
tags: Security, Honeypot, Wazuh
---

<!-- Draft from attackfeed. Edit the take, check the numbers, then merge. -->

The honeypot took 304,347 hits this week from 2,928 different sources in 103 countries. This is the first full week of data.
The busiest day was Friday with 80,032 hits.

## My take

TODO: one paragraph. What stood out, what changed, what I want to try next.

## Where it came from

| Country | Hits |
|---|---:|
| United States | 105,060 |
| Germany | 62,289 |
| Malaysia | 18,359 |
| China | 17,610 |
| Singapore | 6,982 |
| Indonesia | 6,528 |
| Hong Kong | 6,076 |
| South Korea | 5,573 |
| India | 5,457 |
| Pakistan | 5,297 |

Country is from the source address. Most of this is rented servers and botnets, not people sitting in that country.

## What they went after

| Type | Hits |
|---|---:|
| SMB | 169,299 |
| SSH/Telnet | 128,426 |
| Other | 3,669 |
| Industrial | 1,874 |
| Web | 1,079 |

Top ports: 5900 (91,084), 3389 (71,419), 22 (16,516), 23 (6,118), 445 (3,017), 1433 (2,278), 9100 (1,007), 1080 (807), 1025 (776), 5432 (716).

## Passwords they tried

Only passwords sent by 5 or more different sources are listed.

| Password | Tries | Sources |
|---|---:|---:|
| `123456` | 1,215 | 116 |
| `123` | 819 | 77 |
| `1234` | 212 | 66 |
| `password` | 137 | 48 |
| `admin` | 81 | 37 |
| `root` | 64 | 24 |
| `1` | 55 | 22 |
| `12345678` | 54 | 20 |
| `kK8tvY4vmZ` | 47 | 26 |
| `12345` | 42 | 18 |

## MITRE ATT&CK techniques seen

- [T1068](https://attack.mitre.org/techniques/T1068/): 32,579 alerts
- [T1548](https://attack.mitre.org/techniques/T1548/): 22,904 alerts
- [T1548.001](https://attack.mitre.org/techniques/T1548/001/): 22,886 alerts
- [T1548.002](https://attack.mitre.org/techniques/T1548/002/): 22,886 alerts
- [T1190](https://attack.mitre.org/techniques/T1190/): 9,711 alerts
- [T1059.004](https://attack.mitre.org/techniques/T1059/004/): 9,063 alerts
- [T1041](https://attack.mitre.org/techniques/T1041/): 6,588 alerts
- [T1048](https://attack.mitre.org/techniques/T1048/): 6,588 alerts

Attackers dropped 167 new files. They go to a sandbox, not this page.

## How this works

T-Pot runs on its own VLAN with no route to the rest of my network. Wazuh collects the logs. A small service turns them into the [live map](/attacks/) and this post. It shares country-level data only, on a delay.
