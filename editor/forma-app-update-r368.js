/* FORMA R36.14.4: installed PWA release manifest and explicit safe reload. */
(()=>{
function newer(a,b){const x=a.slice(1).split('.').map(Number),y=b.slice(1).split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0;}return false}
function valid(v){return typeof v==='string'&&/^R\d+(\.\d+)+$/.test(v)}
(function boot(){
'use strict';
const local=document.querySelector('meta[name="forma-release"]')?.content;if(!valid(local))return;
let remote=null,checking=false,banner,account,dialog,homeStatus,homeButton,reloadOffered=false,applying=false;
const available=()=>valid(remote)&&newer(remote,local);
const active=()=>{try{if(window.FORMA_ART_BRIDGE?.snapshot?.()?.busy)return true;if(document.body.classList.contains('fa-studio-tool-open'))return true;const p=document.getElementById('renderProgress');if(p&&!p.hidden&&p.getClientRects().length)return true;const job=JSON.parse(localStorage.getItem('forma:last-render-job:v1')||'null');if(job?.jobId&&Date.now()-(job.created||0)<20*60*1000)return true;}catch{}return false};
function element(tag,txt){const e=document.createElement(tag);if(txt)e.textContent=txt;return e}
function buttons(){return [account?.querySelector('button'),homeButton].filter(Boolean)}
function refresh(){const label='Текущая версия: '+local+(available()?' · Доступна '+remote:'');const action=available()?'Обновить до '+remote:reloadOffered?'Перезагрузить приложение':'Проверить обновления';if(banner){banner.hidden=false;homeStatus.textContent=label;homeButton.textContent=action}if(account){account.querySelector('small').textContent=label;account.querySelector('button').textContent=action}}
function tell(message){if(account)account.querySelector('small').textContent=message;if(homeStatus)homeStatus.textContent=message}
function freshURL(file){const u=new URL(file,location.href);u.searchParams.set('_update',String(Date.now())+'-'+Math.random().toString(36).slice(2));return u}
async function fresh(file,signal){const res=await fetch(freshURL(file),{cache:'no-store',credentials:'same-origin',signal});if(!res.ok)throw Error('HTTP '+res.status);return res}
async function htmlVersion(signal){const res=await fresh('./forma-preview.html',signal);const v=new DOMParser().parseFromString(await res.text(),'text/html').querySelector('meta[name="forma-release"]')?.content;if(!valid(v))throw Error('invalid HTML release');return v}
async function check(manual=false){
 if(checking||applying)return;checking=true;buttons().forEach(b=>b.disabled=true);
 if(manual)tell('Проверяем опубликованную сборку…');
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{
  let declared=null;try{const v=(await (await fresh('./forma-release.json',ctl.signal)).json()).version;if(valid(v))declared=v;}catch{}
  // Check actual HTML on manual checks or when a newer manifest is advertised.
  // Older releases without a manifest still use the HTML fallback.
  const served=(manual||!declared||newer(declared,local))?await htmlVersion(ctl.signal):declared;
  if(declared&&newer(declared,served)){remote=null;reloadOffered=false;refresh();tell('Новая сборка '+declared+' ещё публикуется. Установлена '+local);return}
  remote=served;reloadOffered=manual&&!available();refresh();
  if(manual){if(available())tell('Установлена '+local+' · доступна '+remote+'. Нажмите «Обновить».');else if(remote===local)tell('На сервере '+remote+'. Можно перезагрузить приложение без удаления проектов.');else tell('Сервер вернул более старую сборку '+remote+'; установлена '+local+'. Не обновляйте до старой версии.');}
  else if(available()){tell('Доступна новая версия '+remote+' · установлена '+local);autoOnHome();}
 }catch{if(manual){remote=null;reloadOffered=false;refresh();tell('Не удалось проверить сервер. Проверьте интернет и повторите. Установлена '+local);}}
 finally{clearTimeout(timer);checking=false;buttons().forEach(b=>b.disabled=false)}
}
// Auto-update only on the idle home screen, never inside an editor or during rendering.
function autoOnHome(){
 const h=document.getElementById('formaStudioHome'),q=new URLSearchParams(location.search);
 if(!available()||applying||document.hidden||active()||!h||h.hidden||!h.getClientRects().length||h.closest('[hidden]')||document.querySelector('dialog[open]')||q.has('tool')||q.has('project')||document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))return;
 const style=getComputedStyle(h);if(style.visibility==='hidden'||style.display==='none')return;
 try{const key='forma:auto-update:'+remote;if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1')}catch{return}
 applying=true;const u=freshURL('./forma-preview.html');u.searchParams.set('v',remote);u.searchParams.set('pwaUpdate','1');location.replace(u.href);
}
function apply(){
 if(applying)return;if(active()){alert('Сначала сохраните проект, завершите рендер и вернитесь на главный экран.');return}if(dialog?.open)return;
 if(valid(remote)&&newer(local,remote)){tell('Сервер вернул старую сборку. Повторите проверку позднее.');reloadOffered=false;refresh();return}
 dialog=element('dialog');dialog.id='formaUpdateDialog';const h=element('h3',available()?'Обновление FORMA':'Перезагрузка FORMA'),p=element('p','Сохраните проект и завершите текущие рендеры. Обновление не удаляет сохранённые проекты, галерею или настройки.'),yes=element('button','Сохранил · обновить'),no=element('button','Позже');no.style.marginLeft='8px';yes.type=no.type='button';
 yes.onclick=async()=>{if(active()){dialog.close();alert('Сначала завершите текущую обработку.');return}if(applying)return;applying=true;yes.disabled=true;try{await Promise.race([(async()=>{const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.update()})(),new Promise(resolve=>setTimeout(resolve,1800))])}catch{}const u=freshURL('./forma-preview.html');u.searchParams.set('v',available()?remote:local);u.searchParams.set('pwaUpdate','1');location.replace(u.href)};
 no.onclick=()=>dialog.close();dialog.append(h,p,yes,no);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();dialog=null},{once:true});dialog.showModal()
}
function mount(){
 const home=document.getElementById('formaStudioHome'),cabinet=document.getElementById('cabinetAccount');
 const action=()=>available()||reloadOffered?apply():check(true);
 if(home&&!banner){banner=element('section');banner.id='formaUpdateNotice';banner.hidden=true;const copy=element('div'),b=element('strong','Обновление FORMA'),s=element('small'),btn=element('button','Проверить обновления');homeStatus=s;homeButton=btn;btn.type='button';btn.onclick=action;copy.append(b,s);banner.append(copy,btn);home.prepend(banner)}
 if(cabinet&&!account){account=element('section');account.id='formaUpdateAccount';const b=element('strong','Обновление приложения'),s=element('small'),btn=element('button');btn.type='button';btn.style.marginTop='10px';btn.onclick=action;account.append(b,s,btn);cabinet.append(account)}refresh()
}
function start(){
 mount();document.addEventListener('forma:studio-ready',()=>{if(!banner||!account)mount()},{once:true});
 if(!banner||!account){let n=0;const timer=setInterval(()=>{if(!banner||!account)mount();if(banner&&account||++n>=20)clearInterval(timer)},500)}
 const idleCheck=()=>{if(document.hidden||document.documentElement.classList.contains('forma-intro-pending'))return;const cb=()=>{if(!document.hidden)check()};if('requestIdleCallback'in window)requestIdleCallback(cb,{timeout:3000});else setTimeout(cb,500)};
 const first=setInterval(()=>{if(!document.documentElement.classList.contains('forma-intro-pending')){clearInterval(first);idleCheck()}},700);
 setInterval(idleCheck,180000);document.addEventListener('visibilitychange',idleCheck);window.addEventListener('pageshow',idleCheck);window.addEventListener('online',idleCheck);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
})();
