import {createNativeBatches} from './forma-native-vegetation-r125.js?v=125';
// FORMA R12.5 viewport adapter. No project, prompt, capture or provider mutation.
import {applyLabLight} from './botanical-lab/botanical-light-r104.js?v=104';
import {LIBRARY,sharedOriginal} from './botanical-lab/original-library-r4.js?v=4';
import {crownCaps,capMaterial} from './botanical-lab/aerial-lod-r108.js?v=108';
import {balanceGreen,foliagePart} from './botanical-lab/botanical-palette-r106.js?v=106';
import {nextAerial} from './botanical-lab/view-mode-r124.js?v=124';
export function previewTier({distance,height,previous,aerial}){
 const near=Math.max(12,height*1.2)*(previous==='near'?1.12:.88);
 const middle=Math.max(40,height*3.6)*(previous==='middle'?1.12:.88);
 return !aerial&&distance<near?'near':distance<middle?'middle':'far';
}
export function createLabViewportR124(T){
 const native=createNativeBatches(T);
 let aerial=false,rootRef=null,profileKey='',profile=null,lastStatus='',failed=new Set(),lastShadowAt=-Infinity,shadowKey='',shadowSource=null;
 const prototypes=new Map(),batches=new Map(),lastTier=new WeakMap(),overlay=new T.Group();overlay.name='forma-lab-r124-viewport-only';overlay.userData.editorOnly=true;
 const proxyMaterial=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),proxyBall=new T.SphereGeometry(1,10,7),proxyStem=new T.CylinderGeometry(.65,1,1,6);let proxyCrown=null,proxyTrunk=null;
 const ambient=new T.AmbientLight(),bounce=new T.HemisphereLight();ambient.name=bounce.name='forma-lab-r124-temporary-fill';
 const shadows={ground:null,aerial:null},matrix=new T.Matrix4(),worldPos=new T.Vector3(),worldRot=new T.Quaternion(),scale=new T.Vector3(),sunDir=new T.Vector3(),center=new T.Vector3();
 const fakeSun=new T.DirectionalLight(),fakeHemi=new T.HemisphereLight(),fakeAmbient=new T.AmbientLight(),fakeBounce=new T.HemisphereLight();
 const fakeSky={material:{uniforms:{horizon:{value:new T.Color()},zenith:{value:new T.Color()}}}},fakeScene={fog:{color:new T.Color()}},fakeRenderer={toneMappingExposure:1};
 function clearBatches(){overlay.removeFromParent();for(const mesh of [proxyCrown,proxyTrunk])if(mesh){overlay.remove(mesh);mesh.dispose();}proxyCrown=proxyTrunk=null;for(const arr of batches.values())for(const m of arr){overlay.remove(m);m.dispose();}batches.clear();}
 function reset(){native.reset();clearBatches();for(const p of prototypes.values())for(const part of [...p.parts,...p.caps]){part.geometry.dispose();for(const m of [].concat(part.material))m?.dispose();}prototypes.clear();failed.clear();for(const k of ['ground','aerial']){shadows[k]?.map?.dispose();shadows[k]?.mapPass?.dispose();shadows[k]=null;}shadowSource=null;shadowKey='';lastShadowAt=-Infinity;aerial=false;rootRef=null;}
 function makePrototype(id,age,detail){const a=LIBRARY[id].ages[age],parts=sharedOriginal(T,{id,age,height:a.h,diameter:a.w,seed:42+101*age+(id==='oak'?74:56),detail,season:'summer'}),caps=[];
  for(const p of parts){const m=p.material;if(foliagePart(m)){balanceGreen(T,m);m.emissiveIntensity=Math.max(m.emissiveIntensity||0,.065);}if(m?.map){m.map.anisotropy=Math.min(4,m.map.anisotropy||4);m.map.needsUpdate=true;}if(!m?.map?.name?.startsWith('FORMA original leaf cluster'))continue;const g=crownCaps(T,p.geometry);if(g){const mat=capMaterial(T,m);balanceGreen(T,mat);caps.push({geometry:g,material:mat});}}
  return {a,parts,caps};
 }
 function getProfile(solar,atmo){const key=JSON.stringify([solar.azimuth,solar.elevation,solar.strength,solar.softness,atmo.globalFill,atmo.clouds,atmo.cloudDensity,atmo.haze]);if(key===profileKey&&profile)return profile;
  const p={time:'day',weather:'sunny',solar:{...solar},ambient:{globalFill:Math.max(0,Math.min(100,Number(atmo.globalFill)||32)),cloudDensity:Math.max(0,Math.min(100,Number(atmo.clouds)||0)),haze:Number(atmo.haze)||0}};
  applyLabLight(T,{p,scene:fakeScene,renderer:fakeRenderer,sun:fakeSun,hemi:fakeHemi,sky:fakeSky,fillLight:fakeAmbient,bounceLight:fakeBounce,contrast:.70,dayPro:true});
  profileKey=key;profile={sun:fakeSun.intensity,solarColor:fakeSun.color.clone(),hemi:fakeHemi.intensity,skyColor:fakeHemi.color.clone(),ground:fakeHemi.groundColor.clone(),ambient:fakeAmbient.intensity,ambientColor:fakeAmbient.color.clone(),bounce:fakeBounce.intensity,bounceColor:fakeBounce.color.clone(),bounceGround:fakeBounce.groundColor.clone(),exposure:fakeRenderer.toneMappingExposure};return profile;
 }
 function prepareTrees(groups,camera,target,selected,invalidate){const grouped=new Map();let generated=false,pending=false,changed=false;const hidden=[],far=[];
  for(const g of groups){const o=g.userData?.formaLabR124;if(!o||!g.visible||g.userData.key===selected||!g.parent)continue;g.updateWorldMatrix(true,false);g.getWorldPosition(worldPos);const d=worldPos.distanceTo(camera.position);const tier=previewTier({distance:d,height:o.height,previous:lastTier.get(g),aerial});if(lastTier.get(g)!==tier)changed=true;lastTier.set(g,tier);if(tier==='near')continue;const k=o.id+':'+o.age+':'+tier;
   if(!prototypes.has(k)&&!failed.has(k)){if(generated){pending=true;continue;}generated=true;try{prototypes.set(k,makePrototype(o.id,o.age,tier));changed=true;}catch(e){failed.add(k);console.warn('FORMA R12.4 tree fallback',k,e);}}
   if(!prototypes.has(k))continue;if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(g);
  }
  for(const [k,arr] of batches){if(!grouped.has(k))for(const m of arr){m.count=0;m.visible=false;}}
  for(const [k,list] of grouped){const p=prototypes.get(k),parts=[...p.parts,...p.caps],existing=batches.get(k);let arr=existing;
   if(!arr||arr[0].instanceMatrix.count<list.length){if(arr)for(const m of arr){overlay.remove(m);m.dispose();}arr=parts.map((part,i)=>{const m=new T.InstancedMesh(part.geometry,part.material,Math.max(4,list.length));m.userData.editorOnly=true;m.userData.aerialCap=i>=p.parts.length;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=!m.userData.aerialCap&&!k.endsWith(':far');m.receiveShadow=!m.userData.aerialCap;overlay.add(m);return m;});batches.set(k,arr);changed=true;}
   for(const m of arr){m.visible=!m.userData.aerialCap||aerial;m.count=m.visible?list.length:0;if(!m.visible)continue;for(let i=0;i<list.length;i++){const g=list[i],o=g.userData.formaLabR124;g.getWorldPosition(worldPos);g.getWorldQuaternion(worldRot);g.getWorldScale(scale);scale.multiply(new T.Vector3(o.diameter/p.a.w,o.height/p.a.h,o.diameter/p.a.w));matrix.compose(worldPos,worldRot,scale);m.setMatrixAt(i,matrix);}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}
   for(const g of list){hidden.push(g);if(k.endsWith(':far'))far.push(g);}
   }
  // Match laboratory's lightweight far-crown shadow proxies, separate from color/depth.
  const origin=aerial?target:camera.position,cas=far.filter(g=>{g.getWorldPosition(worldPos);return Math.hypot(worldPos.x-origin.x,worldPos.z-origin.z)<=(aerial?166.5:105);});
  if(!proxyCrown||proxyCrown.instanceMatrix.count<cas.length){for(const mesh of [proxyCrown,proxyTrunk])if(mesh){overlay.remove(mesh);mesh.dispose();}const make=geo=>{const mesh=new T.InstancedMesh(geo,proxyMaterial,Math.max(4,cas.length));mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.castShadow=true;mesh.receiveShadow=false;mesh.frustumCulled=false;overlay.add(mesh);return mesh;};proxyCrown=make(proxyBall);proxyTrunk=make(proxyStem);changed=true;}
  const up=new T.Vector3(0,1,0);for(let i=0;i<cas.length;i++){const g=cas[i],o=g.userData.formaLabR124;g.getWorldPosition(worldPos);g.getWorldQuaternion(worldRot);const h=o.height,w=o.diameter,base=worldPos.clone();worldPos.addScaledVector(up,h*.70);scale.set(w*.37,h*.27,w*.37);matrix.compose(worldPos,worldRot,scale);proxyCrown.setMatrixAt(i,matrix);worldPos.copy(base).addScaledVector(up,h*.29);scale.set(w*.035,h*.58,w*.035);matrix.compose(worldPos,worldRot,scale);proxyTrunk.setMatrixAt(i,matrix);}
  for(const mesh of [proxyCrown,proxyTrunk]){mesh.count=cas.length;mesh.visible=cas.length>0;mesh.instanceMatrix.needsUpdate=true;}
  if(pending)invalidate();return {hidden,changed,pending};
 }
 function renderTrees(ctx,draw){const {scene,renderer,camera,target,root,groups,solar,atmo,selected,groundHeight,revision,invalidate,onStatus}=ctx;const sun=scene.getObjectByName('sun'),hemi=scene.getObjectByName('forma-sky-fill'),oldBounce=scene.getObjectByName('forma-bounced-fill');
  if(!sun||!hemi||!sun.shadow||!target||!camera.isPerspectiveCamera)return draw();
  if(rootRef!==root){reset();rootRef=root;}
  const was=aerial;aerial=nextAerial(aerial,camera.position.y-groundHeight,target.y-groundHeight);
  const trees=ctx.season==='summer'?prepareTrees(groups,camera,target,selected,invalidate):{hidden:[],changed:false,pending:false};
  // Geometry acceleration is independent of the authored lighting and weather.
  if(!ctx.forestLight){if(trees.changed)renderer.shadowMap.needsUpdate=true;scene.add(overlay);for(const g of trees.hidden)g.visible=false;try{return draw();}finally{for(const g of trees.hidden)g.visible=true;overlay.removeFromParent();}}
  const p=getProfile(solar,atmo);
  const original=sun.shadow,shadowMode=aerial?'aerial':'ground';if(shadowSource!==original){for(const k of ['ground','aerial']){shadows[k]?.map?.dispose();shadows[k]?.mapPass?.dispose();shadows[k]=null;}shadowSource=original;}
  let sh=shadows[shadowMode];if(!sh){sh=original.clone();shadows[shadowMode]=sh;shadowKey='';}
  const saved={sunIntensity:sun.intensity,sunColor:sun.color.clone(),pos:sun.position.clone(),target:sun.target.position.clone(),hemiIntensity:hemi.intensity,hemiColor:hemi.color.clone(),ground:hemi.groundColor.clone(),bounce:oldBounce?.intensity,exposure:renderer.toneMappingExposure,dirty:renderer.shadowMap.needsUpdate};
  const mapSize=original.mapSize;if(sh.mapSize.x!==mapSize.x||sh.mapSize.y!==mapSize.y){sh.map?.dispose();sh.map=null;sh.mapSize.copy(mapSize);shadowKey='';}
  // Ground uses the editor's existing fitted architectural coverage; aerial expands to 180m minimum.
  const c=sh.camera,oc=original.camera;for(const k of ['left','right','top','bottom','near','far'])c[k]=oc[k];
  if(aerial){const half=Math.max(90,Math.abs(oc.left),Math.abs(oc.right),Math.abs(oc.top),Math.abs(oc.bottom));Object.assign(c,{left:-half,right:half,top:half,bottom:-half,far:Math.max(oc.far,260+half)});}
  c.updateProjectionMatrix();sh.bias=original.bias;sh.normalBias=original.normalBias;sh.radius=original.radius;sh.intensity=1;
  const key=[revision,shadowMode,profileKey,mapSize.x,mapSize.y,Math.round(camera.position.x*2),Math.round(camera.position.y*2),Math.round(camera.position.z*2),selected,trees.hidden.length].join('|');const now=performance.now();
  const dirty=key!==shadowKey||trees.changed||was!==aerial||now-lastShadowAt>750||!sh.map;
  try{
   sun.shadow=sh;sun.intensity=p.sun;sun.color.copy(p.solarColor);hemi.intensity=p.hemi;hemi.color.copy(p.skyColor);hemi.groundColor.copy(p.ground);
   if(oldBounce)oldBounce.intensity=0;ambient.intensity=p.ambient;ambient.color.copy(p.ambientColor);bounce.intensity=p.bounce;bounce.color.copy(p.bounceColor);bounce.groundColor.copy(p.bounceGround);bounce.position.set(0,-1,0);
   if(aerial){sunDir.copy(saved.pos).sub(saved.target).normalize();center.set(target.x,0,target.z);sun.target.position.copy(center);sun.position.copy(center).addScaledVector(sunDir,115);}
   sun.target.updateMatrixWorld(true);sun.updateMatrixWorld(true);renderer.toneMappingExposure=p.exposure;scene.add(ambient,bounce,overlay);for(const g of trees.hidden)g.visible=false;
   renderer.shadowMap.needsUpdate=dirty;sh.needsUpdate=dirty;if(dirty){shadowKey=key;lastShadowAt=now;}
   const status=(aerial?'Сверху · R12.5':'С земли · R12.5')+' · LOD дубов/берёз: '+trees.hidden.length+(trees.pending?' · подготовка':'');if(status!==lastStatus){lastStatus=status;onStatus(status);}
   return draw();
  }finally{
   for(const g of trees.hidden)g.visible=true;overlay.removeFromParent();ambient.removeFromParent();bounce.removeFromParent();
   sun.shadow=original;sun.intensity=saved.sunIntensity;sun.color.copy(saved.sunColor);sun.position.copy(saved.pos);sun.target.position.copy(saved.target);sun.target.updateMatrixWorld(true);sun.updateMatrixWorld(true);
   hemi.intensity=saved.hemiIntensity;hemi.color.copy(saved.hemiColor);hemi.groundColor.copy(saved.ground);if(oldBounce)oldBounce.intensity=saved.bounce;renderer.toneMappingExposure=saved.exposure;renderer.shadowMap.needsUpdate=saved.dirty;
  }
 }
 function render(ctx,draw){if(rootRef!==ctx.root){reset();rootRef=ctx.root;}return native.render(ctx,()=>renderTrees(ctx,draw));}
 return {render,reset};
}
