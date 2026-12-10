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
marker='FORMA DELAWARE AUTHORED ATMOSPHERE R12'
if marker in s:print('Already installed');sys.exit(0)
for required in ('FORMA DELAWARE VEGETATION REDRAW R11','FORMA DELAWARE FLAT SKETCH R10','FORMA DELAWARE PROMPT AUDIT R9'):
 if required not in s:raise SystemExit(required+' required; no changes')
helper=json.loads("\"  // FORMA DELAWARE AUTHORED ATMOSPHERE R12\\n  const atmospherePhotoR12=(v,sky,fx,time)=>{\\n   if(!v||v.version!==1)throw Error('Atmosphere snapshot missing; no paid request.');\\n   const pc=(x)=>Math.round(Math.max(0,Math.min(100,Number(x)||0)));\\n   const num=(x,lo,hi,d)=>Number.isFinite(Number(x))?Math.max(lo,Math.min(hi,Number(x))):d;\\n   const pct=x=>pc(x)+'%';\\n   const lines=[\\n    'Recreate the selected atmosphere as real photographic atmospheric depth, independently of the unlit sketch. Keep foreground and house clear; distant trees gradually lose contrast, saturation and fine detail with distance. Aerial haze setting '+pct(v.haze)+'. At zero haze use only subtle natural distance perspective, not added fog. Never wash out the facade.',\\n    'Actual cloud cover '+pct(v.clouds)+', density '+pct(v.cloudDensity)+', scale '+Math.round(num(v.cloudScale,40,200,100))+'%, relative height '+Math.round(num(v.cloudHeight,40,220,100))+'%, thickness '+Math.round(num(v.cloudThickness,25,200,100))+'%, light transmission '+pct(v.cloudTransmission)+', detail '+pct(sky.cloudDetail)+'. Rebuild a coherent natural sky appropriate to selected weather; no invented clouds at zero cover in clear weather.',\\n    'Actual solar strength '+num(v.sunStrength,.3,1.7,1).toFixed(2)+', shadow softness '+num(v.shadowSoftness,1,5,2.6).toFixed(1)+', ambient sky fill '+Math.round(num(sky.globalFill,30,180,110))+'%. Build natural reflected light and coherent shadows from these settings. Wind '+pct(v.wind)+': natural foliage response without shifting planting positions.'\\n   ];\\n   if(['evening','blue-hour','night','dusk','sunset','bluehour'].includes(time))lines.push('Selected night-sky glow '+pct(sky.nightGlow)+'. Keep the actual time of day and only the enabled practical lights.');\\n   if(v.weather==='rain'||v.weather==='after-rain'){\\n    lines.push('Rain '+(v.weather==='rain'?pct(v.rain):'0% (after rain)')+', surface wetness '+pct(v.wetness)+', puddles '+pct(v.puddles)+', humid mist '+pct(v.rainMist)+'. Show only the selected effects, natural wet-material roughness and reflections on existing surfaces; no added puddles at zero.');\\n    if(v.storm&&v.weather==='rain')lines.push('Thunderstorm; cloud darkness '+pct(v.cloudDarkness)+'. '+(v.lightning&&pc(v.lightningPower)>0?'Lightning enabled at strength '+pct(v.lightningPower)+': a natural distant bolt only if the existing visible sky allows.':'No lightning.'));\\n   }\\n   if(v.season==='winter'||v.weather==='snow'){\\n    lines.push('Selected snow coverage: trees '+pct(v.snowTrees)+', shrubs '+pct(fx.snowShrubs)+', roofs '+pct(fx.snowRoofs)+', objects '+pct(fx.snowObjects)+', ground '+pct(v.snowGround)+'. Snow depth setting '+pc(fx.snowDepth)+' cm; relief '+pct(fx.snowRelief)+', drifts '+pct(fx.snowDrifts)+'. Path clearance '+pct(fx.pathClear)+', dusting '+pct(fx.pathDust)+', banks '+pct(fx.pathBanks)+', bank height '+pc(fx.pathBankHeight)+' cm. Falling snow '+pct(v.snowfall)+', winter haze '+pct(v.winterHaze)+'. Zero settings mean no corresponding snow effect; preserve path geometry.');\\n   }\\n   if(pc(v.groundDensity)>0)lines.push('Low terrain-following fog density '+pct(v.groundDensity)+', height '+num(v.groundHeight,.1,5,.8).toFixed(1)+' m, softness '+pct(v.fogSoftness)+'. Natural translucent layers around existing terrain, not a flat white overlay.');\\n   else lines.push('No added low ground fog.');\\n   if(v.hasWater){lines.push('Existing water ripples '+pct(v.ripples)+'. '+(pc(v.waterDensity)>0?'Water mist '+pct(v.waterDensity)+', height '+num(v.waterHeight,.1,5,.6).toFixed(1)+' m, softness '+pct(v.fogSoftness)+'.':'No added water mist.'));}\\n   return lines.join('\\\\n');\\n  };\\n  const authoredAtmosphereR12=atmospherePhotoR12(sceneInfo.liveAtmosphere,sceneAtmosphere,normalizeWeatherEffects(doc.atmosphere.effects),a.time);\\n\"")
anchor='  delawareLockedPromptR6="Create a professional architectural photograph'
if s.count(anchor)!=1:raise SystemExit('Prompt anchor conflict; no changes')
a=s.index(anchor);b=s.index('\n',a);line=s[a:b]
old=',materials,lighting,fixtures})[k]).trim();'
new=',materials,lighting:lighting+"\\n"+authoredAtmosphereR12,fixtures})[k]).trim();'
if line.count(old)!=1:raise SystemExit('Prompt binding conflict; no changes')
s=s[:a]+helper+line.replace(old,new,1)+s[b:]
if s.count('p.exteriorPromptLock=')!=1 or 'lockedBodyR9' not in s:raise SystemExit('R9 guard missing; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 t=d/'test.cjs'
 t.write_text(helper.split('  const authoredAtmosphereR12=')[0]+"""
const assert=require('node:assert/strict');
const dry={version:1,weather:'sunny',season:'summer',haze:9,clouds:0,wind:0,groundDensity:0,hasWater:false};
const x=atmospherePhotoR12(dry,{globalFill:110,cloudDetail:75},{},'day');
assert(x.includes('Aerial haze setting 9%'));assert(x.includes('No added low ground fog.'));assert(!x.includes('Rain '));assert(!x.includes('Selected snow coverage'));
const wet=atmospherePhotoR12({...dry,weather:'after-rain',rain:90,wetness:65,puddles:0,groundDensity:30},{},{},'evening');
assert(wet.includes('Rain 0% (after rain)'));assert(wet.includes('puddles 0%'));assert(wet.includes('fog density 30%'));
assert.throws(()=>atmospherePhotoR12(null,{},{},'day'));
console.log('ATMOSPHERE TEST OK; DRY / AFTER RAIN / FOG');
""");subprocess.run(['node',str(t)],check=True)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; R11 VEGETATION / R9 HASH GUARD PRESERVED',flush=True)
backup=root.parent.parent/'backups'/('delaware-atmosphere-r12-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
try:
 t=p.with_name(p.name+'.r12-new');t.write_text(s,encoding='utf-8');st=p.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,p)
 with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns()),timeout=30) as z:live=z.read().decode()
 if marker not in live:raise RuntimeError('Live check failed')
except BaseException:
 shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
print('FORMA DELAWARE AUTHORED ATMOSPHERE R12 INSTALLED; backup:',backup)
PY
