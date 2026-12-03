# `REL-01`: Multi-Tab QA, Audit & Prod Deployment

## 1. What Was Built
Finalized **Tokka** for single-instance production deployment: verified `NODE_ENV=production` static client + Socket.IO serving, recorded client gzipped bundle (`135.50 KB` JS) and automated redaction audit results in `docs/PERFORMANCE.md`, and added `README.md`, `Dockerfile`, and `render.yaml`.

## 2. Key Concepts
- **Single-Process Hosting:** Express serves `client/dist/` and attaches Socket.IO on a single `PORT`, keeping in-memory `Map<RoomCode, RoomState>` co-located without Redis.
- **Bundle Discipline:** Production JS bundle (`135.50 KB` gzipped) stays well under the `250 KB` target thanks to native HTML5 Canvas 2D and modular React components.

## 3. Data Flow
```text
npm run build -> shared/dist -> client/dist + server/dist
NODE_ENV=production node server/dist/index.js -> serves client/dist + /health + Socket.IO
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `README.md` | Quick start, quality checks, custom `.mp3`/`.wav` SFX swap, and deploy guide |
| `Dockerfile` | Node 22 Alpine container building and starting production server |
| `render.yaml` | Single-instance Render web service configuration (`/health` check) |
| `docs/PERFORMANCE.md` | Measurement log with production bundle size and WS audit notes |

## 5. Try It Yourself
Run `npm run build` then `NODE_ENV=production PORT=3001 node server/dist/index.js` and open `http://localhost:3001`.
