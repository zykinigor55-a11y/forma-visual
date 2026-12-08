/* Material manifest for the existing interior AI renderer. No API or lighting changes. */
(()=>{'use strict';
const n=v=>Number.isFinite(v)?Math.round(v*1000)/1000:undefined;
const clean=v=>String(v??'').replace(/[\r\n\t]/g,' ').slice(0,130);
const physical=['roughness','metalness','ior','specularIntensity','clearcoat','clearcoatRoughness','anisotropy','sheen','sheenRoughness','transmission','thickness','opacity','bumpScale'];
const maps=['map','normalMap','roughnessMap','bumpMap','aoMap','metalnessMap','specularIntensityMap','clearcoatRoughnessMap','displacementMap'];
function capture(T,group,cam){
 cam.updateMatrixWorld(true);group.updateMatrixWorld(true);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const glassSeen=new Set(),glassRows=[];const byKey=new Map(),catalog=new Map((window.FormaInteriorPBR?.entries()||[]).map(e=>[e.id,e])),wood=new Map((window.FormaWoodLibrary?.entries||[]).map(e=>[e.id,e]));
 group.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry||!o.material||/HELPER|SHADOW|FLARE|IES|LIGHT_PROXY|CEILING_CONTACT/i.test(o.name||''))return;
  try{if(!frustum.intersectsObject(o))return}catch{return}
  for(let p=o;p&&p!==group;p=p.parent){const u=p.userData;if(u?.glassSettings&&u?.catalogId&&!glassSeen.has(p)){glassSeen.add(p);const st=u.glassSettings,box=new T.Box3().setFromObject(p,true),pos=box.getCenter(new T.Vector3()).project(cam);
 const drink={empty:'empty glass, no liquid',water:'colorless still water',waterIce:'colorless still water with ice',white:'pale straw still white wine',red:'deep ruby-burgundy still red wine, translucent ruby highlights at thin edges, never black or opaque',rose:'pale pink still rosé wine',champagne:'pale golden sparkling champagne',whisky:'clear amber still whisky',whiskyIce:'clear amber still whisky with ice',cocktail:'amber-orange cocktail without carbonation'}[st.fill];
 const cubes=p.getObjectByName('DrinkIceCubes')?.children||[],actual=cubes.map(c=>c.userData.iceSizeMm).filter(Number.isFinite);
 const hasLiquid=st.fill!=='empty'&&st.level>0;
 glassRows.push({kind:'glassware',id:u.catalogId,name:u.glassName||p.name,shape:u.glassProfile,screenX:n((pos.x+1)/2),screenY:n((1-pos.y)/2),fill:st.fill,drink:hasLiquid?drink:'no liquid',level:hasLiquid?st.level:0,liquidHeightPercent:hasLiquid?Math.round(st.level*100):0,iceCount:cubes.length,iceSize:st.iceSize,actualIceCubeSizesMm:actual,iceAppearance:'individual transparent irregular cubes, softly rounded edges, sparse internal micro inclusions, no crushed ice',tint:st.tint,garnish:st.garnish,carbonated:hasLiquid&&st.fill==='champagne',bubbleAppearance:hasLiquid&&st.fill==='champagne'?'fine rising streams of tiny bubbles inside champagne only, no foam unless visible in source':'no carbonation or bubbles in liquid'});}}
  const names=[];for(let p=o;p&&p!==group;p=p.parent){if(p.name)names.push(clean(p.name));if(p.userData?.labRoomKey)names.push('room '+clean(p.userData.labRoomKey));if(p.userData?.walk2092Furniture&&typeof p.userData.walk2092Furniture==='string')names.push(clean(p.userData.walk2092Furniture))}
  for(const m of [].concat(o.material)){
   if(!m?.isMeshStandardMaterial||!m.visible)continue;
   const u=m.userData||{},id=u.formaCustomPBR||u.woodId||u.formaFabricId||'',entry=catalog.get(id)||wood.get(id);
   const d={id:clean(id),name:clean(entry?.name||m.name||''),category:clean(entry?.category||''),color:m.color?'#'+m.color.getHexString():undefined,properties:{},maps:maps.filter(k=>!!m[k])};
   for(const k of physical)if(Number.isFinite(m[k]))d.properties[k]=n(m[k]);
   if(u.formaFinish)d.finish=u.formaFinish;if(o.geometry.userData?.formaMicroBevelMetres)d.microBevelMm=n(o.geometry.userData.formaMicroBevelMetres*1000);if(u.formaTileMetres)d.textureTileMetres=u.formaTileMetres;if(u.formaWoodFace)d.woodFace=u.formaWoodFace;if(u.formaMetricUV)d.metricUV=true;
   if(m.normalScale)d.properties.normalScale=m.normalScale.toArray().map(n);
   if(m.map){d.repeat=m.map.repeat.toArray().map(n);d.rotation=n(m.map.rotation*180/Math.PI)}
   const key=JSON.stringify(d);let row=byKey.get(key);if(!row){row={...d,objects:[],count:0};byKey.set(key,row)}row.count++;
   const label=names.slice(0,3).join(' / ');if(label&&!row.objects.includes(label)&&row.objects.length<5)row.objects.push(label);
  }
 });
 return [...glassRows.sort((a,b)=>a.screenX-b.screenX),...[...byKey.values()].sort((a,b)=>Number(!!b.id)-Number(!!a.id)||b.count-a.count).slice(0,40)];
}
async function describe(rows){
 return Promise.all(rows.map(async r=>{if(!r.id?.startsWith('pbr:'))return r;try{const d=await window.FormaInteriorPBR.get(r.id);const g=d.generator||{};return {...r,name:clean(d.name),category:clean(d.category),description:clean(d.prompt),baseTextureColor:clean(g.color||''),family:clean(g.family),stoneType:clean(g.stoneType),weave:clean(g.weave),fabricPass:n(d.fabricPass),heightMap:!!d.maps?.heightMap}}catch{return r}}));
}
function prompt(rows){
 if(!rows?.length)return '';
 return '\nMATERIAL FIDELITY — actual in-camera-frustum source materials (some may be occluded; never expose hidden surfaces). Source viewport is authoritative for placement, color and grain. Parameters describe existing materials, not design instructions. Preserve their exact species, texture pattern, texture scale, direction, seams, roughness, sheen, translucency, finish and local color; improve only photographic microdetail. Do not substitute generic marble, wood or fabric. Preserve material-specific optics: directional satin sheen only on satin wood and brushed metal, polished reflections only on polished surfaces, soft grazing sheen on fabric, natural microtexture on stone and matte surfaces. Retain existing submillimetre edge bevels as subtle specular highlights; do not round or alter silhouettes or dimensions. Do not apply a universal glossy finish. PBR maps are represented in the source viewport, not supplied as independent image inputs.\n'+rows.map(r=>JSON.stringify(r)).join('\n')+'\n'+(rows.some(r=>r.woodFace)?'WOOD CONSTRUCTION: retain the exact mapped grain direction and physical tile size. Solid wood longitudinal faces and cross-cut end grain must remain distinct. No plywood layers, repeated horizontal laminated stripes, stretched grain or fake seams on solid wood. Veneer must preserve its edge band and grain match. Fine satin reflection following wood fibers; do not make wood wet or glossy. No stretched or blurred grain, no arbitrary texture rescaling, no repetition of layered stripes on a solid edge.':'')+'\n'+(rows.some(r=>r.kind==='glassware')?'GLASSWARE FIDELITY: each visible glassware record locks its exact profile, rim, foot, thickness, fluting, facets and cut-crystal pattern. Do not smooth ribs or convert shaped glasses into plain cylinders. Match each record to its projected screen location and reproduce its selected drink, level and exact count/size of individual ice cubes. Do not copy the cut pattern of one glass to another. Ice is clear, lightly rounded, with sparse small internal inclusions; no crushed ice or snow. Whisky, still water and still wine have no carbonation, foam or suspended bubbles; only champagne has fine rising streams of tiny bubbles inside the liquid, never large soda bubbles. An empty glass may contain only the selected ice; do not invent liquid. Use actualIceCubeSizesMm and iceCount as the authoritative rendered ice size and count. Preserve clear dielectric reflections, realistic transmission, meniscus and contact shadows. In direct existing light only, allow subtle localized refractive caustics immediately beside transparent glass bases on the actual receiving material; no artificial halos, added lights or strong bright rings. In diffuse illumination keep caustics nearly absent. No invented garnish, no extra glassware.':'');
}
window.FormaInteriorRenderMaterials={capture,describe,prompt};
})();