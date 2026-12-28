# Mothy Eats 8.1 — Deploy with Netlify Functions

**Important:** Netlify Drop (dragging a ZIP to the Drop page) deploys static files only. It will not compile/deploy `netlify/functions`, which causes the app's HTTP 404. Deploy this version from a Git repository or with Netlify CLI.

## Recommended: GitHub → Netlify (works from phone, may be easier on desktop)
1. Extract this ZIP so the contents of `Mothy_Eats_v8_1` are at the repository root. Do not commit the enclosing folder as a nested directory.
2. Create a GitHub repository named `mothy-eats` (private or public as you prefer) and upload all extracted files/folders to its root. Ensure `index.html`, `netlify.toml`, `package.json`, and `netlify/functions/` are at the top level.
3. In Netlify, choose **Add new site → Import an existing project → GitHub**, authorize GitHub, and select `mothy-eats`.
4. Build settings should read: Build command `npm run build`; Publish directory `.`. Netlify config also specifies functions directory `netlify/functions`.
5. Deploy. In the site dashboard, open **Functions** and confirm `meal-plan`, `ai-status`, and `jewel-prices` appear.
6. In **Site configuration / Environment variables** (or Manage → Environment variables), set `OPENAI_API_KEY` for AI and `AZLABS_API_KEY` for grocery price lookup, scoped to **Production**. Optional `OPENAI_MODEL` can be `gpt-4.1-mini`.
7. Trigger a new production deploy after adding secrets.
8. Test `https://YOUR-SITE.netlify.app/.netlify/functions/ai-status` in Safari. It should return JSON status, not a Netlify 404 page. Then use Settings → Test connection in Mothy Eats.

## Netlify CLI deployment
Install Node.js and Netlify CLI on a computer, extract this folder, run `npm install`, `netlify login`, `netlify link` (select the existing site), then `netlify deploy --build --prod`. This builds and deploys functions as well as static files.

## Security
Never paste API keys into app Settings or source files. Add them as Netlify environment variables. If an API key was ever posted in a screenshot/chat or embedded in frontend code, revoke and replace it.
