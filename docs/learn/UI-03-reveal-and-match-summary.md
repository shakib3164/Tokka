# `UI-03`: Round Reveal, Role Swap & Match Summary

## 1. What Was Built
Implemented the post-guess `RoundRevealOverlay` and `LiveScoreStrip` (mounted on `GameStagePage` during `REVEAL_AND_SWAP`) with `guess_correct` / `guess_wrong` Howler SFX, plus `PodiumView`, `AwardsGrid`, and `MatchSummaryPage` for `MATCH_END` with Host `Play Again` and `Leave Room`.

## 2. Key Concepts
- **Role-Swap Feedback:** `RoundRevealOverlay` clearly calls out `CAUGHT RED-HANDED!` + `ROLE SWAP!` vs `CLEAN GETAWAY!` / `TIME'S UP!` + `stays on the stool`, highlighting the `+1` scorer in `LiveScoreStrip`.
- **Match Podium & Awards:** `PodiumView` renders 2nd / 1st / 3rd courtyard podium steps and handles ties, while `AwardsGrid` surfaces `Fastest Hand`, `Iron Detective`, and `Stool Veteran`.

## 3. Data Flow
```text
useGameStore
  ├── phase === 'REVEAL_AND_SWAP' -> RoundRevealOverlay -> audioEngine.play(guess_correct/wrong)
  └── phase === 'MATCH_END'       -> MatchSummaryPage -> socketService.playAgain() / leaveRoom()
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `client/src/features/results/RoundRevealOverlay.tsx` | Reveal banner, role-swap callout, and reveal SFX trigger |
| `client/src/features/results/LiveScoreStrip.tsx` | Sorted live scores with `+1` badge on round winner |
| `client/src/features/results/PodiumView.tsx` | Top 3 courtyard podium with avatar scaling and rank badges |
| `client/src/features/results/AwardsGrid.tsx` | `Fastest Hand`, `Iron Detective`, and `Stool Veteran` cards |
| `client/src/pages/MatchSummaryPage.tsx` | Full leaderboard, podium, awards, `Play Again`, `Leave Room` |
| `client/src/pages/GameStagePage.tsx` | Mounts `RoundRevealOverlay` during `REVEAL_AND_SWAP` |

## 5. Try It Yourself
Run `npm run dev`, play a 5-round match to completion, verify role swaps and reveal SFX, and click **Play Again** from the podium screen.
