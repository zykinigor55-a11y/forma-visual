/* FORMA INTERIOR — unified studio thumbnails, based on the editor geometry. */
(() => {
'use strict';
const VERSION='1.0.0';
if(window.FORMA_CATALOG_CARDS)return;
const state=window.FORMA_CATALOG_CARDS={version:VERSION,rendered:0,errors:0};
const style=document.createElement('style');
style.textContent='.fc-thumb{aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;position:relative;background:#e9e5dd;color:#665e52;border-radius:8px;overflow:hidden;font:11px system-ui;text-align:center;min-height:70px}.fc-thumb img{width:100%;height:100%;object-fit:contain;display:block}.fc-stamp{position:absolute;bottom:5px;left:5px;max-width:calc(100% - 10px);background:#f5f2e9e8;color:#62594b;border-radius:4px;padding:3px 5px;font-size:10px;line-height:1.2}.fc-picker{margin:8px 0;border:1px solid #68645d;border-radius:8px;padding:7px}.fc-picker summary{cursor:pointer;font-size:13px;font-weight:600}.fc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:7px;max-height:255px;overflow:auto;padding:8px 0}.fc-choice{display:flex!important;flex-direction:column!important;gap:5px;padding:5px!important;text-align:left!important;min-width:0}.fc-choice small{font-size:11px;line-height:1.2}.fc-choice .fc-thumb{width:100%}.sanCard .fc-thumb{width:100%}.sanCard .fc-thumb+.sanIcon{display:none}.fc-picker[open]{max-width:100%}';
document.head.append(style);
const cache=new Map(),jobs=[],seen=new WeakSet();
let running=false,studio=null,libs=null;
const sleep=()=>new Promise(r=>setTimeout(r,35));
function getLibs(){return libs||=(Promise.all([import('https://esm.sh/three@0.180.0'),import('https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader.js'),import('https://esm.sh/three@0.180.0/examples/jsm/environments/RoomEnvironment.js'),import('https://esm.sh/three@0.180.0/examples/jsm/geometries/RoundedBoxGeometry.js')]).catch(e=>{libs=null;throw e}))}
async function makeStudio(){
 const [T,L,E,R]=await getLibs();
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
 renderer.setPixelRatio(1);renderer.setSize(480,360,false);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const pm=new T.PMREMGenerator(renderer),room=new E.RoomEnvironment(),env=pm.fromScene(room,.04);
 room.dispose();pm.dispose();
 return {T,L,R,renderer,env};
}
function release(){if(!studio)return;studio.env.dispose();studio.renderer.dispose();studio.renderer.forceContextLoss();studio=null}
function finish(el,url,label){
 if(!el.isConnected)return;
 el.replaceChildren();
 if(url){const img=new Image();img.alt=el.dataset.name||'Модель';img.src=url;el.append(img)}
 else el.append(document.createTextNode('3D-модель не загружена'));
 if(label){const b=document.createElement('span');b.className='fc-stamp';b.textContent=label;el.append(b)}
}
function dispose(root,ownedTextures=false){
 const gg=new Set(),mm=new Set(),tt=new Set();
 root.traverse(o=>{if(!o.isMesh)return;if(o.geometry)gg.add(o.geometry);for(const m of [].concat(o.material||[])){mm.add(m);if(ownedTextures)for(const v of Object.values(m))if(v?.isTexture)tt.add(v)}});
 gg.forEach(g=>g.dispose());mm.forEach(m=>m.dispose());tt.forEach(t=>t.dispose());
}
async function capture(job){
 const {T,L,R,renderer,env}=studio||=await makeStudio();
 const result=await job.build(T,new L.GLTFLoader(),R.RoundedBoxGeometry);
 if(!result?.model)return {url:null,label:'Ожидает GLB'};
 const model=result.model,scene=new T.Scene();scene.background=new T.Color(0xe9e5dd);scene.environment=env.texture;
 const wrapper=new T.Group();wrapper.add(model);model.updateMatrixWorld(true);
 const bb=new T.Box3().setFromObject(model);
 if(bb.isEmpty())throw Error('Пустая модель');
 const center=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3()),d=Math.max(sz.x,sz.y,sz.z);
 if(!Number.isFinite(d)||d<.0001)throw Error('Некорректные габариты');
 wrapper.scale.setScalar(1/d);wrapper.position.set(-center.x/d,-bb.min.y/d,-center.z/d);
 wrapper.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 scene.add(wrapper);
 const ground=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0xe1ddd4,roughness:.88}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.003;ground.receiveShadow=true;scene.add(ground);
 scene.add(new T.HemisphereLight(0xffffff,0xb4a38d,.9));
 const key=new T.DirectionalLight(0xfff4e6,2.5);key.position.set(-3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 key.shadow.camera.left=key.shadow.camera.bottom=-2;key.shadow.camera.right=key.shadow.camera.top=2;key.shadow.camera.near=.1;key.shadow.camera.far=15;key.shadow.normalBias=.009;key.shadow.bias=-.0001;key.shadow.radius=3;scene.add(key);
 const fill=new T.DirectionalLight(0xeaf1ff,.85);fill.position.set(4,3,-3);scene.add(fill);
 const back=new T.DirectionalLight(0xffffff,.55);back.position.set(0,4,-4);scene.add(back);
 const h=sz.y/d,aspect=480/360;
 const cam=new T.OrthographicCamera(-aspect*.72,aspect*.72,.72,-.72,.01,20);
 cam.position.set(2.5,1.7+h*.5,3.8*(job.reverse?-1:1));cam.lookAt(0,h*.48,0);
 cam.updateMatrixWorld(true);
 wrapper.updateMatrixWorld(true);
 const wb=new T.Box3().setFromObject(wrapper),p=wb.min,q=wb.max;
 let halfW=0,halfH=0;
 for(const x of [p.x,q.x])for(const y of [p.y,q.y])for(const z of [p.z,q.z]){let v=new T.Vector3(x,y,z).applyMatrix4(cam.matrixWorldInverse);halfW=Math.max(halfW,Math.abs(v.x));halfH=Math.max(halfH,Math.abs(v.y))}
 const half=Math.max(halfH,halfW/aspect,.05)*1.2;
 cam.left=-half*aspect;cam.right=half*aspect;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix();
 try{renderer.render(scene,cam);return {url:renderer.domElement.toDataURL('image/jpeg',.88),label:result.label||''}}
 finally{dispose(model,result.ownedTextures);ground.geometry.dispose();ground.material.dispose();key.shadow.dispose()}
}
async function pump(){
 if(running)return;running=true;
 try{while(jobs.length){const j=jobs.shift();if(!j.el.isConnected||!j.el.getClientRects().length)continue;
 try{let result=cache.get(j.key);if(!result){result=await capture(j);if(result.url&&result.label!=='Схема · GLB отсутствует'){cache.set(j.key,result);if(cache.size>120)cache.delete(cache.keys().next().value)}}
 finish(j.el,result.url,result.label);state.rendered+=Boolean(result.url)}
 catch(e){state.errors++;console.warn('FORMA cards:',j.key,e);finish(j.el,null,'Превью недоступно');}
 await sleep();
 }}finally{release();running=false;if(jobs.length)pump()}
}
const pending=new WeakMap();
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);let j=pending.get(e.target);if(j){jobs.push(j);pump()}}},{rootMargin:'0px',threshold:.05});
function thumb(name,key,build,reverse=false){
 const el=document.createElement('div');el.className='fc-thumb';el.dataset.name=name;el.textContent='Загрузка 3D-превью…';
 pending.set(el,{el,key,build,reverse});observer.observe(el);return el;
}
function visibleSan(){let f=$('sanFilter').value;return SAN.filter(a=>f==='all'?!['dining','mbb','mbb-built','mbb-preset','electronics','floorlamp'].includes(a.type):f==='mbb'?a.type==='mbb-preset':a.type===f||f==='mixer'&&a.type==='wallmixer')}
// PD cards are rendered from the exact same procedural geometry used in the room.
function scanCasedDoors(){
 const grid=$('r51DoorGrid'),preview=$('r52DoorPreview');if(!grid)return;
 for(const el of grid.querySelectorAll('[data-r51^="pd-"]')){
  const id=el.dataset.r51;if(el.dataset.pdCard===id)continue;el.dataset.pdCard=id;
  const d=r51Cased(id);if(!d)continue;
  const build=async(T)=>({model:(await r51PDModule()).buildDoor(T,id),ownedTextures:true});
  const t=thumb(d.name,'pd:'+id+':v2',build);t.style.width='100%';t.style.height='100%';el.replaceChildren(t);
 }
 if(preview?.dataset.pdPreview){const id=preview.dataset.pdPreview,d=r51Cased(id);if(d&&!preview.querySelector('[data-pd-detail="'+id+'"]')){
  const t=thumb(d.name,'pd:'+id+':v2',async(T)=>({model:(await r51PDModule()).buildDoor(T,id),label:'Параметрическая 3D',ownedTextures:true}));t.dataset.pdDetail=id;preview.replaceChildren(t);
 }}
}
const doorGrid=$('r51DoorGrid'),doorPreview=$('r52DoorPreview');
if(doorGrid)new MutationObserver(scanCasedDoors).observe(doorGrid,{childList:true});
if(doorPreview)new MutationObserver(scanCasedDoors).observe(doorPreview,{attributes:true,attributeFilter:['data-pd-preview'],childList:true});
scanCasedDoors();
function scanBronzeDoor(){
 const grid=$('r51DoorGrid'),preview=$('r52DoorPreview');
 const build=async(T,loader)=>({model:(await loader.loadAsync(R51_ASSETS+'11.glb')).scene,ownedTextures:true});
 for(const el of [grid?.querySelector('[data-r51="11"]'),preview?.dataset.legacyPreview==='11'?preview:null]){
  if(!el||el.querySelector('[data-bronze-card]'))continue;
  const t=thumb('Glass Bronze','door:11:glb',build);t.dataset.bronzeCard='1';t.style.width='100%';t.style.height='100%';el.replaceChildren(t);
 }
}
if(doorGrid)new MutationObserver(scanBronzeDoor).observe(doorGrid,{childList:true});
if(doorPreview)new MutationObserver(scanBronzeDoor).observe(doorPreview,{attributes:true,attributeFilter:['data-legacy-preview'],childList:true});
scanBronzeDoor();
function scanDoorHardware(){
 const root=$('r51DoorDialog');if(!root)return;
 for(const el of root.querySelectorAll('[data-handle-preview]')){
  let id=el.dataset.handlePreview,finish=el.dataset.handleFinish||'satin',key=id+':'+finish;
  if(el.querySelector('[data-handle-key="'+key+'"]'))continue;
  const t=thumb(id,'doorhardware:'+key,async(T)=>({model:(await r51HandleModule()).buildHandle(T,id,{finish}),ownedTextures:true}));
  t.dataset.handleKey=key;t.style.width='100%';t.style.height='100%';el.replaceChildren(t);
 }
}
const doorDialog=$('r51DoorDialog');
if(doorDialog)new MutationObserver(scanDoorHardware).observe(doorDialog,{childList:true,subtree:true,attributes:true,attributeFilter:['data-handle-preview','data-handle-finish']});
scanDoorHardware();
function scanSan(){
const grid=$('sanGrid');if(!grid)return;let assets=visibleSan();
 for(const [i,c] of [...grid.children].entries()){
  if(seen.has(c)||!c.classList.contains('sanCard'))continue;
  const a=assets[i];if(!a||c.querySelector('h4')?.textContent!==a.name)continue;seen.add(c);if(a.type==='electronics'||a.type==='floorlamp'||a.type==='radiator')continue;
  const build=async(T,loader)=>{
   if(a.type==='vanity')return {model:await vanityThree(T,a),label:'Параметрическая 3D'};
   if(a.type==='mbb-preset')return {model:await mbbPresetScene(T,loader,a),label:'3D · комплектация',ownedTextures:true};
   const b=await sanGet(a.file).catch(()=>null);
   if(b instanceof ArrayBuffer){const gltf=await loader.parseAsync(b,'');return {model:gltf.scene,label:'3D · GLB',ownedTextures:true}}
   if(r29SanPlan(a))return {model:r29SanProxy(T,a),label:'Схема · GLB отсутствует'};
   return null;
  };
  let t;
  if(typeof FORMA_ONLINE_SANITARY_V1!=='undefined'&&FORMA_ONLINE_SANITARY_V1.has(a.file)){
   t=document.createElement('div');t.className='fc-thumb';const img=new Image();img.loading='lazy';img.decoding='async';img.alt=a.name+' · оригинальный рендер';img.src='./assets/interior-approved-v1/'+encodeURIComponent(a.key)+'.webp';t.append(img);
   img.onerror=()=>{if(t.isConnected)t.replaceWith(thumb(a.name,'san:'+a.key+':online',build,true))};
  }else t=thumb(a.name,'san:'+a.key+':'+(sanReady.has(a.key)?'ready':'pending'),build,true);
  const old=c.querySelector('.sanIcon,.mbbPreview');if(old)old.replaceWith(t);else c.prepend(t);
 }
}
const grid=$('sanGrid');if(grid){new MutationObserver(scanSan).observe(grid,{childList:true});scanSan()}
function picker(select,entries,build){
 if(!select)return;
 const d=document.createElement('details');d.className='fc-picker';const s=document.createElement('summary');s.textContent='Коллекция · 3D-карточки';const g=document.createElement('div');g.className='fc-grid';d.append(s,g);
 const target=select.closest('label')||select;target.insertAdjacentElement('afterend',d);
 let initialized=false;d.addEventListener('toggle',()=>{if(!d.open||initialized)return;initialized=true;
  for(const [k,name] of entries){
   const b=document.createElement('button');b.type='button';b.className='fc-choice';
   const t=thumb(name,select.id+':'+k,(T,L,R)=>build(k,T,L,R),false);
   const n=document.createElement('small');n.textContent=name;b.append(t,n);
   b.onclick=()=>{select.value=String(k);select.dispatchEvent(new Event('change',{bubbles:true}));d.open=false;if(select.id==='kitchenPreset')$('kitchenEditPreset').click()};
   g.append(b);
  }
 });
}
picker($('ward_preset'),WARD_PRESETS,async(k,T,L,R)=>{let v={...wardDefault(),preset:k};if(k==='edge')v.handle='edgeblack';if(k==='open')v.open=100;if(['glass','hall','open','niche'].includes(k))v.led=true;if(k==='glass')v.handle='black';return {model:wardGroup(T,v,R),label:'Параметрическая 3D'}});
if(K)picker($('kitchenPreset'),K.presetNames.map((n,i)=>[i,n]),async(k,T,L,R)=>({model:K.makeGroup(T,K.preset(Number(k)),R),label:'Параметрическая 3D'}));

/* TV zone R1: same geometry for cards, preview and room; no uploads needed. */
const tvTypes=new Set(['tvcabinet','tvdisplay']);
const tvEntries=new Map(),tvBuffers=new Map();
let tvModule=null,tvLoading=null;
const tvInit=()=>tvLoading||=(import('./forma-tv-models-v1.js?v=2').then(M=>{tvModule=M;for(const e of M.catalog){const g=M.build(e),dim=M.dimensions(g);M.dispose(g);const a={...e,...dim,file:e.key+'.glb',hiddenCatalog:true};tvEntries.set(a.file,a);if(!SAN.some(v=>v.key===a.key))SAN.push(a);sanReady.add(a.key)}return M}).catch(e=>{tvLoading=null;throw e}));
const tvOldGet=sanGet,tvOldHas=sanHas,tvOldCards=sanCards,tvOldPlace=sanPlace;
sanGet=async function(key){if(typeof key==='string'&&key.startsWith('forma-tv-')){await tvInit();const a=tvEntries.get(key);if(a){if(!tvBuffers.has(key))tvBuffers.set(key,tvModule.binary(a).catch(e=>{tvBuffers.delete(key);throw e}));return tvBuffers.get(key)}}return tvOldGet(key)};
sanHas=async function(key){if(typeof key==='string'&&key.startsWith('forma-tv-')){await tvInit();if(tvEntries.has(key))return true}return tvOldHas(key)};
sanPlace=function(p){if(!tvTypes.has(sanActive?.type))return tvOldPlace(p);const a=sanActive;if(!sanReady.has(a.key))return;checkpoint();let v={id:id(),kind:'sanitary',type:a.type,modelId:a.key,name:a.name,a:{...p},b:{...p},width:a.width,length:a.length,height:a.height,mount:a.mount,rotation:0,finish:'original'};if(a.type==='tvcabinet'||['oled','frame','built'].includes(a.p.t)){const q=r46Snap({...v,type:'vanity'},p,0);if(q){v.a={...q.a};v.b={...q.a};v.rotation=q.rotation}}S.arch.push(v);choose('select');archSelected=v.id;refresh();msg('Установлено: '+a.name)};
const tvOptions=[['tvcabinet','Мебель · ТВ-тумбы · 15'],['tvdisplay','Техника · Телевизоры · 6']];
for(const [v,n] of tvOptions)if(![...$('sanFilter').options].some(o=>o.value===v))$('sanFilter').add(new Option(n,v));
sanCards=function(){const f=$('sanFilter').value;if(!tvTypes.has(f))return tvOldCards();const grid=$('sanGrid');grid.replaceChildren();$('sanImport').hidden=true;$('assetCatalogTitle').textContent=f==='tvcabinet'?'FORMA · TV CABINETS':'FORMA · TELEVISIONS';$('sanStatus').textContent='Загрузка параметрических моделей…';tvInit().then(M=>{if($('sanFilter').value!==f)return;grid.replaceChildren();const aList=[...tvEntries.values()].filter(a=>a.type===f);$('sanStatus').textContent=aList.length+' моделей · настоящая 3D-геометрия · без импорта';for(const a of aList){const c=document.createElement('article');c.className='sanCard';seen.add(c);const t=thumb(a.name,a.key+':v2',async()=>({model:await M.finishWood(M.build(a)),ownedTextures:true}));const h=document.createElement('h4');h.textContent=a.name;const d=document.createElement('small');d.textContent=[a.width,a.length,a.height].map(x=>Math.round(x*1000)).join(' × ')+' мм';const v=document.createElement('a');v.href='./forma-tv-studio-r1.html?v=2&'+(f==='tvcabinet'?'cab='+a.p.f:'tv='+a.p.t);v.target='_blank';v.rel='noopener';v.textContent='Настроить параметры в 3D';const p=document.createElement('button');p.textContent='Установить на план';p.onclick=()=>{$('sanDialog').close();sanActive=a;choose('sanitary');msg('Укажите положение: '+a.name)};c.append(t,h,d,v,p);grid.append(c)}}).catch(e=>{$('sanStatus').textContent='Не удалось загрузить TV Studio: '+e.message})};
$('sanFilter').onchange=sanCards;
function tvOpen(f){$('sanFilter').value=f;if(!$('sanDialog').open)$('sanDialog').showModal();sanList();sanCards()}
const tvGroup=document.querySelector('[data-r29group="furn"]');if(tvGroup){action(tvGroup,'ТВ-тумбы · 15',()=>tvOpen('tvcabinet'));action(tvGroup,'Телевизоры · 6',()=>tvOpen('tvdisplay'))}
tvInit().catch(e=>console.warn('FORMA TV catalog',e));
const tvQuery=new URLSearchParams(location.search).get('tvzone');if(tvQuery)window.addEventListener('load',()=>tvOpen(tvQuery==='tv'?'tvdisplay':'tvcabinet'),{once:true});
})();
