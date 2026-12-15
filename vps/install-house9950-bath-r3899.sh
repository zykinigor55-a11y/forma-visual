#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
REV=${1:?pass pinned release commit}
BASE=e2e9ac5a8b63f35585705c0fb76581ee06deea46
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
HTML=forma-house9950-bedroom-r3883.html
FIT=forma-house9950-bath-fitout-r3899.js
VAN=forma-house9950-bath-vanity-r3899.js
PBR=forma-house9950-bath-pbr-r3899.js
ASSET=bath-pbr-r3899
files=("$HTML" "$FIT" "$VAN" "$PBR")
test -d "$SRC/.git"; test -d "$WEB"; test -s "$WEB/$HTML"
grep -q 'R38.98' "$WEB/$HTML" || { echo 'Expected R38.98; nothing changed.'; exit 1; }
STAGE=$(mktemp -d)
BACKUP=/srv/forma-visual/backups/house9950-r3899-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP" "$STAGE/$ASSET"
armed=0
cleanup(){
 rc=$?
 if (( rc != 0 && armed == 1 )); then
   for f in "${files[@]}"; do
     if [[ -f "$BACKUP/$f" ]]; then install -m 0644 "$BACKUP/$f" "$WEB/$f"; else rm -f "$WEB/$f"; fi
   done
   rm -rf "$WEB/$ASSET"
   if [[ -d "$BACKUP/$ASSET" ]]; then cp -a "$BACKUP/$ASSET" "$WEB/$ASSET"; fi
   echo "Rollback: $BACKUP"
 fi
 rm -rf "$STAGE"
}
trap cleanup EXIT
git -C "$SRC" fetch origin gh-pages
for f in "${files[@]}"; do
 git -C "$SRC" show "$REV:editor/$f" > "$STAGE/$f"
 test -s "$STAGE/$f"
 if [[ -e "$WEB/$f" ]]; then cp -a "$WEB/$f" "$BACKUP/$f"; fi
done
if [[ -d "$WEB/$ASSET" ]]; then cp -a "$WEB/$ASSET" "$BACKUP/$ASSET"; fi
git -C "$SRC" show "$BASE:editor/$HTML" > "$STAGE/base.html"
git merge-file -p "$WEB/$HTML" "$STAGE/base.html" "$STAGE/$HTML" > "$STAGE/merged.html" || { echo 'Local HTML conflict; no files installed.'; exit 2; }
mv "$STAGE/merged.html" "$STAGE/$HTML"
if [[ -s "$WEB/vendor/three-0.169.0/build/three.module.js" && -d "$WEB/vendor/three-0.169.0/examples/jsm" ]]; then
 sed -i 's|https://cdn.jsdelivr.net/npm/three@0.169.0/|./vendor/three-0.169.0/|g' "$STAGE/$HTML"
fi
for f in "$FIT" "$VAN" "$PBR"; do node --input-type=module --check < "$STAGE/$f"; done
grep -q 'R38.99' "$STAGE/$HTML"
for id in Travertine009 Marble012 Marble018; do
 for res in 4K 2K; do
   echo "Downloading $id $res"
   curl -fL --retry 2 --connect-timeout 20 --max-time 300 "https://ambientcg.com/get?file=${id}_${res}-JPG.zip" -o "$STAGE/material.zip"
   python3 - "$STAGE/material.zip" "$STAGE/$ASSET" "$id" "$res" <<'PY'
import pathlib,sys,zipfile
archive,dest,asset,res=sys.argv[1:]
with zipfile.ZipFile(archive) as z:
 for ch in ['Color','NormalGL','Roughness']:
  names=[n for n in z.namelist() if pathlib.PurePosixPath(n).name.lower().endswith('_'+ch.lower()+'.jpg')]
  if len(names)!=1: raise RuntimeError(f'{asset} {res} {ch}: {names}')
  data=z.read(names[0])
  if len(data)<1000 or data[:2]!=b'\xff\xd8': raise RuntimeError('Invalid JPEG')
  pathlib.Path(dest,f'{asset}_{res}_{ch}.jpg').write_bytes(data)
PY
 done
done
test "$(find "$STAGE/$ASSET" -type f | wc -l)" -eq 18
armed=1
mkdir -p "$WEB/$ASSET"
for f in "$STAGE/$ASSET/"*.jpg; do install -m 0644 "$f" "$WEB/$ASSET/$(basename "$f")"; done
for f in "$FIT" "$VAN" "$PBR" "$HTML"; do
 install -m 0644 "$STAGE/$f" "$WEB/.$f.r3899-$$"
 mv -f "$WEB/.$f.r3899-$$" "$WEB/$f"
done
for f in "${files[@]}" "$ASSET/Marble012_2K_Color.jpg" "$ASSET/Travertine009_4K_NormalGL.jpg"; do
 curl -fsSL --compressed --retry 1 --max-time 45 "$PUBLIC/$f?verify=$(date +%s)" -o "$STAGE/http"
 cmp "$STAGE/http" "$WEB/$f"
done
armed=0
echo "R38.99 HTTP OK. WebGL visual verification still required."
echo "Backup: $BACKUP"
echo "$PUBLIC/$HTML?v=3899&shot=S01"
