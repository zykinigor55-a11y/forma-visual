import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {LIBRARY,originalTree,sharedOriginal} from './original-library-r4.js?v=4';
const $=id=>document.getElementById(id),fmt=n=>Math.round(n).toLocaleString('ru-RU');
const random=seed=>{let x=seed>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)};
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;$('view').append(renderer.domElement);$('err').hidden=true;
const scene=new T.Scene();scene.background=new T.Color('#b2bfb5');scene.fog=new T.Fog('#b2bfb5',100,550);
const camera=new T.PerspectiveCamera(49,1,.08,2500);camera.position.set(0,1.7,0);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=.35;controls.maxDistance=1600;controls.maxPolarAngle=Math.PI*.49;
scene.add(new T.HemisphereLight('#e6eff6','#77735f',2.0));const sun=new T.DirectionalLight('#fff0d9',2.8);sun.position.set(-42,65,28);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-48;sun.shadow.camera.right=48;sun.shadow.camera.top=48;sun.shadow.camera.bottom=-48;sun.shadow.camera.near=.5;sun.shadow.camera.far=170;sun.shadow.normalBias=.045;sun.shadow.bias=-.0002;scene.add(sun,sun.target);
const ground=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.MeshStandardMaterial({color:'#687d58',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.035;ground.receiveShadow=true;scene.add(ground);
let forest=new T.Group();scene.add(forest);let trees=[],batches=new Map(),heroes=new Map(),radius=150,active=false,walking=true,tour=false,ready=false,lastUpdate=0,lastMove=0,lastCam=new T.Vector3(Infinity,Infinity,Infinity),lastMode='',builtSeed=42;
const keys=new Set(),tmp=new T.Object3D(),dir=new T.Vector3(),right=new T.Vector3();
function resize(){const r=$('view').getBoundingClientRect();if(r.width&&r.height){renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}}resize();new ResizeObserver(resize).observe($('view'));
function disposeGroup(obj){const geo=new Set(),mat=new Set();obj.traverse(o=>{if(o.isMesh){geo.add(o.geometry);for(const m of [].concat(o.material))mat.add(m);if(o.isInstancedMesh)o.dispose()}});for(const g of geo)g.dispose();for(const m of mat)m.dispose()}
function clear(){scene.remove(forest);disposeGroup(forest);forest=new T.Group();scene.add(forest);batches.clear();heroes.clear();trees=[];ready=false;lastMode='';lastCam.set(Infinity,Infinity,Infinity)}
function modelKey(id,age){return id+':'+age}
function makeLayout(count,seed,pct,dense){
 const rng=random(seed),out=[],grid=new Map();radius=Math.sqrt(count)*(dense?5.7:7.7);
 const cell=dense?3.2:4.4;const add=(p)=>{const gx=Math.floor(p.x/cell),gz=Math.floor(p.z/cell);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const a=grid.get((gx+dx)+','+(gz+dz))||[];for(const q of a)if(Math.hypot(q.x-p.x,q.z-p.z)<cell)return false}const k=gx+','+gz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p);out.push(p);return true};
 for(let i=0;i<Math.max(1000,count*150)&&out.length<count;i++){
  const a=rng()*Math.PI*2,d=Math.sqrt(rng())*radius,x=Math.cos(a)*d,z=Math.sin(a)*d;
  if(Math.hypot(x,z)<(dense?6:12)||(!dense&&Math.abs(x-5*Math.sin(z*.045))<3.0&&z>0))continue;
  const patch=.5+.25*Math.sin(x*.075)+.19*Math.cos(z*.09+x*.04);if(!dense&&rng()>.62+patch*.38)continue;
  if(add({x,z})){}
 }
 if(out.length!==count)throw Error('Не удалось разместить все деревья. Уменьшите плотность.');
 // Exactly requested species mix; shuffled assignment with patches and independent ages.
 const rank=out.map((p,i)=>({i,v:rng()*.65+.35*(Math.sin(p.x*.035)+Math.cos(p.z*.05))})).sort((a,b)=>a.v-b.v);
 const oakSet=new Set(rank.slice(0,Math.round(count*pct/100)).map(x=>x.i));
 for(let i=0;i<out.length;i++){const p=out[i],id=oakSet.has(i)?'oak':'birch',q=rng(),age=q<.29?0:q<.79?1:2,a=LIBRARY[id].ages[age];Object.assign(p,{i,id,age,key:modelKey(id,age),h:a.h,scaleY:.83+rng()*.34,scaleXZ:.79+rng()*.42,rot:rng()*Math.PI*2,tier:'far'});}
 return out;
}
function writeTransform(p){tmp.position.set(p.x,0,p.z);tmp.rotation.set(0,p.rot,0);tmp.scale.set(p.scaleXZ,p.scaleY,p.scaleXZ);tmp.updateMatrix();return tmp.matrix}
function addBatch(key,tier,parts,capacity){
 const meshes=parts.map(part=>{const m=new T.InstancedMesh(part.geometry,part.material,capacity);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false;m.castShadow=tier==='middle';m.receiveShadow=true;forest.add(m);return m});batches.set(key+':'+tier,meshes);
}
function mem(){const seen=new Set();let bytes=0;const a=x=>{if(x&&!seen.has(x.buffer)){seen.add(x.buffer);bytes+=x.buffer.byteLength}};forest.traverse(o=>{if(!o.isMesh)return;for(const x of Object.values(o.geometry.attributes))a(x.array);a(o.geometry.index?.array);a(o.instanceMatrix?.array);a(o.instanceColor?.array)});return bytes/1048576}
function heroFor(p){let obj=heroes.get(p.key);if(obj)return obj;const a=LIBRARY[p.id].ages[p.age];obj=originalTree(T,{id:p.id,age:p.age,height:a.h,diameter:a.w,seed:builtSeed+101*p.age+(p.id==='oak'?74:56),season:'summer',detail:'near'});obj.visible=false;forest.add(obj);heroes.set(p.key,obj);return obj}
function updateLOD(t,force=false){
 if(!ready)return;const mode=$('mode').value,cap=Number($('hero').value),signature=mode+':'+cap;
 const moving=lastCam.distanceToSquared(camera.position)>.2;if(moving)lastMove=t;
 if(!force&&signature===lastMode&&!moving&&t-lastMove>800&&t-lastUpdate<1000)return;
 if(!force&&t-lastUpdate<300)return;lastUpdate=t;lastCam.copy(camera.position);lastMode=signature;
 const candidates=[],groups=new Map();let near=0,mid=0,far=0;
 for(const p of trees){const d=Math.hypot(p.x-camera.position.x,Math.max(0,camera.position.y-p.h*p.scaleY*.5),p.z-camera.position.z);p.d=d;
  const threshold=Math.max(42,p.h*p.scaleY*4.5);
  p.tier=mode==='middle'?'middle':mode==='far'?'far':d<(p.tier==='middle'?threshold*1.12:threshold*.88)?'middle':'far';
  if(mode==='auto'&&cap&&d<Math.max(9,Math.min(16,p.h*.85))&&camera.position.y<20)candidates.push(p);
 }
 for(const obj of heroes.values())obj.visible=false;
 if(mode==='auto'&&t-lastMove>550){
  const used=new Set();for(const p of candidates.sort((a,b)=>a.d-b.d)){if(near>=cap)break;if(used.has(p.key))continue;let obj=heroes.get(p.key);
   if(!obj){if(!force&&t-lastMove>550){try{obj=heroFor(p)}catch(e){$('status').textContent='Ближний LOD: '+e.message;continue}}else continue}
   obj.position.set(p.x,0,p.z);obj.rotation.y=p.rot;obj.scale.set(p.scaleXZ,p.scaleY,p.scaleXZ);obj.visible=true;p.tier='near';used.add(p.key);near++;
  }
 }
 for(const p of trees){if(p.tier==='near')continue;if(p.tier==='middle')mid++;else far++;const k=p.key+':'+p.tier;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p)}
 for(const [k,meshes] of batches){const list=groups.get(k)||[];for(const m of meshes){m.count=list.length;m.visible=list.length>0;if(!list.length)continue;for(let i=0;i<list.length;i++)m.setMatrixAt(i,writeTransform(list[i]));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}}
 $('lod').textContent='LOD 0 · '+near+'  /  LOD 1 · '+mid+'  /  LOD 2 · '+far;
 $('mem').textContent=mem().toFixed(2);
}
function walk(){walking=true;tour=false;$('tour').textContent='Прогулка ▶';camera.position.set(0,1.7,-5);controls.target.set(0,3.3,17);controls.update();lastMove=performance.now();updateLOD(lastMove,true)}
function air(){walking=false;tour=false;$('tour').textContent='Прогулка ▶';const d=radius*1.6;camera.position.set(d*.55,d*.9,d*.68);controls.target.set(0,4,0);controls.update();updateLOD(performance.now(),true)}
async function build(){
 if(active)return;active=true;$('build').disabled=true;tour=false;$('tour').textContent='Прогулка ▶';clear();const start=performance.now();
 try{const count=Number($('count').value),seed=Math.max(1,Math.min(999999,Math.round(Number($('seed').value)||42)));builtSeed=seed;
  trees=makeLayout(count,seed,Number($('mix').value),$('layout').value==='dense');
  const counts=new Map();for(const p of trees)counts.set(p.key,(counts.get(p.key)||0)+1);
  let n=0,total=counts.size*2;
  for(const [key,capacity] of counts){const [id,ageStr]=key.split(':'),age=Number(ageStr),a=LIBRARY[id].ages[age];
   for(const detail of ['middle','far']){$('status').textContent='Создание общих моделей '+(++n)+' / '+total+' · '+LIBRARY[id].name+' · '+a.years+' лет';await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
    const parts=sharedOriginal(T,{id,age,height:a.h,diameter:a.w,seed:seed+101*age+(id==='oak'?74:56),detail,season:'summer'});addBatch(key,detail,parts,capacity);
   }
  }
  renderer.shadowMap.enabled=$('shadow').value==='yes';sun.castShadow=renderer.shadowMap.enabled;scene.fog.near=Math.max(70,radius*.65);scene.fog.far=radius*3.2;ready=true;walk();
  $('ms').textContent=fmt(performance.now()-start);const oak=trees.filter(p=>p.id==='oak').length;$('status').textContent='Готово · '+fmt(trees.length)+' деревьев · дубов '+fmt(oak)+' · берёз '+fmt(trees.length-oak)+' · три возраста каждой породы';
 }catch(e){$('status').textContent='Ошибка: '+e.message;console.error(e);clear()}finally{active=false;$('build').disabled=false}
}
$('mix').oninput=()=>$('mixOut').textContent=$('mix').value+'%';$('build').onclick=build;$('walk').onclick=walk;$('air').onclick=air;
$('mode').onchange=$('hero').onchange=()=>updateLOD(performance.now(),true);$('shadow').onchange=()=>{renderer.shadowMap.enabled=$('shadow').value==='yes';sun.castShadow=renderer.shadowMap.enabled};
$('tour').onclick=()=>{if(!walking)walk();tour=!tour;$('tour').textContent=tour?'Остановить ■':'Прогулка ▶'};
for(const [id,k] of [['left','a'],['right','d'],['forward','w'],['back','s']]){const el=$(id);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(k)};el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>keys.delete(k)}
window.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase();if('wasd'.includes(k)&&k.length===1){e.preventDefault();keys.add(k)}});window.addEventListener('keyup',e=>keys.delete(({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
let time=performance.now(),prev=time,frames=0;function tick(t){requestAnimationFrame(tick);const dt=Math.min(.05,(t-prev)/1000);prev=t;
 if(ready&&walking&&(keys.size||tour)){camera.getWorldDirection(dir);dir.y=0;if(dir.lengthSq()>.00001)dir.normalize();right.crossVectors(dir,new T.Vector3(0,1,0)).normalize();const v=new T.Vector3();if(keys.has('w')||tour)v.add(dir);if(keys.has('s'))v.sub(dir);if(keys.has('a'))v.sub(right);if(keys.has('d'))v.add(right);if(v.lengthSq()){v.normalize().multiplyScalar(dt*(tour?3:6));if(Math.hypot(camera.position.x+v.x,camera.position.z+v.z)<radius*1.1){camera.position.add(v);controls.target.add(v)}else if(tour){tour=false;$('tour').textContent='Прогулка ▶'}}}
 controls.update();if(!active)updateLOD(t);renderer.render(scene,camera);frames++;if(t-time>=750){$('fps').textContent=Math.round(frames*1000/(t-time));$('tri').textContent=fmt(renderer.info.render.triangles);$('draw').textContent=fmt(renderer.info.render.calls);time=t;frames=0}}
requestAnimationFrame(tick);const params=new URLSearchParams(location.search);if(['100','300','500','1000'].includes(params.get('count')))$('count').value=params.get('count');$('build').disabled=false;build();
