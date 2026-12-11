#!/usr/bin/env bash
# Apply only mobile UI to the actual live house, preserving all MCHost model/render fixes.
set -Eeuo pipefail
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
STATE=/srv/forma-visual/editor-sync-state
mkdir -p "$STATE"
exec 9>"$STATE/lock"
flock -w 30 9
STAGE=$(mktemp -d)
BACKUP=/srv/forma-visual/backups/house-mobile-$(date +%Y%m%d-%H%M%S)-$$
trap 'rm -rf "$STAGE"' EXIT
F=forma-house9950-review-r38.html
test -s "$WEB/$F"
cp -a "$WEB/$F" "$STAGE/old"
export STAGE
python3 - <<'PY'
import os,pathlib,re,subprocess
p=pathlib.Path(os.environ['STAGE']);s=(p/'old').read_text()
if 'HOUSE_MOBILE_DOCK_R1' not in s:
 def once(a,b):
  global s
  assert s.count(a)==1,'Unexpected live source: '+a
  s=s.replace(a,b,1)
 once("<a href=\"plan-to-interior.html\" style=\"margin-left:auto\">Редактор планов ↗</a>","<a href=\"./forma-interior-lab.html?reference=plan9950-3100-stair&amp;view=2d\" style=\"margin-left:auto\">2D-план ↗</a>")
 once("<div id=\"houseMobileBar\"><button data-quick=\"r38MacroOpen\">","<div id=\"houseMobileBar\"><a class=\"housePlanLink\" href=\"./forma-interior-lab.html?reference=plan9950-3100-stair&amp;view=2d\">2D-план</a><button data-quick=\"r38MacroOpen\">")
 css="/* HOUSE_MOBILE_DOCK_R1: keep actions in the visible viewport independently of canvas sizing. */\n#houseMobileBar .housePlanLink{display:none}\n@media (max-width:760px),(max-width:1000px) and (pointer:coarse){\n html,body{height:100%;height:100dvh;overflow:hidden}\n body{position:fixed;inset:0;width:100%;display:flex;flex-direction:column}\n header{flex:0 0 auto;min-height:44px}\n main{flex:1 1 0;min-height:0;height:auto!important;position:relative;overflow:hidden}\n #view{position:absolute;inset:0;width:100%;height:100%;min-height:0;overflow:hidden}\n #view>canvas{position:absolute;inset:0;display:block;width:100%;height:100%;z-index:0}\n #houseMobileBar,#view.house-clean #houseMobileBar{position:fixed;bottom:max(8px,env(safe-area-inset-bottom));left:8px;right:8px;z-index:40;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:6px;border:1px solid #5b5750;border-radius:13px;background:#202328f5;pointer-events:auto}\n #houseMobileBar button,#houseMobileBar .housePlanLink,#view.house-clean #houseMobileBar [data-quick]{display:flex!important;align-items:center;justify-content:center;min-width:0;width:100%;min-height:44px;padding:5px 2px;font:600 12px system-ui;text-align:center;white-space:normal;color:#f2eee8;border:1px solid #ffffff35;border-radius:8px;background:#30343a;text-decoration:none}\n #houseMobileBar [data-quick=\"r38Render\"]{background:#d7c6ad;color:#222;border-color:#d7c6ad}\n #houseMobileBar #houseMenuToggle{grid-column:span 2}\n #view.house-menu-open #houseMobileShade{z-index:41}\n #view.house-menu-open nav{position:fixed;z-index:42;bottom:0;max-height:76dvh}\n #ceilingPanel,#stairWoodPanel,#stairLightPanel,#r38LightsPanel,#r38MacroPanel{bottom:128px;max-height:calc(100% - 146px)}\n #walkPad{bottom:128px}\n main.house-info-open>aside{z-index:45}\n #r38StillPanel{z-index:46;max-height:calc(100% - 140px)}\n}\n"
 anchor='</style><script type="importmap">'
 assert s.count(anchor)==1,'Importmap anchor changed'
 s=s.replace(anchor,css+anchor,1)
for i,(a,c) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
 if re.search(r'\bsrc\s*=',a,re.I) or "importmap" in a or not c.strip(): continue
 q=p/(str(i)+(".mjs" if "module" in a else ".js"));q.write_text(c);subprocess.run(["node","--check",str(q)],check=True)
(p/'new').write_text(s)
PY
cmp -s "$WEB/$F" "$STAGE/old" || { echo 'Concurrent edit, no publication'; exit 1; }
mkdir -p "$BACKUP"
cp -a "$STAGE/old" "$BACKUP/$F"
install -m 0644 "$STAGE/new" "$WEB/$F.mobile-new"
mv "$WEB/$F.mobile-new" "$WEB/$F"
if ! curl -fsS --compressed --max-time 30 "$PUBLIC/$F?v=mobile-dock-r1-$(date +%s)" -o "$STAGE/live" || ! cmp -s "$STAGE/live" "$WEB/$F"; then
 cp -a "$BACKUP/$F" "$WEB/$F.rollback"
 mv "$WEB/$F.rollback" "$WEB/$F"
 echo 'HTTP verification failed; rolled back'; exit 1
fi
echo 'FORMA HOUSE MOBILE DOCK OK'
echo "Backup: $BACKUP"
