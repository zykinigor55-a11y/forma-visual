/* Material manifest for the existing interior AI renderer. No API or lighting changes. */
(()=>{'use strict';
const n=v=>Number.isFinite(v)?Math.round(v*1000)/1000:undefined;
const clean=v=>String(v??'').replace(/[\r\n\t]/g,' ').slice(0,130);
const physical=['roughness','metalness','ior','specularIntensity','clearcoat','clearcoatRoughness','anisotropy','sheen','sheenRoughness','transmission','thickness','opacity','bumpScale'];
const maps=['map','normalMap','roughnessMap','bumpMap','aoMap','metalnessMap','specularIntensityMap','clearcoatRoughnessMap','displacementMap'];
function capture(T,group,cam){
 cam.updateMatrixWorld(true);group.updateMatrixWorld(true);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const byKey=new Map(),catalog=new Map((window.FormaInteriorPBR?.entries()||[]).map(e=>[e.id,e])),wood=new Map((window.FormaWoodLibrary?.entries||[]).map(e=>[e.id,e]));
 group.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry||!o.material||/HELPER|SHADOW|FLARE|IES|LIGHT_PROXY|CEILING_CONTACT/i.test(o.name||''))return;
  try{if(!frustum.intersectsObject(o))return}catch{return}
  const names=[];for(let p=o;p&&p!==group;p=p.parent){if(p.name)names.push(clean(p.name));if(p.userData?.labRoomKey)names.push('room '+clean(p.userData.labRoomKey));if(p.userData?.walk2092Furniture&&typeof p.userData.walk2092Furniture==='string')names.push(clean(p.userData.walk2092Furniture))}
  for(const m of [].concat(o.material)){
   if(!m?.isMeshStandardMaterial||!m.visible)continue;
   const u=m.userData||{},id=u.formaCustomPBR||u.woodId||u.formaFabricId||'',entry=catalog.get(id)||wood.get(id);
   const d={id:clean(id),name:clean(entry?.name||m.name||''),category:clean(entry?.category||''),color:m.color?'#'+m.color.getHexString():undefined,properties:{},maps:maps.filter(k=>!!m[k])};
   for(const k of physical)if(Number.isFinite(m[k]))d.properties[k]=n(m[k]);
   if(m.normalScale)d.properties.normalScale=m.normalScale.toArray().map(n);
   if(m.map){d.repeat=m.map.repeat.toArray().map(n);d.rotation=n(m.map.rotation*180/Math.PI)}
   const key=JSON.stringify(d);let row=byKey.get(key);if(!row){row={...d,objects:[],count:0};byKey.set(key,row)}row.count++;
   const label=names.slice(0,3).join(' / ');if(label&&!row.objects.includes(label)&&row.objects.length<5)row.objects.push(label);
  }
 });
 return [...byKey.values()].sort((a,b)=>Number(!!b.id)-Number(!!a.id)||b.count-a.count).slice(0,40);
}
async function describe(rows){
 return Promise.all(rows.map(async r=>{if(!r.id.startsWith('pbr:'))return r;try{const d=await window.FormaInteriorPBR.get(r.id);const g=d.generator||{};return {...r,name:clean(d.name),category:clean(d.category),description:clean(d.prompt),baseTextureColor:clean(g.color||''),family:clean(g.family),stoneType:clean(g.stoneType),weave:clean(g.weave),fabricPass:n(d.fabricPass),heightMap:!!d.maps?.heightMap}}catch{return r}}));
}
function prompt(rows){
 if(!rows?.length)return '';
 return '\nMATERIAL FIDELITY — actual in-camera-frustum source materials (some may be occluded; never expose hidden surfaces). Source viewport is authoritative for placement, color and grain. Parameters describe existing materials, not design instructions. Preserve their exact species, texture pattern, texture scale, direction, seams, roughness, sheen, translucency, finish and local color; improve only photographic microdetail. Do not substitute generic marble, wood or fabric. PBR maps are represented in the source viewport, not supplied as independent image inputs.\n'+rows.map(r=>JSON.stringify(r)).join('\n');
}
window.FormaInteriorRenderMaterials={capture,describe,prompt};
})();