// FORMA R346 | Compact stage cards. Still images only, one shared preview context.
const labels=['Молодое','Развитое','Зрелое'];
const cache=new Map(),pending=new Map();let renderer=null,timer=null;
const queue=[];let working=false;
function schedule(fn){if(typeof requestIdleCallback==='function')requestIdleCallback(fn,{timeout:1800});else setTimeout(fn,80);}
function addShadowFloor(T,scene,key,view,floorY=0){
 key.castShadow=true;
 key.shadow.mapSize.set(512,512);
 Object.assign(key.shadow.camera,{left:-view,right:view,bottom:-view,top:view,near:.1,far:view*10});
 key.shadow.camera.updateProjectionMatrix();
 key.shadow.normalBias=view*.0015;
 key.shadow.bias=-.0001;
 key.shadow.radius=3.2;
 const ground=new T.Mesh(new T.PlaneGeometry(view*3,view*3),new T.ShadowMaterial({opacity:.22}));
 ground.rotation.x=-Math.PI/2;
 ground.position.y=floorY;
 ground.receiveShadow=true;
 scene.add(ground);
 return ground;
}
function renderBotanical(T,result,stage){
 const {object}=result;
 const bounds=new T.Box3().setFromObject(object);
 if(bounds.isEmpty())return null;
 const center=bounds.getCenter(new T.Vector3());
 const size=bounds.getSize(new T.Vector3());
 const width=460,height=350,aspect=width/height;
 const scale=[.67,.86,1][stage.index];
 const view=Math.max(size.y*1.06,Math.hypot(size.x*.88,size.z*.47)/aspect)/(scale*.91);
 const scene=new T.Scene();
 scene.add(new T.HemisphereLight(0xe7ece8,0x6b6b5c,1.4));
 const key=new T.DirectionalLight(0xffdfb8,3.65);
 key.position.set(-5.2,6.1,3.6).multiplyScalar(view);
 scene.add(key);
 addShadowFloor(T,scene,key,view);
 const rim=new T.DirectionalLight(0xe1eae7,1.55);
 rim.position.set(1,2,-3);
 scene.add(rim);
 object.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));
 scene.add(object);
 const camera=new T.OrthographicCamera(-view*aspect/2,view*aspect/2,view/2,-view/2,.01,view*12);
 const target=new T.Vector3(0,view*.39,0);
 camera.position.copy(target).addScaledVector(new T.Vector3(.47,.20,1),view*3);
 camera.lookAt(target);
 renderer.setSize(width,height,false);
 try{
  renderer.render(scene,camera);
  return renderer.domElement.toDataURL('image/webp',.92);
 }finally{
  key.shadow.dispose();
  const geometries=new Set(),materials=new Set(),textures=new Set();
  scene.traverse(node=>{
   if(node.geometry&&!node.userData.bundledSharedGeometry)geometries.add(node.geometry);
   if(!node.material)return;
   for(const material of (Array.isArray(node.material)?node.material:[node.material])){
    if(material)materials.add(material);
   }
   if(!result.sharedTextures)for(const texture of node.userData.textures||[])textures.add(texture);
   if(node.isInstancedMesh)node.dispose();
  });
  for(const material of materials){
   if(!result.sharedTextures)for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
   material.dispose();
  }
  for(const geometry of geometries)geometry.dispose();
  for(const texture of textures)texture.dispose();
 }
}
function render(T,result,stage){
 if(!result?.object)return null;
 if(!renderer){
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);
  renderer.setPixelRatio(1);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
 }
 if(Number.isFinite(stage.height)&&Number.isFinite(stage.diameter))return renderBotanical(T,result,stage);
 const obj=result.object;const scene=new T.Scene();
 scene.add(new T.HemisphereLight(0xe9efe4,0x54584a,1.9));
 const key=new T.DirectionalLight(0xfff0d5,2.3);key.position.set(-3,5,4);scene.add(key);
 const fill=new T.DirectionalLight(0xc8d8db,.6);fill.position.set(3,2,-2);scene.add(fill);
 const bounds=new T.Box3().setFromObject(obj);if(bounds.isEmpty())return null;
 const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()),span=Math.max(size.x,size.y,size.z,.1);
 // Consistent visual scale across the 3 stages; no cropping and clear silhouette.
 const scale=[.67,.85,1][stage.index];const unit=span/(scale*.78);
 obj.position.sub(center);scene.add(obj);
 obj.traverse(node=>{if(node.isMesh)node.castShadow=true;});
 key.position.normalize().multiplyScalar(unit*3);
 const ground=addShadowFloor(T,scene,key,unit,-size.y/2);
 const cam=new T.OrthographicCamera(-unit*.85,unit*.85,unit*.5,-unit*.5,.01,span*20);
 cam.position.set(span*2,span*.58,span*4);cam.lookAt(0,0,0);
 renderer.setSize(240,144,false);
 try{
  renderer.render(scene,cam);
  return renderer.domElement.toDataURL('image/webp',.86);
 }finally{
  key.shadow.dispose();
  ground.geometry.dispose();
  ground.material.dispose();
  scene.remove(obj);
 }
}
function drain(){
 if(working||!queue.length)return;
 working=true;schedule(()=>{
  const task=queue.shift();let url=null;
  try{url=render(task.T,task.factory(task.stage),task.stage);}catch(err){console.warn('FORMA growth thumbnail:',err);}
  if(url){cache.set(task.key,url);if(cache.size>90)cache.delete(cache.keys().next().value);}
  const listeners=pending.get(task.key)||[];pending.delete(task.key);
  for(const cb of listeners)cb(url);
  working=false;drain();
  clearTimeout(timer);timer=setTimeout(()=>{if(!working&&!queue.length&&renderer){renderer.dispose();renderer=null;}},1800);
 });
}
function request(T,key,factory,stage,callback){if(cache.has(key)){callback(cache.get(key));return;}if(pending.has(key)){pending.get(key).push(callback);return;}pending.set(key,[callback]);queue.push({T,key,factory,stage});drain();}
function ensureCSS(){if(document.getElementById('forma-growth-cards-r346'))return;const style=document.createElement('style');style.id='forma-growth-cards-r346';style.textContent=`
.forma-growth-grid-r346{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:8px 0}
.forma-growth-card-r346{display:flex!important;flex-direction:column;justify-content:flex-end;align-items:stretch;gap:4px!important;flex:1 1 0!important;min-width:0!important;padding:4px!important;overflow:hidden;border-radius:9px!important;background:#262b2b!important;border:1px solid #565b57!important;color:#e9e7e0!important;font-size:12px!important;line-height:1.15;white-space:nowrap!important}
.forma-growth-card-r346[aria-pressed=true],.forma-growth-card-r346.active{border-color:#c9ae85!important;box-shadow:inset 0 0 0 1px #c9ae8540;background:#39362e!important}
.forma-growth-image-r346{height:clamp(46px,7vw,78px);width:100%;object-fit:contain;border-radius:5px;display:block;background:#30372f}
.forma-growth-caption-r346{display:block;text-align:center;padding:3px 0 4px}
@media(max-width:850px){.forma-growth-image-r346{height:52px}.forma-growth-card-r346{font-size:11px!important}}

/* Botanical V9: static approved artwork, selection light only. */
.forma-growth-card-r346.forma-botanical-v9{background:#222a25!important;border-color:#414d43!important;gap:3px!important;position:relative;transition:border-color .35s ease,box-shadow .35s ease,background-color .35s ease,color .35s ease;box-shadow:none}
.forma-growth-card-r346.forma-botanical-v9[aria-pressed=true],.forma-growth-card-r346.forma-botanical-v9.active{border-color:#cbb28a!important;background:#222a25!important;color:#ebd5ad!important;box-shadow:inset 0 0 13px 1px #d4b77d30,0 0 9px #d4b77d38, inset 0 0 0 1px #d4b77d60}
.forma-botanical-v9 .forma-growth-image-r346{height:auto!important;aspect-ratio:46/35;width:100%;max-height:102px;object-fit:contain;background:#222a25}
.forma-botanical-v9 .forma-growth-caption-r346{padding:3px 0 0;font-weight:550}
.forma-botanical-v9 .forma-growth-dims-v9{font-size:10px;line-height:1.3;text-align:center;color:#aab5a9;padding:0 0 3px;transition:color .35s ease}
.forma-botanical-v9[aria-pressed=true] .forma-growth-dims-v9,.forma-botanical-v9.active .forma-growth-dims-v9{color:#d9c39d}
@media(max-width:850px){.forma-botanical-v9 .forma-growth-image-r346{max-height:82px}.forma-botanical-v9 .forma-growth-dims-v9{font-size:9px}}
html[data-forma-theme=light] button.forma-growth-card-r346{background:#eeeae4!important;border-color:#cfc8bd!important;color:#343437!important}
html[data-forma-theme=light] .forma-growth-card-r346 .forma-growth-image-r346{background:linear-gradient(160deg,#faf8f3,#e9e3d8)}
html[data-forma-theme=light] #shell #forma-lineup-panel-r74{background:#f4f0e9!important;border-color:#d3cec6!important;color:#343437!important}
html[data-forma-theme=light] body:has(#shell #viewport) #shell :is(button.forma-growth-card-r346[aria-pressed=true],button.forma-growth-card-r346.active){background:#f1e8d8!important;color:#3b3024!important;border-color:#ad864d!important;box-shadow:inset 0 0 0 1px #b48a5055,0 0 7px #b48a5030}
html[data-forma-theme=light] .forma-growth-card-r346 .forma-growth-dims-v9{color:#625d53}
html[data-forma-theme=light] .forma-growth-card-r346[aria-pressed=true] .forma-growth-dims-v9,html[data-forma-theme=light] .forma-growth-card-r346.active .forma-growth-dims-v9{color:#715631}
@media(prefers-reduced-motion:reduce){.forma-botanical-v9,.forma-botanical-v9 *{transition:none!important}}
`;document.head.append(style);}

export function decorateGrowthCardsR346(T,buttons,stages,id,season,factory,variant='1'){
 ensureCSS();
 buttons.forEach((button,i)=>{
  const stage=stages[i];
  const key=[id,season,variant,i,stage.age].join('|');
  if(button.dataset.formaGrowthCard===key)return;
  button.dataset.formaGrowthCard=key;button.classList.add('forma-growth-card-r346');
  const span=document.createElement('span');span.className='forma-growth-caption-r346';span.textContent=labels[i];button.replaceChildren(span);button.setAttribute('aria-label',labels[i]);
  const img=document.createElement('img');img.className='forma-growth-image-r346';img.alt='';img.hidden=true;
  if(Number.isFinite(stage.height)&&Number.isFinite(stage.diameter)){
   button.classList.add('forma-botanical-v9');
   const dim=document.createElement('span');
   dim.className='forma-growth-dims-v9';
   const fmt=n=>n.toFixed(1).replace('.',',');
   dim.textContent=fmt(stage.height)+' × '+fmt(stage.diameter)+' м';
   button.setAttribute('aria-label',labels[i]+', '+dim.textContent);
   img.decoding='async';
   img.hidden=false;
   img.style.visibility='hidden';
   button.prepend(img);
   button.append(dim);
  }
  function load(){
   if(!button.isConnected||button.dataset.formaGrowthCard!==key)return;
   request(T,key,factory,stage,url=>{
    if(!button.isConnected||button.dataset.formaGrowthCard!==key)return;
    const fallback=id==='willow-nana'?new URL('./assets/botanical/nana-v9-'+(i+1)+'.webp',import.meta.url).href:null;
    if(!url&&!fallback)return;
    img.src=url||fallback;img.hidden=false;img.style.visibility='';
    if(!img.parentNode)button.prepend(img);
   });
  }
  if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();load();}});observer.observe(button);}else load();
 });
}
