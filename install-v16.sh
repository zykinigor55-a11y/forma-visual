#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
: "${OLIVIER_KEY:?Нужен ключ выпуска}"
[ "$(id -u)" = 0 ] || { echo 'Запусти под root'; exit 1; }
base=$(cd -- "$(dirname -- "$0")" && pwd)
root=/var/www/html/vr
[ -f "$root/release.json" ] && [ ! -L "$root" ] || { echo 'Нет установленной игры'; exit 1; }
work=$(mktemp -d /var/www/.olivier16.XXXXXX)
backup=/var/www/.olivier-backups/vr-v15-$(date +%Y%m%d-%H%M%S)-$(openssl rand -hex 3)
swapped=0; doneflag=0
cleanup(){
  code=$?
  if [ "$doneflag" = 0 ]; then
    if [ "$swapped" = 1 ]; then mv -- "$root" "$work/failed" || true; mv -- "$backup" "$root" || true; fi
    echo 'Обновление не завершилось; прежняя игра сохранена.'
  fi
  rm -rf -- "$work"
  exit "$code"
}
trap cleanup EXIT
printf '%s  %s\n' '6b9431342eac0a0093e12df4937e0b8dcad2da04b7fa381960850b26b48f0ca6' "$base/patch.enc" | sha256sum -c -
printf '%s\n' "$OLIVIER_KEY" | openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in "$base/patch.enc" -out "$work/patch.tar.gz" -pass stdin
printf '%s  %s\n' 'ac3f793ef6b5ea599935110a128064fd433c042897d6522ce11194468564f6c9' "$work/patch.tar.gz" | sha256sum -c -
python3 - "$root" "$work/patch.tar.gz" <<'PY'
import sys, pathlib, tarfile, json, hashlib, re
root=pathlib.Path(sys.argv[1]); old=json.loads((root/'release.json').read_text()); assert old['version']==15 and old['source']=='bef9ce7df27f947c7738be043cf0ac33fd122eff', 'Нужна исходная версия 15'
with tarfile.open(sys.argv[2]) as t:
    members=t.getmembers(); assert all(m.isfile() and re.fullmatch(r'[a-zA-Z0-9_./-]+',m.name) and not m.name.startswith('/') and '..' not in pathlib.PurePosixPath(m.name).parts for m in members)
    manifest=json.load(t.extractfile('manifest.json')); assert set(manifest)=={'old','new'}
    assert len(members)==len(manifest['new'])+1
    for name,value in manifest['old'].items():
        path=root/name
        assert (value is None and not path.exists()) or (path.is_file() and not path.is_symlink() and hashlib.sha256(path.read_bytes()).hexdigest()==value), 'Исходник не совпадает: '+name
    for name,value in manifest['new'].items():
        assert hashlib.sha256(t.extractfile(name).read()).hexdigest()==value, 'Повреждён патч: '+name
PY
mkdir "$work/new"
cp -a "$root/." "$work/new/"
chmod 755 "$work/new"
python3 - "$work/new" "$work/patch.tar.gz" <<'PY'
import sys,pathlib,tarfile,json,os
root=pathlib.Path(sys.argv[1]);
with tarfile.open(sys.argv[2]) as t:
    manifest=json.load(t.extractfile('manifest.json'))
    for name in manifest['new']:
        f=root/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(t.extractfile(name).read());f.chmod(0o644)
assert json.loads((root/'release.json').read_text())['version']==16
PY
mkdir -p /var/www/.olivier-backups; chmod 700 /var/www/.olivier-backups
mv -- "$root" "$backup"
if ! mv -- "$work/new" "$root"; then mv -- "$backup" "$root"; exit 1; fi
swapped=1
# The existing family link and access policy are retained, and must serve the actual updated bytes.
route=$(nginx -T 2>/dev/null | sed -nE 's/^[[:space:]]*location \^~ (\/party-[a-f0-9]{36}\/) \{.*/\1/p' | head -n 1)
[ -n "$route" ] || { echo 'Не нашёл семейную ссылку'; exit 1; }
url="https://abstract-soothing-wheat.mchost.tools$route"
for f in release.json index.html app.js xr.js room-scan.js routes.js quest-status.js; do
  curl -fsS --max-time 25 --retry 2 -H 'Cache-Control: no-cache' "$url$f?v=16" -o "$work/check"
  cmp -s "$work/check" "$root/$f" || { echo "Ошибка проверки $f"; exit 1; }
done
[ "$(curl -sS --max-time 20 -o /dev/null -w '%{http_code}' https://abstract-soothing-wheat.mchost.tools/vr/release.json)" = 401 ]
doneflag=1
unset OLIVIER_KEY
echo 'ГОТОВО V16 — семейная ссылка осталась прежней'
