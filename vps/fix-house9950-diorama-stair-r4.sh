#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
SRC=/srv/forma-visual/source
PUB=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
F=forma-house9950-review-r38.html
B=forma-house9950-presentation-board-r4.js
G=forma-interior-lab.html
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
BACKUP=/srv/forma-visual/backups/diorama-r3851-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$F" "$BACKUP/"
if test -f "$WEB/$B";then cp -a "$WEB/$B" "$BACKUP/";fi
if test -f "$WEB/$G";then cp -a "$WEB/$G" "$BACKUP/";fi
cd "$SRC"
git show 939a95b9f55e1b1f05739ca9a884afa3c55831ca:editor/"$B" > "$STAGE/$B"
export WEB STAGE F B G
python3 - <<'PY'
import os,pathlib,re,subprocess
from html.parser import HTMLParser
w=pathlib.Path(os.environ['WEB']);p=pathlib.Path(os.environ['STAGE']);f=os.environ['F'];b=os.environ['B'];g=os.environ['G']
def check(s,name):
 for i,(a,body) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',a,re.I) or 'importmap' in a or not body.strip():continue
  q=p/(name+'-'+str(i)+('.mjs' if 'module' in a else '.js'));q.write_text(body);subprocess.run(['node','--check',str(q)],check=True)
def replace(s,a,b):
 assert s.count(a)==1,'Unexpected live source: '+a[:120]
 return s.replace(a,b,1)
s=(w/f).read_text()
assert 'FORMA_BOARD_R3' in s or 'FORMA_BOARD_R4' in s,'Install R38.50 first'
if 'FORMA_BOARD_R4' not in s:
 def once(a,b):
  global s
  s=replace(s,a,b)
 once("const houseDioRects=[[.475,9.475,.475,3.822],[4.118,9.475,3.822,5.492],[4.118,5.962,5.492,7.555]];","const houseDioWalkRects=[[.475,9.475,.475,3.822],[4.118,9.475,3.822,5.492],[4.118,5.962,5.492,7.555]];\n const houseDioRects=[...houseDioWalkRects,[.475,4.118,3.822,6.12]];")
 once("every(([dx,dz])=>houseDioInside(x+dx,z+dz))","every(([dx,dz])=>houseDioWalkRects.some(r=>x+dx>=r[0]&&x+dx<=r[1]&&z+dz>=r[2]&&z+dz<=r[3]))")
 once("wall(stairWall,E,3.83,-Math.PI/2,6.12-3.83,E,rect(6.12-3.83,edge),[{...sw,x:sw.x-3.83}]);","const dioStairWall=wall(stairWall,E,3.83,-Math.PI/2,6.12-3.83,E,rect(6.12-3.83,edge),[{...sw,x:sw.x-3.83}]);dioStairWall.userData.dioWall={x:E,z:3.83,ang:-Math.PI/2,len:6.12-3.83,d:E,openings:[{...sw,x:sw.x-3.83}]};")
 once("for(const o of root.children)if(o!==groups[0]&&o!==r38Electric)houseDioVisible(d,o,false);","for(const o of root.children)if(o!==groups[0]&&o!==r38Electric&&o!==stairGroup&&o!==stairWall)houseDioVisible(d,o,false);\n  houseDioVisible(d,stairGroup,true);houseDioVisible(d,stairWall,true);for(const o of stairWall.children)if(o.userData.dioWall)houseDioWall(d,o);")
 # Classify walls by actual occupied space on both sides. Retain all interior partitions.
 a="d.walls.push({o,center,nx,nz"
 pos=s.find(a);assert pos>=0
 end=s.index(';houseDioVisible(d,o,true);',pos)
 old=s[pos:end]
 s=s[:pos]+"""const off=w.d/2+.065,insideA=houseDioInside(center.x+nx*off,center.z+nz*off),insideB=houseDioInside(center.x-nx*off,center.z-nz*off);
  if(insideA&&!insideB){nx=-nx;nz=-nz}
  """+old[:-2]+",interior:insideA&&insideB})"+s[end:]
 # Keep only cut-facing walls hidden, and hide their attached electrical devices.
 m=re.search(r' function houseDioFaces\(d\)\{[^\n]*\}',s);assert m
 s=s[:m.start()]+""" function houseDioFaces(d){
  for(const w of d.walls){const show=w.interior||w.fixedHall||(camera.position.x-w.center.x)*w.nx+(camera.position.z-w.center.z)*w.nz<-.08;if(w.o.visible!==show){w.o.visible=show;sun.shadow.needsUpdate=true}}
  const electrical=r38Electric?.userData.floors?.[0];
  if(electrical)for(const e of electrical.children){
   const p=e.getWorldPosition(new T.Vector3());let near=null,best=.22;
   for(const w of d.walls){const q=w.o.userData.dioWall;if(!q)continue;const local=w.o.worldToLocal(p.clone()),dx=Math.max(0,-local.x,local.x-q.len),dz=Math.max(0,-local.z,local.z-q.d),dist=Math.hypot(dx,dz);if(dist<best){best=dist;near=w}}
   houseDioVisible(d,e,!!near&&near.o.visible&&houseDioInside(p.x,p.z,.18));
  }
 }"""+s[m.end():]
 # Include staircase when fitting actual visible geometry.
 once("groups[0].traverseVisible(o=>{\n   if(!o.isMesh||!o.geometry||!o.material)return;","root.traverseVisible(o=>{\n   if(!o.isMesh||!o.geometry||!o.material)return;")
 once("getRects:()=>houseDioRects,fitCamera:houseDioRenderCamera,","getRects:()=>houseDioRects,fitCamera:houseDioRenderCamera,getElectric:()=>r38Electric,")
 once("forma-house9950-presentation-board-r3.js?v=3850","forma-house9950-presentation-board-r4.js?v=3851")
 s=s.replace('FORMA_BOARD_R3','FORMA_BOARD_R4').replace('R38.50','R38.51')
check(s,'house');(p/f).write_text(s)
subprocess.run(['node','--input-type=module','--check'],input=(p/b).read_bytes(),check=True)
# General editor: all visible objects on active floor retained; selected room is flight destination.
if (w/g).is_file():
 try:
  t=(w/g).read_text()
  if 'FORMA_DIO_FLOOR_R1' not in t:
   assert 'function dioOpen(room)' in t and 'function dioFaces(st)' in t,'Diorama module absent in live editor'
   t=replace(t,"const ids=new Set(room.key.split('|')),bb=new T.Box3(),v=new T.Vector3(),extent=2*Math.max(...room.poly.map(p=>dist(p,room.center)))+.35;","const ids=new Set(S.walls.map(w=>w.id)),bb=new T.Box3(),v=new T.Vector3(); // FORMA_DIO_FLOOR_R1")
   old="""if(wall){n.visible=ids.has(wall);continue}if(key){n.visible=key===room.key;continue}if(arch?.a){n.visible=dioNear(room,arch.a,.15);continue}
   bb.setFromObject(n);if(bb.isEmpty()){n.visible=false;continue}bb.getCenter(v);n.visible=dioNear(room,{x:v.x,z:v.z})&&Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)<=extent;"""
   t=replace(t,old,"""if(wall){n.visible=ids.has(wall);continue}
   if(/curtain|тюль|штор/i.test(n.name||'')){n.visible=false;continue}
   // All remaining originally visible floor geometry stays, including stairs and furniture.""")
   old="""if(inside({x:x+nx*offset,z:z+nz*offset},st.room.poly)||!inside({x:x-nx*offset,z:z-nz*offset},st.room.poly)&&((st.room.center.x-x)*nx+(st.room.center.z-z)*nz)>0){nx=-nx;nz=-nz}
   const show=(cam.position.x-x)*nx+(cam.position.z-z)*nz<-.08;w.node.visible=show;for(const n of w.openings)n.visible=show&&st.saved.get(n);"""
   t=replace(t,old,"""const a=rooms.some(r=>inside({x:x+nx*offset,z:z+nz*offset},r.poly)),b=rooms.some(r=>inside({x:x-nx*offset,z:z-nz*offset},r.poly));
   if(a&&!b||!a&&!b&&((st.room.center.x-x)*nx+(st.room.center.z-z)*nz)>0){nx=-nx;nz=-nz}
   const show=a&&b||(cam.position.x-x)*nx+(cam.position.z-z)*nz<-.08;w.node.visible=show;for(const n of w.openings)n.visible=show&&st.saved.get(n);""")
   t=replace(t,"const xs=room.poly.map(p=>p.x),zs=room.poly.map(p=>p.z),h=Math.max(2.4,...st.walls.map(w=>w.height||2.8)),radius=","const pts=rooms.flatMap(r=>r.poly),xs=pts.map(p=>p.x),zs=pts.map(p=>p.z),h=Math.max(2.4,...st.walls.map(w=>w.height||2.8)),radius=")
   t=replace(t,"ctl.target.set(room.center.x,h*.38,room.center.z);","ctl.target.set((Math.min(...xs)+Math.max(...xs))/2,h*.38,(Math.min(...zs)+Math.max(...zs))/2);")
   t=replace(t,"if(diorama){renderer.render(scene,cam);}else if(sketchMode&&workingSketch)","if(diorama&&workingSketch){workingSketch.render(cam,{night:labNight,power:sketchPower});}else if(sketchMode&&workingSketch)")
  check(t,'lab');(p/g).write_text(t);print('GENERAL EDITOR: patch validated')
 except Exception as e:
  print('GENERAL EDITOR NOT CHANGED:',e)
PY
files=("$B" "$F")
if test -s "$STAGE/$G";then files+=("$G");fi
for f in "$F" "$G";do if test -f "$STAGE/$f";then cmp -s "$BACKUP/$f" "$WEB/$f" || { echo "Concurrent edit: $f";exit 1; };fi;done
for f in "$B" "$F" "$G";do if test -f "$STAGE/$f";then install -m 0644 "$STAGE/$f" "$WEB/$f.new";mv -f "$WEB/$f.new" "$WEB/$f";fi;done
for f in "${files[@]}";do
 if ! curl -fsS --compressed --max-time 30 "$PUB/$f?v=3851-$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$f";then
  for x in "${files[@]}";do if test -f "$BACKUP/$x";then install -m 0644 "$BACKUP/$x" "$WEB/$x";else rm -f "$WEB/$x";fi;done
  echo "HTTP mismatch: $f; rolled back";exit 2
 fi
done
echo 'R38.51 MCHOST OK — staircase retained, plan depth outlines; browser check required'
if test -s "$STAGE/$G";then echo 'GENERAL DIORAMA OK';else echo 'GENERAL DIORAMA NOT UPDATED';fi
echo "Backup: $BACKUP"
