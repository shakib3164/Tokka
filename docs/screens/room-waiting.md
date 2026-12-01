# Screen Spec — Room Waiting (`room-waiting`)

## 1. Metadata
- **Screen ID:** `room-waiting`
- **Active When:** `roomState.phase === 'LOBBY'`
- **POV:** Host & Joined Players
- **Owning Chunk:** `UI-01`

## 2. ASCII Sketch
```text
+------------------------------------------------------------------+
|  Room: K7M4P [Copy Link]          3 / 8 Players      [?]  [Vol]  |
+------------------------------------------------------------------+
|  PLAYERS (Courtyard Lineup)     |  MATCH SETTINGS (Host Only)    |
|  1. [Avatar] Anik  [HOST] [RDY] |  Rounds:  [5] [10*] [15] [Inf] |
|  2. [Avatar] Sara         [RDY] |  Guess Timer: [10s] [15s*] [20]|
|  3. [Avatar] Bot Babu [BOT][RDY]|  AI Bots: [ON]  Count: [- 1 +] |
|                                 |                                |
|  My Avatar: [8-picker]          |  [   START MATCH (Need 3+)  ]  |
|  [ Ready / Unready ]            |  [ Leave Room ]                |
+------------------------------------------------------------------+
```

## 3. Components & Data Bindings
- `WaitingRoomPanel` (`client/src/features/lobby/`)
- Player cards showing `name`, `avatarId`, `isHost`, `isBot`, `ready`, `connected`
- `HostSettingsPanel` bound to `roomState.settings` (read-only view for non-hosts)
- `Copy Invite Link` copies `${origin}/?room=${roomCode}` with toast confirmation

## 4. Visual & Edge States
- **Under 3 Players:** Start button disabled with clear callout: `"Need at least 3 players (or enable AI Bots)"`.
- **Humans Not Ready:** Start button disabled with `"Waiting for all humans to Ready Up"`.
- **Disconnected Player (`10s` grace):** Shows dimmed `"Reconnecting..."` pill.

## 5. User Actions & Socket Events
- Toggle Ready -> emits `room:toggle_ready { ready }`.
- Change Name/Avatar -> emits `room:update_profile { name, avatarId }`.
- Host updates Rounds / Guess Timer / Bots -> emits `room:update_settings { ... }`.
- Host clicks Start -> emits `room:start_match {}` -> transitions to `ROLE_ASSIGN`.
- Click Leave -> emits `room:leave {}` and clears `sessionStorage` room token.
