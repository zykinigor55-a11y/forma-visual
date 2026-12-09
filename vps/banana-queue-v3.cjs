'use strict';
// Private FORMA exterior queue, direct CoreInfra. Paid dispatch disabled unless explicitly enabled.
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const {timingSafeEqual}=require('node:crypto');
const creds=process.env.CREDENTIALS_DIRECTORY||'/etc/forma-banana';
const apiKey=fs.readFileSync(path.join(creds,'coreinfra.key'),'utf8').trim();
const access=fs.readFileSync(path.join(creds,'access.key'),'utf8').trim();
if(!/^sk-ci2-[A-Za-z0-9._-]{10,}$/.test(apiKey)||! /^[a-f0-9]{48}$/.test(access))throw Error('Invalid credentials');
const dir=process.env.STATE_DIRECTORY||'/var/lib/forma-banana';
const models=Object.freeze({'nano-banana-2.1':'google/gemini-nano-banana-2.1','nano-banana-3':'google/gemini-nano-banana-3'}),base='https://hub.coreinfra.ai/openrouter/api/v1';
const origin='https://abstract-soothing-wheat.mchost.tools';
const enabled=process.env.PAID_ENABLED==='1', limit=24*1024*1024, resultLimit=40*1024*1024;
fs.mkdirSync(dir,{recursive:true,mode:0o700});
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const image=/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const file=(id,suffix)=>path.join(dir,id+suffix);
const save=(name,data)=>{const tmp=name+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data),{mode:0o600});fs.renameSync(tmp,name)};
const read=(name)=>{try{return JSON.parse(fs.readFileSync(name,'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e}};
const pub=j=>({jobId:j.jobId,model:j.model,status:j.status,billing:j.billing,created:j.created,updated:j.updated,error:j.error||null,pollAfterMs:3000});
const update=(j,p)=>{Object.assign(j,p,{updated:Date.now()});save(file(j.jobId,'.json'),j)};
let busy=false, health={at:0,ready:false,models:[]};
const tests=new Map();
for(const name of fs.readdirSync(dir)){if(!name.endsWith('.json')||!uuid.test(name.slice(0,-5)))continue;const j=read(path.join(dir,name));if(j&&['queued','running'].includes(j.status)){update(j,{status:'unknown',billing:'unknown',error:'Сервер перезапущен. Проверьте списание; повтор не отправлен.'})}}
async function check(wanted){
 if(Date.now()-health.at>=30000){try{const r=await fetch(base+'/models',{headers:{Authorization:'Bearer '+apiKey},redirect:'error',signal:AbortSignal.timeout(15000)});const d=await r.json();const available=r.ok&&Array.isArray(d.data)?Object.keys(models).filter(k=>d.data.some(x=>x.id===models[k])):[];health={at:Date.now(),ready:available.length>0,models:available}}catch{health={at:Date.now(),ready:false,models:[]}}}
 return wanted?health.models.includes(wanted):health.ready;
}
function authorized(req){const a=Buffer.from(req.headers.authorization||''),b=Buffer.from('Bearer '+access);return a.length===b.length&&timingSafeEqual(a,b)}
function reply(res,status,data){if(res.destroyed||res.writableEnded)return;res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
async function boundedBody(req,max){let n=0;const chunks=[];for await(const c of req){n+=c.length;if(n>max)throw Object.assign(Error('Payload too large'),{status:413});chunks.push(c)}return Buffer.concat(chunks).toString('utf8')}
function validate(p){
 if(!p||!Object.hasOwn(models,p.landscapeModel)||p.quantity!==1||typeof p.prompt!=='string'||!p.prompt.trim()||p.prompt.length>180000||!image.test(p.image||''))return false;
 if(p.precision&&(!p.material||!p.reference))return false;
 if([p.material,p.reference].filter(Boolean).some(x=>typeof x!=='string'||!image.test(x)))return false;
 if(p.outputResolution&&!['1K','2K','4K'].includes(p.outputResolution))return false;
 if(p.outputAspect&&!['auto','1:1','3:2','2:3','4:3','3:4','4:5','5:4','16:9','9:16','21:9'].includes(p.outputAspect))return false;
 return true;
}
function prune(){
 const now=Date.now(),rows=[];
 for(const n of fs.readdirSync(dir)){if(!n.endsWith('.json')||!uuid.test(n.slice(0,-5)))continue;const j=read(path.join(dir,n));if(j?.status==='completed')rows.push(j)}
 rows.sort((a,b)=>b.updated-a.updated);
 for(let i=0;i<rows.length;i++){const j=rows[i];if(i<20&&now-j.updated<24*3600000)continue;fs.rmSync(file(j.jobId,'.result'),{force:true});update(j,{status:'expired',error:'Срок хранения результата истёк. Не повторяйте без проверки списания.'})}
}
async function run(j,p){
 try{
  update(j,{status:'running',billing:'unknown'});
  const request={model:models[p.landscapeModel],prompt:p.prompt,n:1,input_references:[p.image,p.material,p.reference].filter(Boolean).map(url=>({type:'image_url',image_url:{url}})),resolution:p.outputResolution||'1K',...(p.outputAspect&&p.outputAspect!=='auto'?{aspect_ratio:p.outputAspect}:{})};
  // One upstream POST only. Redirects and retries are disabled.
  const r=await fetch(base+'/images',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(480000)});
  if(!r.ok){if(r.body)await r.body.cancel();throw Error('CoreInfra HTTP '+r.status)}
  const chunks=[];let n=0;for await(const c of r.body){n+=c.length;if(n>resultLimit)throw Error('Result too large');chunks.push(c)}
  const d=JSON.parse(Buffer.concat(chunks).toString('utf8'));const b64=d.data?.[0]?.b64_json;
  if(typeof b64!=='string'||! /^[A-Za-z0-9+/=]+$/.test(b64))throw Error('Missing image');
  const bytes=Buffer.from(b64.slice(0,32),'base64');const mime=bytes[0]===0xff&&bytes[1]===0xd8?'image/jpeg':bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP'?'image/webp':bytes.subarray(0,4).equals(Buffer.from([137,80,78,71]))?'image/png':null;
  if(!mime)throw Error('Unknown image format');
  save(file(j.jobId,'.result'),{images:[b64],mimes:[mime],provider:'CoreInfra',model:p.landscapeModel,cost_rub:typeof d.usage?.cost_rub==='number'?d.usage.cost_rub:null});
  update(j,{status:'completed',billing:'provider_reported'});prune();
 }catch(e){try{update(j,{status:'unknown',billing:'unknown',error:'Ответ CoreInfra не подтверждён. '+(String(e.message).startsWith('CoreInfra HTTP ')?e.message:'Проверьте историю списаний.')+' Автоматический повтор отключён.'})}catch{}}
 finally{busy=false}
}
const server=http.createServer(async(req,res)=>{
 const send=(s,d)=>reply(res,s,d);
 try{
  if(req.headers.origin&&req.headers.origin!==origin)return send(403,{error:'Origin denied',billing:'not_dispatched'});
  const u=new URL(req.url,'http://localhost').pathname;
  if(req.method==='GET'&&u==='/api/queue/status')return send(200,{ready:await check(),provider:'CoreInfra',revision:'R319-render',storage:'disk',models:health.models,paidEnabled:enabled,busy});
  const m=u.match(/^\/api\/queue\/(jobs|test)\/([a-f0-9-]+)(\/result)?$/i);
  if(!m||!uuid.test(m[2]))return send(404,{error:'Not found'});
  if(!authorized(req))return send(401,{error:'Неверный пароль FORMA',billing:'not_dispatched'});
  const test=m[1]==='test',id=m[2].toLowerCase();
  for(const [k,v] of tests)if(Date.now()-v.updated>600000)tests.delete(k);
  const old=test?tests.get(id):read(file(id,'.json'));
  if(req.method==='GET'){
   if(!old)return send(404,{error:'Задание не найдено'});
   if(m[3]){const output=old.status==='completed'?(test?old.output:read(file(id,'.result'))):null;return send(output?200:409,output||pub(old))}
   return send(200,pub(old));
  }
  if(req.method!=='POST'||m[3])return send(405,{error:'Method not allowed'});
  if(old)return send(202,pub(old));
  if(!test&&!enabled)return send(503,{error:'Платная генерация ещё не включена на VPS',billing:'not_dispatched'});
  if(Number(req.headers['content-length']||0)>limit)return send(413,{error:'Запрос слишком большой',billing:'not_dispatched'});
  let p;try{p=JSON.parse(await boundedBody(req,limit))}catch(e){return send(e.status||400,{error:'Некорректный запрос',billing:'not_dispatched'})}
  if(!validate(p))return send(400,{error:'Неподдерживаемые параметры Banana',billing:'not_dispatched'});
  if(!await check(p.landscapeModel))return send(503,{error:'Выбранная модель CoreInfra недоступна',billing:'not_dispatched'});
  const duplicate=test?tests.get(id):read(file(id,'.json'));if(duplicate)return send(202,pub(duplicate));
  if(test){if(tests.size>=100)return send(429,{error:'Лимит тестов',billing:'not_dispatched'});const j={jobId:id,status:'completed',billing:'not_dispatched',created:Date.now(),updated:Date.now(),output:{test:true,paid_generation:false,jobId:id}};tests.set(id,j);return send(202,pub(j))}
  if(busy||fs.readdirSync(dir).filter(n=>n.endsWith('.json')).length>=2000)return send(429,{error:'Очередь занята или достигла лимита',billing:'not_dispatched'});
  busy=true;const j={jobId:id,model:p.landscapeModel,status:'queued',billing:'not_dispatched',created:Date.now(),updated:Date.now()};
  try{save(file(id,'.json'),j)}catch(e){busy=false;return send(503,{error:'Не удалось сохранить задание',billing:'not_dispatched'})}
  void run(j,p);return send(202,pub(j));
 }catch{send(500,{error:'Ошибка очереди. Проверьте номер задания перед повтором.'})}
});
server.requestTimeout=90000;server.headersTimeout=20000;
server.listen(3178,'127.0.0.1',()=>console.log('FORMA Banana VPS queue; paid enabled: '+enabled));
