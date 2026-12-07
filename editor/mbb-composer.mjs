import {footprint,snapPosition,overlaps} from './mbb-layout.mjs';
import * as T from 'https://esm.sh/three@0.180.0';
import {GLTFLoader} from 'https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader.js';
import {GLTFExporter} from 'https://esm.sh/three@0.180.0/examples/jsm/exporters/GLTFExporter.js';
import {OrbitControls} from 'https://esm.sh/three@0.180.0/examples/jsm/controls/OrbitControls.js';
const $=id=>document.getElementById(id),families=['franco','kenzo','loft','forte','brioni','accord','maestro','lui','malta','vivo'];
const initial=new URLSearchParams(location.search).get('collection');
// Family cards and options are available in static HTML before WebGL starts.
$('family').value=families.includes(initial)?initial:'kenzo';
function source(){$('source').href='https://mbb.ru/product/'+$('family').value+'/'}
source();
let zip=null,manifest=null,items=[],selected=null,serial=0,loading=false;
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene();scene.background=new T.Color(0xe8e4db);
scene.add(new T.HemisphereLight(0xfff5e8,0x85878b,2.1));const sun=new T.DirectionalLight(0xfff3e1,3);sun.position.set(-4,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=sun.shadow.camera.bottom=-8;sun.shadow.camera.right=sun.shadow.camera.top=8;sun.shadow.bias=-.0002;scene.add(sun);
const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0xe4e0d7,roughness:.96}));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;floor.receiveShadow=true;scene.add(floor);
const group=new T.Group();scene.add(group);
const camera=new T.PerspectiveCamera(38,1,.01,150);camera.position.set(4,3.3,6);
const controls=new OrbitControls(camera,canvas);controls.target.set(0,.45,0);controls.enableDamping=true;
let helper=null;
function bounds(){return new T.Box3().setFromObject(group)}
function fit(top=false){let b=bounds();if(b.isEmpty())b=new T.Box3(new T.Vector3(-1,0,-1),new T.Vector3(1,1,1));const center=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3()),span=Math.max(size.x,size.y,size.z,1);controls.target.copy(center);camera.position.copy(center).add(top?new T.Vector3(0,span*2.5,.00001):new T.Vector3(span*.9,span*.7,span*1.45));controls.update()}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}new ResizeObserver(resize).observe(canvas);resize();
renderer.setAnimationLoop(()=>{controls.update();helper?.update();renderer.render(scene,camera)});
const status=t=>$('status').textContent=t;
let restoreToken=0,remoteFolder=null;
const ASSET_BASE="https://raw.githubusercontent.com/zykinigor55-a11y/forma-blender-lab/mbb-assets-v1/";
let catalogPromise=null;
async function remoteJSON(path){const r=await fetch(ASSET_BASE+path,{cache:'default',signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('HTTP '+r.status+' · '+path);return r.json()}
function onlineCatalog(){return catalogPromise||=(remoteJSON('index.json').catch(e=>{catalogPromise=null;throw e}))}
function validateRemote(m,key){if(m.version!==1||m.collection!==key||!Array.isArray(m.modules)||!m.modules.length||m.modules.length>100)throw Error('Некорректный паспорт коллекции');const ids=new Set();for(const a of m.modules){if(!/^[a-z0-9-]+$/.test(a.id)||ids.has(a.id)||a.file!==a.id+'.glb'||![a.width,a.depth,a.height,a.triangles,a.bytes].every(Number.isFinite)||Math.min(a.width,a.depth,a.height)<=0||a.triangles<1||a.triangles>32000||a.bytes>30*1024*1024||!(/^[a-f0-9]{64}$/.test(a.sha256)))throw Error('Некорректная секция');ids.add(a.id)}return m}
async function remoteModel(a,folder){const url=ASSET_BASE+folder+'/'+a.file;const r=await fetch(url,{cache:'default',signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('Не удалось загрузить GLB: HTTP '+r.status);const buf=await r.arrayBuffer();if(buf.byteLength!==a.bytes)throw Error('Неполная загрузка GLB');const h=new DataView(buf);if(buf.byteLength<20||h.getUint32(0,true)!==0x46546c67||h.getUint32(4,true)!==2||h.getUint32(8,true)!==buf.byteLength)throw Error('Некорректный GLB');const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!==a.sha256)throw Error('Контрольная сумма модели не совпадает');return buf}

const dbP=new Promise((resolve,reject)=>{const q=indexedDB.open('forma-mbb-packs-v2',1);q.onupgradeneeded=()=>q.result.createObjectStore('packs');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
async function stored(key,bytes){const db=await dbP;return new Promise((resolve,reject)=>{const tx=db.transaction('packs',bytes?'readwrite':'readonly'),s=tx.objectStore('packs'),r=bytes?s.put(bytes,key):s.get(key);tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);r.onerror=()=>reject(r.error)})}
async function parsePack(bytes,Zip){const z=await Zip.loadAsync(bytes),entry=z.file('manifest.json');if(!entry)throw Error('Нет manifest.json');const m=JSON.parse(await entry.async('string'));if(m.version!==1||!families.includes(m.collection)||!Array.isArray(m.modules)||!m.modules.length||m.modules.length>100)throw Error('Некорректный паспорт коллекции');const ids=new Set();for(const a of m.modules){if(!/^[a-z0-9-]+$/.test(a.id)||ids.has(a.id)||a.file!==a.id+'.glb'||!z.file(a.file)||![a.width,a.depth,a.height,a.triangles].every(Number.isFinite)||Math.min(a.width,a.depth,a.height)<=0||a.triangles<1||a.triangles>32000)throw Error('Некорректная секция');ids.add(a.id)}return {z,m}}
async function refreshFamilyCards(){
 let idx=null;try{idx=await onlineCatalog()}catch{}
 for(const card of document.querySelectorAll('[data-family]')){
  const key=card.dataset.family,entry=idx?.collections?.find(c=>c.key===key);card.classList.toggle('active',key===$('family').value);
  if(entry){card.dataset.ready='true';card.querySelector('[data-state]').textContent='3D онлайн';if(entry.card===key+'/card.webp'&&!card.querySelector('img')){const img=document.createElement('img');img.src=ASSET_BASE+entry.card;img.alt='';img.loading='lazy';img.onerror=()=>img.remove();card.prepend(img)}}
  else{try{const db=await dbP;const present=await new Promise((resolve,reject)=>{const req=db.transaction('packs').objectStore('packs').count(key);req.onsuccess=()=>resolve(req.result>0);req.onerror=()=>reject(req.error)});card.dataset.ready=String(present);card.querySelector('[data-state]').textContent=present?'3D локально':'Сервер недоступен'}catch{card.querySelector('[data-state]').textContent='Сервер недоступен'}}
 }
}
async function restore(){
 const token=++restoreToken,key=$('family').value;manifest=zip=remoteFolder=null;$('modules').textContent='Загрузка коллекции…';status('Подключение к библиотеке МББ…');refreshFamilyCards();
 try{
 let m,z=null,remote=null;
 try{const idx=await onlineCatalog();const c=idx.collections.find(x=>x.key===key);if(!c||c.manifest!==key+'/manifest.json')throw Error('Коллекция отсутствует на сервере');m=validateRemote(await remoteJSON(c.manifest),key);remote=key}
 catch(net){const bytes=await stored(key).catch(()=>null);if(!bytes)throw Error('Библиотека пока недоступна: '+net.message+'. Можно повторить загрузку или импортировать ZIP.');const {default:Zip}=await import('https://esm.sh/jszip@3.10.1');const p=await parsePack(bytes,Zip);m=p.m;z=p.z}
 if(token!==restoreToken)return;zip=z;manifest=m;remoteFolder=remote;$('modules').replaceChildren();
 for(const a of m.modules){const b=document.createElement('button'),label=document.createElement('span'),d=document.createElement('small');label.textContent=a.sourceObject;d.textContent=(a.role==='configuration'?'Готовая комплектация · ':'')+[a.width,a.depth,a.height].map(n=>Math.round(n*1000)).join(' × ')+' мм';b.append(label,d);b.onclick=()=>add(a);$('modules').append(b)}
 status((remote?'Онлайн · ':'Локально · ')+m.modules.length+' объектов. Выберите секцию.');if(!items.length&&!loading){const first=m.modules.find(a=>a.role==='configuration')||m.modules[0];await add(first)}
 }catch(e){if(token===restoreToken){$('modules').textContent='Не удалось загрузить коллекцию';status(e.message)}}
}
function dispose(o){o.traverse(n=>{if(n.isMesh){n.geometry.dispose();for(const m of [].concat(n.material)){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose()}}})}
function clear(){if(helper){scene.remove(helper);helper.geometry.dispose();helper.material.dispose();helper=null}for(const a of items){group.remove(a.node);dispose(a.node)}items=[];selected=null;refresh()}
function refresh(){
  $('placed').replaceChildren();for(const a of items){const b=document.createElement('button');b.textContent=a.sourceObject+' · '+Math.round(a.width*1000)+' мм';b.classList.toggle('active',a===selected);b.onclick=()=>select(a);$('placed').append(b)}
  const tris=items.reduce((n,a)=>n+a.triangles,0),collision=items.some((a,i)=>items.slice(i+1).some(b=>overlaps(a,b)));
  $('save').disabled=$('download').disabled=loading||!items.length||tris>180000;$('capture').disabled=loading||!items.length;
  for(const k of ['x','z','rotation','turn','remove'])$(k).disabled=!selected;
  if(selected){$('x').value=Math.round(selected.x*1000);$('z').value=Math.round(selected.z*1000);$('rotation').value=selected.angle}
  status(items.length?items.length+' секц. · '+Math.round(tris).toLocaleString('ru-RU')+' треугольников'+(tris>180000?' · превышен бюджет':collision?' · проверьте возможное пересечение':' · габаритные стыки'):'Выберите секцию из списка.');
}
function select(a){selected=a;if(helper){scene.remove(helper);helper.geometry.dispose();helper.material.dispose();helper=null}if(a){helper=new T.BoxHelper(a.node,0xba9863);scene.add(helper)}refresh()}
function apply(a){a.node.position.set(a.x,0,a.z);a.node.rotation.y=-a.angle*Math.PI/180;a.node.updateMatrixWorld(true);refresh()}
$('retry').onclick=()=>{if(!loading){clear();restore()}};
$('family').onchange=()=>{if(loading){$('family').value=manifest?.collection||'kenzo';return}if(items.length&&!confirm('Очистить текущую комплектацию?')){$('family').value=manifest.collection;return}clear();source();restore()};
$('pack').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>500*1024*1024)throw Error('Архив слишком большой');if(items.length&&!confirm('Заменить текущую комплектацию?'))return;status('Сохранение библиотеки…');const {default:Zip}=await import('https://esm.sh/jszip@3.10.1'),bytes=await file.arrayBuffer(),z=await Zip.loadAsync(bytes),accepted=[];if(z.file('manifest.json')){const {m}=await parsePack(bytes,Zip);await stored(m.collection,bytes);accepted.push(m.collection)}else{const files=Object.values(z.files).filter(x=>!x.dir&&/^MBB_[A-Z]+_MODULES\.zip$/.test(x.name));if(!files.length||files.length>10)throw Error('Нет коллекций');for(const p of files){status('Импорт '+(accepted.length+1)+' из '+files.length+' · '+p.name);const bytes=await p.async('arraybuffer'),{m}=await parsePack(bytes,Zip);await stored(m.collection,bytes);accepted.push(m.collection)}}clear();if(!accepted.includes($('family').value))$('family').value=accepted[0];source();await restore()}catch(err){status('Ошибка импорта: '+err.message)}finally{e.target.value=''}};
async function add(a){
 if(loading)return;loading=true;try{
  status('Загрузка '+a.sourceObject+'…');const buf=remoteFolder?await remoteModel(a,remoteFolder):await zip.file(a.file).async('arraybuffer');if(buf.byteLength>30*1024*1024)throw Error('Секция слишком тяжёлая');
  const gltf=await new GLTFLoader().parseAsync(buf,'');const node=gltf.scene;
  const b=new T.Box3().setFromObject(node),d=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  if(![d.x,d.y,d.z].every(Number.isFinite)||Math.abs(d.x-a.width)>.06||Math.abs(d.z-a.depth)>.06||Math.abs(d.y-a.height)>.06){dispose(node);throw Error('Размеры GLB не совпадают с паспортом секции')}
  let tris=0;node.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}});
  if(tris>32000){dispose(node);throw Error('Превышен лимит полигонов')}
  node.position.set(-c.x,-b.min.y,-c.z);const pivot=new T.Group();pivot.add(node);group.add(pivot);
  const isFranco=manifest?.collection==='franco',anchor=selected||items.at(-1),side=$('snap').value;const entry={...a,...(isFranco?{width:d.x,depth:d.z,height:d.y}:{}),triangles:tris,uid:++serial,node:pivot,angle:0};Object.assign(entry,snapPosition(anchor,entry,side,isFranco?-.001:.002));if(isFranco&&anchor&&(side==='left'||side==='right')&&Math.abs(anchor.angle%360)<.01)entry.z=anchor.z+(entry.depth-anchor.depth)/2;items.push(entry);apply(entry);select(entry);fit();
 }catch(err){status('Ошибка секции: '+err.message)}finally{loading=false;$('save').disabled=$('download').disabled=!items.length||items.reduce((n,a)=>n+a.triangles,0)>180000;$('capture').disabled=!items.length}
}
for(const k of ['x','z','rotation'])$(k).onchange=()=>{if(!selected)return;const value=Number($(k).value);if(!Number.isFinite(value))return;if(k==='rotation')selected.angle=value;else selected[k]=value/1000;apply(selected)};
$('turn').onclick=()=>{if(selected){selected.angle=(selected.angle+90)%360;apply(selected)}};
$('remove').onclick=()=>{if(!selected)return;group.remove(selected.node);dispose(selected.node);items=items.filter(a=>a!==selected);select(items.at(-1)||null)};
$('clear').onclick=()=>{if(confirm('Очистить все секции?'))clear()};$('fit').onclick=()=>fit();$('top').onclick=()=>fit(true);$('persp').onclick=()=>fit();
let start=null;canvas.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY]);canvas.addEventListener('pointerup',e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;const rect=canvas.getBoundingClientRect();const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);const hit=ray.intersectObject(group,true)[0];if(hit){let n=hit.object;while(n&&n.parent!==group)n=n.parent;const a=items.find(a=>a.node===n);if(a)select(a)}});
async function exportBuffer(){if(!items.length)throw Error('Нет секций');if(items.reduce((n,a)=>n+a.triangles,0)>180000)throw Error('Слишком много полигонов');return await new GLTFExporter().parseAsync(group,{binary:true,onlyVisible:true,maxTextureSize:1024})}
$('download').onclick=async()=>{try{const buf=await exportBuffer(),url=URL.createObjectURL(new Blob([buf],{type:'model/gltf-binary'})),a=document.createElement('a');a.href=url;a.download='mbb-'+$('family').value+'-assembly.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){status(e.message)}};
$('save').onclick=async()=>{try{if(!window.opener)throw Error('Откройте конструктор из редактора FORMA или скачайте GLB.');const buf=await exportBuffer();$('save').disabled=true;status('Передача комплектации в редактор…');window.opener.postMessage({type:'forma-mbb-assembly',collection:$('family').value,name:$('name').value,buffer:buf},location.origin,[buf])}catch(e){status(e.message)}};
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==window.opener||e.data?.type!=='forma-mbb-result')return;if(e.data.ok){status('Готово. Перейдите в редактор и укажите место установки.');window.close()}else{status(e.data.error);$('save').disabled=false}});
$('capture').onclick=()=>{if(!items.length)return;const old=helper?.visible;try{if(helper)helper.visible=false;renderer.render(scene,camera);canvas.toBlob(blob=>{if(!blob){status('Ошибка PNG');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='FORMA-MBB-'+$('family').value+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)},'image/png')}finally{if(helper)helper.visible=old}};
fit();refresh();restore();