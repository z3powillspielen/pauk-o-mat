# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Static learning apps ("Lern-Apps") for a 7th-grade student at a Hamburg Stadtteilschule, erweitertes Niveau (Abitur after 13 years), and their classmates (parents may use them too). Each app covers its topic completely, for learning, self-checks and exam preparation. Plain HTML/CSS/JS, no build step, no dependencies, no test suite (see *Testing*), no package manager. Must work on any device (phones, tablets, desktop); main test device: Pixel 7 (412×915), Chrome. Hosted on GitHub Pages from `main`. All UI text and content is German (except target-language content in language apps).

Serve the repo root to test (`python3 -m http.server`, then open `http://localhost:8000/`). Opening a single `index.html` via `file://` works for that page, but hub/subject links (`../`, `mathe/`) are directory URLs and only resolve when served.

## Content sources and accuracy (applies to every app)

- **Sources, two kinds with different roles:** (1) *School material* the user provides (scans, photos, task lists, preparation sheets, topic lists) *for analysis only*; it decides what is actually tested. Build the content from that analysis, in our own wording and with our own tasks; don't copy it. It stays unpublished: keep it in `quellen/` (gitignored), never commit or link it. (2) The public *Bildungspläne*, which set scope, level and terminology (below). On conflict: the teacher's material decides what is practised, the Bildungsplan decides terms and level, research fills in facts. The repo is public and GitHub Pages serves everything on `main`.
- **Accuracy:** Content must match common school knowledge for Klasse 7, Stadtteilschule, erweitertes Niveau (Hamburg). **No invented facts.** Only fictional examples (names, numbers, situations) are allowed, and they must be realistic.
- **Claude checks the content.** The user does not review each app. So verify before launch (recompute answers, check against the provided material and well-established school knowledge) and say in the final report what was verified, how, and what stays uncertain. If something can't be confirmed, don't guess: mark it in the UI (like Geographie's `std: true`) or leave it out and ask.
- Requirements differ per subject (e.g. Mathe: exact, automatically verified answers; languages: correct grammar and vocabulary of the target language; Geographie: facts, maps, numbers). Record subject-specific rules in that subject's section.
- **Bildungsplan:** The reference is the Stadtteilschule plan, Jg. 5–11, version 2022 (not the Gymnasium plans). The PDFs live locally in `bildungsplaene/` (gitignored: all carry "Alle Rechte vorbehalten" and no permission to redistribute was found, so they must not be committed or served). `BILDUNGSPLAENE.md` lists the official sources with download links (re-download command inside) and records which part of the plan each app is based on; keep its *Lehrplanbezug* table up to date. Several plans are Studienstufe plans and irrelevant for Klasse 7. Read them with `pdftotext -layout`. **Fresh clone or cloud session:** `bildungsplaene/` and `quellen/` are empty there (gitignored). Download only the plan you need from the table in `BILDUNGSPLAENE.md` (one `curl -sLO --output-dir bildungsplaene <URL>`, not all 37). If `pdftotext` is missing, read the PDF pages directly (max. 20 pages per call). If there is no network access, ask the user instead of guessing. School material from `quellen/` has to be provided again in each such session. Bold/italic marks (which show the level, e.g. "bis zum mittleren Schulabschluss") get lost that way: if the level matters, view the page as an image. The Bildungsplan sets scope and terminology (e.g. "Drachenviereck"); the teacher's topic list decides what is actually tested. Check each app against the matching module.
- **Research:** Researching reliable web sources is allowed and expected, especially for Geographie and MINT. Prefer official and educational sources (Bildungspläne, Landesbildungsserver, Statistisches Bundesamt, DWD, BKG, NASA/ESA, PTB, universities/authorities, established textbooks and encyclopedias); no forums or content farms. Cross-check facts with at least two independent sources, note the year for data that changes (population, records), rewrite in our own words (copyright), and name the sources in the final report.
- **Fokus material:** School material may mark content as "Fokus" (in addition to what "Entdecker", i.e. everyone, practises). It is only for students aiming for the Abitur after 12 years (not 13). Whenever something is marked "Fokus", include it in the app and label it clearly in the UI as Fokus-only. Applies to every subject.
- Unknown yet: which further subjects, and their specific rules. Ask when a new subject starts.

## Learning experience

- Address the learner with "du"; friendly and motivating, suited to a 13-year-old.
- Where possible, offer the self-rating (🌱🌿🌳) and store results, and show both in a friendly way in relation to each other (self-rating next to the actual result, e.g. "Du hast dich mit 🌳 eingeschätzt, Ergebnis: 5 von 8"; progress as "x von y"). Progress stays on the device.

## Lifecycle

New apps are added over time and old ones fade out gradually (Español 7 was archived on 2026-12-04 as tag `archiv/spanisch-7-dezember-2026`; its content is retrievable with `git show archiv/spanisch-7-dezember-2026:spanisch/index.html`). Archiving: an archived app must no longer be reachable on the site but stay in GitHub so its content can be reused. Procedure: tag the last commit (`git tag archiv/<fach>-<klasse>-<monat-jahr> <commit>` and push the tag), then remove the folder and its `SUBJECTS` entry from `main` (or, to only hide it from the hub first, set `hidden: true`). Retrieve content with `git show <tag>:<fach>/index.html`. (The repo is public, so archived code stays readable on GitHub, just not served as an app.) Never archive, delete or hide an app without asking.

## Structure and framework

A subject app is **content only**; the page, design, quiz flow, self-rating and storage come from the shared framework (`shared/`). Plain script tags, no modules/build, so `file://` and GitHub Pages both work.

- `shared/subjects.js`: the **registry** (`SUBJECTS`: `id`, `key` = localStorage key, `title`, `sub`, `desc`, `icon`, `color` (one hex), `added: 'YYYY-MM-DD'`, optional `hidden`; `lang` is only mentioned in a comment, no code reads it). `<title>`, `<h1>`, favicon, theme-color, month label ("Dezember 2026") and the whole palette (hue, button colour with ≥5.2:1 contrast for white text, dark-mode accent) are derived from it. The hub takes only title, description, icon, colour and month from it. `key` of an existing subject must never change (progress would be lost).
- `shared/lern.css`, `shared/lern.js`: design and engine (`L`: home with self-rating and "Ich kann …" cards, learn page, quiz, Probe-Arbeit, result with per-topic breakdown, "Falsche nochmal", best scores). `lern.js` also defines global helpers for content: `$ rnd rint shuffle esc fmt de mc pickWrongs`. Do **not** redeclare these (or `L`, `PROG`, `FOKUS`, `lern`, `lernTheme`, or `SUBJECTS`, `MONTHS`, `monthLabel` from `subjects.js`) in content files: a duplicate top-level `const`/`function` is a SyntaxError that kills the whole file.
- `<fach>/index.html` is the same standard shell for every subject (copy `shared/shell.html`); `<fach>/inhalt.js` holds the content and ends with `lern('<id>', {topics, n?, probe?, keys?, std?, css?})`. `index.html` (hub) renders itself from `SUBJECTS` (hidden ones are skipped; no per-subject noscript list). It has its own inline CSS and `esc` and loads neither `lern.css` nor `lern.js`, so design changes in `shared/` don't reach it.
- **New subject = (1) one line in `SUBJECTS`, (2) `<fach>/index.html` copied from `shared/shell.html`, (3) `<fach>/inhalt.js`.** `mathe/inhalt.js` is the smallest example, `geographie/inhalt.js` the one with free-text answers, parsers, SVGs and `std`.
- Don't use `_`-prefixed folders (Jekyll on GitHub Pages drops them). Pages caches files ~10 min (`Cache-Control: max-age=600`): the shells include `shared/*?v=2`; **bump `?v=N` in all shells (and the hub) when `lern.js`/`subjects.js` change in a way old content can't handle.**

### Authoring contract (what `inhalt.js` provides)

- **Topic:** `{id, title, kann: '… ich kann …', icon?, learn | merk, std?, gen}`. `learn` = HTML string (or function); `merk` = array of HTML strings (or functions, evaluated on render). `std: true` shows `cfg.std` (the "didn't come from the class's slides" warning). `id` must not be `p`, `best`, `bestF` or `txt` (storage keys). `gen()` returns one random question. `fokus: true` marks Fokus content (see *Content sources*): badge, notice, own section on the home page, excluded from the normal Probe-Arbeit; if `cfg.probe` is set, a second "Probe-Arbeit Fokus" includes everything. A topic with `write: {task, checks, min, max}` instead of `gen` is an ungraded writing task (textarea, sentence count, self-check list).
- **Question:** `{prompt, sub?, fig?, opts?, answer, explain, unit?, check?, hint?, hintIf?}`; `prompt`, `sub`, `explain`, `fig` are **HTML** (use `esc` for interpolated text). With `opts` (array, already shuffled, usually via `mc(prompt, sub, right, wrongs, explain, {fig})`) it is multiple choice; without, a text field: a number `answer` is compared as a number (comma or dot), otherwise provide `check(v) → bool` and a string `answer`. `cfg.keys` adds on-screen special characters (e.g. `['°','ü','ö']`) under non-numeric text fields. A third type is tap-to-correct: `tap: [[shown, correct], …]` (one pair per word, tapping toggles the first letter's case; `answer` must differ between different questions). The engine sets `topic`; don't.
- Every `gen` pool needs at least `n` distinct items (sentences, texts …), better more; otherwise runs are silently shorter than `n` and "Bestwert n/n" is unreachable. For tap questions the text is the item.
- `cfg.n` sets the questions per topic run (default 8). `cfg.probe: n` adds a Probe-Arbeit (one question per topic, then random up to n). `cfg.css` adds subject-specific CSS (e.g. SVG classes); drawings with class `m` get the shared line-drawing style.
- **Storage** (key from the registry, shape fixed since the first apps): `{<topicId>: best of n, best: best Probe, bestF: best Probe Fokus, p: {<topicId>: 1..3}, txt: {<topicId>: own text}}`. Bests are max; "Falsche nochmal" replays never count. Progress stays on the device.
- Engine behaviour that must keep working (re-check after touching `lern.js`): Enter submits and never blocks typing, "Weiter" visible after answering on small screens, abort asks for confirmation, `.opts.one` for <3 options, dedupe of generated questions by prompt/sub/answer/figure (tap questions: by their corrected text only), self-rating shown next to the result only for first topic runs.


## Design conventions

Mobile-first (max-width ~560px, `env(safe-area-inset-*)`, ≥44px tap targets), CSS custom properties in `:root` with a `prefers-color-scheme: dark` override, system font stack. No external requests: no CDNs, fonts, or analytics; everything works offline and progress stays on the device.

## Mathe 7 (launched 2026-12-04)

- Registry entry `added: '2026-12-04'`; content in `mathe/inhalt.js`. Generators `G.<topic>()` return `{q, fig, opts?, ans, unit?, why}` and are converted by `adapt()` into the standard question (`esc`/`de` applied there). `fig` is an SVG from the `fig*` helpers (class `m`); triangles are drawn to scale from the given sides/angles, all other figures are sketches. Answers are always whole numbers (`even()` keeps products even).
- Scope (decided by the user on 2026-12-04): the current content is enough for Klasse 7. Deliberately **not** included, don't add: composite figures, coordinate system, formula derivations, constructions (Geodreieck/Zirkel), further terms (e.g. "Drachenviereck"). The topics come from the class's topic list; the answers are computed exactly, so no UI caveat is needed.

## Geographie 7

- Content in `geographie/inhalt.js`: Probe-Arbeit with 15 questions, on-screen keys `°`, `ü`, `ö`. Topics with `std: true` show the `STD` warning (not from the class's slides).
- Free-text input: scale answers read `1.500` as 1500 and `1.5` as a decimal (`parseNum`); coordinates allow ±1° (`checkCoord`).
- Not yet compared with the Bildungsplan (see `BILDUNGSPLAENE.md`).

## Deutsch 7 (Groß- und Kleinschreibung)

- Content in `deutsch/inhalt.js`, from the class's checklist ("Entdecker" and "Fokus"). Rules follow the Amtliches Regelwerk 2024, §§ 37 and 55–58.
- Only unambiguous cases: no spelling where both forms are allowed (e.g. "von neuem/Neuem"). Capitalisation checks are case-sensitive.
- In the sentence banks `*word` marks where an error may be inserted: never the first word of a sentence, and never where the flipped form could also be correct (e.g. "etwas warmes Essen").
- The class has no agreed colours for "Schreiben – Untersuchen – Verbessern" (asked 2026-12-11); don't invent any.

## Content correctness

- Generated questions must always be solvable with exactly one right answer. Verify generators by recomputing each answer independently from the question text over many samples (20k per generator), and check validity (triangle inequality, angle sum, whole or half-number results, e.g. via `even()`).
- Show decimals with a comma (`de()`), accept both comma and dot as input.
- Don't put claims into the UI that nobody confirmed (e.g. school type).

## Testing

There is no test suite apart from `pruefe-wiederholungen.js`; verify changes before merging. Do it in a scratch copy of the page, not in the repo.

Repeats, after every content or engine change (all subjects, all topics must say OK):

```
node pruefe-wiederholungen.js
```

Syntax check, once per subject. It also catches duplicate top-level names across the scripts, which checking each file on its own misses; it does not check behaviour:

```
cat shared/subjects.js shared/lern.js mathe/inhalt.js | node --check
```

- No Playwright. `node` is installed on the main machine (not guaranteed elsewhere). `google-chrome --headless=new` works: `--dump-dom` on a copy with an appended test `<script>` that writes its result into `document.title`; `--screenshot` for visuals.
- The headless *window* can't be narrower than 500px, and the `--blink-settings` flag has no effect on dark mode. Both work properly over the DevTools protocol (next bullet): `Emulation.setDeviceMetricsOverride` for 320–412px widths, `Emulation.setEmulatedMedia` with `prefers-color-scheme: dark` for real dark mode. Without it: `<iframe width=…>` plus `postMessage`, and a copy of the page with `@media (prefers-color-scheme:dark)` replaced by `@media all`.
- For real input behaviour, drive Chrome over the DevTools protocol (`--remote-debugging-port`, python `websockets` is installed, serve the repo with `python3 -m http.server`): `Emulation.setDeviceMetricsOverride` (mobile, 412×915), `Input.dispatchTouchEvent`, `Input.dispatchKeyEvent`. Simulated `.click()` and setting `.value` do **not** catch input bugs: a keydown handler returning `false` blocked all typing and only real key events revealed it.
- **Framework changes** (`shared/`): compare generator output of old vs. new with a seeded `Math.random` (`git show main:<fach>/…` gives the old version), recompute answers independently, then run the flows over CDP in 412px light and 320px dark, and measure contrast from computed styles. Real touch and key events only (see above).
- Checklist: no horizontal overflow at 320px, tap targets ≥44px, feedback and "Weiter" visible after answering on small screens, contrast ≥4.5:1 in light and dark, the on-screen keyboard doesn't hide the input.

## Pitfalls

- Never return a value from `onkeydown`/`onclick` property handlers: `false` cancels the default (typing). Write `{ if (…) … }`, not `… && …`.
- The shared rule `svg.m *{stroke:…}` overrides `stroke="none"` attributes; text in such SVGs is handled by `svg.m text{stroke:none;fill:var(--ink)}`. Give hand-drawn figures class `m`; subject-specific SVG classes go into `cfg.css`.
- White text on a lighter dark-mode `--pri` fails contrast. Use a separate `--btn` colour. Dark emoji such as ◼️ vanish on dark backgrounds.

## Git workflow

- `main` is public and is what gets published: every merge goes live immediately. Work on a branch, open a PR, merge it (merge commit); delete merged branches locally and on GitHub afterwards.
- `gh` is installed and logged in, the remote uses HTTPS. No git identity is configured on this machine. Existing commits use `Claude <noreply@anthropic.com>`: commit with `git -c user.name=Claude -c user.email=noreply@anthropic.com commit …` instead of changing the config.
