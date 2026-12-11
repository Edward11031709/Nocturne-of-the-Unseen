# Changelog

All notable changes to this project are recorded here.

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
