#!/usr/bin/env python3
# FORMA VISUAL, MCHost image-project workflow. No credential or backend changes.
import sys, pathlib, os, shutil, tempfile, fcntl, hashlib
from pathlib import Path
ROOT=Path('/var/www/html/forma-visual/editor')
BACK=Path('/srv/forma-visual/backups/desk-before-r30')
OLD={'forma-series-r30.js': None, 'forma-series-r30.css': None, 'app.js': 'd332bbf62ef43ae3de87117dfbf51e338f6dd5e59773715ddcdc1617fa889460', 'forma-tasks-r29.js': '070697135ed9fcd29aed294bc0f810b7ec696a84c4f92c2a22ba9c0d4543208f', 'forma-desk-r28.js': 'bb1395f65e8ff40f1ea15c5cc18f6abf42ac55140f6815cdcc6b3ad7e0f1c401', 'forma-exterior-queue-r1.js': '4499dbb3c2acbdcfa04d6af653c239963bce6c4a292852f68ccba2e7980f49cf', 'forma-preview.html': '2d9aed1a4b8caed05fa10219f7f100f5575010b90714941da08f56c8fd3e0f2d', 'forma-release.json': '89598fc98476226b0e49f40a3052e0b2479132f375fe8eeae7e5220ee8e9049e'}
NEW={'forma-series-r30.js': '02acaff7c1797120e11f091a877cefc4e48c40900dc2e715bed70b3af87e7f31', 'forma-series-r30.css': 'f1f56f1ab40119aede2bd9af6ef3035d2c8f8ff73ed20a825abc66b919bca920', 'app.js': '01c69d1aec0548ac4c60247466ce076255de1293fb13a5fd76a5f1699752538c', 'forma-tasks-r29.js': '2e7fee46f4381baf6be1fba3fb8a9a8df020a7d9585ebdc0cbe6421f345ee7f3', 'forma-desk-r28.js': '02f913820b8cb3e80da6b1f3d7236b37cf3d0b84dfe401e06a2d83277ecbd0bf', 'forma-exterior-queue-r1.js': '5c9c4434b6476d14ccb9eea780611e54e6c1d49908718f46a55e076dda8fc06d', 'forma-preview.html': 'ad100df18564f988a068af4b13adcd7f8be08f89ae27c7ebc125d23827f2a9f0', 'forma-release.json': 'a98432cd8d380ea00fb15aaf73459fe5211fbf0add657599a5da90df2b6a1b54'}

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
q='forma-exterior-queue-r1.js'
d='forma-desk-r28.js'
t='forma-tasks-r29.js'
h='forma-preview.html'
change(q,'function promptFor(brief,aspect)', 'export function promptFor(brief,aspect)')
change(q,'function settings(){','export function settings(){')
change(q,'function token(){','export function token(){')
change(q,'async function status(){','export async function status(){')
change(t,"j.baseRenderId?'render_'+j.baseRenderId:'source'","j.batchInput&&/^series_[a-f0-9-]+$/.test(j.batchInput)?j.batchInput:j.baseRenderId?'render_'+j.baseRenderId:'source'")
change(t,"notify('Результат добавлен в проект');","""if(j.batchInput&&/^series_[a-f0-9-]+$/.test(j.batchInput))await dataStore.del(mediaKey(j.batchInput,p.id)).catch(()=>{});
  notify('Результат добавлен в проект');""")
change(d,"const allowedKeys=p=>['source','ref','batchFront',","const allowedKeys=p=>['source','ref','batchFront','brandLogo',")
js("const keys=['source','ref','batchFront',","const keys=['source','ref','batchFront','brandLogo',")
change(d,"function offer(){","async function offer(){")
change(d,"const fields=[['studio'", """let logo=await getMedia(mediaKey('brandLogo',p.id));same(p.id);
 const fields=[['studio'""")
change(d,"<p>Включить в PDF</p>", """<div class="fpLogo"><img id="fpLogoPreview" alt="Логотип" hidden><label>Логотип компании<input type="file" id="fpLogo" accept="image/png,image/jpeg,image/webp"></label><button id="fpRemove" type="button">Убрать логотип</button></div><p>Включить в PDF</p>""")
change(d,'<article><header><span>',"""<article><header>${image(logo)?'<img class="brand" src="'+logo+'">':''}<span>""")
change(d,"height:118mm;object-fit:contain}p{margin:2mm 0}", """height:106mm;object-fit:contain}p{margin:2mm 0}header{align-items:center}header span:last-child{white-space:nowrap;margin-left:auto}img.brand{width:37mm;height:12mm;object-position:left center}footer strong:last-child{text-align:right}h1{font-size:16pt}footer,p{font-size:10pt}""")
change(d," })}]);\n}\nfunction jobs()", """ })}]);
 const preview=$('fpLogoPreview'),pick=$('fpLogo'),remove=$('fpRemove');
 function refreshLogo(){
  preview.hidden=remove.hidden=!image(logo);
  if(!preview.hidden)preview.src=logo;
 }
 refreshLogo();
 pick.onchange=()=>run(async()=>{
  const f=pick.files[0];if(!f)return;
  const im=await imageFrom((await pngDataFromFile(f)).data);
  const c=document.createElement('canvas'),s=Math.min(1,960/im.width,400/im.height);
  c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const value=c.toDataURL();same(p.id);await setMedia(mediaKey('brandLogo',p.id),value);
  logo=value;refreshLogo();pick.value='';
 });
 remove.onclick=()=>run(async()=>{same(p.id);const k=mediaKey('brandLogo',p.id);await dataStore.del(k);imageCache.delete(k);logo=null;refreshLogo()});
}
function jobs()""")
for a,b in [('app.js?v=desk29','app.js?v=desk30'),('forma-desk-r28.js"','forma-desk-r28.js?v=30"'),('forma-exterior-queue-r1.js?v=desk29','forma-exterior-queue-r1.js?v=desk30'),('forma-tasks-r29.js"','forma-tasks-r29.js?v=30"')]:change(h,a,b)
change(h,'<link rel="stylesheet" href="forma-tasks-r29.css">','''<link rel="stylesheet" href="forma-tasks-r29.css">
<link rel="stylesheet" href="forma-series-r30.css">''')
change(h,'<script type="module" src="forma-tasks-r29.js?v=30"></script>','''<script type="module" src="forma-tasks-r29.js?v=30"></script>
<script type="module" src="forma-series-r30.js"></script>''')
for n in [h,'forma-release.json']:change(n,'R36.14.29','R36.14.30')
change(t,"if(document.hidden)return;", "if(document.hidden||document.querySelector('#fpStudio[open]')&&api.snapshot()?.busy)return;")
(root/'forma-series-r30.js').write_text(r'''import {settings,token,status,promptFor} from './forma-exterior-queue-r1.js?v=desk30';
import {createDurableRenderClient} from './forma-durable-render-r364.js?v=desk29';
const art=window.FORMA_ART_BRIDGE, id=k=>document.getElementById(k);
const bar=document.createElement('button');
bar.type='button';bar.id='fpLaunch';bar.textContent='Ракурсы и сравнение';
id('fdTools').prepend(bar);
const panel=document.createElement('dialog');
panel.id='fpStudio';panel.setAttribute('aria-labelledby','fpName');
panel.innerHTML=`<header><div><small>FORMA / ЭКСТЕРЬЕР</small><h2 id="fpName"></h2></div><button id="fpExit" aria-label="Закрыть">×</button></header>
<nav><button data-fp-tab="batch">Серия</button><button data-fp-tab="inspect">Геометрия</button><button data-fp-tab="compare">Сравнение</button></nav>
<section id="fpContent"></section><footer role="status" id="fpNote"></footer>`;
document.body.append(panel);
const content=id('fpContent'),note=t=>id('fpNote').textContent=t;
let items=[],target,version=0,stopping=false,running=false,locked,choice=[];
const validate=()=>{if(project.id!==target||uploadBusy)throw Error('Откройте проект заново')};
const guard=fn=>async(...args)=>{try{await fn(...args)}catch(e){note(e.message)}};
function lock(v){
 running=v;
 for(const el of panel.querySelectorAll('nav button,#fpExit,#fpFiles,#fpStart,#fpPreset,#fpList button'))el.disabled=v;
}
panel.oncancel=e=>{if(running)e.preventDefault()};
id('fpExit').onclick=()=>panel.close();
panel.onclose=()=>{version++;content.replaceChildren()};
bar.onclick=()=>{
 if(!project||project.demo||!project.hasSource){art.notify('Откройте свой проект с исходным кадром');return}
 if(art.snapshot().busy||uploadBusy){art.notify('Дождитесь окончания обработки');return}
 if(target!==project.id){items=[];choice=[];locked=null}
 target=project.id;id('fpName').textContent=project.name;panel.showModal();tab('batch')
};
panel.querySelectorAll('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.fpTab));
function tab(name){
 if(running)return;
 version++;note('');
 for(const b of panel.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(b.dataset.fpTab===name));
 if(name==='batch')batch();else if(name==='compare')compare();else inspect()
}
function specification(s){
 const result={};
 for(const [zone,name] of zones){
  const mid=s.mats?.[zone],m=mid&&(catalog.find(c=>c[0]===mid)?.[1]||customMaterials.find(c=>c.id===mid)?.name);
  if(mid&&!m)throw Error('Нет материала для зоны «'+name+'». Обновите паспорт.');
  const desc=[m,s.materialColors?.[zone],s.materialInstructions?.[zone]].filter(Boolean).map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' · ');
  if(desc)result[name]=desc
 }
 return result
}
function batch(){
 const opt=settings();
 content.innerHTML=`<div class="fpBatch"><div><h3>Исходные ракурсы</h3><p>До 8 файлов PNG, JPG или WebP. Каждый кадр получит отдельный рендер в этом проекте.</p>
 <label class="fpUpload">Добавить изображения<input type="file" id="fpFiles" multiple accept="image/png,image/jpeg,image/webp"></label>
 <div id="fpList"></div></div><aside><h3>Отделка всей серии</h3>
 <select id="fpPreset" aria-label="Источник отделки"><option value="current">Текущие материалы</option>${project.passport?'<option value="passport">Паспорт дома</option>':''}</select>
 <div id="fpSpec"></div><small>Единое задание для всех ракурсов. Маски не переносятся. Результаты могут отличаться.</small>
 <p>${eHTML(opt.model)} · ${eHTML(opt.resolution)} · ${eHTML(opt.aspect)}</p>
 <button id="fpStart" class="fpPrimary"></button><button id="fpStop" hidden>Остановить после кадра</button></aside></div>`;
 const preset=id('fpPreset');
 if(locked)preset.value=locked.preset;
 function spec(){
  const s=preset.value==='passport'?project.passport:current();
  return {preset:preset.value,materials:specification(s),textureScale:s.textureScale+'%',textureRotation:s.textureRotate+'°'}
 }
 function draw(){
  id('fpList').replaceChildren();
  items.forEach((f,i)=>{
   const row=document.createElement('div');
   row.innerHTML='<img alt=""><div><b></b><small></small></div><button aria-label="Убрать кадр">×</button>';
   row.firstChild.src=f.src;row.querySelector('b').textContent=f.name;row.querySelector('small').textContent=f.state;
   row.lastChild.disabled=running;row.lastChild.onclick=()=>{items.splice(i,1);if(!items.length)locked=null;draw()};
   id('fpList').append(row)
  });
  const n=items.filter(f=>!f.sent).length;
  id('fpStart').textContent=n?'Запустить · '+n+' платн. зап.':'Нет новых кадров';
  id('fpStart').disabled=running||!n;preset.disabled=running||!!locked;
  const data=id('fpSpec');data.replaceChildren();
  try{
   for(const [k,v] of Object.entries((locked||spec()).materials)){
    const row=document.createElement('p');row.textContent=k+' — '+v;data.append(row)
   }
   if(!data.children.length)data.textContent='Сохранить отделку исходников'
  }catch(e){data.textContent=e.message;id('fpStart').disabled=true}
 }
 preset.onchange=draw;
 id('fpFiles').onchange=guard(async e=>{
  const files=[...e.target.files];e.target.value='';
  if(items.length+files.length>8)throw Error('Доступно мест в серии — '+(8-items.length));
  lock(true);note('Проверяем файлы…');
  try{
   let dup=0;
   for(const f of files){
    const im=await pngDataFromFile(f);
    if(items.some(x=>x.src===im.data)){dup++;continue}
    items.push({name:f.name.slice(0,70),src:im.data,state:im.width+' × '+im.height})
   }
   note(dup?'Пропущено одинаковых кадров — '+dup:'Кадры подготовлены на устройстве')
  }finally{lock(false);draw()}
 });
 id('fpStop').onclick=()=>{stopping=true;id('fpStop').disabled=true;note('Текущий кадр будет завершён')};
 id('fpStart').onclick=guard(async()=>{
  validate();
  const pending=items.filter(f=>!f.sent);if(!pending.length||running)return;
  const fixed=locked||spec(),rev=version;
  const frame=await window.FORMA_RENDER_BRIDGE.capture();validate();
  if(rev!==version||running||!panel.open||!id('fpStart'))return;
  if(!confirm('До '+pending.length+' платных запросов · '+opt.model+' · '+opt.resolution+'. Отправить кадры по очереди?'))return;
  const credential=token();if(!credential)throw Error('Нужен доступ к рендеру');
  if(!art.acquire({silentProgress:true}))throw Error('Редактор занят');
  locked=fixed;lock(true);stopping=false;id('fpStop').hidden=false;id('fpStop').disabled=false;
  const brief={...frame.brief,materials:fixed.materials,textureScale:fixed.textureScale,textureRotation:fixed.textureRotation,lockGeometry:true,preserveMaterials:!Object.keys(fixed.materials).length};
  const queue=createDurableRenderClient({base:location.origin,getToken:()=>credential,storageKey:'forma-exterior-queue-jobs-r1',retrySubmission:false,onStatus:(s)=>note('Серия · '+({running:'идёт рендер',queued:'в очереди',completed:'получаем результат',recovering:'восстанавливаем соединение'}[s]||s))});
  let item=null;
  try{
   for(const f of pending){
    if(stopping)break;
    item=f;validate();const snap=art.snapshot();
    const available=await status();
    if(available.busy||!available.paidEnabled||!available.models.includes(opt.model))throw Error('Очередь недоступна. Этот кадр не отправлен.');
    if(stopping)break;
    const k='series_'+crypto.randomUUID();
    await dataStore.put(mediaKey(k,target),f.src);
    if(stopping){await dataStore.del(mediaKey(k,target));break}
    const meta={projectId:target,sourceKey:snap.sourceKey,batchInput:k,model:opt.model,resolution:opt.resolution,aspect:opt.aspect,task:'series'};
    const payload={image:f.src,prompt:promptFor(brief,opt.aspect),brief,landscapeModel:opt.model,quality:'high',quantity:1,outputResolution:opt.resolution,outputAspect:opt.aspect};
    f.sent=true;f.state='В обработке';draw();
    const reply=await queue.submit(JSON.stringify(payload),meta),data=await reply.json(),mime=data.mimes?.[0]||'image/png';
    const job=queue.list().find(j=>j.batchInput===k);
    if(!job||!data.images?.[0]||!['image/png','image/jpeg','image/webp'].includes(mime))throw Error('Проверьте результат в задачах');
    const url='data:'+mime+';base64,'+data.images[0];
    await imageFrom(url);validate();
    const rid=await art.saveResult(url,'Серия · '+f.name,{...snap,image:f.src,queueId:job.id,suppressReview:true});
    const stored=JSON.parse(localStorage.getItem(STKEY)||'{}');
    if(!stored.projects?.find(p=>p.id===target)?.renders.some(r=>r.id===rid))throw Error('Не хватило места. Скачайте кадр из задач.');
    await dataStore.del(mediaKey(k,target)).catch(()=>{});
    f.state='Сохранено в проекте';draw()
   }
   note(stopping?'Серия остановлена. Можно продолжить оставшиеся кадры.':'Серия готова. Откройте «Геометрия» или «Сравнение».')
  }catch(e){
   if(item)item.state=item.sent?'Проверьте в «Задачах»':'Не отправлен';
   note(e.message+' Серия остановлена. Автоповтора нет.')
  }finally{art.release();lock(false);id('fpStop').hidden=true;draw()}
 });
 draw()
}
function frames(){
 return [{key:'source',name:'Исходный кадр'},...project.renders.map((r,i)=>({key:'render_'+r.id,name:(i+1)+' · '+(r.batchLabel||'Рендер'),rid:r.id}))]
}
function selectFrame(select,options,key){
 for(const f of options)select.add(new Option(f.name,f.key,false,f.key===key))
}
function compare(){
 const options=frames();
 content.innerHTML=`<div class="fpLine"><h3>Варианты отделки</h3><label>Общий масштаб <input type="range" id="fpZoom" min="1" max="4" step=".1" value="1"></label></div><div class="fpCards"></div><p>Выберите готовые кадры или загрузите варианты с устройства. Нажмите на изображение, чтобы задать общий центр увеличения.</p>`;
 const cards=content.querySelector('.fpCards');
 id('fpZoom').oninput=e=>cards.style.setProperty('--zoom',e.target.value);
 for(let i=0;i<3;i++){
  const card=document.createElement('article');
  card.innerHTML=`<h3>Вариант ${'АБВ'[i]}</h3><select aria-label="Кадр ${i+1}"></select><div class="fpPhoto"><img alt="Вариант ${i+1}" hidden></div><label class="fpUpload">Загрузить свой вариант<input type="file" accept="image/png,image/jpeg,image/webp"></label>`;
  cards.append(card);
  const sel=card.querySelector('select'),img=card.querySelector('img');
  sel.add(new Option('Выберите кадр',''));
  selectFrame(sel,options,choice[i]??(options[i+1]?.key||(i===0?'source':'')));
  sel.onchange=guard(async()=>{
   const key=choice[i]=sel.value;
   img.hidden=true;
   if(!key)return;
   const src=await getMedia(mediaKey(key,target));if(sel.value!==key)return;
   if(!src)throw Error('Кадр отсутствует');
   img.src=src;img.hidden=false
  });
  sel.onchange();
  card.querySelector('input').onchange=guard(async e=>{
   const f=e.target.files[0];if(!f)return;
   const im=await pngDataFromFile(f);sel.value='';choice[i]='';img.src=im.data;img.hidden=false;note(f.name+' · только для просмотра')
  });
  img.onclick=e=>{
   cards.style.setProperty('--center',100*e.offsetX/img.clientWidth+'% '+100*e.offsetY/img.clientHeight+'%');
   if(+id('fpZoom').value===1){id('fpZoom').value=2;cards.style.setProperty('--zoom',2)}
  }
 }
}
// Compare strong luminance edges with a local tolerance. This is a review aid.
function edges(img,w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);
 const rgb=ctx.getImageData(0,0,w,h).data,g=new Uint8Array(w*h),out=new Uint8Array(w*h);
 for(let i=0;i<g.length;i++)g[i]=(rgb[4*i]*3+rgb[4*i+1]*6+rgb[4*i+2])/10;
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x;
  out[i]=Math.hypot(g[i+1]-g[i-1],g[i+w]-g[i-w])>52?1:0
 }
 return out
}
function near(map,i,w){
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(map[i+dy*w+dx])return true;
 return false
}
function inspect(){
 const opts=frames().slice(1).reverse();
 content.innerHTML=`<div class="fpLine"><select id="fpResult" aria-label="Результат"></select><label class="fpUpload">Сверить внешний файл<input id="fpExternal" type="file" accept="image/png,image/jpeg,image/webp"></label></div>
 <div id="fpOverlay"><canvas id="fpView"></canvas></div>
 <div class="fpLine"><label>Исходник <input type="range" min="0" max="100" value="65" id="fpMix"> Рендер</label><label><input id="fpEdges" type="checkbox" checked> Расхождения контуров</label></div>
 <p><span class="fpOld">Оранжевый — только в исходнике.</span> <span class="fpNew">Бирюзовый — только в рендере.</span> Тени, растения и смена фактуры тоже могут давать различия. Проверьте линии кровли, окна и проёмы вручную.</p>`;
 const sel=id('fpResult'),mix=id('fpMix'),toggle=id('fpEdges'),canvas=id('fpView'),ctx=canvas.getContext('2d');
 selectFrame(sel,opts,'render_'+project.activeRender);
 let seq=0;
 const display=guard(async(file)=>{
  const n=++seq,rev=version;
  const opt=opts.find(o=>o.key===sel.value);
  const original=await getMedia(mediaKey(file||!opt?'source':'input_'+opt.rid,target));
  const result=file?(await pngDataFromFile(file)).data:opt?await getMedia(mediaKey(opt.key,target)):original;
  if(n!==seq||rev!==version)return;
  if(!original||!result){canvas.width=1;mix.oninput=toggle.onchange=null;throw Error('Для этого кадра нет пары изображений. Выберите другой рендер.')}
  const [a,b]=await Promise.all([imageFrom(original),imageFrom(result)]);
  if(n!==seq||rev!==version)return;
  const scale=Math.min(1,1100/a.width,740/a.height),w=canvas.width=Math.max(1,Math.round(a.width*scale)),h=canvas.height=Math.max(1,Math.round(a.height*scale));
  const mismatch=Math.abs((a.width*b.height)/(a.height*b.width)-1)>.01;
  const overlay=document.createElement('canvas');overlay.width=w;overlay.height=h;
  const pen=overlay.getContext('2d'),mark=pen.createImageData(w,h);
  const A=edges(a,w,h),B=edges(b,w,h);let diffs=0;
  for(let y=4;y<h-4;y++)for(let x=4;x<w-4;x++){
   const i=y*w+x;
   if(A[i]&&!near(B,i,w)){mark.data.set([255,139,34,255],4*i);diffs++}
   else if(B[i]&&!near(A,i,w)){mark.data.set([0,240,223,255],4*i);diffs++}
  }
  pen.putImageData(mark,0,0);
  function paint(){
   ctx.globalAlpha=1;ctx.drawImage(a,0,0,w,h);
   ctx.globalAlpha=+mix.value/100;ctx.drawImage(b,0,0,w,h);ctx.globalAlpha=1;
   if(toggle.checked)ctx.drawImage(overlay,0,0)
  }
  mix.oninput=toggle.onchange=paint;paint();
  note(!file&&!opt?'Загрузите результат или создайте рендер.':(mismatch?'Разные пропорции. Наложение растянуто для сверки. ':'')+(file?'Внешний файл · '+file.name:'Исходник выбранного рендера')+' · '+(diffs?'Есть различия контуров':'Крупных расхождений контуров не найдено'))
 });
 sel.onchange=()=>display();id('fpExternal').onchange=e=>{if(e.target.files[0]){sel.selectedIndex=-1;display(e.target.files[0]);e.target.value=''}};
 display()
}
''')
(root/'forma-series-r30.css').write_text(r'''#fpLaunch,#fpStudio :is(button,select,.fpUpload){border:1px solid #a68f705c;color:inherit;background:transparent;border-radius:8px;cursor:pointer;font:500 14px/1.35 system-ui;padding:10px 13px;min-height:42px}
#fpLaunch{width:100%;margin-bottom:10px;background:#ae926d18}
#fpStudio{box-sizing:border-box;width:min(1140px,96vw);max-height:92dvh;background:#23252a;border:1px solid #535459;color:#eeeae3;border-radius:18px;padding:24px;overflow:auto;font:14px/1.5 system-ui;color-scheme:dark;overscroll-behavior:contain}
#fpStudio::backdrop{background:#090a0bd9}
#fpStudio [hidden],.fpLogo [hidden]{display:none!important}
#fpStudio :is(header,nav,.fpLine){display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}
#fpStudio header div{min-width:0;flex:1}
#fpStudio h2{color:inherit;font-size:23px;margin:2px 0;overflow-wrap:anywhere}
#fpStudio h3{margin:0 0 8px;color:inherit;font-size:17px}
#fpStudio header small{color:#d8b889;letter-spacing:.14em}
#fpStudio #fpExit{font-size:22px;line-height:1}
#fpStudio nav{justify-content:flex-start;border-bottom:1px solid #ffffff20;margin:16px 0;padding-bottom:14px;gap:6px}
#fpStudio :is(.fpPrimary,[aria-pressed=true]){background:#e2c7a2;color:#292319}
#fpStudio :is(button,.fpUpload):hover,#fpLaunch:hover{border-color:#e2c7a2}
#fpStudio :disabled{opacity:.55;cursor:default}
#fpStudio select{max-width:100%;min-width:0;background:#191b1e}
#fpStudio :is(p,small){color:#c3c4c6;font-size:13px;overflow-wrap:anywhere}
#fpStudio footer{color:#dec398;margin-top:12px;overflow-wrap:anywhere}
#fpStudio input{accent-color:#e2c7a2;vertical-align:middle}
#fpStudio .fpUpload{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center}
#fpStudio .fpUpload:focus-within{outline:2px solid #edc893}
#fpStudio .fpUpload input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.fpBatch,.fpCards{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:14px}
.fpBatch aside,.fpCards article{padding:18px;background:#191b1f;border-radius:12px;min-width:0}
.fpBatch aside :is(select,button),.fpCards :is(select,.fpUpload){width:100%;box-sizing:border-box}
#fpSpec{border-block:1px solid #ffffff20;margin:14px 0;padding:12px 0}
#fpSpec p{margin:4px 0}
#fpList>div{display:grid;grid-template-columns:104px minmax(0,1fr) 44px;gap:14px;align-items:center;margin-top:10px;border-top:1px solid #ffffff15;padding-top:10px;overflow-wrap:anywhere}
#fpList img{width:100%;height:68px;object-fit:contain;background:#17191b;border-radius:6px}
#fpList small{display:block}
.fpCards{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:14px}
.fpPhoto{overflow:hidden;background:#101114;aspect-ratio:4/3;margin:14px 0;border-radius:7px;display:grid;place-items:center}
.fpPhoto img{width:100%;height:100%;min-height:0;object-fit:contain;transform:scale(var(--zoom,1));transform-origin:var(--center,50% 50%);cursor:zoom-in}
#fpView{display:block;width:auto;max-width:100%;max-height:50dvh;margin:14px auto}
.fpOld{color:#ffb36c}.fpNew{color:#6be5de}
.fpLogo{display:grid;gap:7px}.fpLogo img{max-width:140px;max-height:54px;background:white;padding:6px}.fpLogo input{max-width:100%}
@media(max-width:740px){#fpStudio{padding:14px}.fpBatch,.fpCards{grid-template-columns:minmax(0,1fr)}#fpStudio nav button{padding:8px 4px;flex:1;font-size:12px}#fpList>div{grid-template-columns:70px minmax(0,1fr) 42px;gap:8px}#fpStudio input[type=range]{width:105px}#fpStudio .fpLine select{width:100%}}
''')

check(root,NEW)
if '--check' in sys.argv:print('R36.14.29 совместима');sys.exit(0)
if not BACK.exists():
 BACK.mkdir(parents=True,mode=0o700)
 for n in OLD:
  if OLD[n]:shutil.copy2(ROOT/n,BACK/n)
check(BACK,OLD);check(ROOT,OLD)
try:publish(root,NEW)
except BaseException:
 publish(BACK,OLD)
 raise
print('FORMA R36.14.30 установлена. Резервная копия:',BACK)
