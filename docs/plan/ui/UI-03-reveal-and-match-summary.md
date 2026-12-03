# Chunk Plan — `UI-03`: Round Reveal, Role Swap & Match Summary

- **Wave:** 6
- **Depends:** `UI-02`
- **PD items to settle:** `PD-06`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/screens/round-reveal.md` -> `docs/screens/match-summary.md` -> `UI-03`

---

## Goal & Overview
Implement the post-guess `REVEAL_AND_SWAP` overlay (culprit callout, role-swap celebration/stay-on-stool banner, live scoreboard deltas, reveal SFX) and the final `MatchSummaryPage` (Top 3 podium, match awards, full leaderboard, and Play Again / Leave Room flow).

## Files Owned
- `client/src/features/results/RoundRevealOverlay.tsx`
- `client/src/features/results/LiveScoreStrip.tsx`
- `client/src/features/results/PodiumView.tsx`
- `client/src/features/results/AwardsGrid.tsx`
- `client/src/pages/MatchSummaryPage.tsx`
- `client/src/pages/GameStagePage.tsx` *(mount `RoundRevealOverlay` when `phase === 'REVEAL_AND_SWAP'`)*

## Specification
1. `RoundRevealOverlay.tsx` & `LiveScoreStrip.tsx`:
   - Displays over the `CanvasStage` during `REVEAL_AND_SWAP` (`4s` countdown):
     - If `guessedAttackerId === slapperId`: `"CAUGHT RED-HANDED!"`, Victim `+1`, bold `"ROLE SWAP!"` badge showing new Victim.
     - Else: `"CLEAN GETAWAY!"` (or `"TIME'S UP!"`), Slapper `+1`, `"Victim stays on the stool!"`.
   - Plays `guess_correct` or `guess_wrong` SFX once on phase entry.
   - `LiveScoreStrip` shows sorted scores with animated `+1` badge on this round's scorer.
2. `MatchSummaryPage.tsx`:
   - `PodiumView`: Stylized 2nd / 1st / 3rd courtyard podium steps with character `AvatarPreview` and scores (handles ties cleanly).
   - `AwardsGrid`: Highlights `Fastest Hand`, `Iron Detective`, and `Stool Veteran`.
   - Host sees `Play Again` (`room:play_again`) + `Leave Room`; guests see `"Waiting for Host..."` + `Leave Room`.

## Tasks
- [x] Implement `RoundRevealOverlay.tsx` and `LiveScoreStrip.tsx` with reveal SFX trigger.
- [x] Mount `RoundRevealOverlay` cleanly inside `GameStagePage.tsx` during `REVEAL_AND_SWAP`.
- [x] Implement `PodiumView.tsx` and `AwardsGrid.tsx` in `client/src/features/results/`.
- [x] Implement `MatchSummaryPage.tsx` (already routed in `App.tsx` for `MATCH_END`) with Host `Play Again` and `Leave Room`.
- [x] Run `npm run check` and confirm zero layering or line-limit violations.

## Acceptance Checks
- **Automated:** `npm run check` passes.
- **Manual:** Play a 5-round match to completion across 3 browser tabs (or 1 human + 2 AI bots); verify both right-guess role swap and wrong-guess stay-on-stool, live score deltas, podium rendering, awards, and `Play Again` loop back to `LOBBY`.

## Out of Scope
- Production deployment scripts and final cross-viewport polish (`REL-01`).
