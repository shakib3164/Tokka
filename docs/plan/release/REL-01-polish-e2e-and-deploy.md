# Chunk Plan — `REL-01`: Multi-Tab QA, Audit & Prod Deployment

- **Wave:** 7
- **Depends:** `ENG-03`, `UI-03`
- **PD items to settle:** `PD-12`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/PERFORMANCE.md` -> `REL-01`

---

## Goal & Overview
Conduct an end-to-end multi-tab & mobile-viewport QA pass, verify live WebSocket anti-cheat redaction in browser DevTools, record real FPS and bundle metrics in `docs/PERFORMANCE.md`, finalize the production single-server build & deployment config, and write the root `README.md`.

## Files Owned
- `README.md`
- `Dockerfile`
- `render.yaml`
- `docs/PERFORMANCE.md` *(populate Measurement Log table)*
- `server/src/index.ts` *(verify production static serving path & graceful shutdown only if adjustments needed)*

## Specification
1. **Production Build & Static Serving:** Verify `npm run build` compiles `shared` -> `client` -> `server`, and `NODE_ENV=production node server/dist/index.js` serves the built React app + Socket.IO on a single port (`PORT`).
2. **Multi-Tab & Anti-Cheat Audit:**
   - Run 4-tab match (1 Victim + 3 Attackers) and inspect Victim tab's WebSocket frames in DevTools during `BUZZER_COUNTDOWN`, `BUZZER_DRAW`, `SLAP_ANIMATION`, and `GUESS_PHASE` — confirm zero occurrences of `slapperId` or false-start identities.
   - Verify 1 human + 2 AI bots mode plays cleanly through `MATCH_END` and `Play Again`.
3. **Mobile & FPS Audit:**
   - Test `375×667` portrait and `667×375` landscape viewports: zero horizontal overflow, zero vertical scroll during buzzer draw, all touch targets `>= 44px`/`48px`, `SLAP!` button `>= 72px`.
   - Record client gzipped JS bundle size (`< 250 KB`) and observed Canvas FPS in `docs/PERFORMANCE.md`.
4. **Deployment Artifacts & README:** Add clean `README.md` (local setup, `npm run dev`, `npm run check`, custom `.mp3`/`.wav` SFX swap guide, deploy instructions), `Dockerfile`, and `render.yaml` for single-instance hosting.

## Tasks
- [ ] Run `npm run build` and test production single-server mode (`NODE_ENV=production node server/dist/index.js`) on `http://localhost:3001`.
- [ ] Perform multi-tab QA + Victim WebSocket DevTools inspection + AI bot match test + mobile viewport audit; log any bug fixes via Deviation Log if out-of-scope files need small fixes.
- [ ] Populate the Verification & Measurement Log in `docs/PERFORMANCE.md` with observed bundle size, FPS, and WS audit results.
- [ ] Write `README.md`, `Dockerfile`, and `render.yaml`.
- [ ] Run final `npm run check` and confirm all 4 checks pass with zero warnings.

## Acceptance Checks
- **Automated:** `npm run check` and `npm run build` pass cleanly; client JS gzip size `< 250 KB`.
- **Manual:** Complete 4-tab + mobile viewport + production server verification checklist with observed metrics logged in `docs/PERFORMANCE.md`.

## Out of Scope
- Adding new v2 features (accounts, DB, chat, Redis multi-instance scaling).
