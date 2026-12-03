# `UI-02`: In-Game HUD, Buzzer & Guess Controls

## 1. What Was Built
Assembled `GameStagePage.tsx` inside a `100dvh` no-scroll layout combining `GameHeaderHud`, the 1080p `CanvasStage`, `AttackerBuzzerHud` (`Space` key + giant mobile tap target + false-start lockout banner), `BluffEmoteBar` (4 emotes with `1500ms` cooldown), `VictimGuessHud` (blindfolded status + suspect quick-pick bar), and `useGameplayAudio` syncing Howler SFX cues to round phases and slap impact.

## 2. Key Concepts
- **Dual Input Guessing:** Victim can click/tap any Attacker directly on the 2D Canvas (`onSelectAttacker`) or tap quick-pick suspect buttons in `VictimGuessHud`.
- **Keyboard + Mobile Buzzer:** `AttackerBuzzerHud` binds `Space` (`!e.repeat`, ignoring text inputs) on desktop and renders a `72px`-tall arcade button on mobile.
- **Audio Impact Sync:** `useGameplayAudio` plays `countdown_tick`, `buzzer_go`, `false_start` (Attackers only), `footsteps`, `emote_pop`, and `slap_smack` via `CanvasStage`'s `onStageImpact` callback at `680ms`.

## 3. Data Flow
```text
useGameStore ──► GameStagePage
                    ├── GameHeaderHud (round, role badge, timer, End Match)
                    ├── CanvasStage (onSelectAttacker -> socketService.guess)
                    └── AttackerBuzzerHud / BluffEmoteBar / VictimGuessHud
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `client/src/features/gameplay/GameHeaderHud.tsx` | Room code, round counter, role/score badges, `tabular-nums` timer, Host End |
| `client/src/features/gameplay/useGameplayAudio.ts` | Phase & impact audio cue synchronization with `audioEngine` |
| `client/src/features/gameplay/AttackerBuzzerHud.tsx` | `Space`/tap buzzer CTA, countdown label, false-start lockout banner |
| `client/src/features/gameplay/BluffEmoteBar.tsx` | 4 bluff emote buttons with `1500ms` cooldown |
| `client/src/features/gameplay/VictimGuessHud.tsx` | Blindfolded suspense message + suspect quick-pick buttons |
| `client/src/pages/GameStagePage.tsx` | `100dvh` gameplay stage composition |

## 5. Try It Yourself
Run `npm run dev`, start a 3-player match (or 1 human + 2 AI bots), and play through countdown, `Space`/tap buzzer slap, bluff emotes, and Victim guessing.
