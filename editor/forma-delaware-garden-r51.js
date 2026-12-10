// Delaware R51: editable native garden, fixed roots, no changes to house/terrain/light.
import {normalizeFence,perimeterPoints,validateFenceOpenings} from './forma-landscape-fence-r213.js?v=R213';
const PID='project-delaware-premium-r1',MODEL='import-delaware-premium-r1';
export const overviewShotsR51=[
 ['Главный · дом целиком',[6,1.95,21.5],[0,2.7,.3],24],
 ['Терраса и главный фасад · общий',[-9,1.95,21],[0,2.7,.1],24],
 ['Задний фасад и терраса · общий',[-9,1.95,-21],[0,2.7,0],24],
 ['Торец и задний фасад · общий',[9,1.95,-21],[0,2.7,0],24]
];
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const axes=overviewShotsR51.map(([,p,t,l])=>{const n=Math.hypot(t[0]-p[0],t[2]-p[2]);return {x:p[0],z:p[2],fx:(t[0]-p[0])/n,fz:(t[2]-p[2])/n,l}});
const coordinate=(a,depth,side)=>({x:a.x+a.fx*depth-a.fz*side,z:a.z+a.fz*depth+a.fx*side});
const cameraPlane=(a,x,z)=>({depth:(x-a.x)*a.fx+(z-a.z)*a.fz,side:-(x-a.x)*a.fz+(z-a.z)*a.fx});
function blocks(x,z,tree){return axes.some(a=>{const q=cameraPlane(a,x,z);return q.depth>0&&q.depth<15&&Math.abs(q.side)<Math.min(3.2,q.depth*.37)+(tree?.diameter||0)*.20;});}
function distSegment(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy);}
function paving(p,x,y,r){return p.objects.some(o=>o.catalogId==='concrete-pavers'&&Array.isArray(o.points)&&o.points.slice(1).some((b,j)=>distSegment(x,y,o.points[j],b)<(Number(o.width)||1.2)/2+r+.3));}
export function applyDelawareGardenR51(p,extra){
 if(p?.house?.modelKey!==MODEL||p.site?.width!==44||p.site?.height!==48||!Array.isArray(p.objects)||!Array.isArray(extra))return null;
 const W=p.site.width,H=p.site.height,halfW=W/2,halfH=H/2;
 const tree=o=>o.type==='trees'||['pine','oak','birch','maple','spruce'].includes(o.catalogId);
 const report={trees:0,shrubs:0,moved:0,removedLegacyFences:0,fences:0};
 const isLegacy=o=>o.type==='fence'&&o.fence?.style!=='louver'&&!(o.fence?.openings?.length);
 for(let i=extra.length-1;i>=0;i--)if(isLegacy(extra[i])){extra.splice(i,1);report.removedLegacyFences++;}
 // Existing surveyed boundaries and gates are retained; only infill/style is changed.
 const fences=extra.filter(o=>o.type==='fence'&&Array.isArray(o.points)&&o.points.length>=2);
 const picket=o=>{
  const f=normalizeFence(o);f.color='graphite';
  for(let i=0;i<o.points.length-1;i++){f.sideStyles[i]='picket';f.sideFinishes[i]={...(f.sideFinishes[i]||{}),color:'graphite'};}
  const next=normalizeFence(f);
  if(!validateFenceOpenings({...o,fence:next})){o.fence=next;report.fences++;return true;}
  return false;
 };
 fences.forEach(picket);
 if(!fences.some(o=>o.perimeter)){
  const points=perimeterPoints(p.site),o={id:'delaware-r51-perimeter',type:'fence',perimeter:true,points,x:points[0].x,y:points[0].y,rotation:0,fence:normalizeFence({height:1.8,color:'graphite',pitch:.12,openings:[{side:2,kind:'wicket',offset:19.2,width:1.2}]})};
  if(points.length>=4&&picket(o))extra.push(o);
 }
 // Only prior FORMA-authored trees, never unrelated user plantings, may move.
 for(const o of p.objects.filter(o=>tree(o)&&/^delaware-(?:r2-|r48-|garden-)/.test(o.id||''))){
  const x=o.x-halfW,z=o.y-halfH;if(!blocks(x,z,o))continue;
  const side=x<0?-1:1, candidates=[{x:side*19,z:Math.sign(z||1)*15},{x:side*20,z:Math.sign(z||1)*11},{x:-side*20,z:Math.sign(z||1)*17},{x:side*19.5,z:-Math.sign(z||1)*18}];
  const q=candidates.find(v=>!blocks(v.x,v.z,o)&&!paving(p,v.x+halfW,v.z+halfH,.5)&&!p.objects.some(b=>b!==o&&tree(b)&&d(b,{x:v.x+halfW,y:v.z+halfH})<3.0));
  if(q){o.x=q.x+halfW;o.y=q.z+halfH;report.moved++;}
 }
 const plant=(id,catalogId,type,wx,wz,height,diameter)=>{
  if(p.objects.some(o=>o.id===id)||p.objects.length>=500)return false;
  const x=wx+halfW,y=wz+halfH,r=diameter/2;
  if(x<.6||y<.6||x>W-.6||y>H-.6||paving(p,x,y,type==='trees'?.55:r))return false;
  if(Math.abs(x-p.house.x)<p.house.width/2+(type==='trees'?1:r+.3)&&Math.abs(y-p.house.y)<p.house.height/2+(type==='trees'?1:r+.3))return false;
  if(type==='trees'&&blocks(wx,wz,{diameter}))return false;
  if(p.objects.some(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)&&(tree(o)||o.type==='shrubs'||o.type==='lights'||['square-bollard','spike-spot','boxwood','juniper','hydrangea'].includes(o.catalogId))&&d(o,{x,y})<(type==='trees'&&tree(o)?2.7:type==='trees'?1.0:tree(o)?.65:.65)))return false;
  p.objects.push({id,catalogId,type,x,y,height,diameter,rotation:(p.objects.length*137.508)%360,variant:1+p.objects.length%3});report[type]++;return true;
 };
 // Fixed plant positions derived from each camera's world-space frustum.
 // The camera never carries vegetation with it. Shared placements are deduplicated.
 axes.forEach((a,i)=>{
  for(const sign of [-1,1]){
   const flank=sign<0?'left':'right';
   for(const [depth,offset] of [[5.0,4.6],[6.5,5.7],[4.0,3.8],[7.5,6.6]]){
    const q=coordinate(a,depth,sign*offset);
    if(plant('delaware-r51-tree-'+i+'-'+flank,sign<0?'oak':'birch','trees',q.x,q.z,sign<0?10.8:12.0,sign<0?6.6:5.0))break;
   }
   for(let j=0;j<4;j++){
    const q=coordinate(a,3.0+j*.64,sign*(1.9+j*.44));
    plant('delaware-r51-shrub-'+i+'-'+flank+'-'+j,['boxwood','willow-nana','juniper','fern-02'][j],'shrubs',q.x,q.z,[.82,1.05,.45,.58][j],[1.40,1.70,1.50,1.05][j]);
   }
  }
 });
 return report;
}
export async function migrateDelawareGardenR51(pid,storage){
 if(pid!==PID)return null;
 const key='forma-landscape-masterplan-v1-'+pid,ek='forma-landscape-3d-extra-v1-'+pid,mark=key+':garden-r51';
 if(localStorage.getItem(mark)==='1')return null;
 const raw=storage.getItem(key),rawExtra=storage.getItem(ek)||'[]';if(!raw)return null;
 const p=JSON.parse(raw),extra=JSON.parse(rawExtra),report=applyDelawareGardenR51(p,extra);if(!report)return null;
 const panoKey='forma-panorama-r198-'+pid,natureKey=key+':nature-r8',camKey=key+':media-v1',viewKey=key+':saved-view-r36';
 let old=[];try{old=JSON.parse(localStorage.getItem(camKey)||'[]');if(!Array.isArray(old))old=[];}catch{}
 const backup=key+':backup-before-import-r6';
 // Preserve an independent rollback record in IndexedDB when localStorage is full.
 const snapshot={project:raw,extra:rawExtra,cameras:old,view:storage.getItem(viewKey),panorama:localStorage.getItem(panoKey),nature:localStorage.getItem(natureKey)};
 const db=await new Promise((ok,fail)=>{const r=indexedDB.open('FORMA_GARDEN_BACKUPS_R51',1);r.onupgradeneeded=()=>r.result.createObjectStore('backups');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});
 try{await new Promise((ok,fail)=>{const t=db.transaction('backups','readwrite'),os=t.objectStore('backups'),r=os.get(pid);r.onsuccess=()=>{if(r.result===undefined)os.add(snapshot,pid)};t.oncomplete=ok;t.onerror=t.onabort=()=>fail(t.error);});}finally{db.close();}
 const solar=JSON.parse(storage.getItem('forma-landscape-3d-sun-v1-'+pid)||'{}').settings||{},ambient=JSON.parse(storage.getItem('forma-landscape-3d-atmosphere-v1-'+pid)||'{}');
 const updated=overviewShotsR51.map(([name,position,target,lens],i)=>{const id='delaware-camera-'+(i+1),prev=old.find(c=>c.id===id)||{};return {...prev,id,name:String(i+1).padStart(2,'0')+' · '+name,position,target,lens,fov:360/Math.PI*Math.atan(18/(16/9*lens)),zoom:1,aspect:'16:9',twoPoint:true,atmosphere:structuredClone(p.atmosphere),solar:{...solar},ambient:{...ambient},exposure:prev.exposure??1};});
 const cameras=[...updated,...old.filter(c=>!updated.some(v=>v.id===c.id))];
 // Keep the 2 close-up presets if they are absent from old storage.
 for(const [i,name,position,target,lens] of [[5,'Вход · планкен и свет',[5.3,2.9,12.7],[2.7,2.85,4.1],43],[6,'Терраса · сервировка и подсветка',[-14.3,2.9,5.9],[-7.4,2.8,1.4],36]])if(!cameras.some(c=>c.id==='delaware-camera-'+i))cameras.push({...updated[0],id:'delaware-camera-'+i,name:'0'+i+' · '+name,position,target,lens,fov:360/Math.PI*Math.atan(18/(16/9*lens))});
 localStorage.setItem(camKey,JSON.stringify(cameras));
 localStorage.setItem(panoKey,JSON.stringify({near:{type:'mixed',distance:50,height:30,rotation:18},far:{type:'mixed',distance:260,height:40,rotation:81},haze:12,blur:2,season:p.atmosphere?.season||'summer'}));
 localStorage.setItem(natureKey,JSON.stringify({enabled:true,type:'mixed',density:95,distance:5,transition:92,preview:true}));
 localStorage.setItem(key+':viewport-r124','1');
 storage.setItem(key,JSON.stringify(p));storage.setItem(ek,JSON.stringify(extra));storage.setItem(viewKey,JSON.stringify(updated[0]));
 await storage.flush?.();localStorage.setItem(mark,'1');return report;
}
