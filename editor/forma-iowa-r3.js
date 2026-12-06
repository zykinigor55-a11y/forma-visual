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

// Editorial garden R17.2: real editable objects, three depth layers, existing hardscape preserved.
export function buildIowaWoodlandR172(project,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(project.objects))return 0;
 const marker=key+':iowa-woodland-r172';if(storage.getItem(marker))return 0;
 const existing=project.objects,added=[];
 const segmentDistance=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-dx*t,y-a.y-dy*t)};
 const inside=(x,y,pts)=>{let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)hit=!hit;}return hit};
 const blocked=(x,y,r,tree=false)=>{
  if(x-r<.5||x+r>39.5||y-r<.5||y+r>47.5)return true;
  // Preserve the known imported footprint, front driveway, terrace and side path corridors.
  if(x+r>12.2&&x-r<27.5&&y+r>8.6&&y-r<35.7)return true;
  if(y+r>34.2&&x+r>15.6&&x-r<26.9)return true;
  if(x+r>27.8&&x-r<30&&y+r>11&&y-r<35)return true;
  if(y+r>4.7&&y-r<8.7&&x+r>10.2&&x-r<18.4)return true;
  for(const o of [...existing,...added]){
   if(Array.isArray(o.points)&&o.points.length>=2){
    const pts=o.points;if(pts.length>=3&&inside(x,y,pts))return true;
    for(let i=1;i<pts.length;i++)if(segmentDistance(x,y,pts[i-1],pts[i])<r+(Number(o.width)||.5)*.5+.2)return true;
    if(pts.length>=3&&segmentDistance(x,y,pts[pts.length-1],pts[0])<r+.2)return true;
   }else if(Number.isFinite(o.x)&&Number.isFinite(o.y)){
    const high=Number(o.height)>4;
    if(Math.hypot(o.x-x,o.y-y)<(tree&&high?3.3:r+(high?.65:Math.max(.22,(Number(o.diameter)||Number(o.width)||.4)*.5))+.18))return true;
   }
  }return false;
 };
 const add=(id,catalogId,x,y,height,diameter,rotation,tree=false)=>{
  if(existing.some(o=>o.id===id)||blocked(x,y,tree?.55:diameter*.5,tree))return;
  added.push({id,catalogId,x,y,height,diameter,rotation,variant:1+(added.length%3)});
 };
 // Irregularly staggered mid-ground silhouettes; keep open sightlines down the drive.
 for(const [s,x,y,h,d,rot] of [
  ['birch',3.0,10.1,10.8,4.6,18],['maple',5.0,22.3,9.4,5.8,84],['oak',3.7,38.2,11.5,6.8,145],
  ['birch',36.9,11.0,11.8,4.2,36],['linden',35.9,28.7,9.5,5.5,118],['maple',36.8,40.5,10.7,5.8,207],
  ['oak',10.2,2.6,11.4,6.6,30],['birch',24.1,3.0,10.2,4.1,95],['maple',33.4,4.0,9.7,5.3,164]
 ])add('iowa-r172-tree-'+s+'-'+x,s,x,y,h,d,rot,true);
 // Low asymmetrical groundcover at the edges; no wall of shrubs across the facade.
 for(const [s,x,y,h,d,rot] of [
  ['juniper',4.4,43.1,.30,1.15,21],['fern-02',5.5,42.7,.47,.76,61],['boxwood',6.2,44.2,.60,.80,17],
  ['pennisetum',8.0,43.3,.69,.62,91],['willow-nana',10.2,42.4,.62,.93,32],
  ['juniper',33.3,45.0,.28,1.14,113],['fern-02',34.4,44.8,.46,.74,36],['boxwood',35.7,42.8,.56,.77,57],
  ['pennisetum',32.0,40.4,.67,.62,74],['hydrangea',35.8,38.9,.78,.98,19],
  ['granite-boulder',6.5,41.6,.40,.85,38],['granite-boulder',34.6,41.4,.32,.73,119],
  ['juniper',6.3,17.4,.32,1.02,88],['fern-02',5.4,16.7,.44,.75,62],['spirea',34.2,16.4,.61,.89,12]
 ])add('iowa-r172-understory-'+s+'-'+x,s,x,y,h,d,rot);
 storage.setItem(key+':backup-before-woodland-r172',JSON.stringify(project));
 existing.push(...added);storage.setItem(key,JSON.stringify(project));storage.setItem(marker,'1');return added.length;
}

// Parking is resolved from the actual imported GLB on the user's device, never guessed from an image.
// Require a complete overhead footprint, unobstructed body envelope, and a ground-level approach.
export function parkIowaUnderCanopyR172(T,project,extra,house,terrainAt,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||!house||!Array.isArray(extra))return {ok:false,reason:'no model'};
 const marker=key+':iowa-carport-r172';if(storage.getItem(marker))return {ok:false,reason:'already applied'};
 const car=extra.find(o=>o.id==='iowa-vogue-r6'&&o.type==='life-vogue')||extra.find(o=>o.type==='life-vogue');
 if(!car||!Number.isFinite(car.x)||!Number.isFinite(car.y))return {ok:false,reason:'no vehicle'};
 house.updateMatrixWorld(true);
 const meshes=[],roof=[];
 const label=n=>{let s='';for(let p=n;p&&p!==house;p=p.parent)s+=' '+(p.name||'');return s+' '+(Array.isArray(n.material)?n.material:[n.material]).map(m=>m?.name||'').join(' ')};
 house.traverseVisible(n=>{if(!n.isMesh||!n.geometry)return;const box=new T.Box3().setFromObject(n);if(box.isEmpty())return;const name=label(n),size=box.getSize(new T.Vector3());
  const entry={n,box,name};meshes.push(entry);
  if(/carport|canopy|awning|porte.?coch|навес|козыр/i.test(name)||(/roof|soffit|кровл|подшив/i.test(name)&&size.x>=2.4&&size.z>=2.4&&size.y<1.1))roof.push(entry);
 });
 if(!roof.length)return {ok:false,reason:'no identified canopy mesh'};
 const x0=car.x-project.site.width/2,z0=car.y-project.site.height/2,scale=Math.max(.25,Math.min(4,(Number(car.width)||2.08)/2.08));
 const w=1.23*scale+.12,l=2.57*scale+.15,h=1.84*scale+.16,ray=new T.Raycaster();
 const hit=(x,y,z,dx,dy,dz,far,list)=>{ray.set(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz));ray.near=.005;ray.far=far;return ray.intersectObjects(list,false)[0]||null};
 const candidates=[];
 for(const r of roof){
  const b=r.box,c=b.getCenter(new T.Vector3());if(Math.hypot(c.x-x0,c.z-z0)>20)continue;
  for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   const cs=Math.cos(yaw),sn=Math.sin(yaw),rx=Math.abs(cs)*w+Math.abs(sn)*l,rz=Math.abs(sn)*w+Math.abs(cs)*l;
   if(b.max.x-b.min.x<2*rx||b.max.z-b.min.z<2*rz)continue;
   for(let x=b.min.x+rx;x<=b.max.x-rx+.001;x+=.55)for(let z=b.min.z+rz;z<=b.max.z-rz+.001;z+=.55){
    const dist=Math.hypot(x-x0,z-z0);if(dist>16)continue;
    const named=/carport|навес/i.test(r.name),score=dist+(named?0:1)+Math.abs(Math.sin(yaw-(Number(car.rotation)||0)*Math.PI/180))*.4;
    candidates.push({x,z,yaw,score,rx,rz});
   }
  }
 }
 candidates.sort((a,b)=>a.score-b.score);
 for(const c of candidates.slice(0,160)){
  const {x,z,yaw,rx,rz}=c,ground=terrainAt(x,z),cs=Math.cos(yaw),sn=Math.sin(yaw);
  const at=(u,v)=>[x+u*cs+v*sn,z-u*sn+v*cs];
  const cover=roof.filter(o=>o.box.max.x>=x-rx&&o.box.min.x<=x+rx&&o.box.max.z>=z-rz&&o.box.min.z<=z+rz).map(o=>o.n);
  let ok=true;for(const u of [-w,0,w])for(const v of [-l,0,l]){
   const [px,pz]=at(u,v),g=terrainAt(px,pz),over=hit(px,g+7,pz,0,-1,0,7,cover);
   if(Math.abs(g-ground)>.16||!over||over.point.y-ground<h+.20||over.point.y-ground>5.5)ok=false;
  }if(!ok)continue;
  const solid=meshes.filter(o=>o.box.max.y>ground+.14&&o.box.min.y<ground+h&&o.box.max.x>x-rx-.1&&o.box.min.x<x+rx+.1&&o.box.max.z>z-rz-.1&&o.box.min.z<z+rz+.1);
  // Conservatively reject any physical low mesh overlapping the vehicle rectangle.
  for(const o of solid){const b=o.box;if(b.max.y-ground<.18)continue;if(/lawn|grass|ground|terrain|paving|driveway|path|плит|газон/i.test(o.name)&&b.max.y-ground<.35)continue;ok=false;break;}
  if(!ok)continue;
  // Confirm that at least one end opens towards a traversable approach, not an enclosed room.
  let open=false;
  for(const side of [-1,1]){const [sx,sz]=at(0,side*(l+.04)),dx=sn*side,dz=cs*side;
   const obstacles=meshes.filter(o=>o.box.max.y>ground+.25&&o.box.min.y<ground+h).map(o=>o.n);
   if(!hit(sx,ground+.65,sz,dx,0,dz,3.2,obstacles)&&!hit(sx,ground+1.45,sz,dx,0,dz,3.2,obstacles))open=true;
  }
  if(!open)continue;
  const nextX=x+project.site.width/2,nextY=z+project.site.height/2;
  if(nextX<0||nextX>project.site.width||nextY<0||nextY>project.site.height)continue;
  const overlap=project.objects.some(o=>!o.points&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&Math.abs(o.x-nextX)<rx+.3&&Math.abs(o.y-nextY)<rz+.3);
  if(overlap)continue;
  storage.setItem(key+':backup-before-carport-r172',JSON.stringify(extra));
  car.x=+nextX.toFixed(3);car.y=+nextY.toFixed(3);car.rotation=Math.round(yaw*180/Math.PI)%360;
  storage.setItem('forma-landscape-3d-extra-v1-'+IOWA_ID,JSON.stringify(extra));storage.setItem(marker,'1');
  return {ok:true,x:car.x,y:car.y,rotation:car.rotation};
 }
 return {ok:false,reason:'no verified clear parking envelope'};
}

// Iowa R17.4 — placement data from R17.3 with additional perimeter trees.
const WOODLAND_R174=[["oak",7.3,43.5,10.6,9.4,5],["oak",35.3,43.1,11.3,9,180],["birch",3.4,37.3,13.3,5.1,54],["maple",5,27.5,11.4,6.3,77],["linden",3.4,18,12.4,5.9,121],["birch",5.8,9.4,13.5,5.4,37],["oak",3.6,4.5,12.1,7.8,91],["maple",11,3.1,10.5,6.2,44],["birch",21.6,2.6,12.1,4.5,95],["oak",31.5,4.3,13.8,7.3,180],["maple",36.3,10.5,11.9,6.4,132],["birch",36.9,19,14.2,4.8,51],["linden",35.4,27.4,12.6,6.7,164],["maple",36.8,34.1,10.8,6.3,210],["rowan",9.4,15,6.2,3.9,36],["rowan",31.9,17.6,6,3.5,82],["birch",10.4,36.8,9.4,4,120],["oak",13.4,46.2,12.4,8.8,340],["birch",38.1,46.1,15.1,5.6,17],["maple",2.1,45.5,12.6,7.2,38],["birch",2,31.8,14.6,4.8,51],["maple",2.2,23.2,10.3,5.2,98],["birch",2,12.4,14.1,4.5,17],["rowan",8.9,21.7,6.8,3.6,76],["linden",5.8,33.7,10.1,5.4,66],["oak",37.8,25.2,12.5,6.8,170],["birch",38,30.5,14.5,4.5,135],["rowan",32.1,24.1,7.2,3.7,110],["linden",32.7,35.9,10.2,5.7,140],["birch",38.2,5.2,13.4,4.8,5],["maple",26.1,2.4,10.5,5.7,51],["birch",16.5,2,13,4.4,90],["birch",7,1.6,12.7,4.2,137],["rowan",30.8,8.6,6.5,3.4,210]];
const UNDERSTORY_R174=[["juniper",3.6,41.34,0.31,0.92,31],["juniper",8.2,41.29,0.3,1.09,168],["fern-02",6.27,41.64,0.49,0.73,305],["fern-02",4.75,41.04,0.52,0.74,82],["boxwood",7.26,39.73,0.53,0.73,219],["boxwood",5.74,42.42,0.66,0.89,356],["willow-nana",8.7,42.33,0.75,0.97,133],["willow-nana",6.25,40.58,0.74,0.89,270],["pennisetum",5.03,41.86,0.67,0.67,47],["pennisetum",3.5,42.51,0.72,0.69,184],["granite-boulder",9.44,43.07,0.25,0.82,321],["boxwood",35.62,40.56,0.51,0.86,98],["boxwood",33.72,41.28,0.57,0.82,235],["willow-nana",36.6,40.3,0.58,0.87,12],["willow-nana",32.88,40.26,0.75,0.94,149],["pennisetum",37,41.63,0.62,0.56,286],["pennisetum",31.22,41.77,0.57,0.7,63],["hydrangea",34.32,40.4,0.96,0.94,200],["hydrangea",31.72,40.2,1,0.94,337],["spirea",32.34,41.29,0.58,0.77,114],["spirea",37.36,40.88,0.49,0.75,251],["granite-boulder",35.22,39.35,0.34,0.76,28],["pennisetum",5.65,29.61,0.71,0.71,165],["pennisetum",8.88,28.6,0.71,0.63,302],["hydrangea",6.74,27.55,0.89,1.08,79],["hydrangea",4.32,29.65,0.91,0.98,216],["spirea",7.86,27.82,0.5,0.86,353],["spirea",8.85,27.8,0.64,0.83,130],["juniper",7.24,29.77,0.31,1.09,267],["juniper",6.11,31.21,0.27,1.16,44],["granite-boulder",9.33,29.48,0.24,0.71,181],["spirea",35.62,31.17,0.5,0.76,318],["spirea",32.74,28.24,0.55,0.87,95],["juniper",34.44,28.91,0.27,1.03,232],["juniper",36.97,28.64,0.28,1.02,9],["fern-02",34.25,27.91,0.39,0.82,146],["fern-02",35.73,29.83,0.52,0.69,283],["boxwood",36.4,30.51,0.47,0.81,60],["boxwood",34.54,31.51,0.57,0.76,197],["granite-boulder",33.2,30.16,0.24,0.84,334],["fern-02",6.06,13.17,0.5,0.8,111],["fern-02",5.55,14.31,0.52,0.7,248],["boxwood",5.05,15.25,0.67,0.81,25],["boxwood",6.89,15.36,0.54,0.8,162],["willow-nana",4.55,14.42,0.59,0.84,299],["willow-nana",5.21,16.66,0.77,1,76],["pennisetum",7.85,17.32,0.7,0.59,213],["pennisetum",7.06,17.61,0.59,0.6,350],["granite-boulder",9.1,17.07,0.33,0.62,127],["willow-nana",31.9,13.35,0.62,0.88,264],["willow-nana",32.9,15.17,0.72,0.89,41],["pennisetum",33.33,13.02,0.77,0.59,178],["pennisetum",35.79,13.61,0.58,0.7,315],["hydrangea",36.14,15.24,0.95,1,92],["hydrangea",34.57,13.76,0.81,1.01,229],["spirea",32.06,14.51,0.52,0.74,6],["spirea",34.91,11.3,0.47,0.82,143],["granite-boulder",36.73,14.37,0.26,0.75,280],["hydrangea",7.99,5.29,0.87,1.1,57],["hydrangea",6.08,5.38,0.72,0.9,194],["spirea",5.56,4.38,0.57,0.81,331],["spirea",3.21,6.32,0.53,0.88,108],["juniper",7.19,6.89,0.34,0.98,245],["juniper",6.46,3.54,0.25,0.92,22],["fern-02",6.46,6.27,0.37,0.83,159],["fern-02",4.97,6.05,0.42,0.67,296],["granite-boulder",7.03,4.53,0.29,0.91,73],["juniper",22.46,4.38,0.34,1.05,210],["juniper",26.56,4.43,0.24,0.92,347],["fern-02",24.38,5.72,0.42,0.77,124],["fern-02",23.64,4.37,0.47,0.79,261],["boxwood",25.06,3.86,0.47,0.91,38],["boxwood",23.13,5.77,0.59,0.92,175],["willow-nana",28.05,4.58,0.69,0.85,312],["willow-nana",23.56,3.09,0.59,0.84,89],["granite-boulder",26.85,3.19,0.29,0.86,226]];
const BEDS_R174=[[6.8,41.6,4.7,2.8],[34.2,41.2,4.3,2.7],[6.7,29.2,3.5,3.4],[34.6,29.2,3.3,3.1],[6.9,15.2,3.9,3.2],[34.5,13.6,3.5,3.3],[5.7,5.4,3.5,2.7],[25.3,4.6,4.5,2.5]];
const LIGHTS_R174=[["globe",14.9,43.6,0.4,0.4,179],["globe",14.9,39.9,0.32,0.32,140],["globe",14.9,36.1,0.5,0.5,45],["globe",30.3,32.5,0.4,0.4,127],["globe",30.3,26.3,0.32,0.32,264],["globe",30.3,20.1,0.5,0.5,116],["globe",30.3,13.9,0.4,0.4,299],["globe",23.5,9.3,0.32,0.32,118],["globe",19.2,9.3,0.5,0.5,90],["square-bollard",20,45.6,0.82,0.145,81],["square-bollard",26.6,45.6,0.82,0.145,191],["square-bollard",20,40,0.82,0.145,18],["square-bollard",26.6,40,0.82,0.145,208],["square-bollard",27.6,33.1,0.82,0.145,186],["square-bollard",27.6,25.1,0.82,0.145,261],["square-bollard",27.6,17.1,0.82,0.145,356],["square-bollard",13,8.8,0.82,0.145,258],["spike-spot",7.1,41,0.39,0.13,281],["spike-spot",34.2,42,0.39,0.13,90],["spike-spot",6.3,29,0.39,0.13,309],["spike-spot",35.4,25,0.39,0.13,190],["spike-spot",34.5,9.6,0.39,0.13,161]];
const SHOTS_R174=[["Главный · дом и навес",[9.8,1.45,23.1],[0.3,3.25,-0.3],27],["Фасад через дуб",[-12,1.55,21.8],[0.1,3.4,-0.4],27],["Боковой сад",[17,1.5,5.5],[0,3.2,-3],28],["Приватный сад",[-13.2,1.55,-20.1],[0.2,3.1,-5.6],28],["Навес и автомобиль",[8,1.55,16.5],[3.1,2.2,6.6],35],["Вход и плиты",[-3.2,1,21],[-3.2,1.7,10],38],["Автомобиль под навесом",[6.8,1.3,13.4],[3,1.2,7],45],["Светильники и растения",[-10.9,0.9,17.1],[-12.3,0.55,17],55],["Камни и зелень",[13,0.85,17.8],[14,0.55,15.8],50],["Обзор участка",[-25,27,28],[0,1,-2],30]];
const FENCE_R174={"id":"iowa-fence","type":"fence","perimeter":true,"points":[{"x":0,"y":0},{"x":40,"y":0},{"x":40,"y":48},{"x":0,"y":48},{"x":0,"y":0}],"x":0,"y":0,"rotation":0,"fence":{"style":"louver","height":1.8,"sectionWidth":2.8,"postWidth":0.1,"plinth":true,"plinthHeight":0.26,"color":"graphite","sideStyles":{"0":"brick-mixed","1":"brick-mixed","2":"brick-mixed","3":"brick-mixed"},"sideFinishes":{"0":{"color":"graphite","brick":"brown","infill":"tube","brickPostWidth":0.38},"1":{"color":"graphite","brick":"brown","infill":"tube","brickPostWidth":0.38},"2":{"color":"graphite","brick":"brown","infill":"tube","brickPostWidth":0.38},"3":{"color":"graphite","brick":"brown","infill":"tube","brickPostWidth":0.38}},"openings":[{"side":2,"kind":"gate","offset":14,"width":5.5,"direction":"left"},{"side":2,"kind":"wicket","offset":22.6,"width":1.2,"direction":"right"}]}};
export function iowaWoodlandCamerasR174(){return SHOTS_R174.map(([name,position,target,lens],i)=>({id:'iowa-camera-'+String(i+1).padStart(2,'0'),name:String(i+1).padStart(2,'0')+' · '+name,position:[...position],target:[...target],lens,fov:360/Math.PI*Math.atan(18/(16/9*lens)),zoom:1,aspect:'16:9',twoPoint:true,atmosphere:JSON.parse(JSON.stringify(atmosphere)),solar:{...solar,elevation:32},ambient:{...ambient},exposure:.93}));}
export function installIowaWoodlandR174(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(project.objects)||!Array.isArray(extra))return false;
 const marker=key+':woodland-r174';if(storage.getItem(marker))return false;
 const ek='forma-landscape-3d-extra-v1-'+IOWA_ID,ck=key+':media-v1';
 const oldCameras=storage.getItem(ck);storage.setItem(key+':backup-before-woodland-r174',JSON.stringify({project,extra,cameras:oldCameras,view:storage.getItem(key+':saved-view-r36')}));
 const sourcePlant=o=>{const m=/^iowa-obj-(\\d+)$/.exec(o.id||'');return m&&Number(m[1])>=46&&Number(m[1])<=135;};
 const oldAuto=o=>/^iowa-(?:bed-|r3-|r6-(?:tree|shrub)-|editorial-oak-|frame-r8-|r172-(?:tree|understory)-|r173-)/.test(o.id||'');
 const kept=project.objects.filter(o=>!sourcePlant(o)&&!oldAuto(o));const newObjects=[];
 const add=(row,id,light=false)=>{const [catalogId,x,y,height,diameter,rotation]=row;if(kept.some(o=>o.catalogId===catalogId&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&Math.hypot(o.x-x,o.y-y)<(light?.25:.65)))return;newObjects.push({id,catalogId,x,y,height,diameter,rotation,variant:1+newObjects.length%3,...(light?{brightness:catalogId==='globe'?.8:catalogId==='square-bollard'?.9:.7,kelvin:2700}:{})});};
 WOODLAND_R174.forEach((o,i)=>add(o,(o[0]==='oak'?'iowa-editorial-oak-r174-':'iowa-r174-tree-')+i));
 UNDERSTORY_R174.forEach((o,i)=>add(o,'iowa-r174-understory-'+i));
 BEDS_R174.forEach(([x,y,rx,ry],i)=>newObjects.push({id:'iowa-r174-bed-'+i,catalogId:'pine-bark',x,y,rotation:0,points:Array.from({length:32},(_,k)=>{const t=k*Math.PI/16,r=1+.07*Math.sin(3*t+i)+.04*Math.cos(5*t-i);return {x:+(x+rx*Math.cos(t)*r).toFixed(3),y:+(y+ry*Math.sin(t)*r).toFixed(3)}})}));
 LIGHTS_R174.forEach((o,i)=>add(o,'iowa-r174-light-'+i,true));
 project.objects=[...kept,...newObjects];
 if(!extra.some(o=>o.type==='fence'))extra.push(JSON.parse(JSON.stringify(FENCE_R174)));
 const car=extra.find(o=>o.id==='iowa-vogue-r6'&&o.type==='life-vogue');if(car&&Math.abs(project.house.x-20)<.03&&Math.abs(project.house.y-22)<.03&&Math.abs(project.house.width-13.12998)<.03&&Math.abs(project.house.height-25.19498)<.03&&Math.abs(Number(project.house.rotation)||0)<.01){car.x=22.985;car.y=31.0225;car.rotation=180;car.elevation=.008;storage.setItem(key+':iowa-carport-r172','1');}
 let custom=[];try{custom=JSON.parse(oldCameras||'[]').filter(c=>!/^iowa-camera-\\d+$/.test(c?.id||''));}catch{}const views=iowaWoodlandCamerasR174();storage.setItem(ck,JSON.stringify([...views,...custom].slice(0,49)));storage.setItem(key+':saved-view-r36',JSON.stringify(views[0]));
 storage.setItem(key,JSON.stringify(project));storage.setItem(ek,JSON.stringify(extra));storage.setItem(marker,'1');return true;
}

// Iowa R17.5: approved golden-hour reference. Only the Iowa demonstration project is migrated.
const GOLD_R175={azimuth:78,elevation:13.5,strength:1.32,softness:2.15};
const FILL_R175={...ambient,globalFill:23,clouds:9,cloudDensity:12};
const TIME_R175={...atmosphere,time:'evening',interior:{...atmosphere.interior,lightsEnabled:true,autoWeather:false,brightness:65,temperature:'warm',windowGlow:35}};
export function iowaReferenceCamerasR175(){return iowaWoodlandCamerasR174().map((c,i)=>({...c,...(i===0?{name:'01 · Золотой час · лесная фотография',position:[9.5,1.45,20.5],target:[.4,3.25,-.5],lens:26,fov:360/Math.PI*Math.atan(18/(16/9*26))}:{}),solar:{...GOLD_R175},ambient:{...FILL_R175},atmosphere:JSON.parse(JSON.stringify(TIME_R175)),exposure:1.02}));}
export function installIowaReferenceR175(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(project.objects))return false;
 const marker=key+':reference-r175';if(storage.getItem(marker))return false;
 const copy=v=>JSON.parse(JSON.stringify(v)),ck=key+':media-v1',ek='forma-landscape-3d-extra-v1-'+IOWA_ID,sk='forma-landscape-3d-sun-v1-'+IOWA_ID,ak='forma-landscape-3d-atmosphere-v1-'+IOWA_ID;
 storage.setItem(key+':backup-before-reference-r175',JSON.stringify({project,extra,cameras:storage.getItem(ck),solar:storage.getItem(sk),ambient:storage.getItem(ak),view:storage.getItem(key+':saved-view-r36')}));
 // Remove scattered demo globes, leave custom lights alone. One small sculptural group in right garden.
 const demo=o=>/^iowa-/.test(o.id||'');
 project.objects=project.objects.filter(o=>!(demo(o)&&o.catalogId==='globe')&&!/^iowa-pave-(?:1[1-9]|2[0-9]|3[0-5])$/.test(o.id||''));
 const add=(catalogId,x,y,height,diameter,rotation=0,more={})=>project.objects.push({id:'iowa-r175-'+project.objects.length,catalogId,x,y,height,diameter,rotation,variant:1+project.objects.length%3,...more});
 // Link right-side walking route directly to the actual driveway (right edge x=25.95).
 project.objects.push({id:'iowa-r175-side-path',catalogId:'concrete-pavers',width:1.35,geometry:'strip',points:[{x:25.75,y:39.2},{x:27.15,y:39.2},{x:28.45,y:38.55},{x:29.05,y:37.2},{x:29.1,y:34.3},{x:28.9,y:31.2},{x:28.9,y:11.1},{x:27.7,y:9.7},{x:25.9,y:9.3}]});
 // Clear generated plants on the new continuous path, but do not touch user plants.
 const route=project.objects.find(o=>o.id==='iowa-r175-side-path').points;
 const dist=(o,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(o.x-a.x-t*dx,o.y-a.y-t*dy)};
 project.objects=project.objects.filter(o=>!(/^iowa-(?:r174-understory-|r174-light-)/.test(o.id||'')&&Number.isFinite(o.x)&&route.slice(1).some((b,i)=>dist(o,route[i],b)<.78+(Number(o.diameter)||.15)/2)));
 for(const [x,y,d] of [[32.2,35.4,.46],[32.7,35.0,.32],[32.8,35.65,.24]])add('globe',x,y,d,d,0,{brightness:.75,kelvin:2700});
 // Genuine close foreground at the hero-camera position (world x=9.5,z=20.5).
 // Place trunks on the two flanks, never across driveway; low foreground understory remains editable.
 const nearest=(x,y,r)=>project.objects.some(o=>Number(o.height)>4&&Math.hypot(o.x-x,o.y-y)<r);
 if(!nearest(26.9,46.5,1.4))project.objects.push({id:'iowa-editorial-oak-r175-left',catalogId:'oak',x:26.9,y:46.5,height:10.4,diameter:9.1,rotation:28,variant:2});
 if(!nearest(34.2,45.7,1.7))project.objects.push({id:'iowa-editorial-oak-r175-right',catalogId:'oak',x:34.2,y:45.7,height:11.6,diameter:9.6,rotation:176,variant:3});
 for(const row of [['hydrangea',27.1,45.2,.88,1.24,16],['juniper',27.9,44.5,.4,1.15,48],['fern-02',28.0,45.75,.52,.78,91],['boxwood',31.9,44.9,.67,1.12,70],['willow-nana',32.9,45.7,.7,1.2,147],['pennisetum',31.7,43.7,.83,.75,10],['granite-boulder',32.1,43.2,.38,1.02,54],['hydrangea',33.4,43.9,.9,1.18,31]])add(...row);
 project.atmosphere={...project.atmosphere,...copy(TIME_R175),effects:{...project.atmosphere?.effects,...TIME_R175.effects},interior:{...project.atmosphere?.interior,...TIME_R175.interior}};
 let custom=[];try{custom=JSON.parse(storage.getItem(ck)||'[]').filter(c=>!/^iowa-camera-\\d+$/.test(c?.id||''))}catch{}
 const views=iowaReferenceCamerasR175();storage.setItem(ck,JSON.stringify([...views,...custom].slice(0,49)));storage.setItem(key+':saved-view-r36',JSON.stringify(views[0]));storage.setItem(key+':iowa-camera-r8','1');storage.setItem(sk,JSON.stringify({time:'evening',settings:GOLD_R175}));storage.setItem(sk+'-sakura-light-r257','1');storage.setItem(ak,JSON.stringify(FILL_R175));storage.setItem(key,JSON.stringify(project));storage.setItem(ek,JSON.stringify(extra));storage.setItem(marker,'1');return true;
}

// R17.6: composition authored as real scene objects, not synthetic camera overlays.
export function iowaCinematicCamerasR176(){
 const views=iowaReferenceCamerasR175(),copy=v=>JSON.parse(JSON.stringify(v));
 const make=(id,name,position,target,lens,changes={})=>({...copy(views[0]),id:'iowa-camera-'+id,name,position,target,lens,fov:360/Math.PI*Math.atan(18/(16/9*lens)),...changes});
 views[0]=make('01','01 · Золотой час · сквозь ветви',[9.5,1.45,20.5],[.4,3.25,-.5],26);
 views[1]=make('02','02 · Парадный фасад · в тени дуба',[-10.8,1.4,20.1],[0,3.2,-1],28);
 views[7]=make('08','08 · Гортензия и графит',[11.4,1.05,14.8],[12.7,.72,12],58);
 views[8]=make('09 · detail'.split(' ')[0],'09 · Камень, трава и тёплый свет',[11.3,.85,19.3],[12.4,.55,17.4],55);
 views.push(make('11','11 · Автополив · капли в контровом свете',[12.1,.9,14.3],[12.4,.65,11.5],55,{irrigation:true}));
 views.push(make('12','12 · Синий час · свет из дома',[9.5,1.45,20.5],[.4,3.25,-.5],26,{atmosphere:{...copy(views[0].atmosphere),time:'blue-hour'},solar:{...views[0].solar,elevation:-4},ambient:{...views[0].ambient,globalFill:30,clouds:22},exposure:1.06}));
 return views;
}
export function installIowaCinematicR176(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(project.objects)||!Array.isArray(extra))return false;
 const marker=key+':cinematic-r176',ck=key+':media-v1',ek='forma-landscape-3d-extra-v1-'+IOWA_ID;
 if(storage.getItem(marker))return false;
 storage.setItem(key+':backup-before-cinematic-r176',JSON.stringify({project,extra,cameras:storage.getItem(ck),view:storage.getItem(key+':saved-view-r36')}));
 // Replace only previous generated near-camera objects, keep authored trees and hardscape.
 project.objects=project.objects.filter(o=>!['iowa-editorial-oak-r175-left','iowa-editorial-oak-r175-right'].includes(o.id));
 const add=(id,catalogId,x,y,height,diameter,rotation)=>{if(!project.objects.some(o=>o.id===id))project.objects.push({id,catalogId,x,y,height,diameter,rotation,variant:2});};
 // Framing trunks are outside the hero camera cone; wide asymmetric crowns enter above and at edges.
 add('iowa-editorial-oak-r176-left','oak',26.9,42.1,9.9,8.7,72);
 add('iowa-editorial-oak-r176-right','oak',33.3,42.8,11.3,9.1,212);
 // Left alternate camera (-10.8,20.1) has a near garden frame, clear of the entry path x=16.8.
 add('iowa-editorial-oak-r176-alt','oak',5.7,42.2,11.4,8.4,125);
 const foreground=[['hydrangea',27.1,43.0,.96,1.36,37],['fern-02',27.9,42.6,.57,.95,142],['juniper',27.2,44.2,.38,1.16,87],['boxwood',32.3,42.4,.81,1.30,64],['willow-nana',33.0,43.6,.84,1.35,133],['pennisetum',31.8,42.1,.91,.81,185],['hydrangea',33.1,41.5,.95,1.25,20],['granite-boulder',32.5,42.0,.42,1.08,110],['fern-02',7.4,42.9,.61,.96,44],['hydrangea',7.8,41.8,1.04,1.28,186],['juniper',10.8,42.9,.39,1.16,97]];
 foreground.forEach((r,i)=>add('iowa-r176-foreground-'+i,...r));
 // Source has an existing right-side sprinkler; retain its identity and author a lawn-only spray sector.
 let sprinkler=extra.find(o=>o.id==='iowa-sprinkler');if(!sprinkler){sprinkler={id:'iowa-sprinkler',type:'sprinkler',x:31.9,y:35.5,rotation:27,width:.6};extra.push(sprinkler);}
 Object.assign(sprinkler,{type:'sprinkler',x:31.9,y:35.5,rotation:80,width:.09,radius:2.15,sector:65,active:false});
 // Keep the continuous path from R17.5; connect the existing rear terrace route instead of dead ends.
 const side=project.objects.find(o=>o.id==='iowa-r175-side-path');if(side){side.points=side.points.slice(0,7).concat([{x:28.9,y:10.9},{x:27.7,y:10.9},{x:25.9,y:10.9}]);}
 let custom=[];try{custom=JSON.parse(storage.getItem(ck)||'[]').filter(c=>!/^iowa-camera-\d+$/.test(c?.id||''));}catch{}
 const views=iowaCinematicCamerasR176();storage.setItem(ck,JSON.stringify([...views,...custom].slice(0,49)));storage.setItem(key+':saved-view-r36',JSON.stringify(views[0]));storage.setItem(key,JSON.stringify(project));storage.setItem(ek,JSON.stringify(extra));storage.setItem(marker,'1');return true;
}

// R18: neutral editorial daylight, real site objects, per-camera settings.
export function iowaPhotographyCamerasR18(){
 const views=iowaCinematicCamerasR176(),copy=v=>JSON.parse(JSON.stringify(v));
 const optics=(lens,aperture,focus,ev=0,verticals=true)=>({lens,aperture,focus,ev,verticals});
 const cfg=[[28,8,22],[28,5.6,22],[28,8,18],[28,8,20],[35,5.6,10],[38,4,6],[45,4,7],[58,2.8,3],[55,4,2.4],[30,8,38],[55,2.8,3],[26,8,22]];
 for(let i=0;i<views.length;i++){const [lens,f,focus]=cfg[i];const c=views[i];c.lens=lens;c.fov=360/Math.PI*Math.atan(18/(16/9*lens));c.photoOptics=optics(lens,f,focus,0,i<5||i===9||i===11);
  if(c.atmosphere.time==='evening'){c.solar={...c.solar,azimuth:78,elevation:20,strength:1.10,softness:2.4};c.ambient={...c.ambient,globalFill:28,clouds:15,cloudDensity:18};c.exposure=1.0;}}
 views[0].name='01 · Лесная фотография · нейтральный свет';
 const make=(id,name,position,target,lens,f,focus,over={})=>({...copy(views[0]),id:'iowa-camera-'+id,name,position,target,lens,fov:360/Math.PI*Math.atan(18/(16/9*lens)),photoOptics:optics(lens,f,focus,0,false),...over});
 views.push(make('13','13 · После летнего дождя',[9.5,1.45,20.5],[.4,3.25,-.5],28,8,22,{photoOptics:optics(28,8,22),atmosphere:{...copy(views[0].atmosphere),weather:'after-rain',effects:{...views[0].atmosphere.effects,surfaceWetness:70,puddles:20,rainIntensity:0,rainMist:0}},ambient:{...views[0].ambient,clouds:40,cloudDensity:35}}));
 views.push(make('14','14 · Кофе на террасе',[-8.7,1.25,-16.3],[-7.35,.55,-18.2],50,2.8,2.3));
 views.push(make('15','15 · Бабочка и гортензия',[12.1,.92,19],[13.4,1.02,17.5],85,4,2));
 return views;
}
export function installIowaPhotographyR18(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(project.objects)||!Array.isArray(extra))return false;
 const marker=key+':photography-r18',ck=key+':media-v1',ek='forma-landscape-3d-extra-v1-'+IOWA_ID,sk='forma-landscape-3d-sun-v1-'+IOWA_ID,ak='forma-landscape-3d-atmosphere-v1-'+IOWA_ID;
 if(storage.getItem(marker))return false;
 storage.setItem(key+':backup-before-photography-r18',JSON.stringify({project,extra,cameras:storage.getItem(ck),view:storage.getItem(key+':saved-view-r36'),solar:storage.getItem(sk),ambient:storage.getItem(ak)}));
 for(const o of project.objects)if(/^iowa-/.test(o.id||'')&&o.catalogId==='oak')o.oak={...o.oak,moss:36};
 const patio=project.objects.find(o=>o.id==='iowa-pave-37'&&o.catalogId==='concrete-pavers'&&o.points?.length===2&&Math.abs(o.points[0].x-11.1)<.3&&Math.abs(o.points[0].y-6.7)<.3&&Math.abs(o.points[1].x-17.5)<.3);
 if(patio&&!extra.some(o=>/^life-(?:lounger|chair|dining|side-table)/.test(o.type||'')&&!/^iowa-life-r5-/.test(o.id||'')&&o.x>10.5&&o.x<18&&o.y>4.5&&o.y<8.7)){
  if(!extra.some(o=>/^iowa-life-r5-/.test(o.id||''))){
   for(const [i,type,x,y,width,elevation,rotation] of [[1,'life-lounger-throw',11.95,6.15,.78,.008,0],[2,'life-lounger',13.65,6.15,.78,.008,0],[3,'life-side-table',12.8,5.8,.56,.008,0],[4,'life-book',12.9,5.8,.34,.498,-15],[5,'life-coffee',12.68,5.76,.17,.498,0]])extra.push({id:'iowa-r18-life-'+i,type,x,y,width,elevation,rotation});
  }else if(!extra.some(o=>o.type==='life-coffee'&&Math.hypot(o.x-12.65,o.y-5.8)<.4))extra.push({id:'iowa-r18-coffee',type:'life-coffee',x:12.48,y:5.83,width:.17,elevation:.498,rotation:0});
 }
 if(!extra.some(o=>o.id==='iowa-r18-life-garden'))extra.push({id:'iowa-r18-life-garden',type:'iowa-garden-life-r18',x:33.4,y:41.5,width:1,rotation:0,enabled:true});
 let custom=[];try{custom=JSON.parse(storage.getItem(ck)||'[]').filter(c=>!/^iowa-camera-\d+$/.test(c?.id||''))}catch{}
 const views=iowaPhotographyCamerasR18(),hero=views[0];project.atmosphere=JSON.parse(JSON.stringify(hero.atmosphere));
 storage.setItem(ck,JSON.stringify([...views,...custom].slice(0,49)));storage.setItem(key+':saved-view-r36',JSON.stringify(hero));storage.setItem(sk,JSON.stringify({time:hero.atmosphere.time,settings:hero.solar}));storage.setItem(ak,JSON.stringify(hero.ambient));storage.setItem(key,JSON.stringify(project));storage.setItem(ek,JSON.stringify(extra));storage.setItem(marker,'1');return true;
}

// R18.2: reference-led naturalistic layered planting, editable in 3D.
export function iowaReferenceCamerasR182(){
 const views=iowaPhotographyCamerasR18();
 for(const c of views)if(c.atmosphere.time==='evening')c.solar={...c.solar,azimuth:105,elevation:27,strength:1.12,softness:2.2};
 for(const i of [0,11,12]){const c=views[i];c.position=[10.8,1.48,22.5];c.target=[.4,3.05,-.5];c.lens=27;c.fov=360/Math.PI*Math.atan(18/(16/9*27));c.photoOptics={...c.photoOptics,lens:27};}
 return views;
}
export function installIowaReferenceR182(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(project.objects)||!Array.isArray(extra))return false;
 const marker=key+':reference-r182',ck=key+':media-v1',ek='forma-landscape-3d-extra-v1-'+IOWA_ID,sk='forma-landscape-3d-sun-v1-'+IOWA_ID,ak='forma-landscape-3d-atmosphere-v1-'+IOWA_ID;
 if(storage.getItem(marker))return false;
 storage.setItem(key+':backup-before-reference-r182',JSON.stringify({project,extra,cameras:storage.getItem(ck),view:storage.getItem(key+':saved-view-r36'),solar:storage.getItem(sk),ambient:storage.getItem(ak)}));
 const known=['iowa-editorial-oak-r176-left','iowa-editorial-oak-r176-right','iowa-editorial-oak-r175-left','iowa-editorial-oak-r175-right'];
 const zones=[[27.6,43.8,1.35,2.5],[32.4,40.5,2.0,3.0],[34.7,35.2,2.2,2.6],[8.0,41.4,3,2.5]];
 const inZone=o=>zones.some(([x,y,rx,ry])=>((o.x-x)/rx)**2+((o.y-y)/ry)**2<1.25);
 // Only replace autogenerated foreground plants, not client custom objects or other garden groups.
 project.objects=project.objects.filter(o=>!known.includes(o.id)&&!(/^iowa-(?:r174-understory-|r175-\d|r176-foreground-)/.test(o.id||'')&&inZone(o)&&!['globe','square-bollard','spike-spot'].includes(o.catalogId)));
 const routes=project.objects.filter(o=>o.catalogId==='concrete-pavers'&&o.points?.length>=2);
 const seg=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)};
 const clear=(x,y,r)=>!routes.some(o=>o.points.slice(1).some((b,i)=>seg(x,y,o.points[i],b)<(Number(o.width)||1.35)/2+r+.08));
 const trees=[['left',27.5,44.5,11.1,8.1,24],['right',34.2,42.5,12.3,8.4,168]];
 for(const [id,x,y,height,diameter,rotation] of trees)if(clear(x,y,.5)&&!project.objects.some(o=>Number(o.height)>4&&Math.hypot(o.x-x,o.y-y)<1.3))project.objects.push({id:'iowa-editorial-oak-r182-'+id,catalogId:'oak',x,y,height,diameter,rotation,variant:2,oak:{age:60,moss:36}});
 const rows=[
 ['juniper',26.95,42.8,.26,1.02],['boxwood',27.55,42.1,.48,.88],['willow-nana',28.25,43.0,.68,1.16],['hydrangea',28.35,44.15,.95,1.3],['fern-02',26.9,44.0,.50,.82],['pennisetum',27.85,45.25,.92,.72],['granite-boulder',26.65,41.95,.32,.78],['juniper',28.35,45.2,.28,.92],
 ['juniper',30.85,39.7,.28,1.1],['boxwood',31.7,40.2,.61,1.12],['boxwood',32.6,39.5,.53,.91],['willow-nana',33.1,41.1,.72,1.35],['hydrangea',33.6,40.2,1.02,1.42],['hydrangea',34.45,41.0,.86,1.25],['fern-02',33.5,42.25,.52,.88],['pennisetum',30.9,41.25,.93,.82],['pennisetum',32.3,42.2,.82,.7],['granite-boulder',31.35,41.0,.37,1.12],['juniper',31.6,42.9,.33,1.23],['boxwood',33.8,43.3,.64,1.12],
 ['juniper',32.8,34.5,.28,1.08],['boxwood',33.5,34.0,.52,.96],['willow-nana',34.6,34.2,.72,1.2],['hydrangea',35.2,35.2,.99,1.3],['hydrangea',36.1,34.4,.86,1.22],['pennisetum',33.2,35.8,.83,.71],['fern-02',35.6,36.5,.55,.83],['spirea',34.2,36.4,.56,.91],['granite-boulder',34,35.2,.35,.9],
 ['juniper',6.2,40.6,.3,1.2],['boxwood',7.2,40.2,.59,1.05],['willow-nana',8.5,40.8,.67,1.27],['hydrangea',9.0,41.7,.96,1.36],['fern-02',7.5,42.1,.55,.9],['pennisetum',9.8,40.6,.91,.72],['granite-boulder',8,39.8,.34,.91],['spirea',6.8,42.4,.55,.83]
 ];
 let n=0;for(const [catalogId,x,y,height,diameter] of rows){
  if(!clear(x,y,diameter*.48)||project.objects.some(o=>!o.points&&Number.isFinite(o.x)&&Math.hypot(o.x-x,o.y-y)<(Number(o.height)>4?.65:(Number(o.diameter)||.3)*.38+diameter*.30)))continue;
  project.objects.push({id:'iowa-r182-plant-'+n,catalogId,x,y,height,diameter,rotation:(n*137+23)%360,variant:1+n++%3});
 }
 const car=extra.find(o=>o.id==='iowa-vogue-r6'&&o.type==='life-vogue');if(car)car.vehicleStyle='l460';
 const views=iowaReferenceCamerasR182(),hero=views[0];let custom=[];try{custom=JSON.parse(storage.getItem(ck)||'[]').filter(c=>!/^iowa-camera-\d+$/.test(c?.id||''))}catch{}
 project.atmosphere=JSON.parse(JSON.stringify(hero.atmosphere));storage.setItem(ck,JSON.stringify([...views,...custom].slice(0,49)));storage.setItem(key+':saved-view-r36',JSON.stringify(hero));storage.setItem(sk,JSON.stringify({time:hero.atmosphere.time,settings:hero.solar}));storage.setItem(ak,JSON.stringify(hero.ambient));storage.setItem(key,JSON.stringify(project));storage.setItem(ek,JSON.stringify(extra));storage.setItem(marker,'1');return true;
}

export function iowaArchiveCamerasR20(){
 const rows=[
 ['01','Фасад слева',[-1,-11.85],null,24,'day'],['02','Фасад справа',[17.5,-13.2],null,28,'day'],['03','Двор справа',[15,21.4],null,24,'day'],['04','Двор слева',[-5.2,20.9],null,24,'day'],
 ['05','Range Rover под навесом',[4,-12.6],[7.1,-3.6,.85],35,'day'],['06','Вход и плиты',[1.65,-12.7],[1.6,-1,1.1],35,'day'],['07','Автополив',[-5.1,-7.1],[-2.65,-4.6,.27],40,'day'],['08','Кирпич и посадки',[13.2,-1.1],[9.2,5,.95],40,'day'],
 ['09','Патио · синий час',[13.7,23],[8.7,18.8,.8],28,'blue-hour'],['10','Светящиеся шары · синий час',[-5.8,-12.8],[-2.5,-10.2,.25],50,'blue-hour']
 ];
 const map=(x,y,z)=>[x-4.284967,z,3.22251-y];
 const make=(id,name,position,target,lens,time,full=false)=>({id:'iowa-archive-shot-'+id,name:'АРХИВ '+id+' · '+name,position,target,lens,fov:360/Math.PI*Math.atan(18/(16/9*lens)),zoom:1,aspect:'16:9',twoPoint:full,photoOptics:{lens,aperture:full?8:5.6,focus:Math.hypot(...position.map((v,i)=>v-target[i])),ev:0,verticals:false},atmosphere:{...JSON.parse(JSON.stringify(atmosphere)),time,interior:{...atmosphere.interior,lightsEnabled:time!=='day'}},solar:{...solar,elevation:time==='day'?36:-4,strength:1.18,softness:1},ambient:{...ambient,globalFill:30,clouds:time==='day'?0:18,cloudDensity:15,haze:0},lightPreset:time==='day'?'cinematic-clear-day':'manual',exposure:time==='day'?.94:1.06,fitHouse:full,irrigation:id==='07'});
 const list=rows.map(([id,name,xy,t,lens,time])=>make(id,name,map(...xy,1),t?map(t[0],t[1],t[2]+.49):[0,3.8,-2],lens,time,!t));
 list.push(make('11','Уличная мебель · вечер',[-10.8,1,-20.7],[-6.7,1.1,-16.8],28,'blue-hour'));
 list.push(make('12','Кофе на террасе · вечер',[-8.5,1,-20.3],[-7.2,.6,-17.7],40,'blue-hour'));
 return list;
}
export function installIowaArchiveR20(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||Math.abs(project.house.x-20)>.05||Math.abs(project.house.y-22)>.05||Math.abs(Number(project.house.rotation)||0)>.05||!Array.isArray(extra))return false;
 const marker=key+':archive-cameras-r20',ck=key+':media-v1',ek='forma-landscape-3d-extra-v1-'+IOWA_ID;
 if(storage.getItem(marker))return false;
 let old=[];try{old=JSON.parse(storage.getItem(ck)||'[]');if(!Array.isArray(old))old=[];}catch{}
 const kept=old.filter(c=>!String(c?.id||'').startsWith('iowa-archive-shot-'));
 storage.setItem(key+':backup-before-archive-r20',JSON.stringify({cameras:old,extra,view:storage.getItem(key+':saved-view-r36')}));
 storage.setItem(ck,JSON.stringify([...iowaArchiveCamerasR20().slice(0,Math.max(0,50-kept.length)),...kept]));
 const patio=project.objects?.find(o=>o.id==='iowa-pave-37'&&o.catalogId==='concrete-pavers'&&o.points?.length===2&&Math.abs(o.points[0].x-11.1)<.3&&Math.abs(o.points[0].y-6.7)<.3&&Math.abs(o.points[1].x-17.5)<.3);
 if(patio){
  const zone=o=>o.x>10.5&&o.x<14.8&&o.y>4.5&&o.y<8.7;
  const auto=o=>/^iowa-(?:life-r5-|r18-life-|r18-coffee)/.test(o.id||'');
  if(!extra.some(o=>zone(o)&&!auto(o)&&/^life-/.test(o.type||''))){
   for(let i=extra.length-1;i>=0;i--)if(zone(extra[i])&&auto(extra[i])&&/^life-(?:lounger|side-table|wine|book|coffee)/.test(extra[i].type||''))extra.splice(i,1);
   for(const [type,x,y,width,elevation,rotation] of [['life-patio-sofa',12.75,5.4,2.12,.008,0],['life-chair',11.45,6.4,.59,.008,90],['life-chair',14.05,6.4,.59,.008,-90],['life-patio-coffee-table',12.75,6.55,1.1,.008,0],['life-coffee',12.48,6.51,.17,.425,0],['life-book',12.93,6.55,.34,.425,12]]){
    const id='iowa-archive-furniture-'+type+'-'+x;
    if(!extra.some(o=>o.id===id))extra.push({id,type,x,y,width,elevation,rotation});
   }
  }
 }
 storage.setItem(ek,JSON.stringify(extra));storage.setItem(marker,'1');return true;
}

 // R20.1: editorial composition; only the Iowa archive cameras and garden are affected.
export function iowaArchiveCamerasR201(){
 const cams=iowaArchiveCamerasR20();
 const cfg=[
 [[-9.3,1,22.4],[0,3.05,-.2],35],
 [[15.8,1,22.3],[.8,3.1,-.5],35],
 [[16.6,1,-22.3],[.3,3.05,-3.5],35],
 [[-16.6,1,-22.5],[0,3.05,-3],35],
 [[9.4,1,18.1],[3,1.45,7.3],45],
 [[-3.9,1,21.8],[-3.7,1.8,7.6],42],
 [[12.1,1,14.3],[12.4,.65,11.5],55],
 [[12.8,1,5.8],[6.8,1.35,1.6],50],
 [[-11.7,1,-22.3],[-5.8,1.6,-15.2],38],
 [[12.7,1,17.5],[12.5,.7,11.6],55],
 [[-10.8,1,-20.7],[-6.7,1.1,-16.8],38],
 [[-8.5,1,-20.3],[-7.2,.6,-17.7],50]
 ];
 return cams.map((c,i)=>{const [position,target,lens]=cfg[i];return {...c,position,target,lens,fov:360/Math.PI*Math.atan(18/(16/9*lens)),photoOptics:{...c.photoOptics,lens,focus:Math.hypot(...position.map((v,k)=>v-target[k]))}}});
}
export function installIowaEditorialR201(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||Math.abs(project.house.x-20)>.05||Math.abs(project.house.y-22)>.05||Math.abs(Number(project.house.rotation)||0)>.05||!Array.isArray(project.objects))return false;
 const marker=key+':editorial-r201',ck=key+':media-v1';
 if(storage.getItem(marker))return false;
 let old=[];try{old=JSON.parse(storage.getItem(ck)||'[]');if(!Array.isArray(old))old=[]}catch{}
 storage.setItem(key+':backup-before-editorial-r201',JSON.stringify({project,extra,cameras:old,view:storage.getItem(key+':saved-view-r36')}));
 const cameras=iowaArchiveCamerasR201(),cameraMap=new Map(cameras.map(c=>[c.id,c]));
 const next=old.map(c=>cameraMap.has(c.id)?{...c,...cameraMap.get(c.id),thumb:null}:c);
 for(const c of cameras)if(!next.some(v=>v.id===c.id)&&next.length<50)next.push(c);
 storage.setItem(ck,JSON.stringify(next));
 // Keep existing hardscape. Fill the missing approach with individual stepping slabs.
 const objects=project.objects,dist=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-dx*t,y-a.y-dy*t)};
 const paved=(x,y,r=.1)=>objects.some(o=>o.catalogId==='concrete-pavers'&&o.points?.length>=2&&o.points.slice(1).some((b,i)=>dist(x,y,o.points[i],b)<(Number(o.width)||1.2)/2+r));
 const occupied=(x,y,r)=>objects.some(o=>!o.points&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&Math.hypot(x-o.x,y-o.y)<r+(Number(o.height)>4?.35:(Number(o.diameter)||.15)*.45))||extra.some(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)&&!o.points&&Math.hypot(x-o.x,y-o.y)<r+(Number(o.width)||.3)*.5);
 const inHouse=(x,y,r)=>Math.abs(x-project.house.x)<project.house.width/2+r&&Math.abs(y-project.house.y)<project.house.height/2+r;
 const newSlabs=[];for(let y=35.25;y<=46.65;y+=.94){
  const x=16.15;if(inHouse(x,y,.08)||paved(x,y,.12))continue;
  if(occupied(x,y,.8))continue;
  const id='iowa-r201-step-'+Math.round(y*100);
  newSlabs.push({id,type:'pavers',catalogId:'concrete-pavers',width:1.45,points:[{x,y:y-.36},{x,y:y+.36}],cornerRounds:[0,0]});
 }
 objects.push(...newSlabs);
 // Matte black metal path lights, along the approach, not inside the walking route.
 function add(catalogId,x,y,height,diameter,rotation=0,more={}){
  if(x<1||x>39||y<1||y>47||inHouse(x,y,.2)||paved(x,y,diameter*.5)||occupied(x,y,diameter*.5))return false;
  objects.push({id:'iowa-r201-'+catalogId+'-'+Math.round(x*100)+'-'+Math.round(y*100),catalogId,x,y,height,diameter,rotation,variant:2,...more});return true;
 }
 for(const y of [36.3,39.6,43,46])add('square-bollard',14.94,y,.78,.145,0,{brightness:.9,kelvin:2700});
 // Place real foreground trunks and clipped boxwoods just outside the central view.
 for(const c of cameras.slice(0,4)){
  const [cx,,cz]=c.position,dx=c.target[0]-cx,dz=c.target[2]-cz,d=Math.hypot(dx,dz),fx=dx/d,fz=dz/d,rx=-fz,rz=fx;
  for(const side of [-1,1]){
   const treeX=cx+fx*4.1+rx*side*2.7+20,treeY=cz+fz*4.1+rz*side*2.7+24;
   if(!objects.some(o=>Number(o.height)>4&&Math.hypot(o.x-treeX,o.y-treeY)<2.8))add('oak',treeX,treeY,9.6,7.8,side===-1?34:148,{oak:{age:60,moss:25}});
   for(let j=0;j<3;j++){const ahead=2.3+j*.85,lateral=side*(1.45+j*.53);add('boxwood',cx+fx*ahead+rx*lateral+20,cz+fz*ahead+rz*lateral+24,.49+j*.10,.85+j*.12,30+j*53);}
  }
 }
 project.lawn={...project.lawn,profile:'striped',height:65,density:125,pressed:70,flowers:0};
 const auto=objects.find(o=>o.type==='lawns'&&o.autoFill);if(auto){auto.catalogId='striped';auto.lawnSettings={...project.lawn};}
 else if(!objects.some(o=>o.type==='lawns'))objects.unshift({id:'iowa-r201-lawn',type:'lawns',catalogId:'striped',points:(project.site.boundary||[{x:0,y:0},{x:40,y:0},{x:40,y:48},{x:0,y:48}]).map(p=>({...p})),width:1.2,autoFill:true});
 storage.setItem(key,JSON.stringify(project));storage.setItem(marker,'1');return true;
}

// R21: use the R20.1 landscape and cameras; no duplicate scene objects.
export function iowaEditorialCamerasR21(){
 return iowaArchiveCamerasR201().map(c=>c.atmosphere?.time==='day'?{...c,solar:{...c.solar,elevation:24,azimuth:39,strength:1.18,softness:1.15},ambient:{...c.ambient,haze:9,clouds:0},lightPreset:'cinematic-clear-day'}:c);
}
export function installIowaDepthR21(project,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!storage.getItem(key+':editorial-r201'))return false;
 const mark=key+':depth-r21',ck=key+':media-v1',pk='forma-panorama-r198-'+IOWA_ID;
 if(storage.getItem(mark))return false;
 let old=[],pano={};try{old=JSON.parse(storage.getItem(ck)||'[]');if(!Array.isArray(old))old=[]}catch{}try{pano=JSON.parse(storage.getItem(pk)||'{}')||{}}catch{}
 storage.setItem(key+':backup-before-depth-r21',JSON.stringify({cameras:old,panorama:pano,view:storage.getItem(key+':saved-view-r36')}));
 const next=old.map(c=>/^iowa-archive-shot-\d+$/.test(c.id||'')&&c.atmosphere?.time==='day'?{...c,solar:{...c.solar,elevation:24,azimuth:39,strength:1.18,softness:1.15},ambient:{...c.ambient,haze:9,clouds:0},lightPreset:'cinematic-clear-day',thumb:null}:c);
 storage.setItem(ck,JSON.stringify(next.length?next:iowaEditorialCamerasR21()));
 storage.setItem(pk,JSON.stringify({...pano,haze:18,blur:3}));
 storage.setItem(mark,'1');return true;
}

// R22: closer hero view, two-point architectural capture, all other shots untouched.
export function iowaEditorialCamerasR22(){
 return iowaEditorialCamerasR21().map(c=>c.id==='iowa-archive-shot-01'?iowaHeroR22(c):c);
}
function iowaHeroR22(c){
 const position=[-8.9,1,21.25],target=[0,3.05,-.2];
 return {...c,position,target,twoPoint:true,fitHouse:true,photoOptics:{...c.photoOptics,verticals:true,focus:Math.hypot(...position.map((v,i)=>v-target[i]))},thumb:null};
}
export function installIowaHeroR22(project,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||!storage.getItem(key+':depth-r21'))return false;
 const mark=key+':hero-r22',ck=key+':media-v1';
 if(storage.getItem(mark))return false;
 let old=[];try{old=JSON.parse(storage.getItem(ck)||'[]');if(!Array.isArray(old))old=[]}catch{}
 const saved=storage.getItem(key+':saved-view-r36');storage.setItem(key+':backup-before-hero-r22',JSON.stringify({cameras:old,view:saved}));
 storage.setItem(ck,JSON.stringify(old.length?old.map(c=>c.id==='iowa-archive-shot-01'?iowaHeroR22(c):c):iowaEditorialCamerasR22()));
 try{const v=JSON.parse(saved||'null');if(v?.id==='iowa-archive-shot-01')storage.setItem(key+':saved-view-r36',JSON.stringify(iowaHeroR22(v)));}catch{}
 storage.setItem(mark,'1');return true;
}

// R23: persistent, restrained foreground groups and a lived-in patio, Iowa only.
// Existing custom objects, house, lighting, paths and cameras remain untouched.
export function installIowaEditorialR23(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||Math.abs(project.house.x-20)>.05||Math.abs(project.house.y-22)>.05||Math.abs(Number(project.house.rotation)||0)>.05||!Array.isArray(project.objects)||!Array.isArray(extra)||!storage.getItem(key+':hero-r22'))return false;
 const mark=key+':editorial-r23',ek='forma-landscape-3d-extra-v1-'+IOWA_ID;
 if(storage.getItem(mark))return false;
 storage.setItem(key+':backup-before-editorial-r23',JSON.stringify({project,extra}));
 const objects=project.objects;
 const dist=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-dx*t,y-a.y-dy*t)};
 const inside=(x,y,r)=>{const poly=project.site.boundary;if(!Array.isArray(poly)||poly.length<3)return x>r&&x<40-r&&y>r&&y<48-r;let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(dist(x,y,a,b)<r)return false;if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)yes=!yes;}return yes;};
 const safe=(x,y,r)=>inside(x,y,r+.25)&&!(Math.abs(x-project.house.x)<project.house.width/2+r+.4&&Math.abs(y-project.house.y)<project.house.height/2+r+.4)&&!objects.some(o=>o.points?.length>=2&&/pavers|road|driveway|fence|pond|pool|fill/i.test((o.type||'')+' '+(o.catalogId||''))&&o.points.slice(1).some((b,i)=>dist(x,y,o.points[i],b)<(Number(o.width)||1.2)/2+r+.22))&&![...objects,...extra].some(o=>!o.points&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&Math.hypot(x-o.x,y-o.y)<r+(Number(o.height)>4?.48:(Number(o.diameter)||Number(o.width)||.4)*.5)+.18);
 for(const c of iowaEditorialCamerasR22().slice(0,4)){
  const [cx,,cz]=c.position,dx=c.target[0]-cx,dz=c.target[2]-cz,d=Math.hypot(dx,dz),fx=dx/d,fz=dz/d,rx=-fz,rz=fx;
  for(const side of [-1,1]){
   // Slightly stagger the two edges. Plant low, outside the main facade cone.
   for(const [ahead,ratio,h,w,species] of (side<0?[[3.5,.49,.48,.82,'boxwood'],[5.1,.54,.30,1.02,'juniper']]:[[4.0,.50,.58,.94,'boxwood'],[5.6,.57,.40,.88,'boxwood']])){
    const x=cx+fx*ahead+rx*side*ahead*ratio+20,y=cz+fz*ahead+rz*side*ahead*ratio+24;
    const id='iowa-r23-'+c.id+'-'+side+'-'+species+'-'+ahead;
    if(!objects.some(o=>o.id===id)&&safe(x,y,w/2))objects.push({id,catalogId:species,x,y,height:h,diameter:w,rotation:side<0?31:137,variant:2});
   }
  }
 }
 // Second cup on the existing original teak table: no furniture replacement.
 const table=extra.find(o=>o.id==='iowa-archive-furniture-life-patio-coffee-table-12.75'&&o.type==='life-patio-coffee-table'&&Math.abs(o.x-12.75)<.02&&Math.abs(o.y-6.55)<.02&&Math.abs(Number(o.rotation)||0)<.01);
 if(table&&!extra.some(o=>o.id==='iowa-r23-patio-second-coffee'||(o.type!=='life-patio-coffee-table'&&Number(o.elevation)>.25&&Math.hypot(o.x-12.52,o.y-6.72)<.18)))extra.push({id:'iowa-r23-patio-second-coffee',type:'life-coffee',x:12.52,y:6.72,width:.17,elevation:.425,rotation:64});
 storage.setItem(key,JSON.stringify(project));storage.setItem(ek,JSON.stringify(extra));storage.setItem(mark,'1');return true;
}


// R24: restore saved full-house architectural views with a 30 mm full-frame
// lens without changing camera sites, targets, solar presets or other scenes.
export function iowaEditorialCamerasR24(){
 return iowaEditorialCamerasR22().map(c=>{
  if(!/^iowa-archive-shot-0[1-4]$/.test(c.id||''))return c;
  const lens=30;
  return {...c,lens,fov:360/Math.PI*Math.atan(18/((16/9)*lens)),zoom:1,
    photoOptics:{...c.photoOptics,lens,verticals:true},twoPoint:true,
    thumb:null};
 });
}
export function installIowaPhotoRestoreR24(project,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||!storage.getItem(key+':hero-r22'))return false;
 const mark=key+':photo-restore-r24',ck=key+':media-v1',vk=key+':saved-view-r36';
 if(storage.getItem(mark))return false;
 let saved=[];try{saved=JSON.parse(storage.getItem(ck)||'[]');if(!Array.isArray(saved))saved=[]}catch{}
 const current=storage.getItem(vk);
 storage.setItem(key+':backup-before-photo-restore-r24',JSON.stringify({cameras:saved,view:current}));
 const defaults=new Map(iowaEditorialCamerasR24().map(c=>[c.id,c]));
 const fixed=saved.map(c=>{
  const preset=defaults.get(c.id);if(!preset||!/^iowa-archive-shot-0[1-4]$/.test(c.id||''))return c;
  return {...c,position:preset.position,target:preset.target,lens:30,fov:preset.fov,zoom:1,
    twoPoint:true,photoOptics:{...c.photoOptics,lens:30,verticals:true},thumb:null};
 });
 storage.setItem(ck,JSON.stringify(fixed.length?fixed:iowaEditorialCamerasR24()));
 try{const active=JSON.parse(current||'null');const preset=defaults.get(active?.id);
  if(preset&&/^iowa-archive-shot-0[1-4]$/.test(active.id))storage.setItem(vk,JSON.stringify({...active,
   position:preset.position,target:preset.target,lens:30,fov:preset.fov,zoom:1,
   twoPoint:true,photoOptics:{...active.photoOptics,lens:30,verticals:true}}));
 }catch{}
 storage.setItem(mark,'1');return true;
}
