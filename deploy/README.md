# KSWU on Raskal

This package prepares a public, static portfolio for the Raskal stack. It does not create a Dockhand stack, change DNS, alter the gateway, or replace the current site. The initial `unpublished` image is deliberately unusable until main has built successfully.

## Build and review

Use Node 24 and the committed npm lockfile:

```sh
npm ci --ignore-scripts && node node_modules/esbuild/install.js
npm run build
docker build -t kswu-local .
docker run --rm --read-only --tmpfs /tmp:rw,size=32m,mode=1777 --cap-drop ALL --security-opt no-new-privileges -p 127.0.0.1:8088:8080 kswu-local
```

Open `http://127.0.0.1:8088`. Unknown URLs must return HTTP 404; they must not fall back to the homepage. The runtime is unprivileged nginx on port 8080, with a read-only filesystem and temporary writes limited to `/tmp`. The root Dockerfile builds the site; `deploy/Dockerfile` packages an already validated `out/` export in CI.

Pull requests build an export, package it in a local test container, check real HTTP routes and 404 responses, then upload an artifact. They do not publish images or update deployment pins. The artifact is a downloadable static export, not a hosted preview URL.

## Automatic updates

After merge to `main`, **Build portfolio** installs from `package-lock.json`, refreshes the public data and the checks, commits them, builds the export from that commit, smoke-tests the hardened container, pushes `ghcr.io/biscuitnuke/kswu:sha-<full-source-commit>-<run-id>-<run-attempt>`, signs the image and its list of parts, and pins that image in `deploy/compose.yaml`. To check the signature: `gh attestation verify oci://<image> --repo BiscuitNuke/KSWU`. A daily scheduled run at 13:17 UTC refreshes public activity without requiring a code push. The schedule is a repository workflow and becomes active only when merged to the default branch with Actions enabled.

The feed script controls an explicit public repository allowlist in `config/activity.json`. It does not receive an authenticated GitHub token here. Resume claims and case study text remain edited source content; they are not generated from commits. A failed feed request follows the script's cache behavior. A failed build or container smoke check cannot advance the image pin. Refusing a stale main revision avoids deploying over newer changes.

The workflow commits only refreshed `public/activity.json`, `lib/attack-data.json`, `content/checks.json` and the image pin. GitHub's normal `GITHUB_TOKEN` suppresses recursive push-triggered runs; `[skip ci]` and a Compose path exclusion provide additional loop prevention. Do not replace that token with a PAT. Branch protections may require an adjusted PR-based promotion flow: if direct bot pushes are blocked, the workflow fails without bypassing protection. Image tags include the source commit, workflow run ID, and run attempt. Scheduled rebuilds and retries get distinct tags, even when source is unchanged or a base image has updated; a later build never replaces an earlier release tag. Do not overwrite those tags manually. A failed deployment can be rolled back to an earlier known-good image tag.

### The `upgrade` branch

A push to `upgrade` does the same as a push to `main`: it builds and signs an image and pins it in `deploy/compose.yaml` on `upgrade`. It does not change `main`. To try the site from this branch, set the branch of the `kswu` stack in Dockhand to `upgrade`. To go back, set it to `main`. The daily run at 13:17 UTC works on `main` only.

## Connect Dockhand after review

This mirrors the **Raskal-QoL (Ops)** pattern: GitHub is authoritative, GHCR stores the image, and Dockhand polls Git from inside the network. No GitHub runner needs inbound SSH access to Raskal.

1. Build main successfully before adding the stack. In Dockhand, add repository read access to KSWU. If the GHCR image is private, add a registry credential with `read:packages` only.
2. Create a **separate** Git stack named `kswu`, repository `BiscuitNuke/KSWU`, branch `main`, Compose path `deploy/compose.yaml`. Enable Git sync with `*/15 * * * *` only when automatic deployment is wanted.
3. Set `KSWU_BIND_IP` to the chosen web host's private address and `KSWU_PORT` to an unused port (default 8088). The safe default binds loopback only and is intentionally unreachable from a different gateway VM.
4. Permit the existing Caddy gateway to reach that one TCP port. Block other clients from the published port. Docker's published ports require host/router firewall enforcement, not an assumption that UFW alone protects them.
5. Prefer a dedicated web VM/network. Reusing RaskalDev is possible with a gateway-only firewall rule, but keep the portfolio separate from the QoL stack, its volumes, credentials, and Docker socket.
6. Check `/healthz`, `/`, a case study, the printable resume page, fonts/assets, and an unknown route over the internal connection. Check `docker compose ps` and logs.

## Live feed (`feed` service)

The `feed` service uses the same image as `web`. It runs `feed/feed.py`, which reads Prometheus and the Flight Wall every 2 minutes and writes `live.json` into the `live` volume. nginx serves that file at `/live.json`. The feed only pulls. Nothing in the lab gets a new inbound route.

Set these variables on the `kswu` stack in Dockhand:

| Variable | Example | Effect |
|---|---|---|
| `KSWU_PROM_URL` | `http://host.docker.internal:9090` | Prometheus base URL. Empty turns the lab status off. |
| `KSWU_JOB_LABELS` | `caddy=Gateway,authentik=SSO,gitlab=Git,amp=Game server` | Prometheus `job` names and their public names. The feed publishes only the jobs in this list. |
| `KSWU_PARKED` | `idrac=1` (the default) | How many machines in a job are off on purpose. The site says "parked" for them, and "down" for any more. A number cannot tell the parked machine from one that failed, so `KSWU_PARKED_HOSTS` is better. |
| `KSWU_PARKED_HOSTS` | one target of the `idrac` job, as Prometheus names it | **Required for the release.** Which servers are parked. Without it, the site cannot tell the parked server from one that failed, and Home cannot show which one is dark. The words on Home about the servers all come from this feed. With it, only these count as parked, `KSWU_PARKED` is not used, and the feed also publishes a list of on, off, parked or unknown for the servers in the rack. The names are never published. |
| `KSWU_HOST_POWER` | `idrac_system_power_on` (the default) | The metric that is 1 while a server is on. The management card of a server also answers when the server is off, so `up` cannot tell. Without this metric, the site says nothing about how many servers are on. |
| `KSWU_FLIGHTWALL_URL` | the same value as HamBot's `FLIGHTWALL_URL` | Flight Wall base URL. Empty turns the flight numbers off. |
| `KSWU_ATTACKS_URL` | attackfeed's `/public/attacks.json` on its private address | The honeypot feed. Empty turns it off. |
| `KSWU_DETECT_URL` | `http://host.docker.internal:8097/public/detections.json`, or the private address of the host that runs Raskal Detect | The public copy of Raskal Detect. Empty turns it off. Then `/detections/` and `/matrix/` show the copy in `lib/detections.json`. |

Public output: public service name, its state (up, parked, down or no data), how many of its machines are on, a list of on, off, parked or unknown for the servers in the rack (only with `KSWU_PARKED_HOSTS`), 24-hour uptime, aircraft in range, aircraft heard today, farthest range today, and the type and rounded altitude of the aircraft on the board. The feed does not publish job names, targets, addresses, callsigns, positions, or distances.

Public output of `/detections.json`: the rules in schema 1 of Raskal Detect, a maximum of 200. The feed makes each rule again from the fields that it knows. It drops a rule with a wrong type, a wrong ID, or an unknown level, state or source. It also drops each text that is too long, or that has a control character, a private address, a network number, an internal hostname or a key in it. Hit counts go out for honeypot rules only. If the answer is wrong or has no rules, the last good file stays.

When a source fails, the feed keeps the last good values and marks them `stale`. The site shows "Feed stale" when the file is older than 15 minutes. Home then says how many servers were on and how long ago that was. Without a file, Home says nothing about their state, and all four look the same.

## Public gateway and cutover

Use `Caddyfile.snippet` as a reviewed addition to the live gateway config, after setting `KSWU_UPSTREAM` in the Caddy container environment to the site's private address and port. This site intentionally imports `common` without `gate`: employers must not see Authentik login. Existing SSO-protected applications keep their existing routes.

Before applying, validate the complete Caddy config using the gateway's existing Caddy container, check that `ksw.dev` and `www.ksw.dev` will reach it, and confirm TLS issuance with the current DNS/proxy setup. The current gateway publishes 443 only and disables the HTTP ACME challenge; this package does not change those settings. A temporary test hostname can be used before changing production DNS, but it needs its own DNS/TLS setup.

Keep the current Cloudflare Pages deployment and existing DNS values available during verification. After a successful preview, point the domains at the intended gateway, verify external HTTPS, assets, redirects, correct 404 status, the resume page's print/save-to-PDF flow, and public accessibility without a login. The snippet makes `https://ksw.dev` canonical and redirects `www`; change that explicitly if another canonical name is desired.

**Raskal-Infra is a snapshot record, not deployment source.** Do not edit its GitHub host folders to deploy this. Apply a reviewed config on the VM; its next snapshot records the result.

## Rollback

Disable Dockhand Git auto-update before selecting a previous image, or a later sync can reapply main. Pin a previous successful source-SHA/run image in a reviewed commit and redeploy. If ingress is at fault, restore the gateway config backup. If necessary, restore the previous DNS records to the retained Pages deployment. Verify HTTPS and the resume URL again. Keep previous images until the replacement has been verified.

## Reference behavior

- [Next.js static export](https://nextjs.org/docs/app/guides/static-exports)
- [Unprivileged nginx image](https://github.com/nginx/docker-nginx-unprivileged)
- [GitHub workflow recursion and GITHUB_TOKEN](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)
