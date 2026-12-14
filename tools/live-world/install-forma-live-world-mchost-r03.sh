#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
VERSION=4.4.1
DEST=/var/www/html/forma-visual/live-world-r01
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/live-world-r01/
for bin in curl unzip python3; do command -v "$bin" >/dev/null || { echo "Missing $bin" >&2; exit 1; }; done
[[ $(uname -m) == x86_64 ]] || { echo 'Requires Linux x86_64'; exit 1; }
[[ ! -e "$DEST" ]] || { echo "Destination already exists: $DEST; not overwriting."; exit 1; }
[[ -d /var/www/html/forma-visual && -w /var/www/html/forma-visual ]] || { echo 'Web directory missing or not writable'; exit 1; }
WORK=$(mktemp -d /tmp/forma-live-build.XXXXXX)
STAGE=''
trap 'rm -rf -- "$WORK"; if [[ -n "$STAGE" ]]; then rm -rf -- "$STAGE"; fi' EXIT
export XDG_DATA_HOME="$WORK/data" XDG_CONFIG_HOME="$WORK/config" XDG_CACHE_HOME="$WORK/cache"
export GODOT_SILENCE_ROOT_WARNING=1
mkdir -p "$XDG_DATA_HOME" "$XDG_CONFIG_HOME" "$XDG_CACHE_HOME" "$WORK/out"
base64 -d > "$WORK/source.zip" <<'FORMA_ARCHIVE'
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
dXgLAAEEAAAAAATpAwAAUEsBAh4DFAAAAAgA6L2NXYH5LEAvAQAAzwEAAB4AGAAAAAAAAQAAAKSB
hwEAAGZvcm1hX2xpdmVfd29ybGQvcHJvamVjdC5nb2RvdFVUBQADgy4fa3V4CwABBAAAAAAE6QMA
AFBLAQIeAxQAAAAIAOi9jV2jOzqXhwAAAKAAAAAaABgAAAAAAAEAAACkgQ4DAABmb3JtYV9saXZl
X3dvcmxkL21haW4udHNjblVUBQADgy4fa3V4CwABBAAAAAAE6QMAAFBLAQIeAxQAAAAIAPe9jV3B
E7ZhVhYAANQ+AAAZABgAAAAAAAEAAACkgekDAABmb3JtYV9saXZlX3dvcmxkL3dvcmxkLmdkVVQF
AAOhLh9rdXgLAAEEAAAAAATpAwAAUEsBAh4DFAAAAAgA6L2NXSYZA1RfAQAAJQIAAB4AGAAAAAAA
AQAAAKSBkhoAAGZvcm1hX2xpdmVfd29ybGQvcm9hZC5nZHNoYWRlclVUBQADgy4fa3V4CwABBAAA
AAAE6QMAAFBLAQIeAxQAAAAIAOi9jV0G1eM1BAYAALMMAAAaABgAAAAAAAEAAACkgUkcAABmb3Jt
YV9saXZlX3dvcmxkL1JFQURNRS5tZFVUBQADgy4fa3V4CwABBAAAAAAE6QMAAFBLAQIeAwoAAAAA
ALC9jV0AAAAAAAAAAAAAAAAYABgAAAAAAAAAEADtRaEiAABmb3JtYV9saXZlX3dvcmxkL2Fzc2V0
cy9VVAUAAxsuH2t1eAsAAQQAAAAABOkDAABQSwUGAAAAAAgACAABAwAA8yIAAAAA
FORMA_ARCHIVE
unzip -q "$WORK/source.zip" -d "$WORK"
PROJECT="$WORK/forma_live_world"
python3 - "$PROJECT" <<'PYTHON'
from pathlib import Path
import sys
p=Path(sys.argv[1])
f=p/'project.godot'
s=f.read_text().replace('"Forward Plus"','"GL Compatibility"').replace('"forward_plus"','"gl_compatibility"').replace('renderer/rendering_method.mobile="mobile"','renderer/rendering_method.mobile="gl_compatibility"\nrenderer/rendering_method.web="gl_compatibility"')
s=s.replace('anti_aliasing/quality/msaa_3d=1','anti_aliasing/quality/msaa_3d=0\nlights_and_shadows/directional_shadow/size=1024\nlights_and_shadows/positional_shadow/atlas_size=1024')
# Godot 4.4.1 Web export validates ETC2/ASTC import for mobile.
assert '[rendering]' in s
s=s.replace('[rendering]', '[rendering]\ntextures/vram_compression/import_etc2_astc=true\ntextures/vram_compression/import_s3tc_bptc=true', 1)
f.write_text(s)
f=p/'world.gd'; s=f.read_text()
for prop in ['ssr_enabled','ssao_enabled','volumetric_fog_enabled']:
    s=s.replace('env.'+prop+' = true','env.'+prop+' = false')
s=s.replace('snow.amount=1300','snow.amount=400').replace('range(280)','range(180)')
s=s.replace('light.shadow_enabled=true\n\nfunc make_house','light.shadow_enabled=false\n\nfunc make_house')
f.write_text(s)
PYTHON
cat > "$PROJECT/export_presets.cfg" <<'GODOT_PRESET'
[preset.0]
name="Web"
platform="Web"
runnable=true
advanced_options=false
dedicated_server=false
custom_features=""
export_filter="all_resources"
include_filter=""
exclude_filter=""
export_path=""
script_export_mode=2

[preset.0.options]
custom_template/debug=""
custom_template/release=""
variant/extensions_support=false
variant/thread_support=false
vram_texture_compression/for_desktop=true
vram_texture_compression/for_mobile=true
html/export_icon=false
html/custom_html_shell=""
html/head_include=""
html/canvas_resize_policy=2
html/focus_canvas_on_start=true
html/experimental_virtual_keyboard=false
progressive_web_app/enabled=false
GODOT_PRESET
BASE="https://github.com/godotengine/godot-builds/releases/download/${VERSION}-stable"
fetch() { curl --fail --location --retry 2 --connect-timeout 20 --output "$2" "$1"; }
echo 'Downloading official Godot 4.4.1 editor and export templates...'
fetch "$BASE/Godot_v${VERSION}-stable_linux.x86_64.zip" "$WORK/editor.zip"
unzip -q "$WORK/editor.zip" -d "$WORK"
GODOT="$WORK/Godot_v${VERSION}-stable_linux.x86_64"
chmod +x "$GODOT"
"$GODOT" --version
fetch "$BASE/Godot_v${VERSION}-stable_export_templates.tpz" "$WORK/templates.tpz"
T="$XDG_DATA_HOME/godot/export_templates/${VERSION}.stable"
mkdir -p "$T"
unzip -j -q "$WORK/templates.tpz" 'templates/web_nothreads_release.zip' 'templates/web_nothreads_debug.zip' 'templates/version.txt' -d "$T"
test -s "$T/web_nothreads_release.zip"
test -s "$T/web_nothreads_debug.zip"
echo 'Importing and checking project (desktop + mobile texture formats)...'
"$GODOT" --headless --path "$PROJECT" --editor --import 2>&1 | tee "$WORK/import.log"
if grep -Eiq 'Parse Error|SCRIPT ERROR|Failed to load script' "$WORK/import.log"; then echo 'Script import failed; existing websites are unchanged.'; exit 1; fi
"$GODOT" --headless --path "$PROJECT" --export-release Web "$WORK/out/index.html" 2>&1 | tee "$WORK/export.log"
if grep -Eiq 'Parse Error|SCRIPT ERROR|Failed to export|Failed to load script|ERROR:.*export' "$WORK/export.log"; then echo 'Export failed'; exit 1; fi
for f in index.html index.js index.wasm index.pck; do test -s "$WORK/out/$f"; done
STAGE=$(mktemp -d /var/www/html/forma-visual/.live-world-r01.XXXXXX)
cp -a "$WORK/out/." "$STAGE/"
chmod 755 "$STAGE"
find "$STAGE" -type f -exec chmod 644 {} +
mv -T --no-clobber "$STAGE" "$DEST"
[[ ! -e "$STAGE" ]] || { echo 'Destination appeared during build; not overwriting'; exit 1; }
STAGE=''
echo "Published files: $DEST"
CHECK="$WORK/http-check"
for PUBLIC in https://abstract-soothing-wheat.mchost.tools/live-world-r01/ https://abstract-soothing-wheat.mchost.tools/forma-visual/live-world-r01/; do
  ok=1
  for f in index.html index.js index.wasm index.pck; do
    if curl -fsS --max-time 120 --retry 1 "${PUBLIC}${f}" -o "$CHECK" && cmp -s "$CHECK" "$DEST/$f"; then
      echo "200 verified $PUBLIC$f"
    else
      ok=0
      break
    fi
  done
  if [[ "$ok" == 1 ]]; then
    echo "PUBLIC URL: $PUBLIC"
    echo 'HTTP files verified; open in Chrome landscape to test WebGL gameplay.'
    exit 0
  fi
done
echo "Build succeeded, but neither public URL matched published files. Check web server document root." >&2
exit 1
