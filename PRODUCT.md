# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Go developers** who want to lint a module, understand a diagnostic, configure rules for a team, or wire Serenity into CI. They arrive from a terminal diagnostic, a search, or the landing page, usually with one concrete question.
- **Coding agents** (Claude Code, Codex and similar) acting for those developers. They read the docs as Markdown, follow the Serenity skill, and need exact commands, config keys and rule names without parsing a web UI.

## Product Purpose

Serenity is a Go linter with configurable rules, source-level diagnostics and opt-in fixes. The documentation (`/docs/*`) must let a person or an agent install it, run a first check, look up any rule or flag, configure it, and apply fixes safely. Success: the reader finds the exact answer (command, key, rule) quickly and can hand the task to an agent in one action.

## Positioning

Every rule has one stable name (output, config and suppressions) that says what it wants (`no-`, `use-` or `max-`) and a numeric ID, and fixes are classified as safe, unsafe or manual. The docs expose these facts as first-class, addressable reference, for humans and as Markdown for agents.

## Operating Context

- Readers switch between the terminal, their editor and the docs; many arrive at a single rule from a diagnostic.
- Agents fetch `/llms.txt`, `/llms-full.txt`, per-page `.md` files, `/SKILL.md` and `/schema.json`, and install the skill with `npx skills add serenitysz/docs`.
- Config lives in `serenity.json` or `serenity.jsonc`; the JSON Schema is served at `/schema.json`, and at `/v<version>/schema.json` for each release.

## Capabilities and Constraints

- React + Vite SPA with build-time prerendering of every docs route; Markdown resources are generated from the same content source (`src/pages/docs/content.ts`, `rules.ts`). Deployed on Vercel.
- Rule facts (name, ID, group, summary, presets, setting, fixes, and what does the same in Revive and golangci-lint) and the config keys come from the Serenity binary: `npm run sync` writes `src/data/rules.json` and `public/schema.json` again. `rules.ts` only has what the docs add: details, limitations and examples.
- Decisions (2026-12-19): docs share the landing brand soberly; rules get an index plus one page per rule; agent actions live in one per-page menu; theme follows the system with a saved manual toggle.

## Brand Commitments

- Name "Serenity", the gopher logo (`src/assets/serenity-logo.png`), the landing palette (navy ink, sky blue, yellow highlight) and Fredoka/Nunito type.
- The user rejected a playful/infantile docs look: no illustrations or toy elements in the reading area.

## Evidence on Hand

- Real rule catalog with before/after Go examples (`src/pages/docs/rules.ts`), CLI reference, config schema, agent skill (`skills/serenity/SKILL.md`).
- One measured benchmark exists: serenity/bench/compare.py (Serenity, Revive and golangci-lint on pinned projects, 2026-12-19), shown on the landing comparison with its methodology. No testimonials or adoption numbers exist; do not invent them, and rerun the benchmark rather than editing its numbers.

## Product Principles

1. The exact answer first: commands, keys and rule names are visible, copyable and linkable.
2. One source, two readers: every page renders for humans and as clean Markdown for agents.
3. Safety is explicit: safe, unsafe and manual fixes are always distinguishable.
4. Calm, not cute: the brand is present, the reading surface is serious.

## Accessibility & Inclusion

WCAG 2.2 AA: keyboard-complete navigation and search, visible focus, sufficient contrast in both themes, reduced-motion support.
