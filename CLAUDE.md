# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Static learning apps ("Lern-Apps") for a 7th-grade student at a Hamburg Stadtteilschule, erweitertes Niveau (Abitur after 13 years), and their classmates (parents may use them too). Each app covers its topic completely, for learning, self-checks and exam preparation. Plain HTML/CSS/JS, no build step, no dependencies, no test suite (see *Testing*), no package manager. Must work on any device (phones, tablets, desktop); main test device: Pixel 7 (412×915), Chrome. Hosted on GitHub Pages from `main`. All UI text and content is German (except target-language content, e.g. Spanish).

Serve the repo root to test (`python3 -m http.server`, then open `http://localhost:8000/`). Opening a single `index.html` via `file://` works for that page, but hub/subject links (`../`, `spanisch/`) are directory URLs and only resolve when served.

## Content sources and accuracy (applies to every app)

- **Sources, two kinds with different roles:** (1) *School material* the user provides (scans, photos, task lists, preparation sheets, topic lists) *for analysis only*; it decides what is actually tested. Build the content from that analysis, in our own wording and with our own tasks; don't copy it. It stays unpublished: keep it in `quellen/` (gitignored), never commit or link it. (2) The public *Bildungspläne*, which set scope, level and terminology (below). On conflict: the teacher's material decides what is practised, the Bildungsplan decides terms and level, research fills in facts. The repo is public and GitHub Pages serves everything on `main`.
- **Accuracy:** Content must match common school knowledge for Klasse 7, Stadtteilschule, erweitertes Niveau (Hamburg). **No invented facts.** Only fictional examples (names, numbers, situations) are allowed, and they must be realistic.
- **Claude checks the content.** The user does not review each app. So verify before launch (recompute answers, check against the provided material and well-established school knowledge) and say in the final report what was verified, how, and what stays uncertain. If something can't be confirmed, don't guess: mark it in the UI (like Geographie's `std: true`) or leave it out and ask.
- Requirements differ per subject (e.g. Mathe: exact, automatically verified answers; languages: correct grammar and vocabulary of the target language; Geographie: facts, maps, numbers). Record subject-specific rules in that subject's section.
- **Bildungsplan:** The reference is the Stadtteilschule plan, Jg. 5–11, version 2022 (not the Gymnasium plans). The PDFs live locally in `bildungsplaene/` (gitignored: all carry "Alle Rechte vorbehalten" and no permission to redistribute was found, so they must not be committed or served). `BILDUNGSPLAENE.md` lists the official sources with download links (re-download command inside) and records which part of the plan each app is based on; keep its *Lehrplanbezug* table up to date. Several plans are Studienstufe plans and irrelevant for Klasse 7. Read them with `pdftotext -layout`. **Fresh clone or cloud session:** `bildungsplaene/` and `quellen/` are empty there (gitignored). Download only the plan you need from the table in `BILDUNGSPLAENE.md` (one `curl -sLO --output-dir bildungsplaene <URL>`, not all 37). If `pdftotext` is missing, read the PDF pages directly (max. 20 pages per call). If there is no network access, ask the user instead of guessing. School material from `quellen/` has to be provided again in each such session. Bold/italic marks (which show the level, e.g. "bis zum mittleren Schulabschluss") get lost that way: if the level matters, view the page as an image. The Bildungsplan sets scope and terminology (e.g. "Drachenviereck"); the teacher's topic list decides what is actually tested. Check each app against the matching module.
- **Research:** Researching reliable web sources is allowed and expected, especially for Geographie and MINT. Prefer official and educational sources (Bildungspläne, Landesbildungsserver, Statistisches Bundesamt, DWD, BKG, NASA/ESA, PTB, universities/authorities, established textbooks and encyclopedias); no forums or content farms. Cross-check facts with at least two independent sources, note the year for data that changes (population, records), rewrite in our own words (copyright), and name the sources in the final report.
- Unknown yet: which further subjects, and their specific rules. Ask when a new subject starts.

## Learning experience

- Address the learner with "du"; friendly and motivating, suited to a 13-year-old.
- Where possible, offer the self-rating (🌱🌿🌳) and store results, and show both in a friendly way in relation to each other (self-rating next to the actual result, e.g. "Du hast dich mit 🌳 eingeschätzt, Ergebnis: 5 von 8"; progress as "x von y"). Progress stays on the device. Spanisch doesn't have the self-rating yet.

## Lifecycle

New apps are added over time and old ones fade out gradually (e.g. Español 7 is to be archived at some point). Archiving: an archived app must no longer be reachable on the site but stay in GitHub so its content can be reused. Procedure: tag the last commit (`git tag archiv/<fach>-<klasse>-<monat-jahr> <commit>` and push the tag), then remove the folder and the hub entry from `main`. Retrieve content with `git show <tag>:<fach>/index.html`. (The repo is public, so archived code stays readable on GitHub, just not served as an app.) Never archive, delete or hide an app without asking.

## Structure

- `index.html` is the hub. Topics are rendered from the `TOPICS` array in its inline script. **Adding a subject = one new folder `<fach>/index.html` + one line in `TOPICS`** (`title`, `desc`, `icon`, `color`, `href`, `added: 'YYYY-MM-DD'`). Sorting is newest `added` first; on equal dates the later array entry wins. Also update the `<noscript>` fallback links.
- Month/year appears in three places that must stay in sync: the hub's `added` (the card label is derived from it), the subject's `<title>`, and its `<h1>` (currently "Dezember 2026").
- Each subject (`spanisch/`, `geographie/`) is one self-contained `index.html`: inline `<style>` and `<script>`, an inline SVG data-URI favicon in the subject's colour, title format `<Fach> 7 · <Monat> <Jahr>`, and a `‹ Alle Themen` link back to `../` at the top. `mathe/` follows a simpler pattern, see *Mathe 7*.

## Shared pattern inside a subject app

The subject apps don't share code files; each repeats the same small framework. Keep new apps consistent with it:

- Helpers at the top: `$`, `rnd`, `shuffle`, `esc` (always use `esc` for interpolated text into `innerHTML`), `load()`/`save()` wrapping `localStorage` under one key per app (`espanol7`, `geo7`) in try/catch.
- A single state object `S` with `S.screen`; `go(screen, extra)` sets state and calls `render()`, which looks up a screen function by name (e.g. `{home, quiz, result, ...}[S.screen]`) and assigns its returned HTML string to `#app`. Handlers are inline `onclick="..."` calling global functions.
- Quiz state lives in `Q` (`{i, score, done, wrong: [...]}`); flow is `start*` → `quiz` / `afterQuiz` → `answerChoice` / `answerType` → `feedback` → `next` → `result`. Best scores are saved via `save()`: Spanisch stores one best per quiz kind (`verb`, `num`); Geographie stores only the Probe-Arbeit best (`d.best`).
- Geographie defines content as a `TOPICS` array where each topic has `id`, `title`, `kann` (learning goal "Ich kann …"), `merk` (summary bullets, HTML), and a `gen()` that returns one random question (usually via `mc(...)`). Each topic also has a 🌱🌿🌳 self-rating (`setP`, stored in `d.p[id]`). Topics with `std: true` show the `STD` warning that the content didn't come from the class's slides and should be checked against notebook/atlas. Keep that distinction honest when adding content.
- Free-text answers are parsed leniently (accent-insensitive `norm` in Spanish; German number formats, units and coordinate notation like `50° N, 8° O` in Geographie).

## Design conventions

Mobile-first (max-width ~560px, `env(safe-area-inset-*)`, ≥44px tap targets), CSS custom properties in `:root` with a `prefers-color-scheme: dark` override, system font stack. No external requests: no CDNs, fonts, or analytics; everything works offline and progress stays on the device.

## Mathe 7 (launched 2026-12-04)

- `mathe/index.html` is linked from the hub (`TOPICS` entry with `added: '2026-12-04'`, plus the `<noscript>` link).
- It deviates from the shared pattern: no `S.screen`/`go()`/`render()`; screens are plain functions (`home`, `topic`, `ask`, `check`, `end`) that write into `$` (= the `#app` element), and `save(id, best)` keeps one best per topic under `mathe7`. Decision (2026-12-04): keep it as is, users don't see the difference; align it only if all apps are refactored together. The self-rating (🌱🌿🌳, `setP`) is stored under `p` in the same `mathe7` object and shown next to the result (`rel()`), not on replays.
- Content: generators `G.<topic>()` return `{q, fig, opts?, ans, unit?, why}`. `fig` is an SVG from the `fig*` helpers; triangles are drawn to scale from the given sides/angles, all other figures are sketches. Wrong answers collect in `S.wrong` and can be replayed ("Falsche nochmal"); replays don't count for the best score.
- Scope (decided by the user on 2026-12-04): the current content is enough for Klasse 7. Deliberately **not** included, don't add: composite figures, coordinate system, formula derivations, constructions (Geodreieck/Zirkel), further terms (e.g. "Drachenviereck"). The topics come from the class's topic list; the answers are computed exactly, so no UI caveat is needed.

## Content correctness

- Generated questions must always be solvable with exactly one right answer. Verify generators by recomputing each answer independently from the question text over many samples (20k per generator), and check validity (triangle inequality, angle sum, whole or half-number results, e.g. via `even()`).
- Show decimals with a comma (`de()`), accept both comma and dot as input.
- Don't put claims into the UI that nobody confirmed (e.g. school type).

## Testing

There is no test suite, but verify changes before merging. Do it in a scratch copy of the page, not in the repo.

- No Playwright. `node` is installed on the main machine (not guaranteed elsewhere). `google-chrome --headless=new` works: `--dump-dom` on a copy with an appended test `<script>` that writes its result into `document.title`; `--screenshot` for visuals.
- The headless *window* can't be narrower than 500px, and the `--blink-settings` flag has no effect on dark mode. Both work properly over the DevTools protocol (next bullet): `Emulation.setDeviceMetricsOverride` for 320–412px widths, `Emulation.setEmulatedMedia` with `prefers-color-scheme: dark` for real dark mode. Without it: `<iframe width=…>` plus `postMessage`, and a copy of the page with `@media (prefers-color-scheme:dark)` replaced by `@media all`.
- For real input behaviour, drive Chrome over the DevTools protocol (`--remote-debugging-port`, python `websockets` is installed, serve the repo with `python3 -m http.server`): `Emulation.setDeviceMetricsOverride` (mobile, 412×915), `Input.dispatchTouchEvent`, `Input.dispatchKeyEvent`. Simulated `.click()` and setting `.value` do **not** catch input bugs: a keydown handler returning `false` blocked all typing and only real key events revealed it.
- Checklist: no horizontal overflow at 320px, tap targets ≥44px, feedback and "Weiter" visible after answering on small screens, contrast ≥4.5:1 in light and dark, the on-screen keyboard doesn't hide the input.

## Pitfalls

- Never return a value from `onkeydown`/`onclick` property handlers: `false` cancels the default (typing). Write `{ if (…) … }`, not `… && …`.
- The global rule `svg *{stroke:…}` overrides `stroke="none"` attributes. Text in SVGs needs `svg text{stroke:none;fill:var(--ink)}`.
- White text on a lighter dark-mode `--pri` fails contrast. Use a separate `--btn` colour. Dark emoji such as ◼️ vanish on dark backgrounds.

## Git workflow

- `main` is public and is what gets published: every merge goes live immediately. Work on a branch, open a PR, merge it (merge commit); delete merged branches locally and on GitHub afterwards.
- `gh` is installed and logged in, the remote uses HTTPS. No git identity is configured on this machine. Existing commits use `Claude <noreply@anthropic.com>`: commit with `git -c user.name=Claude -c user.email=noreply@anthropic.com commit …` instead of changing the config.
