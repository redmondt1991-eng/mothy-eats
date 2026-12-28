const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store"
};

export async function onRequest({ request, env }) {
  if (request.method === "OPTIONS") return new Response("", { status: 204, headers });
  if (request.method !== "GET") return json({ error: "GET only" }, 405);
  const key = env.AZLABS_API_KEY;
  if (!key) return json({ error: "Optional live grocery pricing requires AZLABS_API_KEY in Cloudflare variables/secrets." }, 500);
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  if (!q) return json({ error: "Enter a grocery product to search" }, 400);
  const zip = (url.searchParams.get("zip") || "").trim();
  const params = new URLSearchParams({ q, country: "us", store: "us_jewel_osco", limit: "10" });
  if (zip) params.set("zip", zip);
  try {
    const r = await fetch("https://azlabs.ai/api/v1/grocery/search?" + params.toString(), {
      headers: { "Authorization": "Bearer " + key, "X-AZLabs-Client": "mothy-eats" }
    });
    const data = await r.json();
    if (!r.ok) return json({ error: data.error || data.message || `Grocery pricing provider returned HTTP ${r.status}` }, 502);
    const products = (data.products || []).map(p => ({
      name: p.name || p.title || p.productName, size: p.size || p.packSize || "",
      price: p.price ?? p.offer?.price ?? null, regularPrice: p.regularPrice ?? p.oldPrice ?? null,
      memberPrice: p.memberPrice ?? null, stock: p.stockState || p.stock || "unknown",
      priceLocation: p.priceLocation || p.location || data.pricedAt?.us_jewel_osco || "Provider location not specified",
      fetchedAt: p.fetchedAt || data.fetchedAt || null, sourceKind: p.sourceKind || p.source || "provider",
      url: p.url || p.productUrl || null
    })).filter(p => p.name);
    return json({ query: q, products, errors: data.errors || {}, fetchedAt: data.fetchedAt || null,
      pricedAt: data.pricedAt || {}, note: "Prices may be catalog, flyer, or recent observations; check source timestamps and location. Member prices may require Jewel-Osco for U." });
  } catch {
    return json({ error: "Could not contact grocery price provider" }, 502);
  }
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers });
}
