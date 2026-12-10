#!/usr/bin/env bash
# Photo frame: distinguish guard states and expose safe recovery, no paid requests.
set -Eeuo pipefail
WEB=/var/www/html/forma-visual/editor
MOD=angles-r42-local2
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
STAGE=$(mktemp -d)
BACKUP=/srv/forma-visual/backups/frame-guard-$(date +%Y%m%d-%H%M%S)-$$
trap 'rm -rf "$STAGE"' EXIT
files=("$MOD/forma-photo-studio-r4.js" "$MOD/forma-photo-magnetic-frame-r1.js" "$MOD/forma-photo-studio-r4.html" forma-angles-launcher.js forma-studio-shell.js forma-preview.html forma-release.json)
mkdir -p "$STAGE/old/$MOD" "$STAGE/new/$MOD" "$BACKUP/$MOD"
for f in "${files[@]}"; do test -s "$WEB/$f"; cp -a "$WEB/$f" "$STAGE/old/$f"; cp -a "$WEB/$f" "$STAGE/new/$f"; done
export STAGE MOD
python3 - <<'PY'
import os,re,pathlib,json
p=pathlib.Path(os.environ['STAGE'])/'new'; m=p/os.environ['MOD']
def once(s,a,b):
    if s.count(a)!=1: raise RuntimeError('Unexpected source, no publication: '+a[:120])
    return s.replace(a,b,1)
f=m/'forma-photo-studio-r4.js';s=f.read_text()
assert 'FRAME_QUEUE_R3' in s
assert 'FRAME_GUARD_R4' not in s,'Already installed'
s=once(s,"if(project!==owner||busy||navigation||owner.pending)throw Error('Кадр изменился или задание уже выполняется.');", """// FRAME_GUARD_R4: never clear pending or resend a paid request.
    if(project!==owner)throw Object.assign(Error('Открыт другой проект. Закройте рамку и выберите нужный кадр.'),{code:'FRAME_CHANGED'});
    if(navigation)throw Object.assign(Error('Кадр ещё загружается. Повторите после загрузки.'),{code:'FRAME_NAV'});
    if(owner.pending)throw Object.assign(Error('Есть незавершённое задание. Восстановите его, чтобы не оплатить запрос дважды.'),{code:'FRAME_PENDING'});
    if(busy)throw Object.assign(Error('Редактор занят другой операцией. Дождитесь её завершения.'),{code:'FRAME_BUSY'});""")
s=once(s,"await openMagneticFrame({blob:base,onTest:","await openMagneticFrame({blob:base,onRecover:()=>{if(project===owner&&owner.pending)void recover();},onTest:")
s=once(s,"if(busy||navigation||!source||project.pending){say('Откройте кадр или восстановите текущее задание.');return}","if(project?.pending){say('Есть незавершённое задание. Нажмите «Восстановить» вместо повторной генерации.');update();return}if(busy||navigation||!source){say('Откройте кадр и дождитесь завершения загрузки.');return}")
s=once(s,"./forma-photo-magnetic-frame-r1.js?v=progress-r3","./forma-photo-magnetic-frame-r1.js?v=guard-r4")
f.write_text(s)
f=m/'forma-photo-magnetic-frame-r1.js';s=f.read_text()
assert 'FRAME_PROGRESS_R3' in s
s=once(s,'openMagneticFrame({blob,onApply,onTest})','openMagneticFrame({blob,onApply,onTest,onRecover})')
s=once(s,"const test=q('[data-test]');", """const recoverButton=el('button');recoverButton.type='button';recoverButton.textContent='Восстановить задание';recoverButton.hidden=true;
 apply.parentElement.insertBefore(recoverButton,apply);
 recoverButton.onclick=()=>{if(locked||!onRecover)return;d.close();onRecover()};
 const test=q('[data-test]');""")
s=once(s,"msg.textContent=t;d.scrollTop=0;if(!hasToken())auth.hidden=false;return false","msg.textContent=t;d.scrollTop=0;recoverButton.hidden=e.code!=='FRAME_PENDING';if(!hasToken())auth.hidden=false;return false")
# Reset the stale visual error on changing modes, without touching pending state.
s=once(s,"for(const b of modes)b.onclick=()=>choose(b.dataset.mode);","for(const b of modes)b.onclick=()=>{if(locked)return;choose(b.dataset.mode);if(recoverButton.hidden){statusTop.hidden=true;msg.textContent=''}};")
f.write_text(s)
def swap(path,pat,new):
    f=p/path;s=f.read_text();s,n=re.subn(pat,lambda m:m.group(1)+new,s);assert n==1,(path,n);f.write_text(s)
swap(os.environ['MOD']+'/forma-photo-studio-r4.html',r'(forma-photo-studio-r4\.js\?v=)[^"]+','guard-r4')
swap('forma-angles-launcher.js',r"(angles-r42-local2/forma-photo-studio-r4\.html\?v=)[^']+",'guard-r4')
swap('forma-studio-shell.js',r"(forma-angles-launcher\.js\?v=)[^'\";]+",'guard-r4')
swap('forma-preview.html',r'(forma-studio-shell\.js\?v=)[^"]+','angles-guard-r4')
f=p/'forma-preview.html';s=f.read_text();v=re.search(r'<meta name="forma-release" content="R(\d+(?:\.\d+)+)">',s);assert v
data=json.loads((p/'forma-release.json').read_text());assert data['version']=='R'+v.group(1)
parts=v.group(1).split('.');parts[-1]=str(int(parts[-1])+1);version='.'.join(parts)
f.write_text(s[:v.start(1)]+version+s[v.end(1):]);data['version']='R'+version;(p/'forma-release.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
PY
for f in "${files[@]}"; do
 case "$f" in *.js) node --input-type=module --check < "$STAGE/new/$f";; esac
 cmp -s "$WEB/$f" "$STAGE/old/$f" || { echo "Concurrent edit: $f; no publication"; exit 1; }
 cp -a "$STAGE/old/$f" "$BACKUP/$f"
done
for f in "${files[@]}"; do install -m 0644 "$STAGE/new/$f" "$WEB/$f.guard-new"; mv "$WEB/$f.guard-new" "$WEB/$f"; done
for f in "${files[@]}"; do
 if ! curl -fsS --compressed --max-time 25 "$PUBLIC/$f?verify=$(date +%s)-$$" -o "$STAGE/check" || ! cmp -s "$WEB/$f" "$STAGE/check"; then
   for b in "${files[@]}"; do if cmp -s "$WEB/$b" "$STAGE/new/$b"; then install -m 0644 "$BACKUP/$b" "$WEB/$b.guard-rollback"; mv "$WEB/$b.guard-rollback" "$WEB/$b"; fi; done
   echo "HTTP check failed: $f; backup $BACKUP"; exit 1
 fi
done
echo 'FORMA FRAME GUARD R4 OK'
echo "Backup: $BACKUP"
echo 'No paid requests made'
