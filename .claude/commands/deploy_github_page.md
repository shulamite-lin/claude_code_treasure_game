Deploy this project to GitHub Pages and return the live URL. Follow these steps in order:

## Known configuration

- GitHub account: **shulamite-lin** (https://github.com/shulamite-lin)
- Repo name: **claude_code_treasure_game**
- Vite base path: already set to `/claude_code_treasure_game/` in `vite.config.ts` — do NOT modify it
- Build output directory: `build/`
- Live URL will be: **https://shulamite-lin.github.io/claude_code_treasure_game/**

## Step 1 — Check prerequisites

Run these checks in parallel:
- `git --version` — confirm git is available
- `gh --version` — confirm GitHub CLI is installed; if missing, tell the user to install it from https://cli.github.com and run `! gh auth login`
- `gh auth status` — confirm the user is authenticated; if not, tell them to run `! gh auth login`

## Step 2 — Ensure a GitHub remote exists

Run `git remote -v` to check for an `origin` remote.

**If no remote exists:**
1. Run `git init` if not already a git repo.
2. Run `gh repo create shulamite-lin/claude_code_treasure_game --public --source=. --remote=origin --push` to create the repo and push `main`.
3. Tell the user the repo was created.

**If a remote already exists:**
- Confirm it points to `https://github.com/shulamite-lin/claude_code_treasure_game`. If not, warn the user before continuing.

## Step 3 — Build the project

```bash
npm run build
```

Output goes to the `build/` directory.

## Step 4 — Deploy to GitHub Pages via `gh-pages` branch

```bash
cd build
git init
git checkout -b gh-pages
git add -A
git commit -m "Deploy to GitHub Pages"
git remote add origin https://github.com/shulamite-lin/claude_code_treasure_game.git
git push origin gh-pages --force
cd ..
rm -rf build/.git
```

## Step 5 — Enable GitHub Pages on the repo

```bash
gh api repos/shulamite-lin/claude_code_treasure_game/pages \
  --method POST \
  -f source[branch]=gh-pages \
  -f source[path]=/ 2>/dev/null || \
gh api repos/shulamite-lin/claude_code_treasure_game/pages \
  --method PUT \
  -f source[branch]=gh-pages \
  -f source[path]=/
```

(POST creates it on first deploy; PUT updates it on subsequent deploys — the `||` handles both.)

## Step 6 — Return the URL

Print this URL clearly to the user:

**https://shulamite-lin.github.io/claude_code_treasure_game/**

## Important notes to tell the user

- **Backend API calls will not work** on GitHub Pages — it is a static host only. Auth (sign up / sign in) and score saving require the Express backend. Players should use "Play as Guest" for a fully working experience.
- **First deploy may take 1–2 minutes** before the URL goes live — GitHub needs time to publish the Pages site.
- To redeploy after future changes, just run `/deploy_github_page` again — it will rebuild and force-push to `gh-pages`.
