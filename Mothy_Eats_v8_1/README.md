# Mothy Eats Version 8 — Jewel-Osco price lookup

Version 8 adds a server-side Netlify function and a Settings-page search panel for provider-reported Jewel-Osco grocery prices.

## Setup
1. Extract and deploy `Mothy_Eats_v8` to Netlify.
2. Sign up for an AZ Labs Grocery API key at https://azlabs.ai/products/grocery-api/us .
3. Add Netlify environment variable `AZLABS_API_KEY` = your AZ Labs key under Live app / Production.
4. Redeploy after saving the variable.
5. Open Settings → Jewel-Osco live price lookup, enter an item (include brand/size for better matching), optionally add ZIP, then Search.

Keep the key server-side. Do not put it in app HTML or JavaScript.

## Pricing caveats
- API coverage/plan must include Jewel-Osco; provider advertises Jewel-Osco coverage but its Free tier is limited to three flagship US stores, so Jewel may require a paid plan. Confirm the provider's current store coverage before subscribing.
- Prices can be catalog, flyer, or recent observations rather than guaranteed current shelf price. The app displays provider timestamps/location where returned.
- Jewel-Osco loyalty/For U pricing and clipped coupons may not be reflected; provider member price is shown separately if returned.
- This version provides a product search price check, not a guaranteed full-cart exact SKU price calculator. Product matching can return similar sizes/brands; verify product identity before relying on a price.
- AI key remains separate as `OPENAI_API_KEY` for the existing meal planning function.
