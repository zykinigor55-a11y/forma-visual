#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
SRC=/srv/forma-visual/source
PUB=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
F=forma-house9950-review-r38.html
B=forma-house9950-presentation-board-r5.js
G=forma-interior-lab.html
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
BACKUP=/srv/forma-visual/backups/diorama-r3852-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$F" "$BACKUP/"
if test -f "$WEB/$B";then cp -a "$WEB/$B" "$BACKUP/";fi
if test -f "$WEB/$G";then cp -a "$WEB/$G" "$BACKUP/";fi
cd "$SRC"
git show 20f3c94f2104b37e07cdd76bf20defcc88e47980:editor/forma-diorama-section-r1.js > "$STAGE/section.js"
export WEB STAGE F B G
python3 - <<'PY'
import os,pathlib,re,subprocess
w=pathlib.Path(os.environ['WEB']);p=pathlib.Path(os.environ['STAGE']);f=os.environ['F'];b=os.environ['B'];g=os.environ['G']
helper=(p/'section.js').read_text()
def replace(s,a,b):
 assert s.count(a)==1,'Unexpected live source: '+a[:120]
 return s.replace(a,b,1)
def check(s,name):
 for i,(a,body) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',a,re.I) or 'importmap' in a or not body.strip():continue
  q=p/(name+'-'+str(i)+('.mjs' if 'module' in a else '.js'));q.write_text(body);subprocess.run(['node','--check',str(q)],check=True)
s=(w/f).read_text()
assert 'FORMA_BOARD_R4' in s or 'FORMA_BOARD_R5' in s,'Install R38.51 first'
if 'FORMA_BOARD_R5' not in s:
 s=replace(s,' function houseDioReset(){',helper+'\n function houseDioReset(){')
 s=replace(s,'if(!houseDio)return;const d=houseDio;houseDio=null;','if(!houseDio)return;const d=houseDio;houseDio=null;d.section?.restore();')
 s=replace(s,'groups[0].add(base);scene.background=houseDioBg;','groups[0].add(base);d.section=formaSection(T,[groups[0],stairGroup,stairWall],H);scene.background=houseDioBg;')
 s=replace(s,'getElectric:()=>r38Electric,','getElectric:()=>r38Electric,getStairRoute:()=>[[4.00,4.4625],[1.65,4.4625]],')
 s=replace(s,'forma-house9950-presentation-board-r4.js?v=3851','forma-house9950-presentation-board-r5.js?v=3852')
 s=s.replace('FORMA_BOARD_R4','FORMA_BOARD_R5').replace('R38.51','R38.52')
check(s,'house');(p/f).write_text(s)
board=(w/'forma-house9950-presentation-board-r4.js').read_text()
board=replace(board,'fitCamera,getElectric}=api','fitCamera,getElectric,getStairRoute}=api')
anchor='   return out\n  }finally{for(const [o,m] of swaps)'
board=replace(board,anchor,"""   // Lower flight direction is projected from the real stair coordinates.
   const route=getStairRoute?.();
   if(route?.length===2){
    const a=project(...route[0]),b=project(...route[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0]),head=13;
    g.save();g.lineWidth=2;g.strokeStyle='rgba(250,247,240,.95)';g.shadowColor='rgba(38,28,21,.65)';g.shadowBlur=2;
    g.beginPath();g.moveTo(...a);g.lineTo(...b);g.moveTo(b[0]-head*Math.cos(angle-.45),b[1]-head*Math.sin(angle-.45));g.lineTo(...b);g.lineTo(b[0]-head*Math.cos(angle+.45),b[1]-head*Math.sin(angle+.45));g.stroke();g.restore();
   }
   return out
  }finally{for(const [o,m] of swaps)""")
subprocess.run(['node','--input-type=module','--check'],input=board.encode(),check=True)
(p/b).write_text(board)
if (w/g).is_file():
 try:
  t=(w/g).read_text()
  assert 'FORMA_DIO_FLOOR_R1' in t,'General floor diorama update absent'
  if 'FORMA_SECTION_R1' not in t:
   t=replace(t,' function dioramaReset(){',helper+'\n function dioramaReset(){')
   t=replace(t,'if(!diorama)return;const st=diorama;diorama=null;','if(!diorama)return;const st=diorama;diorama=null;st.section?.restore();')
   t=replace(t,'group.add(st.proxy);ceilings.visible=false;scene.background=dioBg;',"""group.add(st.proxy);ceilings.visible=false;
  const heights=S.walls.map(w=>Number(w.height)||2.8).filter(h=>h>0).sort((a,b)=>a-b);
  const next=floorAll().filter(f=>f.elevation>S.elevation+.05).sort((a,b)=>a.elevation-b.elevation)[0];
  const typical=heights[Math.floor(heights.length/2)]||2.8;
  const sectionHeight=Math.min(typical,next?next.elevation-S.elevation:typical);
  st.section=formaSection(T,[group],sectionHeight);
  scene.background=dioBg;""")
  check(t,'lab');(p/g).write_text(t);print('GENERAL SECTION: patch validated')
 except Exception as e: print('GENERAL EDITOR NOT CHANGED:',e)
PY
files=("$B" "$F")
if test -s "$STAGE/$G";then files+=("$G");fi
for f in "$F" "$G";do if test -f "$STAGE/$f";then cmp -s "$BACKUP/$f" "$WEB/$f" || { echo "Concurrent edit: $f";exit 1; };fi;done
for f in "$B" "$F" "$G";do if test -f "$STAGE/$f";then install -m 0644 "$STAGE/$f" "$WEB/$f.new";mv -f "$WEB/$f.new" "$WEB/$f";fi;done
for f in "${files[@]}";do
 if ! curl -fsS --compressed --max-time 30 "$PUB/$f?v=3852-$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$f";then
  for x in "${files[@]}";do if test -f "$BACKUP/$x";then install -m 0644 "$BACKUP/$x" "$WEB/$x";else rm -f "$WEB/$x";fi;done
  echo "HTTP mismatch: $f; rolled back";exit 2
 fi
done
echo 'R38.52 MCHOST OK — reversible 3105 mm section; browser check required'
if test -s "$STAGE/$G";then echo 'GENERAL SECTION OK';else echo 'GENERAL SECTION NOT UPDATED';fi
echo "Backup: $BACKUP"
