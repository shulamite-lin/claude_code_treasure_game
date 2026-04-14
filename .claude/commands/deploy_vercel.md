Deploy this project to Vercel and return the live URL. Follow these steps in order:

## Step 1 — Check Vercel CLI

Run `vercel --version` to check if Vercel CLI is installed.
- If missing, run `npm install -g vercel` to install it.
- If the user is not logged in, instruct them to run `! vercel login` in the prompt (the `!` prefix runs it interactively in this session).

## Step 2 — Prepare `vercel.json`

Check if `vercel.json` exists at the project root. If not, create it with this content:

```json
{
  "version": 2,
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## Step 3 — Create Vercel serverless API routes

The Express backend in `server/index.js` must be converted to Vercel serverless functions. Check if `api/` directory exists at the project root. If not, create these files:

### `api/auth/signup.js`
Convert `POST /api/auth/signup` from `server/index.js` into a Vercel serverless function. Use `better-sqlite3` for the DB, stored at `/tmp/game.db` (Vercel's writable temp path — note: ephemeral, resets between cold starts). Copy the bcryptjs + JWT logic exactly. Export a default `async function handler(req, res)`.

### `api/auth/signin.js`
Convert `POST /api/auth/signin` the same way.

### `api/scores.js`
Convert `POST /api/scores` the same way, including the `requireAuth` JWT middleware logic inline.

Each file must:
- Import `Database` from `better-sqlite3`, `bcryptjs`, and `jsonwebtoken`
- Initialize the DB and create tables if they don't exist (same DDL as `server/db.js`)
- Use `JWT_SECRET` from `process.env.JWT_SECRET` (fall back to `'dev-secret-change-in-prod'`)
- Set CORS headers for all origins (Vercel handles this differently from local):
  ```js
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  ```

## Step 4 — Set environment variables

Ask the user if they have a `JWT_SECRET` they want to use. If yes, set it:
```bash
vercel env add JWT_SECRET
```
If no, skip (the fallback dev secret will be used).

## Step 5 — Deploy

Run the deployment:
```bash
vercel --prod --yes
```

If this is the first deploy, Vercel will prompt for project setup. Use `--yes` to accept defaults. If it still prompts interactively, instruct the user to run `! vercel --prod` themselves.

## Step 6 — Return the URL

After deployment succeeds, parse the output for the production URL (format: `https://<project-name>.vercel.app`). Print it clearly to the user so they can open it in a browser.

## Important notes to tell the user

- The SQLite database on Vercel uses `/tmp/game.db` which is **ephemeral** — it resets on cold starts. Scores and accounts will not persist long-term. For persistent storage, they'd need to migrate to a hosted DB (e.g., Vercel Postgres, PlanetScale, Supabase).
- The frontend's Vite proxy (`/api` → `localhost:4000`) only applies in local dev. On Vercel, `/api/*` routes are handled by the serverless functions automatically via `vercel.json` rewrites.
