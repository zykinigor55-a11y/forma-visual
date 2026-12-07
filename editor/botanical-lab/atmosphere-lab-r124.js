import * as T from 'three';
import {nextAerial} from './view-mode-r124.js?v=124';
import {crownCaps,capMaterial,aboveRatio} from './aerial-lod-r108.js?v=108';
import {makeAtmosphere,qualityScale} from './atmosphere-r106.js?v=106';
import {balanceGreen,litCard,foliagePart} from './botanical-palette-r106.js?v=106';
import {PRESETS,applyLabLight,makeLabSky} from './botanical-light-r104.js?v=104';
import {botanicalMaterial,grassLight} from './vegetation-material-r106.js?v=106';
import {LIBRARY,sharedOriginal} from './original-library-r4.js?v=4';
import {volumeLOD,turfTexture} from './understory-volume-r8.js?v=8';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createNanaR345} from '../forma-landscape-3d-nana-r345.js';
import {SHRUB_3D_MODELS} from '../forma-landscape-3d-shrub-models.js';
import {tuftGeometry,bladeMaps} from '../forma-dense-lawn-r378.js?v=realism387';
import {LAWN_PROFILES} from '../forma-lawn-profiles-r89.js?v=R89';
const $=id=>document.getElementById(id),fmt=x=>Math.round(x).toLocaleString('ru-RU'),types=['nana','boxwood','fern-original','pennisetum'];
const random=seed=>{let a=seed>>>0;return()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)};
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;$('view').append(renderer.domElement);$('err').hidden=true;
const scene=new T.Scene();scene.background=new T.Color('#b9c4bd');scene.fog=new T.Fog('#b9c4bd',75,200);const camera=new T.PerspectiveCamera(43,1,.025,600);camera.position.set(6,4,9);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=.1;controls.maxDistance=250;
const hemi=new T.HemisphereLight('#e7eef7','#77735e',1.65);scene.add(hemi);const fillLight=new T.AmbientLight('#e7e8df',.3),bounceLight=new T.HemisphereLight('#c4c1a9','#8e947c',.24);bounceLight.position.set(0,-1,0);scene.add(fillLight,bounceLight);const sky=makeLabSky(T);scene.add(sky);const sun=new T.DirectionalLight('#fff5e8',3.1);sun.position.set(-16,25,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-43;sun.shadow.camera.right=43;sun.shadow.camera.top=43;sun.shadow.camera.bottom=-43;sun.shadow.camera.near=.5;sun.shadow.camera.far=260;sun.shadow.normalBias=.035;sun.shadow.bias=-.00012;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
const atmosphere=makeAtmosphere(T,{scene,renderer,camera,sun,gradientSky:sky});
const shadowCenter=new T.Vector3(Infinity,Infinity,Infinity),solarDir=new T.Vector3(0,1,0);let aerialShadow=false,shadowSpan=32;let lastPreset=null,qualityRatio=renderer.getPixelRatio(),lastQuality=0,lastCameraMotion=0;const previousCamera=new T.Vector3(Infinity,Infinity,Infinity);
// Keep the authored aerial lighting and all non-sunny weather presets.
const originalDaylight=new URLSearchParams(location.search).get('lighting')==='original';
const foliageDepthEnabled=new URLSearchParams(location.search).get('foliage')!=='original';
const foliageDepth={value:0};
function addShrubDepth(material, card=false){
 if(!material.isMeshStandardMaterial)return;
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  shader.uniforms.formaShrubDepth=foliageDepth;
  shader.fragmentShader='uniform float formaShrubDepth;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
   if (formaShrubDepth > 0.) {
    vec3 shrubRGB=diffuseColor.rgb;
    float shrubGreen=smoothstep(.003,.036,shrubRGB.g-max(shrubRGB.r,shrubRGB.b)*.95);
    float shrubTone=smoothstep(.045,.24,dot(shrubRGB,vec3(.2126,.7152,.0722)));
    float shrubInterior=0.;
    ${card?'#ifdef USE_MAP\n vec2 shrubUV=(vMapUv-vec2(.5,.52))*vec2(2.3,2.0); shrubInterior=1.-smoothstep(.02,.81,dot(shrubUV,shrubUV));\n#endif':''}
    float shrubAmount=formaShrubDepth*shrubGreen;
    float shrubShade=1.+shrubAmount*(mix(-.14,.07,shrubTone)-.22*shrubInterior);
    reflectedLight.indirectDiffuse*=shrubShade;
    reflectedLight.directDiffuse*=1.+shrubAmount*(mix(-.07,.12,shrubTone)-.08*shrubInterior);
    totalEmissiveRadiance*=shrubShade;
   }
  `);
 };
 material.customProgramCacheKey=()=>key+'|shrub-depth-'+Number(card);
 material.needsUpdate=true;
}
const daylightColors={sun:new T.Color('#fffbf4'),ground:new T.Color('#bab5a5'),bounce:new T.Color('#d1c8b7')};
let forestDaylight=null,lastDaylightWeight=-1;
function updateForestDaylight(){
 const w=1-T.MathUtils.smoothstep(camera.position.y,3,22);
 foliageDepth.value=foliageDepthEnabled&&lastPreset?.time==='day'?w:0;
 if(!forestDaylight)return;
 const b=forestDaylight;
 if(w===lastDaylightWeight)return;
 lastDaylightWeight=w;
 sun.color.copy(b.sunColor).lerp(daylightColors.sun,.72*w);
 sun.intensity=b.sun*(1+.09*w);
 hemi.groundColor.copy(b.groundColor).lerp(daylightColors.ground,.62*w);
 hemi.intensity=b.sky*(1+.04*w);
 fillLight.intensity=b.fill*(1+.05*w);
 bounceLight.color.copy(b.bounceColor).lerp(daylightColors.bounce,.58*w);
 bounceLight.intensity=b.bounce*(1+.15*w);
 atmosphere.setContrast(b.contrast+(100-b.contrast)*.11*w);
 const fog=Number($('fog').value);
 atmosphere.setFog(lastPreset,fog+(100-fog)*.09*w);
}
const lightSelect=$('lightPreset');for(const p of PRESETS){const o=document.createElement('option');o.value=p.id;o.textContent=p.name+' · '+p.description;lightSelect.append(o)}
function changeLight(){const p=PRESETS.find(p=>p.id===lightSelect.value)||PRESETS[0];const contrast=Number($('contrast').value)/100,dayPro=$('dayPro').checked,clearDay=dayPro&&p.time==='day'&&p.weather==='sunny';applyLabLight(T,{p,scene,renderer,sun,hemi,sky,fillLight,bounceLight,contrast,dayPro});const span=aerialShadow?90:clearDay?32:43;shadowSpan=span;sun.shadow.camera.left=-span;sun.shadow.camera.right=span;sun.shadow.camera.top=span;sun.shadow.camera.bottom=-span;sun.shadow.normalBias=clearDay?.025:.035;sun.shadow.bias=clearDay?-.00009:-.00012;sun.shadow.camera.updateProjectionMatrix();atmosphere.setContrast(contrast*100);$('contrastValue').textContent=Math.round(contrast*100)+'%';sun.castShadow=sun.castShadow&&$('shadow').value==='yes';lastPreset=p;atmosphere.exposureBase(renderer.toneMappingExposure);renderer.shadowMap.needsUpdate=true;atmosphere.setSky(p,$('hdr').checked,Number($('fog').value),dayPro);atmosphere.showContacts($('contacts').checked);solarDir.copy(sun.position).sub(sun.target.position).normalize();shadowCenter.set(Infinity,Infinity,Infinity);renderer.shadowMap.needsUpdate=true;$('lightInfo').textContent=p.name+' · '+p.solar.azimuth+'° / '+p.solar.elevation+'° · AUTO VIEW R12.4';
 forestDaylight=clearDay&&p.season==='summer'&&!originalDaylight?{
  sunColor:sun.color.clone(),groundColor:hemi.groundColor.clone(),bounceColor:bounceLight.color.clone(),
  sun:sun.intensity,sky:hemi.intensity,fill:fillLight.intensity,bounce:bounceLight.intensity,contrast:contrast*100
 }:null;
 lastDaylightWeight=-1;updateForestDaylight();
}
lightSelect.onchange=changeLight;lightSelect.value='original';changeLight();
$('contrast').oninput=()=>{$('contrastValue').textContent=$('contrast').value+'%';atmosphere.setContrast(Number($('contrast').value))};$('contrast').onchange=changeLight;$('dayPro').onchange=changeLight;$('skyBlue').oninput=()=>{atmosphere.setBlue(Number($('skyBlue').value));$('skyBlueValue').textContent=$('skyBlue').value+'%'};$('clouds').oninput=()=>{atmosphere.setClouds(Number($('clouds').value));$('cloudValue').textContent=$('clouds').value+'%'};$('hdr').onchange=changeLight;$('fog').oninput=()=>{$('fogValue').textContent=$('fog').value+'%';if(lastPreset)atmosphere.setFog(lastPreset,Number($('fog').value));lastDaylightWeight=-1;updateForestDaylight()};$('contacts').onchange=()=>atmosphere.showContacts($('contacts').checked);
const groundTex=turfTexture(T);
const groundMat=new T.MeshStandardMaterial({map:groundTex,color:'#e0e0d4',roughness:1});const ground=new T.Mesh(new T.PlaneGeometry(130,130),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.015;ground.receiveShadow=true;scene.add(ground);balanceGreen(T,groundMat,{grass:true});atmosphere.patch(groundMat);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),cache=new Map();let root=new T.Group(),grassRoot=new T.Group(),plants=[],batches=new Map(),heroes=[],extent=20,active=false,ready=false,focus=new T.Vector2(Infinity,Infinity),lastLOD=0,lastCam=new T.Vector3(Infinity,Infinity,Infinity),lastMode='',maps=null,grassMat=null;scene.add(root,grassRoot);
const dummy=new T.Object3D(),clock={value:0};let treeRoot=new T.Group(),treeBatches=new Map(),forestTrees=[],treeLast=new T.Vector3(Infinity,Infinity,Infinity),treeStamp=0;scene.add(treeRoot);
function resize(){const r=$('view').getBoundingClientRect();if(r.width&&r.height){renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}}resize();new ResizeObserver(()=>{if(!active)resize()}).observe($('view'));
function normalize(obj){obj.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj),c=b.getCenter(new T.Vector3());obj.position.sub(new T.Vector3(c.x,b.min.y,c.z));const group=new T.Group();group.add(obj);group.updateMatrixWorld(true);return group}
function foliageAA(m){if(!m)return;if(m.alphaTest>0&&m.map){m.alphaToCoverage=atmosphere.coverageSupported;m.map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());m.map.magFilter=T.LinearFilter;if(m.map.generateMipmaps)m.map.minFilter=T.LinearMipmapLinearFilter;m.map.needsUpdate=true;m.needsUpdate=true;}}
function capture(obj,id){
 const b=new T.Box3().setFromObject(obj),s=b.getSize(new T.Vector3()),w=Math.max(s.x,s.z)*1.14,h=s.y*1.14;
 if(!(w>0&&h>0))throw Error('Пустая модель');
 const temp=new T.Scene();temp.add(new T.HemisphereLight('#e9f1ff','#8b826b',2.2));const light=new T.DirectionalLight('#fff2dc',2.8);light.position.set(-5,8,5);temp.add(light);
 const copy=obj.clone(true),captureMats=new Map();copy.traverse(o=>{if(!o.isMesh)return;const convert=m=>{if(!captureMats.has(m))captureMats.set(m,new T.MeshBasicMaterial({map:m.map||null,color:m.color||new T.Color(1,1,1),vertexColors:!!m.vertexColors,alphaTest:m.alphaTest||0,side:m.side,opacity:m.opacity??1,transparent:!!m.transparent,toneMapped:false}));return captureMats.get(m)};o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material)});temp.add(copy);const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,100);
 const oldSize=renderer.getSize(new T.Vector2()),pr=renderer.getPixelRatio(),exposure=renderer.toneMappingExposure,shadow=renderer.shadowMap.enabled,clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),textures=[];
 try{renderer.toneMappingExposure=.90;renderer.shadowMap.enabled=false;renderer.setPixelRatio(1);const captureSize=id==='boxwood'?768:512;renderer.setSize(captureSize,captureSize,false);renderer.setClearColor(0x000000,0);
 for(let i=0;i<(id==='boxwood'?8:4);i++){const angle=i*Math.PI/4;cam.position.set(Math.sin(angle)*8,s.y/2,Math.cos(angle)*8);cam.lookAt(0,s.y/2,0);cam.updateProjectionMatrix();renderer.render(temp,cam);const c=document.createElement('canvas');c.width=c.height=captureSize;c.getContext('2d').drawImage(renderer.domElement,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.minFilter=T.LinearMipmapLinearFilter;textures.push(tex)}
 }finally{renderer.toneMappingExposure=exposure;renderer.setClearColor(clear,alpha);renderer.setPixelRatio(pr);renderer.setSize(oldSize.x,oldSize.y,false);renderer.shadowMap.enabled=shadow;for(const m of captureMats.values())m.dispose()}
 return {textures,w,h,height:s.y};
}
async function prototype(id){
 if(cache.has(id))return cache.get(id);
 let obj;
 if(id==='nana')obj=createNanaR345(T,{height:1,diameter:1.45,variant:1},{season:'summer',mobile:true});
 else {const cfg=SHRUB_3D_MODELS[id];const url=new URL('../'+cfg.path.replace(/^\.\//,''),import.meta.url);const gltf=await loader.loadAsync(url.href);const variant=cfg.variants?.[0];obj=(variant?gltf.scene.getObjectByName(variant):gltf.scene);if(!obj)throw Error('Не найден исходный вариант '+variant);obj=obj.clone(true)}
 obj=normalize(obj);const seen=new Set();obj.traverse(o=>{if(!o.isMesh)return;for(const m of [].concat(o.material))if(!seen.has(m)){seen.add(m);botanicalMaterial(T,m,id);if(foliagePart(m)){balanceGreen(T,m);addShrubDepth(m);}foliageAA(m)}});const images=capture(obj,id),volume=id==='boxwood'?[]:volumeLOD(T,obj,id);for(const p of volume){const source=[...seen].find(m=>m.name===p.material.name);if(source){p.material.onBeforeCompile=source.onBeforeCompile;p.material.customProgramCacheKey=source.customProgramCacheKey;}else if(foliagePart(p.material))balanceGreen(T,p.material);}atmosphere.patchScene(obj);for(const p of volume){foliageAA(p.material);atmosphere.patch(p.material)}const data={obj,volume,...images};cache.set(id,data);return data;
}
function releaseGrass(){scene.remove(grassRoot);grassRoot.traverse(o=>{if(o.isMesh){o.dispose?.();o.geometry.dispose()}});grassRoot=new T.Group();scene.add(grassRoot)}
function clear(){disposeAerial();clearSamples();atmosphere.contacts([],false);clearShadowProxies();scene.remove(root);for(const meshes of batches.values())for(const m of meshes){m.dispose();m.geometry.dispose();m.material.dispose()}root=new T.Group();scene.add(root);batches.clear();heroes=[];plants=[];ready=false;lastMode='';lastCam.set(Infinity,Infinity,Infinity);releaseGrass();focus.set(Infinity,Infinity);clearTrees()}
function makeBatch(id,tier,capacity){const p=cache.get(id),out=[];
 // Boxwood: same solid-looking source silhouette at both distances. No crossed cards.
 if(id==='boxwood'){for(let view=0;view<p.textures.length;view++){const geo=new T.PlaneGeometry(p.w,p.h).translate(0,p.height/2,0),mat=litCard(T,p.textures[view],true);const m=new T.InstancedMesh(geo,mat,capacity);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false;m.castShadow=false;m.receiveShadow=true;foliageAA(mat);addShrubDepth(mat,true);atmosphere.patch(mat);root.add(m);batches.set(id+':'+tier+':'+view,[m]);}return;}
const parts=tier==='middle'?p.volume:[{geometry:new T.PlaneGeometry(p.w,p.h).translate(0,p.height/2,0),material:litCard(T,p.textures[0])}];
 for(const part of parts){const mat=tier==='middle'?part.material.clone():part.material;if(tier==='middle'){mat.onBeforeCompile=part.material.onBeforeCompile;mat.customProgramCacheKey=part.material.customProgramCacheKey;}else{addShrubDepth(mat,true);atmosphere.patch(mat);}foliageAA(mat);const mesh=new T.InstancedMesh(tier==='middle'?part.geometry.clone():part.geometry,mat,capacity);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.visible=false;mesh.castShadow=tier==='middle'&&$('shadow').value==='yes';mesh.receiveShadow=true;root.add(mesh);out.push(mesh)}
 batches.set(id+':'+tier,out)}
function makeLayout(count,id){const r=random(827),out=[];extent=Math.max(8,Math.sqrt(count)*2.6);for(let i=0;i<count;i++){let x,z;if(i===0){x=0;z=0}else{const angle=i*2.399963+(r()-.5)*.25,dist=Math.sqrt(i)*2.35;x=Math.cos(angle)*dist;z=Math.sin(angle)*dist}out.push({x,z,id:id==='mixed'?types[i%types.length]:id,scale:i===0?1:.78+r()*.48,rot:r()*Math.PI*2,tier:'far'})}return out}
function boxwoodView(angle,rotation){return ((Math.round((angle-rotation)/(Math.PI/4))%8)+8)%8}
function updateLOD(force=false){if(!ready)return;const mode=$('mode').value,now=performance.now();if(!force&&(now-lastLOD<280||lastMode===mode&&lastCam.distanceToSquared(camera.position)<.12))return;lastLOD=now;lastCam.copy(camera.position);lastMode=mode;renderer.shadowMap.needsUpdate=true;
 const sorted=plants.map(p=>({p,d:Math.hypot(p.x-camera.position.x,camera.position.y,p.z-camera.position.z)})).sort((a,b)=>a.d-b.d),groups=new Map();let near=0,mid=0,far=0;
 for(const o of heroes)o.visible=false;const used=new Set();
 for(const {p,d} of sorted){const threshold=p.tier==='middle'?25:21;p.tier=mode==='middle'?'middle':mode==='far'?'far':d<threshold?'middle':'far';
 if(mode==='auto'&&d<4.5&&near<5){let h=heroes.find(o=>!used.has(o)&&o.userData.type===p.id);if(!h){h=cache.get(p.id).obj.clone(true);h.userData.type=p.id;root.add(h);heroes.push(h)}used.add(h);h.visible=true;h.position.set(p.x,0,p.z);h.rotation.y=p.rot;h.scale.setScalar(p.scale);h.traverse(o=>{if(o.isMesh){o.castShadow=$('shadow').value==='yes';o.receiveShadow=true}});p.tier='near';near++;continue}
 const yaw=Math.atan2(camera.position.x-p.x,camera.position.z-p.z),q=cache.get(p.id);p.topCard=aerialShadow&&(p.tier==='far'||p.id==='boxwood')&&aboveRatio(camera.position.x,camera.position.y,camera.position.z,p.x,q.height*p.scale*.5,p.z)>(p.topCard?.48:.62);const key=p.id+':'+p.tier+(p.topCard?':top':p.id==='boxwood'?':'+boxwoodView(yaw,p.rot):'');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);if(p.tier==='middle')mid++;else far++;}
 for(const [key,meshes] of (aerialShadow?[...batches,...aerialShrubBatches]:batches)){const list=groups.get(key)||[];for(let j=0;j<meshes.length;j++){const m=meshes[j];m.visible=!!list.length;m.count=list.length;m.castShadow=key.endsWith(':middle')&&$('shadow').value==='yes'&&(mode==='auto'||plants.length<=100);if(!list.length)continue;for(let i=0;i<list.length;i++){const p=list[i];dummy.position.set(p.x,0,p.z);dummy.scale.setScalar(p.scale);dummy.rotation.set(0,key.endsWith(':top')?p.rot:p.id==='boxwood'||p.tier==='far'?Math.atan2(camera.position.x-p.x,camera.position.z-p.z):p.rot,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}}
 $('lod').textContent='LOD 0 · '+near+' / LOD 1 · '+mid+' / LOD 2 · '+far;updateShadowProxies();
}
function makeGrass(force=false){if(active&&!force||!ready)return;const id=$('grass').value,area=Number($('area').value),half=Math.sqrt(area)/2,fx=Math.round(T.MathUtils.clamp(camera.position.x,-half,half)/2)*2,fz=Math.round(T.MathUtils.clamp(camera.position.z,-half,half)/2)*2;
 if(!force&&focus.distanceTo(new T.Vector2(fx,fz))<2)return;focus.set(fx,fz);releaseGrass();renderer.shadowMap.needsUpdate=true;if(id==='off'){$('tufts').textContent='0';return}
 const p=LAWN_PROFILES[id],bands=[{min:0,max:2.3,step:.036,detail:0},{min:2.3,max:8.5,step:.089,detail:2},{min:8.5,max:18,step:.215,detail:7}],palette=p.palette.map(c=>new T.Color(c).lerp(new T.Color('#778255'),.20)),color=new T.Color();
 if(!maps)maps=bladeMaps(T);if(!grassMat){grassMat=new T.MeshStandardMaterial({...maps,vertexColors:true,side:T.DoubleSide,roughness:.94,normalScale:new T.Vector2(.12,.10)});grassLight(T,grassMat,clock);balanceGreen(T,grassMat,{grass:true});foliageAA(grassMat);atmosphere.patch(grassMat)}
 let count=0;
 for(const band of bands){const pts=[[],[],[]],step=band.step/Math.sqrt(Math.min(1.4,p.density));for(let ix=Math.ceil(Math.max(-half,fx-band.max)/step);ix<=Math.floor(Math.min(half,fx+band.max)/step);ix++)for(let iz=Math.ceil(Math.max(-half,fz-band.max)/step);iz<=Math.floor(Math.min(half,fz+band.max)/step);iz++){const x=ix*step,z=iz*step,d=Math.hypot(x-fx,z-fz);if(d<band.min||d>=band.max)continue;let seed=(Math.imul(ix,73856093)^Math.imul(iz,19349663)^Math.imul(band.detail+1,83492791))>>>0;const rng=random(seed||1);const fade=band.detail===7?1-.38*T.MathUtils.smoothstep(d,14,18):1;pts[Math.floor(rng()*3)].push([x+(rng()-.5)*step*.7,z+(rng()-.5)*step*.7,rng(),rng(),rng(),fade])}
 for(let v=0;v<3;v++){const a=pts[v];if(!a.length)continue;const g=tuftGeometry(T,p,v,band.detail,true),m=new T.InstancedMesh(g,grassMat,a.length);for(let i=0;i<a.length;i++){const [x,z,h,yaw,c,fade]=a[i],height=fade*p.height*(1+(h-.5)*2*p.variation)*(.80+.30*Math.sin(x*.75+Math.cos(z*.5))*.5+.20*Math.cos(z*.65)*.5+.15);dummy.position.set(x,0,z);dummy.rotation.set(0,id==='striped'?(Math.floor(x/1.25)%2?0:Math.PI)+yaw*.6:yaw*Math.PI*2,0);dummy.scale.set(height*(band.detail===7?2.35:1.45),height,height*(band.detail===7?2.35:1.45));dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);color.copy(palette[Math.min(palette.length-1,Math.floor(c*palette.length))]);m.setColorAt(i,color)}m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=band.detail===0&&$('shadow').value==='yes'&&$('quality').value!=='mobile';grassRoot.add(m);count+=a.length}}
 $('tufts').textContent=fmt(count);
}
// Combined benchmark: existing R4 tree models with 6 age/species prototypes per LOD.
function clearTrees(){scene.remove(treeRoot);const gs=new Set(),ms=new Set();treeRoot.traverse(o=>{if(o.isMesh){gs.add(o.geometry);for(const m of [].concat(o.material))ms.add(m);o.dispose?.()}});for(const g of gs)g.dispose();for(const m of ms)m.dispose();treeRoot=new T.Group();scene.add(treeRoot);treeBatches.clear();forestTrees=[];treeLast.set(Infinity,Infinity,Infinity)}
async function buildTrees(count){
 if(!count)return;const r=random(456),radius=Math.sqrt(count)*7.7;extent=Math.max(extent,radius);
 const buckets=new Map();for(let i=0;i<count;i++){const a=i*2.399963+(r()-.5)*.42,d=12+Math.sqrt((i+.5)/count)*(radius-12),id=i%5<2?'oak':'birch',q=r(),age=q<.28?0:q<.8?1:2,p={id,age,x:Math.cos(a)*d,z:Math.sin(a)*d,rot:r()*Math.PI*2,s:.83+r()*.34,tier:'far'},key=id+':'+age;forestTrees.push(p);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(p)}
 for(const [key,items] of buckets){const p=items[0],a=LIBRARY[p.id].ages[p.age];for(const detail of ['middle','far']){$('status').textContent='Деревья · '+LIBRARY[p.id].name+' · '+a.years+' лет · '+detail;await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));const parts=sharedOriginal(T,{id:p.id,age:p.age,height:a.h,diameter:a.w,seed:42+101*p.age+(p.id==='oak'?74:56),detail,season:'summer'});const meshes=parts.map(part=>{if(foliagePart(part.material)){balanceGreen(T,part.material);part.material.emissiveIntensity=Math.max(part.material.emissiveIntensity||0,.065);}foliageAA(part.material);atmosphere.patch(part.material);const m=new T.InstancedMesh(part.geometry,part.material,items.length);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false;m.castShadow=detail==='middle';m.receiveShadow=true;treeRoot.add(m);return m});treeBatches.set(key+':'+detail,meshes)}}
}

// Aerial-only meshes are lazily built and physically detached from the ground scene.
const aerialShrubs=new T.Group(),aerialTrees=new T.Group(),aerialShrubBatches=new Map(),aerialTreeBatches=new Map();
let aerialPrepared=false;
function disposeAerial(){
 aerialShrubs.removeFromParent();aerialTrees.removeFromParent();
 for(const group of [aerialShrubs,aerialTrees]){for(const m of [...group.children]){group.remove(m);m.dispose();m.geometry.dispose();m.material.dispose();}}
 aerialShrubBatches.clear();aerialTreeBatches.clear();aerialPrepared=false;aerialShadow=false;shadowSpan=$('dayPro').checked&&lastPreset?.time==='day'&&lastPreset?.weather==='sunny'?32:43;sun.shadow.camera.left=-shadowSpan;sun.shadow.camera.right=shadowSpan;sun.shadow.camera.top=shadowSpan;sun.shadow.camera.bottom=-shadowSpan;sun.shadow.camera.updateProjectionMatrix();shadowCenter.set(Infinity,Infinity,Infinity);$('viewMode').textContent=originalDaylight?'С земли · исходное солнце R10.6':'С земли · дневной свет R12.4.2';
}
function captureTop(obj,id,w,height){
 const temp=new T.Scene(),copy=obj.clone(true),mats=new Map();
 copy.traverse(o=>{if(!o.isMesh)return;const convert=m=>{if(!mats.has(m))mats.set(m,new T.MeshBasicMaterial({map:m.map||null,color:m.color||new T.Color(1,1,1),vertexColors:!!m.vertexColors,alphaTest:m.alphaTest||0,side:m.side,opacity:m.opacity??1,transparent:!!m.transparent,toneMapped:false}));return mats.get(m)};o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material)});temp.add(copy);
 const cam=new T.OrthographicCamera(-w/2,w/2,w/2,-w/2,.01,100);cam.up.set(0,0,-1);cam.position.set(0,height+8,0);cam.lookAt(0,height*.5,0);
 const oldSize=renderer.getSize(new T.Vector2()),pr=renderer.getPixelRatio(),exposure=renderer.toneMappingExposure,shadow=renderer.shadowMap.enabled,clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),size=id==='boxwood'?768:512;
 try{renderer.shadowMap.enabled=false;renderer.toneMappingExposure=.90;renderer.setPixelRatio(1);renderer.setSize(size,size,false);renderer.setClearColor(0,0);renderer.render(temp,cam);const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(renderer.domElement,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.minFilter=T.LinearMipmapLinearFilter;return tex;}
 finally{renderer.toneMappingExposure=exposure;renderer.setClearColor(clear,alpha);renderer.setPixelRatio(pr);renderer.setSize(oldSize.x,oldSize.y,false);renderer.shadowMap.enabled=shadow;for(const m of mats.values())m.dispose();}
}
function prepareAerial(){
 if(aerialPrepared)return;
 // One top texture per shrub prototype, reused between scene rebuilds.
 for(const id of types){const p=cache.get(id),count=plants.filter(v=>v.id===id).length;if(!p||!count)continue;
  if(!p.topTexture)p.topTexture=captureTop(p.obj,id,p.w,p.height);
  for(const tier of id==='boxwood'?['middle','far']:['far']){const geo=new T.PlaneGeometry(p.w,p.w).rotateX(-Math.PI/2).translate(0,p.height*.70,0),mat=litCard(T,p.topTexture,false);foliageAA(mat);mat.alphaToCoverage=false;mat.alphaTest=.12;mat.needsUpdate=true;atmosphere.patch(mat);const m=new T.InstancedMesh(geo,mat,count);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false;m.castShadow=false;m.receiveShadow=false;aerialShrubs.add(m);aerialShrubBatches.set(id+':'+tier+':top',[m]);}
 }
 for(const [key,meshes] of treeBatches){const caps=[];for(const src of meshes){if(!src.material.map?.name?.startsWith('FORMA original leaf cluster'))continue;const geo=crownCaps(T,src.geometry);if(!geo)continue;const mat=capMaterial(T,src.material);balanceGreen(T,mat);atmosphere.patch(mat);const m=new T.InstancedMesh(geo,mat,src.instanceMatrix.count);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false;m.castShadow=false;m.receiveShadow=false;aerialTrees.add(m);caps.push(m);}if(caps.length)aerialTreeBatches.set(key,caps);}
 aerialPrepared=true;
}
function updateAerialTrees(groups){
 if(!aerialShadow)return;
 for(const [key,meshes] of aerialTreeBatches){const list=(groups.get(key)||[]).filter(p=>{const a=LIBRARY[p.id].ages[p.age];return aboveRatio(camera.position.x,camera.position.y,camera.position.z,p.x,a.h*p.s*.63,p.z)>.20;});
  for(const m of meshes){m.count=list.length;m.visible=!!list.length;for(let i=0;i<list.length;i++){const p=list[i];dummy.position.set(p.x,0,p.z);dummy.rotation.set(0,p.rot,0);dummy.scale.setScalar(p.s);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}if(list.length){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}}
 }
}

// Shadow-only volumes for foliage impostors. They never write main-view color/depth.
// Real near/middle geometry keeps its original shadow caster.
let shadowProxyRoot=new T.Group();scene.add(shadowProxyRoot);let proxyShrub=null,proxyCrown=null,proxyTrunk=null;
const proxyMaterial=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
const proxyBall=new T.SphereGeometry(1,10,7),proxyStem=new T.CylinderGeometry(.65,1,1,6);
function clearShadowProxies(){for(const m of [proxyShrub,proxyCrown,proxyTrunk])if(m){shadowProxyRoot.remove(m);m.dispose()}proxyShrub=proxyCrown=proxyTrunk=null}
function proxyMesh(geo,n){const m=new T.InstancedMesh(geo,proxyMaterial,Math.max(1,n));m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;shadowProxyRoot.add(m);return m}
function updateShadowProxies(){
 if(!ready)return;const on=$('shadow').value==='yes'&&sun.castShadow;shadowProxyRoot.visible=on;if(!on)return;
 if(!proxyShrub){proxyShrub=proxyMesh(proxyBall,plants.length);proxyCrown=proxyMesh(proxyBall,forestTrees.length);proxyTrunk=proxyMesh(proxyStem,forestTrees.length);}
 let ns=0,nt=0;for(const p of plants){if(p.tier==='near'||p.tier==='middle'&&p.id!=='boxwood'||Math.hypot(p.x-shadowCenter.x,p.z-shadowCenter.z)>(aerialShadow?148.5:85))continue;const q=cache.get(p.id),w=q.w*p.scale,h=q.height*p.scale;dummy.position.set(p.x,h*.48,p.z);dummy.rotation.set(0,p.rot,0);dummy.scale.set(w*.41,h*.43,w*.41);dummy.updateMatrix();proxyShrub.setMatrixAt(ns++,dummy.matrix)}
 for(const p of forestTrees){if(p.tier!=='far'||Math.hypot(p.x-shadowCenter.x,p.z-shadowCenter.z)>(aerialShadow?166.5:105))continue;const a=LIBRARY[p.id].ages[p.age],h=a.h*p.s,w=a.w*p.s;dummy.position.set(p.x,h*.70,p.z);dummy.rotation.set(0,p.rot,0);dummy.scale.set(w*.37,h*.27,w*.37);dummy.updateMatrix();proxyCrown.setMatrixAt(nt,dummy.matrix);dummy.position.set(p.x,h*.29,p.z);dummy.scale.set(w*.035,h*.58,w*.035);dummy.updateMatrix();proxyTrunk.setMatrixAt(nt++,dummy.matrix)}
 for(const [m,n] of [[proxyShrub,ns],[proxyCrown,nt],[proxyTrunk,nt]]){m.count=n;m.instanceMatrix.needsUpdate=true;m.visible=n>0;}
 renderer.shadowMap.needsUpdate=true;
}
function followGroundShadows(){const x=Math.round(camera.position.x/8)*8,z=Math.round(camera.position.z/8)*8;if(shadowCenter.x===x&&shadowCenter.z===z)return;shadowCenter.set(x,0,z);sun.target.position.copy(shadowCenter);sun.position.copy(shadowCenter).addScaledVector(solarDir,115);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;updateShadowProxies();}


function followShadows(){
 if(!ready){followGroundShadows();return false;}
 const next=nextAerial(aerialShadow,camera.position.y,controls.target.y),changed=next!==aerialShadow;
 if(changed){
  if(next){try{prepareAerial();}catch(e){disposeAerial();$('viewMode').textContent='Ошибка верхнего LOD: '+e.message;console.error(e);return false;}}
  aerialShadow=next;if(next){root.add(aerialShrubs);treeRoot.add(aerialTrees);}else{aerialShrubs.removeFromParent();aerialTrees.removeFromParent();}
  const span=next?90:($('dayPro').checked&&lastPreset?.time==='day'&&lastPreset?.weather==='sunny'?32:43);shadowSpan=span;
  sun.shadow.camera.left=-span;sun.shadow.camera.right=span;sun.shadow.camera.top=span;sun.shadow.camera.bottom=-span;sun.shadow.camera.updateProjectionMatrix();
  // Invalidate the old aerial/ground contents before the first frame in the new mode.
  clearShadowProxies();shadowCenter.set(Infinity,Infinity,Infinity);renderer.shadowMap.needsUpdate=true;
  $('viewMode').textContent=next?'Вид сверху · кроны и тени R11':originalDaylight?'С земли · исходное солнце R10.6':'С земли · дневной свет R12.4.2';
 }
 if(!aerialShadow){followGroundShadows();return changed;}
 const x=Math.round(controls.target.x/8)*8,z=Math.round(controls.target.z/8)*8;if(shadowCenter.x===x&&shadowCenter.z===z)return changed;
 shadowCenter.set(x,0,z);sun.target.position.copy(shadowCenter);sun.position.copy(shadowCenter).addScaledVector(solarDir,115);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;updateShadowProxies();return changed;
}

function updateTrees(force=false){if(!ready||!forestTrees.length)return;const now=performance.now();if(!force&&(now-treeStamp<350||treeLast.distanceToSquared(camera.position)<.4))return;treeStamp=now;treeLast.copy(camera.position);renderer.shadowMap.needsUpdate=true;const groups=new Map();let mid=0,far=0;for(const p of forestTrees){const a=LIBRARY[p.id].ages[p.age],d=Math.hypot(p.x-camera.position.x,Math.max(0,camera.position.y-a.h*.5),p.z-camera.position.z),limit=Math.max(40,a.h*p.s*3.6)*(p.tier==='middle'?1.12:.88);p.tier=d<limit?'middle':'far';if(p.tier==='middle')mid++;else far++;const key=p.id+':'+p.age+':'+p.tier;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p)}
 for(const [key,meshes] of treeBatches){const list=groups.get(key)||[];for(const m of meshes){m.visible=!!list.length;m.count=list.length;m.castShadow=key.endsWith(':middle')&&$('shadow').value==='yes';if(!list.length)continue;for(let i=0;i<list.length;i++){const p=list[i];dummy.position.set(p.x,0,p.z);dummy.rotation.set(0,p.rot,0);dummy.scale.setScalar(p.s);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}}
 updateAerialTrees(groups);$('treeLOD').textContent='Деревья · средние '+mid+' / дальние '+far;updateShadowProxies();
}


// Optional original FORMA library furniture for material/light calibration.
 const sampleRoot=new T.Group();scene.add(sampleRoot);const sampleCache=new Map();
 function clearSamples(){sampleRoot.clear()}
 async function buildSamples(){if(!$('objects').checked)return;const used=[];for(const file of ['garden-bench.glb','gallinera-chair.glb','gallinera-table.glb']){
 try{let source=sampleCache.get(file);if(!source){const g=await loader.loadAsync(new URL('../assets/landscape-models/'+file,import.meta.url).href);source=g.scene;sampleCache.set(file,source)}const obj=normalize(source.clone(true)),b=new T.Box3().setFromObject(obj),size=b.getSize(new T.Vector3());if(!(size.x>0&&size.y>0&&size.z>0))continue;
 const radius=Math.hypot(size.x,size.z)*.5;let best=null,score=-Infinity;
 for(let i=0;i<180;i++){const a=i*2.399963,d=2.7+Math.sqrt(i/180)*6,x=Math.cos(a)*d,z=Math.sin(a)*d;let clearance=100;
 for(const p of plants){const w=cache.get(p.id)?.w||1;clearance=Math.min(clearance,Math.hypot(x-p.x,z-p.z)-w*p.scale*.55-radius)}
 for(const p of used)clearance=Math.min(clearance,Math.hypot(x-p.x,z-p.z)-p.radius-radius);
 const rank=clearance-.06*d;if(clearance>.12&&rank>score){score=rank;best={x,z,radius}}}
 if(!best)continue;used.push(best);obj.position.set(best.x,0,best.z);obj.rotation.y=Math.PI*.15;obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;for(const m of [].concat(o.material))atmosphere.patch(m)}});sampleRoot.add(obj);
 }catch(err){console.warn('FORMA sample '+file,err)}}
 $('objectInfo').textContent='Мебель FORMA · '+sampleRoot.children.length+' / 3 · исходные модели';renderer.shadowMap.needsUpdate=true;
 }

function pose(kind){if(kind==='top'){camera.position.set(0,Math.min(160,Math.max(32,extent*.55)),.01);controls.target.set(0,0,0);}else if(kind==='side'){const d=solarDir.clone();const flat=new T.Vector3(d.x,0,d.z).normalize(),side=new T.Vector3(flat.z,0,-flat.x);camera.position.copy(flat).multiplyScalar(5).addScaledVector(side,7);camera.position.y=1.7;controls.target.set(0,.85,0);}else if(kind==='sun'){const d=sun.position.clone().sub(sun.target.position).normalize(),flat=new T.Vector3(d.x,0,d.z).normalize();camera.position.copy(flat).multiplyScalar(-4);camera.position.y=1.7;controls.target.copy(camera.position).addScaledVector(d,14);controls.target.y-=.65;}else if(kind==='close'){camera.position.set(1.8,1.2,2.1);controls.target.set(0,.55,0)}else if(kind==='ground'){camera.position.set(4,1.65,6);controls.target.set(0,.6,0)}else{camera.position.set(extent*.65,extent*.9,extent*.85);controls.target.set(0,.3,0)}controls.update();followShadows();updateForestDaylight();updateLOD(true);updateTrees(true);makeGrass(true)}
async function build(){if(active)return;active=true;$('build').disabled=true;clear();const start=performance.now();try{const id=$('species').value,count=Number($('count').value),ids=id==='mixed'?types:[id];for(const k of ids){$('status').textContent='Загрузка оригинала · '+k;await new Promise(r=>requestAnimationFrame(r));await prototype(k)}plants=makeLayout(count,id);for(const k of ids){const n=plants.filter(p=>p.id===k).length;if(n)for(const t of ['middle','far'])makeBatch(k,t,n)}await buildTrees(Number($('trees').value));await buildSamples();ground.scale.setScalar(Math.max(1,extent*2.3/130));groundTex.repeat.set(32.5*ground.scale.x,32.5*ground.scale.x);$('treeLOD').textContent=forestTrees.length?'Деревья · '+forestTrees.length:'Деревья · выключены';groundMat.map=$('grass').value==='off'?null:groundTex;groundMat.color.set($('grass').value==='off'?'#8d8b78':'#e0e0d4');groundMat.needsUpdate=true;atmosphere.contacts([...plants.map(p=>({x:p.x,z:p.z,rot:p.rot,width:cache.get(p.id).w*p.scale*1.30})),...forestTrees.map(p=>({x:p.x,z:p.z,rot:p.rot,width:Math.max(1.2,LIBRARY[p.id].ages[p.age].w*p.s*.32)}))],$('contacts').checked);ready=true;pose(['sun','side','top','air','close'].includes(new URLSearchParams(location.search).get('view'))?new URLSearchParams(location.search).get('view'):count===1?'close':'ground');$('ms').textContent=fmt(performance.now()-start);$('status').textContent='Готово · '+fmt(plants.length)+' кустарников / злаков · '+fmt(forestTrees.length)+' деревьев · R12.4.2: автоматический переход земля / верх'}catch(e){$('status').textContent='Ошибка: '+e.message;console.error(e);clear()}finally{active=false;$('build').disabled=false;resize()}}
$('build').onclick=build;$('close').onclick=()=>pose('close');$('ground').onclick=()=>pose('ground');$('air').onclick=()=>pose('air');$('sunView').onclick=()=>pose('sun');$('sideView').onclick=()=>pose('side');$('topView').onclick=()=>pose('top');$('mode').onchange=()=>updateLOD(true);$('shadow').onchange=()=>{renderer.shadowMap.enabled=$('shadow').value==='yes';changeLight();updateLOD(true);updateTrees(true);};
function setQuality(mode){const max=mode==='mobile'?1.15:mode==='tablet'?1.55:mode==='photo'?2:1.35;qualityRatio=Math.min(devicePixelRatio,max);renderer.setPixelRatio(qualityRatio);resize();$('qualityInfo').textContent=mode+' · DPR '+qualityRatio.toFixed(2);if(mode==='mobile')$('rayMode').value='low';else if(mode==='photo')$('rayMode').value='high';if(ready){makeGrass(true);renderer.shadowMap.needsUpdate=true;}}
$('quality').onchange=()=>setQuality($('quality').value);
function optics(moving=false,photo=false){const mode=$('quality').value;return {disk:$('sunDisk').checked,bloom:$('bloom').value,flare:$('flare').value,rays:moving&&!photo?'off':$('rayMode').value,autoExposure:$('autoExposure').checked,fullBloom:photo||mode==='photo'||mode==='tablet'&&!moving};}
$('sunQuick').onchange=()=>{const id=$('sunQuick').value;if(!id)return;lightSelect.value=id;changeLight();if(ready)pose('sun');};
renderer.info.autoReset=false;
let time=performance.now(),frames=0,lastGrass=0;
function tick(t){requestAnimationFrame(tick);if(active){time=t;frames=0;return}clock.value=t*.001;controls.update();if(previousCamera.distanceToSquared(camera.position)>.006){lastCameraMotion=t;previousCamera.copy(camera.position)}const moving=t-lastCameraMotion<650;const modeChanged=followShadows();updateForestDaylight();updateLOD(modeChanged);updateTrees(modeChanged);if(t-lastGrass>500){lastGrass=t;makeGrass()}renderer.info.reset();atmosphere.draw(optics(moving,$('quality').value==='photo'));frames++;if(t-time>=1000){const fps=frames*1000/(t-time);$('fps').textContent=Math.round(fps);$('tri').textContent=fmt(renderer.info.render.triangles);$('draw').textContent=fmt(renderer.info.render.calls);if(t-lastQuality>2500&&ready){lastQuality=t;const mode=$('quality').value,next=qualityScale({mode,fps,current:qualityRatio,moving,device:devicePixelRatio});if(Math.abs(next-qualityRatio)>.035){qualityRatio=next;renderer.setPixelRatio(qualityRatio);resize()}$('qualityInfo').textContent=mode+' · DPR '+qualityRatio.toFixed(2)+(moving?' · движение':' · покой');}time=t;frames=0}}requestAnimationFrame(tick);
$('render2k').onclick=()=>{if(active||!ready)return;const size=renderer.getSize(new T.Vector2()),pr=renderer.getPixelRatio(),aspect=camera.aspect,w=Number($('renderSize').value),h=Math.round(w*9/16);try{renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.info.reset();renderer.shadowMap.needsUpdate=true;atmosphere.draw(optics(false,true));const a=document.createElement('a');a.href=renderer.domElement.toDataURL('image/png');a.download='FORMA-ATMOSPHERE-'+lightSelect.value+'-'+w+'.png';a.click();$('status').textContent=w+' × '+h+' PNG · '+lightSelect.value;}catch(e){$('status').textContent='Ошибка кадра: '+e.message;}finally{renderer.setPixelRatio(pr);renderer.setSize(size.x,size.y,false);camera.aspect=aspect;camera.updateProjectionMatrix();}};
const params=new URLSearchParams(location.search);$('aaInfo').textContent=atmosphere.coverageSupported?'Сглаживание листвы · MSAA '+atmosphere.opticalSamples+'× в оптическом буфере':'Сглаживание · обычный alpha-test / фильтрация';if(params.has('clouds')){$('clouds').value=String(Math.max(0,Math.min(100,Number(params.get('clouds'))||0)));$('clouds').oninput();}if(params.get('objects')==='1')$('objects').checked=true;if(params.has('blue')){$('skyBlue').value=String(Math.max(0,Math.min(100,Number(params.get('blue'))||0)));$('skyBlue').oninput();}if(params.get('daypro')==='0'){$('dayPro').checked=false;changeLight();}if(params.has('contrast')){$('contrast').value=String(Math.max(0,Math.min(100,Number(params.get('contrast'))||0)));changeLight();}if(['auto','mobile','tablet','photo'].includes(params.get('quality')))$('quality').value=params.get('quality');setQuality($('quality').value);if(params.has('fog')){$('fog').value=String(Math.max(0,Math.min(100,Number(params.get('fog'))||0)));$('fog').oninput();}if(params.get('rays')==='1')$('rayMode').value='high';if(['off','subtle','strong'].includes(params.get('bloom')))$('bloom').value=params.get('bloom');if(['off','subtle','cinematic'].includes(params.get('flare')))$('flare').value=params.get('flare');if(PRESETS.some(p=>p.id===params.get('light'))){lightSelect.value=params.get('light');changeLight();}if(['0','100','500','1000','2000'].includes(params.get('trees')))$('trees').value=params.get('trees');if(['100','400','900','2500'].includes(params.get('area')))$('area').value=params.get('area');if(['auto','middle','far'].includes(params.get('lod')))$('mode').value=params.get('lod');if([...types,'mixed'].includes(params.get('plant')))$('species').value=params.get('plant');if(['1','25','100','500','1000'].includes(params.get('count')))$('count').value=params.get('count');$('build').disabled=false;build();
