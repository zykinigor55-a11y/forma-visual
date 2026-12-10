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
marker='FORMA DELAWARE AUTO SKETCH R3'
if marker in s:print('Already installed');sys.exit(0)
if 'FORMA DELAWARE HYBRID R1' not in s:raise SystemExit('Hybrid R1 not installed; no changes')
if 'function delawareIowaBanana3R1' in s:raise SystemExit('Obsolete manual patch present; install Classic R2 first; no changes')
def literal(a,b):
 global s
 if s.count(a)!=1:raise SystemExit('Version conflict: '+a[:110]+'; no changes')
 s=s.replace(a,b,1)
def once(pattern,repl):
 global s
 s,n=re.subn(pattern,repl,s)
 if n!=1:raise SystemExit('Version conflict: '+pattern[:100]+' count='+str(n)+'; no changes')
helper=json.loads("\"// FORMA DELAWARE AUTO SKETCH R3\\nfunction delawareAutoSketchR3(precision=false){return pid==='project-delaware-premium-r1'&&precision!==true&&state.view!=='2d'&&new URLSearchParams(location.search).get('source')!=='classic';}\\nfunction delawareAutoPromptR3(info){\\n const a=info.atmosphere||{},s=info.solarAngles||{},sun=scene.getObjectByName('sun');\\n const weather=({sunny:'ясная',overcast:'пасмурная',cloudy:'облачная',rain:'дождь','after-rain':'после дождя',fog:'туман',snow:'снег'})[a.weather]||a.weather||'как в сцене';\\n const time=({day:'день',morning:'утро',evening:'вечер','blue-hour':'сумерки',night:'ночь'})[a.time]||a.time||'как в сцене';\\n let light='Сохрани заданное время суток и освещение.';\\n if(sun?.visible&&sun.intensity>.2&&Number(s.elevation)>0&&!['overcast','rain','fog','snow'].includes(a.weather)){\\n  const q=Array.isArray(info.cameraQuaternion)?new THREE.Quaternion().fromArray(info.cameraQuaternion):camera.quaternion.clone();\\n  const v=sun.getWorldPosition(new THREE.Vector3()).sub(sun.target.getWorldPosition(new THREE.Vector3())).normalize().applyQuaternion(q.invert());\\n  const side=Math.abs(v.x)>.15?(v.x>0?'справа':'слева'):'по центру',depth=v.z>.18?'со стороны камеры':v.z<-.18?'из-за дома, навстречу камере':'сбоку';\\n  light='Солнце '+side+', '+depth+'; высота '+Math.round(Number(s.elevation))+'°, азимут '+Math.round(Number(s.azimuth))+'°. Сохрани это направление света и естественные тени.';\\n }else if(['overcast','rain','fog','snow'].includes(a.weather))light='Рассеянный свет неба, без выдуманного прямого солнца.';\\n else light='Сохрани вечерний или ночной свет неба и только существующие включённые источники.';\\n const rows=(info.importedMaterialPassport||[]).flatMap(b=>b.materials||[]);\\n const materials=[...new Set(rows.filter(m=>m.name).map(m=>[m.surfaces?.slice(0,2).join(', '),m.name,m.baseColor].filter(Boolean).join(' — ')))].slice(0,26).join('; ').slice(0,1800);\\n const lamps=(info.wallLights||[]).filter(l=>l.lit===true||l.lit===false),on=lamps.filter(l=>l.lit).length;\\n return ['Сделай профессиональную архитектурную фотографию реального дома на Nikon Z8. Цветной скетч задаёт геометрию, ракурс, расположение объектов, материалы и их цвета. Сохрани их точно. Контурные линии скетча не переноси в фотографию.',\\n 'Перерисуй траву, кроны деревьев, кусты и дальний лес как настоящую живую природу, сохраняя породы, расположение и размеры растений. Не копируй условную геометрию листвы и текстуру газона.',\\n 'Время суток: '+time+'. Погода: '+weather+'. '+light+(lamps.length?' Существующая фасадная подсветка: '+(on?'включено '+on+' из '+lamps.length:'выключена')+'.':''),\\n materials?'Материалы (только там, где они видны в скетче): '+materials+'.':'Сохрани реальные исходные материалы фасада, кровли, рам, ступеней и дорожек.',\\n 'Светотень, отражения, воздушную перспективу и фотографическую обработку выполни на своё усмотрение. Естественная сдержанная цветопередача.'\\n ].join('\\\\n\\\\n');\\n}\\n\"")
literal('function delawareHybridPrompt(',helper+'\nfunction delawareHybridPrompt(')
# Keep viewport mode independent from capture.
literal('function captureFramedR277(precision=false,settings={}){','''function captureFramedR277(precision=false,settings={}){
 if(settings?.delawareAutoR3&&!precision&&pid==='project-delaware-premium-r1')settings={...settings,delawareHybrid:true,rawSource:'normal',referenceLab:false,fitHouse:false};''')
# Use existing settings for all normal menu and series flows.
literal('async function renderAi(series=null,precision=null,settings=null,dryPhoto=false){','''async function renderAi(series=null,precision=null,settings=null,dryPhoto=false){
 const autoSketchR3=delawareAutoSketchR3(precision);
 if(autoSketchR3)settings={resolution:'1K',aspect:'auto',file:'png',...(settings||{}),delawareAutoR3:true,delawareHybrid:true,rawSource:'normal',referenceLab:false,fitHouse:false};
''')
once(r'(?m)^(\s*const model=)([^;\n]+);(?=\s*precision=precision===true;)',lambda m:m.group(1)+"autoSketchR3?'nano-banana-3':("+m.group(2)+");")
# Mark preview settings without relying on what the first property is named.
once(r'(const\s+frameSettings\s*=\s*\(\)\s*=>\s*\(\{)',lambda m:m.group(1)+"delawareAutoR3:delawareAutoSketchR3(mode.value==='precision'),")
# Guarantee that a failed sketch is not replaced by a paid ordinary RGB render.
literal("let image=renderer.domElement.toDataURL('image/png'),rawVariants=null,rawSpecial=0;","""if(settings?.delawareAutoR3&&referencePipeline!=='DELAWARE HYBRID R1')throw Error('Hybrid Sketch не захвачен. Платный запрос не отправлен.');
   let image=renderer.domElement.toDataURL('image/png'),rawVariants=null,rawSpecial=0;""")
# Allow sufficient cached edges on the first frame; bounded by existing geometry/segment limits.
if 'created>=8||h.count>=300' in s:s=s.replace('created>=8||h.count>=300','created>=(aiRenderActive?100:12)||h.count>=300',1)
# Override only after all older prompt profiles (including N3) have run.
anchor="if(dryPhoto){$('#aiProgress').hidden=true;const d=document.createElement('dialog');"
literal(anchor,"""const autoFinalPromptR3=autoSketchR3?delawareAutoPromptR3(sceneInfo):null;
    if(autoSketchR3){if(captured.referencePipeline!=='DELAWARE HYBRID R1')throw Error('Исходник не Hybrid Sketch. Платный запрос не отправлен.');p.prompt=autoFinalPromptR3;p.landscapeModel='nano-banana-3';p.landscapeMasterplan={...sceneInfo,photoSourceMode:'delaware-auto-sketch-r3'};rawPromptPair=null;}
    """+anchor)
literal('d.append(h,b,im);','''if(autoSketchR3)h.textContent='DELAWARE AUTO SKETCH R3 · '+p.landscapeModel+' · '+captured.referencePipeline+' · бесплатно';d.append(h,b,im);''')
# Verify the final payload at dispatch, not just its UI label.
anchor='response=useDurableQueueR364?await durableQueueR364.submit(JSON.stringify(p),'
literal(anchor,"""if(autoSketchR3&&(p.prompt!==autoFinalPromptR3||p.landscapeModel!=='nano-banana-3'||p.image!==captured.image)){dispatchedR363=false;billingUnknownR363=false;throw Error('Проверка итогового запроса не пройдена. Платный запрос не отправлен.');}
    """+anchor)
if '&&!series&&!confirm(' not in s:raise SystemExit('Paid confirmation not verified; no changes')
if "referencePipeline='DELAWARE HYBRID R1'" not in s:raise SystemExit('Hybrid capture branch missing; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; AUTO SKETCH / MODEL / FINAL PAYLOAD GUARDS PRESENT',flush=True)
 backup=root.parent.parent/'backups'/('delaware-auto-sketch-r3-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
 try:
  t=p.with_name(p.name+'.auto-new');t.write_text(s,encoding='utf-8');os.chmod(t,0o644);os.replace(t,p)
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:live=r.read().decode('utf-8')
  if marker not in live:raise RuntimeError('Live check failed')
 except BaseException:
  shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
 print('FORMA DELAWARE AUTO SKETCH R3 INSTALLED; backup:',backup)
PY
