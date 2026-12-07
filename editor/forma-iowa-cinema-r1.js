// FORMA IOWA CINEMA R1. Uses the actual loaded Iowa model and existing MOTION recorder.
import {iowaEditorialCamerasR24} from './forma-iowa-r3.js?v=24-photo-restore';
const shots=[
 ['01','Открытие через берёзу','01',24,3,1.1,.35,0,'1000080236.png','Reveal the house from behind foreground birch branches; gentle lateral dolly.'],
 ['02','Главный фасад','01',24,4,1.7,.65,0,'1000080240.png','Slow elegant push-in and side drift, full house in frame.'],
 ['03','Навес с другой стороны','02',24,3,-1.2,.2,0,'1000080241.png','Controlled sideways reveal of the front canopy and its original columns.'],
 ['04','Боковой фасад','03',24,3,1.25,.25,0,'1000080242.png','Slow tracking shot along brick facade, natural foreground parallax.'],
 ['05','Сад и терраса','04',28,3,-1.1,.45,0,'1000080243.png','Gentle garden-side dolly revealing the terrace and seating.'],
 ['06','Range Rover','05',35,3,.65,.3,0,'1000080245.png','Smooth slider beside parked black Range Rover, retain canopy and vehicle.'],
 ['07','Шаговая дорожка','06',28,3,.3,.85,0,'1000080246.png','Slow forward dolly along stepping slabs toward the facade.'],
 ['08','Светильники и цветники','10',50,2,.32,.15,0,'1000080247.png','Close low slider past globe lights and planting.'],
 ['09','Кофе на террасе','12',50,3,.35,.12,0,'1000080251.png','Subtle close slider across outdoor table, cup and open book.'],
 ['10','Автополив','07',50,3,.35,.15,0,'1000080252.png','Low garden insert, small natural sprinkler droplets if present in reference.'],
 ['11','Финальный подъём','air',24,5,1.8,-2.2,4,'1000080254.png','Slow ascending drone reveal, entire site and roof, no invented architecture.']
];
const common='Photorealistic premium architectural film. Use the supplied true 3D animatic as camera motion and geometry reference, and the corresponding finished photograph as appearance reference. Preserve exact original house silhouette, roof pitches and edges, canopy width and supports, window positions, brick and plaster tones, black Range Rover, hardscape and planting layout. No remodeling, new windows, changing car, morphing, warping, sudden camera motion or extra objects. Natural restrained greens, clear blue sky, neutral daylight and physically plausible shadows. Only subtle breeze and natural environmental motion. No text, no people, no artificial golden tint.';
export function installIowaCinema({THREE, motion, getCamera, getControls, ready, set3D, invalidate, start, download, storageKey}){
 const panel=motion.panel,q=motion.q;
 if(!panel||panel.querySelector('[data-iowa-cinema]'))return;
 const ui=document.createElement('div');ui.dataset.iowaCinema='1';ui.style.cssText='display:grid;gap:8px;padding:12px;border:1px solid #89765a;border-radius:10px;margin:8px 0;background:#1b2221';
 ui.innerHTML='<strong>IOWA / CINEMA R1</strong><small>Облёт 360° · 35 с · 24 мм · без AI</small><select data-shot></select><small data-meta></small><div class="motion-row"><button data-preview>Ракурс</button><button data-rec>Записать кадр</button></div><label>Фото-референс этого кадра<input data-photo type="file" accept="image/*"></label><button data-pack>Экспорт MAGI-2 · ZIP</button><div class="motion-row"><button data-film>Записать облёт · 35 с</button><button data-film-save disabled>Скачать фильм</button></div><small data-note>Запишите каждый кадр отдельно. Оригинальные камеры и промты фоторендера не меняются.</small>';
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
 function orbitPose(t){
  const T=[0,4,9,15,21,27,31,35], A=[-32,8,70,135,205,275,328,350], H=[2,2.3,3.3,3.8,3.6,4.8,10.5,18], R=[1,1,1,1,1,1,1.04,1.32], Y=[3.1,3.1,3,3,3,3,2.4,1.6];
  const interp=v=>{const h=T.slice(1).map((x,i)=>x-T[i]),d=h.map((x,i)=>(v[i+1]-v[i])/x),m=Array(v.length).fill(0);for(let j=1;j<v.length-1;j++){if(d[j-1]*d[j]>0){const w1=2*h[j]+h[j-1],w2=h[j]+2*h[j-1];m[j]=(w1+w2)/(w1/d[j-1]+w2/d[j]);}}const edge=(h0,h1,d0,d1)=>{let z=((2*h0+h1)*d0-h0*d1)/(h0+h1);if(Math.sign(z)!==Math.sign(d0))z=0;else if(Math.sign(d0)!==Math.sign(d1)&&Math.abs(z)>3*Math.abs(d0))z=3*d0;return z;};m[0]=edge(h[0],h[1],d[0],d[1]);m[7]=edge(h[6],h[5],d[6],d[5]);let j=0;while(j<6&&t>T[j+1])j++;const u=THREE.MathUtils.clamp((t-T[j])/h[j],0,1),u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*v[j]+(u3-2*u2+u)*h[j]*m[j]+(-2*u3+3*u2)*v[j+1]+(u3-u2)*h[j]*m[j+1];};
  const ang=interp(A)*Math.PI/180,rad=interp(R),position=new THREE.Vector3(23*rad*Math.sin(ang),interp(H),-1.8+26.5*rad*Math.cos(ang)),target=new THREE.Vector3(0,interp(Y),-1.8),cam=getCamera(),asp=cam.aspect||16/9,crop=Math.min(1,asp/(16/9)),fov=2*Math.atan(36/(2*(16/9)*24*crop))*180/Math.PI,tmp=new THREE.PerspectiveCamera(fov,asp,.05,500);tmp.position.copy(position);tmp.lookAt(target);return {position,rotation:tmp.quaternion.clone(),fov,focal:24};
 }
 function prepare(){
  if(motion.active||motion.stopping)throw Error('Сначала закончите текущую запись.');
  if(!ready())throw Error('Оригинальная модель Айовы ещё не загружена.');
  set3D();motion.iowaCinemaTimeline=null;motion.iowaOrbitPose=null;const cam=getCamera(),controls=getControls(),s=active(),points=path(s);motion.points=points;motion.iowaCinemaShot=s[0];q('[data-mode]').value='path';q('[data-mode]').dispatchEvent(new Event('change'));const duration=q('[data-duration]');if(![...duration.options].some(o=>o.value===String(s[4]))){const opt=document.createElement('option');opt.value=String(s[4]);opt.textContent=String(s[4]);duration.append(opt);}duration.value=String(s[4]);q('[data-aspect]').value='landscape';
  const p=points[0];cam.position.copy(p.position);cam.quaternion.copy(p.rotation);cam.fov=p.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);controls.target.copy(cam.position).addScaledVector(cam.getWorldDirection(new THREE.Vector3()),10);controls.update();invalidate();return s;
 }
 u('[data-preview]').onclick=()=>{try{prepare();note.textContent='Стартовая точка кадра. Проверьте композицию в 3D.';}catch(e){note.textContent=e.message;}};
 u('[data-rec]').onclick=()=>{try{const s=prepare();recorded=null;pending={id:s[0],shot:s};start();if(!motion.active){pending=null;return;}note.textContent='Запись реального 3D-движения. Не переключайте вкладку.';const timer=setInterval(()=>{if(motion.active||motion.stopping)return;clearInterval(timer);if(motion.result&&pending?.id===s[0]){recorded=pending;note.textContent='Кадр записан. Добавьте соответствующий фото-референс и экспортируйте ZIP.';}pending=null;u('[data-pack]').disabled=!recorded||recorded.id!==sel.value;},250);}catch(e){note.textContent=e.message;}};
 u('[data-film]').onclick=()=>{try{prepare();recorded=null;film=null;u('[data-film-save]').disabled=true;const duration=q('[data-duration]');if(![...duration.options].some(o=>o.value==='35')){const opt=document.createElement('option');opt.value='35';opt.textContent='35';duration.append(opt);}duration.value='35';motion.iowaOrbitPose=orbitPose;motion.points=[orbitPose(0),orbitPose(35)];motion.iowaCinemaShot='orbit';start();if(!motion.active){motion.iowaCinemaTimeline=null;motion.iowaOrbitPose=null;return;}note.textContent='Записывается непрерывный 360° облёт, 35 секунд. Держите вкладку открытой.';const timer=setInterval(()=>{if(motion.active||motion.stopping)return;clearInterval(timer);motion.iowaCinemaTimeline=null;motion.iowaOrbitPose=null;if(motion.result&&motion.result.duration>=34000){film=motion.result;u('[data-film-save]').disabled=false;note.textContent='Фильм записан. Проверьте его перед генерацией отдельных сцен.';}else note.textContent='Запись прервана до конца фильма. Повторите.';},250);}catch(e){motion.iowaCinemaTimeline=null;motion.iowaOrbitPose=null;note.textContent=e.message;}};
 u('[data-film-save]').onclick=()=>{if(film)download(film.blob,'IOWA-CINEMA-35s.'+film.ext);};
 u('[data-pack]').onclick=async()=>{if(!recorded||recorded.id!==sel.value||!motion.result)return;const s=recorded.shot,r=motion.result;try{const {zipSync,strToU8}=await import('https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js');const files={};files['animatic.'+r.ext]=new Uint8Array(await r.blob.arrayBuffer());for(let i=0;i<r.stills.length;i++)if(r.stills[i])files[['start','middle','end'][i]+'.png']=new Uint8Array(await (await fetch(r.stills[i])).arrayBuffer());const ref=u('[data-photo]').files[0];if(ref)files['reference.'+(ref.type==='image/png'?'png':ref.type==='image/webp'?'webp':'jpg')]=new Uint8Array(await ref.arrayBuffer());files['camera.json']=strToU8(JSON.stringify({shot:s[0],name:s[1],lensMM:s[3],targetSeconds:s[4],actualDurationMs:r.duration,frames:r.frames,aspect:'16:9',sourceReference:s[8],camera:r.keys},null,2));files['magi-prompt.txt']=strToU8(s[9]+'\n'+common);download(new Blob([zipSync(files)],{type:'application/zip'}),'IOWA-MAGI-shot-'+s[0]+'.zip');note.textContent='Комплект кадра сформирован.';}catch(e){note.textContent='Экспорт: '+e.message;}};
 motion.open();
}
