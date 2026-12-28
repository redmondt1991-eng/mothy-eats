const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store"
};

export async function onRequest({ request, env }) {
  if (request.method === "OPTIONS") return new Response("", { status: 204, headers });
  if (request.method !== "GET") return json({ connected: false, status: "Use GET" }, 405);
  const key = env.GEMINI_API_KEY;
  if (!key) return json({ connected: false, status: "Cloudflare function is deployed, but GEMINI_API_KEY is not set." });

  try {
    const model = env.GEMINI_MODEL || "gemini-2.5-flash";
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}?key=${encodeURIComponent(key)}`);
    const data = await r.json();
    if (r.ok) return json({ connected: true, status: `Gemini API key accepted. Model ${model} is reachable.` });
    if (r.status === 400 || r.status === 401 || r.status === 403) {
      return json({ connected: false, status: data.error?.message || `Gemini rejected the key or request (HTTP ${r.status}).` });
    }
    return json({ connected: false, status: `Gemini responded with HTTP ${r.status}.` });
  } catch {
    return json({ connected: false, status: "Could not reach Gemini from Cloudflare backend." });
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers });
}
