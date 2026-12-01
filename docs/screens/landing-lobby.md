# Screen Spec — Landing & Lobby (`landing-lobby`)

## 1. Metadata
- **Screen ID:** `landing-lobby`
- **Active When:** `roomState === null` (Pre-room)
- **POV:** All visitors
- **Owning Chunk:** `UI-01` (Shell from `FND-03`)

## 2. ASCII Sketch
```text
+------------------------------------------------------------------+
|  [TOKKA Logo]                                  [?] Rules  [Vol]  |
+------------------------------------------------------------------+
|          "Slap fast. Look innocent. Don't get caught!"           |
|                                                                  |
|  +----------------------------+  +----------------------------+  |
|  |  Nickname: [ Anik       ]  |  |  Pick Cartoon Avatar (8)   |  |
|  |                            |  |  (O) (O) (O) (O)           |  |
|  |  [  Create New Room  ]     |  |  (O) (O) (O) (O)           |  |
|  |  -------- OR --------      |  +----------------------------+  |
|  |  Code: [ K7M4P ]  [ Join ] |                                  |
|  +----------------------------+                                  |
+------------------------------------------------------------------+
```

## 3. Components & Data Bindings
- `LobbyPage` (`client/src/pages/LobbyPage.tsx`) -> `LandingPanel` (`client/src/features/lobby/`)
- `AvatarPreview` grid bound to `AVATAR_LIST` (`@tokka/shared`)
- `VolumeControl` & `How to Play` trigger in top bar
- Reads `?room=XXXXX` query param on mount to prefill Room Code input

## 4. Visual & Edge States
- **Empty / Invalid Name:** Disables Create/Join with inline hint (`2–16 characters`).
- **Invalid / Full Room Code:** Displays server `room:error` banner (`ROOM_NOT_FOUND`, `ROOM_FULL`, `MATCH_IN_PROGRESS`).
- **Connecting / Submitting:** Button shows spinner and prevents double-submit.
- **Background:** Warm village courtyard soil gradient backdrop matching the main stage.

## 5. User Actions & Socket Events
- Click **Create New Room** -> emits `room:create { name, avatarId, sessionToken }` -> transitions to `room-waiting`.
- Enter 5-char code + click **Join** -> emits `room:join { roomCode, name, avatarId, sessionToken }` -> transitions to `room-waiting` (or active game if reconnecting).
