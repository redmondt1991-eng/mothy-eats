# Mothy Eats v9 — Cloudflare Pages + Gemini AI

Mothy Eats v9 preserves the cookbook, custom recipes, meal planner, grocery list, local browser storage, PWA install files, export/import backup, and optional Jewel-Osco grocery price search from v8.1.

## What changed
- Replaced Netlify Functions with Cloudflare Pages Functions in `functions/api/`.
- AI meal planner uses Google's Gemini Developer API (default model `gemini-2.5-flash`) instead of OpenAI API.
- Frontend AI endpoints now use `/api/meal-plan` and `/api/ai-status`.
- Jewel-Osco price lookup is ported to `/api/jewel-prices`; this is optional and requires a separate AZLabs key.
- `_routes.json` routes only `/api/*` requests through Functions so ordinary static/PWA assets stay static.

## Deploy from GitHub to Cloudflare Pages
1. Extract this ZIP. Upload/commit the files and folders **inside the ZIP** to the repository root. The `index.html` must be at the repository root (not inside an extra nested folder).
2. In Cloudflare, go to Workers & Pages → Create application → Pages → Import an existing Git repository.
3. Choose your GitHub repo and production branch `main`.
4. Build command: `exit 0`
5. Build output directory: `.` (repository root)
6. Deploy.

Official guide: https://developers.cloudflare.com/pages/framework-guides/deploy-anything/

## Configure Gemini API (free tier availability subject to Google quotas/region/policy)
1. Create a key in Google AI Studio: https://aistudio.google.com/apikey
2. In Cloudflare dashboard open your Pages project → Settings → Variables and Secrets (or Settings → Functions → Environment variables, UI wording may vary).
3. Add `GEMINI_API_KEY` as a secret and paste your key there. Never put it in app.js, index.html, GitHub, or the ZIP.
4. Optional: add `GEMINI_MODEL` with `gemini-2.5-flash` if you want to explicitly set the default model.
5. Save, then trigger a new deployment so the Functions use the new secret.
6. Open the app → Settings → AI meal planner connection → Check AI connection.

Google AI Studio / Gemini API: https://ai.google.dev/gemini-api/docs

## Optional live Jewel-Osco pricing
This feature is not included in the free Gemini tier and is not required for meal planning. If you have an AZLabs grocery API key, add it as Cloudflare secret `AZLABS_API_KEY`. The pricing provider may charge separately and availability/prices depend on its coverage.

## Privacy and limitations
- Gemini API key remains server-side as a Cloudflare secret.
- Recipe, grocery list, plan, and app settings are still saved in localStorage on the device/browser. Export your backup before changing browsers/devices.
- Gemini creates a plan by selecting recipe IDs from the recipes already in your cookbook. It does not invent new recipe cards or claim live inventory/price data.
- Free Gemini API quotas are limited and may vary by model, region, and Google's current terms. Cloudflare Pages Functions free plan has request quotas; see Cloudflare's current pricing/limits.
- Static app can work without AI backend; AI planning requires the deployed function and a valid Gemini API key.
