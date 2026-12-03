# Chunk Plan — `UI-01`: Socket Service, Lobby & Waiting Room

- **Wave:** 5
- **Depends:** `ENG-02`, `FND-03`, `AUD-01`
- **PD items to settle:** `PD-02`, `PD-04`, `PD-11`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/NETWORK_PROTOCOL.md` -> `docs/screens/landing-lobby.md` -> `docs/screens/room-waiting.md` -> `docs/screens/how-to-play-and-settings.md` -> `UI-01`

---

## Goal & Overview
Implement the single `socket.io-client` transport boundary (`client/src/services/socket/`), `sessionStorage` reconnect persistence, the Landing screen (Create / Join Room), the Waiting Room (player roster, 8-avatar picker, Ready toggle, Host settings & AI Bot toggle), and the global How-to-Play + Audio Settings modals.

## Files Owned
- `client/src/services/socket/socketClient.ts`
- `client/src/services/socket/sessionStorage.ts`
- `client/src/services/socket/index.ts`
- `client/src/features/lobby/LandingPanel.tsx`
- `client/src/features/lobby/WaitingRoomPanel.tsx`
- `client/src/features/lobby/HostSettingsPanel.tsx`
- `client/src/features/lobby/HowToPlayModal.tsx`
- `client/src/features/lobby/SettingsModal.tsx`
- `client/src/features/lobby/TopBar.tsx`
- `client/src/pages/LobbyPage.tsx`
- `client/src/App.tsx` *(wire socket connection lifecycle & reconnect on mount)*

## Specification
1. `socketClient.ts`: Single typed `Socket<ServerToClientEvents, ClientToServerEvents>` wrapper updating `useGameStore`, triggering `audioEngine.unlock()` on user actions, and auto-attempting reconnect via `sessionStorage` `{ roomCode, playerId, sessionToken }` on load.
2. `LandingPanel.tsx`: Reads `?room=` URL param, validates nickname (`2–16` chars), lets player pick any of the 8 cartoon avatars, and handles Create Room / Join Room with loading/error states.
3. `WaitingRoomPanel.tsx` & `HostSettingsPanel.tsx`: Displays room code + one-click Copy Invite Link, live roster with Host/Bot/Ready/Reconnecting badges, Ready toggle, Host-only controls (Rounds `5/10/15/Endless`, Guess Timer `10s/15s/20s`, `Fill with AI Bots` toggle + bot count), and Start Match CTA (disabled until `>= 3` players and all humans ready).
4. `TopBar.tsx`, `HowToPlayModal.tsx`, `SettingsModal.tsx`: Persistent header controls with `[Test Slap SFX]` button.

## Tasks
- [x] Implement `sessionStorage.ts` and `socketClient.ts` (connecting `room:state`, `room:toast`, `room:error`, `game:buzzer_go`, `game:false_start`, `game:slap_impact`, `game:emote_broadcast` to Zustand + audio cues).
- [x] Build `LandingPanel.tsx` matching `docs/screens/landing-lobby.md`.
- [x] Build `WaitingRoomPanel.tsx` & `HostSettingsPanel.tsx` matching `docs/screens/room-waiting.md`.
- [x] Build `TopBar.tsx`, `HowToPlayModal.tsx`, and `SettingsModal.tsx` matching `docs/screens/how-to-play-and-settings.md`.
- [x] Wire `LobbyPage.tsx` and update `App.tsx` to initialize socket reconnect on mount.
- [x] Run `npm run check` and verify zero ESLint `no-socket-in-renderer-or-ui` violations (`features/lobby/` calls `socketService`, never `socket.io-client`).

## Acceptance Checks
- **Automated:** `npm run check` passes.
- **Manual:** Open 3 browser tabs via `npm run dev`, create a room in Tab 1, copy invite link into Tabs 2 & 3, toggle avatars/ready/AI bots, and refresh Tab 2 to verify `sessionToken` reconnect restores the Waiting Room cleanly.

## Out of Scope
- Active gameplay HUD (`UI-02`) and reveal/podium screens (`UI-03`).
