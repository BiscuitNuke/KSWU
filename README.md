# ksw.dev

The site of Kieran Wittstruck. It is a static Next.js export in one nginx container on Raskal.

## Start

You need Node 24.

```sh
npm ci --ignore-scripts
node node_modules/esbuild/install.js
npm run dev
```

Open http://localhost:4300. The page has a sample day of attacks. Refresh it when the terminal says `ready`.

## How a page works

A page has only server components. The build writes HTML, and `scripts/strip.mjs` takes React out of it. In the browser, a page has its own small modules from `src/k/`. nginx sends one strict content policy for all pages.

To add a page:

1. Make its folder in `app/`.
2. Add its address to `lib/done.ts` and to `lib/site.ts`.
3. Put what it does in the browser in `src/k/<page>-ui.js`.

To add a project, add its facts to `lib/profile.ts`. Then make `app/projects/<slug>/page.tsx` with the parts of `app/projects/hub.tsx`. Its 3D scene goes in `src/k/hub/<slug>.js`.

## Where things are

| Path | Content |
|---|---|
| `lib/profile.ts` | The facts: jobs, skills and all projects |
| `lib/home.ts` | What Home says: the rack, the firewall rules, the rows |
| `lib/site.ts` | All pages, for the Menu. A new page is one new line |
| `lib/attack.ts` | The ATT&CK map, written by hand |
| `lib/detections.json` | The saved copy of my detection rules |
| `content/` | The write-ups, `/now`, the results of the checks, and one saved day of attacks |
| `app/ui/` | The frame of a page and the shared parts |
| `src/k/site.css` | Colors, type and space. No other file sets them |
| `src/k/ui.js` | The prompt, the Menu, the clock and the copy buttons |
| `src/k/stage.js` | The 3D engine. `gear.js`, `desk.js` and `objects.js` are the shapes |
| `src/k/rack.js`, `src/k/n2.js` | The rack and N2. Home and their project pages use the same ones |
| `src/k/hub/` | One 3D scene for each project page |
| `app/ui/opening.tsx` | The first section of each page but Home: words, a box, and the slanted black edge |
| `src/k/*-ui.js` | What one page does without the 3D |
| `feed/feed.py` | The live feed. See `deploy/README.md` |

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Builds the site, serves it as the live site does, and builds again when a file changes. `next dev` cannot show the pages, because React stays in them |
| `npm run live` | The same, and it also gets new commits of the branch from GitHub each minute |
| `npm run build` | Bundles `src/k`, builds the pages, takes React out of them |
| `npm test` | Builds, then runs all tests in a browser. It takes some minutes, because the 3D runs on the processor |
| `node tests/run.mjs header menu --pages=/` | Runs a few tests on one page, on the last build |
| `npm run stills` | Takes the still picture of each 3D scene. Run it after a change to a scene. See "Still pictures" |
| `npm run same` | Builds two times, in two folders, and compares all files. They must be equal |
| `npm run checks` | Runs the checks that Home shows and writes `content/checks.json` |
| `npm run refresh` | Gets the public activity and the newest ATT&CK data |
| `npm run leaks` | Looks for private addresses, network numbers, hostnames and keys in the repository |
| `npm run outside` | Looks at the live site: pages, headers, age of the feed, certificate |

If Playwright cannot download a browser, set `CHROME_PATH` to a Chrome or Chromium file.
`KSW_KIT=1 npm run build` adds `/kit/`, a page with all shared parts. The tests use it. It never ships.

## Tests

`node tests/run.mjs <name>` runs one test. A line with `ok` or `FAIL` shows the result. A line with `--` shows that no page uses this test yet.

| Test | What it checks |
|---|---|
| `leaks`, `deploy`, `policy` | Private data, the nginx rules, the content policy |
| `words`, `facts`, `glyphs`, `links` | Words that the site does not use, numbers that are not in `lib/profile.ts`, characters that are not in the fonts, dead links |
| `header`, `menu`, `glide`, `overlap`, `a11y`, `noscript` | The layout and the controls, at many sizes |
| `details` | Small things: focus rings, copy buttons, the slant, the end of the page, long words, Back, a finger on an object |
| `chip` | Who gets the 3D: a computer with a graphics chip does. A computer without one, or with a data saver, gets the still pictures |
| `lost`, `cost`, `rest`, `reads`, `shot`, `flick`, `eggs`, `desk` | The 3D |
| `feeds` | What a page says when the feed is loud, quiet, old, empty or missing. `tests/feeds/words.json` has the words |
| `weight` | The size of each page |

### Still pictures

Each 3D box has a still picture with the name `still-<something>.webp`. If the box has another shape on a phone, there is also a `still-<something>-phone.webp`. The page shows it before the 3D starts, or in place of the 3D.

1. A new scene has no picture. Copy one of the other pictures to `src/k/img/<page>/still-<name>.webp`. If not, the build stops.
2. Add the page to `lib/done.ts` and run `KSW_KIT=1 npm run build`.
3. Run `npm run stills`. It finds the pictures on the pages. A box with more than one picture is in the list `MORE` in `tests/stills.mjs`, or in `tests/stills/<slug>.mjs` for a project.
4. Build again. Then run `node tests/run.mjs shot`.

### The private list of the leak test

The repository is public, so it must not contain the names of real machines. The leak test reads patterns for these names from two places:

- The file `.leaks`. Git ignores it. Each line is one regular expression. A line that starts with `#` is a comment.
- The variable `LEAK_PATTERNS`, with the same format. In CI it comes from the repository secret with the same name.

The test does not print a name that it finds. It prints only the file. Without a list, the general rules still run, and the test says that the list is missing.

## Rules

- Public-safe output only. No internal address, network number, port or hostname. `npm run leaks` reads the full repository. CI runs it for each pull request and before each release, and a leak stops them.
- Lock each package to an exact version and each CI action to a commit hash.
- Write feed text with `textContent`. Do not build HTML from data in the browser.
- Fonts: Archivo and B612 Mono, both with the SIL Open Font License. `scripts/fonts.sh` makes the files. The licenses are in `licenses/`.

## Live attack data

- The feed service reads attackfeed's public copy (`KSWU_ATTACKS_URL`, a private address that is set in Dockhand) each minute. It lets through only country codes, attack kinds, times, counts and filtered wordlist passwords, and writes `/live/attacks.json`. nginx serves it as `/attacks.json` with `no-store`.
- The data is country level and at least 5 minutes old. It has no IP address, username, command, URL or hash. The page shows the DB-IP credit (CC BY 4.0).

## Detection rules

- `/detections/` shows the rules of Raskal Detect. The build uses `lib/detections.json`, so the page works without a feed and without scripts. The build stops if a rule in that file is not correct.
- With `KSWU_DETECT_URL`, the feed service reads the public copy of Raskal Detect each minute, checks it and writes `/live/detections.json`. nginx serves it as `/detections.json` with `no-store`. The page then shows the live data.
- To replace the fallback, run `python -m detect export-public export.json` in Raskal Detect. Then run `python3 feed/feed.py --filter export.json > lib/detections.json` here and commit the file. The filter is the one of the feed service.
- `src/k/detect.js` has the words for each state. The build and the browser use the same ones. "Offline" means that only the local checker tested the rule.
- `/matrix/` shows "Tested" on a technique only if a rule for it has the state `passing`.

## ATT&CK matrix

- `scripts/attack-data.mjs` makes `lib/attack-data.json` from MITRE's data. Do not edit it.
- `npm run refresh` checks the map against that data. A technique that does not exist stops it.
- Each day CI gets the newest ATT&CK version. If the map does not fit, the site keeps the old data and the `attack-map` job fails. Then correct `lib/attack.ts`.

## Daily jobs

| Job | Time (UTC) | If it fails |
|---|---|---|
| All tests, two equal builds, `npm audit` | 09:17 | A message in Discord, if the secret `DISCORD_WEBHOOK` is set |
| The live site from outside, and known problems in the live image | 09:17 | The same |
| New image with fresh data, signed, with a list of its parts | 13:17 | The old image stays |
| ATT&CK map | 13:17 | The old map stays |
| Update requests for packages, actions and base images | Daily | The tests on the pull request are red. GitHub does not stop the merge, so look before you merge |

## Deployment

See `deploy/README.md`.
