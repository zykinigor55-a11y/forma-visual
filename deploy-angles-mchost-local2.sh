#!/usr/bin/env bash
# FORMA: isolated migration of PHOTO STUDIO R4.2 to MCHost.
# No paid calls, service restarts, secrets or deletions of existing projects.
set -Eeuo pipefail
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
HOST=https://abstract-soothing-wheat.mchost.tools
TAG=angles-r42-local2
PUBLIC="$HOST/forma-visual/editor"
BACKUP=/srv/forma-visual/backups/angles-local2-$(date +%Y%m%d-%H%M%S)-$$
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
cd "$SRC"
git fetch origin gh-pages
UIREV=$(git rev-parse FETCH_HEAD)
git fetch origin dom-render-nanobanana
REV=$(git rev-parse FETCH_HEAD)
mkdir -p "$STAGE/$TAG" "$BACKUP"
# Vendor the pinned library on the VPS; no browser CDN or lifecycle scripts.
curl -fsSL --retry 2 --connect-timeout 15 --max-time 180 https://registry.npmjs.org/three/-/three-0.179.1.tgz -o "$STAGE/three-0.179.1.tgz"
mkdir -p "$STAGE/three-extract" "$STAGE/$TAG/vendor/three-0.179.1"
tar -xzf "$STAGE/three-0.179.1.tgz" -C "$STAGE/three-extract"
VENDOR="$STAGE/$TAG/vendor/three-0.179.1"
cp -a "$STAGE/three-extract/package/build" "$VENDOR/"
mkdir -p "$VENDOR/examples"
cp -a "$STAGE/three-extract/package/examples/jsm" "$VENDOR/examples/"
cp -a "$STAGE/three-extract/package/LICENSE" "$VENDOR/"
node -e 'if(require(process.argv[1]).version!=="0.179.1")process.exit(1)' "$STAGE/three-extract/package/package.json"
test -s "$VENDOR/build/three.module.js"
test -s "$VENDOR/build/three.core.js"
test -s "$VENDOR/examples/jsm/loaders/GLTFLoader.js"
git show "$UIREV:editor/forma-photo-magnetic-frame-r1.js" > "$STAGE/$TAG/forma-photo-magnetic-frame-r1.js"
git show "$UIREV:editor/forma-exterior-premium-r2.js" > "$STAGE/$TAG/forma-exterior-premium-r2.js"
curl -fsS --max-time 15 "$HOST/api/queue/status" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d.get("ready") and "nano-banana-2.1" in d.get("models",[]), "CoreInfra queue not ready"; print("CoreInfra queue OK (free)")'
git ls-tree --name-only "$REV" | grep -E '^forma-photo-studio-r4([.-].*)?\.(html|js|css)$' > "$STAGE/files"
while IFS= read -r f; do git show "$REV:$f" > "$STAGE/$TAG/$f"; done < "$STAGE/files"
for f in html js css; do test -s "$STAGE/$TAG/forma-photo-studio-r4.$f"; done
for f in forma-angles-launcher.js forma-studio-shell.js forma-preview.html forma-release.json; do
  test -s "$WEB/$f"; cp -a "$WEB/$f" "$BACKUP/$f"; cp -a "$WEB/$f" "$STAGE/$f"
done
export STAGE TAG
python3 - <<'PY'
import os,re,json,pathlib
p=pathlib.Path(os.environ['STAGE']); tag=os.environ['TAG']; s=p/tag
def replace_once(t,a,b):
    if t.count(a)!=1: raise RuntimeError('Unexpected source: '+a[:100])
    return t.replace(a,b,1)
def patch(path,fn):
    t=path.read_text(); path.write_text(fn(t))
def launcher(t):
    t,n=re.subn(r"const studio = new URL\('[^']+'(?:,\s*import\.meta\.url)?\);", "const studio = new URL('./"+tag+"/forma-photo-studio-r4.html', import.meta.url);",t)
    assert n==1
    t,n=re.subn(r"embedded\.searchParams\.set\('from', 'forma-(?:pages|mchost)'\);","embedded.searchParams.set('from', 'forma-mchost');",t);assert n==1
    return t
patch(p/'forma-angles-launcher.js',launcher)
def shell(t):
    t,n=re.subn(r"(forma-angles-launcher\.js\?v=)[^'\";]+",r"\g<1>local2",t);assert n==1
    return t
patch(p/'forma-studio-shell.js',shell)
def html(t):
    t,n=re.subn(r'(forma-studio-shell\.js\?v=)[^"]+',r'\g<1>angles-local2',t);assert n==1
    m=re.search(r'<meta name="forma-release" content="R(\d+(?:\.\d+)+)">',t);assert m
    old=m.group(1).split('.');old[-1]=str(int(old[-1])+1)
    version='R'+'.'.join(old)
    (p/'version').write_text(version)
    return t[:m.start(1)]+version[1:]+t[m.end(1):]
patch(p/'forma-preview.html',html)
def release(t):
    d=json.loads(t);d['version']=(p/'version').read_text();return json.dumps(d,ensure_ascii=False,indent=2)+'\n'
patch(p/'forma-release.json',release)
def studio(t):
    t=replace_once(t,"import {ASSETS, LIGHT, SEASON, WEATHER, LOCKS, SURFACES, EDGES}","import {studioR4Prompt, ASSETS, LIGHT, SEASON, WEATHER, LOCKS, SURFACES, EDGES}")
    t=replace_once(t,"const anglesParentOrigin = studioParams.get('from') === 'forma-pages' ? 'https://zykinigor55-a11y.github.io' : location.origin;","const anglesParentOrigin = location.origin;")
    start=t.index("async function request(url, options = {}) {")
    end=t.index("\nasync function poll(pending)",start)
    t=t[:start]+'''const TOKEN_KEY = 'forma-render-device-token-r300';
function queueToken() {
  let token = localStorage.getItem(TOKEN_KEY) || '';
  if (!token) {
    token = String(prompt('Введите существующий пароль FORMA.') || '').trim();
    if (!/^[\\x21-\\x7e]+$/.test(token)) throw Object.assign(Error('Пароль не введён.'), {status:401});
    localStorage.setItem(TOKEN_KEY, token);
  }
  return token;
}
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
async function request(url, options = {}) {
  const headers = new Headers(options.headers || {});
  let body = options.body, expectedId = '';
  if (url === '/api/status') {
    url = '/api/queue/status';
  } else if (url === '/api/render/jobs' && options.method === 'POST') {
    expectedId = (headers.get('X-Forma-Idempotency-Key') || '').replace(/^studio-r4-/, '');
    if (!uuidPattern.test(expectedId)) throw Object.assign(Error('Номер задания не распознан.'), {status:400});
    const p = JSON.parse(body);
    if (p.localFrame === true) {
      body = JSON.stringify({image:p.image,prompt:p.prompt,quantity:1,quality:'high',outputResolution:p.outputResolution,outputAspect:p.outputAspect,landscapeModel:p.landscapeModel});
      url = '/api/queue/jobs/' + expectedId;
      headers.set('Authorization','Bearer '+queueToken());
      headers.delete('X-Forma-Idempotency-Key');
    } else {
    if (p.mask || p.material || p.reference) throw Object.assign(Error('Режим с маской или дополнительным референсом ещё не проверен на MCHost. Запрос не отправлен.'), {status:400});
    const prompt = studioR4Prompt(p.cameraOrbit.studio, {});
    const selected = (()=>{try{return JSON.parse(localStorage.getItem('forma-exterior-render-settings-r1')||'{}').model}catch{return ''}})();
    body = JSON.stringify({image:p.image,prompt,quantity:1,quality:'high',outputResolution:p.outputResolution,outputAspect:p.outputAspect === '5:4' ? 'auto' : p.outputAspect,landscapeModel:selected==='nano-banana-3'?'nano-banana-3':'nano-banana-2.1'});
    url = '/api/queue/jobs/' + expectedId;
    headers.set('Authorization','Bearer '+queueToken());
    headers.delete('X-Forma-Idempotency-Key');
    }
  } else if (url.startsWith('/api/photo-studio-r4/jobs/')) {
    expectedId = url.split('/').pop().replace(/^studio-r4-/, '');
    if (!uuidPattern.test(expectedId)) throw Error('Старое задание Render не перенесено.');
    url = '/api/queue/jobs/' + expectedId;
    headers.set('Authorization','Bearer '+queueToken());
  } else if (url.startsWith('/api/render/jobs/')) {
    const rest = url.slice('/api/render/jobs/'.length);
    if (!uuidPattern.test(rest.split('/')[0])) throw Error('Старое задание Render не перенесено.');
    url = '/api/queue/jobs/' + rest;
    headers.set('Authorization','Bearer '+queueToken());
  } else throw Error('Неизвестный маршрут API.');
  const response = await fetch(url, {...options, body, headers, cache:'no-store', signal:AbortSignal.timeout(30000)});
  const data = await response.json().catch(()=>{throw Error('Ответ сервера не прочитан.');});
  if (!response.ok) throw Object.assign(Error(typeof data.error==='string'?data.error:data.error?.message||'HTTP '+response.status), {status:response.status,code:data.code});
  if (url==='/api/queue/status') {
    if (!data.ready || !data.paidEnabled || data.busy) throw Error('Очередь CoreInfra недоступна или занята. Запрос не отправлен.');
    return data;
  }
  if (expectedId) return {...data,jobId:expectedId};
  if (['unknown','expired'].includes(data.status)) throw Error('Статус списания не подтверждён. Проверьте задание перед повтором.');
  return data;
}'''+t[end:]
    t=replace_once(t,"if (!/^[a-f0-9]{48}$/.test(id))","if (!uuidPattern.test(id))")
    t=replace_once(t,"if (!status.ready) throw Error('AI на Render не подключён.');","if (!status.ready) throw Error('AI на MCHost не подключён.');")
    t=replace_once(t,"if (status.dailyRemaining === 0) throw Error('Дневной лимит сервера исчерпан.');","if (payload.mask || payload.material || payload.reference) throw Error('Маски и дополнительные референсы пока не проверены на MCHost. Платный запрос не отправлен.');\n    const model = (()=>{try{return JSON.parse(localStorage.getItem('forma-exterior-render-settings-r1')||'{}').model==='nano-banana-3'?'nano-banana-3':'nano-banana-2.1'}catch{return 'nano-banana-2.1'}})();\n    if (!status.models?.includes(model)) throw Error('Модель недоступна. Запрос не отправлен.');")
    t=replace_once(t,"Стоимость зависит от тарифа API Market.","Стоимость зависит от тарифа CoreInfra.")
    t=replace_once(t,"[400, 403, 413, 429]","[400, 401, 403, 413, 429]")
    t="import {openMagneticFrame} from './forma-photo-magnetic-frame-r1.js';\nimport {crop as frameCrop,preparePatch as framePatch,composite as frameComposite} from './forma-exterior-premium-r2.js';\n"+t
    t=replace_once(t,"    if (pending.region || pending.surface) {","""    if (pending.framePatch) {
      blob = await (await fetch(await frameComposite(await dataUrl(pending.base),await dataUrl(raw),pending.framePatch))).blob();
      image = await bitmap(blob);
    } else if (pending.region || pending.surface) {""")
    t=replace_once(t,"$('preview').onclick = () => void generate('1K');", """const frameButton=element('button','✦ Рамка AI',{type:'button',id:'magneticFrame'});
document.querySelector('.viewtools').prepend(frameButton);
frameButton.onclick=()=>void safely(async()=>{
  if(busy||navigation||!source||project.pending){say('Откройте кадр или восстановите текущее задание.');return}
  const owner=project, base=view==='result'&&activeResult()?.blob?activeResult().blob:project.source;
  await openMagneticFrame({blob:base,onApply:async({rect,mode,instruction,model,resolution,report})=>{
    if(project!==owner||busy||navigation||owner.pending)throw Error('Кадр изменился или задание уже выполняется.');
    busy=true;update();
    try {
      const baseURL=await dataUrl(base);
      if(mode==='crop'){
        const cut=await frameCrop(baseURL,rect),blob=await(await fetch(cut.url)).blob(),im=await bitmap(blob);
        try{const item={id:crypto.randomUUID(),blob,base,label:'Крупный план · бесплатно',adoptable:true,thumb:await thumbnail(im)};await showResult(item);addHistory(item);showHistory();await flush()}finally{im.close()}
        return;
      }
      const st=await request('/api/status');
      if(!st.models?.includes(model))throw Error('Модель недоступна. Запрос не отправлен.');
      queueToken();
      const whole=mode==='macro'||mode==='angle';
      const cut=whole?await frameCrop(baseURL,rect):await framePatch(baseURL,rect);
      const directives={edit:'Edit only the requested content',add:'Add the requested subject',remove:'Remove the requested subject and reconstruct the background naturally',replace:'Replace only the requested subject',color:'Change only the requested surface color',light:'Adjust the requested local lighting',macro:'Create a professional detailed macro photograph of this crop',angle:'Create a new photographic viewpoint of this crop'};
      const promptText=directives[mode]+'. '+instruction+'. '+(whole?'Preserve architectural identity and material hues.':'Return the exact same crop framing and aspect ratio. Preserve all unrelated objects, geometry, material hues, existing lighting and edge pixels. Do not pan, zoom or alter the composition. Include necessary contact shadows within the selected region.')+' Natural architectural photography, restrained color.';
      const key='studio-r4-'+crypto.randomUUID();
      const pending={key,job:null,label:mode+' · '+resolution,base,framePatch:whole?null:{...cut,url:undefined}};
      owner.pending=pending;
      try{await flush()}catch(e){owner.pending=null;throw e}
      report('Отправляем один запрос…');
      try{const job=await request('/api/render/jobs',{method:'POST',headers:{'Content-Type':'application/json','X-Forma-Idempotency-Key':key},body:JSON.stringify({localFrame:true,image:cut.url,prompt:promptText,landscapeModel:model,outputResolution:resolution,outputAspect:cut.aspect||'auto'})});pending.job=job.jobId}
      catch(e){if([400,401,403,413,429].includes(e.status)){owner.pending=null;await flush()}throw e}
      await flush();report('Задание принято · '+pending.job);await poll(pending);
    }finally{busy=false;renderPanel();update()}
  }});
});
$('preview').onclick = () => void generate('1K');""")
    return t
patch(s/'forma-photo-studio-r4.js',studio)
# Prevent old HTML or JS cached under the same name.
def studio_html(t):
    t=replace_once(t,'https://cdn.jsdelivr.net/npm/three@0.179.1/build/three.module.js','./vendor/three-0.179.1/build/three.module.js')
    t=replace_once(t,'https://cdn.jsdelivr.net/npm/three@0.179.1/examples/jsm/','./vendor/three-0.179.1/examples/jsm/')
    return t.replace('live-r42','local-r422')
patch(s/'forma-photo-studio-r4.html',studio_html)
for f in s.glob('forma-photo-studio-r4*'):
    if f.suffix in ('.html','.js','.css'):
        assert not re.search(r'https?://',f.read_text()), f'Unexpected external URL in {f.name}'
PY
for f in "$STAGE/$TAG"/*.js "$STAGE/forma-angles-launcher.js" "$STAGE/forma-studio-shell.js"; do node --input-type=module --check < "$f"; done
# Verify local module references exist before publication.
python3 - <<'PY'
import pathlib,os,re
s=pathlib.Path(os.environ['STAGE'])/os.environ['TAG']
for p in s.glob('*.js'):
    for name in re.findall(r"(?:from\s*|import\s*\(\s*)['\"]\./([^'\"]+)['\"]",p.read_text()):
        assert (s/name.split('?')[0]).is_file(), f'{p.name}: missing {name}'
PY
if test -e "$WEB/$TAG"; then cp -a "$WEB/$TAG" "$BACKUP/"; fi
mkdir -p "$WEB/$TAG"
cp -a "$STAGE/$TAG/." "$WEB/$TAG/"
find "$WEB/$TAG" -type d -exec chmod 0755 {} +
find "$WEB/$TAG" -type f -exec chmod 0644 {} +
# Download and verify the actual served files, not a grep -q pipeline.
# A short-circuiting grep with pipefail can reject a successful HTTP response.
CHECK_NONCE=$(date +%s)-$$
for f in forma-photo-studio-r4.html forma-photo-studio-r4.css forma-photo-studio-r4.js forma-photo-magnetic-frame-r1.js forma-exterior-premium-r2.js forma-photo-studio-r4-contract.js forma-photo-studio-r4-imaging.js forma-photo-studio-r4-storage.js forma-photo-studio-r4-surfaces.js forma-photo-studio-r4-3d.js vendor/three-0.179.1/build/three.module.js vendor/three-0.179.1/build/three.core.js vendor/three-0.179.1/examples/jsm/loaders/GLTFLoader.js; do
 url="$PUBLIC/$TAG/$f"
 code=$(curl -sS --compressed --connect-timeout 10 --max-time 40 -H 'Cache-Control: no-cache' -o "$STAGE/http-check" -w '%{http_code}' "$url?verify=$CHECK_NONCE") || { echo "Network check failed: $url; menu unchanged"; exit 1; }
 if [[ "$code" != 200 ]] || ! cmp -s "$STAGE/http-check" "$WEB/$TAG/$f"; then
   echo "HTTP $code or content mismatch: $url"
   echo "Expected bytes: $(wc -c < "$WEB/$TAG/$f"); received: $(wc -c < "$STAGE/http-check")"
   echo "Menu unchanged. Check web server routing or cache."
   exit 1
 fi
 echo "HTTP 200 verified: $f"
done
for f in forma-angles-launcher.js forma-studio-shell.js forma-preview.html forma-release.json; do
 install -m 0644 "$STAGE/$f" "$WEB/$f.angles-new"
 mv "$WEB/$f.angles-new" "$WEB/$f"
done
echo "FORMA ANGLES MCHOST UI OK · $(cat "$STAGE/version") · source $REV"
echo "Backup: $BACKUP"
echo "$PUBLIC/forma-preview.html?tool=angles&v=angles-local2"
echo "No paid requests made. Local rectangle editing, crop and vendor files installed; paid AI and browser checks still required."
