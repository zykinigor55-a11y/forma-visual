// FORMA VISUAL CoreInfra private gateway
const origin="https://zykinigor55-a11y.github.io";
const model="google/gemini-nano-banana-2.1";
const models={"nano-banana-2.1":model,"nano-banana-3":"google/gemini-nano-banana-3"};
const revision="R275";
function failureKind(e){const m=String(e?.message||"");if(e?.name==="TimeoutError"||e?.name==="AbortError"||/timeout|timed out/i.test(m))return "timeout";if(/redirect/i.test(m))return "redirect";if(/tls|ssl|certificate/i.test(m))return "tls";if(/dns|resolve/i.test(m))return "dns";if(/memory|stack|cpu/i.test(m))return "resource";return "network_or_runtime";}
export default {
 async fetch(req,env){
  const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Cache-Control":"no-store","Vary":"Origin"};
  const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{...headers,"Content-Type":"application/json"}});
  if(req.headers.get("Origin")&&req.headers.get("Origin")!==origin)return json({error:"Origin denied"},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  const path=new URL(req.url).pathname;
  const ready=!!(env.COREINFRA_API_KEY&&env.FORMA_ACCESS_TOKEN);
  if(req.method==="GET"&&["/","/api/status"].includes(path))return json({service:"FORMA VISUAL",provider:"CoreInfra",model,models:Object.keys(models),ready,revision});
  const check=path==="/api/check"&&req.method==="GET";
  if(!check&&(path!=="/api/render"||req.method!=="POST"))return json({error:"Not found"},404);
  if(!ready)return json({error:"Настройте секреты Cloudflare"},503);
  if(req.headers.get("Authorization")!=="Bearer "+env.FORMA_ACCESS_TOKEN)return json({error:"Неверный пароль FORMA"},401);
  if(check){const start=Date.now();try{const res=await fetch("https://hub.coreinfra.ai/openai/api/v1/models",{headers:{Authorization:"Bearer "+env.COREINFRA_API_KEY},redirect:"manual",signal:AbortSignal.timeout(15000)});await res.body?.cancel();return json({ok:res.ok,revision,stage:"coreinfra_models",http:res.status,elapsed_ms:Date.now()-start,paid_generation:false},res.ok?200:502);}catch(e){return json({ok:false,revision,stage:"coreinfra_models",kind:failureKind(e),elapsed_ms:Date.now()-start,paid_generation:false},502);}}
  let stage="read_request";const start=Date.now(),requestId=crypto.randomUUID();
  try{
   const limit=24*1024*1024;
   if(Number(req.headers.get("Content-Length")||0)>limit)return json({error:"Запрос слишком большой"},413);
   const raw=await req.text();
   if(raw.length>limit)return json({error:"Запрос слишком большой"},413);
   stage="parse_request";let p;try{p=JSON.parse(raw)}catch{return json({error:"Некорректный JSON"},400)}
   if(!Object.hasOwn(models,p.landscapeModel)||!p.image||typeof p.prompt!=="string"||!p.prompt.trim()||p.prompt.length>180000)return json({error:"Недопустимый запрос FORMA"},400);
   if(p.precision&&(!p.material||!p.reference))return json({error:"Отсутствуют технические карты"},400);
   stage="validate_images";const refs=[p.image,p.material,p.reference].filter(Boolean);
   if(!refs.every(x=>typeof x==="string"&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x)))return json({error:"Неверный формат изображения"},400);
   const resolution=["1K","2K","4K"].includes(p.outputResolution)?p.outputResolution:"2K";
   const body={model:models[p.landscapeModel],prompt:p.prompt,n:1,response_format:"b64_json",resolution,input_references:refs.map(url=>({type:"image_url",image_url:{url}}))};
   if(["1:1","4:3","3:4","3:2","2:3","16:9","9:16","4:5","5:4","21:9"].includes(p.outputAspect))body.aspect_ratio=p.outputAspect;
   stage="coreinfra_fetch";console.log(JSON.stringify({requestId,stage,resolution,reference_count:refs.length,request_chars:raw.length}));
   const res=await fetch("https://hub.coreinfra.ai/openrouter/api/v1/images",{method:"POST",redirect:"manual",headers:{"Authorization":"Bearer "+env.COREINFRA_API_KEY,"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(180000)});
   stage="coreinfra_response";console.log(JSON.stringify({requestId,stage,http:res.status,elapsed_ms:Date.now()-start}));
   if(res.status>=300&&res.status<400){await res.body?.cancel();return json({error:"CoreInfra вернул перенаправление HTTP "+res.status+". Запрос не повторён.",stage,requestId},502);}
   let data;try{data=await res.json()}catch{return json({error:"CoreInfra HTTP "+res.status+": ответ не JSON. Проверьте историю списаний.",stage,requestId},502)}
   if(!res.ok)return json({error:"CoreInfra HTTP "+res.status+". Проверьте ключ, баланс и параметры модели."},res.status===429?429:502);
   const image=data.data?.[0]?.b64_json,cost=data.usage?.cost_rub??null;
   if(typeof image!=="string"||!image)return json({error:"CoreInfra не вернул base64. Проверьте историю списаний.",cost_rub:cost},502);
   const mime=image.startsWith("/9j/")?"image/jpeg":image.startsWith("UklGR")?"image/webp":image.startsWith("iVBOR")?"image/png":null;
   if(!mime)return json({error:"Неизвестный формат результата",cost_rub:cost},502);
   return json({images:[image],mimes:[mime],model:p.landscapeModel,provider:"CoreInfra",cost_rub:cost,requested_resolution:resolution});
  }catch(e){const kind=failureKind(e);console.warn(JSON.stringify({requestId,stage,kind,elapsed_ms:Date.now()-start}));return json({error:"Сбой "+stage+" ("+kind+"). Проверьте историю списаний; повтор отключён. ID "+requestId,stage,kind,requestId,elapsed_ms:Date.now()-start},502)}
 }
};
