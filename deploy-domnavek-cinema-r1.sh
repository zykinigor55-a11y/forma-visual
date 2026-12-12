#!/usr/bin/env bash
set -Eeuo pipefail
umask 022

revision=${1:?Передайте SHA проверенной версии кинофотостудии}
[[ "$revision" =~ ^[0-9a-f]{40}$ ]] || { echo 'Требуется полный SHA коммита.' >&2; exit 2; }
source_repo=${FORMA_CINEMA_SOURCE:-/srv/forma-visual/source}
web=${FORMA_CINEMA_WEB:-/var/www/html/forma-visual/domnavek}
backup_root=${FORMA_CINEMA_BACKUPS:-/srv/forma-visual/backups}
public=${FORMA_CINEMA_URL:-https://abstract-soothing-wheat.mchost.tools/forma-visual/domnavek}
baseline=0fed4f525d2e1c895089449e434076beec735c6ff2787a29a65032db14602f77

test -f "$web/index.html"
mkdir -p "$backup_root"
exec 9>"$backup_root/domnavek-cinema.lock"
flock -x 9

work=$(mktemp -d "$web/.cinema-release.XXXXXX")
trap 'rm -rf "$work"' EXIT
if ! git -C "$source_repo" cat-file -e "$revision^{commit}" 2>/dev/null; then
  git -C "$source_repo" fetch --no-tags --depth=1 origin "$revision"
fi
git -C "$source_repo" archive "$revision" domnavek/index.html domnavek/cinema | tar -xf - -C "$work"
release="$work/domnavek"

for item in controls.css montage.js vendor/fix-webm-duration.js vendor/LICENSE silent-terrace-poster.webp dom-na-vek.mp4 dom-na-vek-vertical.mp4 silent-terrace.mp4; do
  test -s "$release/cinema/$item"
done
for item in dom-na-vek.mp4 dom-na-vek-vertical.mp4 silent-terrace.mp4; do
  test "$(dd if="$release/cinema/$item" bs=1 skip=4 count=4 status=none)" = ftyp
done
grep -q 'cinema/montage.js' "$release/index.html"
grep -q 'cinema/silent-terrace.mp4' "$release/index.html"

if cmp -s "$web/index.html" "$release/index.html"; then
  diff -qr "$web/cinema" "$release/cinema"
  echo 'Эта версия уже установлена.'
else
  current=$(sha256sum "$web/index.html" | cut -d' ' -f1)
  if [[ "$current" != "$baseline" ]]; then
    echo 'Рабочая фотостудия изменилась после резервного копирования. Публикация остановлена.' >&2
    exit 3
  fi
  backup=$(mktemp -d "$backup_root/domnavek-cinema-XXXXXXXX")
  cp -p "$web/index.html" "$backup/index.html"
  if [[ -e "$web/cinema" ]]; then
    diff -qr "$web/cinema" "$release/cinema"
  else
    mv "$release/cinema" "$web/cinema"
  fi
  mv "$release/index.html" "$web/index.html"
  echo "Резервная копия — $backup/index.html"
fi

for item in '' 'cinema/dom-na-vek.mp4' 'cinema/dom-na-vek-vertical.mp4' 'cinema/silent-terrace.mp4'; do
  curl -fsSI --retry 2 --connect-timeout 8 --max-time 20 "${public%/}/$item" >/dev/null
done
echo "FORMA Cinema опубликована — ${public%/}/"
