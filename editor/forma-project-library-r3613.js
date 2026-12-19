import {databaseProjectIds,readProjectRecord,writeProjectRecord,readProjectTrash,setProjectTrash} from './forma-project-storage.js';
const P='forma-landscape-masterplan-v1-',W='house11-white-light-r1',S='forma-alpha-storm-r3613',E='forma-alpha-evening-r3613',I='iowa-premium-garden-r1';
export const validId=id=>typeof id==='string'&&/^[a-z0-9-]{1,75}$/i.test(id);
const demos=[['project-silent-terrace-r8','SILENT TERRACE R8','Осенний лес, ручей, четыре камеры · импорт GLB','▤'],[W,'Белый дом','Основная сцена','⌂'],[I,'02 · АЙОВА · Architectural Photo R18','Кирпичный дом, лесной сад, 15 камер','▤'],[S,'АЛЬФА · Шторм','Море, скалы, дождь, молнии','ϟ'],[E,'АЛЬФА · Вечер','Туи, самшиты, гирлянды','✦']];
export async function iowaModelAvailable(){
 try{const p=JSON.parse(localStorage.getItem(P+I)||'null');if(p?.house?.modelKey!=='import-iowa-graphite-r1')return false;
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('FORMA_LANDSCAPE_MODELS_V1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('models'))r.result.createObjectStore('models')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Database blocked'));});
 try{return await new Promise((resolve,reject)=>{const r=db.transaction('models','readonly').objectStore('models').get(I+':import-iowa-graphite-r1');r.onsuccess=()=>{const value=r.result,bytes=value instanceof ArrayBuffer?value:value?.bytes;resolve(bytes instanceof ArrayBuffer&&bytes.byteLength>20)};r.onerror=()=>reject(r.error)})}finally{db.close();}
 }catch{return false}
}
export function iowaRestoreUrl(){return new URL('forma-iowa-premium-import.html?v=1741',location.href).href}
function href(id){const u=new URL(id===W?'forma-house11-projects-r5.html':'forma-landscape-projects-r5.html',location.href);u.searchParams.set('direct','1');u.searchParams.set('v',id==='project-silent-terrace-r8'?'silent-r8-50mb-r2':'projects-r6-20261207');if(id!==W)u.searchParams.set('pid',id);if(id===I)u.searchParams.set('house11Lab','0');return u.href}
export function seed(id,fresh,grid){
 if(id!==S&&id!==E)return null;
 const storm=id===S,d=fresh();d.title=storm?'АЛЬФА · Шторм':'АЛЬФА · Вечер';d.site={width:46,height:50,orientation:0,boundary:null};d.house={...d.house,x:25,y:24,width:8,height:10,archStyle:'alpha',modelKey:null,roof:'gable',roofRise:6.3,roofColor:'#353b3d',rotation:storm?90:0,garland:{enabled:!storm,type:'retro',temperature:'warm',brightness:85,placement:'perimeter'}};d.buildings=[];
 d.atmosphere={...d.atmosphere,time:storm?'evening':'blue-hour',season:'summer',weather:storm?'rain':'sunny',effects:{...d.atmosphere.effects,rainIntensity:storm?85:0,surfaceWetness:storm?90:0,puddles:storm?55:0,rainMist:storm?40:0},interior:{lightsEnabled:true,autoWeather:false,visibility:'partial',brightness:70,temperature:'warm',windowGlow:55}};
 d.lawn={profile:storm?'meadow':'formal',height:65,density:90,pressed:30,flowers:0};
 const objects=[],extras=[],add=(catalogId,x,y,height,diameter,more={})=>objects.push({id:'demo-'+objects.length,catalogId,x,y,height,diameter,rotation:objects.length*37%360,...more}),path=(points,width)=>objects.push({id:'path-'+objects.length,catalogId:'concrete-pavers',points:points.map(([x,y])=>({x,y})),width});
 let terrain=[];
 if(storm){extras.push({id:'storm-sea',type:'sea',x:9,y:0,rotation:0,points:[{x:9,y:0},{x:9,y:50}],basin:{kind:'sea',side:'right',level:-1.2,depth:5,bankHeight:2.8,beachWidth:6,influence:4,bank:'rock',waves:90,speed:75,foam:90}});
 terrain=Array.from({length:(grid+1)**2},(_,i)=>Math.round(360*Math.max(0,Math.min(1,(i%(grid+1)*46/grid-11)/9)))/100);
 for(let i=0;i<9;i++){const x=11.8+i*.9;extras.push({id:'storm-step-'+i,type:'primitive-box',x,y:24,rotation:0,width:1.03,depth:2.1,elevation:.17,thickness:.42,lawn:'none'});if(i%3===1)add('square-bollard',x,25.6,.82,.15,{brightness:1.7,kelvin:2700})}path([[20,24],[21,24]],2.1);for(let i=0;i<11;i++)add('granite-boulder',12+i%3*2.1,7+i*3.3,1.1+i%3*.4,2.2+i%4*.45);add('pine',35,14,8,5);add('pine',38,31,7,4.5);add('juniper',29,33,.7,2);
 }else{path([[25,29],[25,39],[35,39]],1.8);path([[25,34],[17,34],[17,29]],1.3);for(let i=0;i<6;i++){add('thuja-smaragd',8+i*5,7,3.1,1.3);add('boxwood',22.8,30+i*1.6,.75,1.1);add('boxwood',27.2,30+i*1.6,.75,1.1)}for(let i=0;i<3;i++)add('bollard',26.5,31+i*3,.83,.16,{brightness:1.6,kelvin:2700});add('hydrangea',17,29,1.1,1.6);add('hydrangea',33,29,1.1,1.6);add('oak',38,12,10,7)}
 d.objects=objects;return {project:d,extras,terrain,live:storm?{storm:true,lightning:true,lightningPower:85,lightningFrequency:70,cloudDarkness:90,cloudSpeed:65,waterDensity:18}:null,solar:storm?{azimuth:290,elevation:8,strength:.5,softness:4}:{azimuth:285,elevation:-5,strength:.6,softness:3},ambient:{globalFill:storm?24:35,clouds:storm?96:22,cloudDensity:storm?90:28},panorama:storm?{near:{type:'off'},far:{type:'off'}}:null};
}
export function cameras(id){return (id===S?[['С моря · общий',[-19,10,7],[1,5,-1],49],['Берег и ступени',[-12,3.8,4],[-5,2,-1],48],['Дом над морем',[-10,6,-12],[2,5,-1],44]]:id===E?[['Вечер · общий',[13,4,18],[2,2,-1],48],['Дорожка и свет',[2,1.25,12],[2,1.1,4],35],['Самшит · макро',[-1.8,.85,9],[-.2,.55,8],25],['Гирлянда · детали',[6,4.8,7],[2,4,-1],30]]:[]).map(([name,position,target,fov],i)=>({id:'demo-camera-'+i,name,position,target,fov,zoom:1,aspect:'16:9',lens:18/((16/9)*Math.tan(fov*Math.PI/360))}))}

// Terrain grids are too large for the Web Storage quota. Keep exact arrays in IndexedDB.
const TERRAIN_PREFIX='forma-landscape-3d-terrain-v1-';
let terrainDbPromise;
const terrainPending=new Map();
function terrainDb(){
 if(!terrainDbPromise)terrainDbPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open('FORMA_PROJECT_TERRAIN_V1',1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('terrain'))req.result.createObjectStore('terrain')};
  req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();terrainDbPromise=null};resolve(req.result)};
  req.onerror=()=>reject(req.error||Error('IndexedDB недоступна'));
  req.onblocked=()=>reject(Error('Хранилище заблокировано другой вкладкой'));
 }).catch(e=>{terrainDbPromise=null;throw e});
 return terrainDbPromise;
}
async function terrainTransaction(mode,operation){
 const db=await terrainDb();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('terrain',mode),req=operation(tx.objectStore('terrain'));
  tx.oncomplete=()=>resolve(req.result);
  tx.onerror=tx.onabort=()=>reject(tx.error||req.error||Error('Не удалось сохранить рельеф'));
 });
}
export async function readProjectTerrain(key){
 const raw=localStorage.getItem(key);
 if(raw!==null){
  const data=JSON.parse(raw);if(!Array.isArray(data))throw Error('Некорректный формат рельефа');
  // Only discard the legacy copy after a committed, exact replacement.
  try{await terrainTransaction('readwrite',s=>s.put(data,key));if(localStorage.getItem(key)===raw)localStorage.removeItem(key)}catch(e){console.warn('Terrain migration retained original',e)}
  return data;
 }
 const data=await terrainTransaction('readonly',s=>s.get(key));
 return Array.isArray(data)?data:[];
}
export async function migrateProjectTerrains(){
 const keys=[];
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(TERRAIN_PREFIX)&&validId(k.slice(TERRAIN_PREFIX.length)))keys.push(k)}
 for(const key of keys){
  try{await readProjectTerrain(key)}catch(e){console.warn('Legacy terrain kept',key,e)}
 }
}
export function queueProjectTerrain(key,values){
 const snapshot=Array.from(values);
 const previous=terrainPending.get(key)||Promise.resolve();
 const next=previous.catch(()=>{}).then(async()=>{
  const raw=localStorage.getItem(key);
  try{await terrainTransaction('readwrite',s=>s.put(snapshot,key));if(raw!==null&&localStorage.getItem(key)===raw)localStorage.removeItem(key)}
  catch(e){try{localStorage.setItem(key,JSON.stringify(snapshot))}catch(f){throw Error('Не удалось записать рельеф в IndexedDB или localStorage: '+(e?.message||e)+'; '+(f?.message||f))}}
 });
 terrainPending.set(key,next);next.catch(()=>{});return next;
}
export async function flushProjectTerrain(key){
 let current;do{current=terrainPending.get(key);if(current)await current}while(terrainPending.get(key)!==current);
}
export function installLibrary(dialog,{pid,saveCurrent,fresh}){
 const q=s=>dialog.querySelector(s),actions=q('[data-action="json"]')?.parentElement;
 if(!actions)return;
 const list=document.createElement('section'),tools=document.createElement('details');
 list.style.cssText='display:grid;gap:9px;min-width:0';
 tools.innerHTML='<summary>Импорт и экспорт</summary>';
 tools.style.cssText='border:1px solid #615b52;border-radius:8px;padding:10px';
 const saveButton=q('[data-action="save"]');
 for(const a of [...actions.children]){
  if(a.tagName==='SMALL'||a.tagName==='HR'){a.remove();continue}
  if(a===saveButton){a.textContent='Сохранить в браузере';continue}
  if(a.dataset.action==='json')a.textContent='Импортировать файл JSON';
  a.style.cssText='display:block;width:100%;margin-top:8px';tools.append(a);
 }
 actions.prepend(list);actions.append(tools);
 dialog.style.width='min(560px,calc(100vw - 24px))';
 dialog.style.maxHeight='85dvh';
 const heading=dialog.querySelector('strong');if(heading)heading.textContent='Мои проекты';
 const notice=document.createElement('p');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');notice.style.cssText='display:none;position:sticky;top:0;z-index:5;margin:0 0 10px;padding:12px;background:#382f27;border:1px solid #bdab90;border-radius:8px;color:#ffdfb5;overflow-wrap:anywhere;font-size:14px';dialog.insertBefore(notice,actions);const message=t=>{notice.textContent=t||'';notice.style.display=t?'block':'none';const p=q('[data-status]');if(p)p.textContent=t||''};
 const label=t=>{const e=document.createElement('small');e.textContent=t;e.style.cssText='color:#b8ae9b;letter-spacing:.08em;font-size:11px;padding-top:8px';return e};
 let busy=false;
 const button=(title,fn,primary=false)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.style.cssText='min-height:40px;cursor:pointer;white-space:normal;border:1px solid #766e60;border-radius:8px;padding:8px 11px;background:'+(primary?'#d1b58d':'#303335')+';color:'+(primary?'#222527':'#eee8df');b.addEventListener('click',async()=>{if(busy||b.disabled)return;busy=true;b.disabled=true;try{await fn()}catch(e){message(e?.message||String(e))}finally{busy=false;b.disabled=false}});return b};
 if(saveButton)saveButton.onclick=async()=>{if(busy)return;busy=true;saveButton.disabled=true;try{if(await saveBefore())message(document.getElementById('status')?.textContent||'Сохранено в этом браузере.')}finally{busy=false;saveButton.disabled=false}};
 const protect=id=>demos.some(d=>d[0]===id);
 const saveBefore=async()=>{try{message('Сохраняем текущую сцену…');if(await saveCurrent())return true;const reason=document.getElementById('status')?.textContent||'Сохранение не выполнено';message(reason+' · Текущая сцена не закрыта.');return false}catch(e){message('Ошибка сохранения: '+(e?.message||e));return false}};
 async function go(id){
  if(id===pid){dialog.close();return}
  if(!await saveBefore())return;
  if(id===I){message('Проверка модели Айовы…');if(!await iowaModelAvailable()){location.assign(iowaRestoreUrl());return}}
  location.assign(href(id));
 }
 async function savedRows(){
  const ids=new Set(await databaseProjectIds().catch(()=>[]));
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(k?.startsWith(P))ids.add(k.slice(P.length));
  }
  const rows=await Promise.all([...ids].filter(id=>validId(id)&&!protect(id)&&!/isolated|material-lab|tree-test/.test(id)).map(async id=>{
   try{
    const raw=await readProjectRecord(id).catch(()=>localStorage.getItem(P+id));
    const p=JSON.parse(raw);
    if(p?.site&&p?.house&&Array.isArray(p.objects))return [id,String(p.title||'Проект'),'Сохранённая сцена','▤'];
   }catch{}
   return null;
  }));
  return rows.filter(Boolean).sort((a,b)=>a[1].localeCompare(b[1],'ru'));
 }
 function row([id,name,desc,icon],deleted=false){
  const box=document.createElement('div');box.style.cssText='display:grid;gap:8px;padding:11px;background:#303335;color:#eee8df;border:1px solid '+(id===pid?'#d1b58d':'#615b52')+';border-radius:9px';
  const header=document.createElement('div');header.style.cssText='display:flex;align-items:center;gap:10px;min-width:0';
  const i=document.createElement('span');i.textContent=icon||'⌂';i.style.cssText='display:grid;place-items:center;width:36px;height:36px;flex:none;background:#222527;border-radius:8px;color:#d1b58d;font-size:20px';
  const c=document.createElement('span'),n=document.createElement('b'),d=document.createElement('small');c.style.cssText='display:grid;gap:4px;min-width:0;overflow-wrap:anywhere';n.textContent=name;d.textContent=deleted?'В корзине':(id===pid?'Текущий · ':'')+desc;d.style.color='#b9b2a6';c.append(n,d);header.append(i,c);box.append(header);
  const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
  if(deleted){bar.append(button('Восстановить',async()=>{await setProjectTrash(id,null);await fill();message('Проект восстановлен.')}));}
  else{
   bar.append(button(id===pid?'Продолжить':'Открыть',()=>go(id),id===pid));
   if(!protect(id)){
    bar.append(button('Переименовать',async()=>{
     const value=prompt('Новое название проекта',name);if(!value?.trim())return;
     const title=value.trim().slice(0,75);
     if(id===pid){const input=document.getElementById('projectName');if(!input)throw Error('Поле названия не найдено');const prev=input.value;input.value=title;if(!await saveBefore()){input.value=prev;return}}
     else{const p=JSON.parse(await readProjectRecord(id));if(!p)throw Error('Проект не найден');p.title=title;await writeProjectRecord(id,p)}
     await fill();message('Название сохранено.');
    }));
    const del=button('Удалить',async()=>{
     if(!confirm('Переместить проект «'+name+'» в корзину? Его можно будет восстановить.'))return;
     if(id===pid&&!await saveBefore())return;
     await setProjectTrash(id,{name,deletedAt:Date.now()});
     if(id===pid){location.assign(href(W));return}
     await fill();message('Проект перемещён в корзину.');
    });del.style.color='#f2b5ad';bar.append(del);
   }
  }
  box.append(bar);return box;
 }
 let fillVersion=0;
 async function fill(){
  const version=++fillVersion;
  list.replaceChildren();
  const create=document.createElement('div');create.style.cssText='display:grid;gap:8px;padding:12px;border:1px solid #8d7d64;border-radius:10px';
  const title=document.createElement('b');title.textContent='Создать новый проект';
  const name=document.createElement('input');name.type='text';name.placeholder='Название проекта';name.maxLength=75;name.setAttribute('aria-label','Название нового проекта');name.style.cssText='width:100%;box-sizing:border-box;min-height:42px;padding:10px;border-radius:8px;border:1px solid #766e60;background:#222527;color:#eee8df';
  const add=button('＋ Создать проект',async()=>{
   const title=name.value.trim()||'Новый проект';
   message('Сохраняем текущую сцену…');
   if(!await saveBefore())return;
   message('Создаём проект «'+title+'»…');
   const id='project-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
   const p=fresh();p.title=title;
   await writeProjectRecord(id,p);
   message('Проект создан. Открываем редактор…');location.assign(href(id));
  },true);
  add.style.setProperty('background','#d1b58d','important');add.style.setProperty('color','#222527','important');add.style.setProperty('font-weight','700','important');
  name.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add.click()}});
  const hint=document.createElement('small');hint.textContent='Отдельная сцена с новым участком и базовым домом.';hint.style.color='#b9b2a6';
  create.append(title,name,add,hint);list.append(create,label('МОИ ПРОЕКТЫ · НА ЭТОМ УСТРОЙСТВЕ'));
  const [all,trash]=await Promise.all([savedRows(),readProjectTrash()]);
  if(version!==fillVersion)return;
  const saved=all.filter(a=>!trash.has(a[0])),deleted=all.filter(a=>trash.has(a[0]));
  if(saved.length)list.append(...saved.map(a=>row(a)));else list.append(label('Пока нет пользовательских проектов'));
  const examples=document.createElement('details');examples.open=!saved.length;examples.style.cssText='display:grid;gap:8px;border:1px solid #615b52;border-radius:8px;padding:10px';
  const summary=document.createElement('summary');summary.textContent='Готовые сцены · защищены от удаления';examples.append(summary);
  const grid=document.createElement('div');grid.style.cssText='display:grid;gap:8px;margin-top:10px';grid.append(...demos.map(a=>row(a)));examples.append(grid);list.append(examples);
  if(deleted.length){const bin=document.createElement('details');bin.style.cssText='border:1px solid #615b52;border-radius:8px;padding:10px';const s=document.createElement('summary');s.textContent='Корзина ('+deleted.length+')';bin.append(s);const g=document.createElement('div');g.style.cssText='display:grid;gap:8px;margin-top:10px';g.append(...deleted.map(a=>row(a,true)));bin.append(g);list.append(bin)}
 }
 const trigger=document.getElementById('projectOpenR6'),old=trigger?.onclick;
 function open(){if(dialog.open)return;message('');if(old)old.call(trigger);else dialog.showModal();fill().catch(e=>message('Список проектов: '+e.message))}
 if(trigger){trigger.disabled=false;trigger.textContent='Мои проекты ▾';trigger.title='Создать, открыть или удалить проект';trigger.onclick=open;}
 const style=document.createElement('style');style.textContent='@media(max-width:850px){body.r361-clean #shell>header #projectOpenR6{display:none!important;visibility:hidden!important;position:absolute!important;width:0!important;min-width:0!important;padding:0!important;overflow:hidden!important}body.r361-clean #r361Top [data-r361="folder"]{min-width:58px!important}}';document.head.append(style);
 function refreshMobile(){
 const buttons=document.querySelectorAll('#r361Top [data-r361="folder"]');
 if(trigger){const hide=innerWidth<=850&&buttons.length&&true;trigger.style.setProperty('display',hide?'none':'inline-flex','important');}
 for(const b of buttons){if(b.textContent!=='Проекты')b.textContent='Проекты';b.title='Мои проекты';b.setAttribute('aria-label','Мои проекты');b.style.minWidth='58px';b.style.fontSize='11px';b.disabled=false;}
 }
 window.addEventListener('resize',refreshMobile);
 refreshMobile();
 document.addEventListener('click',e=>{if(e.target.closest?.('#r361Top [data-r361="folder"]')){e.preventDefault();e.stopImmediatePropagation();open()}},true);
 new MutationObserver(refreshMobile).observe(document.querySelector('#shell>header')||document.body,{childList:true,subtree:true});
}
