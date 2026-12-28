exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };
  if (event.httpMethod === "OPTIONS") return {statusCode:204,headers,body:""};
  if (event.httpMethod !== "GET") return {statusCode:405,headers,body:JSON.stringify({connected:false,status:"Use GET"})};
  const key = process.env.OPENAI_API_KEY;
  if (!key) return {statusCode:200,headers,body:JSON.stringify({connected:false,status:"Backend is online, but OPENAI_API_KEY is not set"})};
  try {
    const r = await fetch("https://api.openai.com/v1/models", {headers:{"Authorization":`Bearer ${key}`}});
    if (r.ok) return {statusCode:200,headers,body:JSON.stringify({connected:true,status:"OpenAI API key accepted; AI service reachable"})};
    if (r.status===401) return {statusCode:200,headers,body:JSON.stringify({connected:false,status:"API key rejected by OpenAI (invalid or revoked)"})};
    if (r.status===403) return {statusCode:200,headers,body:JSON.stringify({connected:false,status:"Key recognized, but API project/account may not have permission"})};
    return {statusCode:200,headers,body:JSON.stringify({connected:false,status:`OpenAI responded with HTTP ${r.status}`})};
  } catch(e) {
    return {statusCode:200,headers,body:JSON.stringify({connected:false,status:"Could not reach OpenAI from backend"})};
  }
};
