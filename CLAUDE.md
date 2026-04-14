# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # Install dependencies
npm run dev        # Start Vite dev server (defaults to :3000, auto-opens browser)
npm run build      # Production build to /build directory
npm run server     # Start Express backend at http://localhost:4000
```

Both servers must run simultaneously during development. Vite proxies `/api/*` to `http://localhost:4000` (configured in `vite.config.ts`).

No test framework is configured.

## Architecture

React + Vite + TypeScript frontend with a Node.js/Express + SQLite backend.

### Frontend (`src/`)

**Game logic (`src/App.tsx`):**
- State: `boxes` (3 `Box` objects with `id`, `isOpen`, `hasTreasure`), `score`, `gameEnded`, `isGuest`
- On mount, `initializeGame()` randomly assigns treasure to one of 3 boxes
- `openBox(id)` updates box state, recalculates score (+$100 treasure, -$50 skeleton), ends game when treasure found or all boxes opened
- When `gameEnded` and user is signed in, auto-calls `saveScore()` → `POST /api/scores` and shows a sonner toast
- Animations: Framer Motion (`motion/react`) — 3D flip on open, scale on hover/tap

**Auth (`src/auth/AuthContext.tsx`):**
- React context providing `{ user, token, signup, signin, signout }`
- Token and user persisted to `localStorage` (keys: `treasure_game_token`, `treasure_game_user`)
- On mount, restores session from localStorage without a server round-trip

**Auth modal (`src/components/AuthModal.tsx`):**
- Shown on load when no user is signed in and not in guest mode
- Non-dismissible dialog (Dialog `onOpenChange={() => {}}`, X button hidden via `[&>button:last-child]:hidden`)
- Tabs for Sign In / Sign Up using `react-hook-form` validation; "Play as Guest" skips auth entirely

**UI components:** `src/components/ui/` contains 50+ pre-built Radix UI components (shadcn/ui style). Use these before creating new components.

**Styling:** Tailwind CSS v4 — utility classes directly in JSX. Global styles in `src/index.css`.

**Module aliases** in `vite.config.ts`: all Radix UI packages are aliased by version, and `@/` maps to `src/`.

### Backend (`server/`)

Plain CommonJS Node.js — no TypeScript.

- `server/db.js` — `better-sqlite3` instance; creates `users` and `scores` tables on startup. DB file at `server/game.db`.
- `server/index.js` — Express app on port 4000:
  - `POST /api/auth/signup` — bcryptjs hash, insert user, return JWT (7-day expiry)
  - `POST /api/auth/signin` — compare hash, return JWT
  - `POST /api/scores` — requires `Authorization: Bearer <token>`, inserts score row
  - `requireAuth` middleware verifies JWT and attaches decoded payload to `req.user`
- JWT secret: `process.env.JWT_SECRET` (falls back to `'dev-secret-change-in-prod'`)
- CORS restricted to `http://localhost:3000`

**Assets:**
- Images: `src/assets/` — `treasure_closed.png`, `treasure_opened.png`, `treasure_opened_skeleton.png`, `key.png`
- Audio: `src/audios/` — `chest_open.mp3`, `chest_open_with_evil_laugh.mp3`

## Code conventions

Add a one-line comment at the top of every new function summarizing its purpose, inputs, and outputs.
