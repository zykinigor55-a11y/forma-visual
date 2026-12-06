// TEAK 01 V9: original GLBs and manifest are supplied by the approved package.
export function chooseLOD(distance,current,thresholds=[5,12,25],h=.15){
 if(current==null)return thresholds.filter(t=>distance>=t).length;
 let level=current;
 while(level<3&&distance>thresholds[level]*(1+h))level++;
 while(level>0&&distance<thresholds[level-1]*(1-h))level--;
 return level;
}
export async function createOutdoorLibrary({THREE,loader,manifestURL,invalidate=()=>{},onError=console.warn,maxConcurrent=2}){
 const url=new URL(manifestURL,document.baseURI);const response=await fetch(url);
 if(!response.ok)throw Error('Outdoor manifest HTTP '+response.status);
 const manifest=await response.json(),assets=new Map(manifest.assets.map(a=>[a.id,a]));
 const cache=new Map(),instances=new Set(),queue=[];let active=0,capture=false,disposed=false;
 function pump(){while(!disposed&&active<maxConcurrent&&queue.length){const task=queue.shift();active++;Promise.resolve().then(task.run).then(task.resolve,task.reject).finally(()=>{active--;pump()});}}
 function source(asset,level){const key=asset.id+':'+level;if(cache.has(key))return cache.get(key);
  const p=new Promise((resolve,reject)=>{queue.push({resolve,reject,run:async()=>{const gltf=await loader.loadAsync(new URL(asset.levels[level].path,url).href);if(!gltf.scene)throw Error('No GLB scene: '+key);gltf.scene.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;n.userData.bundledSharedGeometry=true;n.userData.formaOutdoorSharedResources=true;}});return gltf.scene;}});pump()});
  cache.set(key,p);p.catch(()=>{if(cache.get(key)===p)cache.delete(key)});return p;
 }
 function select(inst,level){if(inst.dead||disposed)return Promise.resolve(false);if(inst.level===level){inst.requested=level;inst.serial++;inst.pending=null;return Promise.resolve(true)}
  if(inst.requested===level&&inst.pending)return inst.pending;
  inst.requested=level;const serial=++inst.serial;
  inst.pending=source(inst.asset,level).then(src=>{if(inst.dead||disposed||serial!==inst.serial)return false;
   const obj=src.clone(true),a=inst.asset.anchor_yup_m;obj.position.x-=a[0];obj.position.y-=a[1];obj.position.z-=a[2];
   if(inst.content)inst.root.remove(inst.content);inst.root.add(obj);inst.content=obj;inst.level=level;invalidate();return true;
  }).catch(err=>{if(serial===inst.serial){inst.retryAt=performance.now()+4000;onError(err);}return false;}).finally(()=>{if(serial===inst.serial)inst.pending=null;});return inst.pending;
 }
 function create(id,{width,initialDistance=15}={}){if(disposed)throw Error('Library disposed');const asset=assets.get(id);if(!asset)throw Error('Unknown outdoor asset '+id);const root=new THREE.Group();root.name='FORMA TEAK '+id;
  const breadth=Math.max(asset.dimensions_m[0],asset.dimensions_m[1]);root.scale.setScalar(width==null?1:width/breadth);
  const inst={root,asset,level:null,requested:null,serial:0,pending:null,content:null,retryAt:0,dead:false};instances.add(inst);root.userData.formaOutdoorID=id;
  const ready=select(inst,capture?0:chooseLOD(initialDistance,null,manifest.thresholds_m,manifest.hysteresis));
  return {root,ready,get level(){return inst.level},remove(){inst.dead=true;inst.serial++;instances.delete(inst);root.removeFromParent();root.clear();}};
 }
 const v=new THREE.Vector3(),cam=new THREE.Vector3();
 function update(camera){if(disposed)return;camera.getWorldPosition(cam);for(const inst of instances){if(capture){if(inst.level!==0)select(inst,0);continue}if(performance.now()<inst.retryAt)continue;inst.root.getWorldPosition(v);const next=chooseLOD(v.distanceTo(cam),inst.requested??inst.level,manifest.thresholds_m,manifest.hysteresis);if(next!==inst.level||next!==inst.requested)select(inst,next);}}
 async function withFullQuality(callback){if(capture)throw Error('Capture already active');capture=true;try{const results=await Promise.all([...instances].map(inst=>select(inst,0)));if(results.some(x=>!x)||[...instances].some(i=>i.level!==0))throw Error('Not all LOD0 assets loaded; capture aborted');return await callback();}finally{capture=false;invalidate();}}
 async function dispose(){disposed=true;for(const t of queue.splice(0))t.reject(Error('Library disposed'));for(const i of instances){i.dead=true;i.root.clear();i.root.removeFromParent()}instances.clear();const sources=await Promise.allSettled(cache.values());const seen=new Set();for(const r of sources){if(r.status!=='fulfilled')continue;r.value.traverse(n=>{if(!n.isMesh)return;const mats=Array.isArray(n.material)?n.material:[n.material];for(const res of [n.geometry,...mats,...mats.flatMap(m=>m?Object.values(m).filter(v=>v?.isTexture):[])])if(res&&!seen.has(res)){seen.add(res);res.dispose?.();}})}cache.clear();}
 return {manifest,create,update,withFullQuality,dispose};
}
