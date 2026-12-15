#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
REV=1a348d2426a6ad18e8a58fde4484fdfec973f5c6
BASE=aff841982d0fadf93d1ce010b96f968d82087e03
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
HTML=forma-house9950-bedroom-r3883.html
FIT=forma-house9950-bath-fitout-r3898.js
VAN=forma-house9950-bath-vanity-r3898.js
TEX=mat-travertine.jpg
files=("$HTML" "$FIT" "$VAN")
[[ -s "$WEB/$TEX" ]] || files+=("$TEX")
test -d "$SRC/.git"; test -d "$WEB"; test -s "$WEB/$HTML"
grep -q 'R38.97' "$WEB/$HTML" || { echo 'Expected R38.97 on MCHost; no changes made.'; exit 1; }
STAGE=$(mktemp -d)
BACKUP=/srv/forma-visual/backups/house9950-r3898-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
armed=0
cleanup(){
 rc=$?
 if (( rc != 0 && armed == 1 )); then
   for f in "${files[@]}"; do
     if [[ -f "$BACKUP/$f" ]]; then install -m 0644 "$BACKUP/$f" "$WEB/$f"; else rm -f "$WEB/$f"; fi
   done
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
git -C "$SRC" show "$BASE:editor/$HTML" > "$STAGE/base.html"
# Three-way merge retains nonconflicting server-only changes.
git merge-file -p "$WEB/$HTML" "$STAGE/base.html" "$STAGE/$HTML" > "$STAGE/merged.html" || { echo 'Local HTML conflict; no files installed.'; exit 2; }
mv "$STAGE/merged.html" "$STAGE/$HTML"
# Use preinstalled local Three.js where available.
if [[ -s "$WEB/vendor/three-0.169.0/build/three.module.js" && -d "$WEB/vendor/three-0.169.0/examples/jsm" ]]; then
 sed -i 's|https://cdn.jsdelivr.net/npm/three@0.169.0/|./vendor/three-0.169.0/|g' "$STAGE/$HTML"
fi
grep -q 'R38.98' "$STAGE/$HTML"
grep -q "$FIT?v=3898" "$STAGE/$HTML"
grep -q "$VAN?v=3898" "$STAGE/$HTML"
node --input-type=module --check < "$STAGE/$FIT"
node --input-type=module --check < "$STAGE/$VAN"
armed=1
for f in "$FIT" "$VAN" "$TEX" "$HTML"; do
 [[ -f "$STAGE/$f" ]] || continue
 install -m 0644 "$STAGE/$f" "$WEB/.$f.r3898-$$"
 mv -f "$WEB/.$f.r3898-$$" "$WEB/$f"
done
for f in "${files[@]}"; do
 curl -fsSL --compressed --retry 1 --max-time 40 "$PUBLIC/$f?verify=$(date +%s)" -o "$STAGE/http"
 cmp "$STAGE/http" "$WEB/$f"
done
armed=0
echo "R38.98 HTTP OK; WebGL visual verification still required."
echo "Backup: $BACKUP"
echo "$PUBLIC/$HTML?v=3898"
