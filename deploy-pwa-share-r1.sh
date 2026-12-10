#!/usr/bin/env bash
# Add public PWA sharing without replacing the live editor or touching projects.
set -Eeuo pipefail
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
STAGE=$(mktemp -d)
BACKUP=/srv/forma-visual/backups/pwa-share-$(date +%Y%m%d-%H%M%S)-$$
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$BACKUP"
for f in forma-signature-install.js forma-preview.html forma-release.json; do
 test -s "$WEB/$f"; cp -a "$WEB/$f" "$BACKUP/$f"; cp -a "$WEB/$f" "$STAGE/$f"
done
export STAGE
python3 - <<'PY'
import os,re,json,pathlib
p=pathlib.Path(os.environ['STAGE'])
f=p/'forma-signature-install.js'
s=f.read_text()
if 'FORMA_PWA_SHARE_R1' not in s:
    anchor=" d.append(style,im,h,t,steps,close);"
    assert s.count(anchor)==1,'Install dialog changed; no files published'
    code=""" // FORMA_PWA_SHARE_R1
 const share=document.createElement('button');share.type='button';share.textContent='Поделиться приложением';
 share.style.cssText='width:100%;padding:13px;margin:0 0 9px;border:1px solid #ad9471;border-radius:12px;background:#c9b89a;color:#202526;font:inherit;font-weight:600;cursor:pointer';
 const copy=document.createElement('button');copy.type='button';copy.textContent='Копировать ссылку для установки';copy.style.cssText=close.style.cssText+';margin-bottom:9px';
 const link='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/forma-preview.html';
 const result=document.createElement('p');result.setAttribute('role','status');result.style.cssText='margin:5px 0;color:#c6c8ca;text-align:center;overflow-wrap:anywhere';
 async function copyLink(){try{await navigator.clipboard.writeText(link);result.textContent='Ссылка скопирована';}catch{result.textContent='Скопируйте ссылку:';const field=document.createElement('input');field.value=link;field.readOnly=true;field.style.cssText='width:100%;box-sizing:border-box';result.append(field);field.focus();field.select();}}
 copy.onclick=copyLink;
 share.onclick=async()=>{if(!navigator.share){await copyLink();return}try{await navigator.share({title:'FORMA VISUAL',text:'Архитектурная лаборатория · открыть и установить на главный экран',url:link});}catch(e){if(e.name!=='AbortError')await copyLink()}};
 d.append(style,im,h,t,steps,share,copy,result,close);"""
    s=s.replace(anchor,code,1)
    # First tap still opens the native install prompt when available; existing
    # installed app and browsers without a prompt get the share dialog.
    f.write_text(s)
html=p/'forma-preview.html';s=html.read_text()
s,n=re.subn(r'(forma-signature-install\.js\?v=)[^"]+',r'\g<1>pwa-share-r1',s);assert n==1
m=re.search(r'<meta name="forma-release" content="R(\d+(?:\.\d+)+)">',s);assert m
v=m.group(1).split('.');v[-1]=str(int(v[-1])+1);v='.'.join(v)
html.write_text(s[:m.start(1)]+v+s[m.end(1):])
f=p/'forma-release.json';d=json.loads(f.read_text());d['version']='R'+v;f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
PY
node --check "$STAGE/forma-signature-install.js"
for f in forma-signature-install.js forma-preview.html forma-release.json; do
 install -m 0644 "$STAGE/$f" "$WEB/$f.share-new"
 mv "$WEB/$f.share-new" "$WEB/$f"
done
for f in forma-signature-install.js forma-preview.html forma-release.json; do
 curl -fsS --compressed --max-time 30 "$PUBLIC/$f?verify=$(date +%s)-$$" -o "$STAGE/verify"
 cmp -s "$STAGE/verify" "$WEB/$f" || { echo "HTTP mismatch: $f; backup $BACKUP"; exit 1; }
done
echo 'FORMA PWA SHARE OK'
echo "Backup: $BACKUP"
