#!/usr/bin/env python3
from pathlib import Path
import re, os, shutil, datetime, tempfile, subprocess
ed=Path('/var/www/html/forma-visual/editor')
html=ed/'forma-landscape-3d.html'; h=html.read_text()
m=re.search(r"import\(['\"](\./forma-alpha-boot282\.(?:mjs|js))(?:\?[^'\"]*)?['\"]\)",h)
boot=ed/m.group(1) if m else html
env=ed/'forma-environments-r1.js'
def patch(s,pairs):
    for old,new in pairs:
        if new in s: continue
        assert s.count(old)==1, 'Expected one match: '+old[:100]
        s=s.replace(old,new,1)
    return s
e=patch(env.read_text(),[["const W=Math.max(100,Math.ceil(bx*2+72)),H=Math.max(110,Math.ceil(by*2+78));\n h.x=W*.50;h.y=Math.min(H*.48,H*.65-by-13.5);\n const riverPoints=[[-.05,.68],[.12,.70],[.25,.67],[.40,.64],[.55,.65],[.70,.69],[.85,.67],[1.05,.63]].map(([x,y])=>({x:x*W,y:y*H}));","const wide=Number(options.riverWidth)===50,waterWidth=wide?50:8,half=waterWidth/2,shift=half-4;\n const W=Math.max(100,Math.ceil(bx*2+72)),baseH=Math.max(110,Math.ceil(by*2+78)),H=baseH+(wide?48:0);\n h.x=W*.50;h.y=Math.min(baseH*.48,baseH*.65-by-13.5);\n const riverPoints=[[-.05,.68],[.12,.70],[.25,.67],[.40,.64],[.55,.65],[.70,.69],[.85,.67],[1.05,.63]].map(([x,y])=>({x:x*W,y:y*baseH+shift}));\n const riverY=x=>{let i=1;while(i<riverPoints.length-1&&riverPoints[i].x<x)i++;const a=riverPoints[i-1],b=riverPoints[i];return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);};\n const photoX=W*.48,photoY=wide?riverY(photoX)+half-2:baseH*.755;"],["distRiver(x,y)>6.6+width/2","distRiver(x,y)>half+2.6+width/2"],["y=H*.65-11.8;deckCandidates","y=baseH*.65-11.8;deckCandidates"],["distRiver(p.x+dx,p.y+dy)>7.1","distRiver(p.x+dx,p.y+dy)>half+3.1"],["distRiver(p.x,p.y)>7&&","distRiver(p.x,p.y)>half+3&&"],["{x:W*.48,y:H*.755},{x:h.x,y:h.y}","{x:photoX,y:photoY},{x:h.x,y:h.y}"],["{x:pad.x,y:H*.65}","{x:pad.x,y:riverY(pad.x)}"],["distRiver(x,y)<5.5+r","distRiver(x,y)<half+1.5+r"],["y=range(H*.55,H*.81)","y=range(wide?baseH*.55:H*.55,wide?Math.min(H-2,baseH*.81+shift+half):H*.81)"],["if(d<4.2||d>10||","if(d<half+.2||d>half+6||"],["river:{width:8,depth:1.6,left:1.7,right:1.6,level:-1.1,influence:9,variation:26,","river:{width:waterWidth,depth:1.6,left:1.7,right:1.6,level:-1.1,influence:9,variation:wide?0:26,"],["cam('01','Wild River · через реку',W*.48,H*.755,grade(W*.48,H*.755)+1.9,h.x,h.y,3.5,30)","cam('01',wide?'WILD RIVER 50 · с воды, 70 мм':'Wild River · через реку',photoX,photoY,wide?.5:grade(photoX,photoY)+1.9,h.x,h.y,3.5,wide?70:30)"],[" const furniture=pad?"," if(wide){cameras.push(cam('08','WILD RIVER 50 · с воды, 50 мм',W*.58,riverY(W*.58)+half-3,.6,h.x,h.y,3,50));cameras.push(cam('09','WILD RIVER 50 · с воды, 35 мм',W*.40,riverY(W*.40)+half-3,.5,h.x,h.y,2.8,35));}\n const furniture=pad?"]])
b=patch(boot.read_text(),[["./forma-environments-r1.js?v=catalog-r5","./forma-environments-r1.js?v=wide50-r1"],["title:'WILD RIVER · '+r.options.count+' растений'","title:(Number(r.options.riverWidth)===50?'WILD RIVER 50 м':'WILD RIVER')+' · '+r.options.count+' растений'"],["<button data-demo type=\"button\">Демо · Альфа</button>","<button data-demo type=\"button\">Демо · Альфа</button><button data-wide50 type=\"button\">Река 50 м · с текущим домом</button>"],[" el('[data-demo]').onclick=()=>launch(wrDefaultHouse(),"," el('[data-wide50]').onclick=()=>launch(doc.house,{...read(),riverWidth:50},'wild-river-wide50-'+Date.now().toString(36));\n el('[data-demo]').onclick=()=>launch(wrDefaultHouse(),"],["if(/^wild-river-demo-r[235]$/.test(pid))await wrSeedProject(pid,wrDefaultHouse(),{count:2000,entry:'south',garage:'north',terrace:'south',gate:'north',wicket:'north'});","if(pid==='wild-river-demo-wide50-r1')await wrSeedProject(pid,wrDefaultHouse(),{riverWidth:50,count:2000,entry:'south',garage:'north',terrace:'south',gate:'north',wicket:'north'});else if(/^wild-river-demo-r[235]$/.test(pid))await wrSeedProject(pid,wrDefaultHouse(),{count:2000,entry:'south',garage:'north',terrace:'south',gate:'north',wicket:'north'});"],["const r=buildWildRiver(doc.house,options||wrMeta.options,GRID);","const r=buildWildRiver(doc.house,{...wrMeta.options,...(options||{})},GRID);"]])
stamp=datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')
backup=Path('/srv/forma-visual/backups')/('wide-river50-'+stamp)
backup.mkdir(parents=True)
for p in {html,boot,env}: shutil.copy2(p,backup/p.name)
if shutil.which('node'):
    for s in [e,b if boot!=html else re.search(r'<script type="module">([\s\S]*?)</script>',b).group(1)]:
        with tempfile.NamedTemporaryFile(suffix='.mjs',mode='w') as f:
            f.write(s);f.flush();subprocess.run(['node','--check',f.name],check=True)
    with tempfile.NamedTemporaryFile(suffix='.mjs',mode='w') as f:
        f.write(e+"\nconst test=buildWildRiver({width:8,height:10,rotation:0,archStyle:'alpha',entry:'south'},{riverWidth:50,count:2000,entry:'south',garage:'north',terrace:'south',gate:'north',wicket:'north'},48);if(test.warnings.length||test.extra[0].river.width!==50||test.extra[0].river.variation!==0)throw Error(JSON.stringify(test.warnings));console.log('50 m preset verified; objects '+test.objects.length);");f.flush()
        # Environment module is standalone; execute generator test only.
        subprocess.run(['node',f.name],check=True)
def write(p,s):
    t=p.with_name(p.name+'.wide50-new');t.write_text(s);os.chmod(t,p.stat().st_mode & 0o777);os.replace(t,p)
write(env,e);write(boot,b)
if m:
    h=h[:m.start()]+"import('"+m.group(1)+"?v=wide50-"+stamp+"')"+h[m.end():];write(html,h)
print('WILD RIVER 50 OK')
print('Backup:',backup)
