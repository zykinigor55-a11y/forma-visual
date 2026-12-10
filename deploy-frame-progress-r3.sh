#!/usr/bin/env bash
# Hotfix only the installed PHOTO STUDIO. No paid calls, service restart or project deletion.
set -Eeuo pipefail
WEB=/var/www/html/forma-visual/editor
MOD=angles-r42-local2
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
STAGE=$(mktemp -d)
BACKUP=/srv/forma-visual/backups/frame-progress-$(date +%Y%m%d-%H%M%S)-$$
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$BACKUP/$MOD" "$STAGE/$MOD"
for f in forma-photo-studio-r4.js forma-photo-magnetic-frame-r1.js forma-photo-studio-r4.html; do
 test -s "$WEB/$MOD/$f"; cp -a "$WEB/$MOD/$f" "$BACKUP/$MOD/$f"; cp -a "$WEB/$MOD/$f" "$STAGE/$MOD/$f"
done
for f in forma-angles-launcher.js forma-studio-shell.js forma-preview.html forma-release.json; do
 test -s "$WEB/$f"; cp -a "$WEB/$f" "$BACKUP/$f"; cp -a "$WEB/$f" "$STAGE/$f"
done
test -s "$WEB/$MOD/forma-exterior-premium-r2.js"
test -s "$WEB/forma-durable-render-r364.js"
export STAGE MOD
python3 - <<'PY'
import os,re,pathlib,json
p=pathlib.Path(os.environ['STAGE']); m=p/os.environ['MOD']
def once(s,a,b):
    if s.count(a)!=1: raise RuntimeError('Unexpected source (no publication): '+a[:120])
    return s.replace(a,b,1)
f=m/'forma-photo-magnetic-frame-r1.js'; s=f.read_text()
if 'FRAME_PROGRESS_R3' not in s:
    s="import {mountProgress} from './forma-exterior-premium-r2.js';\n"+s
    s=once(s,'openMagneticFrame({blob,onApply})','openMagneticFrame({blob,onApply,onTest})')
    s=once(s,'<button data-apply>Применить</button>','<button type="button" data-test>Проверить API · бесплатно</button><button type="button" data-apply>Применить</button>')
    s=once(s," const close=()=>{if(!locked)d.close()};",''' // FRAME_PROGRESS_R3: use the existing exterior render component, not a second visual design.
 const progressHost=el('div'),progress=mountProgress(progressHost);
 progressHost.style.cssText='max-width:100%;margin:12px auto;box-sizing:border-box';progressHost.hidden=true;
 const statusTop=el('p');statusTop.setAttribute('role','alert');statusTop.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0;color:#e5cda9';statusTop.hidden=true;
 d.insertBefore(progressHost,d.querySelector('.mf-view'));d.insertBefore(statusTop,progressHost);
 const auth=el('input');auth.type='password';auth.autocomplete='off';auth.placeholder='Пароль FORMA (как в 3D-редакторе)';auth.setAttribute('aria-label','Пароль FORMA');auth.style.cssText='width:100%;box-sizing:border-box;padding:10px;margin:6px 0;border-radius:8px;border:1px solid #555;background:#181b1c;color:inherit';
 d.insertBefore(auth,notes);
 const hasToken=()=>{try{return !!localStorage.getItem('forma-render-device-token-r300')}catch{return false}};
 auth.hidden=hasToken();
 function authorize(){if(hasToken())return true;const value=auth.value.trim();if(!value||!/^[\\\\x21-\\\\x7e]+$/.test(value)){auth.hidden=false;auth.focus();statusTop.hidden=false;statusTop.textContent='Введите существующий пароль FORMA. Платный запрос не отправлен.';return false}localStorage.setItem('forma-render-device-token-r300',value);auth.value='';auth.hidden=true;return true}
 const stageReport=(t,j={})=>{msg.textContent=t;progress.update(t,j);statusTop.hidden=false;statusTop.textContent=t;};
 async function run(task,opt){locked=true;const controls=[...d.querySelectorAll('button,input,textarea,select')].filter(b=>!progressHost.contains(b));controls.forEach(b=>b.disabled=true);statusTop.hidden=false;statusTop.textContent='Подготовка…';let ok=false;
   if(opt.progress){progressHost.hidden=false;progress.start(opt);d.scrollTop=0;stageReport('ПОДГОТОВКА КАДРА')}
   try{await task();ok=true;return true}catch(e){const t=e.message||String(e);statusTop.textContent=t;msg.textContent=t;d.scrollTop=0;if(!hasToken())auth.hidden=false;return false}
   finally{if(opt.progress){progress.stop(ok&&opt.kind!=='test');progressHost.hidden=true}locked=false;controls.forEach(b=>b.disabled=false);}
 }
 const test=q('[data-test]');test.onclick=async()=>{if(locked||!onTest||!authorize())return;const model=sels[0].value,resolution=sels[1].value;const ok=await run(()=>onTest({model,report:stageReport}),{model,resolution,aspect:'auto',kind:'test',progress:true});if(ok){statusTop.textContent='API, пароль и очередь проверены. Платная генерация не запускалась.';msg.textContent=statusTop.textContent}};
 const close=()=>{if(!locked)d.close()};''')
    a=s.index(' apply.onclick=async()=>')
    b=s.index('\n d.showModal();',a)
    s=s[:a]+''' apply.onclick=async()=>{if(locked)return;const instruction=notes.value.trim();if(!instruction&&!['crop','macro'].includes(mode)){statusTop.hidden=false;statusTop.textContent='Опишите нужное изменение.';d.scrollTop=0;return}const model=sels[0].value,resolution=sels[1].value;
 if(mode!=='crop'&&(!authorize()||!confirm('Один платный AI-запрос · '+model+' · '+resolution+'. Продолжить?')))return;
 const ok=await run(()=>onApply({rect:{...r},mode,instruction,model,resolution,report:stageReport}),{model,resolution,aspect:'auto',kind:mode,progress:mode!=='crop'});if(ok)close();};
'''+s[b:]
    f.write_text(s)
f=m/'forma-photo-studio-r4.js';s=f.read_text()
if 'FRAME_QUEUE_R3' not in s:
    s=once(s,"import {openMagneticFrame} from './forma-photo-magnetic-frame-r1.js';","import {openMagneticFrame} from './forma-photo-magnetic-frame-r1.js?v=progress-r3';\nimport {createDurableRenderClient} from '../forma-durable-render-r364.js';")
    s=once(s,"if (!response.ok) throw Object.assign(Error(typeof data.error==='string'?data.error:data.error?.message||'HTTP '+response.status), {status:response.status,code:data.code});","if (!response.ok) {if(response.status===401)try{localStorage.removeItem(TOKEN_KEY)}catch{};throw Object.assign(Error('HTTP '+response.status+' · '+(typeof data.error==='string'?data.error:data.error?.message||'Ошибка сервера')), {status:response.status,code:data.code,billing:data.billing});}")
    s=once(s,"async function poll(pending) {","async function poll(pending, report = ()=>{}) {")
    s=once(s,"    status = await request('/api/render/jobs/' + id);","""    try {status = await request('/api/render/jobs/' + id);}
    catch(e){if(e.status===401||e.status===403)throw e;report('Восстанавливаем соединение · проверяем существующее задание',{jobId:id});if(turn>=239)throw e;await delay(4000);continue;}
    report(({queued:'В очереди',running:'Генерация изображения',completed:'Получаем результат',failed:'Ошибка генерации',unknown:'Статус списания не подтверждён',expired:'Задание недоступно'})[status.status]||String(status.status),{...status,jobId:id});
    if(['unknown','expired'].includes(status.status))throw Error('Статус задания '+id+' не подтверждён. Не запускайте повторно.');""")
    s=once(s,"  const result = await request('/api/render/jobs/' + id + '/result');","  report('Загрузка результата',{jobId:id});\n  const result = await request('/api/render/jobs/' + id + '/result');")
    s=once(s,"    if (pending.framePatch) {","    if (pending.framePatch) {\n      report('Вставляем фрагмент · сохраняем исходные пиксели',{jobId:id});")
    s=once(s,"  await openMagneticFrame({blob:base,onApply:async","""  // FRAME_QUEUE_R3: same CoreInfra transport test as the exterior editor, no paid generation.
  await openMagneticFrame({blob:base,onTest:async({model,report})=>{
    report('Проверяем API и пароль');
    const st=await fetch('/api/queue/status',{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()});
    if(!st.ready||!st.models?.includes(model))throw Error('Сервер или выбранная модель недоступны.');
    const c=canvas(1024,576);c.getContext('2d').fillRect(0,0,1024,576);
    const client=createDurableRenderClient({base:location.origin,getToken:queueToken,storageKey:'forma-frame-api-test-r3',retrySubmission:false});
    try{await client.test(JSON.stringify({landscapeModel:model,quantity:1,prompt:'FREE TRANSPORT TEST',image:c.toDataURL('image/png')}))}catch(e){if(/HTTP 401/.test(e.message))localStorage.removeItem(TOKEN_KEY);throw e}
  },onApply:async""")
    s=once(s,"      const baseURL=await dataUrl(base);","      report('Читаем исходное изображение');\n      const baseURL=await dataUrl(base);")
    s=once(s,"      const st=await request('/api/status');","      report('Проверяем серверную очередь');\n      const st=await request('/api/status');")
    s=once(s,"      const cut=whole?await frameCrop(baseURL,rect):await framePatch(baseURL,rect);","""      report('Подготавливаем выбранную область');
      const cut=whole?await frameCrop(baseURL,rect):await framePatch(baseURL,rect);
      const cutBlob=await(await fetch(cut.url)).blob(),cutImage=await bitmap(cutBlob);
      let uploadImage;
      try{const scale=Math.min(1,3072/Math.max(cutImage.width,cutImage.height));const compact=canvas(cutImage.width*scale,cutImage.height*scale);compact.getContext('2d').drawImage(cutImage,0,0,compact.width,compact.height);uploadImage=await dataUrl(await encode(compact,'image/jpeg',.95));}finally{cutImage.close()}""")
    s=once(s,"      const pending={key,job:null,label:mode+' · '+resolution,base,framePatch:whole?null:{...cut,url:undefined}};","      const pending={key,job:key.slice('studio-r4-'.length),label:mode+' · '+resolution,base,framePatch:whole?null:{...cut,url:undefined}};")
    s=once(s,"report('Отправляем один запрос…');","report('Отправляем один запрос',{jobId:pending.job});")
    s=once(s,"localFrame:true,image:cut.url,prompt:promptText","localFrame:true,image:uploadImage,prompt:promptText")
    s=once(s,"catch(e){if([400,401,403,413,429].includes(e.status)){owner.pending=null;await flush()}throw e}","catch(e){if(e.billing==='not_dispatched'||[400,401,403,413,429].includes(e.status)){owner.pending=null;await flush();throw e}throw Error(e.message+' · Задание '+pending.job+'. Приём не подтверждён. Закройте рамку и нажмите «Восстановить», не повторяйте генерацию.');}")
    s=once(s,"await flush();report('Задание принято · '+pending.job);await poll(pending);","await flush();report('Задание принято',{jobId:pending.job});await poll(pending,report);")
    f.write_text(s)
f=m/'forma-photo-studio-r4.html';s=f.read_text();s,n=re.subn(r'(forma-photo-studio-r4\.js\?v=)[^"]+',r'\g<1>progress-r3',s);assert n==1;f.write_text(s)
f=p/'forma-angles-launcher.js';s=f.read_text();s,n=re.subn(r"(angles-r42-local2/forma-photo-studio-r4\.html)(?:\?[^']*)?'",r"\g<1>?v=progress-r3'",s);assert n==1;f.write_text(s)
f=p/'forma-studio-shell.js';s=f.read_text();s,n=re.subn(r"(forma-angles-launcher\.js\?v=)[^'\";]+",r"\g<1>progress-r3",s);assert n==1;f.write_text(s)
f=p/'forma-preview.html';s=f.read_text();s,n=re.subn(r'(forma-studio-shell\.js\?v=)[^"]+',r'\g<1>angles-progress-r3',s);assert n==1
v=re.search(r'<meta name="forma-release" content="R(\d+(?:\.\d+)+)">',s);assert v
parts=v.group(1).split('.');parts[-1]=str(int(parts[-1])+1);version='.'.join(parts);f.write_text(s[:v.start(1)]+version+s[v.end(1):])
f=p/'forma-release.json';d=json.loads(f.read_text());d['version']='R'+version;f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
PY
for f in "$STAGE/$MOD"/*.js "$STAGE/forma-angles-launcher.js" "$STAGE/forma-studio-shell.js"; do node --input-type=module --check < "$f"; done
files=("$MOD/forma-photo-magnetic-frame-r1.js" "$MOD/forma-photo-studio-r4.js" "$MOD/forma-photo-studio-r4.html" forma-angles-launcher.js forma-studio-shell.js forma-preview.html forma-release.json)
for f in "${files[@]}"; do
 install -m 0644 "$STAGE/$f" "$WEB/$f.frame-new"
 mv "$WEB/$f.frame-new" "$WEB/$f"
done
for f in "${files[@]}"; do
 if ! curl -fsS --compressed --max-time 30 "$PUBLIC/$f?verify=$(date +%s)-$$" -o "$STAGE/check" || ! cmp -s "$STAGE/check" "$WEB/$f"; then
   echo "HTTP check failed: $f; restoring previous files"
   for b in "${files[@]}"; do install -m 0644 "$BACKUP/$b" "$WEB/$b.frame-rollback"; mv "$WEB/$b.frame-rollback" "$WEB/$b"; done
   exit 1
 fi
done
echo 'FORMA FRAME PROGRESS R3 OK'
echo "Backup: $BACKUP"
echo 'No paid requests made. Use the free API test inside the frame.'
