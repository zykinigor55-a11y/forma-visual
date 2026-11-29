// FORMA R346 | Compact stage cards. Still images only, one shared preview context.
const labels=['Молодое','Развитое','Зрелое'];
const cache=new Map(),pending=new Map();let renderer=null,timer=null;
const queue=[];let working=false;
function schedule(fn){if(typeof requestIdleCallback==='function')requestIdleCallback(fn,{timeout:1800});else setTimeout(fn,80);}
function render(T,result,stage){
 if(!result?.object)return null;
 const obj=result.object;const scene=new T.Scene();scene.background=new T.Color(0x30372f);
 scene.add(new T.HemisphereLight(0xe9efe4,0x54584a,1.9));
 const key=new T.DirectionalLight(0xfff0d5,2.3);key.position.set(-3,5,4);scene.add(key);
 const fill=new T.DirectionalLight(0xc8d8db,.6);fill.position.set(3,2,-2);scene.add(fill);
 const bounds=new T.Box3().setFromObject(obj);if(bounds.isEmpty())return null;
 const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()),span=Math.max(size.x,size.y,size.z,.1);
 // Consistent visual scale across the 3 stages; no cropping and clear silhouette.
 const scale=[.67,.85,1][stage.index];const unit=span/(scale*.78);
 obj.position.sub(center);scene.add(obj);
 const cam=new T.OrthographicCamera(-unit*.85,unit*.85,unit*.5,-unit*.5,.01,span*20);
 cam.position.set(span*2,span*.58,span*4);cam.lookAt(0,0,0);
 if(!renderer){renderer=new T.WebGLRenderer({alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(240,144,false);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;}
 renderer.render(scene,cam);
 const out=renderer.domElement.toDataURL('image/webp',.86);
 scene.remove(obj);
 return out;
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
.forma-growth-card-r346{display:flex!important;flex-direction:column;justify-content:flex-end;align-items:stretch;gap:4px!important;flex:1 1 0!important;min-width:0!important;padding:4px!important;overflow:hidden;border-radius:9px!important;background:#262b2b!important;border:1px solid #565b57!important;color:#e9e7e0!important;font-size:12px!important;line-height:1.15;white-space:nowrap!important}
.forma-growth-card-r346[aria-pressed=true],.forma-growth-card-r346.active{border-color:#c9ae85!important;box-shadow:inset 0 0 0 1px #c9ae8540;background:#39362e!important}
.forma-growth-image-r346{height:clamp(46px,7vw,78px);width:100%;object-fit:contain;border-radius:5px;display:block;background:#30372f}
.forma-growth-caption-r346{display:block;text-align:center;padding:3px 0 4px}
@media(max-width:850px){.forma-growth-image-r346{height:52px}.forma-growth-card-r346{font-size:11px!important}}
`;document.head.append(style);}
export function decorateGrowthCardsR346(T,buttons,stages,id,season,factory,variant='1'){
 ensureCSS();
 buttons.forEach((button,i)=>{
  if(button.dataset.formaGrowthCard==='1')return;
  button.dataset.formaGrowthCard='1';button.classList.add('forma-growth-card-r346');
  const span=document.createElement('span');span.className='forma-growth-caption-r346';span.textContent=labels[i];button.replaceChildren(span);button.setAttribute('aria-label',labels[i]);
  const img=document.createElement('img');img.className='forma-growth-image-r346';img.alt='';img.hidden=true;
  const key=[id,season,variant,i,stages[i].age].join('|');
  function load(){request(T,key,factory,stages[i],url=>{if(!url||!button.isConnected)return;img.src=url;img.hidden=false;button.prepend(img);});}
  if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();load();}});observer.observe(button);}else load();
 });
}
