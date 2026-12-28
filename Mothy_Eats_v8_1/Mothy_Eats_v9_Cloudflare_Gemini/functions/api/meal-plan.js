const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store"
};

export async function onRequest({ request, env }) {
  if (request.method === "OPTIONS") return new Response("", { status: 204, headers: cors });
  if (request.method !== "POST") return json({ error: "POST only" }, 405);
  const key = env.GEMINI_API_KEY;
  if (!key) return json({ error: "Missing GEMINI_API_KEY. Add it in Cloudflare Pages Settings → Variables and Secrets." }, 500);

  let p;
  try { p = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!Array.isArray(p.recipes) || !p.recipes.length) return json({ error: "Please add recipes first" }, 400);

  const catalog = p.recipes.map(r => ({
    id: r.id, name: r.name, description: r.description, category: r.category,
    method: r.method, costPerPerson: r.costPerPerson, ingredients: r.ingredients
  }));
  const dinners = Math.max(1, Math.min(14, Number(p.dinners) || 5));
  const prompt = `You are Mothy Eats, a practical dinner planner. Choose exactly ${dinners} dinner selections from the supplied recipe catalog.
Return ONLY valid JSON matching {"meals":[{"id":"existing recipe ID","day":"Dinner 1"}]}.
Use ONLY recipe IDs in the catalog; do not invent recipes or IDs. It is okay to repeat a recipe if needed, but favor variety.
Plan for ${Math.max(1, Number(p.people) || 2)} people. Weekly budget target: $${Number(p.budget) || 100}. Preferred store: ${p.store || "Any"}.
Eating style: ${p.diet || "Balanced"}. Cooking style: ${p.cookingStyle || "Any"}.
Avoid: ${p.avoid || "none"}. Prefer or use up: ${p.prefer || "none"}. Notes: ${p.notes || "none"}.
Choose reasonable prep times and balance variety/budget, but don't claim live store inventory or prices.
Recipe catalog: ${JSON.stringify(catalog)}`;

  try {
    const model = env.GEMINI_MODEL || "gemini-2.5-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4 }
      })
    });
    const data = await response.json();
    if (!response.ok) return json({ error: data.error?.message || `Gemini API returned HTTP ${response.status}` }, 502);

    const text = (data.candidates?.[0]?.content?.parts || []).map(x => x.text || "").join("").trim();
    let result;
    try { result = JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")); }
    catch { return json({ error: "Gemini returned a response that was not valid JSON. Try again." }, 502); }

    const validIds = new Set(p.recipes.map(r => String(r.id)));
    const meals = (result.meals || []).filter(m => validIds.has(String(m.id))).slice(0, dinners)
      .map((m, i) => ({ id: String(m.id), day: String(m.day || `Dinner ${i + 1}`) }));
    if (!meals.length) return json({ error: "AI did not return any valid recipe IDs." }, 502);
    return json({ meals, provider: "Gemini" }, 200);
  } catch {
    return json({ error: "Could not reach Gemini API from the Cloudflare backend." }, 502);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: cors });
}
