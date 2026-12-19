#!/usr/bin/env bash
set -euo pipefail
MAIN=/var/www/html/forma-visual/editor/forma-house9950-bedroom-r3883.html
test -f "$MAIN"
python3 - "$MAIN" <<'PY'
import os,sys,pathlib,shutil,tempfile,datetime,json,re,subprocess
p=pathlib.Path(sys.argv[1])
s=p.read_text(encoding='utf-8')
pairs=json.loads("[[\"function buildKitchenAndFloor(parent){\",\"// R38.124: exact Leman R6 textile generator, restricted to Oleandro upholstery.\\nfunction matchOleandroToLeman(T,chair){\\n const seats=[];\\n chair.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.geometry?.attributes?.uv)return;\\n const m=o.material,n=o.name||'';\\n if(o.userData.formaDiningOakRevision===6||/Plywood|Bentwood|Leg|Stile|Apron|Footrest|Stretcher|Glide/i.test(n))return;\\n if(o.userData.formaBoucleRevision===6||/Ivory_Boucle/i.test(m?.name||'')||/^(Seat_Boucle|Backrest_Boucle)/i.test(n))seats.push({o,old:m,geo:o.geometry});\\n });\\n if(!seats.length){console.warn('R38.124: no Oleandro upholstery recognised');return;}\\n try{\\n  for(const a of seats){a.temp=a.old.clone();a.temp.name='Olive upholstery';a.temp.color.setHex(0x909a7d);a.o.material=a.temp;}\\n  window.FormaDiningOak.sofaBoucle(T,{updateMatrixWorld:()=>chair.updateMatrixWorld(true),traverse:fn=>seats.forEach(a=>fn(a.o))});\\n  let changed=0;\\n  for(const a of seats){const m=a.o.material;if(m.name?.includes('Bouclé R6 · Leman Soft Olive')){m.color.setHex(0x909a7d);m.sheenColor?.setHex(0xa6ad94);m.userData.formaColor='#909A7D';m.name='FORMA · Bouclé R6 · Oleandro / Leman';m.needsUpdate=true;changed++;}else{a.o.material=a.old;a.o.geometry=a.geo;}a.temp.dispose();}\\n  chair.userData.oleandroLemanBoucle={changed,expected:seats.length,repeatMetres:1.25/22,color:'#909A7D'};\\n  if(changed!==seats.length)console.warn('R38.124: incomplete upholstery conversion',changed,seats.length);\\n }catch(e){for(const a of seats){a.o.material=a.old;a.o.geometry=a.geo;a.temp?.dispose();}console.warn('R38.124 upholstery unchanged:',e);}\\n}\\nfunction buildKitchenAndFloor(parent){\"],[\"catch(e){console.warn('Oleandro counter finish',e)}\",\"catch(e){console.warn('Oleandro counter finish',e)}\\n matchOleandroToLeman(T,chair);\"],[\"catch(e){console.warn('Oleandro finish',e);}\",\"catch(e){console.warn('Oleandro finish',e);}\\n matchOleandroToLeman(T,chair);\"]]")
if all(s.count(b)==1 for a,b in pairs):
    print("R38.124 upholstery already installed")
    sys.exit(0)
if any(s.count(a)!=1 or b in s for a,b in pairs):
    sys.exit("CONFLICT: expected kitchen/dining source not found. No changes.")
for a,b in pairs: s=s.replace(a,b,1)
s=re.sub(r'(Дом 9,95 · R38\.)(119|120|121|122|123)\b',r'\g<1>124',s,count=1)
if shutil.which('node'):
    with tempfile.TemporaryDirectory() as d:
        for i,m in enumerate(re.findall(r'<script\b[^>]*\btype=["\']module["\'][^>]*>(.*?)</script>',s,re.S|re.I)):
            q=pathlib.Path(d)/('module'+str(i)+'.mjs')
            q.write_text(m,encoding='utf-8')
            subprocess.run(['node','--check',str(q)],check=True)
backup=pathlib.Path('/srv/forma-visual/backups')/('house9950-r38124-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
backup.mkdir(parents=True)
shutil.copy2(p,backup/p.name)
fd,tmp=tempfile.mkstemp(prefix='.r38124-',dir=p.parent)
try:
    with os.fdopen(fd,'w',encoding='utf-8') as f: f.write(s)
    os.chmod(tmp,p.stat().st_mode & 0o777)
    os.replace(tmp,p)
finally:
    if os.path.exists(tmp): os.unlink(tmp)
print('FORMA 9950 R38.124 OK')
print('Backup:',backup)
PY
