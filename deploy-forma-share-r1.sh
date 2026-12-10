#!/usr/bin/env bash
set -Eeuo pipefail
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
STAGE=$(mktemp -d)
BACKUP=/srv/forma-visual/backups/share-$(date +%Y%m%d-%H%M%S)-$$
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$BACKUP"
for f in forma.webmanifest forma-signature-install.js forma-preview.html forma-release.json; do
 test -s "$WEB/$f"; cp -a "$WEB/$f" "$BACKUP/$f"; cp -a "$WEB/$f" "$STAGE/$f"
done
if test -f "$WEB/forma-share.html"; then cp -a "$WEB/forma-share.html" "$BACKUP/"; fi
cat > "$STAGE/forma-share.html" <<'HTML'
<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#242628"><title>Поделиться FORMA VISUAL</title><link rel="manifest" href="./forma.webmanifest"><link rel="icon" href="./assets/brand/forma-pwa-192.png"><style>
*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#242628;color:#f0ede7;font:16px/1.5 system-ui;padding:20px}main{width:min(100%,420px);border:1px solid #6c6254;border-radius:22px;padding:24px;background:#292d2e}img{display:block;width:76px;height:76px;border-radius:18px;margin:auto}h1{text-align:center;font-size:23px;margin:16px 0 4px}p{color:#c3c6c5}button,a.action{display:block;width:100%;margin:12px 0;padding:14px;border:1px solid #736956;border-radius:12px;background:#363a3b;color:inherit;font:inherit;text-decoration:none;text-align:center;cursor:pointer}button.primary{background:#cab99b;color:#222625;font-weight:650}input{width:100%;border:1px solid #555;background:#1e2122;color:#fff;padding:10px;border-radius:8px;font:12px system-ui}small{color:#c3c6c5}button[hidden]{display:none}
</style></head><body><main><img src="./assets/brand/forma-pwa-192.png" alt="FORMA"><h1>FORMA VISUAL</h1><p>Отправьте ссылку на приложение. Получатель сможет открыть FORMA и установить её на главный экран.</p><button class="primary" id="share" hidden>Поделиться приложением</button><button id="copy">Скопировать ссылку</button><input id="url" aria-label="Ссылка на приложение" readonly><p><small id="status" role="status"></small></p><a class="action" href="./forma-preview.html">Открыть и установить FORMA</a><small>Android: Chrome → меню → установить приложение. iPhone/iPad: Safari → Поделиться → На экран «Домой».</small></main><script>
const url=new URL('./forma-preview.html',location.href).href, field=document.getElementById('url'), status=document.getElementById('status'), share=document.getElementById('share');field.value=url;
async function copy(){try{await navigator.clipboard.writeText(url);status.textContent='Ссылка скопирована.'}catch{field.focus();field.select();status.textContent='Выделите ссылку и нажмите «Копировать».'}}
document.getElementById('copy').onclick=copy;
if(navigator.share){share.hidden=false;share.onclick=async()=>{try{await navigator.share({title:'FORMA VISUAL',text:'Архитектурная лаборатория FORMA',url})}catch(e){if(e.name!=='AbortError')await copy()}}}
</script></body></html>
HTML
export STAGE
python3 - <<'PY'
import os,json,re,pathlib
p=pathlib.Path(os.environ['STAGE'])
m=p/'forma.webmanifest'
d=json.loads(m.read_text())
shortcuts=d.get('shortcuts',[])
d['shortcuts']=[x for x in shortcuts if x.get('url')!='./forma-share.html']
d['shortcuts'].insert(0,{'name':'Поделиться FORMA','short_name':'Поделиться','url':'./forma-share.html','icons':[{'src':'assets/brand/forma-pwa-192.png','sizes':'192x192','type':'image/png'}]})
m.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
js=p/'forma-signature-install.js';s=js.read_text()
needle='d.append(style,im,h,t,steps,close);'
if 'data-forma-share-install' not in s:
    assert s.count(needle)==1,'Unknown install menu; no files changed'
    s=s.replace(needle,"""const share=document.createElement('a');share.href='./forma-share.html';share.textContent='Поделиться приложением';share.dataset.formaShareInstall='1';share.style.cssText='display:block;text-align:center;text-decoration:none;margin:0 0 12px;padding:13px;border:1px solid #ad9471;border-radius:12px;background:#ad9471;color:#202526;font-weight:650';d.append(style,im,h,t,steps,share,close);""")
js.write_text(s)
h=p/'forma-preview.html';s=h.read_text()
m=re.search(r'<meta name="forma-release" content="R(\d+(?:\.\d+)+)">',s);assert m,'Unknown release'
parts=m.group(1).split('.');parts[-1]=str(int(parts[-1])+1);v='R'+'.'.join(parts)
s=s[:m.start(1)]+v[1:]+s[m.end(1):]
s,n=re.subn(r'(forma-signature-install\.js)(?:\?[^"]*)?(")',lambda a:a.group(1)+'?v='+v+'-share'+a.group(2),s);assert n==1,'Unknown script path'
h.write_text(s)
release=p/'forma-release.json';d=json.loads(release.read_text());d['version']=v;release.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
(p/'version').write_text(v)
PY
node --check "$STAGE/forma-signature-install.js"
install -m 0644 "$STAGE/forma-share.html" "$WEB/forma-share.html"
curl -fsS --compressed --max-time 25 "$PUBLIC/forma-share.html?v=$(date +%s)" -o "$STAGE/check"
cmp "$STAGE/check" "$WEB/forma-share.html"
for f in forma.webmanifest forma-signature-install.js forma-preview.html forma-release.json; do
 install -m 0644 "$STAGE/$f" "$WEB/$f.share-new"
 mv "$WEB/$f.share-new" "$WEB/$f"
done
echo "FORMA SHARE OK · $(cat "$STAGE/version") · backup $BACKUP"
echo "$PUBLIC/forma-share.html"
