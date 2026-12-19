#!/usr/bin/env bash
set -euo pipefail
REV=74f5de040e7ee12afb8f61e6338f9c7bc66f7c84
SOURCE=/srv/forma-visual/source
DEST=/var/www/html/forma-visual/editor
MAIN=forma-house9950-bedroom-r3883.html
FLOOR=forma-house9950-floor-client-r38120.js
cd "$SOURCE"
test -f "$DEST/$MAIN" || { echo "ERROR: live scene not found: $DEST/$MAIN"; exit 1; }
for cmd in git patch diff install; do command -v "$cmd" >/dev/null || { echo "Missing command: $cmd"; exit 1; }; done
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git show "$REV:editor/$MAIN" > "$tmp/base.html"
git show "$REV:editor/forma-house9950-client-r38120.html" > "$tmp/new.html"
git show "$REV:editor/$FLOOR" > "$tmp/$FLOOR"
test -s "$tmp/$FLOOR"
cp -p "$DEST/$MAIN" "$tmp/live.html"
if grep -q 'forma-house9950-floor-client-r38120.js' "$tmp/live.html"; then
  echo "R38.120 marker already present; no changes made."
  exit 0
fi
status=0
diff -u "$tmp/base.html" "$tmp/new.html" > "$tmp/change.patch" || status=$?
test "$status" = 1 || { echo "ERROR: expected nonempty source diff"; exit 1; }
if ! patch --batch --forward --fuzz=0 --dry-run "$tmp/live.html" "$tmp/change.patch"; then
  echo "CONFLICT: live scene differs from GitHub source. Nothing changed."
  exit 1
fi
patch --batch --forward --fuzz=0 "$tmp/live.html" "$tmp/change.patch"
grep -q 'wallLinePoints' "$tmp/live.html"
grep -q 'clientSage' "$tmp/live.html"
grep -q "$FLOOR" "$tmp/live.html"
if grep -q 'litStep(' "$tmp/live.html"; then echo "ERROR: legacy step lights still found"; exit 1; fi
# Verify optional JavaScript syntax with Node, if available.
if command -v node >/dev/null; then
  python3 - "$tmp/live.html" "$tmp/module.mjs" <<'PY'
import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
mods=re.findall(r'<script\b[^>]*\btype=["\']module["\'][^>]*>(.*?)</script>',s,re.S|re.I)
if not mods: raise SystemExit('ERROR: module script not found')
open(sys.argv[2],'w',encoding='utf-8').write('\n'.join(mods))
PY
  node --check "$tmp/module.mjs"
  cp "$tmp/$FLOOR" "$tmp/floor.mjs"
  node --check "$tmp/floor.mjs"
fi
backup="/srv/forma-visual/backups/house9950-client-r38120-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$backup"
cp -p "$DEST/$MAIN" "$backup/"
if [ -e "$DEST/$FLOOR" ]; then
  cp -p "$DEST/$FLOOR" "$backup/"
fi
# Keep the existing scene path and all other published assets unchanged.
install -m 0644 "$tmp/$FLOOR" "$DEST/$FLOOR"
install -m 0644 "$tmp/live.html" "$DEST/.$MAIN.r38120.tmp"
mv -f "$DEST/.$MAIN.r38120.tmp" "$DEST/$MAIN"
echo "FORMA 9950 R38.120 OK"
echo "Backup: $backup"
echo "Open: https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/$MAIN?v=38120"
