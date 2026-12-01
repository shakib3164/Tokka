# Chunk Plan — `DOC-00`: Stage-0 Documentation & Planning

- **Wave:** 0
- **Depends:** None
- **PD items to settle:** None (seeds `PD-01`–`PD-12` in `docs/DECISIONS.md`)
- **Read first:** `Gudeline.md`

---

## Goal & Overview
Establish the complete documentation, architecture, rules, network protocol, rendering/audio specs, screen specs, and wave-ordered chunk plans for **Tokka** before writing any application code or installing npm dependencies.

## Files Owned
- `AGENTS.md`
- `docs/README.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/DECISIONS.md`
- `docs/CONTRIBUTOR_PROMPT.md`
- `docs/PRODUCT_SPEC.md`
- `docs/ARCHITECTURE.md`
- `docs/GAME_RULES.md`
- `docs/NETWORK_PROTOCOL.md`
- `docs/RENDERING_AND_AUDIO.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/PERFORMANCE.md`
- `docs/screens/*.md` (7 files)
- `docs/plan/**/*.md` (14 files)
- `docs/learn/README.md`
- `docs/reference/README.md`

## Specification
- Strictly documentation-only session (`DOC-00`): zero `package.json`, `npm install`, or `src/` files.
- Encode `AGENTS.md` strictly under `12,000` characters.
- Seed `PD-01`, `PD-03`, `PD-09` as `Accepted` per user decisions and `PD-02`, `PD-04`–`PD-08`, `PD-10`–`PD-12` as `Proposed`.

## Tasks
- [x] Author `AGENTS.md` under `12,000` characters with 6-step read order, chunk loop, Contract Lock, ask-first gates, and verification rules.
- [x] Create core planning docs (`README.md`, `IMPLEMENTATION_PLAN.md`, `DECISIONS.md`, `CONTRIBUTOR_PROMPT.md`).
- [x] Create technical specs (`PRODUCT_SPEC.md`, `ARCHITECTURE.md`, `GAME_RULES.md`, `NETWORK_PROTOCOL.md`, `RENDERING_AND_AUDIO.md`, `DESIGN_SYSTEM.md`, `PERFORMANCE.md`).
- [x] Create all 7 compact 5-section screen specs in `docs/screens/`.
- [x] Create all 14 disjoint chunk specs in `docs/plan/` across Waves 0–7.
- [x] Create `docs/learn/README.md` and `docs/reference/README.md`.
- [x] Mark `DOC-00` as `[x]` in `docs/IMPLEMENTATION_PLAN.md` with Activity Log row and verify `AGENTS.md` length.

## Acceptance Checks
- **Automated:** `(Get-Content -Raw AGENTS.md).Length < 12000`; all 35 files exist; zero `src/` or `package.json` files created.
- **Manual:** Human reviews `PD-02`, `PD-04`–`PD-08`, and `PD-10`–`PD-12` in `docs/DECISIONS.md` and signs off before `FND-01` begins.

## Out of Scope
- Any `npm install`, `package.json`, Vite/Node scaffolding, or TypeScript source code.
