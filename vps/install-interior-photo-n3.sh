#!/usr/bin/env bash
# FORMA INTERIOR PHOTO N3. Patch only current editor files; preserve local VPS modifications.
set -Eeuo pipefail
export LC_ALL=C
exec 9>/run/lock/forma-interior-photo-n3.lock
flock -n 9 || { echo 'Another update is running'; exit 1; }
root=$(readlink -f /var/www/html/forma-visual)
if [[ "$root" != /srv/forma-visual/releases/* || ! -d "$root/editor" ]]; then echo 'Active site root not verified; no changes'; exit 1; fi
old=f9a3312943b4d0b503f96b0be736f8c7f303e4d5
new=f8da75d4ccaa09079f9df9be6f6411bd5b31d6a1
repo=https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual
files=(forma-house9950-render-r38-23.js forma-house9950-review-r38.html forma-interior-walk20-physical-daylight.html forma-interior-walk20-1-daylight-quality.html forma-interior-walk20-2-invisible-corners.html)
helper=forma-interior-photo-n3.js
tmp=$(mktemp -d)
backup=/srv/forma-visual/backups/interior-photo-n3-$(date -u +%Y%m%d-%H%M%S)
changed=0
cleanup(){ rc=$?; if [[ "$rc" != 0 && "$changed" = 1 ]]; then for f in "${files[@]}" "$helper"; do if [[ -f "$backup/$f" ]]; then cp -a "$backup/$f" "$root/editor/$f"; elif [[ "$f" = "$helper" ]]; then rm -f "$root/editor/$f"; fi; done; echo 'ROLLED BACK'; fi; rm -rf "$tmp"; exit "$rc"; }
trap cleanup EXIT
trap 'echo "Installation failed at line $LINENO" >&2' ERR
mkdir -p "$tmp/old" "$tmp/new" "$tmp/stage"
curl -fsS --max-time 30 http://127.0.0.1:3178/api/queue/status | python3 -c 'import json,sys;j=json.load(sys.stdin);assert j.get("ready") and j.get("paidEnabled") and set(j.get("models",[])) >= {"nano-banana-3","nano-banana-2.1"},"Queue not ready";print("MCHOST BANANA MODELS OK")'
for f in "${files[@]}"; do
 test -s "$root/editor/$f" || { echo "Missing active file $f; no changes"; exit 1; }
 curl -fsS --max-time 60 "$repo/$old/editor/$f" -o "$tmp/old/$f"
 curl -fsS --max-time 60 "$repo/$new/editor/$f" -o "$tmp/new/$f"
 if cmp -s "$root/editor/$f" "$tmp/new/$f"; then cp "$root/editor/$f" "$tmp/stage/$f"; continue; fi
 if cmp -s "$root/editor/$f" "$tmp/old/$f"; then cp "$tmp/new/$f" "$tmp/stage/$f"; continue; fi
 cp "$root/editor/$f" "$tmp/stage/$f"
 diff -u "$tmp/old/$f" "$tmp/new/$f" > "$tmp/change.patch" || test "$?" -eq 1
 patch --batch --forward --fuzz=0 "$tmp/stage/$f" < "$tmp/change.patch" || { echo "Local version differs: $f; no changes"; exit 1; }
done
curl -fsS --max-time 60 "$repo/$new/editor/$helper" -o "$tmp/stage/$helper"
python3 - "$tmp/stage" <<'PY'
import pathlib,sys,re,subprocess,tempfile
root=pathlib.Path(sys.argv[1])
with tempfile.TemporaryDirectory() as d:
 for f in root.iterdir():
  s=f.read_text(encoding="utf-8")
  scripts=[("module",s)] if f.suffix==".js" else re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)
  for i,(attrs,code) in enumerate(scripts):
   if re.search(r'\bsrc\s*=',attrs,re.I) or "importmap" in attrs or "application/" in attrs or not code.strip(): continue
   p=pathlib.Path(d)/(f.stem+str(i)+(".mjs" if "module" in attrs else ".cjs"));p.write_text(code,encoding="utf-8");subprocess.run(["node","--check",str(p)],check=True)
  print("SYNTAX OK",f.name)
PY
install -d -m 700 "$backup"
for f in "${files[@]}" "$helper"; do [[ ! -f "$root/editor/$f" ]] || cp -a "$root/editor/$f" "$backup/$f"; done
changed=1
for f in "${files[@]}" "$helper"; do install -m 644 "$tmp/stage/$f" "$root/editor/$f.n3-new"; mv "$root/editor/$f.n3-new" "$root/editor/$f"; done
for f in forma-house9950-review-r38.html forma-interior-walk20-2-invisible-corners.html; do curl -fsS --max-time 30 "https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/$f?v=interior-photo-n3-r2-$(date +%s)" -o "$tmp/live-$f"; done
grep -q '3830-photo-n3' "$tmp/live-forma-house9950-review-r38.html" || { echo "Live House 9950 version check failed"; exit 1; }
grep -q 'INTERIOR-PHOTO-N3-SKETCH' "$tmp/live-forma-interior-walk20-2-invisible-corners.html" || { echo "Live WALK editor check failed"; exit 1; }
changed=0
echo "FORMA INTERIOR PHOTO N3 INSTALLED; backup: $backup"
