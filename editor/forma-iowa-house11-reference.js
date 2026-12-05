// Isolated House11 reference capture. Constants from House11 R36, not a new prompt.
// Temporary surface maps are neutral height data, never diffuse color interpreted as height.
export const REFERENCE_SOLAR=Object.freeze({azimuth:328,elevation:37,strength:1.14,softness:1.65});
export const REFERENCE_AMBIENT=Object.freeze({globalFill:32,clouds:12,cloudDensity:12});
export const referenceDay=(a)=>a?.time==='day'&&a?.weather==='sunny'&&a?.season==='summer';
export function referenceLighting(THREE,scene,renderer,solar,ambient){
 const sun=scene.getObjectByName('sun'),sky=scene.getObjectByName('forma-sky-fill'),bounce=scene.getObjectByName('forma-bounced-fill');if(!sun)return;
 sun.color.set('#fff7ee');sun.intensity=3.75*solar.strength;sun.userData.formaUncloudedIntensity=sun.intensity;sun.shadow.intensity=1;
 const fill=THREE.MathUtils.clamp(ambient.globalFill/100,.15,1.2);
 if(sky){sky.color.set('#d6e2f3');sky.groundColor.set('#68675c');sky.intensity=.16+fill*.68;}
 if(bounce){bounce.color.set('#e3d9c8');bounce.intensity=fill*.18;}
 scene.environmentIntensity=.25;renderer.toneMappingExposure=.93;renderer.shadowMap.enabled=true;
 const sh=sun.shadow,n=Math.min(renderer.capabilities.maxTextureSize,window.innerWidth<=850?2048:4096);
 if(sh.mapSize.x!==n){sh.map?.dispose();sh.map=null;sh.mapSize.set(n,n);}
 const cam=sh.camera;Object.assign(cam,{left:-25,right:25,top:25,bottom:-25,near:.5,far:180});cam.updateProjectionMatrix();sh.bias=-.000045;sh.normalBias=.014;sh.radius=THREE.MathUtils.clamp(solar.softness*1.25,1,5);sh.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
}
function makeHeight(THREE,kind,renderer,source){
 const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d'),im=ctx.createImageData(256,256);
 let seed=281;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,low=Math.sin(x*.065+Math.cos(y*.08)*2)*Math.sin(y*.054),n=rand();let k=kind==='grass'?190+low*14+(n-.5)*37:kind==='brick'?190+low*9+(n-.5)*45:209+low*9+(n-.5)*35;if(kind==='grass'&&(x+Math.floor(y/5))%13===0)k-=28;im.data[i]=im.data[i+1]=im.data[i+2]=Math.max(70,Math.min(255,k));im.data[i+3]=255}
 ctx.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());if(source){t.repeat.copy(source.repeat);t.offset.copy(source.offset);t.center.copy(source.center);t.rotation=source.rotation;t.flipY=source.flipY;t.channel=source.channel||0}t.needsUpdate=true;return t
}
export function temporaryReferenceSurfaces(THREE,root,renderer,{terrain=null,winter=false}={}){
 const saved=new Map(),created=[];const seen=new Set();let count=0;
 function adjust(m,kind){if(!m?.isMeshStandardMaterial||seen.has(m)||m.normalMap||m.transmission||m.transparent||!m.map)return;if(m.bumpMap&&m.bumpMap!==m.map)return;seen.add(m);
  const next=makeHeight(THREE,kind,renderer,m.map);created.push(next);saved.set(m,{bumpMap:m.bumpMap,bumpScale:m.bumpScale,roughness:m.roughness,envMapIntensity:m.envMapIntensity});m.bumpMap=next;m.bumpScale=kind==='grass'?.008:kind==='brick'?.005:.003;m.roughness=kind==='grass'?.97:m.roughness;m.envMapIntensity=kind==='grass'?.18:m.envMapIntensity;m.needsUpdate=true;count++;
 }
 if(terrain&&!winter)for(const m of Array.isArray(terrain.material)?terrain.material:[terrain.material])adjust(m,'grass');
 root.traverseVisible(n=>{if(!n.isMesh||!n.geometry?.getAttribute('uv'))return;for(const m of Array.isArray(n.material)?n.material:[n.material]){const label=(m?.name||'')+' '+(n.name||'')+' '+(n.parent?.name||'');if(!winter&&/site[ _-]*lawn|grass|turf|газон/i.test(label))adjust(m,'grass');else if(/brick|masonry|кирпич/i.test(label))adjust(m,'brick');else if(/stucco|plaster|штукатур/i.test(label))adjust(m,'stucco')}});
 return {count,restore(){for(const [m,v] of saved){Object.assign(m,v);m.needsUpdate=true}for(const t of created)t.dispose();}}
}
export function captureRigSnapshot(scene,renderer,solar,ambient){
 const sun=scene.getObjectByName('sun'),sky=scene.getObjectByName('forma-sky-fill'),bounce=scene.getObjectByName('forma-bounced-fill'),color=c=>c?.isColor?'#'+c.getHexString():null;
 return {solarAngles:{...solar},sunPosition:sun?{x:sun.position.x,y:sun.position.y,z:sun.position.z}:null,lightingRig:{sun:{azimuthDeg:solar.azimuth,elevationDeg:solar.elevation,strength:solar.strength,softness:solar.softness,intensity:sun?.intensity,color:color(sun?.color),position:sun?{x:sun.position.x,y:sun.position.y,z:sun.position.z}:null,shadowEnabled:!!sun?.castShadow,shadowRadius:sun?.shadow?.radius,shadowMapWidth:sun?.shadow?.mapSize?.x,shadowMapHeight:sun?.shadow?.mapSize?.y},atmosphere:{...ambient},fill:{hemisphereIntensity:sky?.intensity,hemisphereColor:color(sky?.color),groundColor:color(sky?.groundColor),bounceIntensity:bounce?.intensity,bounceColor:color(bounce?.color)},renderer:{exposure:renderer.toneMappingExposure,toneMapping:'ACESFilmic',environmentIntensity:scene.environmentIntensity,background:color(scene.background)},fog:{color:color(scene.fog?.color),near:scene.fog?.near,far:scene.fog?.far}}}
}
