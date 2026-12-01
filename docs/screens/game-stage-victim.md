# Screen Spec — Victim Game Stage (`game-stage-victim`)

## 1. Metadata
- **Screen ID:** `game-stage-victim`
- **Active When:** `phase in ['ROLE_ASSIGN','BUZZER_COUNTDOWN','BUZZER_DRAW','SLAP_ANIMATION','GUESS_PHASE']` AND `localPlayerId === roomState.round.victimId`
- **POV:** Blindfolded Victim (Strict Anti-Cheat Redaction)
- **Owning Chunks:** `GFX-01`, `GFX-02`, `UI-02`

## 2. ASCII Sketch
```text
+------------------------------------------------------------------+
|  TOKKA  | Round 3/10 | YOU ARE VICTIM | Timer: 12s | [?] [Vol]   |
+------------------------------------------------------------------+
|                                                                  |
|  (During Countdown / Slap: Blindfolded Close-Up — NO Attackers)  |
|             *** BLINDFOLDED! LISTEN CLOSELY... ***               |
|                   [ Victim Flinch + Stars! ]                     |
|                                                                  |
|  (During Guess Phase: Turnaround — Attackers Line Up Innocently) |
|         (Attacker 1)    (Attacker 2)    (Attacker 3)             |
|          "whistle"       "sweat"                                 |
+------------------------------------------------------------------+
|  HUD: Tap the suspect on stage or choose below:                  |
|  [  Sara  ]   [  Kabir  ]   [  Bot Babu  ]                       |
+------------------------------------------------------------------+
```

## 3. Components & Data Bindings
- `GameStagePage` + `CanvasStage` (`GFX-01`/`GFX-02`)
- `VictimGuessHud` (`client/src/features/gameplay/`): renders suspect quick-pick buttons matching canvas attacker hitboxes
- Reads `roomState.round` (`slapperId` is strictly `null`, `lockedOutAttackerIds` is `[]`)

## 4. Visual & Edge States
- **`ROLE_ASSIGN` -> `SLAP_ANIMATION`:** Only Victim character + blindfold + stool are rendered. On `game:slap_impact`, plays dramatic head recoil, `>_<` eyes, orbiting dizzy stars, `"WHACK!"` burst, and screen shake.
- **`GUESS_PHASE`:** Turnaround transition reveals lineup + live Attacker bluff emote bubbles. Hover/tap highlights target ring.
- **Guess Submitted:** Shows `"Guess locked! Waiting for reveal..."` (or transitions immediately).

## 5. User Actions & Socket Events
- Click Attacker on Canvas OR click quick-pick button during `GUESS_PHASE` -> emits `game:guess { targetPlayerId }`.
- Host (if also Victim) may click End Match in header menu -> `room:end_match {}`.
