# Performance & Fairness Budgets — Tokka

## 1. Budgets & Targets

| Metric | Target Budget | How Enforced / Measured |
| :--- | :--- | :--- |
| **Canvas 2D Frame Rate** | `60 fps` (`<= 16.6ms` total frame time; render pass `< 6ms`) | Offscreen cached courtyard soil background; zero per-frame React/Zustand mutations; DPR capped at `2` |
| **Initial Client JS Bundle** | `< 250 KB` gzipped | Lightweight Canvas 2D + Zustand + Lucide + Howler (no heavy 3D/Pixi engines); verify via `vite build` output in `REL-01` |
| **Buzzer Latency & Fairness** | Server receipt order; `< 5ms` server tick processing overhead | Single-threaded Node event loop resolves `game:buzz` immediately upon packet receipt; no client clock trust |
| **Server Memory & Room Cleanup** | `< 100 MB` steady RAM for 50 concurrent rooms | Evict empty rooms immediately (`0` connected humans for `> 30s`) and stale rooms inactive for `> 30 min` |
| **Audio Trigger Latency** | `< 20ms` from event to playback | Preload all 8 Howler clips once during lobby/mount; never instantiate `new Howl()` mid-round |

---

## 2. Canvas 2D Optimization Rules

1. **Offscreen Courtyard Cache:** Draw the sky gradient, village courtyard wall, soil texture layers, pebbles, grass tufts, and wooden stool *pira* onto an offscreen `HTMLCanvasElement` once at startup (and on canvas resize). Each `requestAnimationFrame` blits that single image via `ctx.drawImage(bgCanvas, 0, 0)` before drawing dynamic characters and particles.
2. **Pre-Allocated Particle Pool / Cap:** Cap simultaneous soil dust & star particles at `40` active items to guarantee zero GC spikes on mobile devices.
3. **Strict `dpr <= 2` Cap:** Never multiply canvas dimensions by `3` or `4` on ultra-high-DPI phones.

---

## 3. Verification & Measurement Log

Populated during `REL-01` multi-tab QA and production build verification.

| Date | Environment | FPS (Desktop / Mobile) | Client Gzip Bundle | WebSocket Payload Check | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `2026-12-03` | Windows Node 26 / Vite 7 prod build | Pending human browser QA | `135.50 KB` JS + `5.11 KB` CSS (`< 250 KB` budget) | Automated Socket.IO Victim redaction integration test passed (0 leaks pre-reveal); DevTools live inspection pending human QA | `NODE_ENV=production` single-server served `/` (`200 OK`) and `/health` (`{"ok":true}`). |
