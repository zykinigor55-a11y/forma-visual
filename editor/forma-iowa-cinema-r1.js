// FORMA IOWA CINEMA R1. Uses the actual loaded Iowa model and existing MOTION recorder.
import {iowaEditorialCamerasR24} from './forma-iowa-r3.js?v=24-photo-restore';
const shots=[
 ['01','Открытие через берёзу','01',24,5,1.1,.35,0,'1000080236.png','Reveal the house from behind foreground birch branches; gentle lateral dolly.'],
 ['02','Главный фасад','01',24,8,1.7,.65,0,'1000080240.png','Slow elegant push-in and side drift, full house in frame.'],
 ['03','Навес с другой стороны','02',24,5,-1.2,.2,0,'1000080241.png','Controlled sideways reveal of the front canopy and its original columns.'],
 ['04','Боковой фасад','03',24,5,1.25,.25,0,'1000080242.png','Slow tracking shot along brick facade, natural foreground parallax.'],
 ['05','Сад и терраса','04',28,5,-1.1,.45,0,'1000080243.png','Gentle garden-side dolly revealing the terrace and seating.'],
 ['06','Range Rover','05',35,5,.65,.3,0,'1000080245.png','Smooth slider beside parked black Range Rover, retain canopy and vehicle.'],
 ['07','Шаговая дорожка','06',28,5,.3,.85,0,'1000080246.png','Slow forward dolly along stepping slabs toward the facade.'],
 ['08','Светильники и цветники','10',50,5,.32,.15,0,'1000080247.png','Close low slider past globe lights and planting.'],
 ['09','Кофе на террасе','12',50,5,.35,.12,0,'1000080251.png','Subtle close slider across outdoor table, cup and open book.'],
 ['10','Автополив','07',50,5,.35,.15,0,'1000080252.png','Low garden insert, small natural sprinkler droplets if present in reference.'],
 ['11','Финальный подъём','air',24,7,1.8,-2.2,4,'1000080254.png','Slow ascending drone reveal, entire site and roof, no invented architecture.']
];
const common='Photorealistic premium architectural film. Use the supplied true 3D animatic as camera motion and geometry reference, and the corresponding finished photograph as appearance reference. Preserve exact original house silhouette, roof pitches and edges, canopy width and supports, window positions, brick and plaster tones, black Range Rover, hardscape and planting layout. No remodeling, new windows, changing car, morphing, warping, sudden camera motion or extra objects. Natural restrained greens, clear blue sky, neutral daylight and physically plausible shadows. Only subtle breeze and natural environmental motion. No text, no people, no artificial golden tint.';
export function installIowaCinema({THREE, motion, getCamera, getControls, ready, set3D, invalidate, start, download, storageKey}){
 const panel=motion.panel,q=motion.q;
 if(!panel||panel.querySelector('[data-iowa-cinema]'))return;
 const ui=document.createElement('div');ui.dataset.iowaCinema='1';ui.style.cssText='display:grid;gap:8px;padding:12px;border:1px solid #89765a;border-radius:10px;margin:8px 0;background:#1b2221';
 ui.innerHTML='<strong>IOWA / CINEMA R1</strong><small>11 кадров · 60 с · оригинальная модель · MAGI-2</small><select data-shot></select><small data-meta></small><div class="motion-row"><button data-preview>Ракурс</button><button data-rec>Записать кадр</button></div><label>Фото-референс этого кадра<input data-photo type="file" accept="image/*"></label><button data-pack>Экспорт MAGI-2 · ZIP</button><div class="motion-row"><button data-film>Записать весь фильм · 60 с</button><button data-film-save disabled>Скачать фильм</button></div><small data-note>Запишите каждый кадр отдельно. Оригинальные камеры и промты фоторендера не меняются.</small>';
 panel.insertBefore(ui,panel.querySelector('.motion-config'));
 const u=s=>ui.querySelector(s),sel=u('[data-shot]'),meta=u('[data-meta]'),note=u('[data-note]');
 for(const s of shots){const o=document.createElement('option');o.value=s[0];o.textContent=s[0]+' · '+s[1]+' · '+s[4]+' с';sel.append(o);}
 const active=()=>shots.find(s=>s[0]===sel.value)||shots[0];let recorded=null,pending=null,film=null;
 function refresh(){const s=active();meta.textContent=s[3]+' мм · '+s[4]+' с · '+s[8];u('[data-pack]').disabled=!recorded||recorded.id!==s[0]||!motion.result;u('[data-photo]').value='';}
 sel.onchange=refresh;refresh();
 function path(s){
  const fallback=iowaEditorialCamerasR24();let saved=[];try{saved=JSON.parse(localStorage.getItem(storageKey+':media-v1')||'[]')}catch{}
  const id='iowa-archive-shot-'+s[2],c=s[2]==='air'?{position:[-16,18,20],target:[0,2,-2]}:(saved.find(v=>v.id===id)||fallback.find(v=>v.id===id));
  if(!c||!Array.isArray(c.position)||!Array.isArray(c.target))throw Error('Камера не найдена.');
  const cam=getCamera(),base=new THREE.Vector3(...c.position),target=new THREE.Vector3(...c.target),forward=target.clone().sub(base);forward.y=0;forward.normalize();const right=new THREE.Vector3(-forward.z,0,forward.x);
  const aspect=16/9,sourceAspect=cam.aspect||aspect,crop=Math.min(1,sourceAspect/aspect),fov=2*Math.atan(36/(2*aspect*s[3]*crop))*180/Math.PI;
  return [-.5,.5].map(k=>{const position=base.clone().addScaledVector(right,s[5]*k).addScaledVector(forward,s[6]*k);position.y+=s[7]*(k+.5);const tmp=new THREE.PerspectiveCamera(fov,sourceAspect,.05,500);tmp.position.copy(position);tmp.lookAt(target);return {position,rotation:tmp.quaternion.clone(),fov,focal:s[3]};});
 }
 function prepare(){
  if(motion.active||motion.stopping)throw Error('Сначала закончите текущую запись.');
  if(!ready())throw Error('Оригинальная модель Айовы ещё не загружена.');
  set3D();motion.iowaCinemaTimeline=null;const cam=getCamera(),controls=getControls(),s=active(),points=path(s);motion.points=points;motion.iowaCinemaShot=s[0];q('[data-mode]').value='path';q('[data-mode]').dispatchEvent(new Event('change'));const duration=q('[data-duration]');if(![...duration.options].some(o=>o.value===String(s[4]))){const opt=document.createElement('option');opt.value=String(s[4]);opt.textContent=String(s[4]);duration.append(opt);}duration.value=String(s[4]);q('[data-aspect]').value='landscape';
  const p=points[0];cam.position.copy(p.position);cam.quaternion.copy(p.rotation);cam.fov=p.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);controls.target.copy(cam.position).addScaledVector(cam.getWorldDirection(new THREE.Vector3()),10);controls.update();invalidate();return s;
 }
 u('[data-preview]').onclick=()=>{try{prepare();note.textContent='Стартовая точка кадра. Проверьте композицию в 3D.';}catch(e){note.textContent=e.message;}};
 u('[data-rec]').onclick=()=>{try{const s=prepare();recorded=null;pending={id:s[0],shot:s};start();if(!motion.active){pending=null;return;}note.textContent='Запись реального 3D-движения. Не переключайте вкладку.';const timer=setInterval(()=>{if(motion.active||motion.stopping)return;clearInterval(timer);if(motion.result&&pending?.id===s[0]){recorded=pending;note.textContent='Кадр записан. Добавьте соответствующий фото-референс и экспортируйте ZIP.';}pending=null;u('[data-pack]').disabled=!recorded||recorded.id!==sel.value;},250);}catch(e){note.textContent=e.message;}};
 u('[data-film]').onclick=()=>{try{prepare();recorded=null;film=null;u('[data-film-save]').disabled=true;const duration=q('[data-duration]');if(![...duration.options].some(o=>o.value==='60')){const opt=document.createElement('option');opt.value='60';opt.textContent='60';duration.append(opt);}duration.value='60';motion.iowaCinemaTimeline=shots.map(s=>({id:s[0],seconds:s[4],points:path(s)}));motion.points=motion.iowaCinemaTimeline[0].points;motion.iowaCinemaShot='film';start();if(!motion.active){motion.iowaCinemaTimeline=null;return;}note.textContent='Записывается фильм: 11 кадров, 60 секунд. Держите вкладку открытой.';const timer=setInterval(()=>{if(motion.active||motion.stopping)return;clearInterval(timer);motion.iowaCinemaTimeline=null;if(motion.result&&motion.result.duration>=59000){film=motion.result;u('[data-film-save]').disabled=false;note.textContent='Фильм записан. Проверьте его перед генерацией отдельных сцен.';}else note.textContent='Запись прервана до конца фильма. Повторите.';},250);}catch(e){motion.iowaCinemaTimeline=null;note.textContent=e.message;}};
 u('[data-film-save]').onclick=()=>{if(film)download(film.blob,'IOWA-CINEMA-60s.'+film.ext);};
 u('[data-pack]').onclick=async()=>{if(!recorded||recorded.id!==sel.value||!motion.result)return;const s=recorded.shot,r=motion.result;try{const {zipSync,strToU8}=await import('https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js');const files={};files['animatic.'+r.ext]=new Uint8Array(await r.blob.arrayBuffer());for(let i=0;i<r.stills.length;i++)if(r.stills[i])files[['start','middle','end'][i]+'.png']=new Uint8Array(await (await fetch(r.stills[i])).arrayBuffer());const ref=u('[data-photo]').files[0];if(ref)files['reference.'+(ref.type==='image/png'?'png':ref.type==='image/webp'?'webp':'jpg')]=new Uint8Array(await ref.arrayBuffer());files['camera.json']=strToU8(JSON.stringify({shot:s[0],name:s[1],lensMM:s[3],targetSeconds:s[4],actualDurationMs:r.duration,frames:r.frames,aspect:'16:9',sourceReference:s[8],camera:r.keys},null,2));files['magi-prompt.txt']=strToU8(s[9]+'\n'+common);download(new Blob([zipSync(files)],{type:'application/zip'}),'IOWA-MAGI-shot-'+s[0]+'.zip');note.textContent='Комплект кадра сформирован.';}catch(e){note.textContent='Экспорт: '+e.message;}};
 motion.open();
}
