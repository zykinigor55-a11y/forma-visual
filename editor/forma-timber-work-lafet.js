/* Work source reference: CedarHouse_RoofFixed.fbx. No synthetic V14 remilling.
   The imported reference retains original crown meshes, both ends, aperture cuts and cup geometry.
   Dimensions are measured on the supplied example, not a construction certification. */
(()=>{'use strict';
const spec=Object.freeze({source:'CedarHouse_RoofFixed.fbx',width:.28,coursePitch:.4,fullHeight:.43,overlap:.03,samples:[
{id:'wall-388288638',role:'corner-to-opening',sourceName:'Cedar timber 142',axis:2,cornerAt:'high',keepLow:.38,keepHigh:.75},
{id:'wall-55069763',role:'opening-to-corner',sourceName:'Cedar timber 143',axis:2,cornerAt:'low',keepLow:.75,keepHigh:.38},
{id:'wall-812462862',role:'corner-to-opening',sourceName:'Cedar timber 140',axis:2,cornerAt:'high',keepLow:.38,keepHigh:.75},
{id:'wall-227269161',role:'opening-to-corner',sourceName:'Cedar timber 141',axis:2,cornerAt:'low',keepLow:.75,keepHigh:.38}
]});
let templates=null;
function capture(project){if(project?.meta?.source!==spec.source||!project.meta.geometryPreserved||!project.meta.bakedUV)throw Error('Нужен исходный проект Work с сохранённой геометрией');let t=spec.samples.map(x=>{let parts=project.parts.filter(p=>p.id===x.id);if(!parts.length)throw Error('Нет исходного венца '+x.sourceName);return {...x,parts}});templates=t;return t}
function db(){return new Promise((ok,fail)=>{let r=indexedDB.open('FORMA-Work-Lafet',1);r.onupgradeneeded=()=>r.result.createObjectStore('references');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)})}
async function save(project){let t=capture(project),d=await db();await new Promise((ok,fail)=>{let tx=d.transaction('references','readwrite');tx.objectStore('references').put({spec,templates:t},'CedarHouse-Work');tx.oncomplete=ok;tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error)});d.close();return t.length}
async function load(){if(templates)return templates;let d=await db(),r=await new Promise((ok,fail)=>{let q=d.transaction('references').objectStore('references').get('CedarHouse-Work');q.onsuccess=()=>ok(q.result);q.onerror=()=>fail(q.error)});d.close();templates=r?.templates||null;return templates}
function instantiate(template,length,id='work-lafet'){if(!template||!Number.isFinite(length))throw Error('Не задан эталон и длина');let axis=template.axis,lo=Infinity,hi=-Infinity;for(let p of template.parts)for(let v of p.vs){lo=Math.min(lo,v[axis]);hi=Math.max(hi,v[axis])}let old=hi-lo,a=template.keepLow,b=old-template.keepHigh;if(b<=a||length<=template.keepLow+template.keepHigh+.05)throw Error('Длина слишком мала: замок и стёс нельзя растягивать');let delta=length-old,scale=(b-a+delta)/(b-a);const map=x=>x<=a?x:x>=b?x+delta:a+(x-a)*scale;return template.parts.map(p=>({...p,id,vs:p.vs.map(v=>{let q=v.slice();q[axis]=lo+map(v[axis]-lo);return q}),uv:p.uv?.map((uv,i)=>p.textureKind===5?uv.slice():[uv[0]+(map(p.vs[i][axis]-lo)-(p.vs[i][axis]-lo))/2.4,uv[1]]),fs:p.fs.map(f=>f.slice())}))}
window.FormaWorkLafet={spec,capture,save,load,instantiate};
})();