# Tokka

A 2D multiplayer social-deduction and reaction party game set in a warm village courtyard. One blindfolded **Victim** sits on the wooden stool (*pira*) while **2–7 Attackers** race on a synchronized buzzer draw to land an exaggerated open-hand cartoon slap—then act innocent while the Victim turns around to guess who did it.

## Tech Stack
- **Monorepo:** TypeScript (`strict: true`, ESM) npm workspaces (`shared/`, `client/`, `server/`)
- **Frontend:** React 19, Vite, Tailwind CSS v4, Zustand, HTML5 Canvas 2D (`1920×1080`), Howler.js, Lucide Icons
- **Backend:** Node.js, Express, Socket.IO, Zod (in-memory `Map<RoomCode, RoomState>`, zero database)
- **Checks:** Vitest, ESLint (custom layering rules), `tsc`, `scripts/check-docs.mjs`

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

- Client (Vite): `http://localhost:5173`
- Server (Express + Socket.IO): `http://localhost:3001` (`/health`)

Open 3 browser tabs (or toggle **Fill with AI Bots** in the Waiting Room) to play immediately.

## Quality & Verification Commands

```bash
npm run check       # typecheck + lint + test + check:docs
npm run build       # builds @tokka/shared -> @tokka/client -> @tokka/server
```

## Custom Sound Effects (`.mp3` / `.wav`)

Default synthesized `.wav` clips live in `client/public/sfx/`:
`countdown-tick.wav`, `buzzer-go.wav`, `false-start.wav`, `footsteps.wav`, `slap-smack.wav`, `emote-pop.wav`, `guess-correct.wav`, `guess-wrong.wav`.

Replace any file in `client/public/sfx/` with your own recording (or run `node scripts/generate-sfx.mjs` to regenerate defaults).

## Production Build & Single-Instance Deployment

```bash
npm run build
NODE_ENV=production PORT=3001 node server/dist/index.js
```

Deploy to a **single Node instance** (Render, Fly.io, or Railway) using the included `Dockerfile` or `render.yaml` so in-memory room state and Socket.IO connections stay co-located.
