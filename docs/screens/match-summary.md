# Screen Spec — Match Summary & Podium (`match-summary`)

## 1. Metadata
- **Screen ID:** `match-summary`
- **Active When:** `roomState.phase === 'MATCH_END'`
- **POV:** All Players
- **Owning Chunk:** `UI-03`

## 2. ASCII Sketch
```text
+------------------------------------------------------------------+
|  TOKKA — MATCH COMPLETE!                              [?] [Vol]  |
+------------------------------------------------------------------+
|             [1st: Anik - 6 pts]                                  |
|  [2nd: Kabir - 4 pts]      [3rd: Sara - 3 pts]                   |
|                                                                  |
|  AWARDS:                                                         |
|  * Fastest Hand: Kabir (284ms avg)                               |
|  * Iron Detective: Anik (3 catches)                              |
|  * Stool Veteran: Sara (4 rounds in a row)                       |
|                                                                  |
|  Full Leaderboard: 1. Anik 6 | 2. Kabir 4 | 3. Sara 3 | 4. Babu  |
|  [ Play Again (Host) ]                    [ Leave Room ]         |
+------------------------------------------------------------------+
```

## 3. Components & Data Bindings
- `MatchSummaryPage` (`client/src/pages/MatchSummaryPage.tsx`) -> `PodiumView` & `AwardsGrid` (`client/src/features/results/`)
- Reads `roomState.matchSummary` (`rankedPlayers`, `awards`) computed by `ENG-01`

## 4. Visual & Edge States
- **Tied First Place:** Both players share Top 1 badge gracefully.
- **Non-Host View:** Replaces `Play Again` button with `"Waiting for Host to start next match..."`.
- **Player Left During Match:** Summary still displays remaining players cleanly.

## 5. User Actions & Socket Events
- Host clicks **Play Again** -> emits `room:play_again {}` -> returns room to `LOBBY` (`room-waiting`).
- Any player clicks **Leave Room** -> emits `room:leave {}` -> returns to `landing-lobby`.
