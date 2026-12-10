#!/usr/bin/env python3
"""R55 — Delaware Photo R17 adaptation. Prompt only. Preserve R9 exact payload and billing guards."""
import argparse,pathlib,re,subprocess,tempfile,shutil,datetime,os,json,fcntl,urllib.request,time
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
lock=open('/run/lock/forma-exterior-hybrid.lock','a');fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
root=pathlib.Path('/var/www/html/forma-visual').resolve()
if not str(root).startswith('/srv/forma-visual/releases/') or not (root/'editor').is_dir():raise SystemExit('Active root not verified; no changes')
target=root/'editor/forma-landscape-projects-r5.html'
s=target.read_text(encoding='utf-8');marker='FORMA DELAWARE PHOTO R17 R55'
if marker in s:print('R55 already installed');raise SystemExit(0)
if not all(k in s for k in ('FORMA DELAWARE GARDEN R52','FORMA DELAWARE R53','FORMA DELAWARE PROMPT AUDIT R9')):raise SystemExit('R52/R53/R9 not verified; no changes')
def once(a,b):
 global s
 if s.count(a)!=1:raise SystemExit('Unexpected source; no changes: '+a[:120])
 s=s.replace(a,b,1)

helper=json.loads("\"\\n // FORMA DELAWARE PHOTO R17 R55 — adapted from House11 R347, not the house materials.\\n const DELAWARE_R17_BASE_R55=\\\"Создай профессиональную архитектурную фотографию на Nikon Z8 по точному исходному кадру. Сохрани композицию, перспективу, геометрию, пропорции, положение всех архитектурных элементов, дорожек, ограждений и растений. Не меняй проект дома.\\\\n\\\\nПолностью реконструируй видимую растительность как живую природу, а не копируй условные 3D-кроны. Сохрани фактические виды, расположение корней, размеры и силуэты растений. У существующих дубов — нерегулярные раскидистые ветви, мелкая матовая листва, грубая трещиноватая кора; у берёз — тонкие ветви и светлая кора; у сосен — натуральные пучки хвои. У кустов — мелкие листья, естественные неоднородные формы и глубокие читаемые контактные тени. Оставь естественные просветы между ветвями, не закрывай окна и вход.\\\\n\\\\nСохрани существующие ближний, средний и дальний планы. Ветви и кусты по краям кадра дают глубину; дом остаётся главным объектом. Перерисуй существующие фотопанорамы леса в естественные перекрывающиеся кроны с постепенным снижением контраста вдали. Газон состоит из тонких травинок разной длины и плотности, с естественной вариативностью оттенков и микротенями, без повторяющейся текстуры или эффекта зелёного ковра. Следы покоса — только если они уже есть.\\\\n\\\\nВосстанови реальное освещение по параметрам сцены. При прямом солнце — естественные нерегулярные тени от настоящих крон, читаемые глубокие тени под свесами и растениями, физически достоверный отражённый свет, защищённые светлые участки фасада. При облачной погоде — мягкий рассеянный свет, ночью — только действующие источники. Естественная сдержанная цветопередача, тонкий микрорельеф поверхностей, естественные отражения стекла. Не добавляй виньетку, искусственный HDR, оранжевый оттенок, лишние предметы или источники света.\\\";\\n function delawareSceneParametersR55(info={},precision=false,rawMode='normal'){\\n  const a=info.atmosphere||{},s=info.solarAngles||{},l=info.lawnTemplate||{},v=info.liveAtmosphere||{},out=[];\\n  const val=(dict,key)=>dict[key]||key||'не указано';\\n  out.push('Время: '+val({day:'день',morning:'утро',evening:'вечер','blue-hour':'сумерки',night:'ночь',sunset:'закат'},a.time)+'; сезон: '+val({summer:'лето',spring:'весна',autumn:'осень',winter:'зима'},a.season)+'; погода: '+val({sunny:'ясно',overcast:'пасмурно',cloudy:'облачно',rain:'дождь','after-rain':'после дождя',fog:'туман',snow:'снег'},a.weather)+'.');\\n  const solar=[['azimuth','азимут','°'],['elevation','высота','°'],['strength','интенсивность',''],['softness','мягкость','']].filter(([k])=>Number.isFinite(s[k])).map(([k,n,u])=>n+' '+s[k]+u);\\n  if(solar.length)out.push('Солнце: '+solar.join('; ')+'. Сохранить фактическое направление; не добавлять прямой свет при его отсутствии.');\\n  const fields=[['haze','дымка'],['clouds','облачность'],['cloudDensity','плотность облаков'],['globalFill','заполняющий свет'],['wetness','влажность'],['rain','дождь'],['puddles','лужи'],['groundDensity','приземный туман'],['snowfall','снегопад']];\\n  const actual=fields.filter(([k])=>Number.isFinite(v[k])).map(([k,n])=>n+': '+v[k]+'%');if(actual.length)out.push('Атмосфера: '+actual.join('; ')+'.');\\n  const translation=[[/mineral stucco|plaster|stucco/i,'минеральная штукатурка'],[/thermowood|planken/i,'термодерево, планкен'],[/bitumen shingles|roof shingles/i,'битумная черепица'],[/graphite frames/i,'графитовые рамы и водостоки'],[/linen/i,'лён'],[/glass|glazing/i,'стекло'],[/deck|terrace oak/i,'террасная доска'],[/brick/i,'кирпич']];\\n  const rows=(info.importedMaterialPassport||[]).flatMap(b=>b.materials||[]);\\n  const mats=[...new Set(rows.filter(m=>m.name).map(m=>{const type=translation.find(([r])=>r.test(m.name))?.[1]||m.name;return type+(m.baseColor?' '+m.baseColor:'');}))].slice(0,40);\\n  if(mats.length)out.push('Фактические материалы (цвета материала, не цвет освещения): '+mats.join('; ')+'. Сохранить исходное распределение, фактуры и направление волокон.');\\n  else out.push('Сохранить материалы и цвета исходного кадра без замены.');\\n  if(Number(l.bladeHeightM)>0&&a.season!=='winter')out.push('Высота травы около '+Math.round(l.bladeHeightM*1000)+' мм.');\\n  if(a.season==='winter')out.push('Сохранить фактический зимний покров, не добавлять летнюю траву.');\\n  if(a.weather==='after-rain')out.push('Дождь закончился: только заданные влажные поверхности и отражения, без падающих капель.');\\n  if(a.weather==='sunny'||a.weather==='overcast')out.push('Не добавлять дождь или лужи, которых нет в настройках.');\\n  const lights=(info.wallLights||[]).filter(o=>typeof o.lit==='boolean');if(lights.length)out.push('Фасадные светильники: '+lights.filter(o=>o.lit).length+' включено, '+lights.filter(o=>!o.lit).length+' выключено. Не включать выключенные.');\\n  const interior=a.interior;if(typeof interior?.lightsEnabled==='boolean')out.push('Свет в окнах: '+(interior.lightsEnabled?'включён':'выключен')+'.'+(interior.lightsEnabled&&Number.isFinite(interior.brightness)?' Яркость '+interior.brightness+'%.':''));\\n  if(info.house?.garland?.enabled===true)out.push('Сохранить включённую в проекте гирлянду, её расположение и настройки.');else if(info.house?.garland?.enabled===false)out.push('Гирлянду не добавлять.');\\n  const fov=Number(info.cameraFovDegrees),aspect=Number(info.cameraAspect);\\n  if(fov>0&&fov<179&&aspect>0)out.push('Эквивалентное фокусное расстояние '+Math.round(18/(aspect*Math.tan(fov*Math.PI/360)))+' мм. Сохранить кадр.');\\n  if(rawMode!=='normal'&&rawMode!=='beauty')out.push('Исходник — технический эскиз. Он определяет геометрию и материалы; не копировать отсутствие теней, восстановить свет согласно параметрам.');\\n  if(precision)out.push('Карты глубины и контуров определяют точную геометрию.');\\n  return 'АВТОМАТИЧЕСКИЕ ПАРАМЕТРЫ ТЕКУЩЕЙ СЦЕНЫ\\\\n'+out.join('\\\\n');\\n }\\n function russianDelawarePromptR50(info={},precision=false,rawMode='normal'){\\n  return DELAWARE_R17_BASE_R55+'\\\\n\\\\n'+delawareSceneParametersR55(info,precision,rawMode);\\n }\\n\"")

a=s.index('function russianDelawarePromptR50(');b=s.index('function editDelawarePromptR50(',a)
s=s[:a]+helper+'\n'+s[b:]
a=s.index('function delawareSimpleRenderR5(){');b=s.index('function openRenderMenuR75(',a)
menu=s[a:b]
start=menu.index('const autoR53=()=>');end=menu.index('promptFieldR53.value=autoR53()',start)
menu=menu[:start]+"""const autoR53=()=>DELAWARE_R17_BASE_R55;
 const paramsR55=document.createElement('details');const sumR55=document.createElement('summary');sumR55.textContent='Автоматические параметры сцены · предварительно';
 const preR55=document.createElement('pre');preR55.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:180px;overflow:auto;font-size:12px';
 paramsR55.append(sumR55,preR55);
 const updateParamsR55=()=>{const raw=card.querySelector('[data-del-source]').value;preR55.textContent=delawareSceneParametersR55({house:doc.house,atmosphere:doc.atmosphere,solarAngles:solarSettings,importedMaterialPassport:importedMaterialPassportV2(),liveAtmosphere:currentLiveAtmosphereR216()},false,raw);};
 updateParamsR55();card.querySelector('[data-del-source]').addEventListener('change',updateParamsR55);
 """+menu[end:]
menu=menu.replace("Промт на русском · редактируй перед рендером","Photo R17 · основной промт на русском",1)
menu=menu.replace("before(promptLabelR53,resetPromptR53)","before(promptLabelR53,resetPromptR53,paramsR55)",1)
s=s[:a]+menu+s[b:]
once('delawareLockedPromptR6=settings.manualPromptR53;',"delawareLockedPromptR6=settings.manualPromptR53+'\\n\\n'+delawareSceneParametersR55(sceneInfo,false,captured.rawMode);")
# The R52 fallback editor already receives a full generated prompt. Avoid redundant atmosphere appendix.
once("const automatic=baseR52+(actual?'\\n\\nПараметры атмосферы из сцены: '+actual+'. Нулевое значение означает отсутствие эффекта. Учитывать сезон и погоду.':'');","const automatic=baseR52;")
if not all(k in s for k in ('p.exteriorPromptLock=','lockedBodyR9=JSON.stringify(p)','&&!series&&!confirm(')):raise SystemExit('Billing guard conflict; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 test=d/'prompt.cjs';test.write_text(helper+"""
 const assert=require('node:assert/strict');
 const p=russianDelawarePromptR50({atmosphere:{time:'night',season:'winter',weather:'snow'},solarAngles:{azimuth:12,elevation:-15}},false,'diffuse');
 assert(p.includes('ночь')&&p.includes('зима')&&p.includes('азимут 12°')&&p.includes('высота -15°'));
 assert(!p.includes('undefined'));console.log('R17 prompt test OK');
 """,encoding='utf-8');subprocess.run(['node',str(test)],check=True)
print('R55 CHECK OK; R17 prompt only; R9 hash and R10 source preserved',flush=True)
if args.check:raise SystemExit(0)
backup=root.parent.parent/'backups'/('delaware-r55-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=False);shutil.copy2(target,backup/target.name)
try:
 fd,tmp=tempfile.mkstemp(prefix='.r55-',dir=target.parent)
 with os.fdopen(fd,'w',encoding='utf-8') as f:f.write(s)
 os.chmod(tmp,0o644);os.replace(tmp,target)
 with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+target.name+'?verify='+str(time.time_ns()),timeout=20) as z:live=z.read().decode()
 if marker not in live:raise RuntimeError('Live check failed')
except BaseException:
 shutil.copy2(backup/target.name,target);print('ROLLED BACK');raise
print('R55 INSTALLED; live file verified; backup:',backup)
