// Named browser projects and portable, binary FORMA project files.
const MAGIC='FORMA01\n', LIMIT=250*1024*1024;
const openDB=()=>new Promise((resolve,reject)=>{const req=indexedDB.open('FORMA_NAMED_PROJECTS_V1',1);req.onupgradeneeded=()=>req.result.createObjectStore('projects',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
async function transact(mode,fn){const db=await openDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('projects',mode),r=fn(tx.objectStore('projects'));let value;r.onsuccess=()=>{value=r.result;};tx.oncomplete=()=>resolve(value);tx.onabort=tx.onerror=()=>reject(tx.error||r.error||Error('Хранилище недоступно'));});}finally{db.close();}}
export const putProject=p=>transact('readwrite',s=>s.put(p));
export const getProject=id=>transact('readonly',s=>s.get(id));
export async function listProjects(){const items=await transact('readonly',s=>s.getAllKeys());const db=await openDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('projects','readonly'),req=tx.objectStore('projects').openCursor(),out=[];req.onsuccess=()=>{const c=req.result;if(!c)return;const {id,name,updated}=c.value;out.push({id,name,updated});c.continue();};tx.oncomplete=()=>resolve(out.sort((a,b)=>b.updated-a.updated));tx.onerror=()=>reject(tx.error);});}finally{db.close();}}
export function packProject(p){
 const assets=p.assets.map(({bytes,...a})=>({...a,length:bytes.byteLength})),header=new TextEncoder().encode(JSON.stringify({schema:'FORMA-project-v1',id:p.id,name:p.name,updated:p.updated,settings:p.settings,pose:p.pose,assets}));
 if(header.length>20*1024*1024)throw Error('Слишком большой заголовок проекта');
 const head=new Uint8Array(12);head.set(new TextEncoder().encode(MAGIC));new DataView(head.buffer).setUint32(8,header.length,true);
 const file=new Blob([head,header,...p.assets.map(a=>a.bytes)],{type:'application/octet-stream'});if(file.size>LIMIT)throw Error('Проект больше 250 МБ');return file;
}
export async function unpackProject(file){
 if(file.size<12||file.size>LIMIT)throw Error('Размер проекта недопустим');
 const h=await file.slice(0,12).arrayBuffer();if(new TextDecoder().decode(h.slice(0,8))!==MAGIC)throw Error('Выберите файл .forma');
 const n=new DataView(h).getUint32(8,true);if(n<=0||n>20*1024*1024||12+n>file.size)throw Error('Повреждён заголовок');
 const p=JSON.parse(await file.slice(12,12+n).text());if(p.schema!=='FORMA-project-v1'||!p.settings||typeof p.settings!=='object'||Array.isArray(p.settings)||!Array.isArray(p.assets)||p.assets.length>150)throw Error('Неизвестный формат проекта');
 let off=12+n;const seen=new Set();
 for(const a of p.assets){if(typeof a.key!=='string'||! /^(import-[a-zA-Z0-9_-]+|plant:[a-zA-Z0-9_-]+)$/.test(a.key)||seen.has(a.key)||a.format!=='glb'||!Number.isSafeInteger(a.length)||a.length<20||off+a.length>file.size)throw Error('Повреждён список моделей');seen.add(a.key);a.bytes=await file.slice(off,off+a.length).arrayBuffer();if(new DataView(a.bytes).getUint32(0,true)!==0x46546c67)throw Error('Некорректная модель GLB');off+=a.length;}
 if(off!==file.size)throw Error('Файл содержит лишние данные');p.name=String(p.name||file.name).slice(0,120);return p;
}
