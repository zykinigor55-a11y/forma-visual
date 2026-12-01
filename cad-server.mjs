import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { timingSafeEqual } from 'node:crypto';
import { createPlanVision, visionStatus } from './plan-vision.mjs';
const port=Number(process.env.PORT||10000);
const accessToken=process.env.CAD_ACCESS_TOKEN||'';
const MAX=16*1024*1024;
function json(res,status,payload){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(payload))}
function sameOrigin(req){const origin=req.headers.origin;if(!origin)return true;try{return new URL(origin).host===req.headers.host}catch{return false}}
async function readJSON(req){let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>MAX){const e=Error('Too large');e.status=413;throw e}chunks.push(chunk)}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{const e=Error('Invalid JSON');e.status=400;throw e}}
function authorized(req){let a=Buffer.from(req.headers.authorization||''),b=Buffer.from('Bearer '+accessToken);return !!accessToken&&a.length===b.length&&timingSafeEqual(a,b)}
const recognize=createPlanVision({json,readJSON,sameOrigin});
const server=http.createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(req.method==='GET'&&['/','/healthz','/api/plan/status'].includes(path)){let s=visionStatus();return json(res,200,{...s,service:'FORMA CAD Vision',revision:'R27-isolated',ready:!!accessToken&&s.ready,authRequired:true})}
 if(req.method==='GET'&&path==='/interior-plan-bridge.html'){let html=await readFile(new URL('./interior-plan-bridge.html',import.meta.url));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors https://zykinigor55-a11y.github.io",'X-Content-Type-Options':'nosniff'});return res.end(html)}
 if(path==='/api/plan/recognize'&&req.method==='POST'){if(!accessToken)return json(res,503,{error:'CAD_ACCESS_TOKEN не настроен'});if(!authorized(req))return json(res,401,{error:'Неверный пароль FORMA CAD'});return await recognize(req,res)}
 return json(res,404,{error:'Not found'})
}catch(e){if(!res.headersSent)json(res,500,{error:'CAD server error'});else res.end()}});
server.listen(port,'0.0.0.0',()=>console.log('FORMA CAD R27 listening'));
