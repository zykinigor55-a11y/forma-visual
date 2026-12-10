#!/usr/bin/env bash
# FORMA: isolated migration of PHOTO STUDIO R4.2 to MCHost.
# No paid calls, service restarts, secrets or deletions of existing projects.
set -Eeuo pipefail
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
HOST=https://abstract-soothing-wheat.mchost.tools
TAG=angles-r42-mchost1
BACKUP=/srv/forma-visual/backups/angles-$(date +%Y%m%d-%H%M%S)
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
cd "$SRC"
git fetch origin dom-render-nanobanana
REV=$(git rev-parse FETCH_HEAD)
mkdir -p "$STAGE/$TAG" "$BACKUP"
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
    t,n=re.subn(r"const studio = new URL\('[^']+'\);", "const studio = new URL('./"+tag+"/forma-photo-studio-r4.html', import.meta.url);",t)
    assert n==1
    t=replace_once(t,"embedded.searchParams.set('from', 'forma-pages');","embedded.searchParams.set('from', 'forma-mchost');")
    return t
patch(p/'forma-angles-launcher.js',launcher)
def shell(t):
    t,n=re.subn(r"(forma-angles-launcher\.js\?v=)[^'\";]+",r"\g<1>mchost1",t);assert n==1
    return t
patch(p/'forma-studio-shell.js',shell)
def html(t):
    t,n=re.subn(r'(forma-studio-shell\.js\?v=)[^"]+',r'\g<1>angles-mchost1',t);assert n==1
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
    if (p.mask || p.material || p.reference) throw Object.assign(Error('Режим с маской или дополнительным референсом ещё не проверен на MCHost. Запрос не отправлен.'), {status:400});
    const prompt = studioR4Prompt(p.cameraOrbit.studio, {});
    const selected = (()=>{try{return JSON.parse(localStorage.getItem('forma-exterior-render-settings-r1')||'{}').model}catch{return ''}})();
    body = JSON.stringify({image:p.image,prompt,quantity:1,quality:'high',outputResolution:p.outputResolution,outputAspect:p.outputAspect === '5:4' ? 'auto' : p.outputAspect,landscapeModel:selected==='nano-banana-3'?'nano-banana-3':'nano-banana-2.1'});
    url = '/api/queue/jobs/' + expectedId;
    headers.set('Authorization','Bearer '+queueToken());
    headers.delete('X-Forma-Idempotency-Key');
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
    return t
patch(s/'forma-photo-studio-r4.js',studio)
# Prevent old HTML or JS cached under the same name.
patch(s/'forma-photo-studio-r4.html',lambda t:t.replace('live-r42','mchost-r421'))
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
install -m 0644 "$STAGE/$TAG"/* "$WEB/$TAG/"
# Publish the shell only after the standalone module is installed.
if ! curl -fsS --max-time 15 "$HOST/editor/$TAG/forma-photo-studio-r4.html" | grep -q 'FORMA PHOTO STUDIO'; then
 echo "Standalone HTTP check failed; menu NOT changed."; exit 1
fi
for f in forma-angles-launcher.js forma-studio-shell.js forma-preview.html forma-release.json; do
 install -m 0644 "$STAGE/$f" "$WEB/$f.angles-new"
 mv "$WEB/$f.angles-new" "$WEB/$f"
done
echo "FORMA ANGLES MCHOST UI OK · $(cat "$STAGE/version") · source $REV"
echo "Backup: $BACKUP"
echo "$HOST/editor/forma-preview.html?tool=angles&v=angles-mchost1"
echo "No paid requests made. Basic single-image AI transport requires live validation; masks/multi-reference AI remain blocked."
