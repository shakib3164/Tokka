# Screen Spec — Attacker Game Stage (`game-stage-attacker`)

## 1. Metadata
- **Screen ID:** `game-stage-attacker`
- **Active When:** `phase in ['ROLE_ASSIGN','BUZZER_COUNTDOWN','BUZZER_DRAW','SLAP_ANIMATION','GUESS_PHASE']` AND `localPlayerId !== roomState.round.victimId`
- **POV:** Attacker in the Courtyard Lineup
- **Owning Chunks:** `GFX-01`, `GFX-02`, `UI-02`

## 2. ASCII Sketch
```text
+------------------------------------------------------------------+
|  TOKKA  | Round 3/10 | ATTACKER | Score: 2 | Timer  | [?] [Vol]  |
+------------------------------------------------------------------+
|                                                                  |
|      [Lineup: You, Kabir, Bot Babu standing behind Victim]       |
|            (During Slap: Winner sprints & OPEN-HAND SLAP!)       |
|                    [ Blindfolded Victim on Stool ]               |
|                                                                  |
+------------------------------------------------------------------+
|  (Countdown/Draw) [     SLAP NOW! (SPACE)     ]  (or LOCKED OUT) |
|  (Guess Phase)    Bluff: [Whistle] [Sweat] [Point] [Smirk]       |
+------------------------------------------------------------------+
```

## 3. Components & Data Bindings
- `GameStagePage` + `CanvasStage` (`GFX-01`/`GFX-02`)
- `AttackerBuzzerHud` (`client/src/features/gameplay/`): huge red `SLAP!` arcade button + keyboard `Space` listener
- `BluffEmoteBar`: 4 emote buttons with `1500ms` cooldown progress indicator
- Buzzer state derived from `phase`, `lockedOutAttackerIds.includes(localPlayerId)`, and `slapperId === localPlayerId`

## 4. Visual & Edge States
- **`BUZZER_COUNTDOWN`:** Button reads `"WAIT FOR IT... (3..2..1)"` — pressing early triggers false-start lockout (`"FALSE START! Locked out this round"` + sweat drop on avatar).
- **`BUZZER_DRAW`:** Button flashes bright `bg-slap-red` (`"SLAP NOW! [SPACE]"`).
- **`SLAP_ANIMATION`:** Banner highlights winner (`"YOU GOT THE SLAP!"` or `"Kabir landed the slap!"`) while canvas plays full open-hand slap & victim flinch.
- **`GUESS_PHASE`:** Buzzer replaced by 4 Bluff Emote buttons (`1.5s` cooldown).

## 5. User Actions & Socket Events
- Tap `SLAP` button or press `Space` (with `!event.repeat` and not inside an `<input>`) -> emits `game:buzz {}`.
- Tap any Bluff Emote during `GUESS_PHASE` -> emits `game:emote { emote }`.
