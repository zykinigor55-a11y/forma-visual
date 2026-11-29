// FORMA VISUAL CoreInfra private gateway
const origin="https://zykinigor55-a11y.github.io";
const model="google/gemini-nano-banana-2.1";
export default {
 async fetch(req,env){
  const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Cache-Control":"no-store","Vary":"Origin"};
  const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{...headers,"Content-Type":"application/json"}});
  if(req.headers.get("Origin")&&req.headers.get("Origin")!==origin)return json({error:"Origin denied"},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  const path=new URL(req.url).pathname;
  const ready=!!(env.COREINFRA_API_KEY&&env.FORMA_ACCESS_TOKEN);
  if(req.method==="GET"&&["/","/api/status"].includes(path))return json({service:"FORMA VISUAL",provider:"CoreInfra",model,ready});
  if(path!=="/api/render"||req.method!=="POST")return json({error:"Not found"},404);
  if(!ready)return json({error:"Настройте секреты Cloudflare"},503);
  if(req.headers.get("Authorization")!=="Bearer "+env.FORMA_ACCESS_TOKEN)return json({error:"Неверный пароль FORMA"},401);
  try{
   const limit=24*1024*1024;
   if(Number(req.headers.get("Content-Length")||0)>limit)return json({error:"Запрос слишком большой"},413);
   const raw=await req.text();
   if(raw.length>limit)return json({error:"Запрос слишком большой"},413);
   let p;try{p=JSON.parse(raw)}catch{return json({error:"Некорректный JSON"},400)}
   if(p.landscapeModel!=="nano-banana-2.1"||!p.image||typeof p.prompt!=="string"||!p.prompt.trim()||p.prompt.length>180000)return json({error:"Недопустимый запрос FORMA"},400);
   if(p.precision&&(!p.material||!p.reference))return json({error:"Отсутствуют технические карты"},400);
   const refs=[p.image,p.material,p.reference].filter(Boolean);
   if(!refs.every(x=>typeof x==="string"&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x)))return json({error:"Неверный формат изображения"},400);
   const resolution=["1K","2K","4K"].includes(p.outputResolution)?p.outputResolution:"2K";
   const body={model,prompt:p.prompt,n:1,response_format:"b64_json",resolution,input_references:refs.map(url=>({type:"image_url",image_url:{url}}))};
   if(["1:1","4:3","3:4","3:2","2:3","16:9","9:16","4:5","5:4","21:9"].includes(p.outputAspect))body.aspect_ratio=p.outputAspect;
   const res=await fetch("https://hub.coreinfra.ai/openrouter/api/v1/images",{method:"POST",redirect:"error",headers:{"Authorization":"Bearer "+env.COREINFRA_API_KEY,"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(180000)});
   let data;try{data=await res.json()}catch{return json({error:"CoreInfra HTTP "+res.status+". Проверьте историю списаний."},502)}
   if(!res.ok)return json({error:"CoreInfra HTTP "+res.status+". Проверьте ключ, баланс и параметры модели."},res.status===429?429:502);
   const image=data.data?.[0]?.b64_json,cost=data.usage?.cost_rub??null;
   if(typeof image!=="string"||!image)return json({error:"CoreInfra не вернул base64. Проверьте историю списаний.",cost_rub:cost},502);
   const mime=image.startsWith("/9j/")?"image/jpeg":image.startsWith("UklGR")?"image/webp":image.startsWith("iVBOR")?"image/png":null;
   if(!mime)return json({error:"Неизвестный формат результата",cost_rub:cost},502);
   return json({images:[image],mimes:[mime],model:"nano-banana-2.1",provider:"CoreInfra",cost_rub:cost,requested_resolution:resolution});
  }catch{return json({error:"Ошибка соединения. Проверьте историю списаний; автоматический повтор отключён."},502)}
 }
};
