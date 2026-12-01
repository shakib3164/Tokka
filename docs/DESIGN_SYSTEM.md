# Design System — Tokka (Tailwind CSS v4)

**Visual Personality:** Sun-baked village courtyard arcade — earthy terracotta soil tones paired with crisp espresso cartoon outlines (`3px`), tactile hard-offset arcade buttons, and high-contrast readable typography.

---

## 1. Tailwind CSS v4 `@theme` Tokens (`client/src/index.css`)

Tailwind v4 uses CSS-first configuration via `@import "tailwindcss";` and `@theme { ... }` (no `tailwind.config.ts`).

```css
@theme {
  /* Courtyard Soil & Surface Palette */
  --color-soil-dark: #8C5230;
  --color-soil-mid: #B3723F;
  --color-soil-warm: #C98A55;
  --color-sand-cream: #FFF6E6;
  --color-parchment: #F7E7CE;
  --color-ink: #2A1B14;

  /* Arcade Action & Role Accents */
  --color-slap-red: #E63946;
  --color-slap-red-dark: #B51D29;
  --color-sun-gold: #F4A226;
  --color-sun-gold-dark: #C87B0E;
  --color-leaf-green: #4F9D4A;
  --color-leaf-green-dark: #357331;
  --color-sky-teal: #2A9D8F;
  --color-plum-accent: #7B4B94;

  /* Typography */
  --font-display: "Fredoka", "Baloo 2", system-ui, sans-serif;
  --font-body: "Nunito", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", monospace;

  /* Cartoon Shadows */
  --shadow-cartoon: 0 4px 0 #2A1B14;
  --shadow-cartoon-lg: 0 6px 0 #2A1B14;
  --shadow-cartoon-pressed: 0 1px 0 #2A1B14;
}
```

---

## 2. Typography & Scale

- **Display / Headings / Room Codes / Countdown:** `font-display`, bold (`700`), slight negative tracking for punchy arcade feel (`3... 2... 1... SLAP!`).
- **Body / Controls / Player Names:** `font-body`, medium/semibold (`600`), minimum `14px` on mobile, `16px` desktop.
- **Room Codes & Timers:** `font-mono` with `tabular-nums` so countdown timers never jitter horizontally.

---

## 3. Cartoon Surface & Button Rules

- **Cards (`Card`):** `bg-sand-cream border-[3px] border-ink rounded-2xl shadow-cartoon`
- **Primary Arcade Button (`Button`):** Thick `3px` `border-ink`, `rounded-xl`, `shadow-cartoon`, physical press feedback (`active:translate-y-[3px] active:shadow-cartoon-pressed transition-transform`).
- **Button Variants:**
  - `primary` (`bg-sun-gold text-ink`) — Create Room, Start Match, Play Again
  - `danger` (`bg-slap-red text-white`) — **Giant `SLAP!` Buzzer CTA**
  - `success` (`bg-leaf-green text-white`) — Ready Up, Confirm Guess
  - `secondary` (`bg-parchment text-ink`) — Settings, How to Play, Leave

---

## 4. Responsive & Touch Target Rules (`PD-11`)

- **Minimum Interactive Target:** `44px × 44px` on all icon buttons; `>= 48px` height on form buttons; `>= 72px` height on the Attacker **SLAP!** buzzer button on mobile screens.
- **Viewport Layout During Active Match:**
  - Fits comfortably inside `100dvh` without vertical page scrolling so mobile players never accidentally scroll when slamming the `SLAP!` button.
  - Top bar (`~48px`): Room code pill, Round `X / N`, Phase timer pill, Audio & Rules icons.
  - Center: Responsive `16:9` Canvas 2D stage (`max-h-[62dvh]` on mobile portrait, generous center stage on desktop/landscape).
  - Bottom HUD dock: Role-specific controls (`SLAP!` button or bluff emote bar for Attackers; suspect prompt/quick-pick pills for Victim).

---

## 5. Shared UI Component Inventory (`client/src/components/`)

| Component | Purpose |
| :--- | :--- |
| `Button.tsx` | Cartoon arcade button (`primary`, `danger`, `success`, `secondary`, `ghost`, `sm/md/lg/xl`) |
| `Card.tsx` | `sand-cream` / `parchment` bordered panel with cartoon drop shadow |
| `Badge.tsx` | Role badges (`Victim`, `Attacker`, `Host`, `Bot`, `Locked Out`) |
| `Modal.tsx` | Accessible backdrop dialog (`Escape` & close button) |
| `ToastContainer.tsx` | Floating top-center toast notifications driven by Zustand |
| `VolumeControl.tsx` | Mute toggle + range slider bound to audio service |
| `AvatarPreview.tsx` | Mini cartoon badge/portrait matching the 8 Canvas 2D character personas |
