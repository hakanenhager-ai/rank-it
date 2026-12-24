# First or Worst — Party Card Game

A mobile-friendly, multilingual web party game inspired by *First or Worst*, built with Next.js 15, React 19, Tailwind CSS v4, TypeScript, `qrcode.react`, and `lucide-react`.

## Features

- **5 Languages (i18n):** English (`en` fallback), Swedish (`sv`), French (`fr`), German (`de`), Spanish (`es`) — both UI and cards translate instantly.
- **80 Starter Cards (`src/data/cards.json`):** 10 fun, rankable cards in each of 8 categories across all 5 languages.
- **Admin / JSON Import:** Discreet settings button (top right) to upload or paste a JSON card deck to append or replace cards in `localStorage`, export the current deck, or reset to the default 80 cards.
- **8 Categories (Freemium):**
  - Free: Food & Drink, TV & Shows, Entertainment, Celebrities, Sports & Leisure, Everyday Life
  - Locked (Host shares with whole room): Romance & Dating, Spicy & Sex (18+)
  - Mocked Stripe-ready unlock modal with unlock/relock test toggle.
- **Full Game Loop:**
  - Create Room (Host) & select categories / Join via 4-digit code or QR URL (`?room=XXXX`).
  - Protagonist ranks 5 cards (#1 First → #5 Worst) via touch-friendly drag-and-drop, tap-to-swap, or ▲/▼ arrows, with up to **2 card swaps** per round.
  - QR code & live guess progress tracker.
  - Dramatic card-by-card **3D flip reveal** with per-player matches, **+1 pt** per correct position, **+3 bonus pts** for 5/5 perfect, and live scoreboard.
  - Seamless **Next Round** button that automatically rotates the protagonist without re-scanning the QR code.
- **Local Multiplayer Testing:** Syncs live across browser tabs via the `storage` event, plus a built-in **Local Test Controls** bar to simulate new players and switch perspectives in one tab.

## Modular Storage Architecture

All persistence goes through `GameStorageAdapter` in `src/lib/storage.ts` (`LocalStorageGameAdapter`). To connect Firebase, Supabase, or a custom backend later, implement `GameStorageAdapter` and swap the exported `gameStorage` instance.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
