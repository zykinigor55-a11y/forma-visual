#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
REV=23123a6215514021ba1ed1ae1036934c602ad653
BASE="$WEB/forma-interior-lab.html"
NAME=forma-interior-walk-photo-test-r1.html
test -s "$BASE"
command -v node >/dev/null
WORK=$(mktemp -d)
PUBLISHED=0
BACKUP=''
cleanup(){
 rc=$?
 if (( rc != 0 && PUBLISHED )); then
   if [[ -n "$BACKUP" ]]; then cp -a "$BACKUP" "$WEB/$NAME"; else rm -f "$WEB/$NAME"; fi
   echo 'Публикация теста отменена. Рабочий редактор не изменён.' >&2
 fi
 rm -rf "$WORK"
}
trap cleanup EXIT
if ! git -C "$SRC" cat-file -e "$REV^{commit}" 2>/dev/null; then git -C "$SRC" fetch --no-tags --depth=1 origin "$REV"; fi
git -C "$SRC" show "$REV:editor/patch-walk-photo-test-r1.cjs" > "$WORK/patch.cjs"
node --check "$WORK/patch.cjs"
cp -a "$BASE" "$WORK/original.html"
node "$WORK/patch.cjs" "$WORK/original.html" "$WORK/$NAME"
cmp -s "$BASE" "$WORK/original.html" || { echo 'Рабочая версия обновилась одновременно. Тест не опубликован.' >&2; exit 2; }
if [[ -f "$WEB/$NAME" ]]; then
 mkdir -p /srv/forma-visual/backups
 BDIR=$(mktemp -d /srv/forma-visual/backups/walk-photo-test-XXXXXXXX)
 BACKUP="$BDIR/$NAME"
 cp -a "$WEB/$NAME" "$BACKUP"
fi
install -m 0644 "$WORK/$NAME" "$WEB/$NAME.new-$$"
mv -f "$WEB/$NAME.new-$$" "$WEB/$NAME"
PUBLISHED=1
curl -fsS --compressed --max-time 30 "$PUBLIC/$NAME?verify=$(date +%s)" -o "$WORK/http.html"
cmp -s "$WORK/http.html" "$WEB/$NAME" || { echo 'HTTP-версия не совпадает с файлом' >&2; exit 3; }
PUBLISHED=0
echo 'WALK PHOTO TEST OK — рабочий редактор не изменён.'
echo "$PUBLIC/$NAME?v=1"
