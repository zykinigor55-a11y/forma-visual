// Delaware R2: one-time non-destructive upgrade. No changes to the house GLB or camera geometry.
import {PRESETS} from './botanical-lab/botanical-light-r104.js?v=104';
const forest=PRESETS.find(p=>p.id==='forest');
export const forestSolar={...forest.solar},forestAmbient={...forest.ambient};
export function applyDelawareForest(p){
 p.atmosphere={...p.atmosphere,time:forest.time,season:forest.season,weather:forest.weather,effects:{...p.atmosphere?.effects,surfaceWetness:0,rainIntensity:0,puddles:0}};
 if(p.title==='Делавэр · Premium R1')p.title='Делавэр · Premium R2';
 if(!Array.isArray(p.objects))p.objects=[];
 const W=Number(p.site?.width)||44,H=Number(p.site?.height)||48;
 // Foreground flanks, open view axes, middle layer, deep background.
 // Locations are composition candidates; original house and paths remain untouched.
 const pines=[[-6.3,20.8,15.2,6.6], [20.7,14.4,16.3,7.0],[-19.8,14.0,16.0,6.8],[5.3,20.8,15.0,6.2],[-16.4,-21.5,17.2,7.2],[15.4,-21.1,16.8,6.8],[-19.6,-11.3,13.2,5.8],[19.9,-11.7,14.6,6.0]];
 const junipers=[[-5.5,7.0,.38,1.30],[-3.4,7.0,.32,1.15],[-1.4,6.8,.34,1.22],[5.5,6.7,.32,1.15],[8.0,6.8,.4,1.35],[10.9,6.7,.36,1.25],[12.2,3.8,.35,1.20],[12.4,-3.9,.38,1.28],[-14.6,7.0,.44,1.55],[-17.9,12.7,.42,1.5],[18.9,14.0,.42,1.45],[-6.1,-7.0,.33,1.20],[4.3,-7.1,.38,1.30],[9.2,-7.1,.34,1.25]];
 const append=(catalogId,kind,rows)=>rows.forEach(([x,z,height,diameter],i)=>{const id='delaware-r2-'+catalogId+'-'+(i+1),sx=x+W/2,sy=z+H/2;
  if(sx<.3||sy<.3||sx>W-.3||sy>H-.3||p.objects.some(o=>o.id===id||o.catalogId===catalogId&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&Math.hypot(o.x-sx,o.y-sy)<(kind==='trees'?2.4:.60)))return;
  p.objects.push({id,catalogId,type:kind,x:sx,y:sy,height,diameter,rotation:(i*137.5+21)%360,variant:1+i%3});
 });
 append('pine','trees',pines);append('juniper','shrubs',junipers);return p;
}
export function forestCamera(c,p){return {...c,atmosphere:structuredClone(p.atmosphere),solar:{...forestSolar},ambient:{...forestAmbient}};}
export async function migrateDelawareForest(pid,storage){
 if(pid!=='project-delaware-premium-r1')return false;
 const k='forma-landscape-masterplan-v1-'+pid,mark=k+':forest-r2';
 if(localStorage.getItem(mark)==='1')return false;
 const raw=storage.getItem(k);if(!raw)return false;
 const p=JSON.parse(raw);if(p.house?.modelKey!=='import-delaware-premium-r1')return false;
 // Keep the user's existing scene, furniture and all camera positions.
 let cameras=[];try{cameras=JSON.parse(localStorage.getItem(k+':media-v1')||'[]')}catch{}
 if(!Array.isArray(cameras))cameras=[];
 const oldView=storage.getItem(k+':saved-view-r36');
 if(!localStorage.getItem(k+':backup-before-forest-r2'))localStorage.setItem(k+':backup-before-forest-r2',JSON.stringify({project:p,cameras,view:oldView,solar:storage.getItem('forma-landscape-3d-sun-v1-'+pid),ambient:storage.getItem('forma-landscape-3d-atmosphere-v1-'+pid)}));
 applyDelawareForest(p);
 storage.setItem(k,JSON.stringify(p));
 storage.setItem('forma-landscape-3d-sun-v1-'+pid,JSON.stringify({time:'day',settings:forestSolar}));
 storage.setItem('forma-landscape-3d-atmosphere-v1-'+pid,JSON.stringify(forestAmbient));
 const updated=cameras.map(c=>String(c?.id||'').startsWith('delaware-camera-')?forestCamera(c,p):c);
 localStorage.setItem(k+':media-v1',JSON.stringify(updated));
 const first=updated.find(c=>c.id==='delaware-camera-1');
 if(first)storage.setItem(k+':saved-view-r36',JSON.stringify(first));
 else if(oldView){try{storage.setItem(k+':saved-view-r36',JSON.stringify(forestCamera(JSON.parse(oldView),p)))}catch{}}
 await storage.flush?.();localStorage.setItem(k+':viewport-r124','1');localStorage.setItem(mark,'1');return true;
}
