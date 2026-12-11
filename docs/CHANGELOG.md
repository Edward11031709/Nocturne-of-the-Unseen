# Changelog

All notable changes to this project are recorded here.

## 2026-12-11 — Rule-anomaly expansion v0.4.0
- Player feedback after v0.3.0: keep polishing, add more rule-anomaly scenarios; the two existing zones felt like a tutorial and too short. v0.4.0 repositions Observatory/Belfry as the Prologue (tutorial chapter) and adds Chapter One with three full original rule-anomaly zones (still one self-contained `index.html`, no external assets/CDN, itch.io ZIP-ready). Estimated total playtime ~60-75 minutes.
- Midnight Train: broadcast-calls-your-name rule + shifting seat numbers; ticket-stub item chain (timetable anchor, conductor's door, luggage whistle, night pass gate), seat-number sequence puzzle, broadcast-discernment Rule Trial (respond/silent/stand). Relic: Ticket Without a Terminus (SSR, mechanism mistakes halved).
- Rainy-Night Hotel: nonexistent fourth floor + knock-three-times rule; key/elevator/coin/talisman item chain, spot-the-anomaly puzzle, knock-judgment Rule Trial (open only on the third knock). Relic: Fourth-Floor Keycard (SR, first wrong-item use absorbed).
- Late-Night Convenience Store: don't look at the clerk's shadow + red price tags; shopping-list/loyalty-card/receipt item chain, shelf-hunt puzzle with red-tag traps, clerk-shadow evasion Rule Trial. Relic: Shadow Receipt (SR, high-risk action Disorder halved). Closed Library shown as locked next-chapter preview.
- Accessibility (player request): no mechanic relies on sound alone. A top ticker marquee gives every sound-driven state an equivalent bilingual visual cue with danger/safe/info colors and icons (bell toll, broadcast calling your name, knock count, clerk shadow), plus scene border glow, knock dots, and optional vibration (`navigator.vibrate`). Settings toggles for visual cues and vibration, both default on; the game is fully playable muted with identical judgment windows.
- Systems: chapter map with difficulty/time/completion/relic on zone cards; two new research abilities (Silent Earplugs, Anomaly Archive Index); companion Bond Lv.5 whispers twice; achievements (first S, low-Disorder clear, chapter one, collector, all zones, silent bond); ending titles by grade/collection; repeat-clear Insight (including bonuses) scaled to prevent farming.
- Save v4; v3/v2/legacy saves migrate automatically (progress, relics, companion, research, language, mid-run state preserved; new settings/achievements backfilled). Bilingual zh/en for all new content.
- Tests: `tests/v04-rule-anomalies.test.mjs` added (10 tests: zones/unlock chain, new judges, ticker accessibility mapping, muted-playthrough logic, v3->v4 migration, relic/research effects, anti-farm economy, achievements/endings); full suite 27/27. Scripted DOM playthrough verified all three new zones end-to-end while muted (ticker + vibration) plus prologue regression. Headless screenshots still blocked by sandbox browser policy; real-browser/mobile visual check still required.

## 2026-12-11 — Mobile-game overhaul v0.3.0
- Player feedback after v0.2.0 playtest: not polished enough, no mobile-game feel, too much text, rules not engaging. v0.3.0 rebuilds presentation and gameplay around hands-on mechanisms (still one self-contained `index.html`, no external assets/CDN, itch.io ZIP-ready).
- Art direction (original, genre-level inspiration only — no copied characters, motifs, UI assets or names): washi texture, gold-foil borders, cloud/wave bands, falling sakura petals, hanging lanterns, vertical title accents; courtyard home screen with large investigator/companion portraits, currency-style HUD pills, anomaly announcement card, fixed bottom navigation with red-dot badges; rarity frames (SSR/SR) on relics and companion; reward-ray settlement.
- Escape-room gameplay: scene objects can be picked up into an inventory bar; select an item and use it on objects (matches light lamps, brass key opens the chart cabinet for a gear, gear repairs the clock; crank raises the plaque for the bell clapper). Wrong-item use gives feedback and +3 Disorder; object states visibly change (lit lamps glow, cabinet unlocks).
- Three hands-on mini-games: star-chart linking (Observatory), rune memory matching and belfry gear-ring calibration (Sunken Belfry). Solving grants settlement Insight bonus; mistakes raise Disorder.
- Playable rules: after assembling the deduction, a Rule Trial makes the anomaly rule real — catch the lagging shadow in the golden window (Observatory; wrong deduction narrows it) or cross stepping stones only during bell silence (Belfry; moving during a toll resets progress and raises Disorder).
- Step-by-step coach-mark tutorial (golden rings): enter zone → pick up item → select item → use it on the lamp, so the first mechanism is solved hands-on within the first minute.
- Save v3; v2 and legacy saves migrate automatically, including mid-expedition runs (new item/flag/puzzle fields backfilled). Bilingual zh/en for all new content; keyboard focus, reduced-motion, mute/volume preserved.
- Tests: `tests/v03-mobile-game.test.mjs` added (7 tests); full suite 17/17. Scripted DOM playthrough verified courtyard → pickup → item use → star/rune/ring puzzles → deduction → both rule trials → graded settlement in both zones.

## 2026-12-11 — Vertical slice v0.2.0
- Rebuilt `index.html` from the text prototype into a visual vertical slice (still a single self-contained file, no external assets or CDN, itch.io ZIP-ready with `index.html` at root).
- Presentation: procedural SVG scenes for both zones (Midnight Observatory, The Sunken Belfry), investigator/companion portraits, clickable scene hotspots, starfield canvas, fog, transitions, responsive layout, visible keyboard focus, `prefers-reduced-motion` support.
- Gameplay loop: base hub with tabs (zones / relics / companion / research / log / settings) → hotspot investigation with categorized clue notebook → three-slot rule-assembly deduction → branching action choices (seal / enter / leave) → Disorder (失序) risk with voluntary retreat and forced extraction at 100 → graded settlement (S/A/B/C) with Insight rewards and anti-duplicate settlement.
- Systems: two zones (second unlocks after clearing the first), two relics with appraisal + equip effects, Silent Guide companion (deduction whisper + Disorder reduction, bond levels), two research abilities (Echo Sight, Stillmind Training), expedition log, first-run tutorial.
- Audio: WebAudio-synthesized ambient pad and interaction sounds with mute + volume control persisted in save.
- Save v2 with version field; legacy `notu-proto` saves migrate automatically (relic, companion, language, clear state preserved). Reset requires confirmation. Mid-expedition state persists across reload.
- Full Traditional Chinese / English localization for all new UI and content.
- Added `tests/vertical-slice.test.mjs` (10 tests: i18n parity, bilingual content, one correct deduction option per slot, save migration, disorder modifiers, grades/rewards, anti-duplicate settlement, retreat, self-containment). Verified with `node --test` (10/10) and a scripted DOM playthrough of the full loop. Headless-browser screenshots could not be captured in the build sandbox (browser startup policy); visual layout still needs a real-browser check before release.

## 2026-12-11
- Added docs/PRODUCT_SPEC.md as the canonical persistent product requirements, roadmap, acceptance criteria, test matrix, and dated decisions.
- Updated AGENTS.md to require reading the product specification before every development session and keeping it current.
- Added GitHub Pages Actions workflow; repository settings still need Pages source configured as GitHub Actions and deployment verified.

- Expanded PRD traceability section to explicitly capture additional discussed preferences, progression/narrative boundaries, release workflow, milestone route, and unconfirmed items.
