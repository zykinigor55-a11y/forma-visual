// IOWA R3: isolated upgrade, no geometry/material changes.
export const IOWA_ID='iowa-premium-garden-r1';
const solar={azimuth:236,elevation:37,strength:1.28,softness:1.65};
const ambient={globalFill:32,clouds:18,cloudDensity:22};
const atmosphere={time:'day',season:'summer',weather:'sunny',effects:{rainIntensity:0,surfaceWetness:0,puddles:0,rainMist:0,snowfall:0},interior:{lightsEnabled:false,autoWeather:false}};
export function iowaCameras(){return [
 ['Главный кадр · через листву',[-11.7,1.65,19.7],[0,3.8,0],30],
 ['Парадный фасад',[10.6,1.65,20.1],[1.5,3.6,.8],32],
 ['Боковой фасад и сад',[17,1.7,5],[1.2,3.5,-3.2],28],
 ['Приватный сад',[-11.8,1.7,-19],[-.8,3.5,-7.4],30],
 ['Въезд и кирпичные столбы',[7,1.55,21.5],[3.6,2.5,4],35],
 ['Шаговые плиты',[8.9,.78,10.4],[7.7,1.7,-2.7],35],
 ['Навес и вход',[8.8,1.58,14.2],[3.4,2.2,6.8],35],
 ['Чёрный светильник · макро',[8.5,.55,7.2],[7.65,.42,6.5],65],
 ['Посадки у отмостки · макро',[-9.6,.7,1.4],[-7.7,.55,.1],65],
 ['Участок · высокий диагональный',[-25,27,28],[0,1,-2],30]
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
 const marker=key+':iowa-r3';const ck=key+':media-v1';
 let old=[];try{old=JSON.parse(storage.getItem(ck)||'[]')}catch{}if(!Array.isArray(old))old=[];
 const missing=!old.some(c=>Array.isArray(c?.position)&&Array.isArray(c?.target));
 if(!storage.getItem(marker)){
  if(!upgradeIowa(project))return false;
  storage.setItem(key+':backup-before-iowa-r3',storage.getItem(key)||'null');
  storage.setItem(key,JSON.stringify(project));
  const custom=old.filter(c=>c?.id&&!String(c.id).startsWith('iowa-camera-')&&Array.isArray(c.position)&&Array.isArray(c.target));
  storage.setItem(ck,JSON.stringify([...iowaCameras(),...custom].slice(0,30)));
  storage.setItem(marker,'1');return true;
 }
 if(missing)storage.setItem(ck,JSON.stringify(iowaCameras()));
 return true;
}
