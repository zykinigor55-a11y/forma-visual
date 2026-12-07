// FORMA Cloud v3: preserve exact IndexedDB terrain in compatible cloud packages.
import {readProjectTerrain,queueProjectTerrain,flushProjectTerrain} from './forma-project-library-r3613.js?v=projects-r6-20261207';
import {storedProjectPackageRecords,replaceProjectPackageRecords,projectPackageRecordKeys} from './forma-project-storage.js';
const MAX=96*1024*1024, HEAD=8*1024*1024, MAGIC='FORMA-CLOUD-1';
const enc=new TextEncoder(), dec=new TextDecoder();
const validId=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9_-]{0,95}$/i.test(s);
const prefixes=['forma-landscape-masterplan-v1-','forma-landscape-3d-extra-v1-','forma-landscape-3d-terrain-v1-','forma-landscape-3d-underlay-v1-','forma-landscape-3d-flora-v1-','forma-landscape-3d-sun-v1-','forma-landscape-3d-atmosphere-v1-','forma-panorama-r198-'];
function allowed(k,pid){return (prefixes.some(p=>k===p+pid||k.startsWith(p+pid+':'))||[prefixes[0]+pid+'-edge-r261',prefixes[5]+pid+'-sakura-light-r257',prefixes[6]+pid+'-live-fog-r216'].includes(k))&&!/backup|token|password|secret|api-key/i.test(k);}
function dbOpen(){return new Promise((ok,no)=>{const r=indexedDB.open('FORMA_LANDSCAPE_MODELS_V1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('models'))r.result.createObjectStore('models')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}
async function readModels(pid){const db=await dbOpen();try{return await new Promise((ok,no)=>{const result=[],t=db.transaction('models','readonly'),r=t.objectStore('models').openCursor();r.onsuccess=()=>{const c=r.result;if(!c)return;if(typeof c.key==='string'&&c.key.startsWith(pid+':'))result.push([c.key,c.value]);c.continue()};t.oncomplete=()=>ok(result);t.onerror=t.onabort=()=>no(t.error);});}finally{db.close()}}
async function pack(pid,projectRecords=false){
 if(!validId(pid))throw Error('Некорректный проект');
 const keys={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(allowed(k,pid))keys[k]=localStorage.getItem(k);}
 if(projectRecords)Object.assign(keys,await storedProjectPackageRecords(pid));
 await flushProjectTerrain(prefixes[2]+pid);keys[prefixes[2]+pid]=JSON.stringify(await readProjectTerrain(prefixes[2]+pid));
 const p=JSON.parse(keys[prefixes[0]+pid]||'null');if(!p?.house||!p?.site||!Array.isArray(p.objects))throw Error('Сначала сохраните проект в редакторе.');
 const models=[],parts=[];let n=0;
 for(const [key,stored] of await readModels(pid)){const r=stored instanceof ArrayBuffer?{bytes:stored,format:'glb',unit:1}:stored;if(!(r?.bytes instanceof ArrayBuffer)||!['glb','fbx'].includes(r.format))continue;models.push({key,format:r.format,unit:Number(r.unit)||1,size:r.bytes.byteLength});parts.push(r.bytes);n+=r.bytes.byteLength;if(n>MAX)throw Error('Модели превышают лимит пакета 96 МБ.');}
 for(const b of [p.house,...(p.buildings||[])])if(typeof b?.modelKey==='string'&&b.modelKey.startsWith('import-')&&!models.some(m=>m.key===pid+':'+b.modelKey))throw Error('В браузере отсутствует модель '+b.modelKey+'; неполный пакет не сохраняем.');
 const header=enc.encode(JSON.stringify({schema:MAGIC,pid,created:new Date().toISOString(),keys,models}));if(header.byteLength>HEAD||n+header.byteLength+4>MAX)throw Error('Пакет слишком большой.');
 const prefix=new ArrayBuffer(4);new DataView(prefix).setUint32(0,header.byteLength);
 return new Blob([prefix,header,...parts],{type:'application/octet-stream'});
}
async function unpack(blob,pid){
 if(blob.size<5||blob.size>MAX)throw Error('Недопустимый размер пакета.');
 const size=new DataView(await blob.slice(0,4).arrayBuffer()).getUint32(0);if(size<2||size>HEAD||size+4>blob.size)throw Error('Повреждён заголовок.');
 const h=JSON.parse(dec.decode(await blob.slice(4,4+size).arrayBuffer()));
 if(h.schema!==MAGIC||h.pid!==pid||!h.keys||!Array.isArray(h.models)||Object.entries(h.keys).some(([k,v])=>!allowed(k,pid)||typeof v!=='string'))throw Error('Пакет не соответствует текущему проекту.');
 const p=JSON.parse(h.keys[prefixes[0]+pid]||'null');if(!p?.house||!p.site||!Array.isArray(p.objects))throw Error('Неполный проект.');
 let offset=4+size;const items=[],seen=new Set();
 for(const m of h.models){if(typeof m.key!=='string'||!m.key.startsWith(pid+':')||seen.has(m.key)||!['glb','fbx'].includes(m.format)||!Number.isFinite(m.unit)||m.unit<=0||!Number.isInteger(m.size)||m.size<1||m.size>35*1024*1024||offset+m.size>blob.size)throw Error('Некорректная модель в пакете.');seen.add(m.key);items.push([m.key,{format:m.format,unit:m.unit,bytes:await blob.slice(offset,offset+m.size).arrayBuffer()}]);offset+=m.size;}
 if(offset!==blob.size)throw Error('Повреждён пакет.');
 for(const b of [p.house,...(p.buildings||[])])if(typeof b?.modelKey==='string'&&b.modelKey.startsWith('import-')&&!seen.has(pid+':'+b.modelKey))throw Error('В пакете отсутствует импортированная модель.');
 return {keys:h.keys,items};
}
async function restore(blob,pid,projectRecords=false){
 const {keys,items}=await unpack(blob,pid);const terrainKey=prefixes[2]+pid,terrain=JSON.parse(keys[terrainKey]||'[]');if(!Array.isArray(terrain)||terrain.some(x=>!Number.isFinite(x)))throw Error('Некорректный рельеф в пакете');delete keys[terrainKey];await flushProjectTerrain(terrainKey);const oldTerrain=await readProjectTerrain(terrainKey);const old={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(allowed(k,pid))old[k]=localStorage.getItem(k);}
 const oldRecords=projectRecords?await storedProjectPackageRecords(pid):{};
 const managed=new Set(projectRecords?projectPackageRecordKeys(pid,oldRecords):[]);
 if(!confirm('Восстановить облачную копию в текущем проекте? Сначала будет скачана резервная копия текущей сцены.'))return;
 if(old[prefixes[0]+pid]||oldRecords[prefixes[0]+pid])download(await pack(pid,projectRecords),pid+'-before-restore.forma');
 const db=await dbOpen();
 try{
  if(projectRecords)await replaceProjectPackageRecords(managed,keys);
  for(const k of Object.keys(old))localStorage.removeItem(k);for(const [k,v] of Object.entries(keys))if(!managed.has(k))localStorage.setItem(k,v);
  await queueProjectTerrain(terrainKey,terrain);
  await new Promise((ok,no)=>{const t=db.transaction('models','readwrite');for(const [k,v] of items)t.objectStore('models').put(v,k);t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error);});
 }catch(e){if(projectRecords)await replaceProjectPackageRecords(managed,oldRecords);for(const k of Object.keys(keys))localStorage.removeItem(k);for(const [k,v] of Object.entries(old))localStorage.setItem(k,v);await queueProjectTerrain(terrainKey,oldTerrain);throw e;}finally{db.close();}
 location.reload();
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
const DRIVE_SCOPE='https://www.googleapis.com/auth/drive.file', DRIVE_API='https://www.googleapis.com/drive/v3/files', DRIVE_UPLOAD='https://www.googleapis.com/upload/drive/v3/files';
let gisPromise;
function loadGIS(){
 if(window.google?.accounts?.oauth2)return Promise.resolve();
 if(!gisPromise)gisPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{if(window.google?.accounts?.oauth2)resolve();else reject(Error('Не удалось загрузить вход Google.'));};s.onerror=()=>reject(Error('Вход Google недоступен.'));document.head.append(s);}).catch(e=>{gisPromise=null;throw e;});
 return gisPromise;
}
function driveAuth(clientId){
 return new Promise((resolve,reject)=>{
  if(!window.google?.accounts?.oauth2){reject(Error('Вход Google ещё не загружен.'));return;}
  const client=google.accounts.oauth2.initTokenClient({client_id:clientId,scope:DRIVE_SCOPE,include_granted_scopes:false,callback:r=>{if(r.error||!r.access_token||!google.accounts.oauth2.hasGrantedAllScopes(r,DRIVE_SCOPE)){reject(Error('Не предоставлен доступ к файлам FORMA.'));return;}resolve(r.access_token);},error_callback:()=>reject(Error('Вход Google отменён или заблокирован.'))});
  client.requestAccessToken({prompt:''});
 });
}
async function driveRequest(url,token,opts={}){
 const r=await fetch(url,{...opts,redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+token,...opts.headers}});
 if(!r.ok)throw Error('Google Drive HTTP '+r.status+(r.status===401?' · войдите заново':r.status===403?' · проверьте доступ и объём хранилища':''));
 return r;
}
async function listDrive(token,q,orderBy='createdTime desc'){
 const p=new URLSearchParams({q:'trashed = false and '+q,fields:'nextPageToken,files(id,name,size,createdTime,webViewLink)',pageSize:'30',orderBy,spaces:'drive'});
 const r=await driveRequest(DRIVE_API+'?'+p,token);return (await r.json()).files||[];
}
async function appFolder(token){
 const q="mimeType = 'application/vnd.google-apps.folder' and appProperties has { key='formaCloud' and value='v2-folder' }";
 const existing=await listDrive(token,q,'createdTime asc');
 if(existing[0])return existing[0];
 const r=await driveRequest(DRIVE_API+'?fields=id,name,webViewLink',token,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'FORMA CLOUD · Приложение',mimeType:'application/vnd.google-apps.folder',appProperties:{formaCloud:'v2-folder'}})});
 return r.json();
}
function dateName(pid){return pid+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'.forma';}
async function driveSave(token,pid,blob){
 const folder=await appFolder(token),name=dateName(pid);
 const init=await driveRequest(DRIVE_UPLOAD+'?uploadType=resumable&fields=id,name,size,webViewLink',token,{method:'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':'application/octet-stream','X-Upload-Content-Length':String(blob.size)},body:JSON.stringify({name,parents:[folder.id],appProperties:{formaCloud:'v2-package',formaPid:pid},mimeType:'application/octet-stream'})});
 const u=new URL(init.headers.get('Location')||'');
 if(u.protocol!=='https:'||!['www.googleapis.com','upload.googleapis.com'].includes(u.hostname)||!u.pathname.startsWith('/upload/drive/'))throw Error('Google не вернул допустимый адрес загрузки.');
 const uploaded=await driveRequest(u.href,token,{method:'PUT',headers:{'Content-Type':'application/octet-stream'},body:blob});
 const info=await uploaded.json();if(!info.id||Number(info.size)!==blob.size)throw Error('Google не подтвердил размер файла. Проверьте список копий, прежде чем повторять.');
 return info;
}
export function openFormaCloud(pid,{projectRecords=false}={}){
 if(!validId(pid))throw Error('Некорректный проект');
 const d=document.createElement('dialog');d.style.cssText='width:min(470px,calc(100vw - 32px));padding:22px;border:1px solid #80766a;border-radius:16px;background:#23282a;color:#eee8df;max-height:85dvh;overflow:auto';
 d.innerHTML='<form method="dialog"><button style="float:right" aria-label="Закрыть">×</button></form><h2>Моё облако · Google Drive</h2><p>Копия текущей сцены, моделей, камер и параметров. Без платёжной карты.</p><div style="display:grid;gap:10px"><button data-local>Скачать полный проект · .forma</button><button data-open>Открыть копию · .forma</button><input type="file" hidden accept=".forma" data-file><a href="https://drive.google.com/drive/my-drive" target="_blank" rel="noopener noreferrer" style="color:#d8c6a8">Открыть Google Диск и загрузить файл вручную</a><hr><details data-setup><summary>Прямое подключение Google Drive</summary><p>Один раз настройте OAuth Client ID в Google Cloud. Доступ только к файлам, созданным приложением. <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" style="color:#d8c6a8">Настройки Google Cloud</a>.</p><label>OAuth Client ID<input data-client type="text" placeholder="…apps.googleusercontent.com" autocomplete="off" style="width:100%"></label><button data-auth>Войти в Google</button><small>Создаётся отдельная закрытая папка «FORMA CLOUD · Приложение». Сохранения создают новые версии, не заменяя старые.</small></details><button data-save disabled>Сохранить новую версию на Google Drive</button><button data-list disabled>Показать облачные копии</button><div data-files style="display:grid;gap:6px"></div><p data-state role="status" aria-live="polite">Ручная копия доступна сразу. Для прямой записи подключите Google.</p></div>';
 document.body.append(d);const q=s=>d.querySelector(s),state=q('[data-state]');let token='',busy=false,loaded=false;
 q('[data-client]').value=localStorage.getItem('forma-drive-client-id-v2')||'';
 const sync=()=>{q('[data-auth]').disabled=busy||!loaded;q('[data-save]').disabled=busy||!token;q('[data-list]').disabled=busy||!token;q('[data-local]').disabled=busy;q('[data-open]').disabled=busy;d.querySelectorAll('[data-files] button').forEach(b=>b.disabled=busy||!token);};
 const run=fn=>async()=>{if(busy)return;busy=true;sync();try{await fn()}catch(e){state.textContent='Ошибка: '+e.message;if(String(e.message).includes('HTTP 401'))token='';}finally{busy=false;sync();}};
 q('[data-setup]').addEventListener('toggle',()=>{if(q('[data-setup]').open&&!loaded){state.textContent='Загружаем вход Google…';loadGIS().then(()=>{loaded=true;state.textContent='Введите Client ID и войдите в Google.';sync();}).catch(e=>{state.textContent=e.message;});}});
 q('[data-auth]').onclick=run(async()=>{const id=q('[data-client]').value.trim();if(!/^[a-z0-9-]+\.apps\.googleusercontent\.com$/i.test(id))throw Error('Укажите OAuth Client ID веб-приложения.');token=await driveAuth(id);localStorage.setItem('forma-drive-client-id-v2',id);state.textContent='Google подключён. Теперь можно сохранять версии проекта.';});
 q('[data-local]').onclick=run(async()=>{state.textContent='Собираем проект…';const b=await pack(pid,projectRecords);download(b,dateName(pid));state.textContent='Копия подготовлена: '+(b.size/1048576).toFixed(1)+' МБ. Загрузите её на Google Диск.';});
 q('[data-open]').onclick=()=>q('[data-file]').click();
 q('[data-file]').onchange=run(async()=>{const file=q('[data-file]').files[0];if(file)await restore(file,pid,projectRecords);q('[data-file]').value='';});
 q('[data-save]').onclick=run(async()=>{state.textContent='Собираем проект…';const b=await pack(pid,projectRecords);if(!confirm('Сохранить новую версию проекта на выбранном Google Диске ('+(b.size/1048576).toFixed(1)+' МБ)?'))return;state.textContent='Загружаем на Google Drive…';const info=await driveSave(token,pid,b);state.textContent='Версия сохранена: '+info.name;});
 q('[data-list]').onclick=run(async()=>{const files=await listDrive(token,"appProperties has { key='formaCloud' and value='v2-package' } and appProperties has { key='formaPid' and value='"+pid+"' }");const host=q('[data-files]');host.replaceChildren();for(const f of files){const btn=document.createElement('button');btn.textContent='Открыть · '+f.name+' · '+(Number(f.size)/1048576).toFixed(1)+' МБ';btn.onclick=run(async()=>{if(Number(f.size)>MAX)throw Error('Копия превышает лимит.');const r=await driveRequest(DRIVE_API+'/'+encodeURIComponent(f.id)+'?alt=media',token);await restore(await r.blob(),pid,projectRecords);});host.append(btn);}state.textContent=files.length?'Последние '+files.length+' версий.':'Облачных копий из приложения пока нет.';});
 d.addEventListener('close',()=>{token='';d.remove()});sync();d.showModal();
}
