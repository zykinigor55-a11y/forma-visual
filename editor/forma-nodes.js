(() => {
'use strict';
const KEY='forma-archviz-flow-v1';
const WIRES_KEY='forma-archviz-flow-show-links-v1';
let showWires=true;
try{showWires=localStorage.getItem(WIRES_KEY)!=='false'}catch{}
function setWiresVisible(next){if(!next)edgeClear();
 showWires=Boolean(next);
 try{localStorage.setItem(WIRES_KEY,String(showWires))}catch{}
 const button=$('#faFlowShowLinks');
 if(button){button.setAttribute('aria-pressed',String(showWires));button.textContent=showWires?'◌ Связи: вкл.':'◌ Связи: выкл.';button.title=showWires?'Скрыть линии между нодами':'Показать линии между нодами';}
 drawLines();
 status(showWires?'Связи показаны. Соединения сценария сохранены.':'Линии скрыты только на холсте. Соединения и генерация работают как прежде.');
}
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TYPES={
 source:{title:'Исходник',icon:'▧',kind:'Источник',out:'image',action:'project',text:'Скетч или CAD-скриншот'},
 exterior:{title:'Экстерьер',icon:'⌂',kind:'Рендер',input:'image',out:'image',action:'environment',text:'Дом и участок'},
 orbit:{title:'Другой ракурс',icon:'↻',kind:'Камера',input:'image',out:'image',action:'orbit',text:'Тот же участок · новая перспектива'},
 interior:{title:'Из скетча в фото',icon:'▣',kind:'Интерьер',input:'image',out:'image',action:'interior',text:'Из скетча в фото'},
 lighting:{title:'Свет / сезоны',icon:'☼',kind:'Сцена',input:'image',out:'image',action:'environment',text:'Дневной, пасмурный, вечер'},
 materials:{title:'Материалы',icon:'▤',kind:'Правки',input:'image',out:'image',action:'materials',text:'Маски и локальные изменения'},
 geometry:{title:'Контроль',icon:'⌗',kind:'Сравнение',input:'image',out:'image',action:'qa',text:'Визуальный контроль контуров'},
 upscale:{title:'FORMA Upscale',icon:'↗',kind:'2K / 4K · локально',input:'image',out:'image',action:'parameters',text:'3840 px · увеличение без AI-детализации'},
 video:{title:'Cinema / Видео',icon:'▶',kind:'Wan 2.6',input:'image',out:'video',action:'animation',text:'Камеры и движения'},
 image3d:{title:'Из фото в 3D',icon:'⬡',kind:'Интеграция',input:'image',out:'model',action:'image3d',text:'Требуется 3D API'},
 export:{title:'Экспорт',icon:'⇩',kind:'Результат',input:'any',action:'variants',text:'Файлы и галерея'}
};

const ICON_PATHS={
 source:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h5M8 15h8"/>',
 exterior:'<path d="m3 11 9-7 9 7v10H3V11Z"/><path d="M3 11h18M9 21v-7h6v7"/>',
 orbit:'<path d="M19 13a7 7 0 1 1-3-7M16 2v5h5"/><path d="M9 14l3-3 3 3"/>',
 interior:'<path d="M4 21V4h16v17M4 9h16M8 21v-6h8v6"/>',
 lighting:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
 materials:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
 geometry:'<path d="M3 3h8v8H3zM13 13h8v8h-8zM11 7h6v6M7 11v6h6"/>',
 upscale:'<path d="M7 17 17 7M9 7h8v8M3 13v8h8M13 3h8v8"/>',
 video:'<rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-3v10l-4-3"/>',
 image3d:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10"/>',
 export:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>'
};
const iconHTML=id=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON_PATHS[id]+'</svg>';

const START=[
 {id:'n1',type:'source',x:65,y:130,title:'Загрузить исходник'},
 {id:'n2',type:'exterior',x:355,y:130,title:'Создать визуализацию'},
 {id:'n3',type:'export',x:645,y:130,title:'Сохранить результат'}
];
const START_EDGES=[['n1','n2'],['n2','n3']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function project(){try{return JSON.parse(localStorage.getItem('domrender_mvp_projects_v1')||'{}').activeId||'demo'}catch{return 'demo'}}
function initial(){return {nodes:START.map(n=>({...n,options:{}})),edges:START_EDGES.map(([from,to])=>({from,to})),pan:{x:70,y:35},zoom:.75,count:3,selected:'n3'}}
let graph,modal=null,world=null,lines=null,nodeLayer=null,drag=null,pending=null,lastWireDrop=0;
let undoStack=[],redoStack=[],lastGraphJSON='',selectedEdge=null,dropPosition=null;const fingers=new Map();let pinch=null,suppressUntil=0;const locked=()=>!!(window.FORMA_NODE_ENGINE?.busy||window.FORMA_NODE_ENGINE?.preparing||window.FORMA_WORKFLOW_UI?.uploading);
const textures=new Map(),snapshots=new Map(),videoBlobs=new Map(),videoURLs=new Map();let dbPromise=null;
const HISTORY_PREFIX='forma-archviz-node-history-v1-';
function historyIndex(){try{const arr=JSON.parse(localStorage.getItem(HISTORY_PREFIX+project())||'[]');return Array.isArray(arr)?arr.filter(x=>x&&/^n\d+$/.test(x.node)&&/^[a-z0-9_:-]{1,90}$/i.test(x.key)).slice(0,300):[]}catch{return []}}
function historyFor(id){return historyIndex().filter(e=>e.node===id).slice(0,5)}
async function archiveSnapshot(id,image,db){
 if(!db)return;
 const entry={node:id,key:'h_'+id+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),time:Date.now()};
 const all=[entry,...historyIndex()],seen=all.filter(x=>x.node===id);
 const removed=seen.slice(5),remaining=all.filter(x=>!removed.some(d=>d.key===x.key));
 try{await new Promise((resolve,reject)=>{
  const tx=db.transaction('images','readwrite');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  tx.objectStore('images').put(image,mediaKey(entry.key));
 });for(const old of removed){try{const tx=db.transaction('images','readwrite');tx.objectStore('images').delete(mediaKey(old.key))}catch{}}
 localStorage.setItem(HISTORY_PREFIX+project(),JSON.stringify(remaining))}catch{status('Кадр сохранён, но версия в истории могла не сохраниться.')}
}
async function recallHistory(id,key){
 if(!historyFor(id).some(h=>h.key===key)){status('История для выбранной ноды не найдена.');return}
 const db=await mediaDB();if(!db){status('Хранилище версий недоступно.');return}
 const image=await new Promise(resolve=>{const tx=db.transaction('images','readonly');const req=tx.objectStore('images').get(mediaKey(key));req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null)});
 if(!image){status('Этот кадр больше не хранится на устройстве.');return}
 invalidateFrom(id);await setSnapshot(id,image);markFresh(id);status('Восстановлена версия ноды без AI-запроса.');
}
function mediaDB(){
 if(dbPromise)return dbPromise;
 dbPromise=new Promise(resolve=>{
  if(!('indexedDB' in window)){resolve(null);return}
  try{
   const req=indexedDB.open('forma-archviz-node-media-v1',1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('images'))req.result.createObjectStore('images')};
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);
  }catch{resolve(null)}
 });
 return dbPromise;
}
function mediaKey(id){return project()+'__'+id}
async function restoreImages(){
 const expectedProject=project(),expectedGraph=graph;
 const current=()=>project()===expectedProject&&graph===expectedGraph;
 snapshots.clear();textures.clear();videoBlobs.clear();for(const url of videoURLs.values())URL.revokeObjectURL(url);videoURLs.clear();
 const db=await mediaDB();if(!db)return;
 await Promise.all(graph.nodes.map(n=>new Promise(resolve=>{
  const tx=db.transaction('images','readonly');
  const req=tx.objectStore('images').get(mediaKey(n.id));
  req.onsuccess=()=>{if(current()&&req.result)snapshots.set(n.id,req.result);resolve()};
  req.onerror=()=>resolve();
 })));
 await Promise.all(graph.nodes.filter(n=>n.type==='video').map(n=>new Promise(resolve=>{
  const tx=db.transaction('images','readonly'),req=tx.objectStore('images').get(mediaKey(n.id)+'__video');
  req.onsuccess=()=>{if(current()&&req.result instanceof Blob){videoBlobs.set(n.id,req.result);videoURLs.set(n.id,URL.createObjectURL(req.result))}resolve()};
  req.onerror=()=>resolve();
 })));
 await Promise.all(graph.nodes.filter(n=>['materials','orbit'].includes(n.type)).map(n=>new Promise(resolve=>{const req=db.transaction('images','readonly').objectStore('images').get(mediaKey(n.id)+'__texture');req.onsuccess=()=>{if(current()&&req.result)textures.set(n.id,req.result);resolve()};req.onerror=()=>resolve()})));
 if(modal&&current())redraw();
}
async function pinImage(id){
 const target=node(id),ref=$('#afterImg');
 if(!target||!ref||!ref.src){status('Нет изображения для сохранения в эту ноду');return}
 const image=ref.currentSrc||ref.src;
 if(!image){status('Сначала создайте или выберите изображение');return}
 invalidateFrom(id);await setSnapshot(id,image);markFresh(id);
 status('Текущий кадр закреплён за нодой «'+target.title+'».');
}
async function setSnapshot(id,image){
 if(!node(id))throw Error('Нода не найдена');
 if(!/^data:image\/(?:png|jpeg|webp);base64,/i.test(image))throw Error('Для цепочки требуется изображение в PNG, JPG или WEBP');
 if(image.length>24_000_000)throw Error('Слишком большой результат для сохранения в браузере');
 if(snapshots.get(id)===image)return;
 snapshots.set(id,image);
 const db=await mediaDB();
 if(db){
  try{await new Promise((resolve,reject)=>{
   const tx=db.transaction('images','readwrite');
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
   tx.objectStore('images').put(image,mediaKey(id));
  })}catch{status('Кадр отображается, но не удалось сохранить его в памяти')}
 }
 await archiveSnapshot(id,image,db);
 redraw();
}
async function setTexture(id,image){
 if(!['materials','orbit'].includes(node(id)?.type)||!/^data:image\/(png|jpeg|webp);base64,/i.test(image))throw Error('Неверная фактура или CAD-ракурс');
 const db=await mediaDB();if(!db)throw Error('Хранилище фактур недоступно');
 await new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.objectStore('images').put(image,mediaKey(id)+'__texture')});
 textures.set(id,image);invalidateFrom(id);save();
}
async function setVideoSnapshot(id,blob){
 if(!node(id)||node(id).type!=='video')throw Error('Узел видео не найден.');
 if(!(blob instanceof Blob)||blob.size<1000||blob.size>180*1024*1024)throw Error('Недопустимый размер MP4.');
 const previous=videoURLs.get(id);if(previous)URL.revokeObjectURL(previous);
 videoBlobs.set(id,blob);videoURLs.set(id,URL.createObjectURL(blob));
 const db=await mediaDB();
 if(db){try{await new Promise((resolve,reject)=>{
  const tx=db.transaction('images','readwrite');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
  tx.objectStore('images').put(blob,mediaKey(id)+'__video');
 })}catch{status('Видео готово, но памяти браузера недостаточно. Скачайте MP4.')}}
 redraw();
}
function downloadVideo(id){
 const video=videoBlobs.get(id);if(!video){status('Сначала создайте видео.');return}
 const url=videoURLs.get(id),a=document.createElement('a');a.href=url;a.download='forma-video-'+Date.now()+'.mp4';document.body.append(a);a.click();a.remove();
}
async function deleteImage(id){
 snapshots.delete(id);textures.delete(id);videoBlobs.delete(id);if(videoURLs.has(id)){URL.revokeObjectURL(videoURLs.get(id));videoURLs.delete(id)}
 const db=await mediaDB();if(!db)return;
 try{const tx=db.transaction('images','readwrite');tx.objectStore('images').delete(mediaKey(id));tx.objectStore('images').delete(mediaKey(id)+'__video');tx.objectStore('images').delete(mediaKey(id)+'__texture')}catch{}
}
function normalizeOptions(n){
 const o=n.options||{};const aliases={environment:{suburban:'garden',mountain:'mountains',urban:'city',park:'courtyard',deciduous:'courtyard'},weather:{sunny:'clear',overcast:'cloud',partly:'cloud'},time:{noon:'day',evening:'golden',blue:'golden'},plants:{garden:'decorative',conifers:'forest',natural:'forest',ornamental:'decorative',none:'minimal'},material:{stone:'limestone'}};
 for(const [key,values] of Object.entries(aliases))if(values[o[key]])o[key]=values[o[key]];n.options=o;return n;
}
function read(){
 try{const o=JSON.parse(localStorage.getItem(KEY+'-'+project())||'null');if(o&&Array.isArray(o.nodes)&&Array.isArray(o.edges)&&o.nodes.length<=100&&o.edges.length<=180&&o.nodes.every(n=>TYPES[n.type]&&Number.isFinite(n.x)&&Number.isFinite(n.y))){for(const n of o.nodes){normalizeOptions(n);if(n.type==='lighting'&&n.title==='Синий час')n.title='Свет и погода';}return o}}catch{}
 return initial();
}
function save(viewOnly=false){
 try{
  const json=JSON.stringify(graph);
  if(!viewOnly&&lastGraphJSON&&json!==lastGraphJSON){undoStack.push(lastGraphJSON);if(undoStack.length>70)undoStack.shift();redoStack=[]}
  lastGraphJSON=json;localStorage.setItem(KEY+'-'+project(),json);
 }catch{status('Не удалось сохранить схему в браузере')}
}
function stepHistory(direction){
 const from=direction==='undo'?undoStack:redoStack,to=direction==='undo'?redoStack:undoStack;
 if(!from.length){status(direction==='undo'?'Отменять больше нечего.':'Нет действий для повтора.');return}
 to.push(JSON.stringify(graph));const count=graph.count;graph=JSON.parse(from.pop());graph.count=Math.max(count,graph.count);for(const n of graph.nodes)if(n.type!=='source')n.options={...n.options,reuse:false,needsRun:true};edgeClear();lastGraphJSON=JSON.stringify(graph);
 try{localStorage.setItem(KEY+'-'+project(),lastGraphJSON)}catch{}
 pending=null;redraw();
 status(direction==='undo'?'Последнее действие отменено.':'Действие восстановлено.');
}
function node(id){return graph.nodes.find(n=>n.id===id)}
function canLink(from,to){
 if(from===to)return false;
 const a=node(from),b=node(to);if(!a||!b||!TYPES[a.type].out||!TYPES[b.type].input)return false;
 if(TYPES[b.type].input!=='any'&&TYPES[b.type].input!==TYPES[a.type].out)return false;
 const stack=[to],seen=new Set();
 while(stack.length){const id=stack.pop();if(id===from)return false;if(seen.has(id))continue;seen.add(id);graph.edges.filter(e=>e.from===id).forEach(e=>stack.push(e.to))}
 return true;
}
function status(str){const s=$('#faFlowStatus');if(s)s.textContent=str}
// A changed input invalidates reuse of this node and every dependent stage.
// Keep historical files: only the cache eligibility changes.
function invalidateFrom(id){
 const queue=[id],seen=new Set();
 while(queue.length){
  const current=queue.shift();if(seen.has(current))continue;seen.add(current);
  const item=node(current);
  if(item&&item.type!=='source'){item.options={...(item.options||{}),reuse:false,needsRun:true}}
  graph.edges.filter(e=>e.from===current).forEach(e=>queue.push(e.to));
 }
}
function setNodeOptions(id,changes){
 const n=node(id);if(!n)return;
 const old=n.options||{};
 const changed=Object.entries(changes).some(([key,value])=>key!=='reuse'&&old[key]!==value);
 n.options={...old,...changes};
 if(changed)invalidateFrom(id);else if(changes.reuse===false&&old.reuse)graph.edges.filter(e=>e.from===id).forEach(e=>invalidateFrom(e.to));
 if(n.options.needsRun&&n.options.reuse){n.options.reuse=false;status('Настройки изменились: старый результат сохранён в истории, но его повторное использование отключено.')}
 save();
}
function markFresh(id){
 const n=node(id);if(!n)return;const reusable=['exterior','orbit','interior','lighting','materials','video'].includes(n.type);n.options={...n.options,needsRun:false,...(reusable?{reuse:true}:{})};save();redraw();
}
function redraw(){
 if(!modal)return;
 nodeLayer.replaceChildren();
 for(const n of graph.nodes){
  const t=TYPES[n.type],card=document.createElement('div');
  card.className='fa-node'+(graph.selected===n.id?' selected':'');
  card.style.left=n.x+'px';card.style.top=n.y+'px';card.dataset.node=n.id;
  card.innerHTML=`<div class="fa-node-top" data-move="${esc(n.id)}"><span class="fa-node-symbol">${iconHTML(n.type)}</span><div><small>${t.kind}</small><b>${esc(n.title||t.title)}</b></div><button type="button" data-fork="${esc(n.id)}" title="Добавить ответвление">+</button></div>
  <div class="fa-node-picture"><span>${esc(t.text)}</span>${n.type==='source'?`<button type="button" data-source-upload="${esc(n.id)}">Загрузить изображение</button>`:''}</div>
  <div class="fa-node-bottom"><button type="button" data-run-node="${esc(n.id)}" title="Запустить ветку до этой ноды">▶ Запуск</button><button type="button" data-open-step="${esc(n.id)}">⚙ Настроить</button><button type="button" data-pin="${esc(n.id)}" title="Закрепить текущий результат в ноде" aria-label="Закрепить текущий кадр">◫</button><button type="button" data-rename="${esc(n.id)}" aria-label="Переименовать ноду">✎</button></div>
  ${t.input?`<button type="button" class="fa-node-port input" data-port-in="${esc(n.id)}" aria-label="Вход"></button>`:''}
  ${t.out?`<button type="button" class="fa-node-port output ${pending===n.id?'pending':''}" data-port-out="${esc(n.id)}" aria-label="Выход"></button>`:''}`;
  nodeLayer.append(card);
  const pic=$('.fa-node-picture',card);
  if(n.type==='source'||['exterior','orbit','interior','lighting','materials','geometry','upscale','video','export'].includes(n.type)){
   const ref=n.type==='source'&&window.FORMA_ART_BRIDGE?.snapshot()?.hasSource?$('#beforeImg'):null;
   const image=snapshots.get(n.id)||(ref&&(ref.currentSrc||ref.src))||'';
   if(image){pic.style.backgroundImage='linear-gradient(0deg,#161215cc,#2119140c),url("'+String(image).replace(/["']/g,'')+'")';pic.classList.add('has-image')}
  }
 }
 for(const card of nodeLayer.querySelectorAll('.fa-node[data-node]')){
  const n=node(card.dataset.node),url=n?.type==='video'?videoURLs.get(n.id):null;
  if(url){const pic=card.querySelector('.fa-node-picture');pic.classList.add('has-video');
   pic.innerHTML='<video controls muted playsinline preload="metadata" src="'+url+'" aria-label="Готовое видео ноды"></video>';
  }
 }
 drawLines();position();
 $('#faFlowCount').textContent=graph.nodes.length+' блоков · '+graph.edges.length+' связей';
 window.FORMA_NODE_ENGINE?.onGraphDrawn?.(graph);
}
function drawLines(){
 if(!lines)return;
 lines.replaceChildren();
 if(!showWires)return;
 for(const e of graph.edges){
  const a=node(e.from),b=node(e.to);if(!a||!b)continue;
  const x=a.x+230,y=a.y+80,xx=b.x,yy=b.y+80,ctrl=Math.max(70,Math.abs(xx-x)*.47);
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d',`M${x} ${y} C${x+ctrl} ${y},${xx-ctrl} ${yy},${xx} ${yy}`);
  const active=selectedEdge?.from===e.from&&selectedEdge?.to===e.to;p.setAttribute('class','fa-flow-link'+(active?' is-selected':''));lines.append(p);const hit=p.cloneNode(false);hit.setAttribute('class','fa-flow-link-hit');hit.dataset.edgeFrom=e.from;hit.dataset.edgeTo=e.to;lines.append(hit);
 }
}
let overviewBounds=null;
function drawOverview(){const c=$('#faCanvasMap'),view=$('#faFlowViewport');if(!c||c.hidden||!view||!graph?.nodes.length)return;const g=c.getContext('2d'),w=c.width,h=c.height,v=view.getBoundingClientRect(),z=graph.zoom,visible={x:-graph.pan.x/z,y:-graph.pan.y/z,w:v.width/z,h:v.height/z};const x=Math.min(visible.x,...graph.nodes.map(n=>n.x))-50,y=Math.min(visible.y,...graph.nodes.map(n=>n.y))-50,right=Math.max(visible.x+visible.w,...graph.nodes.map(n=>n.x+230))+50,bottom=Math.max(visible.y+visible.h,...graph.nodes.map(n=>n.y+215))+50,k=Math.min((w-10)/(right-x),(h-10)/(bottom-y));const ox=(w-(right-x)*k)/2,oy=(h-(bottom-y)*k)/2;overviewBounds={x,y,k,ox,oy};const tx=n=>ox+(n-x)*k,ty=n=>oy+(n-y)*k;g.clearRect(0,0,w,h);g.fillStyle='#7e746527';g.fillRect(0,0,w,h);g.strokeStyle='#ab987b';g.lineWidth=1;for(const e of graph.edges){const a=node(e.from),b=node(e.to);if(!a||!b)continue;g.beginPath();g.moveTo(tx(a.x+230),ty(a.y+80));g.lineTo(tx(b.x),ty(b.y+80));g.stroke()}for(const n of graph.nodes){g.fillStyle=n.id===graph.selected?'#c1ab89':'#77736b';g.fillRect(tx(n.x),ty(n.y),230*k,190*k)}g.strokeStyle='#ccb796';g.lineWidth=1.5;g.strokeRect(tx(visible.x),ty(visible.y),visible.w*k,visible.h*k)}
function position(){if(world)world.style.setProperty('--fa-port-hit',Math.min(105,44/graph.zoom)+'px');if(world)world.style.transform=`translate(${graph.pan.x}px,${graph.pan.y}px) scale(${graph.zoom})`;if($('#faFlowZoom'))$('#faFlowZoom').textContent=Math.round(graph.zoom*100)+'%';drawOverview()}
function centreOnSelected(){
 const view=$('#faFlowViewport'),n=node(graph.selected)||graph.nodes[0];if(!view||!n)return;
 const box=view.getBoundingClientRect();if(box.width<1||box.height<1)return;
 graph.zoom=Math.min(.85,Math.max(.3,(box.width-32)/230),(box.height-32)/210);
 graph.pan={x:box.width/2-(n.x+115)*graph.zoom,y:box.height/2-(n.y+95)*graph.zoom};position();
}
function fitGraph(){const view=$('#faFlowViewport');if(!view||!graph.nodes.length)return;const box=view.getBoundingClientRect();if(!box.width||!box.height)return;const x=Math.min(...graph.nodes.map(n=>n.x)),y=Math.min(...graph.nodes.map(n=>n.y)),r=Math.max(...graph.nodes.map(n=>n.x+230)),b=Math.max(...graph.nodes.map(n=>n.y+215));graph.zoom=Math.max(.12,Math.min(1,(box.width-40)/(r-x),(box.height-40)/(b-y)));graph.pan={x:box.width/2-(x+r)/2*graph.zoom,y:box.height/2-(y+b)/2*graph.zoom};position();save(true)}
function zoomAt(scale,x,y){const r=$('#faFlowViewport').getBoundingClientRect(),z=graph.zoom,n=Math.max(.12,Math.min(2.5,z*scale));x-=r.left;y-=r.top;graph.pan={x:x-(x-graph.pan.x)*n/z,y:y-(y-graph.pan.y)*n/z};graph.zoom=n;position()}
function edgeClear(){selectedEdge=null;const b=$('#faFlowDelete');if(b)b.textContent='Удалить ноду'}
function edgeSelect(from,to){selectedEdge={from,to};graph.selected=null;pending=null;redraw();$('#faFlowDelete').textContent='Разорвать связь';status('Связь выбрана. Нажмите «Разорвать связь» или Delete.')}
function unlink(from,to){if(locked())return;graph.edges=graph.edges.filter(e=>e.from!==from||e.to!==to);invalidateFrom(to);edgeClear();save();redraw();status('Связь разорвана. Готовые файлы сохранены.')}
function add(type,from=null){
 if(window.FORMA_NODE_ENGINE?.busy||window.FORMA_NODE_ENGINE?.preparing){status('Дождитесь завершения обработки сценария');return;}
 if(graph.nodes.length>=100){status('Достигнут лимит 100 нод');return}
 const parent=node(from||graph.selected),id='n'+(++graph.count);
 const at=dropPosition;dropPosition=null;edgeClear();const n={id,type,x:at?at.x:parent?parent.x+265:80,y:at?at.y:parent?parent.y+210:80,title:TYPES[type].title,options:{}};
 graph.nodes.push(n);graph.selected=id;
 const source=from||parent?.id;if(source&&canLink(source,id))graph.edges.push({from:source,to:id});else if(!from&&parent?.type==='export'){const prior=graph.edges.find(e=>e.to===parent.id);if(prior&&canLink(prior.from,id)&&canLink(id,parent.id)){graph.edges=graph.edges.filter(e=>e!==prior);graph.edges.push({from:prior.from,to:id},{from:id,to:parent.id});}}
 save();redraw();if(!at)centreOnSelected();save(true);status('Нода добавлена. Соединения сохраняются на этом устройстве.');
}
function link(a,b){
 if(locked())return;if(!canLink(a,b)){status('Несовместимые данные или циклическая связь.');return}if(graph.edges.some(e=>e.from===a&&e.to===b))return;
 graph.edges=graph.edges.filter(e=>e.to!==b);
 graph.edges.push({from:a,to:b});invalidateFrom(b);pending=null;edgeClear();save();redraw();status('Соединение создано. Зависимые результаты требуют нового запуска.');
}
function remove(){
 if(locked())return;if(selectedEdge){unlink(selectedEdge.from,selectedEdge.to);return}if(!graph.selected)return;
 const id=graph.selected;graph.edges.filter(e=>e.from===id).forEach(e=>invalidateFrom(e.to));
 graph.nodes=graph.nodes.filter(n=>n.id!==id);
 graph.edges=graph.edges.filter(e=>e.from!==id&&e.to!==id);
 graph.selected=graph.nodes[0]?.id||null;pending=null;edgeClear();save();redraw();
}
function openStep(id){
 const n=node(id);if(!n)return;
 graph.selected=id;edgeClear();save(true);redraw();
 const inspector=$('#faFlowInspector');
 if(inspector){inspector.classList.add('fa-inspector-active');inspector.scrollTop=0;}
 window.FORMA_WORKFLOW_UI?.openSettings?.();status('Настройте «'+n.title+'» в окне блока.');
}
// A/B comparison uses the actual saved images attached to graph nodes.
let comparePanel=null;
const compareSlots={a:null,b:null};
function addCompare(id){
 if(!snapshots.has(id)){status('Сначала запустите узел или закрепите в нём результат.');return}
 if(compareSlots.a===id)return showCompare();
 if(!compareSlots.a)compareSlots.a=id;
 else if(!compareSlots.b)compareSlots.b=id;
 else {compareSlots.a=compareSlots.b;compareSlots.b=id}
 showCompare();
}
function showCompare(){
 if(!modal)return;
 const ids=graph.nodes.filter(n=>snapshots.has(n.id));
 if(!compareSlots.a||!snapshots.has(compareSlots.a))compareSlots.a=ids[0]?.id||null;
 if(!compareSlots.b||!snapshots.has(compareSlots.b))compareSlots.b=ids.find(n=>n.id!==compareSlots.a)?.id||null;
 comparePanel?.remove();comparePanel=document.createElement('div');
 comparePanel.className='fa-compare-backdrop';comparePanel.setAttribute('role','dialog');
 comparePanel.setAttribute('aria-modal','true');comparePanel.setAttribute('aria-label','Сравнение архитектурных кадров');
 const selector=(slot,value)=>'<select aria-label="Выберите вариант '+slot+'" data-fa-compare-choice="'+slot+'">'+
  '<option value="">Выберите кадр</option>'+ids.map(n=>'<option value="'+esc(n.id)+'"'+(value===n.id?' selected':'')+'>'+esc(n.title)+'</option>').join('')+'</select>';
 const view=(slot,id)=>'<div class="fa-compare-slot"><div class="fa-compare-slot-title"><b>ВАРИАНТ '+slot.toUpperCase()+'</b>'+selector(slot,id)+'</div>'+
 (id&&snapshots.has(id)?'<img src="'+snapshots.get(id)+'" alt="Архитектурная визуализация '+slot+'">':'<div class="fa-compare-empty">Нет выбранного кадра</div>')+'</div>';
 comparePanel.innerHTML='<div class="fa-compare-window"><header><div><small>ФОРМА / ВИЗУАЛЬНЫЙ КОНТРОЛЬ</small><h2>Сравнение A / B</h2></div><button type="button" data-fa-compare-close aria-label="Закрыть сравнение">×</button></header>'+
 (ids.length?'<div class="fa-compare-grid">'+view('a',compareSlots.a)+view('b',compareSlots.b)+'</div>':'<p class="fa-compare-empty">Выполните хотя бы один этап нодовой цепочки, чтобы сравнить полученные кадры.</p>')+
 '<footer>Сравнивайте ракурс, формы окон, кровлю, материалы, освещение и детали окружения.</footer></div>';
 document.body.append(comparePanel);
 comparePanel.addEventListener('click',e=>{if(e.target===comparePanel||e.target.closest('[data-fa-compare-close]')){comparePanel.remove();comparePanel=null}});
 comparePanel.addEventListener('change',e=>{const el=e.target.closest('[data-fa-compare-choice]');if(!el)return;compareSlots[el.dataset.faCompareChoice]=el.value||null;showCompare()});
}

function exportJSON(){
 const payload={format:'forma-archviz-node-graph',version:1,project:project(),graph};
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='forma-archviz-workflow.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
async function importJSON(file){
 if(!file||file.size>900000){status('Файл должен быть JSON размером до 900 KB');return}
 try{
  const v=JSON.parse(await file.text()),g=v.graph;
  if(v.format!=='forma-archviz-node-graph'||!Array.isArray(g?.nodes)||!Array.isArray(g?.edges)||g.nodes.length>100||g.edges.length>180)throw Error();
  const ids=new Set(g.nodes.map(n=>n.id));
  if(ids.size!==g.nodes.length||!g.nodes.every(n=>TYPES[n.type]&&/^n\d+$/.test(n.id)&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&Math.abs(n.x)<10000&&Math.abs(n.y)<10000&&String(n.title||'').length<90))throw Error();
  if(!g.edges.every(e=>ids.has(e.from)&&ids.has(e.to)))throw Error();
  graph={nodes:g.nodes.map(n=>({id:n.id,type:n.type,title:String(n.title||TYPES[n.type].title),x:n.x,y:n.y,options:{...(Array.isArray(n.options?.interiorLights)?{interiorLights:n.options.interiorLights.slice(0,8).filter(x=>x&&typeof x==='object').map(x=>Object.fromEntries(Object.entries(x).filter(([k,v])=>['profile','placement','intensity','temperature','cone'].includes(k)&&['string','number'].includes(typeof v))))}:{}),...(typeof n.options==='object'&&n.options&&!Array.isArray(n.options)?Object.fromEntries(Object.entries(n.options).filter(([k,v])=>/^(mood|room|style|lighting|zone|instruction|prompt|duration|ratio|overlay|environment|weather|season|time|plants|environmentInstructions|environmentSubtype|lens|quality|lockGeometry|preserveMaterials|changes|material|materialSource|textureName|textureScale|textureRotation|sourceName|cameraMove|target|format|orbitDirection|orbitDegrees|orbitMode)$/.test(k)&&['boolean','string'].includes(typeof v)).map(([k,v])=>[k,typeof v==='string'?v.slice(0,500):v])):{}),reuse:false,needsRun:true}})),edges:[],selected:g.nodes[0]?.id||null,pan:{x:60,y:50},zoom:.85,count:Math.max(0,...g.nodes.map(n=>Number(n.id.slice(1))))};
  graph.nodes.forEach(normalizeOptions);
  for(const e of g.edges)if(canLink(e.from,e.to)){graph.edges=graph.edges.filter(x=>x.to!==e.to);graph.edges.push({from:e.from,to:e.to})}
  pending=null;save();redraw();status('Рабочая схема загружена.');
 }catch{status('Невозможно импортировать эту схему. Нужен экспорт ФОРМА.')}
}
function arrange(){
 const indeg=new Map(graph.nodes.map(n=>[n.id,0])),depth=new Map(graph.nodes.map(n=>[n.id,0]));
 graph.edges.forEach(e=>indeg.set(e.to,(indeg.get(e.to)||0)+1));
 const queue=graph.nodes.filter(n=>indeg.get(n.id)===0).map(n=>n.id);
 for(let i=0;i<queue.length;i++){
  const id=queue[i];for(const e of graph.edges.filter(e=>e.from===id)){depth.set(e.to,Math.max(depth.get(e.to)||0,(depth.get(id)||0)+1));indeg.set(e.to,indeg.get(e.to)-1);if(indeg.get(e.to)===0)queue.push(e.to)}
 }
 const cols=new Map();
 graph.nodes.forEach(n=>{const d=depth.get(n.id)||0;if(!cols.has(d))cols.set(d,[]);cols.get(d).push(n)});
 for(const [d,ns] of cols)ns.forEach((n,i)=>{n.x=55+d*267;n.y=45+i*215});
 graph.pan={x:60,y:40};graph.zoom=.78;save();redraw();
}
function appendTemplate(kind){
 if(locked())return;
 const recipes={portfolio:[['exterior','Главный фоторендер',{},-1],['lighting','Золотой час',{time:'golden',weather:'clear'},0],['upscale','Главный кадр 4K',{target:'3840'},0],['export','Сохранить основной кадр',{},2]],seasons:[['exterior','Лето',{season:'summer',time:'day',weather:'clear'},-1],['lighting','Осень',{season:'autumn',weather:'cloud'},0],['lighting','Зима',{season:'winter',weather:'snow'},0],['lighting','Весна',{season:'spring',weather:'clear'},0]],cinema:[['exterior','Первый кадр фильма',{},-1],['video','Cinema · Wan 2.6',{},0],['export','Скачать видео',{},1]]};
 const recipe=recipes[kind];if(!recipe||graph.nodes.length+recipe.length+1>100)return;
 if(!confirm('Добавить шаблон к текущей схеме? Существующие ноды и файлы останутся. Генерация не запускается.'))return;
 let source=graph.nodes.find(n=>n.id===graph.selected&&n.type==='source')||graph.nodes.find(n=>n.type==='source');
 const baseX=Math.max(40,...graph.nodes.map(n=>n.x+320)),baseY=Math.min(100,...graph.nodes.map(n=>n.y));
 if(!source){source={id:'n'+(++graph.count),type:'source',title:'Исходник',x:baseX-300,y:baseY,options:{}};graph.nodes.push(source)}
 const made=[];for(const [i,[type,title,options,parent]] of recipe.entries()){const p=parent<0?source:made[parent];const n={id:'n'+(++graph.count),type,title,x:parent<0?baseX:p.x+280,y:baseY+i*225,options:{...options,needsRun:true,reuse:false}};graph.nodes.push(n);graph.edges.push({from:p.id,to:n.id});made.push(n)}
 graph.selected=made[0].id;edgeClear();save();redraw();fitGraph();status('Шаблон добавлен без запуска генерации.');
}
function click(e){
 if(Date.now()<suppressUntil&&e.target.closest('#faFlowViewport')){e.preventDefault();return}const b=e.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(window.FORMA_NODE_ENGINE?.busy||window.FORMA_NODE_ENGINE?.preparing){
  const mutation=['faFlowUndo','faFlowRedo','faFlowImport','faFlowDelete','faFlowArrange'].includes(b.id)||
   !!(a.addNode||a.fork||a.portOut||a.portIn||a.pin||a.rename);
  if(mutation){status('Во время AI-запроса схема заблокирована. Остановите или завершите цепочку.');return}
 }
 if(a.canvasTemplate){appendTemplate(a.canvasTemplate);$('#faFlowMoreMenu').hidden=true;$('#faFlowMore').setAttribute('aria-expanded','false');return}if(b.id==='faFlowShowLinks'){setWiresVisible(!showWires);return}
 if(b.id==='faFlowMore'){const menu=$('#faFlowMoreMenu');menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden));return}
 if(a.faFlowQuick){const action=$('#'+a.faFlowQuick);$('#faFlowMoreMenu').hidden=true;$('#faFlowMore').setAttribute('aria-expanded','false');if(action&&!action.disabled)action.click();return}
 if(b.id==='faFlowClose'){close();return}
 if(b.id==='faFlowRunChain'){window.FORMA_NODE_ENGINE?.runTo?.(graph.selected);return}
 if(b.id==='faFlowUndo'){stepHistory('undo');return}
 if(b.id==='faFlowRedo'){stepHistory('redo');return}
 if(b.id==='faFlowCompare'){showCompare();return}
 if(b.id==='faFlowStopChain'){window.FORMA_NODE_ENGINE?.stop?.();return}
 if(b.id==='faFlowExport'){exportJSON();return}
 if(b.id==='faFlowImport'){$('#faFlowFile')?.click();return}
 if(b.id==='faFlowArrange'){arrange();return}
 if(b.id==='faFlowDelete'){remove();return}
 if(b.id==='faFlowCenter'){fitGraph();return}if(b.id==='faFlowRunAll'){window.FORMA_NODE_ENGINE?.runTo?.('__all__');return}if(b.id==='faFlowDuplicate'){const n=node(graph.selected);if(!n||locked()||graph.nodes.length>=100)return;const id='n'+(++graph.count);graph.nodes.push({...n,id,x:n.x+35,y:n.y+235,options:{...n.options,reuse:false,needsRun:true}});const incoming=graph.edges.find(e=>e.to===n.id);if(incoming)graph.edges.push({from:incoming.from,to:id});graph.selected=id;edgeClear();save();redraw();return}
 if(b.id==='faFlowAddBlock'){window.FORMA_WORKFLOW_UI?.showAdd?.(graph.selected);return}
 if(b.id==='faFlowPlus'||b.id==='faFlowMinus'){const r=$('#faFlowViewport').getBoundingClientRect();zoomAt(b.id==='faFlowPlus'?1.2:1/1.2,r.left+r.width/2,r.top+r.height/2);save(true);return}
 if(a.addNode){add(a.addNode);return}
 if(a.fork){graph.selected=a.fork;save();redraw();window.FORMA_WORKFLOW_UI?.showAdd?.(a.fork);return}
 if(a.portOut){if(Date.now()-lastWireDrop<350)return;pending=a.portOut;redraw();status('Выберите вход другой ноды или нажмите Escape.');return}
 if(a.portIn){if(pending)link(pending,a.portIn);else{const edge=graph.edges.find(e=>e.to===a.portIn);if(edge)edgeSelect(edge.from,edge.to);else status('Сначала нажмите выход исходной ноды.')}return}
 if(a.runNode){window.FORMA_NODE_ENGINE?.runTo?.(a.runNode);return}
 if(a.openStep){openStep(a.openStep);return}
 if(a.pin){pinImage(a.pin);return}
 if(a.rename){const n=node(a.rename),title=prompt('Название ноды',n.title);if(title?.trim()){n.title=title.trim().slice(0,70);save();redraw()}return}
}
function down(e){
 const view=$('#faFlowViewport');if(e.pointerType==='touch'){fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size===2){if(drag?.kind==='node'){const n=node(drag.id);if(n){n.x=drag.ox;n.y=drag.oy;redraw()}}drag=null;pending=null;drawLines();const [a,b]=fingers.values(),r=view.getBoundingClientRect(),cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top;pinch={dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),z:graph.zoom,wx:(cx-graph.pan.x)/graph.zoom,wy:(cy-graph.pan.y)/graph.zoom};for(const id of fingers.keys())try{view.setPointerCapture(id)}catch{};e.preventDefault();return}if(fingers.size>2)return}
 const hit=e.target.closest('[data-edge-from]');if(hit){if(!locked())edgeSelect(hit.dataset.edgeFrom,hit.dataset.edgeTo);return}
 const out=e.target.closest('[data-port-out]'),input=e.target.closest('[data-port-in]');if(e.button!==0)return;
 if((out||input||e.target.closest('[data-move]'))&&locked())return;
 if(out||input){if(input&&pending){link(pending,input.dataset.portIn);suppressUntil=Date.now()+350;return}const incoming=input&&graph.edges.find(v=>v.to===input.dataset.portIn);if(input&&!incoming)return;drag={kind:out?'wire':'rewire',id:out?out.dataset.portOut:incoming.from,to:incoming?.to,x:e.clientX,y:e.clientY,moved:false};if(out)pending=null;view.setPointerCapture(e.pointerId);return}
 if(e.target.closest('button,video,select,textarea,input'))return;
 const head=e.target.closest('[data-move]'),n=head?node(head.dataset.move):null;edgeClear();
 if(n){graph.selected=n.id;drag={kind:'node',id:n.id,x:e.clientX,y:e.clientY,ox:n.x,oy:n.y}}
 else if(!e.target.closest('.fa-node'))drag={kind:'pan',x:e.clientX,y:e.clientY,ox:graph.pan.x,oy:graph.pan.y};
 else{graph.selected=e.target.closest('[data-node]')?.dataset.node;redraw();return}
 if(drag)view.setPointerCapture(e.pointerId);
}
function move(e){
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch){if(fingers.size<2)return;const [a,b]=fingers.values(),r=$('#faFlowViewport').getBoundingClientRect(),cx=(a.x+b.x)/2-r.left,cy=(a.y+b.y)/2-r.top;graph.zoom=Math.max(.12,Math.min(2.5,pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.dist));graph.pan={x:cx-pinch.wx*graph.zoom,y:cy-pinch.wy*graph.zoom};position();return}
 if(!drag)return;
 if(drag.kind==='wire'||drag.kind==='rewire'){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7&&!drag.moved)return;drag.moved=true;const a=node(drag.id),b=drag.to&&node(drag.to),r=$('#faFlowViewport').getBoundingClientRect();if(!a)return;
  const x=(e.clientX-r.left-graph.pan.x)/graph.zoom,y=(e.clientY-r.top-graph.pan.y)/graph.zoom,ax=b?x:a.x+230,ay=b?y:a.y+80,bx=b?b.x:x,by=b?b.y+80:y,c=Math.max(65,Math.abs(bx-ax)*.4);let ghost=lines.querySelector('.fa-flow-link-draft');if(!ghost){ghost=document.createElementNS('http://www.w3.org/2000/svg','path');ghost.setAttribute('class','fa-flow-link-draft');lines.append(ghost)}ghost.setAttribute('d','M'+ax+' '+ay+' C'+(ax+c)+' '+ay+','+(bx-c)+' '+by+','+bx+' '+by);return;
 }
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(drag.kind==='node'){const n=node(drag.id);if(!n)return;n.x=Math.round(drag.ox+dx/graph.zoom);n.y=Math.round(drag.oy+dy/graph.zoom);const el=nodeLayer.querySelector('[data-node="'+n.id+'"]');if(el){el.style.left=n.x+'px';el.style.top=n.y+'px'}drawLines();drawOverview()}
 else{graph.pan={x:drag.ox+dx,y:drag.oy+dy};position()}
}
function portNear(x,y,selector){let nearest=null,best=28;for(const p of $$(selector)){const r=p.getBoundingClientRect(),d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2);if(d<best){best=d;nearest=p}}return nearest}
function up(e){
 fingers.delete(e.pointerId);
 if(pinch){if(!fingers.size){pinch=null;save(true)}suppressUntil=Date.now()+350;return}
 if(drag?.kind==='wire'||drag?.kind==='rewire'){
  const d=drag;drag=null;drawLines();if(e.type==='pointercancel')return;lastWireDrop=Date.now();suppressUntil=Date.now()+350;
  if(d.kind==='rewire'){const port=portNear(e.clientX,e.clientY,'[data-port-out]');if(d.moved&&port)link(port.dataset.portOut,d.to);else if(!d.moved&&pending)link(pending,d.to);else edgeSelect(d.id,d.to);return}
  const port=portNear(e.clientX,e.clientY,'[data-port-in]');if(d.moved&&port){link(d.id,port.dataset.portIn);return}pending=d.id;redraw();
  if(d.moved&&!document.elementFromPoint(e.clientX,e.clientY)?.closest('.fa-node')&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#faFlowViewport')){const r=$('#faFlowViewport').getBoundingClientRect();dropPosition={x:Math.round((e.clientX-r.left-graph.pan.x)/graph.zoom),y:Math.round((e.clientY-r.top-graph.pan.y)/graph.zoom-80)};window.FORMA_WORKFLOW_UI?.showAdd?.(d.id)}else status('Выход выбран. Нажмите вход другой ноды.');return;
 }
 if(drag){const pan=drag.kind==='pan';if(e.type==='pointercancel'&&!pan){const n=node(drag.id);if(n){n.x=drag.ox;n.y=drag.oy}}save(pan);if(!pan)redraw()}drag=null;
}
function keydown(e){
 if(document.querySelector('.fa-workflow-settings[open],.fa-workflow-add[open]'))return;
 if(e.key==='Tab'&&modal){const buttons=[...modal.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex="0"]')].filter(el=>el.getClientRects().length);const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
 const editing=['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)||document.activeElement?.isContentEditable;
 if(!editing&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();window.FORMA_NODE_ENGINE?.runTo?.(graph.selected);return;}
 if(!editing&&!locked()&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();stepHistory(e.shiftKey?'redo':'undo');return}
 if(!editing&&!locked()&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();stepHistory('redo');return}
 if(e.key==='Escape'){if(pending||selectedEdge){pending=null;edgeClear();redraw()}else close()}
 if((e.key==='Delete'||e.key==='Backspace')&&!editing&&!locked()){e.preventDefault();remove();}
}
function open(){
 if(modal)return;
 graph=read();lastGraphJSON=JSON.stringify(graph);undoStack=[];redoStack=[];selectedEdge=null;dropPosition=null;fingers.clear();pinch=null;
 modal=document.createElement('div');modal.id='faFlowBackdrop';modal.className='fa-flow-backdrop';
 modal.innerHTML=`<div class="fa-flow-shell" role="dialog" aria-modal="true" aria-label="Сценарии ФОРМА">
 <div class="fa-flow-head"><div class="fa-flow-logo"><img src="assets/brand/forma-fa-mark.svg" alt="" width="29" height="29"></div><div class="fa-flow-name"><b>ФОРМА <span>/ CANVAS</span></b><small>Последовательность обработки проекта</small></div>
 <div class="fa-flow-head-actions"><button type="button" id="faFlowMore" class="fa-flow-more" aria-haspopup="menu" aria-expanded="false" title="Дополнительные действия">···</button><button type="button" id="faFlowCompare" title="Сравнение двух результатов">Сравнение A/B</button><button type="button" id="faFlowRunChain" class="fa-flow-run-main" title="Запустить ветку до выделенной ноды">▶ Запустить</button><button type="button" id="faFlowStopChain" class="fa-flow-stop-main" disabled>Стоп</button><button type="button" id="faFlowArrange">Упорядочить</button><button type="button" id="faFlowExport">Экспорт JSON</button><button type="button" id="faFlowImport">Импорт</button><input type="file" id="faFlowFile" accept=".json,application/json" hidden><button type="button" id="faFlowClose" aria-label="Закрыть">×</button></div><div id="faFlowMoreMenu" class="fa-flow-more-menu" role="menu" hidden><button type="button" id="faFlowRunAll">▶ Запустить весь сценарий</button><button type="button" id="faFlowDuplicate">Дублировать ноду</button><button type="button" data-canvas-template="portfolio">Шаблон · Портфолио</button><button type="button" data-canvas-template="seasons">Шаблон · Четыре сезона</button><button type="button" data-canvas-template="cinema">Шаблон · Cinema</button><button type="button" data-fa-flow-quick="faFlowCompare">Сравнить A/B</button><button type="button" data-fa-flow-quick="faFlowArrange">Упорядочить ноды</button><button type="button" data-fa-flow-quick="faFlowExport">Скачать схему</button><button type="button" data-fa-flow-quick="faFlowImport">Импортировать схему</button><button type="button" data-fa-flow-quick="faFlowStopChain">Остановить генерацию</button></div></div>
 <div class="fa-flow-main"><aside class="fa-flow-sidebar"><h3>Блоки сценария</h3><small>Выберите задачу и добавьте её в цепочку</small><div class="fa-flow-palette-toolbar"><label for="faFlowGroup">Категория</label><select id="faFlowGroup" aria-label="Категория блоков"><option value="all">Все инструменты</option><option value="render">Визуализация</option><option value="edit">Обработка</option><option value="output">Результат</option></select></div><div id="faFlowPalette"></div><div class="fa-flow-note"><b>Как работать</b><p>Добавьте операцию и соедините её вход с выходом предыдущей. Один исходник может запускать несколько веток.</p><small>Нажмите «Настроить» у блока. Готовый кадр передаётся следующему по связи. Новые AI-этапы оплачиваются отдельно после подтверждения.</small></div></aside>
 <section class="fa-flow-center"><div class="fa-flow-controls"><span id="faFlowCount">0 нод</span><div><button type="button" id="faFlowAddBlock">＋ Добавить блок</button><button type="button" id="faFlowShowLinks" class="fa-flow-wires-toggle" aria-pressed="true" title="Показать или скрыть линии связи между нодами">◌ Связи: вкл.</button><button type="button" id="faFlowUndo" title="Отменить Ctrl+Z" aria-label="Отменить действие">↶</button><button type="button" id="faFlowRedo" title="Повторить Ctrl+Shift+Z" aria-label="Повторить действие">↷</button><button id="faFlowMinus" type="button">−</button><span id="faFlowZoom">75%</span><button id="faFlowPlus" type="button">+</button><button id="faFlowCenter" type="button">Весь граф</button></div></div>
 <div id="faFlowViewport" class="fa-flow-viewport" tabindex="0"><div id="faFlowWorld" class="fa-flow-world"><svg id="faFlowLines" width="2600" height="2100" xmlns="http://www.w3.org/2000/svg"></svg><div id="faFlowNodes"></div></div><div class="fa-canvas-overview"><button type="button" id="faCanvasMapToggle" aria-label="Мини-карта" aria-expanded="false">▦</button><canvas id="faCanvasMap" width="160" height="100" hidden aria-label="Мини-карта сценария"></canvas></div></div>
 <div class="fa-flow-bottom"><span id="faFlowStatus" role="status">Загрузите исходник → настройте обработку → запустите сценарий.</span><button type="button" id="faFlowDelete">Удалить ноду</button></div></section><aside class="fa-flow-inspector" id="faFlowInspector"><div class="fa-inspector-header"><small>ФОРМА / ПАРАМЕТРЫ</small><h3 id="faFlowInspectorTitle">Выберите этап</h3><p>Параметры, история и готовые результаты остаются на рабочем холсте.</p></div><div id="faFlowNodeSettings" class="fa-flow-node-settings" aria-label="Настройки выбранного этапа"></div></aside></div></div>`;
 document.body.append(modal);
 const wiresButton=$('#faFlowShowLinks');if(wiresButton){wiresButton.setAttribute('aria-pressed',String(showWires));wiresButton.textContent=showWires?'◌ Связи: вкл.':'◌ Связи: выкл.';}
 const app=$('#app');if(app)app.inert=true;document.body.classList.add('fa-flow-is-open');world=$('#faFlowWorld');lines=$('#faFlowLines');nodeLayer=$('#faFlowNodes');
 const palette=$('#faFlowPalette');
 for(const [id,t] of Object.entries(TYPES)){
  const b=document.createElement('button');b.type='button';b.dataset.addNode=id;b.dataset.group=({source:'render',exterior:'render',interior:'render',lighting:'render',materials:'edit',geometry:'edit',upscale:'edit',video:'output',image3d:'output',export:'output'})[id]||'render';b.innerHTML='<i>'+iconHTML(id)+'</i><span><b>'+esc(t.title)+'</b><small>'+esc(t.kind)+'</small></span><strong>+</strong>';if(id==='image3d'){b.classList.add('fa-flow-not-ready');b.disabled=true;b.title='3D-модель пока недоступна: требуется отдельный API'}palette.append(b);
 }
 $('#faFlowGroup')?.addEventListener('change',e=>filterPalette(e.target.value));
 modal.addEventListener('click',click);
 modal.addEventListener('pointerdown',e=>{if(e.target===modal)close()});
 const viewport=$('#faFlowViewport');
 const overview=$('.fa-canvas-overview'),map=$('#faCanvasMap'),toggle=$('#faCanvasMapToggle');overview.addEventListener('pointerdown',e=>e.stopPropagation());overview.addEventListener('pointerup',e=>e.stopPropagation());toggle.addEventListener('click',e=>{e.stopPropagation();map.hidden=!map.hidden;toggle.setAttribute('aria-expanded',String(!map.hidden));drawOverview()});map.addEventListener('click',e=>{const q=overviewBounds,r=map.getBoundingClientRect();if(!q||!r.width||!r.height)return;const x=q.x+((e.clientX-r.left)*map.width/r.width-q.ox)/q.k,y=q.y+((e.clientY-r.top)*map.height/r.height-q.oy)/q.k;graph.pan={x:viewport.clientWidth/2-x*graph.zoom,y:viewport.clientHeight/2-y*graph.zoom};position();save(true)});if(innerWidth>850){map.hidden=false;toggle.setAttribute('aria-expanded','true')}
 viewport.addEventListener('pointerdown',down);viewport.addEventListener('pointermove',move);
 viewport.addEventListener('pointerup',up);viewport.addEventListener('pointercancel',up);viewport.addEventListener('wheel',e=>{if(e.target.closest('input,select,textarea,video'))return;e.preventDefault();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY);save(true)},{passive:false});
 $('#faFlowFile').addEventListener('change',e=>{importJSON(e.target.files?.[0]);e.target.value=''});
 document.addEventListener('keydown',keydown);
 redraw();requestAnimationFrame(fitGraph);restoreImages();$('#faFlowViewport')?.focus({preventScroll:true});
 window.FORMA_NODE_ENGINE?.onOpen?.();
}

 function filterPalette(value){
  const root=$('#faFlowPalette');if(!root)return;
  for(const btn of root.querySelectorAll('[data-add-node]')){
   btn.hidden=value!=='all'&&btn.dataset.group!==value;
  }
 }
 function openFor(type='exterior'){
  if(!TYPES[type])type='exterior';
  open();
  const found=graph.nodes.find(n=>n.type===type);
  if(found){graph.selected=found.id;redraw();status('Выбран инструмент «'+TYPES[type].title+'». Все настройки — в панели параметров.');}
  else {const previous=graph.nodes.find(n=>n.type==='source')?.id||null;add(type,previous);}
  $('#faFlowInspector')?.scrollTo?.({top:0,behavior:'instant'});
 }

function openAndAdd(type){
 if(!TYPES[type])return;
 open();
 const previous=graph.selected;
 add(type,previous);
 status('Добавлен инструмент «'+TYPES[type].title+'». '+(graph.edges.some(e=>e.from===previous&&e.to===graph.selected)?'Нода автоматически соединена с выбранным этапом.':'Соедините вход новой ноды с совместимым выходом.'));
}
function close(){if(!modal)return;window.FORMA_WORKFLOW_UI?.closeSettings?.();comparePanel?.remove();comparePanel=null;window.FORMA_NODE_ENGINE?.onClose?.();save();modal.remove();modal=world=lines=nodeLayer=null;drag=pending=null;document.body.classList.remove('fa-flow-is-open');const app=$('#app');if(app)app.inert=false;document.removeEventListener('keydown',keydown)}
function init(){
 const actions=$('.forma-context-actions');
 if(actions){
  const b=document.createElement('button');b.type='button';b.className='forma-mini-btn fa-flow-launch';b.innerHTML='⬡ Ноды';b.addEventListener('click',open);
  const c=actions.querySelector('[data-studio-action="commands"]');if(c)actions.insertBefore(b,c);else actions.append(b);
 }
 const nav=$('.rail-nav');
 if(nav){
  const b=document.createElement('button');b.type='button';b.className='rail-btn fa-flow-rail';
  b.innerHTML='<svg class="ico"><use href="#i-layer"/></svg><span class="rail-name">Сценарии</span>';b.title='Сценарии обработки';b.setAttribute('aria-label',b.title);
  b.addEventListener('click',open);nav.append(b);
  import('./forma-premium-icons.js').then(({premiumIcon})=>{
   const icon=b.querySelector('svg.ico,svg.forma-premium-icon');
   if(icon&&b.isConnected)icon.outerHTML=premiumIcon('nodes').replace('class="lp-3d-icon forma-premium-icon"','class="lp-3d-icon forma-premium-icon" data-forma-rev="main-atelier-v2"');
  }).catch(error=>console.warn('Scenario rail SVG enhancement unavailable',error));
 }
 const mobile=$('.mobile-nav');
 if(mobile){
  const b=document.createElement('button');b.type='button';b.innerHTML='<svg class="ico"><use href="#i-layer"/></svg><span>Ноды</span>';
  b.className='fa-flow-mobile';b.addEventListener('click',open);mobile.append(b);
 }
 window.FORMA_NODES={open,openAndAdd,openFor,close,add,link,openStep,graph:()=>graph, getNode:id=>node(id),setOptions:setNodeOptions,markFresh,invalidateFrom, getTexture:id=>textures.get(id)||null,setTexture,getSnapshot:id=>snapshots.get(id)||null,setSnapshot,getVideoURL:id=>videoURLs.get(id)||null,getVideoBlob:id=>videoBlobs.get(id)||null,setVideoSnapshot,downloadVideo,restoreImages,historyFor,recallHistory,save,redraw,showStatus:status,clearDrop:()=>{dropPosition=null},addCompare,showCompare,isOpen:()=>!!modal};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();