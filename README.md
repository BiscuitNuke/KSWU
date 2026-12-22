# KSW.dev

Kieran Wittstruck’s professional portfolio. Next.js with plain CSS, a static export, and a small set of function components.

## Develop

Use Node 22 or newer.

```sh
npm ci
npm run dev
```

## Content

- `lib/profile.ts`: verified professional facts, experience, skills, and selected case studies. Current source: November 2026 resume.
- `app/resume/page.tsx`: printable resume assembled from the same profile data. Print or save as PDF in the browser. It is a web adaptation, not the original uploaded PDF.
- `config/activity.json`: explicit allowlist of public GitHub repositories. Starts with KSWU only.
- `scripts/refresh-activity.mjs`: verifies public visibility, reads useful commits, and writes `public/activity.json`. It never enumerates your private repositories.

## Live attack map (`/attacks`)

- `app/attacks/page.tsx` and `app/components/attack-map.tsx` draw the honeypot map on a canvas from `/attacks.json`. A dotted land mask in `lib/world-dots.ts` (Natural Earth, public domain) is the map. `prefers-reduced-motion` gets a still map with one circle for each country.
- The feed service (`feed/feed.py`) reads attackfeed's public copy (`KSWU_ATTACKS_URL`, for example `http://192.168.88.20:8094/public/attacks.json`) every minute. It passes only country codes, attack kinds, times, counts and filtered wordlist passwords, then writes `/live/attacks.json`. nginx serves it as `/attacks.json` with `no-store`.
- The data is country level and at least 5 minutes old. No IP address, username, command, URL or hash is in it. The page shows the DB-IP attribution (CC BY 4.0).
- The homepage lab section links to the page and shows the 24-hour count.

## Build and check

```sh
npm run build
npm run typecheck
```

Build refreshes public activity and exports all pages into `out/`. If repository privacy cannot be verified, the feed omits that repository rather than exposing cached activity. No AI-generated professional claims are published.

## Deployment

See `deploy/README.md`. The Raskal flow follows the separate Raskal-QoL pattern: GitHub Actions builds a static container image, pins an immutable tag, and Dockhand pulls the stack. The public portfolio must stay outside Authentik’s gate.

Preview branches and pull requests build artifacts only. Main-branch builds can publish an image and update the deployment pin. The first deployment and Cloudflare Pages cutover are documented but require host, Dockhand, gateway, and DNS access.

## Scope

KSWU is the professional portfolio. Chipnuke remains a separate future retro blog, linked from the footer and personal section. Existing archived project notes under `content/projects/` are retained as source history and are not routed as public case studies. Only explicitly selected projects in `lib/profile.ts` generate pages.

## ATT&CK matrix (/matrix)

- `lib/attack.ts` is the map, written by hand: techniques, what catches them, and the controls that stop them. Keep it public-safe.
- `lib/attack-data.json` is made by `scripts/attack-data.mjs` from MITRE's own data. Do not edit it.
- Each build checks the map against that data. A technique that does not exist, or a control matched to a mitigation that MITRE does not list, stops the build.
- Each day CI gets the newest ATT&CK version. If the map still fits, the data file updates. If it does not fit, the site keeps the old data and the `attack-map` job fails. Then correct `lib/attack.ts`.
- The counts come from `techniques_24h` in `/attacks.json` (last 24 hours). The page works without them.
