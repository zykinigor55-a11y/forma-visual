// FORMA VISUAL · isolated material publisher. Node 22+, no dependencies.
// Mount at POST /api/materials/publish; pass raw Node HTTP request/response.
// Required Render secrets: FORMA_GITHUB_TOKEN, FORMA_PUBLISH_KEY (>=32 chars).
// GitHub token must have Contents: read/write for forma-visual only.
// Do not expose either secret in public JS. The administrator supplies a publishing key per session.
import {createHash,timingSafeEqual} from 'node:crypto';
const repo='zykinigor55-a11y/forma-visual', branch='gh-pages';
const root='editor/assets/pbr-published', indexPath=root+'/index.json';
const origin='https://zykinigor55-a11y.github.io';
const mapsAllowed=new Set(['map','normalMap','roughnessMap','bumpMap','heightMap','metalnessMap','aoMap']);
const limits={roughness:[.02,1],metalness:[0,1],normal:[0,2],bump:[0,10],ior:[1,2.5],specularIntensity:[0,1],clearcoat:[0,1],clearcoatRoughness:[.02,1],anisotropy:[0,1],sheen:[0,1],fabricPass:[0,1],transmission:[0,1],thickness:[0,1],repeatX:[.25,8],repeatY:[.25,8],rotation:[-180,180]};
const digest=s=>createHash('sha256').update(s).digest();
const error=(status,message)=>Object.assign(new Error(message),{status});
const send=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
async function github(path,method='GET',body){
 const res=await fetch('https://api.github.com/repos/'+repo+path,{method,headers:{Authorization:'Bearer '+process.env.FORMA_GITHUB_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'FORMA-Material-Publisher'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw error(res.status,'GitHub HTTP '+res.status);
 return res.json();
}
async function readBody(req){
 let n=0;const parts=[];for await(const chunk of req){n+=chunk.length;if(n>48*1024*1024)throw error(413,'Material package exceeds 48 MB');parts.push(chunk)}
 try{return JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{throw error(400,'Invalid JSON')}
}
function validate(raw){
 if(!raw||typeof raw!=='object'||!/^[a-zA-Z0-9_-]{1,100}$/.test(raw.id||'')||typeof raw.name!=='string'||!raw.name.trim()||raw.name.length>100||typeof raw.category!=='string'||raw.category.length>60||!/^#[0-9a-f]{6}$/i.test(raw.color||''))throw error(400,'Invalid material metadata');
 const record={id:raw.id,name:raw.name.trim(),category:raw.category,color:raw.color,published:true,updated:Date.now(),maps:{}};
 for(const [k,[min,max]] of Object.entries(limits)){if(raw[k]===undefined)continue;if(!Number.isFinite(raw[k])||raw[k]<min||raw[k]>max)throw error(400,'Invalid parameter '+k);record[k]=raw[k]}
 if(raw.generator&&typeof raw.generator==='object'){const g={};for(const [k,v] of Object.entries(raw.generator)){if(!/^[a-zA-Z][a-zA-Z0-9_]{0,40}$/.test(k)||['constructor','prototype'].includes(k))continue;if((typeof v==='string'&&v.length<=150)||typeof v==='boolean'||Number.isFinite(v))g[k]=v}record.generator=g}
 const files=[];for(const [k,value] of Object.entries(raw.maps||{})){
 if(!mapsAllowed.has(k)||typeof value!=='string')throw error(400,'Invalid map '+k);
 const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);if(!m)throw error(400,'Invalid image encoding');
 const buf=Buffer.from(m[2],'base64');if(buf.length>12*1024*1024||buf.length<12)throw error(413,'Invalid image size');
 const valid=m[1]==='png'?buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):m[1]==='jpeg'?buf[0]===255&&buf[1]===216:buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP';if(!valid)throw error(400,'Invalid image signature');
 const ext=m[1]==='jpeg'?'jpg':m[1];const name=k+'-'+digest(buf).toString('hex').slice(0,24)+'.'+ext;
 const path=root+'/'+record.id+'/'+name;record.maps[k]='./assets/pbr-published/'+record.id+'/'+name;files.push({path,buf});
 }
 if(!record.maps.map)throw error(400,'Albedo is required');
 return {record,files};
}
async function publish(raw){
 const {record,files}=validate(raw);
 const assets=await Promise.all(files.map(async f=>({path:f.path,mode:'100644',type:'blob',sha:(await github('/git/blobs','POST',{content:f.buf.toString('base64'),encoding:'base64'})).sha})));
 for(let attempt=0;attempt<4;attempt++){
 const head=(await github('/git/ref/heads/'+branch)).object.sha;
 const parent=await github('/git/commits/'+head);
 let index={version:1,materials:[]};
 try{const existing=await github('/contents/'+indexPath+'?ref='+head);index=JSON.parse(Buffer.from(existing.content,'base64').toString('utf8'));if(index.version!==1||!Array.isArray(index.materials))throw error(500,'Invalid catalog')}catch(e){if(e.status!==404)throw e}
 const recordPath=root+'/'+record.id+'/material.json';
 const entry={id:record.id,name:record.name,category:record.category,color:record.color,updated:record.updated,record:'./assets/pbr-published/'+record.id+'/material.json',thumbnail:record.maps.map};
 index.materials=[...index.materials.filter(x=>x.id!==record.id),entry];
 const tree=await github('/git/trees','POST',{base_tree:parent.tree.sha,tree:[...assets,{path:recordPath,mode:'100644',type:'blob',content:JSON.stringify(record,null,2)+'\n'},{path:indexPath,mode:'100644',type:'blob',content:JSON.stringify(index,null,2)+'\n'}]});
 const commit=await github('/git/commits','POST',{message:'FORMA PBR: '+record.name,tree:tree.sha,parents:[head]});
 try{await github('/git/refs/heads/'+branch,'PATCH',{sha:commit.sha,force:false});return {id:record.id,commit:commit.sha,revision:record.updated,state:'committed',catalog:'https://zykinigor55-a11y.github.io/forma-visual/'+indexPath}}catch(e){if(![409,422].includes(e.status)||attempt===3)throw e}
 }
}
export async function materialPublishHandler(req,res){
 if(req.headers.origin!==origin){send(res,403,{error:'Origin denied'});return}
 res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
 if(req.method==='OPTIONS'){res.statusCode=204;res.end();return}
 if(req.method!=='POST'){send(res,405,{error:'POST required'});return}
 const secret=process.env.FORMA_PUBLISH_KEY||'';
 if(secret.length<32||!process.env.FORMA_GITHUB_TOKEN){send(res,503,{error:'Publication is not configured'});return}
 const supplied=(req.headers.authorization||'').replace(/^Bearer /,'');
 if(!timingSafeEqual(digest(secret),digest(supplied))){send(res,401,{error:'Administrator authorization required'});return}
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')){send(res,415,{error:'JSON required'});return}
 try{const result=await publish(await readBody(req));send(res,201,result)}catch(e){const status=[400,413,415].includes(e.status)?e.status:502;send(res,status,{error:status===502?'GitHub publication failed; local copy is retained':e.message})}
}
