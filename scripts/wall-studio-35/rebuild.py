from pathlib import Path
import subprocess,sys,json,shutil,os
R=Path(__file__).resolve().parent
OUT=R/'out';OUT.mkdir(exist_ok=True)
for v,ids in [('r2',[i for i in range(1,31) if i not in (19,22,23,24,25,26)]),('r3',[19,22,23,24,25,26])]:
 p=R/v;(p/'textures').mkdir(exist_ok=True)
 cmd='from generate import make_model, MODELS; from pbr import init,prepare,merge_by_material; from pathlib import Path; import sys,trimesh; init(); out=Path(sys.argv[1]); ids='+repr(ids)+'\nfor i in ids:\n f=out/(f"{i:02d}_"+MODELS[i-1][2]+".glb"); s=prepare(make_model(i)); s.export(f,include_normals=True) if i<=14 else merge_by_material(s).export(f,include_normals=True); merge_by_material(trimesh.load(f,force="scene")).export(f,include_normals=True) if i<=14 else None; print(i,flush=True)'
 subprocess.run([sys.executable,'-c',cmd,str(OUT)],cwd=p,check=True)
p=R/'r5';(p/'textures').mkdir(exist_ok=True)
subprocess.run([sys.executable,'-c','from pbr import init; init()'],cwd=p,check=True)
subprocess.run([sys.executable,'upgrade.py'],cwd=p,check=True)
for kind,opts in [('blocks',['--depth','.15','--seed','23']),('milled',['--pitch','.05','--groove','.006','--seed','23'])]:
 f=OUT/('31_blocks_led.glb' if kind=='blocks' else '32_cnc_milled.glb')
 subprocess.run([sys.executable,'build.py','--kind',kind,'--out',str(f)]+opts,cwd=p,check=True)
# Run exact gypsum geometry recipe without rendering (original card images are retained).
p=R/'r3'
cmd='from gypsum_slats import VARIANTS,make; from pbr import MATS,texture,prepare,merge_by_material; from pathlib import Path; import sys; MATS["gypsum"]=texture("gypsum"); out=Path(sys.argv[1]);\nfor i,k,title,name,r,g,d in VARIANTS:\n s=merge_by_material(prepare(make(k,2.4,2.4,r,g,d))); s.export(out / (f"{i:02d}_"+k+".glb"),include_normals=True); print(i,flush=True)'
subprocess.run([sys.executable,'-c',cmd,str(OUT)],cwd=p,check=True)
