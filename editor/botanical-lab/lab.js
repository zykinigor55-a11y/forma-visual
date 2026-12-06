import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {Tree} from './vendor/tree.js';
import {LIBRARY,originalTree,sharedOriginal} from './original-library-r4.js?v=4';
import {PACK,packPrototype} from './tree-pack-01.js?v=3';
import {birchPrototype} from './birch-shared-r56.js?v=2';
import {createVegetation,foliageProfile,barkTexture,VEGETATION_SPECIES,isEvergreen} from '../forma-landscape-3d-vegetation.js';
import {createPhotoFoliageTexture} from '../forma-landscape-3d-photo-foliage.js';
import {setFoliageTier} from '../forma-landscape-3d-foliage-lod.js';
const $=id=>document.getElementById(id),n=x=>Math.round(x).toLocaleString('ru-RU');
const specs=[
 ['oak','Дуб','Oak Medium',10,9],['ash','Ясень','Ash Medium',11,7],['aspen','Осина','Aspen Medium',12,5],['birch','Берёза · опытный профиль','Aspen Medium',12,6],['poplar','Тополь · опытный профиль','Aspen Medium',16,5],['pine','Сосна','Pine Medium',12,7],['spruce','Ель · опытный профиль','Pine Medium',10,5],
 ['boxwood','Самшит · опытный профиль','Bush 1',.9,1],['willow','Ива Nana · опытный профиль','Bush 2',1.2,1.6],['hydrangea','Гортензия · опытный профиль','Bush 3',1.5,1.8],['juniper','Можжевельник · опытный профиль','Bush 1',.5,1.6],
 ['wild-shrub','Куст EZ-Tree 1','Bush 1',1.1,1.3],['spirea','Куст EZ-Tree 2','Bush 2',1.2,1.6],['dogwood','Куст EZ-Tree 3','Bush 3',1.5,1.8]
];
for(let i=0;i<specs.length;i++){const o=document.createElement('option');o.value=String(i);o.textContent=specs[i][1];$('species').append(o)}
const spec=()=>specs[Number($('species').value)||0];
const packMode=()=>$('engine').value==='pack';
const libMode=()=>$('engine').value==='library';
const ageProfile=()=>libMode()?LIBRARY[spec()[0]]:PACK[spec()[0]];
function ageUI(reset=false){const p=ageProfile(),age=$('age'),prev=Number(age.value)||0;age.disabled=!p;age.replaceChildren();for(const [i,a] of (p?.ages||[{years:'—'}]).entries()){const o=document.createElement('option');o.value=i;o.textContent=i===0?'Молодое · '+a.years+' лет':i===1?'Среднее · '+a.years+' лет':'Взрослое · '+a.years+' лет';age.append(o)}age.value=String(reset&&p?1:Math.min(prev,p?p.ages.length-1:0));if(p&&reset){const a=p.ages[Number(age.value)];$('height').value=a.h;$('width').value=a.w;}}
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
$('view').append(renderer.domElement);$('error').hidden=true;
const scene=new T.Scene();scene.background=new T.Color('#9daea6');scene.fog=new T.Fog('#9daea6',100,350);
const camera=new T.PerspectiveCamera(43,1,.05,1500);camera.position.set(16,10,19);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxDistance=1400;controls.minDistance=.4;
scene.add(new T.HemisphereLight('#e6edf3','#514e3b',2.25));const sun=new T.DirectionalLight('#fff4e0',2.7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00035;sun.shadow.normalBias=.025;scene.add(sun,sun.target);
const ground=new T.Mesh(new T.PlaneGeometry(2000,2000),new T.MeshStandardMaterial({color:'#73836a',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.025;ground.receiveShadow=true;scene.add(ground);
let group=new T.Group();scene.add(group);let exportPlant=null,ownedGeo=new Set(),ownedMat=new Set(),active=false;
const addGeo=g=>(ownedGeo.add(g),g),addMat=m=>(ownedMat.add(m),m);
function clear(){scene.remove(group);for(const g of ownedGeo)g.dispose();for(const m of ownedMat)m.dispose();group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});ownedGeo.clear();ownedMat.clear();group=new T.Group();scene.add(group);exportPlant=null;}
function track(obj){obj.traverse(o=>{if(o.isMesh){ownedGeo.add(o.geometry);for(const m of [].concat(o.material||[]))ownedMat.add(m)}})}
function readNumber(id,min,max){let v=Math.min(max,Math.max(min,Number($(id).value)||min));$(id).value=v;return v}
const details={near:{},middle:{sectionStride:3,segmentFactor:.65,leafStride:2,leafScale:1.28},far:{sectionStride:5,segmentFactor:.4,leafStride:4,leafScale:1.65,billboard:'single'}};
function transformGeometry(g,s,c){g.translate(-c.x,-c.y,-c.z);g.scale(s.x,s.y,s.z);g.computeBoundingBox();g.computeBoundingSphere();return g}
function ezPrototype(s,h,w,seed,detail,season){
 const [id,,preset]=s,tree=new Tree();tree.loadPreset(preset);tree.options.seed=seed;
 if(id==='birch'){tree.options.branch.radius[0]*=.66;tree.options.branch.gnarliness[0]=.10}
 if(id==='poplar'){tree.options.branch.angle[1]=32;tree.options.branch.start[1]=.13}
 if(id==='spruce'){tree.options.branch.start[1]=.08;tree.options.branch.angle[1]=78}
 if(id==='juniper'){tree.options.branch.angle[1]=79}
 if(id==='boxwood'){tree.options.branch.start[1]=.03}
 tree.generate();const full=tree.createGeometry({});
 const bbox=new T.Box3().setFromBufferAttribute(full.branches.attributes.position);const lb=full.leaves.attributes.position;if(lb?.count)bbox.union(new T.Box3().setFromBufferAttribute(lb));
 const size=bbox.getSize(new T.Vector3()),center=bbox.getCenter(new T.Vector3());center.y=bbox.min.y;
 const scale=new T.Vector3(w/Math.max(.001,size.x),h/Math.max(.001,size.y),w/Math.max(.001,size.z));
 const geo=detail==='near'?full:tree.createGeometry(details[detail]);if(geo!==full){full.branches.dispose();full.leaves.dispose()}
 transformGeometry(geo.branches,scale,center);transformGeometry(geo.leaves,scale,center);
 const cfg=VEGETATION_SPECIES[id]||VEGETATION_SPECIES.oak,profile=foliageProfile(id,season);
 const bark=addMat(new T.MeshStandardMaterial({color:cfg.bark,map:barkTexture(T,id),roughness:.9}));
 const leaves=addMat(new T.MeshStandardMaterial({map:createPhotoFoliageTexture(T,id),color:profile.color,side:T.DoubleSide,alphaTest:.3,roughness:.93}));
 const parts=[{geometry:addGeo(geo.branches),material:bark}];if(season!=='winter'||isEvergreen(id))parts.push({geometry:addGeo(geo.leaves),material:leaves});else geo.leaves.dispose();
 tree.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material||[]))m.dispose()}});
 return parts;
}
function layout(i,count,step){const cols=Math.ceil(Math.sqrt(count));return {x:(i%cols-(cols-1)/2)*step,z:(Math.floor(i/cols)-(Math.ceil(count/cols)-1)/2)*step,rotation:(i*2.39996323)%6.28318}}
function measure(){const seen=new Set();let bytes=0;const add=a=>{if(a&&!seen.has(a.buffer)){seen.add(a.buffer);bytes+=a.buffer.byteLength}};group.traverse(o=>{if(!o.isMesh)return;for(const a of Object.values(o.geometry.attributes||{}))add(a.array);add(o.geometry.index?.array);add(o.instanceMatrix?.array);add(o.instanceColor?.array)});return bytes/1048576}
async function build(){
 if(active)return;active=true;$('build').disabled=true;$('save').disabled=true;$('state').textContent='Построение…';await new Promise(r=>requestAnimationFrame(r));const start=performance.now();
 try{
  clear();const s=spec(),h=readNumber('height',.2,30),w=readNumber('width',.2,25),seed=Math.round(readNumber('seed',1,999999)),detail=$('detail').value,season=$('season').value,native=$('engine').value==='native',sharedBirch=$('engine').value==='birch-shared',isPack=packMode(),isLib=libMode(),age=Number($('age').value)||0;
  let count=Number($('count').value);if(isLib&&!LIBRARY[s[0]])throw Error('Выберите оригинальный дуб или берёзу.');if(isLib&&detail==='near'&&count>5)throw Error('Для более 5 оригинальных деревьев используйте средний или дальний LOD.');if(isPack&&!PACK[s[0]])throw Error('TREE PACK 01: выберите берёзу, тополь или самшит.');if(isPack&&detail==='near'&&count>100)throw Error('Для более 100 растений выберите среднюю или дальнюю детализацию.');if(sharedBirch&&s[0]!=='birch')throw Error('Выберите берёзу для режима R56.');if(sharedBirch&&detail==='near'&&count>25)throw Error('Для 100 и более берёз выберите среднюю или дальнюю детализацию.');if(native&&count>100){count=100;$('count').value='100'}
  const step=Math.max(w*1.35,1),spread=Math.ceil(Math.sqrt(count))*step,shadow=$('shadows').value==='yes';renderer.shadowMap.enabled=shadow;sun.castShadow=shadow;
  if(isLib&&detail==='near'){
   for(let i=0;i<count;i++){const p=layout(i,count,step),obj=originalTree(T,{id:s[0],height:h,diameter:w,seed:seed+i*7919,age,season,detail});track(obj);obj.position.set(p.x,0,p.z);obj.rotation.y=p.rotation;group.add(obj);if(i===0)exportPlant=obj;await new Promise(r=>requestAnimationFrame(r));}
  }else if(native){
   for(let i=0;i<count;i++){
    const p=layout(i,count,step),obj=createVegetation(T,{catalogId:s[0],height:h,diameter:w,id:'lab-'+seed+'-'+i,variant:1+i%3},{season,quality:1,mode:'standard'});
    setFoliageTier(obj,detail);track(obj);obj.position.set(p.x,0,p.z);obj.rotation.y=p.rotation;group.add(obj);if(i===0)exportPlant=obj;
    if(i%8===7)await new Promise(r=>requestAnimationFrame(r));
   }
  }else{
   const variants=Math.min(3,count);for(let v=0;v<variants;v++){
    const parts=isLib?sharedOriginal(T,{id:s[0],age,height:h,diameter:w,seed:seed+v*7919,detail,season}).map(p=>({geometry:addGeo(p.geometry),material:addMat(p.material)})):isPack?packPrototype(T,{id:s[0],age,height:h,diameter:w,seed:seed+v*7919,detail,season,barkMap:barkTexture(T,s[0])}).map(p=>({geometry:addGeo(p.geometry),material:addMat(p.material)})):sharedBirch?birchPrototype(T,{height:h,diameter:w,seed:seed+v*7919,detail,season,age:[10,35,75][age]||35}).map(p=>({geometry:addGeo(p.geometry),material:addMat(p.material)})):ezPrototype(s,h,w,seed+v*7919,detail,season);
    const ids=Array.from({length:count},(_,i)=>i).filter(i=>i%variants===v);
    if(v===0){exportPlant=new T.Group();for(const part of parts)exportPlant.add(new T.Mesh(part.geometry,part.material))}
    for(const part of parts){
     const mesh=new T.InstancedMesh(part.geometry,part.material,ids.length),dummy=new T.Object3D();mesh.castShadow=shadow;mesh.receiveShadow=true;
     ids.forEach((i,j)=>{const p=layout(i,count,step);dummy.position.set(p.x,0,p.z);dummy.rotation.y=p.rotation;dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix)});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);
    }
   }
  }
  const extent=Math.max(5,h,spread);sun.position.set(extent*.6,extent*1.1,extent*.65);sun.target.position.set(0,0,0);sun.shadow.camera.left=-extent;sun.shadow.camera.right=extent;sun.shadow.camera.top=extent;sun.shadow.camera.bottom=-extent;sun.shadow.camera.near=.1;sun.shadow.camera.far=extent*4;sun.shadow.camera.updateProjectionMatrix();
  scene.fog.near=Math.max(50,extent*1.5);scene.fog.far=Math.max(180,extent*5);
  controls.target.set(0,h*.42,0);const narrow=Math.max(1,1/Math.max(.4,camera.aspect));const distance=(count===1?Math.max(h,w)*1.65:Math.max(extent*1.08,h*2))*Math.min(1.9,narrow);camera.position.set(distance*.8,Math.max(h*.75,distance*.6),distance);controls.update();
  $('mem').textContent=measure().toFixed(2);$('ms').textContent=n(performance.now()-start);$('state').textContent=(native?'FORMA · индивидуальные модели, лимит 100':isLib?LIBRARY[s[0]].name+' · '+(detail==='near'?'оригинал':'облегчённая общая геометрия'):isPack?'FORMA TREE PACK 01 · общая геометрия':sharedBirch?'FORMA Birch R56 · общая геометрия':'EZ-Tree · до 3 вариантов общей геометрии')+' · '+n(count)+' растений · '+(shadow?'тени включены':'без теней');$('save').disabled=!exportPlant;
 }catch(e){$('state').textContent='Ошибка построения: '+e.message;console.error(e)}finally{active=false;$('build').disabled=false}
}
$('species').onchange=()=>{$('height').value=spec()[3];$('width').value=spec()[4];if(($('engine').value==='birch-shared'&&spec()[0]!=='birch')||(packMode()&&!PACK[spec()[0]])||(libMode()&&!LIBRARY[spec()[0]]))$('engine').value='ez';ageUI(true);};
$('age').onchange=()=>{const a=ageProfile()?.ages[Number($('age').value)];if(a){$('height').value=a.h;$('width').value=a.w}};
$('engine').onchange=()=>{if((packMode()&&!PACK[spec()[0]])||(libMode()&&!LIBRARY[spec()[0]])||($('engine').value==='birch-shared'&&spec()[0]!=='birch')){$('species').value=String(specs.findIndex(s=>s[0]==='birch'));$('species').onchange()}else ageUI(true);};
$('build').onclick=build;
$('save').onclick=async()=>{if(!exportPlant||active)return;try{const src=exportPlant.clone(true);src.position.set(0,0,0);src.rotation.set(0,0,0);const out=await new GLTFExporter().parseAsync(src,{binary:true,onlyVisible:true});const u=URL.createObjectURL(new Blob([out],{type:'model/gltf-binary'}));const a=document.createElement('a');a.href=u;a.download='FORMA-plant.glb';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch(e){$('state').textContent='Ошибка экспорта: '+e.message}};
new ResizeObserver(()=>{const r=$('view').getBoundingClientRect();if(r.width>0&&r.height>0){renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}}).observe($('view'));
let time=performance.now(),frames=0;function tick(t){requestAnimationFrame(tick);controls.update();renderer.render(scene,camera);frames++;if(t-time>=750){$('fps').textContent=(frames*1000/(t-time)).toFixed(0);$('tri').textContent=n(renderer.info.render.triangles);$('draw').textContent=n(renderer.info.render.calls);frames=0;time=t}}requestAnimationFrame(tick);const params=new URLSearchParams(location.search);const chosen=params.get('plant')||'birch';$('species').value=String(Math.max(0,specs.findIndex(s=>s[0]===chosen)));$('engine').value=params.get('birch')==='1'?'birch-shared':LIBRARY[chosen]?'library':PACK[chosen]?'pack':'ez';$('detail').value=libMode()?'near':'middle';$('species').onchange();$('build').disabled=false;build();
