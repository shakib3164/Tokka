# Screen Spec — Round Reveal & Role Swap (`round-reveal`)

## 1. Metadata
- **Screen ID:** `round-reveal`
- **Active When:** `roomState.phase === 'REVEAL_AND_SWAP'`
- **POV:** All Players (Unified Reveal)
- **Owning Chunk:** `UI-03`

## 2. ASCII Sketch
```text
+------------------------------------------------------------------+
|  TOKKA  | Round 3/10 | REVEAL | Next round in: 3s                |
+------------------------------------------------------------------+
|   [Canvas Stage: Spotlight on true Slapper + Guess Arrow]        |
|                                                                  |
|  +------------------------------------------------------------+  |
|  |  CAUGHT RED-HANDED!  (or  CLEAN GETAWAY!)                  |  |
|  |  Kabir slapped Anik!  Anik guessed Kabir.                  |  |
|  |  [ROLE SWAP!] Kabir is the new Victim! (+1 Anik)           |  |
|  +------------------------------------------------------------+  |
|  Live Scores:  Anik: 3 (+1) | Kabir: 2 | Sara: 1 | Babu: 1       |
+------------------------------------------------------------------+
```

## 3. Components & Data Bindings
- `RoundRevealOverlay` (`client/src/features/results/`) overlaid neatly over bottom/center of `CanvasStage`
- `LiveScoreStrip` showing sorted player scores with `+1` delta highlight badge
- Reads `round.slapperId`, `round.guessedAttackerId`, `round.victimId`, `round.roleSwapped`

## 4. Visual & Edge States
- **Victim Guessed Right:** Leaf-green banner (`"CAUGHT RED-HANDED!"`), `+1` Victim badge, bold `"ROLE SWAP!"` callout showing new Victim avatar.
- **Victim Guessed Wrong / Timed Out:** Slap-red/gold banner (`"CLEAN GETAWAY!"` or `"TIME'S UP!"`), `+1` Slapper badge, `"Victim stays on the stool!"`.
- **Last Round Reached:** Countdown reads `"Final Results in 3s..."`.

## 5. User Actions & Socket Events
- Automatic `4s` server transition to `ROLE_ASSIGN` or `MATCH_END` (no user input required).
- Host retains optional **End Match** action (`room:end_match {}`) in top bar.
