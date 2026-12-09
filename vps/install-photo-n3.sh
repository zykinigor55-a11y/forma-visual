#!/usr/bin/env bash
set -Eeuo pipefail
export LC_ALL=C
exec 9>/run/lock/forma-n3-install.lock
flock -n 9 || { echo 'Update already running'; exit 1; }
editor=/srv/forma-visual/releases/r48/editor/forma-landscape-projects-r5.html
queue=/opt/forma-banana/queue.cjs
status=http://127.0.0.1:3178/api/queue/status
tmp=$(mktemp -d)
backup=/srv/forma-visual/backups/n3-$(date -u +%Y%m%d-%H%M%S)
changed=0
cleanup(){ rc=$?; if [ "$rc" -ne 0 ] && [ "$changed" = 1 ]; then cp -a "$backup/queue.cjs" "$queue"; cp -a "$backup/editor.html" "$editor"; systemctl restart forma-banana || true; echo 'ROLLED BACK'; fi; rm -rf "$tmp"; exit "$rc"; }
trap cleanup EXIT
test -s "$editor" && test -s "$queue" && test -s /etc/forma-banana/access.key
if grep -q 'const delawareN3=' "$editor"; then echo 'N3 already installed'; curl -fsS "$status"; exit 0; fi
curl -fsS --max-time 60 https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual/6917de58ecf6b096cba9631f9ab679abfe339bfb/vps/banana-queue-v3.cjs -o "$tmp/queue.cjs"
node --check "$tmp/queue.cjs"
python3 - "$editor" "$tmp/editor.html" <<'PY'
import json,sys,pathlib,re,subprocess,tempfile
src=pathlib.Path(sys.argv[1]); dst=pathlib.Path(sys.argv[2]); s=src.read_text(encoding="utf-8")
pairs=json.loads("[[\"<option value=\\\"nano-banana-2.1\\\">Фотографический · высокое качество</option>\",\"<option value=\\\"nano-banana-2.1\\\">Nano Banana 2.1</option><option value=\\\"nano-banana-3\\\">Nano Banana 3</option>\"],[\"<small data-mode-info></small><label>Пропорции кадра\",\"<small data-mode-info></small><label>Модель AI<select data-banana-model style=\\\"width:100%;margin-top:5px;padding:10px\\\"><option value=\\\"nano-banana-2.1\\\">Nano Banana 2.1</option><option value=\\\"nano-banana-3\\\">Nano Banana 3 · PHOTO N3</option></select></label><label>Пропорции кадра\"],[\" const unavailable=!renderer||gpuLostR75||!!renderer.getContext().isContextLost();\",\" const bananaSelectN3=card.querySelector('[data-banana-model]');const bananaPreferenceN3='forma-vps-banana-model:'+pid;try{bananaSelectN3.value=localStorage.getItem(bananaPreferenceN3)||(pid==='project-delaware-premium-r1'?'nano-banana-3':'nano-banana-2.1');}catch{}if(!bananaSelectN3.value)bananaSelectN3.value='nano-banana-2.1';bananaSelectN3.onchange=()=>{try{localStorage.setItem(bananaPreferenceN3,bananaSelectN3.value)}catch{}};\\n const unavailable=!renderer||gpuLostR75||!!renderer.getContext().isContextLost();\"],[\"const frameSettings=()=>({rawSource:\",\"const frameSettings=()=>({model:bananaSelectN3.value,rawSource:\"],[\"const q=await checkRenderQueueR3614();if(!q.ready)throw Error(q.detail);if(!requestFormaTokenR300())\",\"const q=await checkRenderQueueR3614(bananaSelectN3.value);if(!q.ready)throw Error(q.detail);if(!requestFormaTokenR300())\"],[\"landscapeModel:'nano-banana-2.1',quantity:1,prompt:'FREE TRANSPORT TEST'\",\"landscapeModel:bananaSelectN3.value,quantity:1,prompt:'FREE TRANSPORT TEST'\"],[\"const precise=mode.value==='precision';$('#aiRenderModel').value='nano-banana-2.1';\",\"const precise=mode.value==='precision';$('#aiRenderModel').value=settings.model;\"],[\"const settings=frameSettings();$('#aiRenderModel').value='nano-banana-2.1';closeRenderMenuR75();renderAi(null,settings.precision,settings,true);\",\"const settings=frameSettings();$('#aiRenderModel').value=settings.model;closeRenderMenuR75();renderAi(null,settings.precision,settings,true);\"],[\"const model=precision===true?'nano-banana-2.1':series?.model||$('#aiRenderModel').value;\",\"const model=settings?.model||series?.model||(precision===true?'nano-banana-2.1':$('#aiRenderModel').value);\"],[\"(model==='nano-banana-2.1'?'Фотографический':'Сбалансированный')\",\"(model==='nano-banana-3'?'Nano Banana 3':model==='nano-banana-2.1'?'Nano Banana 2.1':'Сбалансированный')\"],[\"Один запуск расходует платный запрос. Ориентир CoreInfra 4,44–24,68 ₽; точная стоимость после ответа.\",\"Один запуск расходует платный запрос. Стоимость зависит от модели и разрешения; точная сумма в CoreInfra.\"],[\"CoreInfra · ориентир 4,44–24,68 ₽ за кадр; фактическая стоимость после генерации.\",\"CoreInfra · цена зависит от выбранной модели и разрешения; фактическая стоимость после генерации.\"],[\"async function checkRenderQueueR3614(){\",\"async function checkRenderQueueR3614(wanted='nano-banana-2.1'){\"],[\"j?.revision==='R319-render',detail:'HTTP '+r.status+(j?.revision?' · '+j.revision:'')\",\"j?.revision==='R319-render'&&(Array.isArray(j.models)?j.models.includes(wanted):wanted==='nano-banana-2.1'),detail:'HTTP '+r.status+(j?.revision?' · '+j.revision:'')+(Array.isArray(j?.models)&&!j.models.includes(wanted)?' · модель недоступна':'')\"],[\"if(model!=='nano-banana-2.1')throw Error('На GitHub сейчас подключается только фотографический режим Nano Banana.');\",\"if(!['nano-banana-2.1','nano-banana-3'].includes(model))throw Error('Выберите Nano Banana.');\"],[\"const q=await checkRenderQueueR3614();\\n    if(!q.ready)\",\"const q=await checkRenderQueueR3614(model);\\n    if(!q.ready)\"],[\"const modelName=actualModel.startsWith('nano-banana')?'Фотографический':\",\"const modelName=actualModel==='nano-banana-3'?'Nano Banana 3':actualModel==='nano-banana-2.1'?'Nano Banana 2.1':\"],[\"   if(dryPhoto){$('#aiProgress').hidden=true;\",\"   const delawareN3=delawareIowaR47&&model==='nano-banana-3'&&!precision&&!rawPromptPair;\\n   if(delawareN3){\\n    const a=sceneInfo.atmosphere||{},s=sceneInfo.solarAngles||{};\\n    const season=({summer:'лето',spring:'весна',autumn:'осень',winter:'зима'})[a.season]||'исходный сезон';\\n    const time=({day:'дневной свет',morning:'утренний свет',evening:'вечерний свет',night:'ночное освещение',sunset:'закат',dawn:'рассвет'})[a.time]||'освещение исходного кадра';\\n    const weather=({sunny:'ясная погода',cloudy:'облачная погода',overcast:'пасмурная погода',rain:'дождь',snow:'снег',fog:'туман',storm:'гроза'})[a.weather]||'исходная погода';\\n    const solar=Number.isFinite(s.azimuth)&&Number.isFinite(s.elevation)?' Азимут солнца '+Math.round(s.azimuth)+'°, высота '+Math.round(s.elevation)+'°.':'';\\n    p.prompt=['Профессиональная архитектурная фотография на Nikon Z8, естественная оптика исходного ракурса, нейтральный баланс белого.',\\n    'Белая матовая минеральная штукатурка #FFFFFF (базовый цвет материала, естественные тени сохранены), графитовая кровля и водостоки, вертикальный планкен из термодерева, тёмные оконные рамы, естественные отражения стекла. Сохранить фактуру и направление материалов.',\\n    'Живой многослойный лес на заднем плане, существующие плотные группы кустарников по бокам, естественная мелкая листва, спокойная зелень и естественные тени переднего плана. '+season+', '+time+', '+weather+'.'+solar+' Естественный отражённый свет, глубокие читаемые контактные тени, без искусственной насыщенности.',\\n    'Строго сохранить геометрию дома, исходный ракурс, кадрирование, расположение и количество объектов, все существующие светильники и их состояние. Интерьер за стеклом неизменен. Не добавлять гирлянды.'].join('\\\\n\\\\n');\\n   }else if(delawareIowaR47){p.prompt+='\\\\n\\\\nFINAL MATERIAL CORRECTION: only existing mineral plaster surfaces must have clean white base color #FFFFFF, not gray. Natural shading remains. All geometry, other material colors, camera and object layout remain unchanged.';}\\n   if(dryPhoto){$('#aiProgress').hidden=true;\"],[\"delawareIowaR47?'DELAWARE R4.7 · IOWA R24':pid===IOWA_ID?\",\"delawareIowaR47?(delawareN3?'DELAWARE · FORMA PHOTO N3':'DELAWARE R4.7 · IOWA R24'):pid===IOWA_ID?\"],[\"delawareIowaR47?'DELAWARE R4.7 · IOWA R24':premiumPhoto?\",\"delawareIowaR47?(delawareN3?'DELAWARE · FORMA PHOTO N3':'DELAWARE R4.7 · IOWA R24'):premiumPhoto?\"]]")
if "const FORMA_DURABLE_QUEUE_URL=location.origin;" not in s: raise SystemExit("VPS editor not connected; no changes")
for a,b in pairs:
    if s.count(a)!=1: raise SystemExit("Unexpected editor version; no changes: "+a[:80])
    s=s.replace(a,b,1)
with tempfile.TemporaryDirectory() as tmp:
    for i,m in enumerate(re.finditer(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
        attrs,code=m.groups()
        if re.search(r'\bsrc\s*=',attrs,re.I) or "importmap" in attrs or "application/" in attrs or not code.strip(): continue
        p=pathlib.Path(tmp)/("script"+str(i)+(".mjs" if "module" in attrs else ".cjs"));p.write_text(code,encoding="utf-8");subprocess.run(["node","--check",str(p)],check=True)
dst.write_text(s,encoding="utf-8")
print("EDITOR PATCH CHECK OK")
PY
curl -fsS --max-time 30 "$status" | python3 -c 'import json,sys; j=json.load(sys.stdin); assert j.get("ready") and j.get("busy") is False and j.get("paidEnabled") is True,"Queue not idle/ready; no changes"'
install -d -m 700 "$backup"
cp -a "$queue" "$backup/queue.cjs"
cp -a "$editor" "$backup/editor.html"
changed=1
install -m 644 "$tmp/queue.cjs" "$queue.new"
mv "$queue.new" "$queue"
systemctl restart forma-banana
curl -fsS --retry 5 --retry-connrefused --retry-delay 2 --max-time 30 "$status" | python3 -c 'import json,sys; j=json.load(sys.stdin); print(j); assert j.get("ready") and j.get("paidEnabled") and set(j.get("models",[])) >= {"nano-banana-2.1","nano-banana-3"},"Model unavailable; rollback"'
python3 - <<'PY'
import urllib.request as u,json,uuid
k=open("/etc/forma-banana/access.key").read().strip()
for model in ("nano-banana-2.1","nano-banana-3"):
    url="http://127.0.0.1:3178/api/queue/test/"+str(uuid.uuid4())
    h={"Authorization":"Bearer "+k,"Content-Type":"application/json"}
    b=json.dumps({"landscapeModel":model,"quantity":1,"prompt":"Free test","image":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII="}).encode()
    a=json.load(u.urlopen(u.Request(url,data=b,headers=h),timeout=30))
    r=json.load(u.urlopen(u.Request(url+"/result",headers=h),timeout=30))
    assert a["billing"]=="not_dispatched" and r["paid_generation"] is False
    print("FREE TEST OK",model)
PY
install -m 644 "$tmp/editor.html" "$editor.new"
mv "$editor.new" "$editor"
changed=0
echo "FORMA N3 INSTALLED; backup: $backup"
