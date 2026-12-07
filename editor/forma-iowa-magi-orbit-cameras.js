// IOWA / MAGI-2: immutable keyframe poses sampled from IOWA_orbit_camera_35s.json at 24 fps.
const FRAMES=[
 ['01',0,'Старт · передний угол',[-12.188143077363712,2,20.673274548145287],[0,3.1,-1.8]],
 ['02',78,'Фронтальный фасад',[-0.05246271724271104,2.221417600113824,24.699931061420195],[0,3.1,-1.8]],
 ['03',259,'Правый фасад',[22.999979714996485,3.512130959114146,-1.7648047218627088],[0,3,-1.8]],
 ['04',288,'Стык 12 с · задний правый угол',[22.431568867727812,3.6393501805054145,-7.655120439898917],[0,3,-1.8]],
 ['05',453,'Задний фасад и терраса',[0.0006789051535102538,3.6574905960648145,-28.29999998845541],[0,3,-1.8]],
 ['06',576,'Стык 24 с · задний левый угол',[-19.797963363167675,3.923002159827214,-15.28785031409462],[0,3,-1.8]],
 ['07',638,'Левый фасад',[-22.999923636458185,4.650186117055079,-1.8682872502043693],[0,3,-1.8]],
 ['08',839,'Финал · крыша и участок',[-5.291780512771167,17.91258447820491,32.532492033731586],[0,1.6093656832578949,-1.8]]
];
export const isMagiOrbitCamera=c=>/^iowa-magi-orbit-0[1-8]$/.test(c?.id||'');
export function seedMagiOrbitCameras(project,key,defaults,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48)return 0;
 const ck=key+':media-v1';let items;try{items=JSON.parse(storage.getItem(ck)||'null');}catch{return 0}
 if(!Array.isArray(items)||!items.length)items=defaults();
 if(!Array.isArray(items))return 0;
 const base=items.find(c=>c.id==='iowa-archive-shot-01')||defaults().find(c=>c.id==='iowa-archive-shot-01');
 if(!base)return 0;
 const added=[];for(const [n,frame,label,position,target] of FRAMES){
  const id='iowa-magi-orbit-'+n;if(items.some(c=>c.id===id))continue;
  if(items.length+added.length>=50)break;
  const t=frame/24,seconds=t.toFixed(2).replace('.',',');
  added.push({...JSON.parse(JSON.stringify(base)),id,name:'MAGI-2 · '+n+' · '+label+' · '+seconds+' с',group:'MAGI-2 · Облёт',orbitFrame:frame,orbitTime:t,iowaSavedShot:id,position:[...position],target:[...target],lens:24,fov:360/Math.PI*Math.atan(18/(16/9*24)),zoom:1,aspect:'16:9',twoPoint:false,fitHouse:false,irrigation:false,photoOptics:{lens:24,aperture:8,focus:Math.hypot(...position.map((x,i)=>x-target[i])),ev:0,verticals:false},thumb:null});
 }
 if(added.length)storage.setItem(ck,JSON.stringify([...added,...items]));
 return added.length;
}
