#!/usr/bin/env bash
set -Eeuo pipefail
export LC_ALL=C
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
file=forma-house9950-review-r38.html
repo=https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual
old=389f467b1ffddda06e2b81c8f23826795f0c09b3
new=f14a9661e66fbe4ce6bc9b69e59d178e9882ec26
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fsS --max-time 60 "$repo/$old/editor/$file" -o "$tmp/old"
curl -fsS --max-time 60 "$repo/$new/editor/$file" -o "$tmp/new"
if grep -q 'openHousePhotoN3' "$root/editor/$file"; then echo "Already R38.31"; exit 0; fi
cp "$root/editor/$file" "$tmp/stage"
diff -u "$tmp/old" "$tmp/new" > "$tmp/change.patch" || test "$?" -eq 1
patch --batch --forward --fuzz=0 "$tmp/stage" < "$tmp/change.patch"
python3 - "$tmp/stage" "$tmp" <<'PY'
import re,sys,pathlib,subprocess
s=pathlib.Path(sys.argv[1]).read_text()
for i,(a,c) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
 if re.search(r'\bsrc\s*=',a,re.I) or "importmap" in a or not c.strip(): continue
 p=pathlib.Path(sys.argv[2])/(str(i)+(".mjs" if "module" in a else ".cjs"));p.write_text(c);subprocess.run(["node","--check",str(p)],check=True)
PY
backup=/srv/forma-visual/backups/house-boot-$(date -u +%Y%m%d-%H%M%S)
install -d -m 700 "$backup"
cp -a "$root/editor/$file" "$backup/$file"
install -m 644 "$tmp/stage" "$root/editor/$file.new"
mv "$root/editor/$file.new" "$root/editor/$file"
if ! curl -fsS --max-time 30 "https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/$file?v=3831-$(date +%s)" -o "$tmp/live" || ! grep -q 'openHousePhotoN3' "$tmp/live"; then cp -a "$backup/$file" "$root/editor/$file"; echo "Verification failed; rolled back"; exit 1; fi
echo 'R38.31 INSTALLED · isolated AI startup'
for f in forma-house9950-render-r38-23.js forma-interior-photo-n3.js forma-durable-render-r364.js; do
 echo "$f"
 curl -sS --max-time 20 -o /dev/null -w 'HTTP %{http_code} | %{content_type}\n' "https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/$f?v=3831" || true
done
