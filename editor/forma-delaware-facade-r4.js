// Delaware R4: source-specific facade finish and exact terrace surface anchoring.
// No replacement of original glazing, doors, roof geometry or frontons.
const MODEL='import-delaware-premium-r1',PID='project-delaware-premium-r1';
// R4.2: opening limits measured from the original GLB frame/wall geometry.
// Rear window outside frame x=4.79..5.91, y=.90..2.61;
// rear door outside frame starts at x=6.64. Main door x=7.16..8.38.
const panelSpecs=[
 {id:'front-terrace-junction',a:-.395,b:1.455,z:.40,n:1},
 {id:'rear-to-door-left',a:3.18,b:4.78,z:-8.93,n:-1},
 {id:'rear-to-door-right',a:5.92,b:6.63,z:-8.93,n:-1},
 {id:'rear-under-window',a:4.78,b:5.92,z:-8.93,n:-1,y0:.02,y1:.89},
 {id:'rear-above-window',a:4.78,b:5.92,z:-8.93,n:-1,y0:2.62,y1:2.74},
 {id:'entry-niche-left-back',a:6.66,b:7.15,z:-.20,n:1},
 {id:'entry-niche-right-back',a:8.39,b:8.64,z:-.20,n:1},
 {id:'entry-niche-door-head',a:7.15,b:8.39,z:-.20,n:1,y0:2.62,y1:2.74}
];
const graphite='#202326',roof='#292b2e',timberTint='#b3a092';
function materialCopy(m,name,color){const q=m.clone();q.name=name;q.color.set(color);q.needsUpdate=true;return q;}
function soffitMap(T){
 const c=document.createElement('canvas');c.width=1024;c.height=128;const ctx=c.getContext('2d');
 let seed=807;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 ctx.fillStyle='#816044';ctx.fillRect(0,0,1024,128);
 for(let i=0;i<1000;i++){const y=r()*128,x=r()*1024;ctx.strokeStyle=r()<.5?'rgba(42,27,17,.065)':'rgba(224,175,121,.075)';ctx.lineWidth=.5+r()*1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+120,y+(r()-.5)*3,x+260,y+(r()-.5)*3,x+490,y);ctx.stroke();}
 ctx.fillStyle='#49372b';ctx.fillRect(0,0,1024,2);ctx.fillStyle='#a9825e';ctx.fillRect(0,2,1024,1);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
export function finishDelawareR4(T,root,key){
 if(key!==MODEL||root.userData.delawareR4)return false;
 const normalize=n=>String(n||'').replace(/\./g,'');
 const nodes=[];root.traverse(n=>{if(n.isMesh)nodes.push(n)});
 const find=name=>nodes.find(n=>normalize(n.name)===normalize(name)||normalize(n.userData?.name)===normalize(name));
 const woodSource=find('planken-5.22-00')||nodes.find(n=>/^planken-(?!backing)/.test(n.name)&&n.material?.color)||find('source-08');
 if(!find('source-06')||!find('source-07')||!woodSource?.material?.color){console.error('Delaware R4.1: original mesh contract missing',nodes.map(n=>n.name));return false;}
 const wood=materialCopy(woodSource.material,'Delaware · matched dark thermowood',timberTint);
 wood.roughness=.86;wood.metalness=0;
 const shadow=new T.MeshStandardMaterial({name:'Delaware · dark timber joints',color:'#473329',roughness:.92});
 const metals=new Set(['source-04','source-11','source-12','source-13','source-15','source-16','source-23']);
 const roofs=new Set(['source-06','source-17','source-18','source-19','source-20','source-21']);
 const remove=[];let roofCount=0,metalCount=0;
 root.traverse(n=>{
  if(!n.isMesh)return;
  if(/^return-(66|865)-/.test(normalize(n.name))){remove.push(n);return;} // original return boards overlapped door reveals
  if(roofs.has(n.name)){roofCount++;const m=materialCopy(n.material,'Delaware · matte graphite bitumen shingles',roof);m.roughness=.96;m.metalness=0;n.material=m;}
  else if(metals.has(n.name)){metalCount++;const m=materialCopy(n.material,'Delaware · graphite frames and rainwater system',graphite);m.roughness=.58;m.metalness=.22;n.material=m;}
  else if(/^planken-/.test(n.name)||['source-03','source-08','source-25','source-26'].includes(n.name))n.material=n.name.startsWith('planken-backing')?shadow:wood;
 });
 for(const n of remove)n.removeFromParent();
 const under=find('source-07'),g=under.geometry,p=g.attributes.position,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)/3.2;uv[i*2+1]=p.getZ(i)/.145;}
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 const m=new T.MeshStandardMaterial({name:'Delaware · thermowood board soffit',map:soffitMap(T),color:'#e4d7c8',roughness:.88,metalness:0});under.material=m;
 // Real vertical boards on measured solid facade piers. Keep the original openings.
 const panels=new T.Group();panels.name='Delaware · R4 planken accents';root.add(panels);
 function box(name,x1,x2,y1,y2,z1,z2,mat){
  const o=new T.Mesh(new T.BoxGeometry(x2-x1,y2-y1,z2-z1),mat);o.name=name;o.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);o.castShadow=o.receiveShadow=true;panels.add(o);
 }
 for(const s of panelSpecs){
  const shallow=s.id.startsWith('entry-niche'),a=s.z+s.n*.002,b=s.z+s.n*(shallow?.012:.029),c=s.z+s.n*(shallow?.032:.065),y0=s.y0??.02,y1=s.y1??2.74;
  box('R4.2 '+s.id+' backing',s.a,s.b,y0,y1,Math.min(a,b),Math.max(a,b),shadow);
  const count=Math.max(1,Math.round((s.b-s.a)/.083)),pitch=(s.b-s.a)/count;
  for(let i=0;i<count;i++){const x=s.a+i*pitch+.006;box('R4.2 '+s.id+' board',x,x+pitch-.012,y0,y1,Math.min(b,c),Math.max(b,c),wood);}
 }
 // Return boards inside the recessed entrance: both side faces,
 // finish stops short of the frame and leaves the door opening untouched.
 for(const [x,n] of [[6.65,1],[8.65,-1]]){
  const a=x+n*.002,b=x+n*.012,c=x+n*.032;
  box('R4.2 niche return backing',Math.min(a,b),Math.max(a,b),.02,2.74,-.155,.401,shadow);
  for(let z=-.149;z<.395;z+=.079)box('R4.2 niche return board',Math.min(b,c),Math.max(b,c),.02,2.74,z,Math.min(z+.065,.401),wood);
 }
 // A dark matte timber floor on the original enclosed terrace slab (y=0).
 // Top at 3 mm keeps the existing surface-anchored furniture above the boards.
 const floor=new T.MeshStandardMaterial({name:'Delaware R4.2 · dark matte terrace oak',map:soffitMap(T),color:'#8d8174',roughness:.93,metalness:0});
 floor.map.repeat.set(2,1);floor.map.needsUpdate=true;
 const joints=new T.MeshStandardMaterial({name:'Delaware R4.2 · terrace joints',color:'#302923',roughness:.94});
 box('Terrace R4.2 · dark floor substrate',-3.89,-.405,-.001,.001,-5.49,.395,joints);
 for(let z=-5.49;z<.394;z+=.145)box('Terrace R4.2 · dark floor board',-3.89,-.405,.001,.003,z,Math.min(z+.140,.395),floor);
 // Real 3D linen curtains inside the glass line, open in the middle.
 // Restrained greige, vertical folds, no opaque wall across the terrace.
 const textile=new T.MeshStandardMaterial({name:'Delaware R4.2 · warm grey linen',color:'#b2a898',roughness:1,metalness:0,side:T.DoubleSide});
 const rail=new T.MeshStandardMaterial({name:'Delaware R4.2 · graphite curtain track',color:'#343333',roughness:.7,metalness:.1});
 function drape(name,a,b,height,depth,axis){
  const nx=Math.max(36,Math.ceil((b-a)*100)),ny=22,pos=[],uv=[],idx=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny,t=a+(b-a)*u;
   const wave=.037*Math.sin(u*Math.PI*2*Math.max(4,Math.round((b-a)*13)))+.012*Math.sin(u*19+v*1.1);
   const y=.035+v*(height-.035)+.012*Math.sin(u*19)*(1-v);
   pos.push(axis==='z'?depth+wave:t,y,axis==='z'?t:depth+wave);
   uv.push(u,v);
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;idx.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,textile);mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=true;panels.add(mesh);
 }
 // The glazed wall at x=-3.85 has a clear central zone. Keep fabric on the
 // inside (x>-3.85), out of the doorway and off the dining table.
 box('Terrace curtain track · long',-3.74,-3.69,2.40,2.43,-5.38,.29,rail);
 drape('Terrace linen · left gathered',-5.31,-4.57,2.40,-3.68,'z');
 drape('Terrace linen · right gathered',-.50,.22,2.40,-3.68,'z');
 // Return towards the front glass, leave the central access unobstructed.
 box('Terrace curtain track · return',-3.72,-.56,2.40,2.43,.16,.21,rail);
 drape('Terrace linen · corner gathered',-3.56,-3.04,2.40,.11,'x');
 drape('Terrace linen · wall gathered',-1.10,-.62,2.40,.11,'x');
 // Darken the existing horizontal fascia faces only, leaving the soffit timber.
 root.userData.delawareR4=true;root.userData.delawareFinishReport={version:'R4.2',roofCount,metalCount,panelCount:panelSpecs.length,boards:panels.children.filter(n=>n.name.includes(' board')).length,curtains:4};root.updateMatrixWorld(true);return true;
}
export function snapDelawareFurniture(T,host,o,g,p){
 if(!host||!/^delaware-r3-furniture-/.test(o.id||''))return null;
 const datum=host.getObjectByName('Delaware · Terrace R3');if(!datum)return null;
 host.updateMatrixWorld(true);
 const local=datum.worldToLocal(new T.Vector3(p.x,0,p.z));
 const x=local.x,z=local.z;
 const enclosed=x>=-3.90&&x<=-.40&&z>=-5.51&&z<=.40;
 const outdoor=x>=-5.20&&x<=-.40&&z>=-8.93&&z<=1.00&&!enclosed;
 if(!enclosed&&!outdoor)return null;
 const floor=enclosed?0:-.04,decor=['life-place','life-carafe'].includes(o.type);
 const target=datum.localToWorld(new T.Vector3(x,floor+(decor?.755:0),z)).y;
 g.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(g);
 const min=Number.isFinite(bounds.min.y)?bounds.min.y-g.position.y:0;
 // Set feet/bottom on the actual fitted surface, not nominal terrain elevation.
 return target-min+.006;
}
export function offsetDelawareSconce(o){
 if(!/^delaware-wall-/.test(o.id||'')||!Array.isArray(o.anchor)||!Array.isArray(o.normal))return null;
 const x=o.anchor[0]+5.12500143,z=o.anchor[2]-3.86500216;
 const y=o.anchor[1]-1.82000005;const s=panelSpecs.find(s=>x>=s.a&&x<=s.b&&y>=(s.y0??.02)&&y<=(s.y1??2.74)&&Math.abs(z-s.z)<.2&&o.normal[2]*s.n>.8);
 if(!s)return null;
 const a=o.anchor.slice();a[2]=s.z+3.86500216+s.n*.068;return a;
}
export async function migrateDelawareR4(pid,storage){
 if(pid!==PID)return;const k='forma-landscape-masterplan-v1-'+pid,mark=k+':facade-r4';
 if(localStorage.getItem(mark+':42')==='1')return;
 const p=JSON.parse(storage.getItem(k)||'null');if(p?.house?.modelKey!==MODEL)return;
 if(/^Делавэр · Premium R(?:[1234](?:\.1)?)$/.test(p.title))p.title='Делавэр · Premium R4.2';
 storage.setItem(k,JSON.stringify(p));await storage.flush?.();localStorage.setItem(mark+':42','1');
}
