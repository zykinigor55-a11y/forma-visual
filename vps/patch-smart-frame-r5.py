#!/usr/bin/env python3
from pathlib import Path
import re, os, sys, shutil, tempfile, subprocess, datetime, urllib.request, json
root=Path('/var/www/html/forma-visual/editor')
folder=root/'angles-r42-local2'
frame=folder/'forma-photo-magnetic-frame-r1.js'
studio=folder/'forma-photo-studio-r4.js'
page=folder/'forma-photo-studio-r4.html'
launcher=root/'forma-angles-launcher.js'
shell=root/'forma-studio-shell.js'
preview=root/'forma-preview.html'
release=root/'forma-release.json'
module=folder/'forma-frame-sketch-r5.js'
source=Path(sys.argv[1]).read_text()
files=[frame,studio,page,launcher,shell,preview,release]
old={p:p.read_text() for p in files}
new=dict(old)
def once(s,a,b):
    if s.count(a)!=1: raise RuntimeError('Unexpected source: '+a[:120])
    return s.replace(a,b,1)
if 'FRAME_SKETCH_R5' in old[frame]:
    print('FRAME SKETCH R5 already installed');sys.exit(0)
s=old[frame]
assert 'FRAME_PROGRESS_R3' in s, 'Install existing progress patch first'
s="import {attachSketch} from './forma-frame-sketch-r5.js?v=5';\n"+s
s=once(s," const paint=(snapped=false)=>{"," let sketchR5=null;\n const paint=(snapped=false)=>{")
s=once(s,"mark.classList.toggle('snapped',snapped)};","mark.classList.toggle('snapped',snapped);sketchR5?.refresh()};")
s=once(s,"choose(mode);paint();","choose(mode);paint();\n // FRAME_SKETCH_R5\n sketchR5=attachSketch({dialog:d,wrap,img,notes,getRect:()=>r,getMode:()=>mode,locked:()=>locked,report:t=>msg.textContent=t});")
s=once(s,"notes.hidden=m==='crop';","notes.hidden=m==='crop';sketchR5?.refresh();")
s=once(s,"onApply({rect:{...r},mode,instruction,model,resolution,report:stageReport})","onApply({rect:{...r},mode,instruction,model,resolution,report:stageReport,sketch:sketchR5?.snapshot()})")
new[frame]=s
s=old[studio]
assert 'FRAME_QUEUE_R3' in s
s="import {fullFramePatch} from './forma-frame-sketch-r5.js?v=5';\n"+s
s=once(s,"onApply:async({rect,mode,instruction,model,resolution,report})","onApply:async({rect,mode,instruction,model,resolution,report,sketch})")
s=once(s,"const cut=whole?await frameCrop(baseURL,rect):await framePatch(baseURL,rect);","const cut=whole?await frameCrop(baseURL,rect):await fullFramePatch(baseURL,rect,sketch);")
s=once(s,"const promptText=directives[mode]","let promptText=directives[mode]")
anchor="const key='studio-r4-'+crypto.randomUUID();"
# The anchor can be shared by other request handlers; restrict replacement to the frame handler.
i=s.index("let promptText=directives[mode]")
j=s.index(anchor,i)
s=s[:j]+"""if(!whole){promptText+='\\nFINAL FULL-FRAME EDIT: The supplied image is the entire photograph, not a crop. Preserve its exact framing, aspect, camera and all unrelated content. Edit exclusively inside the normalized rectangle [left,top,right,bottom] '+JSON.stringify(cut.bounds)+'. '+(sketch?'A neutral schematic overlay in this rectangle is the precise composition guide: replace it with the requested photographic subject, matching its silhouette, pixel size, position, depth cues and orientation. Do NOT enlarge it to fill the rectangle. No visible sketch lines or guide geometry in the result. Respect configuration '+JSON.stringify(sketch.config)+'. ':'Preserve real-world scale relative to surrounding objects. Do not fill the whole rectangle with the new subject. ')+'Keep realistic contact, shadows and reflections within the edit area. Do not crop, zoom or reframe. Return the entire input canvas including any padding.';}
      """+s[j:]
s,n=re.subn(r"(forma-photo-magnetic-frame-r1\.js)(?:\?v=[^'\" ]+)?",r"\1?v=sketch-r5",s);assert n==1
new[studio]=s
for p,pat,v in [(page,r'(forma-photo-studio-r4\.js\?v=)[^"]+','sketch-r5'),(launcher,r"(angles-r42-local2/forma-photo-studio-r4\.html\?v=)[^']+",'sketch-r5'),(shell,r"(forma-angles-launcher\.js\?v=)[^'\";]+",'sketch-r5'),(preview,r'(forma-studio-shell\.js\?v=)[^"]+','angles-sketch-r5')]:
    new[p],n=re.subn(pat,lambda m:m.group(1)+v,new[p]);assert n==1,(p,n)
v=re.search(r'<meta name="forma-release" content="R(\d+(?:\.\d+)+)">',new[preview]);assert v
d=json.loads(old[release]);assert d['version']=='R'+v.group(1)
parts=v.group(1).split('.');parts[-1]=str(int(parts[-1])+1);version='.'.join(parts)
new[preview]=new[preview][:v.start(1)]+version+new[preview][v.end(1):];d['version']='R'+version;new[release]=json.dumps(d,ensure_ascii=False,indent=2)+'\n'
new[module]=source
for p,t in new.items():
    if p.suffix=='.js':
        subprocess.run(['node','--input-type=module','--check'],input=t,text=True,check=True)
backup=Path('/srv/forma-visual/backups')/('frame-sketch-r5-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
for p in new:
    if p.exists():
        dest=backup/p.relative_to(root);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
def write(p,t):
    tmp=p.with_name(p.name+'.r5-new');tmp.write_text(t);os.chmod(tmp,0o644);os.replace(tmp,p)
assert all(p.read_text()==t for p,t in old.items()),'Concurrent update'
try:
    write(module,source)
    for p in files:write(p,new[p])
    public='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'
    for p,t in new.items():
        url=public+p.relative_to(root).as_posix()+'?verify=sketch-r5-'+backup.name
        with urllib.request.urlopen(url,timeout=25) as r:
            assert r.read()==t.encode(), 'HTTP mismatch: '+p.name
except Exception:
    for p,t in old.items():write(p,t)
    if (backup/module.relative_to(root)).exists():shutil.copy2(backup/module.relative_to(root),module)
    else:module.unlink(missing_ok=True)
    raise
print('FORMA SMART FRAME R5 OK')
print('Backup:',backup)
print('No paid requests made')
