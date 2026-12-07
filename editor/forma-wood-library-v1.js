/* FORMA shared wood surface library. Source: the six existing Oak 06 floor planks. */
(()=>{'use strict';
const entries=Object.freeze(Array.from({length:6},(_,i)=>Object.freeze({id:'forma_oak06_'+(i+1),name:'Дуб FORMA · '+String(i+1).padStart(2,'0'),index:i,thumbnail:'./wood-collection/oak06/oak_0'+(i+1)+'_albedo.webp'})));
const cache=new WeakMap();
const maps=['map','normalMap','roughnessMap','clearcoatRoughnessMap','specularIntensityMap'];
function isWood(id){return entries.some(e=>e.id===id)}
function source(T){if(!cache.has(T)){const p=window.FormaOak06.materials(T,{oakTint:'natural',finish:'oil'}).catch(e=>{cache.delete(T);throw e});cache.set(T,p)}return cache.get(T)}
function transfer(T,target,base,{horizontal=false,satin=true,fit=false}={}){
 for(const k of maps){if(!base[k])continue;if(!(k in target))continue;const tx=base[k].clone();if(horizontal){tx.center.set(.5,.5);tx.rotation=Math.PI/2}if(fit){tx.repeat.set(horizontal?1:1,horizontal?1:4)}tx.needsUpdate=true;target[k]=tx}
 target.color.copy(base.color);target.normalScale.copy(base.normalScale);target.roughness=satin?base.roughness:.93;target.metalness=0;if('clearcoat' in target){target.clearcoat=satin?base.clearcoat:.025;target.clearcoatRoughness=satin?base.clearcoatRoughness:.88;target.ior=base.ior}target.vertexColors=false;target.userData.interiorLightingSurface=true;target.userData.interiorReflection=.55;target.needsUpdate=true;return target;
}
async function material(T,id,options={}){const e=entries.find(x=>x.id===id);if(!e)throw Error('Unknown wood '+id);const base=(await source(T))[e.index];return transfer(T,new T.MeshPhysicalMaterial({dithering:true}),base,options)}
async function apply(T,target,id,options={}){const e=entries.find(x=>x.id===id);if(!e)throw Error('Unknown wood '+id);let alive=true;const disposed=()=>{alive=false};target.addEventListener('dispose',disposed);try{const base=(await source(T))[e.index];if(alive)return transfer(T,target,base,options)}finally{target.removeEventListener('dispose',disposed)}}
function grainUV(geometry){const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal'),uv=geometry.getAttribute('uv');if(!p||!n||!uv)return;geometry.computeBoundingBox();const b=geometry.boundingBox,dim=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z],mins=[b.min.x,b.min.y,b.min.z];for(let i=0;i<p.count;i++){let xyz=[p.getX(i),p.getY(i),p.getZ(i)],normal=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=normal.indexOf(Math.max(...normal)),axes=[0,1,2].filter(a=>a!==axis).sort((a,b)=>dim[b]-dim[a]);uv.setXY(i,(xyz[axes[0]]-mins[axes[0]])/1.6,(xyz[axes[1]]-mins[axes[1]])/.2)}uv.needsUpdate=true}
window.FormaWoodLibrary=Object.freeze({entries,isWood,source,material,apply,grainUV});
})();