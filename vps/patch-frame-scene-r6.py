#!/usr/bin/env python3
from pathlib import Path
import sys, re, os, json, shutil, datetime, subprocess, urllib.request
root=Path('/var/www/html/forma-visual/editor')
folder=root/'angles-r42-local2'
module=folder/'forma-frame-sketch-r5.js'
frame=folder/'forma-photo-magnetic-frame-r1.js'
studio=folder/'forma-photo-studio-r4.js'
page=folder/'forma-photo-studio-r4.html'
launcher=root/'forma-angles-launcher.js'
shell=root/'forma-studio-shell.js'
preview=root/'forma-preview.html'
release=root/'forma-release.json'
old={p:p.read_text() for p in [module,frame,studio,page,launcher,shell,preview,release]}
new=dict(old)
assert 'FRAME_SKETCH_R5' in old[frame], 'R5 required'
new[module]=Path(sys.argv[1]).read_text()
assert 'parseSketchScene' in new[module]
if 'parseSketchScene' in old[module]:
    print('FRAME SCENE R6 already installed');sys.exit(0)
for p,pat,v in [(frame,r'(forma-frame-sketch-r5\.js\?v=)[^\'"]+','scene-r6'),(studio,r'(forma-frame-sketch-r5\.js\?v=)[^\'"]+','scene-r6'),(studio,r'(forma-photo-magnetic-frame-r1\.js\?v=)[^\'"]+','scene-r6'),(page,r'(forma-photo-studio-r4\.js\?v=)[^"]+','scene-r6'),(launcher,r"(angles-r42-local2/forma-photo-studio-r4\.html\?v=)[^']+",'scene-r6'),(shell,r"(forma-angles-launcher\.js\?v=)[^'\";]+",'scene-r6'),(preview,r'(forma-studio-shell\.js\?v=)[^"]+','angles-scene-r6')]:
    new[p],n=re.subn(pat,lambda m:m.group(1)+v,new[p]);assert n==1,(str(p),n)
# Preserve the existing queue guard and billing logic. Enforce object count in the prompt.
a="Respect configuration '+JSON.stringify(sketch.config)+'. "
b="Respect configuration '+JSON.stringify(sketch.config)+'. Reconstruct every listed subject and its individual position, count, pose, hat, and orientation; do not merge distinct objects or omit listed subjects. Preserve the full written request, including details not represented in the schematic. "
assert new[studio].count(a)==1,'Unexpected prompt'
new[studio]=new[studio].replace(a,b,1)
v=re.search(r'<meta name="forma-release" content="R(\d+(?:\.\d+)+)">',new[preview]);assert v
d=json.loads(old[release]);assert d['version']=='R'+v.group(1)
parts=v.group(1).split('.');parts[-1]=str(int(parts[-1])+1);version='.'.join(parts)
new[preview]=new[preview][:v.start(1)]+version+new[preview][v.end(1):];d['version']='R'+version;new[release]=json.dumps(d,ensure_ascii=False,indent=2)+'\n'
for p,t in new.items():
    if p.suffix=='.js':subprocess.run(['node','--input-type=module','--check'],input=t,text=True,check=True)
test=new[module]+"""
const v=parseSketchScene('4 женщины в шапка плавают ушанках а рядом с ними медведь');
if(v.objects.length!==5||v.objects.filter(o=>o.kind==='person'&&o.pose==='swim'&&o.hat).length!==4||v.objects.filter(o=>o.kind==='bear').length!==1)throw Error('Composition test failed');
console.log('PASS: 4 swimmers in hats + bear');
"""
subprocess.run(['node','--input-type=module'],input=test,text=True,check=True)
backup=Path('/srv/forma-visual/backups')/('frame-scene-r6-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
for p in old:
    dest=backup/p.relative_to(root);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
def write(p,t):
    tmp=p.with_name(p.name+'.r6-new');tmp.write_text(t);os.chmod(tmp,0o644);os.replace(tmp,p)
assert all(p.read_text()==t for p,t in old.items()),'Concurrent update'
try:
    for p,t in new.items():write(p,t)
    for p,t in new.items():
        url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.relative_to(root).as_posix()+'?verify='+backup.name
        with urllib.request.urlopen(url,timeout=25) as r:assert r.read()==t.encode(),'HTTP mismatch: '+p.name
except Exception:
    for p,t in old.items():
        if p.read_text()==new[p]:write(p,t)
    raise
print('FORMA FRAME SCENE R6 OK')
print('Backup:',backup)
print('No paid requests made')
