// FORMA Cloud v1. Local package + private R2 endpoint; no render calls.
const MAX=96*1024*1024, HEAD=8*1024*1024, MAGIC='FORMA-CLOUD-1';
const enc=new TextEncoder(), dec=new TextDecoder();
const validId=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9_-]{0,95}$/i.test(s);
const prefixes=['forma-landscape-masterplan-v1-','forma-landscape-3d-extra-v1-','forma-landscape-3d-terrain-v1-','forma-landscape-3d-underlay-v1-','forma-landscape-3d-flora-v1-','forma-landscape-3d-sun-v1-','forma-landscape-3d-atmosphere-v1-','forma-panorama-r198-'];
function allowed(k,pid){return (prefixes.some(p=>k===p+pid||k.startsWith(p+pid+':'))||[prefixes[0]+pid+'-edge-r261',prefixes[5]+pid+'-sakura-light-r257',prefixes[6]+pid+'-live-fog-r216'].includes(k))&&!/backup|token|password|secret|api-key/i.test(k);}
function dbOpen(){return new Promise((ok,no)=>{const r=indexedDB.open('FORMA_LANDSCAPE_MODELS_V1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('models'))r.result.createObjectStore('models')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}
async function readModels(pid){const db=await dbOpen();try{return await new Promise((ok,no)=>{const result=[],t=db.transaction('models','readonly'),r=t.objectStore('models').openCursor();r.onsuccess=()=>{const c=r.result;if(!c)return;if(typeof c.key==='string'&&c.key.startsWith(pid+':'))result.push([c.key,c.value]);c.continue()};t.oncomplete=()=>ok(result);t.onerror=t.onabort=()=>no(t.error);});}finally{db.close()}}
async function pack(pid){
 if(!validId(pid))throw Error('Некорректный проект');
 const keys={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(allowed(k,pid))keys[k]=localStorage.getItem(k);}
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
async function restore(blob,pid){
 const {keys,items}=await unpack(blob,pid);const old={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(allowed(k,pid))old[k]=localStorage.getItem(k);}
 if(!confirm('Восстановить облачную копию в текущем проекте? Сначала будет скачана резервная копия текущей сцены.'))return;
 if(old[prefixes[0]+pid])download(await pack(pid),pid+'-before-restore.forma');
 const db=await dbOpen();
 try{
  for(const k of Object.keys(old))localStorage.removeItem(k);for(const [k,v] of Object.entries(keys))localStorage.setItem(k,v);
  await new Promise((ok,no)=>{const t=db.transaction('models','readwrite');for(const [k,v] of items)t.objectStore('models').put(v,k);t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error);});
 }catch(e){for(const k of Object.keys(keys))localStorage.removeItem(k);for(const [k,v] of Object.entries(old))localStorage.setItem(k,v);throw e;}finally{db.close();}
 location.reload();
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
export function openFormaCloud(pid){
 if(!validId(pid))throw Error('Некорректный проект');
 const d=document.createElement('dialog');d.style.cssText='width:min(470px,calc(100vw - 32px));padding:22px;border:1px solid #80766a;border-radius:16px;background:#23282a;color:#eee8df;max-height:85dvh;overflow:auto';
 d.innerHTML='<form method="dialog"><button style="float:right" aria-label="Закрыть">×</button></form><h2>Моё облако</h2><p>Полная копия текущей сцены с импортированными моделями и настройками. Галерея готовых рендеров пока отдельно.</p><div style="display:grid;gap:10px"><button data-local>Скачать полный проект · .forma</button><button data-open>Открыть локальную копию · .forma</button><input type="file" hidden accept=".forma" data-file><hr><label>Адрес закрытого Cloudflare Worker<input data-endpoint type="url" placeholder="https://…workers.dev" style="width:100%"></label><label>Ключ облака<input data-token type="password" autocomplete="off" style="width:100%"></label><button data-save>Сохранить в облако</button><button data-load>Восстановить из облака</button><p data-state role="status" aria-live="polite">Для облачных операций сначала настройте закрытый R2 Worker. Локальная копия работает без облака.</p></div>';
 document.body.append(d);const q=s=>d.querySelector(s),state=q('[data-state]'),buttons=[...d.querySelectorAll('button:not([aria-label])')];
 q('[data-endpoint]').value=localStorage.getItem('forma-cloud-endpoint-v1')||'';
 function connection(){const u=new URL(q('[data-endpoint]').value.trim());if(u.protocol!=='https:'||!u.hostname.endsWith('.workers.dev')||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Укажите HTTPS-адрес своего Worker на workers.dev.');const token=q('[data-token]').value.trim();if(token.length<32)throw Error('Введите ключ облака (не менее 32 символов).');localStorage.setItem('forma-cloud-endpoint-v1',u.origin);return {url:u.origin+'/v1/project/'+encodeURIComponent(pid),headers:{Authorization:'Bearer '+token}};}
 const run=fn=>async()=>{buttons.forEach(b=>b.disabled=true);try{await fn()}catch(e){state.textContent='Ошибка: '+e.message;}finally{buttons.forEach(b=>b.disabled=false);}};
 q('[data-local]').onclick=run(async()=>{state.textContent='Собираем проект…';const b=await pack(pid);download(b,pid+'.forma');state.textContent='Копия подготовлена: '+(b.size/1048576).toFixed(1)+' МБ.'});
 q('[data-open]').onclick=()=>q('[data-file]').click();q('[data-file]').onchange=run(async()=>{const f=q('[data-file]').files[0];if(f)await restore(f,pid);q('[data-file]').value='';});
 q('[data-save]').onclick=run(async()=>{const {url,headers}=connection();state.textContent='Собираем проект…';const b=await pack(pid);const old=await fetch(url,{method:'HEAD',headers,cache:'no-store'});if(![200,404].includes(old.status))throw Error('Облако HTTP '+old.status);if(old.ok&&!confirm('Заменить текущую облачную копию этого проекта?'))return;const etag=old.headers.get('ETag');if(old.ok&&!etag)throw Error('Облако не передало версию копии.');const condition=old.ok?{'If-Match':etag}:{'If-None-Match':'*'};state.textContent='Отправляем '+(b.size/1048576).toFixed(1)+' МБ…';const r=await fetch(url,{method:'PUT',headers:{...headers,...condition,'Content-Type':'application/octet-stream'},body:b});if(!r.ok)throw Error('Загрузка HTTP '+r.status);state.textContent='Облачная копия сохранена.';});
 q('[data-load]').onclick=run(async()=>{const {url,headers}=connection();state.textContent='Загружаем облачную копию…';const r=await fetch(url,{headers,cache:'no-store'});if(!r.ok)throw Error('Облако HTTP '+r.status);if(Number(r.headers.get('Content-Length'))>MAX)throw Error('Пакет слишком большой.');await restore(await r.blob(),pid);});
 d.addEventListener('close',()=>{q('[data-token]').value='';d.remove()});d.showModal();
}
