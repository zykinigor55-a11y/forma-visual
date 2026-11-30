// FORMA queue R365. Durable job per client-generated UUID, private SQLite storage; no R2.
// Existing CoreInfra Worker remains unchanged. No blind retry of paid requests.
import { DurableObject } from 'cloudflare:workers';
const ORIGIN='https://zykinigor55-a11y.github.io';
const UPSTREAM='https://forma-visual-api.zykinigor55.workers.dev';
const TTL=7*24*60*60*1000, MAX=24*1024*1024;
const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Cache-Control':'no-store','Vary':'Origin'};
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{...cors,'Content-Type':'application/json'}});
const validId=id=>/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id);
const auth=(req,env)=>!!env.FORMA_ACCESS_TOKEN&&req.headers.get('Authorization')==='Bearer '+env.FORMA_ACCESS_TOKEN;
const now=()=>Date.now();
// SQLite chunks remain below even the older 2 MB row limit. An atomic transaction
// makes a blob visible only when all chunks are present.
function localBlobStore(storage){
 const sql=storage.sql, CHUNK=512*1024;
 sql.exec('CREATE TABLE IF NOT EXISTS render_blobs (name TEXT NOT NULL, part INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY(name,part))');
 return {
  async put(name,value){
   const bytes=typeof value==='string'?new TextEncoder().encode(value):new Uint8Array(value);
   if(!bytes.length||bytes.length>40*1024*1024)throw Error('Stored render exceeds 40 MiB safety limit');
   storage.transactionSync(()=>{
    sql.exec('DELETE FROM render_blobs WHERE name=?',name);
    for(let i=0,p=0;i<bytes.length;i+=CHUNK,p++)sql.exec('INSERT INTO render_blobs(name,part,data) VALUES(?,?,?)',name,p,bytes.slice(i,i+CHUNK).buffer);
   });
  },
  async head(name){return sql.exec('SELECT 1 AS present FROM render_blobs WHERE name=? LIMIT 1',name).toArray().length?{name}:null;},
  async get(name){
   const rows=sql.exec('SELECT data FROM render_blobs WHERE name=? ORDER BY part',name).toArray();
   if(!rows.length)return null;
   const size=rows.reduce((n,r)=>n+r.data.byteLength,0),bytes=new Uint8Array(size);let offset=0;
   for(const row of rows){const part=new Uint8Array(row.data);bytes.set(part,offset);offset+=part.length;}
   return {body:bytes.buffer,arrayBuffer:async()=>bytes.buffer};
  },
  async delete(names){storage.transactionSync(()=>{for(const name of Array.isArray(names)?names:[names])sql.exec('DELETE FROM render_blobs WHERE name=?',name);});}
 };
}
const publicJob=j=>({jobId:j.id,status:j.status,created:j.created,updated:j.updated,error:j.error||null,billing:j.billing||'not_dispatched',pollAfterMs:3000});
export default {async fetch(req,env){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 const url=new URL(req.url);
 if(url.pathname==='/api/queue/status'&&req.method==='GET')return json({ready:!!(env.JOBS&&env.FORMA_ACCESS_TOKEN),revision:'R365',provider:'CoreInfra'});
 if(!auth(req,env))return json({error:'Unauthorized'},401);
 const match=url.pathname.match(/^\/api\/queue\/jobs\/([^/]+)(\/result)?$/);
 if(!match||!validId(match[1]))return json({error:'Not found'},404);
 if(!env.JOBS)return json({error:'Queue storage not configured'},503);
 if(match[2]&&req.method!=='GET'||!match[2]&&!['GET','POST'].includes(req.method))return json({error:'Method not allowed'},405);
 const stub=env.JOBS.get(env.JOBS.idFromName(match[1].toLowerCase()));
 try{return await stub.fetch(req);}catch{return json({error:'Queue temporarily unavailable. Check the same job ID; do not generate again.'},503);}
}};
export class FormaRenderJob extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.ctx=ctx;this.env=env;this.blobs=localBlobStore(ctx.storage);}
 async fetch(req){
  const url=new URL(req.url),match=url.pathname.match(/^\/api\/queue\/jobs\/([^/]+)(\/result)?$/),id=match?.[1]?.toLowerCase();
  if(!validId(id||''))return json({error:'Invalid job ID'},400);
  const s=this.ctx.storage, bucket=this.blobs;
  let job=await s.get('job');
  if(req.method==='GET'){
   if(!job)return json({error:'Job not found'},404);
   if(match[2]){
    if(job.status!=='completed')return json(publicJob(job),409);
    const object=await bucket.get(id+'/result.json');
    if(!object)return json({error:'Stored result temporarily unavailable'},503);
    return new Response(object.body,{headers:{...cors,'Content-Type':'application/json'}});
   }
   return json(publicJob(job));
  }
  if(job){
   if(job.status==='queued'&&await s.getAlarm()===null)await s.setAlarm(now()+500);
   return json(publicJob(job),202);
  }
  const length=Number(req.headers.get('Content-Length')||0);
  if(length>MAX)return json({error:'Request too large; no generation started'},413);
  const body=await req.arrayBuffer();
  if(body.byteLength>MAX)return json({error:'Request too large; no generation started'},413);
  try{const p=JSON.parse(new TextDecoder().decode(body));if(!p.image||typeof p.prompt!=='string'||p.landscapeModel!=='nano-banana-2.1'||p.quantity!==1)throw Error();}catch{return json({error:'Invalid render request; no generation started'},400);}
  // An identical job ID always refers to the first accepted payload.
  // Serialize acceptance and its R2 write; never dispatch from the HTTP request.
  job=await this.ctx.blockConcurrencyWhile(async()=>{
   const previous=await s.get('job');if(previous)return previous;
   await bucket.put(id+'/input.json',body);
   const next={id,status:'queued',created:now(),updated:now(),billing:'not_dispatched'};
   await s.put('job',next);await s.setAlarm(now()+500);return next;
  });
  return json(publicJob(job),202);
 }
 async alarm(){
  const s=this.ctx.storage,bucket=this.blobs;
  let job=await s.get('job');if(!job)return;
  const update=async patch=>{job={...job,...patch,updated:now()};await s.put('job',job);};
  if(['completed','failed','unknown','expired'].includes(job.status)){
   if(job.status==='expired')return;
   // Retain the tombstone indefinitely so an old UUID can never re-dispatch.
   if(now()<job.created+TTL){await s.setAlarm(job.created+TTL);return;}
   await bucket.delete([job.id+'/input.json',job.id+'/result.json']);
   await update({status:'expired',error:'Retention period ended; do not reuse this job ID.'});return;
  }
  // Alarm delivery may repeat after a crash. Never dispatch a second paid POST.
  if(job.status==='running'){
   const saved=await bucket.head(job.id+'/result.json');
   await update(saved?{status:'completed',billing:'provider_reported'}:{status:'unknown',billing:'unknown',error:'Server interrupted after dispatch. Check CoreInfra billing; no automatic replay.'});
   await s.setAlarm(Math.max(now()+1000,job.created+TTL));return;
  }
  if(job.status!=='queued')return;
  const input=await bucket.get(job.id+'/input.json');
  if(!input){await update({status:'failed',billing:'not_dispatched',error:'Input missing; paid request not sent.'});await s.setAlarm(job.created+TTL);return;}
  await update({status:'running',billing:'unknown'});
  // Persist the dispatch marker BEFORE contacting the paid endpoint.
  await s.sync();
  try{
   const response=await fetch(UPSTREAM+'/api/render',{method:'POST',headers:{'Authorization':'Bearer '+this.env.FORMA_ACCESS_TOKEN,'Content-Type':'application/json'},body:await input.arrayBuffer(),signal:AbortSignal.timeout(8*60*1000)});
   let data;try{data=await response.json();}catch{throw Error('HTTP '+response.status+' · non-JSON upstream response');}
   if(!response.ok||!data.images?.[0])throw Error(String(data.error||'HTTP '+response.status+' · no image').slice(0,500));
   await bucket.put(job.id+'/result.json',JSON.stringify(data));
   await update({status:'completed',billing:'provider_reported'});
   await bucket.delete(job.id+'/input.json');
  }catch(e){
   // If result was saved before a metadata failure, recover it on the same ID.
   const saved=await bucket.head(job.id+'/result.json');
   await update(saved?{status:'completed',billing:'provider_reported'}:{status:'unknown',billing:'unknown',error:String(e?.message||e).slice(0,500)});
  }
  await s.setAlarm(Math.max(now()+1000,job.created+TTL));
 }
}
