// IOWA R4: 5 full-house and 5 detail shots at 1m; keep R3 landscape migration.
export const IOWA_ID='iowa-premium-garden-r1';
const solar={azimuth:39,elevation:29,strength:1.10,softness:1.65};
const ambient={globalFill:30,clouds:15,cloudDensity:15};
const atmosphere={time:'day',season:'summer',weather:'sunny',effects:{rainIntensity:0,surfaceWetness:0,puddles:0,rainMist:0,snowfall:0},interior:{lightsEnabled:false,autoWeather:false}};
export function iowaCameras(){return [
 ["Главный · дом и автомобиль целиком",[9.0,1.25,23.0],[0,2.55,-1.2],28],
 ["Парадный фасад · дом целиком",[-1.64,1,20.03],[2.7,2.97,-1.63],26.5],
 ["Левый фасад · дом целиком",[-15.92,1,18.48],[1.85,2.38,-.48],28.8],
 ["Правый фасад со стороны сада · дом целиком",[15.92,1,-20.56],[-1.77,3.4,-3.49],26.5],
 ["Приватный сад · дом целиком",[-14.1,1,-20.46],[2.41,3.78,-3.99],27.2],
 ["Шаговые плиты и вход",[-3.2,1,21.2],[-3.2,1.7,10],35],
 ["Автомобиль целиком · три четверти",[10.1,1.25,22.8],[3.25,1.05,15.7],40],
 ["Чёрный светильник · крупный план",[11.1,1,9.5],[10.03,0.46,7.1],65],
 ["Гортензии и кирпич · крупный план",[-10.1,1,1.7],[-7.55,0.72,-0.98],58],
 ["Автополив и сад · крупный план",[14.5,1,14.7],[11.9,0.55,11.5],50]
 ].map(([name,position,target,lens],i)=>({id:'iowa-camera-'+String(i+1).padStart(2,'0'),name:String(i+1).padStart(2,'0')+' · '+name,position,target,lens,fov:360/Math.PI*Math.atan(18/(16/9*lens)),zoom:1,aspect:'16:9',twoPoint:true,atmosphere:structuredClone(atmosphere),solar:{...solar},ambient:{...ambient},exposure:.93}))}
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
 const marker=key+':iowa-r3';const cameraMarker=key+':iowa-camera-r8';const ck=key+':media-v1';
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
  if(old.length&&!storage.getItem(cameraMarker))storage.setItem(ck+':backup-before-r8',JSON.stringify(old));
  const custom=old.filter(c=>c?.id&&!String(c.id).startsWith('iowa-camera-')&&Array.isArray(c.position)&&Array.isArray(c.target));
  storage.setItem(ck,JSON.stringify([...iowaCameras(),...custom].slice(0,30)));
  storage.setItem(key+':saved-view-r36',JSON.stringify(iowaCameras()[0]));storage.setItem(cameraMarker,'1');
 }
 return true;
}

export function enrichIowaGarden(project,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(project.objects))return 0;
 const editorialMarker=key+':iowa-editorial-frame-r9';
 if(!storage.getItem(editorialMarker)){
  storage.setItem(key+':backup-before-editorial-frame-r9',JSON.stringify(project));
  for(const [id,x,y,h,d,rotation] of [['left',14.0,44.0,10.6,10.2,0],['right',34.0,43.0,11.1,10.0,180]]){
   if(!project.objects.some(o=>o.id==='iowa-editorial-oak-'+id||Number(o.height)>4&&Math.hypot(o.x-x,o.y-y)<2.3))project.objects.push({id:'iowa-editorial-oak-'+id,catalogId:'oak',x,y,height:h,diameter:d,rotation});
  }
  storage.setItem(key,JSON.stringify(project));storage.setItem(editorialMarker,'1');
 }
 const frameMarker=key+':iowa-frame-r8';
 if(!storage.getItem(frameMarker)){
  const frameTrees=[['oak',12.5,41.5,12.8,8.0],['maple',33.8,36.5,12.2,8.3]];
  for(const [catalogId,x,y,height,diameter] of frameTrees){if(!project.objects.some(o=>Number(o.height)>4&&Math.hypot(o.x-x,o.y-y)<2.6))project.objects.push({id:'iowa-frame-r8-'+catalogId,catalogId,x,y,height,diameter,rotation:catalogId==='oak'?62:149});}
  storage.setItem(key,JSON.stringify(project));storage.setItem(frameMarker,'1');
 }
 const marker=key+':iowa-garden-r6';if(storage.getItem(marker))return 0;
 const existing=project.objects,added=[];
 const species=[['hydrangea',.95,1.18],['boxwood',.72,.85],['spirea',.69,.93],['pennisetum',.76,.78],['willow-nana',.8,1.05],['juniper',.43,1.1],['fern-02',.52,.75]];
 const trees=[['oak',2.9,46.1,14.5,8.1],['maple',37.4,46.1,12,6.5],['birch',2.8,20.2,14,6.4],['linden',37.2,19.1,13,7.2],['maple',3.3,3.0,10.5,6.0],['oak',37.3,3.7,13.5,7.5]];
 for(const [catalogId,x,y,height,diameter] of trees){if(!existing.some(o=>Number(o.height)>4&&Math.hypot(o.x-x,o.y-y)<3.2))added.push({id:'iowa-r6-tree-'+added.length,catalogId,x,y,height,diameter,rotation:37*added.length%360})}
 const centers=[[5.7,44.5],[10,45],[32,44.6],[36.4,45.3],[7.5,40.4],[33.3,39.7],[8,28.5],[33.5,28.5],[7.8,15],[34,13.2],[4.7,5.4],[24.8,4.6],[3.4,20.7],[37.0,19.2],[4.0,33.9],[36.8,33.0],[10.4,36.7],[30.8,36.9]];
 for(let k=0;k<centers.length;k++){const [cx,cy]=centers[k];for(let j=0;j<7;j++){const a=j*2.399963+k*.53,r=.65+Math.sqrt(j)*.52,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;const [catalogId,h,d]=species[(j+k*3)%species.length];const diameter=d*(.86+.08*((j+k)%4));if(x<.7||x>39.3||y<.7||y>47.3)continue;if(x>12.2&&x<27.5&&y>8.6&&y<35.7)continue;if(y>34.2&&x>15.6&&x<26.9)continue;if(x>27.8&&x<30&&y>11&&y<35)continue;if(y<8.7&&y>4.7&&x>10.2&&x<18.4)continue;if([...existing,...added].some(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)&&!o.points&&Math.hypot(o.x-x,o.y-y)<(Number(o.height)>4?.5:Math.max(.54,diameter*.47+(Number(o.diameter)||.3)*.35))))continue;added.push({id:'iowa-r6-shrub-'+k+'-'+j,catalogId,x:Math.round(x*100)/100,y:Math.round(y*100)/100,height:h*(.85+.08*((j+k)%4)),diameter,rotation:(k*31+j*53)%360,variant:1+(j%3)})}}
 const ids=new Set(existing.map(o=>o.id));const fresh=added.filter(o=>!ids.has(o.id));existing.push(...fresh);storage.setItem(key,JSON.stringify(project));storage.setItem(marker,'1');return fresh.length;
}

// Existing FORMA photographic horizon geometry, same distances as House11; deciduous only.
export function seedIowaPanorama(project,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1')return false;
 const marker=key+':iowa-panorama-r7';if(storage.getItem(marker))return false;
 const pk='forma-panorama-r198-'+IOWA_ID;
 const old=storage.getItem(pk);if(old)storage.setItem(pk+':backup-before-r7',old);
 storage.setItem(pk,JSON.stringify({near:{type:'deciduous',distance:52,height:22,rotation:18},far:{type:'deciduous',distance:260,height:35,rotation:81},haze:9,blur:2,season:'summer'}));
 storage.setItem(key+':nature-r8',JSON.stringify({enabled:false,preview:false}));
 storage.setItem(marker,'1');return true;
}


// R17: refine only the previously generated planting groups, never authored objects.
// Existing planted positions, paths, house, lights, panorama and cameras stay intact.
export function refineIowaEditorialR17(project,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(project.objects))return 0;
 const marker=key+':iowa-editorial-garden-r17';if(storage.getItem(marker))return 0;
 storage.setItem(key+':backup-before-editorial-garden-r17',JSON.stringify(project));
 let changed=0;
 const habits={boxwood:[.58,.86],juniper:[.30,1.10],hydrangea:[.79,1.03],spirea:[.62,.90],pennisetum:[.72,.62],'willow-nana':[.68,.96],'fern-02':[.49,.70]};
 for(const o of project.objects){
  if(!/^iowa-r6-shrub-/.test(o.id||'')||!habits[o.catalogId]||!Number.isFinite(o.x)||!Number.isFinite(o.y))continue;
  const [h,d]=habits[o.catalogId],front=o.y>=38,variation=((Number(String(o.id).split('-').pop())||0)%3-1)*.09;
  o.height=+(h*(1+variation)*(front?1.08:1)).toFixed(2);
  // Never enlarge existing planted footprint; retain safe hardscape clearance.
  o.diameter=+Math.min(Number(o.diameter)||d,d*(1+variation)).toFixed(2);changed++;
 }
 storage.setItem(key,JSON.stringify(project));storage.setItem(marker,'1');return changed;
}
