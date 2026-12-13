#!/usr/bin/env bash
set -euo pipefail
umask 022
cd /srv/forma-visual/source
rev=$(git rev-parse --verify "${1:?}^{commit}")
url=https://abstract-soothing-wheat.mchost.tools/varia/
v61=ffb85cf428bfc9fb03ca4631ac7e57f46c6dac05
old=3aa04a8a8bd3d84706a5ece0ec9abac12c7cc5da
legacy=102cdaa02f92ca0573683ef1111ae375efbde4d8
target=''
for p in /var/www/html/forma-visual/varia /var/www/html/varia; do
 [[ -d "$p" && ! -L "$p" && -f "$p/index.html" && ! -L "$p/index.html" ]] || continue
 hash=$(git hash-object "$p/index.html")
 if [[ "$hash" == "$old" || "$hash" == "$v61" || "$hash" == "$legacy" ]]; then
   [[ -z "$target" ]] || { echo 'Two possible VARIA directories. Stopped.'; exit 1; }
   target=$p
 fi
done
[[ -n "$target" ]] || { echo 'Expected VARIA 5.2, 6.0 or 6.1 not found. No changes.'; exit 1; }
backup=$(mktemp -d "$HOME/varia-backup.XXXXXXXX")
cp -a "$target" "$backup/varia"
echo "Backup: $backup/varia"
files=(manifest.json icon-180.png icon-192.png icon-512.png install.js scenes.js catMore.webp dogMore.webp catRun.webp dogRun.webp toys.webp style.css icons.js school.js motion.js lessons.js app.js cat.webp dog.webp rest.webp room.webp font.ttf sw.js LICENSE.txt OFL.txt index.html)
for f in "${files[@]}"; do
 git show "$rev:varia/$f" > "$backup/$f"
 [[ -s "$backup/$f" && ! -L "$target/$f" && ! -d "$target/$f" ]]
done
rollback(){
 trap - ERR INT TERM
 for f in "${files[@]}";do
 if [[ -f "$backup/varia/$f" ]]; then cp -p "$backup/varia/$f" "$target/$f"; else rm -f -- "$target/$f";fi
 done
 echo 'Restored previous VARIA'; exit 1
}
trap rollback ERR INT TERM
for f in "${files[@]}"; do
 tmp=$(mktemp "$target/.varia-XXXXXXXX")
 install -m644 "$backup/$f" "$tmp"
 mv -fT "$tmp" "$target/$f"
done
for f in "${files[@]}";do
 path=$f
 if [[ $f == index.html ]];then path='';fi
 code=$(curl -fsS --max-time 30 --retry 2 -o "$backup/check" -w '%{http_code}' "$url$path?v=$rev")
 test "$code" = 200
 cmp -s "$backup/check" "$backup/$f"
 echo "200 $f"
done
trap - ERR INT TERM
echo "VARIA 6.1.1 verified: $url?v=$rev"
