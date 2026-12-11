#!/usr/bin/env python3
from pathlib import Path
import re, shutil, datetime, os, subprocess
ed=Path('/var/www/html/forma-visual/editor')
html=ed/'forma-landscape-3d.html'
h=html.read_text()
m=re.search(r"import\(['\"](\./forma-alpha-boot282\.(?:mjs|js))(?:\?[^'\"]*)?['\"]\)",h)
p=ed/m.group(1) if m else html
s=p.read_text()
anchor="   if(dryPhoto){$('#aiProgress').hidden=true;"
patch="   // RIVER_PARAMETER_PRIORITY_R283 — apply after every photo/RAW/sketch profile.\n   if(sceneInfo.rivers?.length){\n    const rivers283=sceneInfo.rivers.map(o=>{\n     const r=normalizeRiver(o),p=prepareRiver(o);\n     const round=v=>Math.round(v*100)/100;\n     const rows=riverRows(p,Math.max(.5,p.length/12));\n     const stride=Math.max(1,Math.ceil(rows.length/16));\n     const stations=rows.filter((_,i)=>i%stride===0||i===rows.length-1).map(v=>({t:round(v.t),widthM:round(v.half*2),bankA:[round(v.x-v.ty*v.half),round(v.y+v.tx*v.half)],bankB:[round(v.x+v.ty*v.half),round(v.y-v.tx*v.half)]}));\n     const effective=sceneInfo.atmosphere?.season==='winter'?winterEffectiveWaterR308(r,'river','winter'):r;\n     return {id:o.id,baseWaterWidthM:r.width,depthM:r.depth,waterLevelM:r.level,actualWidthRangeM:rows.length?[round(Math.min(...rows.map(v=>2*v.half))),round(Math.max(...rows.map(v=>2*v.half)))]:[r.width,r.width],centerlineM:o.points||[],crossSectionsM:stations,controls:effective};\n    });\n    const riverLock283='FINAL AUTHOR RIVER PARAMETERS — HIGHEST PRIORITY FOR RIVER AND ITS BANKS ONLY. Reconstruct the river from the numerical settings below, NOT from the apparent river width, water color, bank shape or shoreline appearance in any reference image. Base water width is the full horizontal water surface from bank to bank, not half-width, not including beaches. Use actual widths at each station (including width variation and local keys); never narrow a 20 m river into a stream. Use the house dimensions as a metric scale reference. Keep camera, framing and perspective fixed; if the opposite bank is beyond the frame, leave it outside rather than squeezing the channel into view. Preserve authored river centerline, terrain and building position. Reconstruct both banks from the selected bank material, shore width, stone type, size, coverage, variation, grass and aquatic vegetation, clarity, depth, flow, ripple, foam, wetness, erosion and all local shore paint settings. Zero density means no automatic additions of that category; preserve separately placed existing rocks, plants and other objects and their locations. Do not copy river appearance from the reference when it conflicts with these parameters. Natural photographic appearance, not CGI; image remains authoritative for everything outside the river and its immediate banks. No camera movement, no changes to architecture or unrelated landscape. Coordinates and lengths are metres; percentage controls are relative, not physical measurements. RIVER SETTINGS JSON: '+JSON.stringify(rivers283);\n    p.prompt+='\\n\\n'+riverLock283;\n    if(rawPromptPair)for(const k of Object.keys(rawPromptPair))rawPromptPair[k]+='\\n\\n'+riverLock283;\n   }\n"
if 'RIVER_PARAMETER_PRIORITY_R283' not in s:
    assert s.count(anchor)==1, 'Expected one render prompt anchor; no changes'
    assert all(x in s for x in ['normalizeRiver','prepareRiver','riverRows','sceneInfo.rivers','winterEffectiveWaterR308']), 'Missing river functions'
    s=s.replace(anchor,patch+anchor,1)
stamp=datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')
backup=Path('/srv/forma-visual/backups')/('river-r283-'+stamp)
backup.mkdir(parents=True)
shutil.copy2(p,backup/p.name)
if p!=html: shutil.copy2(html,backup/html.name)
if shutil.which('node'):
    import tempfile
    code=s if p!=html else re.search(r'<script type="module">([\s\S]*?)</script>',s).group(1)
    with tempfile.NamedTemporaryFile(suffix='.mjs',mode='w') as f:
        f.write(code); f.flush()
        subprocess.run(['node','--check',f.name],check=True)
def write_atomic(path,data):
    temp=path.with_name(path.name+'.river-new')
    temp.write_text(data);os.chmod(temp,path.stat().st_mode & 0o777);os.replace(temp,path)
write_atomic(p,s)
if m:
    h=h[:m.start()]+ "import('"+m.group(1)+"?v=river283-"+stamp+"')" +h[m.end():]
    write_atomic(html,h)
print('RIVER R283 OK: all river parameters, actual width, final prompt priority')
print('Backup:',backup)
