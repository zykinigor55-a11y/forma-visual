// Private FORMA R2 gateway. Deploy separately from the existing Banana worker.
const MAX=96*1024*1024, ORIGIN='https://zykinigor55-a11y.github.io';
const encoder=new TextEncoder();
async function authorized(request,env){const raw=request.headers.get('Authorization')||'';if(!env.CLOUD_TOKEN||env.CLOUD_TOKEN.length<32||!raw.startsWith('Bearer '))return false;const a=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(raw.slice(7)))),b=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(env.CLOUD_TOKEN)));let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;}
export default {async fetch(request,env){
 const origin=request.headers.get('Origin');
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin','Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,HEAD,PUT,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type,If-Match,If-None-Match','Access-Control-Expose-Headers':'ETag,Content-Length'};
 const reply=(status,body=null,extra={})=>new Response(body,{status,headers:{...headers,...extra}});
 if(origin&&origin!==ORIGIN)return reply(403);
 const m=new URL(request.url).pathname.match(/^\/v1\/project\/([a-z0-9][a-z0-9_-]{0,95})$/i);
 if(!m)return reply(404);
 if(request.method==='OPTIONS')return reply(204);
 if(!await authorized(request,env))return reply(401);
 if(!env.FORMA_PROJECTS)return reply(503);
 const key='projects/'+m[1]+'.forma';
 try{
  if(request.method==='HEAD'||request.method==='GET'){
   const obj=await (request.method==='HEAD'?env.FORMA_PROJECTS.head(key):env.FORMA_PROJECTS.get(key));
   if(!obj)return reply(404);
   return reply(200,request.method==='HEAD'?null:obj.body,{'ETag':obj.httpEtag,'Content-Length':String(obj.size),'Content-Type':'application/octet-stream'});
  }
  if(request.method!=='PUT')return reply(405);
  if(request.headers.get('Content-Type')!=='application/octet-stream')return reply(415);
  const length=Number(request.headers.get('Content-Length'));if(!Number.isSafeInteger(length)||length<5)return reply(411);if(length>MAX)return reply(413);
  const match=request.headers.get('If-Match'),none=request.headers.get('If-None-Match');if((!match&&none!=='*')||(match&&none))return reply(428);
  const bytes=await request.arrayBuffer();if(bytes.byteLength!==length)return reply(400);
  const n=new DataView(bytes).getUint32(0);if(n<2||n>8*1024*1024||n+4>length)return reply(400);
  let h;try{h=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,n)));}catch{return reply(400);}
  if(h.schema!=='FORMA-CLOUD-1'||h.pid!==m[1])return reply(400);
  const conditions=new Headers();if(match)conditions.set('If-Match',match);else conditions.set('If-None-Match','*');
  const obj=await env.FORMA_PROJECTS.put(key,bytes,{onlyIf:conditions,httpMetadata:{contentType:'application/octet-stream'}});
  if(!obj)return reply(412);
  return reply(201,null,{'ETag':obj.httpEtag});
 }catch(e){return reply(503);}
}};
