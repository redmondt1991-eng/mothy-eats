const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers: cors, body: JSON.stringify({error:"POST only"}) };
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { statusCode: 500, headers: cors, body: JSON.stringify({error:"Missing OPENAI_API_KEY environment variable in Netlify"}) };
  let p;
  try { p = JSON.parse(event.body || "{}"); } catch { return {statusCode:400,headers:cors,body:JSON.stringify({error:"Invalid JSON"})}; }
  if (!Array.isArray(p.recipes) || !p.recipes.length) return {statusCode:400,headers:cors,body:JSON.stringify({error:"Please add recipes first"})};
  const recipeCatalog = p.recipes.map(r=>({id:r.id,name:r.name,description:r.description,category:r.category,method:r.method,costPerPerson:r.costPerPerson,ingredients:r.ingredients}));
  const prompt = `Create a practical dinner plan using ONLY the supplied recipe IDs. Return exactly JSON with a meals array of objects {id,day}. Do not invent IDs. Choose ${Math.max(1,Math.min(14,Number(p.dinners)||5))} distinct dinners for ${Math.max(1,Number(p.people)||2)} people. Approximate total budget: $${Number(p.budget)||100}. Store preference: ${p.store||"Any"}. If the store is Jewel-Osco, keep ingredients practical for a typical Jewel-Osco grocery trip; do not claim live inventory or store-specific pricing. Eating style: ${p.diet||"Balanced"}. Cooking mood: ${p.cookingStyle||"Any"}. Avoid: ${p.avoid||"none"}. Prefer/use up: ${p.prefer||"none"}. Extra notes: ${p.notes||"none"}. Prioritize variety, reasonable prep time, and avoiding listed foods. Recipe catalog: ${JSON.stringify(recipeCatalog)}`;
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method:"POST", headers:{"Authorization":`Bearer ${key}`,"Content-Type":"application/json"},
      body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4.1-mini",input:prompt})
    });
    const data = await response.json();
    if (!response.ok) return {statusCode:502,headers:cors,body:JSON.stringify({error:data.error?.message||"OpenAI request failed"})};
    const text = (data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
    let result;
    try { result=JSON.parse(text.replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"")); }
    catch { return {statusCode:502,headers:cors,body:JSON.stringify({error:"AI returned an unreadable plan"})}; }
    const valid = new Set(p.recipes.map(r=>r.id));
    const meals=(result.meals||[]).filter(m=>valid.has(m.id)).slice(0,14);
    if (!meals.length) return {statusCode:502,headers:cors,body:JSON.stringify({error:"AI did not select valid recipe IDs"})};
    return {statusCode:200,headers:cors,body:JSON.stringify({meals})};
  } catch(e) {
    return {statusCode:502,headers:cors,body:JSON.stringify({error:"Could not reach OpenAI"})};
  }
};
