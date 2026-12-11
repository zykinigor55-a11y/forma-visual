#!/usr/bin/env python3
from pathlib import Path
import re, os, shutil, datetime, tempfile, subprocess
ed=Path('/var/www/html/forma-visual/editor')
html=ed/'forma-landscape-3d.html'
h=html.read_text()
m=re.search(r"import\(['\"](\./forma-alpha-boot282\.(?:mjs|js))(?:\?[^'\"]*)?['\"]\)",h)
boot=ed/m.group(1) if m else html
river=ed/'forma-river-r219.js'
def patch(s,pairs):
    for old,new in pairs:
        if new in s: continue
        assert s.count(old)==1, 'Expected one match: '+old[:100]
        s=s.replace(old,new,1)
    return s
r=patch(river.read_text(),[["if(weight>bestWeight){result=base+(target-base)*weight*protection;bestWeight=weight;}","if(weight>bestWeight){const bedProtection=dist<=half&&protection>=.01?1:protection;result=base+(target-base)*weight*bedProtection;bestWeight=weight;}"],["target=r.level+bank*smooth(d/shoulder)+Math.sin","target=r.level-.035+(bank+.035)*smooth(d/shoulder)+Math.sin"]])
b=patch(boot.read_text(),[[" const fields=[['width','Ширина реки, м'"," const widths284=riverRows(prepareRiver(o),.45).map(v=>2*v.half),lo284=widths284.length?Math.min(...widths284):r.width,hi284=widths284.length?Math.max(...widths284):r.width;\n const fields=[['width','Ширина реки, м'"],["'+r.width+' м</text></svg>'+fields.map","'+r.width+' м</text></svg><small style=\"display:block;color:#a8e0de\">Ширина по геометрии: '+lo284.toFixed(1)+'–'+hi284.toFixed(1)+' м. Неровность 0% = постоянная ширина. Изменение общей ширины сбрасывает локальные значения.</small><small data-river-result role=\"status\" style=\"display:block;color:#ffc99a\"></small>'+fields.map"],[" const commit=v=>{const next={...o,river:v},error=validateRiverR219(next);if(error){status(error);return;}push();o.river=v;save();rebuild();status('Русло и рельеф обновлены.');};"," const commit=(v,{local=false}={})=>{\n  const before=normalizeRiver(o),changed=Math.abs(v.width-before.width)>.0001;\n  if(changed&&!local)v={...v,widthKeys:[]};\n  const next={...o,river:v},error=validateRiverR219(next);\n  if(error){const msg='Ширина НЕ применена. '+error+' Сохранённая ширина: '+before.width+' м.';const result=el.querySelector('[data-river-result]');if(result)result.textContent=msg;const field=el.querySelector('[data-river=\"width\"]');if(field)field.value=before.width;status(msg);return;}\n  push();o.river=v;if(!save()){o.river=before;rebuild();status('Изменения реки не сохранены.');return;}rebuild();\n  const measured=riverRows(prepareRiver(o),.45).map(v=>2*v.half);\n  status('Ширина реки '+v.width+' м · геометрия '+(measured.length?Math.min(...measured).toFixed(1)+'–'+Math.max(...measured).toFixed(1):v.width)+' м'+(changed&&before.widthKeys.length?' · локальные ширины сброшены':''));\n };"],["v.widthKeys=[...v.widthKeys.filter(k=>Math.abs(k.t-t)>.005),{t,width}];commit(normalizeRiver(v));","v.widthKeys=[...v.widthKeys.filter(k=>Math.abs(k.t-t)>.005),{t,width}];commit(normalizeRiver(v),{local:true});"],["import {normalizeRiver,riverPath,prepareRiver,riverTerrain,riverRows,riverConflict,riverMesh,riverPrompt} from './forma-river-r219.js?v=R311';","import {normalizeRiver,riverPath,prepareRiver,riverTerrain,riverRows,riverConflict,riverMesh,riverPrompt} from './forma-river-r219.js?v=width284';"]])
stamp=datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')
backup=Path('/srv/forma-visual/backups')/('river-width284-'+stamp)
backup.mkdir(parents=True)
for p in {html,boot,river}: shutil.copy2(p,backup/p.name)
if shutil.which('node'):
    for s in [r,b if boot!=html else re.search(r'<script type="module">([\s\S]*?)</script>',b).group(1)]:
        with tempfile.NamedTemporaryFile(suffix='.mjs',mode='w') as f:
            f.write(s);f.flush();subprocess.run(['node','--check',f.name],check=True)
def write(p,s):
    t=p.with_name(p.name+'.width284-new');t.write_text(s);os.chmod(t,p.stat().st_mode & 0o777);os.replace(t,p)
write(river,r);write(boot,b)
if m:
    h=h[:m.start()]+"import('"+m.group(1)+"?v=width284-"+stamp+"')"+h[m.end():];write(html,h)
print('RIVER WIDTH R284 OK')
print('Backup:',backup)
