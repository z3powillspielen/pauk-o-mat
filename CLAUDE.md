# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Static learning apps ("Lern-Apps") for a 7th-grade student (Hamburg school). Plain HTML/CSS/JS, no build step, no dependencies, no tests, no package manager. All UI text and content is German (except target-language content, e.g. Spanish).

Serve the repo root to test (`python3 -m http.server`, then open `http://localhost:8000/`). Opening a single `index.html` via `file://` works for that page, but hub/subject links (`../`, `spanisch/`) are directory URLs and only resolve when served.

## Structure

- `index.html` is the hub. Topics are rendered from the `TOPICS` array in its inline script. **Adding a subject = one new folder `<fach>/index.html` + one line in `TOPICS`** (`title`, `desc`, `icon`, `color`, `href`, `added: 'YYYY-MM-DD'`). Sorting is newest `added` first; on equal dates the later array entry wins. Also update the `<noscript>` fallback links.
- Month/year appears in three places that must stay in sync: the hub's `added` (the card label is derived from it), the subject's `<title>`, and its `<h1>` (currently "Dezember 2026").
- Each subject (`spanisch/`, `geographie/`) is one self-contained `index.html`: inline `<style>` and `<script>`, an inline SVG data-URI favicon in the subject's colour, title format `<Fach> 7 · <Monat> <Jahr>`, and a `‹ Alle Themen` link back to `../`.

## Shared pattern inside a subject app

The subject apps don't share code files; each repeats the same small framework. Keep new apps consistent with it:

- Helpers at the top: `$`, `rnd`, `shuffle`, `esc` (always use `esc` for interpolated text into `innerHTML`), `load()`/`save()` wrapping `localStorage` under one key per app (`espanol7`, `geo7`) in try/catch.
- A single state object `S` with `S.screen`; `go(screen, extra)` sets state and calls `render()`, which looks up a screen function by name (e.g. `{home, quiz, result, ...}[S.screen]`) and assigns its returned HTML string to `#app`. Handlers are inline `onclick="..."` calling global functions.
- Quiz state lives in `Q` (`{i, score, done, wrong: [...]}`); flow is `start*` → `quiz` / `afterQuiz` → `answerChoice` / `answerType` → `feedback` → `next` → `result`. Best scores are saved via `save()`: Spanisch stores one best per quiz kind (`verb`, `num`); Geographie stores only the Probe-Arbeit best (`d.best`).
- Geographie defines content as a `TOPICS` array where each topic has `id`, `title`, `kann` (learning goal "Ich kann …"), `merk` (summary bullets, HTML), and a `gen()` that returns one random question (usually via `mc(...)`). Each topic also has a 🌱🌿🌳 self-rating (`setP`, stored in `d.p[id]`). Topics with `std: true` show the `STD` warning that the content didn't come from the class's slides and should be checked against notebook/atlas. Keep that distinction honest when adding content.
- Free-text answers are parsed leniently (accent-insensitive `norm` in Spanish; German number formats, units and coordinate notation like `50° N, 8° O` in Geographie).

## Design conventions

Mobile-first (max-width ~560px, `env(safe-area-inset-*)`, ≥44px tap targets), CSS custom properties in `:root` with a `prefers-color-scheme: dark` override, system font stack. No external requests: no CDNs, fonts, or analytics; everything works offline and progress stays on the device.
