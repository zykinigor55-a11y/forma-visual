// FORMA IOWA / ARCHITECTURAL FILM R2. Only camera and temporary light states.
import {iowaEditorialCamerasR24} from './forma-iowa-r3.js?v=24-photo-restore';
export const FILM=[
 {id:'01',name:'Появление дома',seconds:5,lens:24,light:'day',type:'slider',a:'01',side:1.8,forward:.4,refs:['1000080236.png','1000080240.png']},
 {id:'02',name:'Передний полуоблёт · фасад и навес',seconds:6,lens:24,light:'day',type:'arc',a:'01',b:'02',refs:['1000080240.png','1000080241.png']},
 {id:'03',name:'Кирпич и остекление',seconds:3,lens:50,light:'day',type:'slider',a:'08',side:.65,forward:.12,refs:['1000080243.png']},
 {id:'04',name:'Задний полуоблёт · сад и терраса',seconds:7,lens:24,light:'day',type:'arc',a:'03',b:'04',refs:['1000080242.png','1000080243.png']},
 {id:'05',name:'Кофе на террасе',seconds:3,lens:50,light:'day',type:'slider',a:'12',side:.32,forward:.10,refs:['1000080251.png']},
 {id:'06',name:'Синий час · главный фасад',seconds:6,lens:24,light:'evening',type:'slider',a:'01',side:1.2,forward:.25,refs:['Вечер · главный фасад','Вечер · соседний угол']},
 {id:'07',name:'Финал · дом и участок',seconds:5,lens:24,light:'evening',type:'rise',a:'01',refs:['Вечер · приподнятый общий вид']}
];
export const FILM_SECONDS=FILM.reduce((s,c)=>s+c.seconds,0);
const mix=(a,b,u)=>a+(b-a)*u,blend=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u)),ease=u=>u*u*(3-2*u),clip=x=>Math.max(0,Math.min(1,x));
const clone=x=>JSON.parse(JSON.stringify(x));
export function filmPose(shot,time,cams){
 const a=cams[shot.a],b=cams[shot.b],u=ease(clip(time/shot.seconds));
 if(!a)throw Error('Отсутствует камера '+shot.a);
 let position=[...a.position],target=[...a.target];
 if(shot.type==='arc'){
  if(!b)throw Error('Отсутствует конечная камера '+shot.b);
  const center=[0,0,-2],pa=a.position,pb=b.position,aa=Math.atan2(pa[0]-center[0],pa[2]-center[2]),ab=Math.atan2(pb[0]-center[0],pb[2]-center[2]);
  const delta=Math.atan2(Math.sin(ab-aa),Math.cos(ab-aa)),theta=aa+delta*u,ra=Math.hypot(pa[0]-center[0],pa[2]-center[2]),rb=Math.hypot(pb[0]-center[0],pb[2]-center[2]),radius=mix(ra,rb,u);
  position=[center[0]+radius*Math.sin(theta),mix(pa[1],pb[1],u)+.25*Math.sin(Math.PI*u),center[2]+radius*Math.cos(theta)];
  target=blend(a.target,b.target,u);
 }else if(shot.type==='rise'){
  position=blend(a.position,[-12,11.5,29],u);target=blend(a.target,[0,2.4,-2],u);
 }else{
  const dx=target[0]-position[0],dz=target[2]-position[2],d=Math.hypot(dx,dz)||1,k=u-.5;
  position[0]+=(-dz/d*shot.side+dx/d*shot.forward)*k;
  position[2]+=(dx/d*shot.side+dz/d*shot.forward)*k;
 }
 return {position,target,lens:shot.lens};
}
export function locateFilm(t){let left=Math.max(0,Math.min(FILM_SECONDS,t));for(const shot of FILM){if(left<shot.seconds||shot===FILM[FILM.length-1])return {shot,time:Math.min(shot.seconds,left)};left-=shot.seconds;}}
export function installIowaFilm({THREE,motion,getCamera,getControls,ready,set3D,invalidate,start,download,storageKey,snapshot,restore}){
 if(!motion?.panel||motion.panel.querySelector('[data-iowa-film]'))return;
 const ui=document.createElement('section');ui.dataset.iowaFilm='1';ui.style.cssText='display:grid;gap:8px;padding:12px;border:1px solid #89765a;border-radius:10px;margin:8px 0;background:#1b2221';
 ui.innerHTML='<strong style="font-size:17px">IOWA / ARCHITECTURAL FILM R2</strong><small>Лето → синий час · 7 планов · 35 секунд</small><select data-film-shot></select><small data-film-info></small><div class="motion-row"><button data-film-first>Начало кадра</button><button data-film-last>Конец кадра</button></div><button data-film-match>Дневной дубль вечернего ракурса</button><div class="motion-row"><button data-film-single>Записать план</button><button data-film-all class="primary">Записать фильм 35 с</button></div><div class="motion-row"><button data-film-download disabled>Скачать видео</button><button data-film-json>Камеры JSON</button></div><small data-film-status role="status">Оригинальная сцена. Генерация AI не запускается.</small>';
 motion.panel.insertBefore(ui,motion.panel.querySelector('.motion-config'));
 const q=s=>ui.querySelector(s),sel=q('[data-film-shot]'),mq=motion.q,msg=s=>q('[data-film-status]').textContent=s;
 let elapsed=0;for(const shot of FILM){const option=document.createElement('option');option.value=shot.id;option.textContent=shot.id+' · '+shot.name+' · '+elapsed+'–'+(elapsed+shot.seconds)+' с';sel.append(option);elapsed+=shot.seconds;}
 const selected=()=>FILM.find(s=>s.id===sel.value)||FILM[0];
 const getCams=()=>{const saved=(()=>{try{return JSON.parse(localStorage.getItem(storageKey+':media-v1')||'[]')}catch{return []}})();const defaults=iowaEditorialCamerasR24();const out={};for(const c of defaults){const n=c.id.split('-').pop(),existing=Array.isArray(saved)?saved.find(x=>x.id===c.id):null;out[n]=existing?.position?.length===3&&existing?.target?.length===3?existing:c;}return out;};
 function refresh(){const s=selected();q('[data-film-info]').textContent=s.lens+' мм · '+s.seconds+' с · '+(s.light==='day'?'Летний день':'Синий час')+' · '+s.refs.join(' / ');q('[data-film-match]').hidden=s.light!=='evening';}
 sel.onchange=refresh;refresh();
 let lastResult=null,backup=null;
 function ensure(){if(motion.active||motion.stopping)throw Error('Сначала закончите запись.');if(!ready())throw Error('Оригинальная модель ещё загружается.');set3D();}
 function pose3(p){
  const cam=getCamera(),asp=cam.aspect||16/9,crop=Math.min(1,asp/(16/9)),fov=2*Math.atan(36/(2*(16/9)*p.lens*crop))*180/Math.PI;
  const tmp=new THREE.PerspectiveCamera(fov,asp,.05,500);tmp.position.fromArray(p.position);tmp.lookAt(new THREE.Vector3(...p.target));
  return {position:tmp.position.clone(),rotation:tmp.quaternion.clone(),fov,focal:p.lens,target:p.target};
 }
 function light(cams,phase,p){const base=clone(cams[phase==='evening'?'09':'01']);if(!base?.atmosphere)throw Error('Нет настроек освещения');const v=pose3(p);restore({...base,id:'iowa-film-preview',iowaSavedShot:'iowa-film-preview',position:p.position,target:p.target,lens:p.lens,fov:v.fov,zoom:1,twoPoint:false,fitHouse:false,photoOptics:{lens:p.lens,aperture:8,focus:Math.hypot(...p.position.map((x,i)=>x-p.target[i])),ev:0,verticals:false}});}
 function preview(end,dayOverride=false){try{ensure();const cams=getCams(),s=selected(),p=filmPose(s,end?s.seconds:0,cams);light(cams,dayOverride?'day':s.light,p);invalidate();msg('Камера '+s.id+' · '+(end?'конец':'начало')+(dayOverride?' · дневной дубль':'')+'. Можно закрыть MOTION и сделать обычный фоторендер.');}catch(e){msg(e.message)}}
 q('[data-film-first]').onclick=()=>preview(false);q('[data-film-last]').onclick=()=>preview(true);q('[data-film-match]').onclick=()=>preview(false,true);
 const busy=on=>{for(const el of ui.querySelectorAll('button,select'))el.disabled=on; if(!on)q('[data-film-download]').disabled=!lastResult;};
 function record(all){try{ensure();const cams=getCams(),single=selected(),seconds=all?FILM_SECONDS:single.seconds,at=t=>all?locateFilm(t):{shot:single,time:Math.min(single.seconds,t)};
  backup=snapshot();let phase=null;
  const step=t=>{const {shot,time}=at(t),p=filmPose(shot,time,cams);if(shot.light!==phase){light(cams,shot.light,p);phase=shot.light;getControls().enabled=false;}return pose3(p);};
  const first=at(0),p=filmPose(first.shot,0,cams);light(cams,first.shot.light,p);phase=first.shot.light;
  motion.iowaCinemaTimeline=null;motion.iowaOrbitPose=step;motion.iowaCinemaShot=all?'film-r2':single.id;motion.points=[pose3(p),pose3(filmPose(at(seconds).shot,at(seconds).time,cams))];
  mq('[data-mode]').value='path';mq('[data-mode]').dispatchEvent(new Event('change'));const d=mq('[data-duration]');if(![...d.options].some(o=>o.value===String(seconds))){const o=document.createElement('option');o.value=String(seconds);o.textContent=String(seconds);d.append(o);}d.value=String(seconds);mq('[data-aspect]').value='landscape';
  lastResult=null;start();if(!motion.active){motion.iowaOrbitPose=null;restore(backup);backup=null;msg('Запись не запущена. Проверьте сообщение MOTION.');return;}
  busy(true);msg(all?'Запись 35-секундного фильма из 3D. Не сворачивайте вкладку.':'Запись плана '+single.id+' из 3D.');
  const timer=setInterval(()=>{if(motion.active||motion.stopping)return;clearInterval(timer);motion.iowaOrbitPose=null;motion.iowaCinemaShot=null;if(motion.result?.duration>=seconds*1000-500){lastResult={...motion.result,name:all?'IOWA-ARCHITECTURAL-FILM-35s':'IOWA-FILM-SHOT-'+single.id};msg('Видео записано. Фактическая частота: '+(motion.result.frames/(motion.result.duration/1000)).toFixed(1)+' кадр/с. Проверьте композицию и плавность.');}else msg('Запись прервана или не завершена.');try{if(backup)restore(backup);}catch(e){msg('Не удалось вернуть прежний вид: '+e.message);}backup=null;busy(false);},200);
 }catch(e){motion.iowaOrbitPose=null;motion.iowaCinemaShot=null;try{if(backup)restore(backup)}catch{}backup=null;busy(false);msg(e.message);}}
 q('[data-film-single]').onclick=()=>record(false);q('[data-film-all]').onclick=()=>record(true);
 q('[data-film-download]').onclick=()=>{if(lastResult)download(lastResult.blob,lastResult.name+'.'+lastResult.ext);};
 q('[data-film-json]').onclick=()=>{try{const cams=getCams(),frames=Array.from({length:FILM_SECONDS*24},(_,i)=>{const t=i/24,{shot,time}=locateFilm(t);return {frame:i,time:t,shot:shot.id,light:shot.light,...filmPose(shot,time,cams)};});download(new Blob([JSON.stringify({duration:FILM_SECONDS,fps:24,aspect:'16:9',shots:FILM,frames},null,2)],{type:'application/json'}),'IOWA-film-r2-cameras.json');msg('Экспортирована траектория всех 840 кадров.');}catch(e){msg(e.message)}};
 motion.open();
}
