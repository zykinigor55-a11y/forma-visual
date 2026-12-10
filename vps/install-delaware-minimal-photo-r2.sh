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
marker='FORMA DELAWARE MINIMAL PHOTO R2'
if marker in s:print('Already installed');sys.exit(0)
if 'FORMA DELAWARE HYBRID R1' not in s:raise SystemExit('Hybrid R1 not installed; no changes')
start='function delawareHybridPrompt('
end='function delawareHybridInstallButton('
if s.count(start)!=1 or s.count(end)!=1:raise SystemExit('Prompt function conflict; no changes')
a=s.index(start);b=s.index(end,a)
new=json.loads("\"// FORMA DELAWARE MINIMAL PHOTO R2\\nfunction delawareHybridPrompt(info={}){\\n const a=info.atmosphere||{},solar=info.solarAngles||{},night=/evening|night|dusk|blue.hour|sunset/i.test(String(a.time||'')),weather=({sunny:'ясная',overcast:'пасмурная',cloudy:'облачная',rain:'дождь','after-rain':'после дождя',fog:'туман',snow:'снег'})[a.weather]||a.weather||'как на исходной сцене';\\n const rows=(info.importedMaterialPassport||[]).flatMap(b=>b.materials||[]);\\n const materials=[...new Set(rows.map(m=>[m.surfaces?.slice(0,2).map(v=>typeof v==='string'?v:'').filter(Boolean).join(', '),m.name,typeof m.baseColor==='string'?m.baseColor:''].filter(Boolean).join(' — ')).filter(Boolean))].slice(0,24).join('; ');\\n const lights=(info.wallLights||[]).filter(l=>l.lit===true||l.lit===false),on=lights.filter(l=>l.lit).length;\\n const light=night?'Вечернее освещение и существующая включённая подсветка.':'Естественный дневной свет.';\\n const angles=!night&&Number.isFinite(solar.azimuth)&&Number.isFinite(solar.elevation)&&a.weather==='sunny'?' Направление солнца: азимут '+solar.azimuth+'°, высота '+solar.elevation+'°.':'';\\n return 'Сделай профессиональную архитектурную фотографию реального дома на Nikon Z8. Сохрани геометрию, ракурс, расположение объектов, материалы и их цвета. '+light+' Погода: '+weather+'.'+angles+(lights.length?' Фасадная подсветка: '+(on?'включена у '+on+' существующих светильников':'выключена')+'.':'')+(materials?' Материалы: '+materials.slice(0,1600)+'.':'')+' Сохрани существующий ландшафт. Светотень, отражения, натуральную детализацию и фотографическую обработку выполни на своё усмотрение. Естественная сдержанная цветопередача.';\\n}\\n\"")
s=s[:a]+new+s[b:]
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 test=d/'prompt-test.mjs';test.write_text(new+"""
const day=delawareHybridPrompt({atmosphere:{time:'day',weather:'sunny'},solarAngles:{azimuth:135,elevation:35},importedMaterialPassport:[{materials:[{name:'Белая штукатурка',baseColor:'#ffffff',surfaces:['фасад']}]}]});
const night=delawareHybridPrompt({atmosphere:{time:'evening',weather:'sunny'},solarAngles:{azimuth:135,elevation:35}});
if(!day.includes('135°')||!day.includes('Белая штукатурка')||day.length>1200||!night.includes('Вечернее')||night.includes('135°'))throw Error('Prompt test failed');
console.log('DAY / EVENING / MATERIAL MINIMAL PROMPT OK');
""",encoding='utf-8');subprocess.run(['node',str(test)],check=True)
 print('SYNTAX OK',flush=True)
 backup=root.parent.parent/'backups'/('delaware-minimal-r2-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
 try:
  t=p.with_name(p.name+'.minimal-new');t.write_text(s,encoding='utf-8');os.chmod(t,0o644);os.replace(t,p)
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:live=r.read().decode('utf-8')
  if marker not in live:raise RuntimeError('Live check failed')
 except BaseException:
  shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
 print('FORMA DELAWARE MINIMAL PHOTO R2 INSTALLED; backup:',backup)
PY
