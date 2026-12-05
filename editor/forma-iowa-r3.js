// IOWA R4: 5 full-house and 5 detail shots at 1m; keep R3 landscape migration.
export const IOWA_ID='iowa-premium-garden-r1';
const solar={azimuth:236,elevation:37,strength:1.28,softness:1.65};
const ambient={globalFill:32,clouds:18,cloudDensity:22};
const atmosphere={time:'day',season:'summer',weather:'sunny',effects:{rainIntensity:0,surfaceWetness:0,puddles:0,rainMist:0,snowfall:0},interior:{lightsEnabled:false,autoWeather:false}};
export function iowaCameras(){return [
 ["Главный · дом целиком",[13,1,22.5],[-0.77,3.94,-1.4],42],
 ["Парадный фасад · дом целиком",[2.8,1,22.5],[0.59,3.91,-1.89],35],
 ["Левый фасад · дом целиком",[-17,1,19.5],[1.6,4.5,-0.33],30],
 ["Правый фасад со стороны сада · дом целиком",[16,1,-22.5],[-1.64,4.88,-3.79],28],
 ["Приватный сад · дом целиком",[-14,1,-22.5],[2.33,4.67,-4.17],29],
 ["Шаговые плиты и вход",[-3.2,1,21.2],[-3.2,1.7,10],35],
 ["Навес и входная группа",[6.8,1,13.8],[2.5,2.2,6.8],35],
 ["Чёрный светильник · крупный план",[11.1,1,9.5],[10.03,0.46,7.1],65],
 ["Гортензии и кирпич · крупный план",[-10.1,1,1.7],[-7.55,0.72,-0.98],58],
 ["Автополив и сад · крупный план",[14.5,1,14.7],[11.9,0.55,11.5],50]
 ].map(([name,position,target,lens],i)=>({id:'iowa-camera-'+String(i+1).padStart(2,'0'),name:String(i+1).padStart(2,'0')+' · '+name,position,target,lens,fov:360/Math.PI*Math.atan(18/(16/9*lens)),zoom:1,aspect:'16:9',twoPoint:true,atmosphere:structuredClone(atmosphere),solar:{...solar},ambient:{...ambient},exposure:1}))}
export function iowaAdditions(){
 const arr=[];const add=(catalogId,x,y,height,diameter,extra={})=>arr.push({id:'iowa-r3-'+arr.length,catalogId,x,y,height,diameter,rotation:arr.length*37%360,...extra});
 // Keep the walking routes and driveway open; plant outside imported footprint.
 const species=[['boxwood',.57,.78],['juniper',.32,1.02],['hydrangea',.85,1.12],['pennisetum',.65,.69],['spirea',.59,.82],['willow-nana',.72,.96]];
 for(let i=0;i<15;i++){const [s,h,d]=species[i%6];add(s,12.05+(i%3)*.20,11.1+i*1.49,h,d);}
 for(let i=0;i<14;i++){const [s,h,d]=species[(i+2)%6];add(s,27.35,11.7+i*1.52,h*.86,Math.min(.86,d));}
 for(let i=0;i<7;i++){const [s,h,d]=species[(i+4)%6];add(s,14.6+i*1.65,7.9,h,d);}
 for(const [s,x,y,h,d] of [['hydrangea',14.25,35.8,.95,1.2],['boxwood',14.5,37.1,.62,.9],['juniper',18.4,35.9,.34,1.05],['pennisetum',18.6,37.1,.65,.75],['spirea',27.25,35.6,.68,.86],['hydrangea',28.0,36.8,.95,1.2]])add(s,x,y,h,d);
 const light=(s,x,y,h,d)=>add(s,x,y,h,d,{brightness:1.2,kelvin:2700});
 for(const y of [36.9,42.1,46.6])light('garden-lantern',18.15,y,1.03,.205);
 for(const y of [12.7,19.0,25.4,31.1])light('square-bollard',30.03,y,.82,.145);
 for(const y of [13.1,19.8,26.5,32.6])light('spike-spot',12.85,y,.39,.13);
 for(const x of [15.1,20.0,25.1])light('low-post',x,8.75,.72,.205);
 light('spike-spot',27.1,16.1,.39,.13);light('spike-spot',27.1,28.4,.39,.13);
 return arr;
}
export function upgradeIowa(project){
 if(!project||!Array.isArray(project.objects)||project.site?.width!==40||project.site?.height!==48||!project.house?.modelKey)return false;
 const existing=new Set(project.objects.map(o=>o.id));
 const additions=iowaAdditions().filter(o=>!existing.has(o.id));
 if(additions.length)project.objects.push(...additions);
 return true;
}
export function restoreIowaLocal(pid,project,key,storage=localStorage){
 if(pid!==IOWA_ID||!project?.house?.modelKey)return false;
 const marker=key+':iowa-r3';const cameraMarker=key+':iowa-camera-r4';const ck=key+':media-v1';
 let old=[];try{old=JSON.parse(storage.getItem(ck)||'[]')}catch{}if(!Array.isArray(old))old=[];
 const missing=!old.some(c=>Array.isArray(c?.position)&&Array.isArray(c?.target));
 if(!storage.getItem(marker)){
  if(!upgradeIowa(project))return false;
  storage.setItem(key+':backup-before-iowa-r3',storage.getItem(key)||'null');
  storage.setItem(key,JSON.stringify(project));
  const custom=old.filter(c=>c?.id&&!String(c.id).startsWith('iowa-camera-')&&Array.isArray(c.position)&&Array.isArray(c.target));
  storage.setItem(ck,JSON.stringify([...iowaCameras(),...custom].slice(0,30)));
  storage.setItem(marker,'1');
  storage.setItem(key+':saved-view-r36',JSON.stringify(iowaCameras()[0]));storage.setItem(cameraMarker,'1');return true;
 }
 if(!storage.getItem(cameraMarker)||missing){
  if(old.length&&!storage.getItem(cameraMarker))storage.setItem(ck+':backup-before-r4',JSON.stringify(old));
  const custom=old.filter(c=>c?.id&&!String(c.id).startsWith('iowa-camera-')&&Array.isArray(c.position)&&Array.isArray(c.target));
  storage.setItem(ck,JSON.stringify([...iowaCameras(),...custom].slice(0,30)));
  storage.setItem(key+':saved-view-r36',JSON.stringify(iowaCameras()[0]));storage.setItem(cameraMarker,'1');
 }
 return true;
}
