#!/usr/bin/env bash
set -Eeuo pipefail
exec 9>/run/lock/forma-exterior-hybrid.lock
flock -n 9 || exit 1
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time,json
root=pathlib.Path(sys.argv[1]);p=root/'editor/forma-landscape-projects-r5.html'
s=p.read_text(encoding='utf-8')
marker='FORMA DELAWARE VEGETATION REDRAW R11'
if marker in s:print('Already installed');sys.exit(0)
if 'FORMA DELAWARE FLAT SKETCH R10' not in s or 'FORMA DELAWARE PROMPT AUDIT R9' not in s:raise SystemExit('R10 and R9 required; no changes')
old=json.loads("\"Treat the source as a geometry, composition and material-color guide, not as a final rendering. Fully redraw the lawn, trees, shrubs, flower beds and distant woodland as living nature, keeping their root positions, approximate sizes and overall arrangement. Rebuild fine branches, leaves, grass blades, bark, reflections and photographic depth from scratch. Do not copy synthetic 3D foliage, tiled grass, contour strokes or source shading. Natural restrained colors.\"")
new=json.loads("\"Completely replace the visual appearance of ALL vegetation with real photographed nature. Rebuild the entire lawn, every tree, shrub, ornamental grass, flower bed and distant woodland from scratch. The existing vegetation meshes are only placement guides: retain their planting locations, approximate size and overall composition, but NOT their artificial silhouettes, crown shapes, branch patterns, foliage geometry or textures. Create naturally irregular mature tree crowns, authentic branching, fine leaves and needles, realistic bark, dense individual grass blades, subtle lawn color variation and layered distant woodland. Do not merely retouch, sharpen or enhance the original CGI vegetation. Use the source only as a geometry, composition and material-color guide; remove drawn contours and reconstruct natural photographic light, shadows and reflections. Keep restrained natural colors.\"")
a=s.index('  delawareLockedPromptR6="Create a professional architectural photograph')
b=s.index('\n',a)
line=s[a:b]
if line.count(old)!=1 or s.count(old)!=1:raise SystemExit('R10 prompt conflict; no changes')
s=s[:a]+'  // '+marker+'\n'+line.replace(old,new,1)+s[b:]
if s.count('p.exteriorPromptLock=')!=1 or 'lockedBodyR9' not in s:raise SystemExit('Audit guard missing; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; ONLY VEGETATION PROMPT CHANGED; R9 GUARD PRESERVED',flush=True)
backup=root.parent.parent/'backups'/('delaware-vegetation-redraw-r11-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
try:
 t=p.with_name(p.name+'.r11-new');t.write_text(s,encoding='utf-8');st=p.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,p)
 with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns()),timeout=30) as z:live=z.read().decode()
 if marker not in live or new not in live:raise RuntimeError('Live check failed')
except BaseException:
 shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
print('FORMA DELAWARE VEGETATION REDRAW R11 INSTALLED; backup:',backup)
PY
