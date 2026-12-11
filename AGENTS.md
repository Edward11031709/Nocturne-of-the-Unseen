# 幽玄星夜 / Nocturne of the Unseen — Agent Guidelines

## Mandatory persistent product context
Before any planning, implementation, debugging, refactoring, testing, or release work, read docs/PRODUCT_SPEC.md, this file, README.md (if present), docs/CHANGELOG.md (if present), current source files, and recent commits. Do not rely solely on chat summaries or memory. docs/PRODUCT_SPEC.md is the canonical product requirements and decision log.
If the user gives a newer explicit instruction that supersedes the spec, update the spec and dated decision log in the same work session.

## Product direction
- Working title: 幽玄星夜 (Nocturne of the Unseen); provisional until player feedback and name clearance.
- Traditional Chinese (Taiwan) is default. Build and maintain English localization alongside it.
- Original mystery/fantasy RPG: anomaly exploration, rule deduction, supernatural progression, forbidden-item collection, and eerie companion contracts.
- GitHub Pages is public preview/testing; itch.io is short-term primary player release target.

## Execution principles
- Optimize for a polished, playable MVP and earliest sensible release; do not over-engineer.
- Make reversible, free, clearly aligned decisions autonomously. Ask before paid services, destructive changes, major scope pivots, or legally uncertain releases.
- Do not claim work, tests, deployments, or integrations that have not actually succeeded.
- Prefer repository-native documentation and implementation over generating downloadable files.
- Preserve working functionality and player saves unless explicitly approved otherwise; inspect before changing.
- Test the smallest relevant scope and report actual results and limitations.
- Keep requirements planned/in progress until implemented and verified.
- Keep Traditional Chinese UI copy natural for Taiwan; English should be idiomatic localization.
- Never commit secrets, credentials, private user data, or unauthorized assets.
- Keep substantive changes cohesive and playable; avoid disconnected mockups or inactive controls.
- Do not remove or rewrite repository history destructively.

## MVP guardrails
- First vertical slice: hub, short original anomaly scenarios, meaningful deduction, forbidden artifact, companion, progression, and return/reward loop. Follow P0/P1/P2 scope in product spec.
- Defer open world, multiplayer, procedural generation, and freely switchable 2D/3D modes unless proven essential.
- Use free/open tools and assets where feasible; record provenance and licenses. No spending without approval.
- Inspiration only at abstract genre/mechanics level. Do not copy protected characters, names, settings, plot, rule text, item/ability names, art, or music.

## Testing and release
- Run available syntax, interaction-flow, and responsive checks; document what could not be browser-tested.
- Update docs/CHANGELOG.md for substantive changes and keep product spec status/decision log current.
- Verify GitHub Actions and live Pages URL before reporting deployment as live.
- itch.io export must be self-contained, have index.html at ZIP root, and work after extraction in a clean environment.

## Reporting
Report what changed, commit reference, user action needed (explicitly say none if none), next step, tests/status/risks/costs as relevant.
