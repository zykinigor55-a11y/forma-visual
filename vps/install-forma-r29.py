#!/usr/bin/env python3
# FORMA VISUAL, MCHost image-project workflow. No credential or backend changes.
import sys, pathlib, os, shutil, tempfile, fcntl, hashlib
from pathlib import Path
ROOT=Path('/var/www/html/forma-visual/editor')
BACK=Path('/srv/forma-visual/backups/desk-before-r29')
OLD={'forma-tasks-r29.js': None, 'forma-tasks-r29.css': None, 'app.js': '3b8ab44a5a2e1248f6c3e50edd09665fb334c307b07c019c7c8df5e6cb620c08', 'forma-durable-render-r364.js': '105826860df215fe234d532b27192afb780e4c4cce5008a08ec25a566cdd374f', 'forma-exterior-queue-r1.js': 'e338f9e7b6f2ee1b7eca2bd8abc7eb2ad3effeb787932dd26489b34e9d8b11cf', 'forma-preview.html': 'fa80b010ab49740621331bfb7ff7560fcbc63eb69b526da2cbf077cc7232ea87', 'forma-release.json': 'af18455a92fbf5e480c517fb386de114847f866cf9b6687e1d3c520fd4051f7d'}
NEW={'forma-tasks-r29.js': '070697135ed9fcd29aed294bc0f810b7ec696a84c4f92c2a22ba9c0d4543208f', 'forma-tasks-r29.css': 'e0d97e1dbf1966eff479eb72aa0f1aeadee1d2cb1d621fff8ce19e6751969748', 'app.js': 'd332bbf62ef43ae3de87117dfbf51e338f6dd5e59773715ddcdc1617fa889460', 'forma-durable-render-r364.js': 'abb9087465e759dbbf79dd53309f6c3ccb4b1a94304af93135673b840009a89a', 'forma-exterior-queue-r1.js': '4499dbb3c2acbdcfa04d6af653c239963bce6c4a292852f68ccba2e7980f49cf', 'forma-preview.html': '2d9aed1a4b8caed05fa10219f7f100f5575010b90714941da08f56c8fd3e0f2d', 'forma-release.json': '89598fc98476226b0e49f40a3052e0b2479132f375fe8eeae7e5220ee8e9049e'}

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
c='forma-durable-render-r364.js'
h='forma-preview.html'
change(c,'retrySubmission=true,','retrySubmission=true,stopWatching=()=>false,')
change(c,'while(Date.now()-start<16*60*1000){','while(Date.now()-start<16*60*1000){\n   if(stopWatching())return;')
change(c,'missingSince=null;const j=await r.json();keep','missingSince=null;const j=await r.json();if(stopWatching())return;keep')
change(q,"'./forma-durable-render-r364.js'","'./forma-durable-render-r364.js?v=desk29'")
change(q,"function client(onStatus){return createDurableRenderClient({","function client(onStatus,control){return createDurableRenderClient({stopWatching:()=>control.detached,")
change(q,'onStatus:(phase,j)=>onStatus(', 'onStatus:(phase,j)=>{control.phase(phase,j);onStatus(')
change(q,'[phase]||phase,j)});}', '[phase]||phase,j)}});}')
change(q,' const queue=client(',''' const bg=make('button','В фон · продолжить работу');
 bg.id='faBackground';bg.hidden=true;d.append(bg);
 let jobId=null,detach,submitted=false;
 const control={detached:false,phase(phase,j){
  if(!submitted||this.detached)return;
  if(j?.jobId)jobId=j.jobId;
  bg.hidden=!jobId||!['queued','running','processing'].includes(phase);
 }};
 async function send(payload,meta){
  jobId=null;submitted=true;
  const wait=new Promise((_,reject)=>{detach=reject});
  try{
   return await Promise.race([queue.submit(JSON.stringify(payload),{...meta,sourceKey:expected.sourceKey}),wait]);
  }finally{bg.hidden=true;submitted=false;detach=null}
 }
 bg.onclick=()=>{
  if(!detach||bg.hidden||!jobId)return;
  control.detached=true;
  detach(Error('Выполняется в фоне'));
 };
 function minimize(){
  close();
  window.FORMA_STUDIO.close();
  window.FORMA_TASKS.watch(jobId);
 }
 const queue=client(''')
change(q,'progress.update(phase,j)});','progress.update(phase,j)},control);')
change(q,'await queue.submit(JSON.stringify(payload),meta)','await send(payload,meta)')
change(q,'await queue.submit(JSON.stringify(payload),{model:', 'await send(payload,{model:')
change(q,"lock(false);if(output)", "lock(false);if(control.detached){minimize();return}if(output)")
change(q,'lock(false);history();if(output)','lock(false);if(control.detached){minimize();return}history();if(output)')
change(q,'if(binding)id=await art.saveResult(url,label,{...binding,suppressReview:true});',"if(binding)id=await art.saveResult(url,label,{...binding,suppressReview:true,queueId:label.startsWith('Кадрирование')?null:jobId});")
js('batchLabel:label,gallerySaved:false','batchLabel:label,queueId:expected.queueId||null,gallerySaved:false')
change(h,'app.js?v=desk28','app.js?v=desk29')
change(h,'forma-exterior-queue-r1.js?v=4','forma-exterior-queue-r1.js?v=desk29')
change(h,'<link rel="stylesheet" href="forma-desk-r28.css">','''<link rel="stylesheet" href="forma-desk-r28.css">
<link rel="stylesheet" href="forma-tasks-r29.css">''')
change(h,'<script src="forma-desk-r28.js"></script>','''<script src="forma-desk-r28.js"></script>
<script type="module" src="forma-tasks-r29.js"></script>''')
for n in [h,'forma-release.json']:change(n,'R36.14.28','R36.14.29')
change(q,'if(!submitted||this.detached)return;', 'if(!submitted||this.detached||!window.FORMA_TASKS)return;')
change(q,"if(j?.jobId)jobId=j.jobId;", "if(!jobId&&j?.jobId)jobId=j.jobId;")
change(q,"jobId=null;submitted=true;", """const pending=queue.list().find(j=>j.projectId===meta.projectId&&j.sourceKey===expected.sourceKey&&
   (j.baseRenderId||null)===(meta.baseRenderId||null)&&(j.task||null)===(meta.task||null)&&
   ['queued','submitting','processing','running','unknown','missing','submission_error'].includes(j.status));
  if(pending&&!confirm('По этому кадру есть незавершённое или неподтверждённое задание '+pending.id.slice(0,8)+'. Отмена позволит проверить его в «Задачах». Всё равно отправить ещё один платный запрос?'))throw Error('Повторная отправка отменена.');
  jobId=null;submitted=true;""")
(root/'forma-tasks-r29.js').write_text(r'''import {composite,decode} from './forma-exterior-premium-r2.js?v=2';
const key='forma-exterior-queue-jobs-r1',tokenKey='forma-render-device-token-r300';
const states={submitting:'Отправка',queued:'В очереди',running:'Генерация',processing:'Обработка',completed:'Готово',expired:'Срок истёк',failed:'Ошибка',unknown:'Уточните статус',missing:'Не найдено',submission_error:'Приём не подтверждён',cancelled:'Отменено',rejected:'Отклонено'};
const active=j=>['submitting','queued','running','processing'].includes(j.status);
const category=j=>active(j)?'active':j.status==='completed'?'ready':'issues';
const byId=id=>document.getElementById(id);
const owner=j=>projects.find(p=>p.id===j.projectId);
const saved=j=>owner(j)?.renders.find(r=>r.queueId===j.id);
const api=window.FORMA_ART_BRIDGE;
const read=store=>{
 try{
  const a=JSON.parse(localStorage.getItem(store)||'[]');
  return Array.isArray(a)?a.filter(j=>/^[a-z0-9_-]{1,100}$/i.test(j?.id)):[];
 }catch{return []}
};
const list=()=>[...read(key),...read('forma-queue-r364-jobs').map(j=>({...j,legacy:true}))].sort((a,b)=>b.created-a.created);
const busy=new Set(),messages=new Map(),retry=new Map();
let filter='all',mode='tasks',limit=24,selected=0;
function element(tag,text,cls){
 const el=document.createElement(tag);el.className=cls||'';el.textContent=text;return el
}
function button(label,fn,cls){
 const b=element('button',label,cls);b.type='button';b.onclick=fn;return b
}
const panel=document.createElement('dialog');
panel.id='faQueue';panel.setAttribute('aria-labelledby','fqTitle');
panel.innerHTML=`<header><div><small>FORMA / СТУДИЯ</small><h2 id="fqTitle"></h2></div><button aria-label="Закрыть" id="fqClose">×</button></header>
<input type="search" aria-label="Поиск" id="fqSearch" autocomplete="off">
<nav id="fqFilter" aria-label="Статус заданий"></nav>
<div id="fqRows"></div><footer role="status" id="fqNote"></footer>`;
document.body.append(panel);
const rows=byId('fqRows'),search=byId('fqSearch'),nav=byId('fqFilter'),note=byId('fqNote');
byId('fqClose').onclick=()=>panel.close();
const notify=t=>{note.textContent=t;if(!panel.open)api.notify(t)};
const go=fn=>async()=>{panel.close();try{await fn()}catch(e){api.notify(e.message)}};
const commands=[
 ['Проект · исходник и версии','project'],['Экстерьер · рендер','render'],['Интерьер · рендер','interior'],
 ['Материалы · отделка','materials'],['Атмосфера · свет и погода','atmosphere'],['Благоустройство','landscape'],
 ['Детали и серии','frames'],['Новый ракурс','angles'],['Видео · Cinema','animation'],['Настройки изображения','settings']
];
function findTools(){
 const options=[['Задачи рендера',()=>open('tasks')],...commands.map(([label,id])=>[label,go(()=>window.FORMA_STUDIO.open(id))]),
 ['Мои проекты',go(async()=>{await window.FORMA_STUDIO.open('project');byId('projectSwitch').click()})],
 ['Открыть файл .forma',go(async()=>{await window.FORMA_STUDIO.open('project');window.formaDesk.open()})]];
 for(const [label,fn] of options){
  if(label.toLowerCase().includes(search.value.trim().toLowerCase()))rows.append(button(label,fn,'fqTool'));
 }
 if(!rows.children.length)rows.append(element('p','Инструмент не найден'));
 else rows.children[selected=0].classList.add('current');
}
function draw(){
 if(!panel.open)return;
 const pos=rows.scrollTop,focus=document.activeElement?.dataset.focus;
 rows.replaceChildren();
 if(mode==='find'){findTools();return}
 const jobs=list(),q=search.value.toLowerCase().trim();
 nav.replaceChildren();
 for(const [id,label] of [['all','Все'],['active','В работе'],['ready','Готовые'],['issues','Проверить']]){
  const n=jobs.filter(j=>id==='all'||category(j)===id).length;
  const b=button(label+' '+n,()=>{filter=id;limit=24;draw()});
  b.dataset.focus=id;b.setAttribute('aria-pressed',String(filter===id));nav.append(b);
 }
 const shown=jobs.filter(j=>(filter==='all'||category(j)===filter)&&[owner(j)?.name,j.model,j.id].join(' ').toLowerCase().includes(q));
 if(!shown.length)rows.append(element('p',jobs.length?'Нет подходящих заданий':'После запуска рендера здесь появятся его статус и результат.'));
 for(const j of shown.slice(0,limit)){
  const card=element('article',''),head=element('div','','fqLine'),actions=element('div','','fqActions');
  const p=owner(j);
  head.append(element('strong',p?.name||'Архив'),element('span',states[j.status]||'Уточните статус',category(j)));
  const date=new Date(j.created).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  card.append(head,element('small',[date,j.model,j.resolution,j.id.slice(0,8)].filter(Boolean).join(' · ')));
  if(messages.has(j.id))card.append(element('p',messages.get(j.id)));
  function action(label,fn,cls){
   const b=button(label,()=>run(j,fn),cls);b.dataset.focus=j.id+label;b.disabled=busy.has(j.id);actions.append(b);
  }
  if(!j.legacy){
   if(j.status==='completed'){
    action('Скачать',()=>obtain(j,false));
    if(p&&j.sourceKey&&!saved(j)){
     if(project.id===p.id)action('Добавить в проект',()=>obtain(j,true),'primary');
     else action('Открыть проект',async()=>{
      if(api.snapshot().busy||uploadBusy)throw Error('Дождитесь окончания обработки');
      panel.close();await window.FORMA_STUDIO.open('project');await api.selectProject(p.id);open('tasks')
     });
    }
    if(saved(j))card.append(element('small','Сохранено в проекте','ready'));
   }else action('Проверить статус',()=>check(j));
  }else card.append(element('small','Локальная история другой очереди'));
  action('Номер',async()=>{try{await navigator.clipboard.writeText(j.id);notify('Номер скопирован')}catch{notify(j.id)}});
  card.append(actions);rows.append(card)
 }
 if(shown.length>limit)rows.append(button('Показать ещё',()=>{limit+=24;draw()}));
 rows.scrollTop=pos;
 if(focus)[...panel.querySelectorAll('[data-focus]')].find(x=>x.dataset.focus===focus)?.focus({preventScroll:true})
}
async function request(j,suffix=''){
 const token=localStorage.getItem(tokenKey);
 if(!token)throw Error('Откройте «Рендер» и проверьте доступ к API.');
 const r=await fetch('/api/queue/jobs/'+encodeURIComponent(j.id)+suffix,{method:'GET',headers:{Authorization:'Bearer '+token},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(suffix?45000:10000)});
 if([401,403].includes(r.status))throw Error('Проверьте доступ в разделе «Рендер».');
 if(r.status===404)throw Error('Сервер не нашёл задание. Проверьте номер перед повтором.');
 if(!r.ok)throw Error('Сервер недоступен · '+r.status);
 return r.json()
}
async function check(j){
 const data=await request(j);
 if((data.jobId&&data.jobId!==j.id)||!Object.hasOwn(states,data.status))throw Error('Сервер не подтвердил статус.');
 const jobs=read(key),entry=jobs.find(x=>x.id===j.id);
 if(!entry||entry.status==='completed')return;
 Object.assign(entry,{status:data.status,checked:Date.now()});
 if(data.billing!=null)entry.billing=data.billing;
 localStorage.setItem(key,JSON.stringify(jobs));
 if(data.status==='completed')notify((owner(j)?.name||'Экстерьер')+' · рендер готов');
 else if(!active(entry))notify(states[entry.status]+' · проверьте задание');
}
async function obtain(j,add){
 const p=owner(j),data=await request(j,'/result'),mime=data.mimes?.[0]||'image/png';
 if((data.jobId&&data.jobId!==j.id)||!['image/png','image/jpeg','image/webp'].includes(mime)||!data.images?.[0])throw Error('Сервер не вернул изображение');
 let url='data:'+mime+';base64,'+data.images[0];
 await decode(url);
 let input;
 if(add||j.task==='insert'){
  if(!p||(!j.sourceKey&&!j.baseRenderId)||j.sourceKey&&j.sourceKey!==(p.sourceRevision||String(p.angle||1)))throw Error('Исходник изменился. Добавление в этот проект недоступно.');
  input=await getMedia(mediaKey(j.baseRenderId?'render_'+j.baseRenderId:'source',p.id));
  if(!input)throw Error('Исходный кадр не найден');
  if(j.task==='insert'){
   if(!j.patchRect||!j.baseRenderId)throw Error('Нет данных локальной вставки');
   url=await composite(input,url,j.patchRect)
  }
 }
 if(!add){
  const a=element('a','');a.href=url;a.download='FORMA-'+j.id.slice(0,8)+'.'+url.slice(11,url.indexOf(';')).replace('jpeg','jpg');
  document.body.append(a);a.click();a.remove();return
 }
 const snap=api.snapshot();
 if(snap.projectId!==p.id||snap.sourceKey!==j.sourceKey||saved(j))throw Error('Проверьте проект и выбранный кадр.');
 if(!api.acquire({silentProgress:true}))throw Error('Редактор занят');
 try{
  const id=await api.saveResult(url,'Экстерьер · '+j.resolution,{...snap,image:input,suppressReview:true,queueId:j.id});
  const stored=JSON.parse(localStorage.getItem(STKEY)||'{}');
  if(!stored.projects?.find(x=>x.id===p.id)?.renders?.some(x=>x.id===id))throw Error('Проверьте место в браузере и скачайте файл');
  notify('Результат добавлен в проект');
 }finally{api.release()}
}
async function run(j,fn){
 if(busy.has(j.id))return;
 busy.add(j.id);messages.delete(j.id);draw();
 try{await fn();retry.delete(j.id)}
 catch(e){
  messages.set(j.id,e.name==='TypeError'||e.name==='TimeoutError'?'Нет связи. Проверьте статус позже. Новый запрос на рендер не отправлялся.':e.message);
  retry.set(j.id,Date.now()+60000)
 }finally{busy.delete(j.id);update();draw()}
}
const launcher=button('Задачи',()=>open('tasks')),finder=button('Поиск',()=>open('find'));
launcher.id='fqLaunch';finder.id='fqFind';finder.title='Поиск инструментов · Alt+K';
function update(){
 const n=list().filter(active).length;
 launcher.textContent='Задачи'+(n?' · '+n:'');
 const b=document.querySelector('[data-fd="jobs"]');if(b)b.textContent=launcher.textContent;
}
function tick(){
 if(document.hidden)return;
 const now=Date.now();
 for(const j of read(key).filter(j=>active(j)&&now-j.created<3600000&&now>=(retry.get(j.id)||0)&&!busy.has(j.id)).slice(0,3)){
  if(document.querySelector('[data-exterior-render-dialog][open]'))break;
  run(j,()=>check(j))
 }
 update()
}
function open(next){
 mode=next;filter='all';limit=24;search.value='';nav.hidden=mode==='find';
 byId('fqTitle').textContent=mode==='find'?'Инструменты':'Задачи рендера';
 search.placeholder=mode==='find'?'Например, материалы':'Проект, модель или номер';
 note.textContent=mode==='find'?'↑ ↓  Выбор    ·    Enter  Открыть    ·    Esc  Закрыть':'Статусы экстерьера обновляются автоматически в течение часа. Проверка не запускает рендер.';
 if(!panel.open)panel.showModal();
 draw();rows.scrollTop=0;search.focus();
 if(mode==='tasks')tick()
}
search.oninput=()=>{limit=24;draw();rows.scrollTop=0};
search.onkeydown=e=>{
 if(mode!=='find')return;
 const items=rows.querySelectorAll('button');if(!items.length)return;
 if(e.key==='Enter'){e.preventDefault();items[selected]?.click()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();items[selected].classList.remove('current');
  selected=(selected+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
  items[selected].classList.add('current');items[selected].scrollIntoView({block:'nearest'})
 }
};
window.addEventListener('keydown',e=>{
 if(panel.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();panel.close();return}
 if(!e.altKey||e.ctrlKey||e.metaKey||e.code!=='KeyK'||e.repeat||e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]:not(#formaStudioWorkspace)')||!byId('dialogCover').hidden||api.snapshot()?.busy)return;
 e.preventDefault();e.stopImmediatePropagation();open('find')
},true);
document.addEventListener('click',e=>{
 if(e.target.closest('[data-fd="jobs"]')){e.stopImmediatePropagation();open('tasks')}
},true);
function init(){
 const bar=element('div','','fqBar');bar.append(finder,launcher);
 document.querySelector('#formaStudioHome .fa-studio-home-heading')?.after(bar);
 update();setInterval(tick,8000);tick()
}
window.FORMA_TASKS={watch(){update();notify('Рендер в фоне · результат в разделе «Задачи»');tick()},open:()=>open('tasks')};
window.addEventListener('storage',e=>{if(e.key===key){update();draw()}});
document.addEventListener('visibilitychange',tick);
if(window.FORMA_STUDIO_READY)init();else document.addEventListener('forma:studio-ready',init,{once:true});
''')
(root/'forma-tasks-r29.css').write_text(r'''.fqBar{display:flex;gap:8px;justify-content:flex-end;margin:-5px 0 15px}
.fqBar button,#faQueue button,#faBackground{appearance:none;cursor:pointer;background:transparent;color:inherit;border:1px solid #aa957b77;border-radius:8px;padding:9px 14px;font:500 14px/1.3 system-ui;min-height:40px}
#faBackground{margin-top:14px;width:100%;background:#dfc7a6;color:#241e19}
#faBackground[hidden],#faQueue [hidden]{display:none!important}
#faQueue{color:#f3f1ec;background:#24262b;border:1px solid #505359;border-radius:18px;padding:22px;width:min(590px,94vw);max-height:88dvh;box-sizing:border-box;font:14px/1.45 system-ui;box-shadow:0 20px 70px #0006;overflow:auto}
#faQueue::backdrop{background:#08090bc4}
#faQueue :is(header,.fqLine,.fqActions,nav){display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#faQueue :is(header,.fqLine){justify-content:space-between}
#faQueue h2{font-size:24px;margin:2px 0 12px;color:inherit}
#faQueue :is(small,footer){color:#c1c2c6;font-size:12px}
#faQueue header small{letter-spacing:.13em;color:#d9bd98}
#faQueue input{width:100%;display:block;padding:12px 14px;color:inherit;background:#191b20;border:1px solid #686863;border-radius:8px;font-size:16px;margin-bottom:12px}
#faQueue button:hover,#faQueue .current,.fqBar button:hover{background:#a585542b}
#faQueue button:is([aria-pressed=true],.primary){background:#dec5a4;color:#221c16}
#faQueue button:disabled{opacity:.55}
#faQueue :focus-visible,.fqBar :focus-visible{outline:2px solid #d5ab73;outline-offset:1px}
#fqRows{max-height:46dvh;overflow:auto;overscroll-behavior:contain;margin:10px 0;overflow-wrap:anywhere}
#faQueue article{padding:14px 0;border-top:1px solid #ffffff24}
#faQueue .fqActions{margin:10px 0 0}
#faQueue article small{display:block;margin:4px 0}
#faQueue article p,#faQueue .issues{color:#ffb79b}
#faQueue .ready{color:#addab8}
#faQueue .active{color:#e2c89d}
#faQueue .fqTool{display:block;width:100%;text-align:left;border-color:transparent;padding:12px}
#faQueue nav button{padding:7px 10px;font-size:13px}
@media(max-width:600px){#faQueue{padding:15px}#faQueue #fqFilter{display:grid;grid-template-columns:1fr 1fr}.fqBar button{flex:1}#fqRows{max-height:39dvh}}
''')

check(root,NEW)
if '--check' in sys.argv:print('R36.14.28 совместима');sys.exit(0)
if not BACK.exists():
 BACK.mkdir(parents=True,mode=0o700)
 for n in OLD:
  if OLD[n]:shutil.copy2(ROOT/n,BACK/n)
check(BACK,OLD);check(ROOT,OLD)
try:publish(root,NEW)
except BaseException:
 publish(BACK,OLD)
 raise
print('FORMA R36.14.29 установлена. Резервная копия:',BACK)
