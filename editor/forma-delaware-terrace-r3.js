// Delaware R3: source-coordinate terrace repair; original imported bytes are retained.
import {heightAt} from './forma-landscape-3d-geometry.js?v=square-ground-v2-2';
import {resampleTerrainGrid,TERRAIN_GRID} from './forma-landscape-3d-terrain-grid.js?v=grid192-20261126';
import {lifestylePlacements,lifestyleById} from './forma-lifestyle-v1.js?v=8';
const PID='project-delaware-premium-r1',MODEL='import-delaware-premium-r1';
const X0=5.12500143,Z0=-3.86500216,BASE=1.82000005;
export function repairDelawareTerrace(T,root,key){
 if(key!==MODEL||root.userData.delawareTerraceR3)return false;
 const find=n=>root.getObjectByName(n);
 if(!['source-29','source-34','source-35','source-40','source-04'].every(n=>find(n)?.isMesh))return false;
 root.updateMatrixWorld(true);const original=new T.Box3().setFromObject(root);
 // Remove the former freestanding retaining block, low timber deck and its LED.
 for(const n of ['source-34','source-35','source-40','terrace-edge-led'])find(n)?.removeFromParent();
 // Preserve entrance steps and enclosed terrace floor at 0.000. Remove only
 // original west-side stair faces / supports, not any house wall or glazing.
 for(const n of ['source-29','source-10','source-27']){
  const m=find(n);if(!m?.isMesh)continue;
  const g=m.geometry,p=g.attributes.position,idx=g.index,keep=[];
  for(let i=0;i<(idx?idx.count:p.count);i+=3){
   const ids=[0,1,2].map(j=>idx?idx.getX(i+j):i+j),xs=ids.map(j=>p.getX(j)),ys=ids.map(j=>p.getY(j));
   if(Math.min(...xs)<-3.90-.0001&&Math.max(...xs)<=-3.89&&Math.max(...ys)<-.035)continue;
   keep.push(...ids);
  }
  g.setIndex(keep);g.clearGroups();g.computeBoundingBox();g.computeBoundingSphere();
 }
 const group=new T.Group();group.name='Delaware · Terrace R3';root.add(group);
 const M=(name,color,roughness=.88)=>new T.MeshStandardMaterial({name,color,roughness,metalness:0});
 const graphite=M('Terrace R3 · graphite retaining base','#303234'),stone=M('Terrace R3 · warm grey stone','#77736b'),deck=M('Terrace R3 · matte thermowood','#75604b',.82),joint=M('Terrace R3 · dark joints','#48433b'),led=new T.MeshStandardMaterial({name:'Terrace R3 · recessed warm LED 2700K',color:'#f9dbac',emissive:'#ffbc6a',emissiveIntensity:1.7,roughness:.5});
 function box(name,x1,x2,y1,y2,z1,z2,mat){
  const g=new T.BoxGeometry(x2-x1,y2-y1,z2-z1),m=new T.Mesh(g,mat);m.name=name;m.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
 }
 // Continuous supporting slab directly under the original glazing profiles.
 box('Glazing foundation · zero gap',-3.91,-.40,-.52,-.003,-5.51,.40,graphite);
 // The open wrap-around deck is 40 mm below the interior floor.
 box('Continuous terrace podium',-5.20,-.40,-1.82,-.075,-8.93,1.00,graphite);
 // Keep the glassed interior floor unobstructed; planks only outdoors.
 const zones=[[-5.20,-3.90,-8.93,1.00],[-3.90,-.40,-8.93,-5.51],[-3.90,-.40,.40,1.00]];
 for(const [a,b,c,d] of zones){
  box('Deck substrate',a,b,-.075,-.047,c,d,joint);
  for(let z=c;z<d-.004;z+=.145)box('Thermowood board',a,b,-.047,-.040,z,Math.min(d,z+.139),deck);
 }
 // Four 150 mm risers, 320 mm treads, a broad descent towards the garden.
 const z1=-5.85,z2=-2.15;
 for(let i=0;i<4;i++){const a=-5.20-.32*(i+1),b=-5.20-.32*i,top=-.04-.15*(i+1);
  box('Step '+(i+1)+' · graphite substructure',a,b,-1.82,top-.045,z1,z2,graphite);
  box('Step '+(i+1)+' · stone tread',a-.012,b,top-.045,top,z1,z2,stone);
  box('Step '+(i+1)+' · recessed light',a+.006,a+.014,top-.055,top-.044,z1+.10,z2-.10,led);
 }
 box('Lower stone landing',-6.70,-6.48,-1.82,-.64,z1-.12,z2+.12,stone);
 // Low graphite edge, no white freestanding objects.
 for(const [a,b] of [[-8.93,z1],[z2,1.00]])box('Retaining edge',-5.24,-5.20,-1.82,-.055,a,b,graphite);
 // Preserve exact original fitting box, even though demolished parts extended
 // past the new podium. Degenerate, invisible geometry has no pickable faces.
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...original.min.toArray(),...original.max.toArray(),...original.min.toArray()],3));g.computeBoundingBox();
 const anchor=new T.Mesh(g,new T.MeshBasicMaterial({visible:false}));anchor.name='Original fit envelope · invisible';anchor.visible=false;group.add(anchor);
 root.userData.delawareTerraceR3=true;root.updateMatrixWorld(true);return true;
}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function terraceTerrain(values,w,h){
 const n=TERRAIN_GRID,old=resampleTerrainGrid(values,n),out=old.slice();
 // Lower landing is at absolute height 1.18m; near the retaining walls
 // a level shelf transitions smoothly to the existing grade over 3.5m.
 for(let iz=0;iz<=n;iz++)for(let ix=0;ix<=n;ix++){
  const x=ix/n*w-w/2,z=iz/n*h-h/2, sx=x+X0,sz=z+Z0;
  if(sx>-.5||sx<-11||sz<-12||sz>3.5)continue;
  const dx=sx<-6.7?-6.7-sx:sx>-3.90?sx+3.90:0;
  const dz=sz<-8.93?-8.93-sz:sz>1?sz-1:0;
  const blend=(1-smooth(dx/3.5))*(1-smooth(dz/2.5));
  const target=BASE-.64-.14*smooth((-6.7-sx)/2.5);
  const k=iz*(n+1)+ix;out[k]=Math.round((old[k]*(1-blend)+target*blend)*1000)/1000;
 }
 return out;
}
export async function migrateDelawareTerrace(pid,storage,terrain,queue,flush,terrainKey){
 if(pid!==PID)return terrain;
 const key='forma-landscape-masterplan-v1-'+pid,mark=key+':terrace-r3',extraKey='forma-landscape-3d-extra-v1-'+pid;
 if(localStorage.getItem(mark)==='1')return terrain;
 const p=JSON.parse(storage.getItem(key)||'null');if(p?.house?.modelKey!==MODEL)return terrain;
 const w=p.site.width,h=p.site.height;const fixed=terraceTerrain(terrain,w,h);
 let extra=JSON.parse(storage.getItem(extraKey)||'[]');if(!Array.isArray(extra))extra=[];
 // Replace only the authored dining set, not any user's other objects.
 const remove=new Set(['delaware-lantern']);extra=extra.filter(o=>!remove.has(o.id)&&!/^delaware-life-\d+$/.test(o.id)&&!/^delaware-r3-furniture-/.test(o.id));
 let serial=0;
 function add(type,x,z,rotation=0,above=0,floor=0){
  const wx=x-X0,wz=z-Z0,ground=heightAt(fixed,TERRAIN_GRID,w,h,wx,wz);
  extra.push({id:'delaware-r3-furniture-'+serial++,type,x:wx+w/2,y:wz+h/2,width:lifestyleById(type).width,rotation,elevation:BASE+floor+above-ground});
 }
 // Enclosed dining: 2.05m teak table, four catalogue chairs, place settings.
 for(const q of lifestylePlacements('life-set-dining',0,0,()=>''))add(q.type,-2.16+q.y,-2.55-q.x,(q.rotation||0)+90,q.elevation||0);
 // Open deck beyond the glass wall: catalogue seating and coffee table.
 add('life-patio-sofa',-2.08,-7.95,0,0,-.04);
 add('life-patio-coffee-table',-2.08,-6.78,0,0,-.04);
 add('life-lantern',-4.77,-7.8,0,0,-.04);
 if(/^Делавэр · Premium R[12]$/.test(p.title))p.title='Делавэр · Premium R3';
 storage.setItem(key,JSON.stringify(p));storage.setItem(extraKey,JSON.stringify(extra));
 queue(terrainKey,fixed);await flush(terrainKey);await storage.flush?.();localStorage.setItem(mark,'1');return fixed;
}

// R4.3: align the entry approach to the three closed risers; keep the rest
// of the user's terrain and the R3 west terrace intact.
export function entryGradeR43(values,p){
 const n=TERRAIN_GRID,w=Number(p.site.width),h=Number(p.site.height),b=p.house;
 const old=resampleTerrainGrid(values,n),out=old.slice();
 const cx=Number(b.x)-w/2,cz=Number(b.y)-h/2;
 const theta=-(Number(b.rotation)||0)*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta);
 const k=Math.min(Number(b.width)/23.65004062,Number(b.height)/12.92999553);
 if(!Number.isFinite(k)||k<=0)return out;
 const base=heightAt(old,n,w,h,cx,cz);
 const landing=base+(BASE-.465)*k;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const dx=i/n*w-w/2-cx,dz=j/n*h-h/2-cz;
  const x=(c*dx-s*dz)/k+X0,z=(s*dx+c*dz)/k+Z0;
  if(x<3.8||x>11.5||z<.4||z>7.5)continue;
  const wx=1-smooth(Math.max(5.7-x,x-9.6,0)/1.9);
  const wz=1-smooth(Math.max(0,z-2.45)/5.05);
  const near=wx*wz;
  const idx=j*(n+1)+i;
  // Flat landing at the last riser, then a soft approach to the original lawn.
  // Never raise grade above the lowest tread (0.15m clearance).
  const desired=landing-.012*Math.max(0,z-1.9)*k;
  out[idx]=Math.round((old[idx]*(1-near)+desired*near)*1000)/1000;
 }
 return out;
}
export async function migrateDelawareEntryR43(pid,storage,terrain,queue,flush,terrainKey){
 if(pid!==PID)return terrain;
 const key='forma-landscape-masterplan-v1-'+pid,mark=key+':entry-r43';
 if(localStorage.getItem(mark)==='1')return terrain;
 const p=JSON.parse(storage.getItem(key)||'null');
 if(p?.house?.modelKey!==MODEL||!p.site)return terrain;
 const fixed=entryGradeR43(terrain,p);
 queue(terrainKey,fixed);await flush(terrainKey);localStorage.setItem(mark,'1');return fixed;
}
