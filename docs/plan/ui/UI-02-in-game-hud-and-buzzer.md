# Chunk Plan — `UI-02`: In-Game HUD, Buzzer & Guess Controls

- **Wave:** 5
- **Depends:** `GFX-02`, `AUD-01`, `UI-01`
- **PD items to settle:** `PD-05`, `PD-07`, `PD-08`, `PD-11`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/RENDERING_AND_AUDIO.md` -> `docs/screens/game-stage-victim.md` -> `docs/screens/game-stage-attacker.md` -> `UI-02`

---

## Goal & Overview
Assemble the live gameplay screen (`GameStagePage.tsx`) pairing the 60fps `CanvasStage` with role-specific HUD controls: the synchronized Attacker `SLAP!` buzzer button (`Space` key + giant mobile tap target), false-start lockout banner, 4 Attacker bluff emote buttons, Victim guess selection (canvas click + quick-pick pills), live countdown timer, and synchronized Howler SFX triggers.

## Files Owned
- `client/src/features/gameplay/GameHeaderHud.tsx`
- `client/src/features/gameplay/AttackerBuzzerHud.tsx`
- `client/src/features/gameplay/BluffEmoteBar.tsx`
- `client/src/features/gameplay/VictimGuessHud.tsx`
- `client/src/features/gameplay/useGameplayAudio.ts`
- `client/src/pages/GameStagePage.tsx`

## Specification
1. `GameHeaderHud.tsx`: Compact `48px` top bar with Room Code, Round `X / N`, Role badge (`VICTIM` vs `ATTACKER`), live `tabular-nums` phase timer pill, Host `End Match` action, and Audio/Rules buttons.
2. `AttackerBuzzerHud.tsx`:
   - During `BUZZER_COUNTDOWN`: Shows pulsing `"3... 2... 1... WAIT!"` button; tapping early emits `game:buzz` (triggering server false-start lockout).
   - During `BUZZER_DRAW`: Giant red `"SLAP NOW! [SPACE]"` button (`min-h-[72px]`) + global `keydown` listener for `Space` (`!e.repeat`, ignored when modal open or input focused).
   - If locked out: Clearly displays `"FALSE START! Locked out this round"`.
3. `BluffEmoteBar.tsx`: Visible to Attackers during `GUESS_PHASE`; renders 4 buttons (`Whistle`, `Sweat`, `Point`, `Smirk`) with `1500ms` local cooldown progress bar.
4. `VictimGuessHud.tsx`: Visible to Victim during `GUESS_PHASE`; syncs with `CanvasStage` `onSelectAttacker` AND renders tap-friendly quick-pick suspect buttons below the stage. During `ROLE_ASSIGN`..`SLAP_ANIMATION`, displays `"BLINDFOLDED — LISTEN CLOSELY!"` without exposing any attacker state.
5. `useGameplayAudio.ts`: Triggers `countdown_tick`, `buzzer_go`, `false_start` (Attackers only!), `footsteps`, `slap_smack` (at `680ms` impact), and `emote_pop` in sync with authoritative state transitions.

## Tasks
- [x] Build `GameHeaderHud.tsx` and `useGameplayAudio.ts` hooking phase transitions & impact timestamps to `audioEngine`.
- [x] Build `AttackerBuzzerHud.tsx` (`Space` shortcut + mobile giant button + false-start state) and `BluffEmoteBar.tsx` (`1.5s` cooldown).
- [x] Build `VictimGuessHud.tsx` (blindfolded status banner + suspect quick-pick bar).
- [x] Assemble `client/src/pages/GameStagePage.tsx` composing `GameHeaderHud`, `CanvasStage` (with `onSelectAttacker`), and role HUD inside `100dvh` without vertical scroll overflow.
- [x] Run `npm run check` and verify zero cross-feature imports (`features/gameplay` does not import `features/lobby`).

## Acceptance Checks
- **Automated:** `npm run check` passes.
- **Manual:** Play a 3-tab browser match (1 Victim, 2 Attackers) + test 1 human + 2 AI bots: test false starts, valid `Space`/tap buzzer race, Victim blindfold POV, open-hand slap + flinch, bluff emotes, and Victim canvas/button guessing.

## Out of Scope
- `REVEAL_AND_SWAP` overlay and `MATCH_END` podium (`UI-03`).
