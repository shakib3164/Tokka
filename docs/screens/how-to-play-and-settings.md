# Screen Spec — How to Play & Audio Settings (`how-to-play-and-settings`)

## 1. Metadata
- **Screen ID:** `how-to-play-and-settings`
- **Active When:** Accessible globally via header `[?]` Rules button and `[Volume]` Settings button across all screens
- **POV:** All Players
- **Owning Chunks:** `FND-03` (`VolumeControl`, `Modal`), `AUD-01`, `UI-01`

## 2. ASCII Sketch
```text
+--------------------------------------------------+
|  HOW TO PLAY TOKKA                          [X]  |
+--------------------------------------------------+
|  1. 1 Victim sits blindfolded on the stool.      |
|  2. Attackers wait for 3..2..1.. SLAP!           |
|     (Pressing early = locked out for the round!) |
|  3. Winner dashes in for an open-hand TOKKA!     |
|  4. Victim turns around & has 15s to guess who!  |
|     - Right guess = +1 Victim & ROLE SWAP!       |
|     - Wrong guess = +1 Slapper & Victim stays!   |
+--------------------------------------------------+
|  AUDIO SETTINGS                                  |
|  Sound: [ON / Mute]   Volume: [====O===] 80%     |
|  [ Test Slap SFX ]                               |
+--------------------------------------------------+
```

## 3. Components & Data Bindings
- `HowToPlayModal` & `SettingsModal` using shared `Modal.tsx` and `VolumeControl.tsx`
- Bound directly to `audioEngine` (`AUD-01`) via `localStorage` keys `tokka_muted` and `tokka_volume`

## 4. Visual & Edge States
- **Muted State:** Header speaker icon switches to muted state (`VolumeX`).
- **Autoplay Locked Warning:** If browser blocked audio prior to gesture, clicking `[Test Slap SFX]` or toggling unmute unlocks `Howler.ctx` immediately.

## 5. User Actions & Socket Events
- Purely client-side (`localStorage` + `Howler`); emits zero Socket.IO events.
- `Escape` key or backdrop click closes active modal without disrupting active buzzer/guess controls.
