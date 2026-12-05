import {appOrigin} from "./allowed-origins-v31.mjs";
import { createServer } from "node:http";
import { readJsonLimited, messagesWithAttachments, handleImageRequest } from "./media-v129.mjs";
import { artifactIntent, makeGptImage, makePdf } from "./chat-artifacts-v14.mjs";
import { handleCyhub } from "./cyhub-voice-v15.mjs";
import {handleCyhubVideo} from "./cyhub-video-v16.mjs";
import { voiceSession } from "./live-voice-v151.mjs";
import {arkheonSession,arkheonVoiceProbe,arkheonUsageProbe} from "./arkheon-realtime-v17.mjs";
import { handleAudius } from "./music-audius-v24.mjs";
import {handleRadio} from "./music-radio-v31.mjs";
import {handleJamendo} from "./music-jamendo-v31.mjs";
import {storeGeneratedPdf,sendGeneratedPdf} from "./pdf-download-v27.mjs";
import {storeGeneratedImage,sendGeneratedImage} from "./image-download-v30.mjs";
import {beginGenerationJob,handleGenerationJobStatus} from "./generation-jobs-v28.mjs";
import {streamPlainChat} from "./chat-stream-v29.mjs";
import {makePresentation} from "./presentation-v3184.mjs";
import {storePresentation,servePresentation} from "./presentation-download-v3184.mjs";
import { readFile, stat } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash, timingSafeEqual } from "node:crypto";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "public");

const previewMarkup=readFileSync(resolve(root,"plux-v5.html"),"utf8");
const inlineHashes=(tag)=>{
 const matches=[...previewMarkup.matchAll(new RegExp("<"+tag+">([\\s\\S]*?)<\\/"+tag+">","g"))];
 return matches.map(m=>"'sha256-"+createHash("sha256").update(m[1]).digest("base64")+"'").join(" ");
};
const previewCsp="default-src 'self'; connect-src 'self' wss://api.elevenlabs.io; script-src 'self' "+inlineHashes("script")+"; style-src 'self' "+inlineHashes("style")+"; img-src 'self' data:; media-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";

const port = Number(process.env.PORT || 8080);
const agentId = process.env.ELEVENLABS_AGENT_ID || "agent_7501m6wt1wm5efybwty352yqned2";
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".png":"image/png",".webp":"image/webp",".mp4":"video/mp4"};
const requests=new Map();
const chatRequests=new Map();let chatDailyCount=0,chatDayStart=Date.now();

function reply(res,status,data){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(data));}
function compare(a,b){if(typeof a!=="string"||typeof b!=="string")return false;const ha=createHash("sha256").update(a).digest(),hb=createHash("sha256").update(b).digest();return timingSafeEqual(ha,hb);}
async function handler(req,res){
 res.setHeader("X-Content-Type-Options","nosniff");
 res.setHeader("Referrer-Policy","no-referrer");
 res.setHeader("Permissions-Policy","microphone=(self)");
 const pathname=new URL(req.url||"/","http://localhost").pathname;
 if(["/oleg-voice","/oleg-voice/","/oleg-voice.html","/oleg-voice/api/speech","/oleg-voice/api/status"].includes(pathname))return olegVoiceStudio(req,res);
 const previewRoute=pathname==="/"||pathname==="/index.html"||pathname==="/plux-v5.html";
 res.setHeader("Content-Security-Policy",previewRoute?previewCsp:"default-src 'self'; connect-src 'self' wss://api.elevenlabs.io; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
 if(pathname==="/api/health")return reply(res,200,{ready:Boolean(process.env.ELEVENLABS_API_KEY&&process.env.PLUH_DEMO_CODE),agentConfigured:!!agentId});
 if(pathname==="/api/session"){
   if(req.method!=="POST")return reply(res,405,{error:"Use POST"});
   if(!process.env.ELEVENLABS_API_KEY||!process.env.PLUH_DEMO_CODE)return reply(res,503,{error:"Сначала добавь ELEVENLABS_API_KEY и PLUH_DEMO_CODE в Render Environment."});
   const ip=String(req.headers["x-forwarded-for"]||req.socket?.remoteAddress||"unknown").split(",")[0];
   const now=Date.now(),hits=(requests.get(ip)||[]).filter(t=>now-t<60000);
   if(hits.length>=8)return reply(res,429,{error:"Слишком много запросов. Попробуй через минуту."});
   hits.push(now);requests.set(ip,hits);
   let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>2048)return reply(res,413,{error:"Too large"});}
   let code="";try{code=JSON.parse(raw).code||"";}catch{}
   if(!compare(code,process.env.PLUH_DEMO_CODE))return reply(res,401,{error:"Неверный код доступа."});
   try{
     const uri=new URL("https://api.elevenlabs.io/v1/convai/conversation/get-signed-url");
     uri.searchParams.set("agent_id",agentId);
     const response=await fetch(uri,{headers:{"xi-api-key":process.env.ELEVENLABS_API_KEY},signal:AbortSignal.timeout(12000)});
     if(!response.ok)return reply(res,502,{error:"ElevenLabs HTTP "+response.status+" — проверь ключ и разрешения."});
     const result=await response.json();
     if(typeof result.signed_url!=="string"||!result.signed_url.startsWith("wss://api.elevenlabs.io/"))return reply(res,502,{error:"Некорректный ответ ElevenLabs."});
     return reply(res,200,{signedUrl:result.signed_url});
   }catch{return reply(res,502,{error:"Связь с ElevenLabs недоступна."});}
 }
 if(pathname==="/api/generation/status")return handleGenerationJobStatus(req,res,pathname);
 if(pathname.startsWith("/api/download/image/"))return sendGeneratedImage(req,res,pathname);
 if(pathname.startsWith("/api/download/pdf/"))return sendGeneratedPdf(req,res,pathname);
 if(pathname==="/api/music/jamendo")return handleJamendo(req,res);
 if(pathname==="/api/music/radio")return handleRadio(req,res);
  if(pathname.startsWith("/api/music/"))return handleAudius(req,res);
 if(pathname.startsWith("/api/arkheon/"))return arkheonSession(req,res);
 if(pathname.startsWith("/api/voice/"))return voiceSession(req,res);
 if(pathname.startsWith("/api/tts/"))return handleCyhub(req,res);
 if(pathname.startsWith("/api/video/"))return handleCyhubVideo(req,res);
 if(pathname==="/api/image/diagnostics"){
  const allowed=appOrigin(req);
  if(!allowed)return reply(res,403,{error:"Источник запроса не разрешён."});
  res.setHeader("Access-Control-Allow-Origin",allowed);
  res.setHeader("Vary","Origin");
  res.setHeader("Access-Control-Allow-Methods","GET, OPTIONS");
  if(req.method==="OPTIONS"){res.writeHead(204);res.end();return}
  if(req.method!=="GET")return reply(res,405,{error:"Нужен GET"});
  const key=String(process.env.API_MARKET_IMAGE_KEY||process.env.API_MARKET_KEY||"").trim();
  if(!key)return reply(res,200,{provider:"API Market",ready:false,reason:"missing_key"});
  try{
   const check=await fetch("https://api-market1.shop/v1/models",{
    headers:{Authorization:"Bearer "+key,Accept:"application/json"},
    signal:AbortSignal.timeout(12000)
   });
   const data=check.ok?await check.json().catch(()=>null):null;
   const models=Array.isArray(data?.data)?data.data:[];
   const listed=models.some(item=>String(item?.id||"")==="nano-banana-2.1");
   return reply(res,200,{provider:"API Market",model:"nano-banana-2.1",ready:check.ok,
    providerHttp:check.status,modelListed:listed,modelsChecked:models.length>0,
    note:!check.ok?"Проверь ключ API Market или доступ к API.":
      models.length&&!listed?"Модель отсутствует в полученном списке, проверь доступ в кабинете.":"Ключ принят сервисом."});
  }catch(e){
   return reply(res,200,{provider:"API Market",ready:false,reason:e?.name==="TimeoutError"?"timeout":"network_error"});
  }
 }
 if(pathname==="/api/image/config")return req.method==="GET"
  ?reply(res,200,{provider:"API Market",model:"nano-banana-2.1",configured:!!(process.env.API_MARKET_IMAGE_KEY||process.env.API_MARKET_KEY),quality:"high"})
  :reply(res,405,{error:"Use GET"});
 if(servePresentation(req,res,pathname))return;
 if(pathname==="/api/image")return handleImageRequest(req,res);
 if(pathname==="/api/chat") { // PLUX_CHAT_V128
  const allowedOrigin="https://plux-v12-2-2k-fixed.onrender.com";
  const origin=String(req.headers.origin||"");
  if(!appOrigin(req)) return reply(res,403,{error:"Origin not allowed"});
  res.setHeader("Access-Control-Allow-Origin",appOrigin(req));
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");
  res.setHeader("Vary","Origin");
  if(req.method==="OPTIONS"){res.writeHead(204,{"Cache-Control":"no-store"});res.end();return}
  if(req.method!=="POST")return reply(res,405,{error:"Use POST"});
  const secret=process.env.API_MARKET_KEY;
  if(!secret)return reply(res,503,{error:"ИИ пока не подключён. Нужно добавить API_MARKET_KEY в настройки сервера Render."});
  const ip=String(req.headers["x-forwarded-for"]||req.socket?.remoteAddress||"unknown").split(",")[0];
  const now=Date.now();
  const recent=(chatRequests.get(ip)||[]).filter(t=>now-t<60000);
  if(recent.length>=10)return reply(res,429,{error:"Слишком много сообщений. Попробуй через минуту."});
  recent.push(now);chatRequests.set(ip,recent);
  // Prevent unlimited anonymous consumption. The counters reset when the service restarts.
  if(now-chatDayStart>86400000){chatDayStart=now;chatDailyCount=0}
  if(++chatDailyCount>500)return reply(res,429,{error:"Сегодня лимит сообщений закончился."});
  let data;try{data=await readJsonLimited(req,14*1024*1024)}catch(e){return reply(res,e.status||400,{error:e.message||"Некорректный запрос"})}
  if(!Array.isArray(data.messages)||data.messages.length>16||!data.messages.length)return reply(res,400,{error:"Некорректная история сообщений"});
  let messages=data.messages.filter(m=>m&&["user","assistant"].includes(m.role)&&typeof m.content==="string").slice(-12);
  if(messages.length<1||messages.some(m=>m.content.length>2500||(!m.content.trim()&&!Array.isArray(data.attachments))))return reply(res,400,{error:"Сообщение должно содержать текст до 2500 символов"});
  try{messages=await messagesWithAttachments(messages,data.attachments)}catch(e){return reply(res,e.status||422,{error:e.message||"Ошибка обработки вложения"})}
  /* PLUX V14: artifact generation is server-routed, not claimed by the text model. */
  const lastOriginal=data.messages.at(-1);
  const latestText=lastOriginal?.role==="user"&&typeof lastOriginal.content==="string"?lastOriginal.content:"";
  const kind=["image","presentation"].includes(data?.requestedArtifact)&&latestText.trim()
    ?data.requestedArtifact:artifactIntent(latestText);
  if(kind&&data?.clientFeatures?.generationJobs===true){
    try{
      const job=beginGenerationJob({kind,prompt:latestText,messages,
        secret,imageKey:process.env.API_MARKET_IMAGE_KEY||secret,ip,
        clientJobId:typeof data.clientJobId==="string"?data.clientJobId:undefined});
      return reply(res,202,{job});
    }catch(e){
      return reply(res,Number(e?.status)||502,{error:String(e?.message||"Не удалось создать задачу.").slice(0,210)});
    }
  }
  if(kind){
    try{
      const imageKey=process.env.API_MARKET_IMAGE_KEY||secret;
      let artifact=kind==="image"
        ? await makeGptImage(latestText,imageKey,ip,messages)
        :kind==="presentation"
        ? await makePresentation(latestText,messages,secret,ip,imageKey)
        : await makePdf(latestText,messages,secret,ip);
      if(kind==="image")artifact=storeGeneratedImage(artifact);
      if(kind==="pdf")artifact.url=storeGeneratedPdf(artifact);
      if(kind==="presentation")artifact=storePresentation(artifact);
       const note=kind==="image"?"Создал изображение с GPT Image 2.":kind==="presentation"?"Собрал презентацию PowerPoint: "+artifact.title:"Подготовил PDF-документ: "+artifact.title;
      return reply(res,200,{reply:note,artifact});
    }catch(e){
      const status=Number(e?.status)||502;
      const safe=status===429||status===504||status===502?String(e?.message||"Ошибка генерации.").slice(0,240):"Не удалось подготовить файл.";
      console.warn("PLUX artifact generation failed",JSON.stringify({kind,status,type:e?.name||"Error"}));
      return reply(res,status,{error:safe});
    }
  }
  // Do not forward arbitrary client-injected roles or keys.
  messages.unshift({role:"system",content:"Ты ПЛЮХ — доброжелательный, энергичный персональный помощник. Отвечай на русском естественно и ясно, коротко по умолчанию. Не придумывай, что ты уже выполнил действие или подключил сервис."});
  // New chat versions stream partial text to the screen. Older APKs that
  // don't advertise support continue to get the original JSON response.
  if(data?.clientFeatures?.textStreaming===true&&
    (!Array.isArray(data.attachments)||data.attachments.length===0)){
    return streamPlainChat(req,res,{secret,messages});
  }
  try {
    const upstream=await fetch("https://api-market1.shop/v1/chat/completions",{
      method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+secret},
      body:JSON.stringify({model:"gpt-6-luna",messages}),
      signal:AbortSignal.timeout(30000)
    });

    if(!upstream.ok){
      // Inspect the provider's error without leaking credentials or arbitrary HTML to the client.
      const contentType=upstream.headers.get("content-type")||"";
      const textBody=(await upstream.text()).slice(0,3000);
      const html=/html/i.test(contentType)||/^\s*</.test(textBody);
      let providerError=null;
      if(!html){
        try {
          const payload=JSON.parse(textBody);
          providerError=payload?.error||payload;
        } catch {}
      }
      const type=providerError&&typeof providerError==="object"
        ? String(providerError.type||providerError.code||"").slice(0,70) : "";
      const message=typeof providerError==="string" ? providerError
        : (providerError&&typeof providerError==="object"
          ? String(providerError.message||providerError.detail||"") : "");
      const safeMessage=message
        .replaceAll(secret,"[ключ скрыт]")
        .replace(/Bearer\s+\S+/gi,"[токен скрыт]")
        .replace(/sk-[a-z0-9_-]{6,}/gi,"[ключ скрыт]")
        .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,"[email скрыт]")
        .replace(/[\r\n\t]+/g," ")
        .slice(0,180);
      const channelDenied=/regular users cannot specify a channel/i.test(message);
      const detail=channelDenied
        ? "Поставщик API отклонил маршрутизацию ключа: обычному аккаунту запрещено выбирать канал. ПЛЮХ канал не указывает. Проверь тип ключа в API Market или сообщи поддержке."
        : (html
          ? "Провайдер вернул HTML-страницу запрета (возможно, сработала защита сайта или ограничение IP сервера)."
          : safeMessage||"Провайдер не указал причину отказа.");
      console.warn("API Market upstream rejected",JSON.stringify({
        status:upstream.status,
        responseType:html?"html":(contentType.includes("json")?"json":"other"),
        errorType:type
      }));
      return reply(res,502,{
        error:"API Market: HTTP "+upstream.status+". "+detail,
        upstreamStatus:upstream.status,
        upstreamType:type||undefined
      });
    }
    const result=await upstream.json();
    const answer=result?.choices?.[0]?.message?.content;
    if(typeof answer!=="string"||!answer.trim())return reply(res,502,{error:"Модель вернула пустой ответ."});
    return reply(res,200,{reply:answer.slice(0,5000),model:"gpt-6-luna"});
  } catch(e){return reply(res,502,{error:e?.name==="TimeoutError"?"Модель не ответила вовремя.":"Связь с API Market недоступна."})}
 }
 if(req.method!=="GET"&&req.method!=="HEAD")return reply(res,405,{error:"Method not allowed"});
 const path=resolve(root,"."+decodeURIComponent(pathname==="/"?"/index.html":pathname));
 if(!path.startsWith(root+sep))return reply(res,403,{error:"Forbidden"});
 try{
  const st=await stat(path);if(!st.isFile())throw Error();
  const data=await readFile(path);
  res.writeHead(200,{"Content-Type":types[extname(path)]||"application/octet-stream","Cache-Control":"no-store"});
  res.end(req.method==="HEAD"?undefined:data);
 }catch{return reply(res,404,{error:"Not found"});}
}
createServer((req,res)=>{handler(req,res).catch(()=>reply(res,500,{error:"Internal server error"}));}).listen(port,"0.0.0.0",()=>{
 console.log("PLUH voice server started on "+port);
 console.log("PLUX service keys present",JSON.stringify({cyhubVideo:Boolean(process.env.CYHUB_API_KEY?.trim()),arkheonVoice:Boolean(process.env.ARKHEON_API_KEY?.trim())}));
 void arkheonVoiceProbe().then(result=>{
   console.log("PLUX Arkheon voices readiness",JSON.stringify(result));
 }).catch(()=>{console.log("PLUX Arkheon voices catalog unavailable");});
 void arkheonUsageProbe().then(result=>{
   console.log("PLUX Arkheon key usage last 30d",JSON.stringify(result));
 }).catch(()=>{console.log("PLUX Arkheon usage unavailable");});
});


// Isolated OLEG Voice Studio; user supplies own API credential per request.
const olegVoiceStudio=(()=>{
const html="<!doctype html><html lang=\"ru\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>OLEG · Voice Studio</title><style>\n*{box-sizing:border-box}body{margin:0;background:#121110;color:#f1ede6;font:16px system-ui;padding:28px 18px}main{max-width:720px;margin:auto}small,label{color:#b6aca0}h1{font-size:clamp(30px,6vw,48px);letter-spacing:-2px;margin:12px 0}p{line-height:1.5}section{background:#1c1a18;border:1px solid #39342e;padding:20px;border-radius:20px;margin:18px 0}label{display:block;margin:12px 0 6px;font-size:13px}input,textarea,select,button{font:inherit;border-radius:10px;border:1px solid #49423a;padding:12px;color:#f1ede6;background:#131211;width:100%}textarea{resize:vertical;min-height:150px}#style{min-height:100px}button{cursor:pointer;background:#d9ad79;color:#21170e;font-weight:650;border:0;margin-top:16px}button:disabled{opacity:.45}audio{width:100%;margin-top:20px}a{display:block;color:#e9bb88;margin:14px 0}#status{min-height:24px;color:#e9bb88;white-space:pre-wrap}header{color:#d9ad79;letter-spacing:4px;font-size:12px}footer{font-size:13px;color:#aca397;line-height:1.5}</style><main><header>OLEГ PARTY / AUDIO</header><h1>Voice Studio</h1><p>Олег · Ash · OpenAI через CoreInfra. Озвучка сцен для поздравления Лёхе.</p><section><small>Личный доступ · API-ключ хранится на сервере.</small><label for=\"scene\">Номер сцены</label><select id=\"scene\"><option>11</option><option>12</option><option>13</option><option value=\"test\">test</option></select><label for=\"text\">Текст реплики</label><textarea id=\"text\" maxlength=\"4096\" placeholder=\"Вставь утверждённый текст сцены\"></textarea><small id=\"count\">0 / 4096</small><label for=\"style\">Манера речи (можно вставить прежний промпт OpenAI.fm)</label><textarea id=\"style\" maxlength=\"4096\">Speak in natural Russian, as a confident male stand-up comedian speaking to close friends. Warm, dry sarcasm, conversational pacing, natural pauses and a heartfelt delivery when appropriate. Read the supplied text verbatim.</textarea><label for=\"speed\">Темп</label><select id=\"speed\"><option value=\"0.9\">0.9 — медленнее</option><option value=\"1\" selected>1.0 — естественный</option><option value=\"1.1\">1.1 — быстрее</option></select><button id=\"go\">Сгенерировать MP3 · платный API</button><p id=\"status\" role=\"status\"></p><audio id=\"player\" controls hidden></audio><a id=\"save\" hidden>Скачать MP3</a></section><footer>Синтезированный ИИ голос. Стоимость по тарифам CoreInfra. Новая генерация не изменяет ранее записанные файлы.</footer></main><script>\nconst $=id=>document.getElementById(id);let url;const access=location.hash.slice(1)||sessionStorage.getItem('olegVoiceAccess')||'';if(access){sessionStorage.setItem('olegVoiceAccess',access);history.replaceState(null,'',location.pathname)}const drafts={};let current=$('scene').value;\n$('go').disabled=true;fetch('/oleg-voice/api/status',{headers:{'X-Voice-Access':access}}).then(async r=>{if(!r.ok)throw Error('Открой персональную ссылку');const j=await r.json();$('status').textContent=j.ready?'API подключён · Ash':'API пока не подключён на сервере';$('go').disabled=!j.ready}).catch(e=>{$('status').textContent=e.message});\n$('scene').onchange=()=>{drafts[current]=$('text').value;current=$('scene').value;$('text').value=drafts[current]||'';$('text').oninput()};\n$('text').oninput=()=>{$('count').textContent=$('text').value.length+' / 4096'};\n$('go').onclick=async()=>{const input=$('text').value.trim(),scene=$('scene').value;if(!access||!input){$('status').textContent=!access?'Открой персональную ссылку.':'Введи текст.';return}const btn=$('go');btn.disabled=true;$('status').textContent='Генерация через CoreInfra…';try{const res=await fetch('/oleg-voice/api/speech',{method:'POST',headers:{'Content-Type':'application/json','X-Voice-Access':access},body:JSON.stringify({input,instructions:$('style').value,speed:Number($('speed').value)})});if(!res.ok){const j=await res.json();throw Error(j.error||'HTTP '+res.status)}const blob=await res.blob();if(!blob.size)throw Error('Пустой аудиофайл');if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$('player').src=url;$('player').hidden=false;$('save').href=url;$('save').download='OLEG_'+scene+'.mp3';$('save').hidden=false;$('save').textContent='Скачать OLEG_'+scene+'.mp3';$('status').textContent='Готово · сцена '+scene;}catch(e){$('status').textContent='Ошибка: '+e.message;}finally{btn.disabled=false}};\n</script></html>";
const json=(res,status,error)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify({error}))};
const hits=new Map();
async function handle(req,res){
res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; media-src blob:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
const path=new URL(req.url,'http://localhost').pathname;
if(['/oleg-voice','/oleg-voice/','/oleg-voice.html'].includes(path)&&req.method==='GET'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(html)}
if(!((path==='/oleg-voice/api/speech'&&req.method==='POST')||(path==='/oleg-voice/api/status'&&req.method==='GET')))return json(res,404,'Маршрут не найден');
if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return json(res,403,'Источник не разрешён');
const access=String(req.headers['x-voice-access']||'');if(access.length>128||!compare(createHash('sha256').update(access).digest('hex'),'54fab9119b1d4add38ddc2725301362ee1da20972e53b1db68f6edaf32973f39'))return json(res,401,'Открой персональную ссылку');
const key=String(process.env.COREINFRA_API_KEY||'').trim();if(path==='/oleg-voice/api/status')return reply(res,200,{ready:Boolean(key),provider:'CoreInfra',voice:'ash'});if(!key)return json(res,503,'CoreInfra не подключён на сервере');const auth='Bearer '+key;
const ip=req.socket.remoteAddress||'unknown';const now=Date.now();for(const [k,v] of hits)if(now-v[0]>60000)hits.delete(k);const h=hits.get(ip)||[now,0];if(h[1]>=10)return json(res,429,'Слишком много запросов');h[1]++;hits.set(ip,h);
let raw='';for await(const c of req){raw+=c;if(Buffer.byteLength(raw)>40000)return json(res,413,'Слишком длинный запрос')}
let b;try{b=JSON.parse(raw)}catch{return json(res,400,'Неверный JSON')}
if(typeof b.input!=='string'||!b.input.trim()||b.input.length>4096||typeof b.instructions!=='string'||b.instructions.length>4096||![0.9,1,1.1].includes(b.speed))return json(res,400,'Проверь текст и настройки');
try{const r=await fetch('https://hub.coreinfra.ai/openai/api/v1/audio/speech',{method:'POST',headers:{Authorization:auth,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-4o-mini-tts',voice:'ash',input:b.input,instructions:b.instructions,response_format:'mp3',speed:b.speed}),signal:AbortSignal.timeout(120000)});
if(!r.ok)return json(res,502,'CoreInfra HTTP '+r.status+' — проверь ключ, баланс и доступ к модели.');
const reader=r.body.getReader();let total=0;const chunks=[];for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>20000000){await reader.cancel();return json(res,502,'Слишком большой аудиофайл')}chunks.push(Buffer.from(value))}
const bytes=Buffer.concat(chunks);if(bytes.length<100||!(bytes.subarray(0,3).toString()==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224)))return json(res,502,'API не вернул корректный MP3');
res.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':bytes.length});res.end(bytes);
}catch{return json(res,502,'Нет ответа от CoreInfra или превышено время запроса.')}
}

return handle;
})();
