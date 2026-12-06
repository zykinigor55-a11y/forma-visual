import * as T from 'three';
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
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;$('view').append(renderer.domElement);$('err').hidden=true;
const scene=new T.Scene();scene.background=new T.Color('#b9c4bd');scene.fog=new T.Fog('#b9c4bd',75,200);const camera=new T.PerspectiveCamera(43,1,.025,600);camera.position.set(6,4,9);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=.1;controls.maxDistance=250;
scene.add(new T.HemisphereLight('#e9f1ff','#8b826b',2.2));const sun=new T.DirectionalLight('#fff2dc',2.8);sun.position.set(-16,25,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=24;sun.shadow.camera.bottom=-24;sun.shadow.camera.far=100;sun.shadow.normalBias=.025;scene.add(sun,sun.target);
const groundTex=turfTexture(T);
const groundMat=new T.MeshStandardMaterial({map:groundTex,color:'#e0e0d4',roughness:1});const ground=new T.Mesh(new T.PlaneGeometry(130,130),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.015;ground.receiveShadow=true;scene.add(ground);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),cache=new Map();let root=new T.Group(),grassRoot=new T.Group(),plants=[],batches=new Map(),heroes=[],extent=20,active=false,ready=false,focus=new T.Vector2(Infinity,Infinity),lastLOD=0,lastCam=new T.Vector3(Infinity,Infinity,Infinity),lastMode='',maps=null,grassMat=null;scene.add(root,grassRoot);
const dummy=new T.Object3D();
function resize(){const r=$('view').getBoundingClientRect();if(r.width&&r.height){renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}}resize();new ResizeObserver(()=>{if(!active)resize()}).observe($('view'));
function normalize(obj){obj.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj),c=b.getCenter(new T.Vector3());obj.position.sub(new T.Vector3(c.x,b.min.y,c.z));const group=new T.Group();group.add(obj);group.updateMatrixWorld(true);return group}
function capture(obj){
 const b=new T.Box3().setFromObject(obj),s=b.getSize(new T.Vector3()),w=Math.max(s.x,s.z)*1.14,h=s.y*1.14;
 if(!(w>0&&h>0))throw Error('Пустая модель');
 const temp=new T.Scene();temp.add(new T.HemisphereLight('#e9f1ff','#8b826b',2.2));const light=new T.DirectionalLight('#fff2dc',2.8);light.position.set(-5,8,5);temp.add(light);
 const copy=obj.clone(true);temp.add(copy);const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,100);
 const oldSize=renderer.getSize(new T.Vector2()),pr=renderer.getPixelRatio(),shadow=renderer.shadowMap.enabled,clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),textures=[];
 try{renderer.shadowMap.enabled=false;renderer.setPixelRatio(1);renderer.setSize(512,512,false);renderer.setClearColor(0x000000,0);
 for(let i=0;i<4;i++){const angle=i*Math.PI/4;cam.position.set(Math.sin(angle)*8,s.y/2,Math.cos(angle)*8);cam.lookAt(0,s.y/2,0);cam.updateProjectionMatrix();renderer.render(temp,cam);const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(renderer.domElement,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;textures.push(tex)}
 }finally{renderer.setClearColor(clear,alpha);renderer.setPixelRatio(pr);renderer.setSize(oldSize.x,oldSize.y,false);renderer.shadowMap.enabled=shadow}
 return {textures,w,h,height:s.y};
}
async function prototype(id){
 if(cache.has(id))return cache.get(id);
 let obj;
 if(id==='nana')obj=createNanaR345(T,{height:1,diameter:1.45,variant:1},{season:'summer',mobile:true});
 else {const cfg=SHRUB_3D_MODELS[id];const url=new URL('../'+cfg.path.replace(/^\.\//,''),import.meta.url);const gltf=await loader.loadAsync(url.href);const variant=cfg.variants?.[0];obj=(variant?gltf.scene.getObjectByName(variant):gltf.scene);if(!obj)throw Error('Не найден исходный вариант '+variant);obj=obj.clone(true)}
 obj=normalize(obj);if(id==='fern-original')obj.traverse(o=>{if(!o.isMesh)return;const list=[].concat(o.material);for(const m of list){if(m.color)m.color.multiply(new T.Color('#d5e2c9'));m.roughness=.93;if(m.emissive)m.emissive.set(0x000000);if(m.normalScale)m.normalScale.multiplyScalar(.65);}});const images=capture(obj),volume=volumeLOD(T,obj,id),data={obj,volume,...images};cache.set(id,data);return data;
}
function releaseGrass(){scene.remove(grassRoot);grassRoot.traverse(o=>{if(o.isMesh){o.dispose?.();o.geometry.dispose()}});grassRoot=new T.Group();scene.add(grassRoot)}
function clear(){scene.remove(root);for(const meshes of batches.values())for(const m of meshes){m.dispose();m.geometry.dispose();m.material.dispose()}root=new T.Group();scene.add(root);batches.clear();heroes=[];plants=[];ready=false;lastMode='';lastCam.set(Infinity,Infinity,Infinity);releaseGrass();focus.set(Infinity,Infinity)}
function makeBatch(id,tier,capacity){const p=cache.get(id),out=[];const parts=tier==='middle'?p.volume:[{geometry:new T.PlaneGeometry(p.w,p.h).translate(0,p.height/2,0),material:new T.MeshBasicMaterial({map:p.textures[0],alphaTest:.34,side:T.DoubleSide,toneMapped:false})}];
 for(const part of parts){const mesh=new T.InstancedMesh(tier==='middle'?part.geometry.clone():part.geometry,tier==='middle'?part.material.clone():part.material,capacity);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.visible=false;mesh.castShadow=tier==='middle'&&$('shadow').value==='yes';mesh.receiveShadow=tier==='middle';root.add(mesh);out.push(mesh)}
 batches.set(id+':'+tier,out)}
function makeLayout(count,id){const r=random(827),out=[];extent=Math.max(8,Math.sqrt(count)*2.6);for(let i=0;i<count;i++){let x,z;if(i===0){x=0;z=0}else{const angle=i*2.399963+(r()-.5)*.25,dist=Math.sqrt(i)*2.35;x=Math.cos(angle)*dist;z=Math.sin(angle)*dist}out.push({x,z,id:id==='mixed'?types[i%types.length]:id,scale:i===0?1:.78+r()*.48,rot:r()*Math.PI*2,tier:'far'})}return out}
function updateLOD(force=false){if(!ready)return;const mode=$('mode').value,now=performance.now();if(!force&&(now-lastLOD<280||lastMode===mode&&lastCam.distanceToSquared(camera.position)<.12))return;lastLOD=now;lastCam.copy(camera.position);lastMode=mode;
 const sorted=plants.map(p=>({p,d:Math.hypot(p.x-camera.position.x,camera.position.y,p.z-camera.position.z)})).sort((a,b)=>a.d-b.d),groups=new Map();let near=0,mid=0,far=0;
 for(const o of heroes)o.visible=false;const used=new Set();
 for(const {p,d} of sorted){const threshold=p.tier==='middle'?25:21;p.tier=mode==='middle'?'middle':mode==='far'?'far':d<threshold?'middle':'far';
 if(mode==='auto'&&d<4.5&&near<5){let h=heroes.find(o=>!used.has(o)&&o.userData.type===p.id);if(!h){h=cache.get(p.id).obj.clone(true);h.userData.type=p.id;root.add(h);heroes.push(h)}used.add(h);h.visible=true;h.position.set(p.x,0,p.z);h.rotation.y=p.rot;h.scale.setScalar(p.scale);h.traverse(o=>{if(o.isMesh){o.castShadow=$('shadow').value==='yes';o.receiveShadow=true}});p.tier='near';near++;continue}
 const key=p.id+':'+p.tier;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);if(p.tier==='middle')mid++;else far++;}
 for(const [key,meshes] of batches){const list=groups.get(key)||[];for(let j=0;j<meshes.length;j++){const m=meshes[j];m.visible=!!list.length;m.count=list.length;m.castShadow=key.endsWith(':middle')&&$('shadow').value==='yes'&&(mode==='auto'||plants.length<=100);if(!list.length)continue;for(let i=0;i<list.length;i++){const p=list[i];dummy.position.set(p.x,0,p.z);dummy.scale.setScalar(p.scale);dummy.rotation.set(0,p.tier==='far'?Math.atan2(camera.position.x-p.x,camera.position.z-p.z):p.rot,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}}
 $('lod').textContent='LOD 0 · '+near+' / LOD 1 · '+mid+' / LOD 2 · '+far;
}
function makeGrass(force=false){if(active&&!force||!ready)return;const id=$('grass').value,area=Number($('area').value),half=Math.sqrt(area)/2,fx=Math.round(T.MathUtils.clamp(controls.target.x,-half,half)/2)*2,fz=Math.round(T.MathUtils.clamp(controls.target.z,-half,half)/2)*2;
 if(!force&&focus.distanceTo(new T.Vector2(fx,fz))<2)return;focus.set(fx,fz);releaseGrass();if(id==='off'){$('tufts').textContent='0';return}
 const p=LAWN_PROFILES[id],r=random(87),bands=[{min:0,max:2.5,step:.037,detail:0},{min:2.5,max:7,step:.091,detail:2},{min:7,max:14,step:.22,detail:7}],palette=p.palette.map(c=>new T.Color(c)),color=new T.Color();
 if(!maps)maps=bladeMaps(T);if(!grassMat)grassMat=new T.MeshStandardMaterial({...maps,vertexColors:true,side:T.DoubleSide,roughness:.91,normalScale:new T.Vector2(.12,.10)});
 let count=0;
 for(const band of bands){const pts=[[],[],[]],step=band.step/Math.sqrt(Math.min(1.4,p.density));for(let x=Math.max(-half,fx-band.max);x<=Math.min(half,fx+band.max);x+=step)for(let z=Math.max(-half,fz-band.max);z<=Math.min(half,fz+band.max);z+=step){const d=Math.hypot(x-fx,z-fz);if(d<band.min||d>=band.max)continue;pts[Math.floor(r()*3)].push([x+(r()-.5)*step*.7,z+(r()-.5)*step*.7,r(),r(),r()])}
 for(let v=0;v<3;v++){const a=pts[v];if(!a.length)continue;const g=tuftGeometry(T,p,v,band.detail,true),m=new T.InstancedMesh(g,grassMat,a.length);for(let i=0;i<a.length;i++){const [x,z,h,yaw,c]=a[i],height=p.height*(1+(h-.5)*2*p.variation);dummy.position.set(x,0,z);dummy.rotation.set(0,id==='striped'?(Math.floor(x/1.25)%2?0:Math.PI)+yaw*.6:yaw*Math.PI*2,0);dummy.scale.set(height*(band.detail===7?2.1:1.45),height,height*(band.detail===7?2.1:1.45));dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);color.copy(palette[Math.min(palette.length-1,Math.floor(c*palette.length))]);m.setColorAt(i,color)}m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=false;grassRoot.add(m);count+=a.length}}
 $('tufts').textContent=fmt(count);
}
function pose(kind){if(kind==='close'){camera.position.set(1.8,1.2,2.1);controls.target.set(0,.55,0)}else if(kind==='ground'){camera.position.set(4,1.65,6);controls.target.set(0,.6,0)}else{camera.position.set(extent*.65,extent*.9,extent*.85);controls.target.set(0,.3,0)}controls.update();updateLOD(true);makeGrass(true)}
async function build(){if(active)return;active=true;$('build').disabled=true;clear();const start=performance.now();try{const id=$('species').value,count=Number($('count').value),ids=id==='mixed'?types:[id];for(const k of ids){$('status').textContent='Загрузка оригинала · '+k;await new Promise(r=>requestAnimationFrame(r));await prototype(k)}plants=makeLayout(count,id);for(const k of ids){const n=plants.filter(p=>p.id===k).length;if(n)for(const t of ['middle','far'])makeBatch(k,t,n)}groundMat.map=$('grass').value==='off'?null:groundTex;groundMat.color.set($('grass').value==='off'?'#8d8b78':'#e0e0d4');groundMat.needsUpdate=true;ready=true;pose(count===1?'close':'ground');$('ms').textContent=fmt(performance.now()-start);$('status').textContent='Готово · '+fmt(plants.length)+' кустарников / злаков · оригиналы + объёмный средний LOD'}catch(e){$('status').textContent='Ошибка: '+e.message;console.error(e);clear()}finally{active=false;$('build').disabled=false;resize()}}
$('build').onclick=build;$('close').onclick=()=>pose('close');$('ground').onclick=()=>pose('ground');$('air').onclick=()=>pose('air');$('mode').onchange=()=>updateLOD(true);$('shadow').onchange=()=>{renderer.shadowMap.enabled=$('shadow').value==='yes';sun.castShadow=renderer.shadowMap.enabled;updateLOD(true)};
let time=performance.now(),frames=0,lastGrass=0;function tick(t){requestAnimationFrame(tick);if(active)return;controls.update();updateLOD();if(t-lastGrass>500){lastGrass=t;makeGrass()}renderer.render(scene,camera);frames++;if(t-time>=750){$('fps').textContent=Math.round(frames*1000/(t-time));$('tri').textContent=fmt(renderer.info.render.triangles);$('draw').textContent=fmt(renderer.info.render.calls);time=t;frames=0}}requestAnimationFrame(tick);
const params=new URLSearchParams(location.search);if(['auto','middle','far'].includes(params.get('lod')))$('mode').value=params.get('lod');if([...types,'mixed'].includes(params.get('plant')))$('species').value=params.get('plant');if(['1','25','100','500','1000'].includes(params.get('count')))$('count').value=params.get('count');$('build').disabled=false;build();
