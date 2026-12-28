exports.handler = async (event) => {
  const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"GET,OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
  if(event.httpMethod==="OPTIONS")return{statusCode:204,headers,body:""};
  if(event.httpMethod!=="GET")return{statusCode:405,headers,body:JSON.stringify({error:"GET only"})};
  const key=process.env.AZLABS_API_KEY;
  if(!key)return{statusCode:500,headers,body:JSON.stringify({error:"Missing AZLABS_API_KEY in Netlify environment variables"})};
  const q=(event.queryStringParameters?.q||"").trim();
  if(!q)return{statusCode:400,headers,body:JSON.stringify({error:"Enter a grocery product to search"})};
  const zip=(event.queryStringParameters?.zip||"").trim();
  const params=new URLSearchParams({q,country:"us",store:"us_jewel_osco",limit:"10"});
  if(zip)params.set("zip",zip);
  try{
    const r=await fetch("https://azlabs.ai/api/v1/grocery/search?"+params.toString(),{headers:{"Authorization":"Bearer "+key,"X-AZLabs-Client":"mothy-eats"}});
    const data=await r.json();
    if(!r.ok)return{statusCode:502,headers,body:JSON.stringify({error:data.error||data.message||"Grocery price service returned HTTP "+r.status})};
    const products=(data.products||[]).map(p=>({
      name:p.name||p.title||p.productName,
      size:p.size||p.packSize||"",
      price:p.price??p.offer?.price??null,
      regularPrice:p.regularPrice??p.oldPrice??null,
      memberPrice:p.memberPrice??null,
      stock:p.stockState||p.stock||"unknown",
      priceLocation:p.priceLocation||p.location||data.pricedAt?.us_jewel_osco||"Provider location not specified",
      fetchedAt:p.fetchedAt||data.fetchedAt||null,
      sourceKind:p.sourceKind||p.source||"provider",
      url:p.url||p.productUrl||null
    })).filter(p=>p.name);
    return{statusCode:200,headers,body:JSON.stringify({query:q,products,errors:data.errors||{},fetchedAt:data.fetchedAt||null,pricedAt:data.pricedAt||{},note:"Prices may be catalog, flyer, or recent observations; check source timestamps and location. Member prices may require Jewel-Osco for U."})};
  }catch(e){return{statusCode:502,headers,body:JSON.stringify({error:"Could not contact grocery price provider"})};}
};
