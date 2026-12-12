#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
HOUSE=forma-house9950-review-r38.html
MOD=forma-house-detail-refine-r55.js
REV=258bbe6aad0523042a65d1d1d8370094a300dcba
WORK=$(mktemp -d)
BACKUP=''
CHANGED=0
cleanup(){
 rc=$?
 if (( rc != 0 && CHANGED == 1 )); then
  if cmp -s "$WEB/$HOUSE" "$WORK/new.html"; then
   install -m 0644 "$BACKUP/$HOUSE" "$WEB/$HOUSE.rollback-$$"
   mv -f "$WEB/$HOUSE.rollback-$$" "$WEB/$HOUSE"
  fi
  echo "Ошибка — прежняя страница сохранена: $BACKUP" >&2
 fi
 rm -rf "$WORK"
}
trap cleanup EXIT
mkdir -p /srv/forma-visual/backups
exec 9>/srv/forma-visual/backups/walk-all.lock
flock -x 9
test -s "$WEB/$HOUSE"
cp -a "$WEB/$HOUSE" "$WORK/old.html"
curl -fsSL --max-time 40 "https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual/$REV/editor/$MOD" -o "$WORK/$MOD"
node --input-type=module --check < "$WORK/$MOD"
python3 - "$WORK/old.html" "$WORK/new.html" <<'PY'
import re,sys,pathlib
src,dst=map(pathlib.Path,sys.argv[1:])
s=src.read_text()
if 'forma-house-detail-refine-r55.js' not in s:
 s,n=re.subn(r'forma-house-detail-refine-r54\.js(?:\?[^\'"]*)?', 'forma-house-detail-refine-r55.js?v=1',s)
 if n!=1: raise SystemExit(f'Guard: expected installed R54 detail module, found {n}. No changes.')
if 'forma-r55-button-contrast' not in s:
 css="""<style id="forma-r55-button-contrast">
#houseWalkOpenPhoto,#walkPad #houseWalkOpenPhoto,#r38LightsOpen,#houseMobileBar button[data-quick="r38LightsOpen"]{background:#e2d0b4!important;color:#252525!important;border:1px solid #f0dfc7!important;font-weight:650!important;opacity:1!important;box-shadow:0 2px 6px #0003}
#houseWalkOpenPhoto:hover,#r38LightsOpen:hover,#houseMobileBar button[data-quick="r38LightsOpen"]:hover{background:#f0dfc7!important;color:#202020!important}
#houseWalkOpenPhoto:focus-visible,#r38LightsOpen:focus-visible,#houseMobileBar button[data-quick="r38LightsOpen"]:focus-visible{outline:2px solid #fff;outline-offset:2px}
</style>"""
 s,n=re.subn(r'</head>',lambda m:css+m[0],s,flags=re.I)
 if n!=1:raise SystemExit('Guard: head not unique. No changes.')
dst.write_text(s)
print('R55 anchors OK')
PY
cmp -s "$WEB/$HOUSE" "$WORK/old.html" || { echo 'Concurrent edit detected: no files changed'; exit 2; }
BACKUP=$(mktemp -d /srv/forma-visual/backups/house-detail-r55-XXXXXXXX)
cp -a "$WORK/old.html" "$BACKUP/$HOUSE"
if [[ -f "$WEB/$MOD" ]] && ! cmp -s "$WEB/$MOD" "$WORK/$MOD"; then
 echo 'Different R55 module exists; no files changed'; exit 2
fi
install -m 0644 "$WORK/$MOD" "$WEB/$MOD.new-$$"
mv -f "$WEB/$MOD.new-$$" "$WEB/$MOD"
install -m 0644 "$WORK/new.html" "$WEB/$HOUSE.new-$$"
mv -f "$WEB/$HOUSE.new-$$" "$WEB/$HOUSE"
CHANGED=1
for f in "$MOD" "$HOUSE"; do
 curl -fsS --compressed --max-time 30 "$PUBLIC/$f?detailr55=$(date +%s)-$$" -o "$WORK/http"
 cmp -s "$WEB/$f" "$WORK/http" || { echo "HTTP mismatch: $f"; exit 3; }
done
CHANGED=0
echo "HOUSE DETAIL R55 OK — $BACKUP"
echo "$PUBLIC/$HOUSE?v=detailr55"
