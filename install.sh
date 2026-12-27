#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
if [ "$(id -u)" != 0 ]; then echo 'Запусти под root'; exit 1; fi
: "${OLIVIER_KEY:?Нужен ключ архива}" "${OLIVIER_PASS:?Нужен семейный пароль}"
base=$(cd -- "$(dirname -- "$0")" && pwd)
url='https://abstract-soothing-wheat.mchost.tools/vr/'
root=/var/www/html
[ -d "$root" ] && [ -f "$root/vr/index.html" ] && [ ! -L "$root/vr" ] || { echo 'Не найден прежний сайт /var/www/html/vr. Ничего не изменено.'; exit 1; }
for c in nginx curl python3 openssl tar sha256sum; do command -v "$c" >/dev/null || { echo "Нет $c. Ничего не изменено."; exit 1; }; done
work=$(mktemp -d /var/www/.olivier15.XXXXXX)
config='' authfile='' changed=0 swapped=0 doneflag=0 backup=''
cleanup(){
 code=$?
 if [ "$doneflag" = 0 ]; then
   if [ "$swapped" = 1 ]; then
     mv -- "$root/vr" "$work/failed-release" || true
     mv -- "$backup" "$root/vr" || true
   elif [ -n "$backup" ] && [ -d "$backup" ] && [ ! -e "$root/vr" ]; then mv -- "$backup" "$root/vr" || true; fi
   if [ "$changed" = 1 ]; then
     if [ -f "$work/nginx.original" ]; then cp -p -- "$work/nginx.original" "$config"; fi
     nginx -t >/dev/null 2>&1 && nginx -s reload >/dev/null 2>&1 || true
     [ -z "$authfile" ] || rm -f -- "$authfile"
   fi
   echo 'Установка не завершена. Старый выпуск восстановлен; FORMA VISUAL не изменён.'
 fi
 rm -rf -- "$work"
 exit "$code"
}
trap cleanup EXIT
cat "$base"/block-0[0-8] > "$work/game.enc"
printf '%s  %s\n' 'ef36ac81d52671cd0fadbe5b340df1a6b0bd85608b665baa2f93921f42925411' "$work/game.enc" | sha256sum -c -
printf '%s\n' "$OLIVIER_KEY" | openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in "$work/game.enc" -out "$work/game.tar.gz" -pass stdin
printf '%s  %s\n' '283d67958eee93dd18464b3bc8048898e05a7f37a066ae9aed5bed5820a0c8b3' "$work/game.tar.gz" | sha256sum -c -
mkdir "$work/new"
tar --no-same-owner --no-same-permissions -xzf "$work/game.tar.gz" -C "$work/new"
[ -f "$work/new/release.json" ] && grep -q '"version":15' "$work/new/release.json"
[ -f "$work/new/standup/master.mp3" ] && [ -f "$work/new/mayo.js" ]
find "$work/new" -type d -exec chmod 755 {} +; find "$work/new" -type f -exec chmod 644 {} +
# Find only an active nginx server that serves the previous /var/www/html root.
nginx -T > "$work/nginx.active" 2> "$work/nginx.test" || { cat "$work/nginx.test"; exit 1; }
python3 "$base/locate.py" "$work/nginx.active" "$work/selection"
config=$(sed -n '1p' "$work/selection")
offset=$(sed -n '2p' "$work/selection")
[ -f "$config" ] && [ -n "$offset" ]
authfile=/etc/nginx/olivier-v15-$(openssl rand -hex 5).htpasswd
hash=$(printf '%s\n' "$OLIVIER_PASS" | openssl passwd -6 -stdin)
printf 'family:%s\n' "$hash" > "$authfile"
chmod 644 "$authfile"
cp -p -- "$config" "$work/nginx.original"
changed=1
python3 - "$config" "$offset" "$authfile" <<'PY'
import sys,pathlib
p=pathlib.Path(sys.argv[1]); i=int(sys.argv[2]); data=p.read_text(); auth=sys.argv[3]
assert data[i]=='}'
block='\n    # OLEG PARTY V15 — private family game\n    location ^~ /vr/ {\n        auth_basic "OLEG PARTY";\n        auth_basic_user_file '+auth+';\n        root /var/www/html;\n        index index.html;\n        try_files $uri $uri/ =404;\n    }\n'
p.write_text(data[:i]+block+data[i:])
PY
nginx -t && nginx -s reload
# Check that the *external* link is actually protected before private assets arrive.
protected=0
for wait in 1 2 3 4 5; do
  code=$(curl -sS --max-time 12 -o /dev/null -w '%{http_code}' "$url" || true)
  yescode=$(curl -sS --max-time 12 -u "family:$OLIVIER_PASS" -o /dev/null -w '%{http_code}' "$url" || true)
  if [ "$code" = 401 ] && [ "$yescode" = 200 ]; then protected=1; break; fi
  sleep 1
done
[ "$protected" = 1 ] || { echo 'Семейный пароль на внешнем адресе не проверен. Не публикую личные реплики.'; exit 1; }
mkdir -p /var/www/.olivier-backups; chmod 700 /var/www/.olivier-backups
backup=/var/www/.olivier-backups/vr-$(date +%Y%m%d-%H%M%S)-$(openssl rand -hex 3)
mv -- "$root/vr" "$backup"
mv -- "$work/new" "$root/vr"; swapped=1
for p in release.json index.html xr.js mayo.js assets/party/models/mixer_lod1.glb; do
 curl -fsS --max-time 50 --retry 2 -u "family:$OLIVIER_PASS" "$url$p" -o "$work/check"
 cmp -s "$work/check" "$root/vr/$p" || { echo "Проверка $p не прошла"; exit 1; }
done
for p in release.json standup/master.mp3 standup/original.txt; do
 code=$(curl -sS --max-time 12 -o /dev/null -w '%{http_code}' "$url$p" || true)
 [ "$code" = 401 ] || { echo "Защита $p не подтверждена"; exit 1; }
done
doneflag=1
unset OLIVIER_KEY OLIVIER_PASS hash
echo 'ГОТОВО V15 — HTTPS ссылка проверена, пароль работает:'
echo "$url"
echo "Старая версия сохранена: $backup"
