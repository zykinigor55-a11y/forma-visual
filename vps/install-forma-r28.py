#!/usr/bin/env python3
# FORMA VISUAL, MCHost image-project workflow. No credential or backend changes.
import sys, pathlib, os, shutil, tempfile, fcntl, hashlib
from pathlib import Path
ROOT=Path('/var/www/html/forma-visual/editor')
BACK=Path('/srv/forma-visual/backups/desk-before-r28')
OLD={'forma-desk-r28.js': None, 'forma-desk-r28.css': None, 'app.js': 'd57f963fb4a8399e606c374eebcb2eb745efc5630dca84d46b91bcd5c993bf6a', 'forma-preview.html': 'd07777f775f32618024883d396a127ee1f783b44ffb5357ecdd8583a7ec6a925', 'forma-release.json': '917a0fff475e5e16f56cb1d1fbcf5b3d210a6a0ac69d95616df0f2782d40d1c6'}
NEW={'forma-desk-r28.js': 'bb1395f65e8ff40f1ea15c5cc18f6abf42ac55140f6815cdcc6b3ad7e0f1c401', 'forma-desk-r28.css': '5cc643a64690d4a99b7750af9ef70057570ecfdcce3e594abeb2811a672ae4e8', 'app.js': '3b8ab44a5a2e1248f6c3e50edd09665fb334c307b07c019c7c8df5e6cb620c08', 'forma-preview.html': 'fa80b010ab49740621331bfb7ff7560fcbc63eb69b526da2cbf077cc7232ea87', 'forma-release.json': 'af18455a92fbf5e480c517fb386de114847f866cf9b6687e1d3c520fd4051f7d'}

def check(folder,expected):
 for n,digest in expected.items():
  p=folder/n
  if p.is_symlink() or (hashlib.sha256(p.read_bytes()).hexdigest() if p.exists() else None)!=digest:
   sys.exit('Версия файла отличается: '+n+'. Установка остановлена.')
def publish(root,expected):
 for n in NEW:
  dst=ROOT/n
  if expected[n] is None:
   dst.unlink(missing_ok=True)
   continue
  with tempfile.NamedTemporaryFile(dir=ROOT,delete=False) as fh:
   temp=Path(fh.name)
  try:
   shutil.copy2(root/n,temp)
   meta=(dst if dst.exists() else ROOT/'app.js').stat()
   if os.getuid()==0:os.chown(temp,meta.st_uid,meta.st_gid)
   os.chmod(temp,meta.st_mode&0o777)
   os.replace(temp,dst)
  finally:temp.unlink(missing_ok=True)
 check(ROOT,expected)
if sys.argv[1:] not in [['--apply'],['--check'],['--rollback']]:sys.exit('--check | --apply | --rollback')
lock=os.open(ROOT,os.O_RDONLY)
fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
if '--rollback' in sys.argv:
 check(ROOT,NEW);check(BACK,OLD);publish(BACK,OLD);sys.exit(0)
check(ROOT,OLD)
stage=tempfile.TemporaryDirectory()
root=Path(stage.name)
for n in OLD:
 if OLD[n]:shutil.copy2(ROOT/n,root/n)
def change(n,a,b):
 f=root/n
 s=f.read_text()
 assert s.count(a)==1,a[:65]
 f.write_text(s.replace(a,b))
def js(a,b):change('app.js',a,b)
js("req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)", """tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error||Error('Запись прервана'));req.onerror=()=>reject(req.error)""")
js("if(type==='put')fallbackStore.set(key,value);","if(type==='put'){fallbackStore.set(key,value);throw Error('Недостаточно места для записи файла')}")
js("imageCache.set(key,url);await dataStore.put(key,url)","try{await dataStore.put(key,url);imageCache.set(key,url)}catch(e){window.formaDesk?.error();throw e}")
js("function save(){if(!project)return;project.modifiedAt=Date.now();try{localStorage.setItem(STKEY,JSON.stringify({projects,activeId:project.id}));localStorage.setItem(MTKEY,JSON.stringify(customMaterials.map(({id,name,width,height,createdAt})=>({id,name,width,height,createdAt}))))}catch(e){toast('Не удалось сохранить настройки: хранилище браузера заполнено')}}","""function save(){
 if(!project)return false;
 project.modifiedAt=Date.now();
 try{
  localStorage.setItem(MTKEY,JSON.stringify(customMaterials.map(({id,name,width,height,createdAt})=>({id,name,width,height,createdAt}))));
  localStorage.setItem(STKEY,JSON.stringify({projects,activeId:project.id}));
  window.formaDesk?.saved();
  return true;
 }catch(e){
  window.formaDesk?.error();
  toast('Настройки не сохранены. Скачайте проект в разделе «Проект».');
  return false;
 }
}""")
js("async function createProject(name){const p=", "async function createProject(name){if(rendering)throw Error('Дождитесь рендера');const p=")
js("if(newAngle&&renderURL&&current().keepReference)", """if(project.hasSource)await window.formaDesk.beforeReplace();
await setMedia(mediaKey('source'),im.data);
if(newAngle&&renderURL&&current().keepReference)""")
js("current().landscapeDrafts={};await setMedia(mediaKey('source'),im.data);","current().landscapeDrafts={};")
js("function showProjects(){modal('Мои проекты',\x60", """function showProjects(){modal('Мои проекты',\x60<button class="btn btn-outline" type="button" id="fdOpen">Открыть файл .forma</button>""")
js("const filter=$('fsProjectSearch');","const filter=$('fsProjectSearch');$('fdOpen').onclick=()=>window.formaDesk.open();")
js('if(doomed)await deleteProjectMedia(doomed);','if(doomed){await deleteProjectMedia(doomed);await dataStore.del("versions:"+id).catch(()=>{})}')
change('forma-preview.html','<script src="app.js?v=personal27"></script>','''<script src="app.js?v=desk28"></script>
<script src="forma-desk-r28.js"></script>''')
change('forma-preview.html','<link rel="stylesheet" href="forma-personal-r27.css?v=1">','''<link rel="stylesheet" href="forma-personal-r27.css?v=1">
<link rel="stylesheet" href="forma-desk-r28.css">''')
for n in ['forma-release.json','forma-preview.html']:change(n,'R36.14.27','R36.14.28')
js("return {get:k=>transact('get',k)", """async function changeSource(id,src,reset,ref){
 const db=await open();
 if(!db)throw Error('Для безопасной замены кадра разрешите хранение данных сайта');
 const remove=zones.map(([z])=>'mask_'+z);
 if(reset)remove.push('ref','batchFront','studio_plan_source','studio_plan_result','studio_series_draft');
 await new Promise((resolve,reject)=>{
  const tx=db.transaction('media','readwrite'),store=tx.objectStore('media');
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Не удалось заменить кадр'));
  try{
   store.put(src,mediaKey('source',id));
   if(ref)store.put(ref,mediaKey('ref',id));
   for(const key of remove)store.delete(mediaKey(key,id));
  }catch(e){tx.abort();reject(e)}
 });
 imageCache.set(mediaKey('source',id),src);
 if(ref)imageCache.set(mediaKey('ref',id),ref);
 for(const key of remove)imageCache.delete(mediaKey(key,id));
}
 return {changeSource,get:k=>transact('get',k)""")
js("await setMedia(mediaKey('source'),im.data);\nif(newAngle&&renderURL&&current().keepReference){await setMedia(mediaKey('ref'),renderURL);project.reference='ref'}", """const nextRef=newAngle&&renderURL&&current().keepReference?renderURL:null;
await dataStore.changeSource(project.id,im.data,!newAngle,nextRef);
if(nextRef)project.reference='ref';""")
js("for(const key of ['ref','batchFront','studio_plan_source','studio_plan_result','studio_series_draft']){await dataStore.del(mediaKey(key)).catch(()=>{});imageCache.delete(mediaKey(key))}","")
js("current().landscapeDrafts={};for(const [zone] of zones){await dataStore.del(mediaKey('mask_'+zone));imageCache.delete(mediaKey('mask_'+zone))}","current().landscapeDrafts={};")
js("if(rendering&&project&&project.id!==id)","if((rendering||uploadBusy&&!allowSwitch)&&project&&project.id!==id)")
js("async function loadProject(id){","async function loadProject(id,allowSwitch=false){")
js("async function createProject(name){if(rendering)throw Error('Дождитесь рендера');","async function createProject(name,fromUpload=false){if(rendering||uploadBusy&&!fromUpload){toast('Дождитесь окончания обработки');return}")
js("projects.unshift(p);await loadProject(p.id);","projects.unshift(p);await loadProject(p.id,fromUpload);")
js("||'Мой проект');newAngle=false","||'Мой проект',true);newAngle=false")
js("if(projects.length<=1){toast(","if(uploadBusy||rendering){toast('Дождитесь окончания обработки');return}if(projects.length<=1){toast(")
js("await loadProject(project.id);save();toast(newAngle?", "await loadProject(project.id);if(!save())return;toast(newAngle?")
js("if(type==='get')return localStorage.getItem('domrender_fallback_'+key)", "if(key.startsWith('versions:'))throw Error('Не удалось сохранить версию');if(type==='get')return localStorage.getItem('domrender_fallback_'+key)")
js("catch{if(type==='get')return fallbackStore.get(key)", "catch{if(key.startsWith('versions:'))throw Error('Для версий нужно разрешить хранение данных сайта');if(type==='get')return fallbackStore.get(key)")
js("window.formaDesk?.error();throw e","window.formaDesk?.error(true);throw e")
(root/'forma-desk-r28.js').write_text(r'''/* Local image projects only. No account data, provider settings or network access. */
(()=>{
'use strict';
const ui=document.createElement('section');
ui.id='fdTools';
ui.innerHTML=`<div id="fdStatus" role="status"></div>
<div class="fdGrid"><button data-fd="export">Скачать .forma</button><button data-fd="versions">Версии</button>
<button data-fd="brief">Паспорт дома</button><button data-fd="offer">Для клиента</button>
<button data-fd="import">Открыть файл</button><button data-fd="jobs">Задачи</button></div>
<input type="file" id="fdFile" accept=".forma" hidden>`;
$('projectToRender').after(ui);
const status=$('fdStatus'),file=$('fdFile');
let busy=false,mediaError=false;
const message=(text,fail=false)=>{status.textContent=text;status.classList.toggle('fdError',fail)};
function saved(){
 for(const el of ui.querySelectorAll('button'))el.disabled=project.demo&&!['import','jobs'].includes(el.dataset.fd);
 if(!mediaError)message(project.demo?'Демонстрационный проект':'Сохранено в браузере · '+new Date().toLocaleTimeString('ru-RU'));
}
function error(media=false){mediaError=mediaError||media;message('Изменения не сохранены. Проверьте свободное место.',true)}
const fail=text=>{throw Error(text)};
const idle=()=>{if(rendering||uploadBusy||window.FORMA_ART_BRIDGE?.snapshot()?.busy)fail('Дождитесь окончания обработки кадра')};
const same=id=>{if(project.id!==id)fail('Проект изменился. Откройте его заново.')};
async function run(action){
 if(busy)return;
 busy=true;
 try{await action()}catch(e){
  const msg=e.name==='QuotaExceededError'?'Недостаточно места. Скачайте проект на устройство.':e.message;
  toast(msg);message(msg,true);
  const el=$('dialogBody').querySelector('[data-fd-alert]');if(el)el.textContent=msg;
 }finally{busy=false}
}
function dialog(title,content,actions=[]){
 modal(title,'<div class="fdDialog">'+content+'<div role="alert" data-fd-alert></div></div>',actions);
}
const passKeys=['environment','time','season','weather','plants','sceneExplicit','environmentSubtypes','sunLighting','lightingPreset','mats','materialColors','materialActions','materialInstructions','textureScale','textureRotate','lockGeometry','preserveMaterials'];
const select=(obj,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,structuredClone(obj[k])]));
const versionKey=id=>'versions:'+id;
const image=v=>typeof v==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(v);
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,96}$/.test(s);
const allowedKeys=p=>['source','ref','batchFront',...zones.map(([z])=>'mask_'+z),...p.renders.flatMap(r=>['render_'+r.id,'input_'+r.id])];
function materialIds(p){return [...new Set([p.settings,p.passport].flatMap(s=>Object.values(s?.mats||{})).filter(id=>String(id).startsWith('usr_')))]}
async function pack(){
 const p=structuredClone(project),media={},materials=[];
 if(p.demo)fail('Выберите собственный проект');
 for(const k of allowedKeys(p)){
  const value=await getMedia(mediaKey(k,p.id));
  if(value)media[k]=value;
 }
 for(const id of materialIds(p)){
  const m=customMaterials.find(x=>x.id===id);
  if(!m)fail('Отсутствует материал из паспорта. Обновите паспорт.');
  materials.push({...select(m,['id','name','width','height','createdAt']),data:await getMedia('material_'+id)});
 }
 same(p.id);
 const data={format:'FORMA-IMAGE',version:1,date:Date.now(),project:p,media,materials};
 validate(data);
 return data;
}
function validate(data){
 const bad=()=>fail('Файл неполный или повреждён. Исходный проект сохранён.');
 const {project:p,media,materials}=data||{};
 if(data?.format!=='FORMA-IMAGE'||data.version!==1||!p||p.demo||!validId(p.id)||typeof p.name!=='string'||!p.settings?.mats||!Array.isArray(p.renders)||!media||!Array.isArray(materials))bad();
 if(!Number.isInteger(p.angle)||p.angle<1||typeof p.hasSource!=='boolean'||Array.isArray(p.settings)||Array.isArray(p.settings.mats))bad();
 for(const cfg of [p.settings,p.passport].filter(Boolean)){
  if(!cfg.mats||typeof cfg.mats!=='object'||Object.values(cfg.mats).some(id=>id!=null&&!validId(id)))bad();
  for(const k of ['environment','time','weather','season','plants','zone'])if(k in cfg&&!validId(cfg[k]))bad();
 }
 if(p.renders.some(r=>!validId(r?.id)||!media['render_'+r.id])||new Set(p.renders.map(r=>r.id)).size!==p.renders.length)bad();
 if((p.activeRender&&!p.renders.some(r=>r.id===p.activeRender))||!!p.hasSource!==!!media.source||(p.reference&&!media.ref)||(p.hasBatchFront&&!media.batchFront))bad();
 const keys=new Set(allowedKeys(p));
 if(Object.entries(media).some(([k,v])=>!keys.has(k)||!image(v)))bad();
 const ids=materialIds(p);
 if(ids.length!==materials.length||ids.some(id=>!materials.find(m=>m.id===id&&validId(id)&&image(m.data))))bad();
}
async function checksum(body){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body));
 return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
async function download(){
 idle();message('Собираем исходник и кадры…');
 const data=await pack();
 const body=JSON.stringify(data);
 const blob=new Blob(['FORMA1 '+await checksum(body)+'\n',body],{type:'application/octet-stream'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=data.project.name.replace(/[^а-яёa-z0-9_ -]/gi,'_')+'-'+Date.now()+'.forma';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);
 message('Файл передан браузеру · '+(blob.size/1048576).toFixed(1)+' МБ');
}
async function checkpoint(){
 const data=await pack(),key=versionKey(data.project.id);
 const past=await dataStore.get(key)||[];
 same(data.project.id);
 await dataStore.put(key,[data,...past.slice(0,2)]);
}
async function restore(data){
 idle();validate(data);
 const old=project,p=structuredClone(data.project),written=[],added=[];
 p.id=uuid();p.name=p.name.slice(0,52)+' · копия';p.createdAt=Date.now();p.sourceRevision=uuid();
 const write=async(k,v)=>{await setMedia(k,v);written.push(k)};
 try{
  for(const [k,v] of Object.entries(data.media)){
   const img=new Image();img.src=v;await img.decode();
   if(k==='source'){p.sourceWidth=img.naturalWidth;p.sourceHeight=img.naturalHeight}
   await write(mediaKey(k,p.id),v);
  }
  for(const m of data.materials){
   if(customMaterials.some(x=>x.id===m.id)&&await getMedia('material_'+m.id)===m.data)continue;
   const texture=new Image();texture.src=m.data;await texture.decode();
   const id='usr_'+uuid();
   await write('material_'+id,m.data);
   added.push({...select(m,['name','width','height','createdAt']),id});
   for(const s of [p.settings,p.passport])if(s)for(const z in s.mats)if(s.mats[z]===m.id)s.mats[z]=id;
  }
  same(old.id);idle();
  customMaterials.push(...added);projects.unshift(p);
  if(!save())fail('Нет места для копии проекта');
 }catch(e){
  projects=projects.filter(x=>x!==p);customMaterials=customMaterials.filter(x=>!added.includes(x));
  for(const k of written){imageCache.delete(k);await dataStore.del(k).catch(()=>{})}
  throw e;
 }
 closeModal();await loadProject(p.id);toast('Открыта отдельная копия проекта');
}
file.onchange=()=>run(async()=>{
 const f=file.files[0];file.value='';if(!f)return;
 idle();const id=project.id;
 let data;
 try{
  const raw=await f.text(),body=raw.slice(72);
  if(raw.slice(0,72)!=='FORMA1 '+await checksum(body)+'\n')throw Error();
  data=JSON.parse(body,(k,v)=>{
  if(['__proto__','constructor','prototype'].includes(k)||/[<>]/.test(k))throw Error();
  return v;
 })}catch{fail('Не удалось прочитать файл .forma')}
 validate(data);same(id);
 if(confirm('Открыть «'+data.project.name+'» как копию? Используйте только свои файлы .forma.'))await restore(data);
});
async function versions(){
 idle();const id=project.id,past=await dataStore.get(versionKey(id))||[];same(id);
 dialog('Версии проекта',`<p>Последние три снимка в этом браузере. Перед заменой исходника создаётся снимок. Восстановление открывает отдельную копию.</p>
 ${past.map((v,i)=>`<button data-version="${i}">${new Date(v.date).toLocaleString('ru-RU')} · ${v.project.renders.length} рендеров · Открыть копию</button>`).join('')||'<p>Снимков пока нет</p>'}
 <p>Файл .forma включает исходник, результаты, маски, применённые материалы и настройки проекта изображений. Генплан, 3D-сцена, видео и черновики серий сохраняются отдельно.</p>`,
 [{label:'Скачать .forma',click:()=>run(download)},{label:'Создать версию',primary:true,click:()=>run(async()=>{same(id);idle();await checkpoint();await versions()})}]);
 for(const el of document.querySelectorAll('[data-version]'))el.onclick=()=>run(()=>restore(past[el.dataset.version]));
}
function passport(){
 idle();
 const p=project,s=p.passport||current();
 const rows=[['Окружение',labelFor(environments,s.environment)],...['season','time','weather','plants'].map((k,i)=>[['Сезон','Освещение','Погода','Озеленение'][i],cLabel(k,s[k])]),...zones.map(([z,label])=>[label,s.mats[z]?matById(s.mats[z]).name:'По исходнику'])];
 dialog('Паспорт дома',`<p>${p.passport?'Сохранённый вариант':'Текущие параметры'} · ${eHTML(p.name)}</p>
 ${rows.map(([k,v])=>`<div class="fdRow"><span>${k}</span><b>${eHTML(v)}</b></div>`).join('')}
 <p>Паспорт переносит настройки сцены и отделки. Для нового ракурса маски нужно выделить заново. Готовые изображения сохраняются.</p>
 <label>Взять паспорт из проекта<select id="fdFrom"><option value="">Выберите проект</option>${projects.filter(x=>x.passport).map(x=>`<option value="${eHTML(x.id)}" ${p.id===x.id?'selected':''}>${eHTML(x.name)}</option>`).join('')}</select></label>`,
 [{label:'Запомнить текущие',click:()=>run(()=>{
  idle();same(p.id);if(p.passport&&!confirm('Заменить паспорт текущими настройками?'))return;
  p.passport=select(current(),passKeys);if(save()){closeModal();toast('Паспорт сохранён')}
 })},{label:'Применить к кадру',primary:true,click:()=>run(async()=>{
  idle();same(p.id);
  const preset=projects.find(x=>x.id===$('fdFrom').value)?.passport;
  if(!preset)fail('Сначала сохраните паспорт или выберите проект');
  if(Object.values(preset.mats).some(id=>id?.startsWith('usr_')&&!customMaterials.some(m=>m.id===id)))fail('В библиотеке нет нужной фактуры');
  await checkpoint();same(p.id);
  Object.assign(current(),select(preset,passKeys));if(save()){renderAll();closeModal();toast('Параметры применены. Предыдущий вариант доступен в версиях.')}
 })}]);
}
function offer(){
 idle();const p=project;
 if(!p.hasSource)fail('Сначала загрузите изображение');
 const frames=[['source','Исходный кадр'],...p.renders.map((r,i)=>['render_'+r.id,r.batchLabel||'Ракурс '+(i+1)])];
 const fields=[['studio','Студия и контакты'],['title','Название предложения'],['price','Стоимость и комплектация'],['comment','Описание и условия']];
 dialog('Предложение для клиента',`${fields.map(([id,label])=>`<label>${label}<input maxlength="180" id="fd-${id}" value="${eHTML(p.offer?.[id]??(id==='title'?p.name:''))}"></label>`).join('')}
 <p>Включить в PDF</p>${frames.map(([k,label],i)=>`<label class="fdPick"><input type="checkbox" value="${i}" ${i||!p.renders.length?'checked':''}>${eHTML(label)}</label>`).join('')}
 <p>В окне печати выберите «Сохранить как PDF» и отключите колонтитулы браузера. Каждый кадр займёт один лист.</p>`,
 [{label:'Печать / PDF',primary:true,click:()=>run(async()=>{
  idle();same(p.id);
  const picked=[...document.querySelectorAll('.fdPick input:checked')].map(x=>frames[x.value]);
  if(!picked.length)fail('Выберите хотя бы один кадр');
  const o=Object.fromEntries(fields.map(([id])=>[id,$('fd-'+id).value.trim()]));
  const pages=await Promise.all(picked.map(async([key,label],i)=>{
   const src=await getMedia(mediaKey(key,p.id));
   if(!image(src))fail('Не удалось прочитать кадр');
   return `<article><header><span>${eHTML(o.studio)}</span><span>${i+1} / ${picked.length}</span></header><h1>${eHTML(o.title)}</h1><img src="${src}"><footer><strong>${eHTML(label)}</strong><strong>${eHTML(o.price)}</strong></footer><p>${eHTML(o.comment)}</p></article>`;
  }));
  same(p.id);p.offer=o;save();
  const sheet=document.createElement('iframe');sheet.style.cssText='position:fixed;left:-2000px;width:1120px;height:790px';sheet.title='Печать предложения';
  document.body.append(sheet);
  const doc=sheet.contentDocument;
  doc.open();doc.write(`<!doctype html><meta charset="utf-8"><title>${eHTML(o.title)}</title><style>@page{size:A4 landscape;margin:12mm}body{margin:0;color:#282623;font:11pt Arial;overflow-wrap:anywhere}article{break-after:page}article:last-child{break-after:auto}header,footer{display:flex;justify-content:space-between;gap:8mm;border-bottom:.35mm solid #ab9073;padding:2mm 0}header{color:#74624f}h1{font-size:18pt;margin:3mm 0}img{width:100%;height:118mm;object-fit:contain}p{margin:2mm 0}</style>${pages.join('')}`);doc.close();
  try{await Promise.all([...doc.images].map(im=>im.decode()));sheet.contentWindow.onafterprint=()=>sheet.remove();sheet.contentWindow.print();setTimeout(()=>sheet.remove(),120000)}
  catch(e){sheet.remove();throw e}
 })}]);
}
function jobs(){
 const states={submitting:'Отправка',queued:'В очереди',running:'В работе',processing:'Обработка',completed:'Готово',failed:'Ошибка',missing:'Не подтверждено',rejected:'Отклонено',submission_error:'Ошибка отправки',cancelled:'Отменено'};
 const list=['forma-exterior-queue-jobs-r1','forma-queue-r364-jobs'].flatMap(key=>JSON.parse(localStorage.getItem(key)||'[]')).sort((a,b)=>b.created-a.created);
 dialog('Задачи рендера','<p>Последние известные состояния на этом устройстве. Для проверки результата откройте историю в разделе «Рендер» нужного проекта.</p>'+
 (list.map(j=>`<div class="fdRow"><span>${eHTML(projects.find(x=>x.id===j.projectId)?.name||'Архив')}<br>${new Date(j.created).toLocaleString('ru-RU')} · ${eHTML(j.resolution||'')}</span><b>${eHTML(states[j.status]||'Уточните статус')}</b></div>`).join('')||'<p>Заданий пока нет</p>'),[{label:'Обновить список',click:jobs}]);
}
const actions={export:download,import:()=>file.click(),versions,brief:passport,offer,jobs};
ui.onclick=e=>{const b=e.target.closest('[data-fd]');if(b)run(actions[b.dataset.fd])};
document.addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||e.repeat||!$('dialogCover').hidden||e.target.closest('input,textarea,select,[contenteditable]')||!$('formaStudioWorkspace'))return;
 if(e.code==='KeyS'&&!project.demo){e.preventDefault();run(download)}
 if(e.code==='KeyO'){e.preventDefault();file.click()}
});
window.formaDesk={saved,error,open:()=>file.click(),beforeReplace:checkpoint};

if(project)saved();
})();
''')
(root/'forma-desk-r28.css').write_text(r'''#fdTools{margin:14px 0; border-top:1px solid #96836b66;padding-top:12px}
#fdStatus{font-size:12px;line-height:1.5;margin:0 0 9px;color:inherit}
#fdStatus.fdError,.fdDialog [role=alert]:not(:empty){background:#ffe0cc;color:#692d0d;border-radius:6px;padding:8px}
.fdGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.fdGrid button,.fdDialog button{font:inherit;font-size:13px;border-radius:8px;padding:9px 5px;background:transparent;color:inherit;border:1px solid #a48f7377;min-height:42px;cursor:pointer}
.fdGrid button:hover,.fdDialog button:hover,.fdGrid button:focus-visible{background:#b8946630;border-color:#bb976c}
.fdGrid button:disabled{opacity:.55;cursor:default}
.fdDialog{display:grid;gap:10px;font-size:14px;line-height:1.45;overflow-wrap:anywhere;min-width:0;grid-template-columns:minmax(0,1fr)}
.fdDialog p{margin:0 0 6px}
.fdDialog label{display:grid;gap:5px;font-weight:500}
.fdDialog :is(input:not([type=checkbox]),select){width:100%;min-width:0;border:1px solid #947f6488;border-radius:7px;padding:10px;font:inherit;color:inherit;background:transparent}
.fdDialog option{color:#252321;background:white}
.fdDialog .fdPick,.fdRow{display:flex;align-items:center;gap:10px;min-height:34px}
.fdDialog .fdPick input{width:18px;height:18px;accent-color:#987551}
.fdRow{justify-content:space-between;border-bottom:1px solid #9994;padding-bottom:4px}
.fdRow b{text-align:right}
#fdOpen{margin-bottom:12px}
''')

check(root,NEW)
if '--check' in sys.argv:print('R36.14.27 совместима');sys.exit(0)
if not BACK.exists():
 BACK.mkdir(parents=True,mode=0o700)
 for n in OLD:
  if OLD[n]:shutil.copy2(ROOT/n,BACK/n)
check(BACK,OLD);check(ROOT,OLD)
try:publish(root,NEW)
except BaseException:
 publish(BACK,OLD)
 raise
print('FORMA R36.14.28 установлена. Резервная копия:',BACK)
