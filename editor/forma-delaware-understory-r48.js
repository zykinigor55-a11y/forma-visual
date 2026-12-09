// R4.8 DRAFT — native editable FORMA plant instances; no house, light, camera, terrain or material edits.
const PID='project-delaware-premium-r1',MODEL='import-delaware-premium-r1';
// World X/Z metres relative to the centre of the original 44 × 48 m site.
// [catalog, x, z, height, crown diameter]. Planting islands, not a continuous hedge.
export const understoryGroups=Object.freeze([
 {id:'front-left',plants:[
  ['dogwood',-18.2,17.1,1.35,1.95],['willow-nana',-16.4,16.0,.95,1.6],['juniper',-14.9,17.2,.42,1.65],['boxwood',-15.9,18.1,.68,1.12],['fern',-17.5,15.4,.51,.85],['fern-02',-18.9,15.8,.56,.95],['juniper',-19.7,18.1,.43,1.52],['boxwood',-17.2,19.1,.75,1.18]]},
 {id:'left-mid',plants:[
  ['dogwood',-17.4,5.5,1.5,2.1],['willow-nana',-16.4,7.3,1.05,1.55],['boxwood',-15.2,6.1,.73,1.12],['juniper',-16.0,4.7,.42,1.5],['fern-03',-18.7,6.4,.62,1.05],['fern',-18.5,4.2,.48,.85],['willow-nana',-19.4,7.5,1.0,1.55],['juniper',-17.9,8.5,.38,1.55]]},
 {id:'left-woodland',plants:[
  ['dogwood',-18.2,-4.7,1.55,2.05],['willow-nana',-16.0,-5.7,1.12,1.75],['fern-02',-17.3,-3.3,.55,1.02],['fern-03',-19.8,-3.3,.62,1.06],['boxwood',-15.5,-4.0,.7,1.1],['juniper',-16.9,-7.2,.45,1.6],['dogwood',-19.3,-7.7,1.35,1.85]]},
 {id:'front-pine-islands',plants:[
  ['juniper',-7.5,18.6,.37,1.5],['willow-nana',-5.7,18.2,.9,1.55],['fern-02',-7.1,20.0,.54,.92],['boxwood',-4.1,19.3,.65,1.1],['juniper',3.3,19.6,.38,1.45],['fern-03',4.4,18.5,.5,.9],['willow-nana',6.5,19.0,.9,1.55],['juniper',7.9,20.2,.4,1.5]]},
 {id:'front-right',plants:[
  ['dogwood',19.1,16.2,1.4,2.0],['willow-nana',17.2,17.1,1.0,1.65],['juniper',16.2,15.4,.42,1.6],['boxwood',18.1,14.4,.7,1.13],['fern-02',20.5,16.6,.53,.9],['fern',19.0,18.0,.48,.8],['juniper',20.0,19.4,.4,1.48],['boxwood',16.4,18.9,.68,1.1]]},
 {id:'right-woodland',plants:[
  ['dogwood',18.7,-2.0,1.5,2.1],['willow-nana',16.8,-3.3,1.0,1.6],['juniper',15.7,-1.7,.42,1.45],['boxwood',17.3,.1,.76,1.1],['fern-03',19.9,-.6,.55,.95],['fern-02',20.0,-3.6,.56,.93],['dogwood',19.0,-6.8,1.38,1.9]]},
 {id:'rear-transition',plants:[
  ['dogwood',-15.6,-14.5,1.46,2.05],['willow-nana',-13.8,-15.5,.93,1.55],['fern-02',-14.4,-12.9,.55,.95],['juniper',-12.5,-13.6,.4,1.5],['dogwood',16.1,-13.4,1.35,1.9],['willow-nana',14.2,-14.5,1.0,1.6],['fern-03',15.3,-15.7,.57,.97],['juniper',13.5,-12.5,.4,1.55]]}
]);
// Forest Calm sun 320° / 30°: crowns intercept light on the NW/front side,
// giving diagonal shade toward the central lawn without moving the sun or the cameras.
export const shadeTrees=Object.freeze([
 ['oak',-11.7,22.0,12.6,7.4],['maple',.0,22.2,11.0,6.2],['maple',-17.1,.0,10.0,5.4]
]);
const segDistance=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)};
function onPaving(p,x,y,radius){return p.objects.some(o=>o.catalogId==='concrete-pavers'&&Array.isArray(o.points)&&o.points.slice(1).some((b,j)=>segDistance(x,y,o.points[j],b)<(Number(o.width)||1.2)/2+radius+.3))}
export function applyDelawareUnderstoryR48(p){
 if(!p||p.house?.modelKey!==MODEL||!Array.isArray(p.objects))return {added:0,trees:0,shrubs:0};
 const W=Number(p.site?.width),H=Number(p.site?.height);if(W!==44||H!==48)return {added:0,trees:0,shrubs:0,reason:'site dimensions changed'};
 const result={added:0,trees:0,shrubs:0,skipped:[]};
 const add=(id,row,type,index)=>{const [catalogId,wx,wz,height,diameter]=row,x=wx+W/2,y=wz+H/2,r=diameter/2;
  if(p.objects.some(o=>o.id===id))return;
  // Footprint, access, site boundary and existing roots are authoritative.
  const house=p.house,dx=Math.abs(x-house.x),dy=Math.abs(y-house.y);
  const overlapsHouse=dx<house.width/2+(type==='trees'?1:r+.3)&&dy<house.height/2+(type==='trees'?1:r+.3);
  const rootConflict=p.objects.some(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)&&(['trees','shrubs','lights','boulders'].includes(o.type)||['pine','oak','maple','juniper','boxwood','hydrangea','pennisetum','dogwood','willow-nana','fern','fern-02','fern-03'].includes(o.catalogId))&&Math.hypot(o.x-x,o.y-y)<(type==='trees'&&o.type==='trees'?3.2:o.type==='lights'?r+.35:type==='trees'?1.0:o.type==='trees'?.85:Math.max(.5,Math.min(r+Number(o.diameter||1)/2,1.15)*.64)));
  if(x<.5||x>W-.5||y<.5||y>H-.5||overlapsHouse||onPaving(p,x,y,type==='trees'?.45:r)||rootConflict){result.skipped.push(id);return;}
  if(p.objects.length>=500){result.skipped.push(id);return;}
  p.objects.push({id,catalogId,type,x,y,height,diameter,rotation:(index*137.508+31)%360,variant:1+index%3});result.added++;result[type]++;
 };
 shadeTrees.forEach((row,i)=>add('delaware-r48-shade-'+(i+1),row,'trees',i));
 understoryGroups.forEach((g,j)=>g.plants.forEach((row,i)=>add('delaware-r48-'+g.id+'-'+(i+1),row,'shrubs',j*10+i)));
 return result;
}
export async function migrateDelawareUnderstoryR48(pid,storage){
 if(pid!==PID)return false;
 const key='forma-landscape-masterplan-v1-'+pid,mark=key+':understory-r48';
 if(storage.getItem(mark)==='1')return false;
 const raw=storage.getItem(key);if(!raw)return false;
 const p=JSON.parse(raw);if(p.house?.modelKey!==MODEL)return false;
 const report=applyDelawareUnderstoryR48(p);if(report.reason)return false;
 if(report.added){const backup=key+':backup-before-understory-r48';if(!storage.getItem(backup))storage.setItem(backup,raw);storage.setItem(key,JSON.stringify(p));await storage.flush?.();}
 storage.setItem(mark,'1');await storage.flush?.();return report;
}
