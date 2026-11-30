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
 key.shadow.radius=2;
 const ground=new T.Mesh(new T.PlaneGeometry(view*3,view*3),new T.ShadowMaterial({opacity:.26}));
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
 const width=368,height=280,aspect=width/height;
 const scale=[.67,.86,1][stage.index];
 const view=Math.max(size.y*1.06,Math.hypot(size.x*.88,size.z*.47)/aspect)/(scale*.91);
 const scene=new T.Scene();
 scene.add(new T.HemisphereLight(0xf0ebdf,0x686d59,2.0));
 const key=new T.DirectionalLight(0xffebca,3.1);
 key.position.set(-2.6,7.5,3).multiplyScalar(view);
 scene.add(key);
 addShadowFloor(T,scene,key,view);
 const rim=new T.DirectionalLight(0xe2e9d7,1.4);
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

 // Thuja R04: approved procedural artwork only. Never mutates the scene model.
 const thujaArtworkCache=new Map();
 function thujaArtworkR04(index){
  if(thujaArtworkCache.has(index))return thujaArtworkCache.get(index);
  const c=document.createElement('canvas');c.width=460;c.height=350;
  const g=c.getContext('2d'),cx=230,base=333,H=[99,221,308][index],W=[60,124,184][index];
  let seed=942+index*19;
  const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  g.save();g.translate(cx,base);g.scale(1,.085);
  const sh=g.createRadialGradient(0,0,1,0,0,W*.8);
  sh.addColorStop(0,'#0e150fb0');sh.addColorStop(.5,'#10171080');sh.addColorStop(1,'#10171000');
  g.fillStyle=sh;g.beginPath();g.arc(0,0,W*.8,0,Math.PI*2);g.fill();g.restore();
  g.lineWidth=W*.035;g.strokeStyle='#655443';g.beginPath();g.moveTo(cx,base);g.lineTo(cx,base-H*.88);g.stroke();
  const sprays=[];
  for(let j=0;j<1700;j++){
   const t=r()*.97,a=r()*Math.PI*2,profile=Math.pow(1-t,.76)*Math.min(1,.57+t*6);
   const layer=.92+.07*Math.sin(t*68+a*2)+.045*Math.sin(a*7+t*29);
   const depth=(.27+.73*Math.sqrt(r()))*profile*layer,xx=Math.cos(a)*depth,zz=Math.sin(a)*depth;
   const light=Math.max(0,Math.min(1,.48-.43*Math.cos(a)+.22*Math.sin(a)+.11*t)),outer=.68+.32*depth/Math.max(.01,profile);
   const k=light*outer*(.88+.12*r());
   sprays.push({x:cx+xx*W*.49,y:base-H*(.035+.95*t)+zz*W*.12,z:zz,a,k,len:H*(.038+.042*r())*(.55+.45*profile),tilt:(r()-.5)*.8});
  }
  sprays.sort((a,b)=>a.z-b.z);
  const color=(k,v=0)=>'rgb('+Math.round(22+66*k+23*k*k+v)+','+Math.round(35+83*k+v)+','+Math.round(25+47*k+v*.6)+')';
  function twig(x,y,dx,dy,len,k){
   g.strokeStyle=color(k,-5);g.lineWidth=Math.max(.35,H*.0017);g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*len,y+dy*len);g.stroke();
   const n=6+Math.floor(r()*3);
   for(let m=0;m<n;m++){
    const t=m/n,px=x+dx*len*t,py=y+dy*len*t,s=len*.18*(1-t*.58);
    for(const side of [-1,1]){
     const wx=-dy*side,wy=dx*side,q=Math.min(1,k*(.85+.25*r()));
     g.fillStyle=color(q,2);g.beginPath();g.moveTo(px-dx*s*.5,py-dy*s*.5);
     g.quadraticCurveTo(px+wx*s*.62,py+wy*s*.62,px+dx*s*1.7+wx*s*.36,py+dy*s*1.7+wy*s*.36);
     g.quadraticCurveTo(px+dx*s*.65,py+dy*s*.65,px-dx*s*.5,py-dy*s*.5);g.fill();
    }
   }
  }
  for(const p of sprays){
   const angle=-Math.PI/2+Math.cos(p.a)*(.40+.68*r())+p.tilt,ux=Math.cos(angle),uy=Math.sin(angle),L=p.len;
   const ox=p.x-ux*L*.45,oy=p.y-uy*L*.45;
   g.strokeStyle=color(p.k,-9);g.lineWidth=Math.max(.5,H*.002);g.beginPath();g.moveTo(ox,oy);g.lineTo(ox+ux*L,oy+uy*L);g.stroke();
   for(let n=0;n<4;n++){
    const t=.14+n*.17;
    for(const side of [-1,1]){
     const a=angle+side*(.75-n*.09);twig(ox+ux*L*t,oy+uy*L*t,Math.cos(a),Math.sin(a),L*(.58-n*.09),p.k*(.91+.12*r()));
    }
   }
   twig(ox+ux*L*.35,oy+uy*L*.35,ux,uy,L*.68,p.k);
  }
  const url=c.toDataURL('image/webp',.92);thujaArtworkCache.set(index,url);return url;
 }

export function decorateGrowthCardsR346(T,buttons,stages,id,season,factory,variant='1'){
 ensureCSS();
 buttons.forEach((button,i)=>{
  const stage=stages[i];
  const key=[id,season,variant,i,stage.age].join('|');
  if(button.dataset.formaGrowthCard===key)return;
  button.dataset.formaGrowthCard=key;button.classList.add('forma-growth-card-r346');
  const span=document.createElement('span');span.className='forma-growth-caption-r346';span.textContent=labels[i];button.replaceChildren(span);button.setAttribute('aria-label',labels[i]);
  const img=document.createElement('img');img.className='forma-growth-image-r346';img.alt='';img.hidden=true;
  if(id==='thuja-smaragd'){
   button.classList.add('forma-botanical-v9');
   img.decoding='async';
   // Dimensions come from the existing age profile (5, 15, 45 years), not the illustrative R04 board.
   const age=stages[i].age,t=age<=15?(age-3)/12:(age-15)/45;
   const h=age<=15?.65+2.65*t:3.3+3.2*t,d=age<=15?.34+.91*t:1.25+1.2*t;
   const fmt=n=>n.toFixed(1).replace('.',',');
   const dim=document.createElement('span');dim.className='forma-growth-dims-v9';dim.textContent=fmt(h)+' × '+fmt(d)+' м';
   button.prepend(img);button.append(dim);
   // Reserve card space immediately; build the approved artwork lazily and cache it.
   img.hidden=false;img.style.visibility='hidden';
   const load=()=>{try{img.src=thujaArtworkR04(i);img.style.visibility='';}catch(err){console.warn('FORMA thuja card:',err);img.hidden=true;}};
   if(thujaArtworkCache.has(i))load();else if(typeof IntersectionObserver==='function'){
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();schedule(load);}});observer.observe(button);
   }else schedule(load);
   return;
  }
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
