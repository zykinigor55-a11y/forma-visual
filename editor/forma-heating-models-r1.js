/* FORMA HEATING R1 — visual approximations of Russian product series, metres, Y up, front +Z.
   Dimensions are visualization parameters, not certified engineering data. */
const A=(id,name,group,shape,w,h,d,pitch=0,section=0,extra={})=>({id,name,group,shape,w,h,d,pitch,section,...extra});
export const MODELS=[
 A('prado-style','PRADO Style Classic','window','panel',1000,500,100,0,0,{smooth:true}),
 A('prado-classic','PRADO Classic','window','panel',1000,500,100),
 A('rifar-3057','RIFAR TUBOG 3057','window','column',990,570,107,45,28,{rows:3}),
 A('kzto-briz','КЗТО Бриз','floor','trench',1500,100,260,0,0,{fan:false}),
 A('kzto-briz-v','КЗТО Бриз В','floor','trench',1800,100,300,0,0,{fan:true}),
 A('varmann-qtherm','VARMANN Qtherm','floor','trench',2000,110,300,0,0,{fan:true}),
 A('techno-kvz','TECHNO Power KVZ','floor','trench',1600,85,150,0,0,{fan:false}),
 A('loten-grey','LOTEN Grey V','wall','profile',380,1750,60,50,30),
 A('loten-line','LOTEN Line V','wall','profile',515,1750,60,65,50),
 A('loten-42','LOTEN 42 V','wall','round',282,1750,42,48,42),
 A('loten-6060','LOTEN 60×60 V','wall','profile',460,1750,60,80,60),
 A('loten-76','LOTEN 76 V','wall','round',322,1750,76,82,76),
 A('loten-cube','LOTEN Cube V','wall','profile',390,1750,40,50,40),
 A('kzto-q30','КЗТО Quadrum 30 V','wall','profile',350,1750,30,40,30,{exposed:true}),
 A('kzto-q50','КЗТО Quadrum 50 V','wall','profile',470,1750,50,60,50,{exposed:true}),
 A('kzto-a40','КЗТО Гармония А40','wall','round',460,1750,40,50,40,{openEnds:true}),
 A('kzto-c40','КЗТО Гармония С40','wall','round',460,1750,40,50,40),
 A('kzto-parallel','КЗТО Параллели В','wall','profile',390,1750,38,25,15,{exposed:true}),
 A('kzto-solo','КЗТО Соло В','wall','oval',455,1750,35,65,52,{exposed:true}),
 A('kzto-mirror','КЗТО Зеркало С','wall','mirror',500,1750,45,0,0),
 A('varmann-maritime','VARMANN Maritime','wall','maritime',480,1800,60,0,0),
 A('varmann-solido','VARMANN Solido','wall','slab',430,1200,40,0,0),
 A('varmann-glass','VARMANN Solido Glass','wall','glass',450,1220,45,0,0,{color:'white'}),
 A('varmann-bless','VARMANN Solido Bless','wall','patina',430,1200,40,0,0,{color:'brass'}),
 A('varmann-vintage','VARMANN Solido Vintage','wall','patina',430,1200,40,0,0,{color:'copper'}),
 A('varmann-dots','VARMANN Solido Dots','wall','dots',430,1200,40,0,0,{color:'bronze'}),
 A('rifar-2180','RIFAR TUBOG 2180','wall','column',450,1800,65,45,28,{rows:2})
];
export const COLORS=[['white','Белый · RAL 9016',0xe8e8e4,.68,0],['black','Чёрный · RAL 9005',0x202122,.64,0],['graphite','Графит · RAL 7024',0x44484b,.63,0],['cashmere','Кашемир',0xb5aa98,.72,0],['bronze','Бронза',0x92745a,.39,.78],['brass','Латунь',0xbca16c,.36,.78],['copper','Медь',0xa46e50,.39,.78],['titanium','Титан',0xadb2b4,.32,.82],['olive','Оливковый',0x747c68,.65,0]];
export const GRILLES=[['silver','Алюминий'],['black','Чёрный'],['graphite','Графит'],['bronze','Бронза'],['oak','Дуб']];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d)=>Number.isFinite(+v)&&v!==''?+v:d;
export function settings(id,opts={}){
 const m=MODELS.find(x=>x.id===id)||MODELS[0],floor=m.group==='floor',sectional=!!m.pitch;
 const n=sectional?Math.round(clamp(num(opts.sections,Math.round((m.w+m.pitch-m.section)/m.pitch)),2,m.group==='window'?60:32)):0;
 const W=sectional?(n-1)*m.pitch+m.section:clamp(num(opts.width,m.w),floor?600:200,floor?4000:m.group==='wall'?1200:3000);
 const H=clamp(num(opts.height,m.h),floor?70:m.group==='window'?200:500,floor?220:m.group==='window'?900:2500);
 const rows=m.shape==='column'?Math.round(clamp(num(opts.rows,m.rows),2,3)):m.shape==='panel'?Math.round(clamp(num(opts.rows,2),1,3)):1;
 const D=m.shape==='column'?(rows===3?107:65):m.shape==='panel'?(rows===1?52:rows===2?100:158):floor?clamp(num(opts.depth,m.d),120,420):m.d;
 return {id:m.id,width:W,height:H,depth:D,sections:n,rows,color:opts.color||m.color||(m.group==='wall'?'graphite':'white'),finish:opts.finish||'satin',connection:opts.connection||'bottomRight',mount:clamp(num(opts.mount,m.group==='wall'?180:120),0,1000),wallGap:clamp(num(opts.wallGap,45),20,120),grille:opts.grille||'silver',direction:opts.direction||'cross',pitch:clamp(num(opts.pitch,12),9,25),grilleOn:opts.grilleOn!==false,detail:opts.detail||'high'};
}
export function buildHeating(T,id,opts={},mergeGeometries=null){
 const cfg=settings(id,opts),m=MODELS.find(x=>x.id===cfg.id),W=cfg.width/1000,H=cfg.height/1000,D=cfg.depth/1000,low=cfg.detail==='low',root=new T.Group();root.name='FORMA_HEATING_'+m.id;
 const parts=new T.Group();parts.name='HEATER_BODY';root.add(parts);
 const c=COLORS.find(x=>x[0]===cfg.color)||COLORS[0];
 const mat=(color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 const paint=mat(c[2],cfg.finish==='matte'?.84:cfg.finish==='gloss'?.24:c[3],c[4]), steel=mat(0x83878a,.37,.83),dark=mat(0x242629,.78,.26), black=mat(0x171719,.83),copper=mat(0xb27951,.36,.85),brass=mat(0xb79a64,.34,.81),rubber=mat(0x252525,.92), white=mat(0xe4e1da,.55),aluminium=mat(0xa6abad,.48,.75);
 const buckets=new Map(),add=(g,p,material,quat,group=parts)=>{let key=group.uuid+'|'+material.uuid;if(!buckets.has(key))buckets.set(key,{group,material,geos:[]});if(quat)g.applyQuaternion(quat);g.translate(...p);buckets.get(key).geos.push(g);};
 const box=(x,y,z,w,h,d,material=paint,group=parts)=>{if(w>0&&h>0&&d>0)add(new T.BoxGeometry(w,h,d),[x,y,z],material,null,group)};
 function rounded(w,h,d,r=.0015){r=Math.min(r,w*.22,h*.22,d*.36);const x=-w/2,y=-h/2,s=new T.Shape();s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r*.45,bevelSegments:low?1:2,steps:1,curveSegments:low?3:6});g.translate(0,0,-d/2+r);return g}
 const rbox=(x,y,z,w,h,d,material=paint,r=.0015,group=parts)=>add(rounded(w,h,d,r),[x,y,z],material,null,group);
 const V=(x,y,z)=>new T.Vector3(x,y,z),Y=V(0,1,0);
 function pipe(a,b,r,material=paint,group=parts,rt=r){const va=V(...a),vb=V(...b),dir=vb.clone().sub(va),len=dir.length();if(len<.00001)return;const q=new T.Quaternion().setFromUnitVectors(Y,dir.normalize());add(new T.CylinderGeometry(rt,r,len,low?10:18,1,false),va.add(vb).multiplyScalar(.5).toArray(),material,q,group)}
 function curve(points,r,material=paint,group=parts){add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),low?16:30,r,low?8:12,false),[0,0,0],material,null,group)}
 function mountAndValves(){
  const g=new T.Group();g.name='BRACKETS_AND_CONNECTION';root.add(g);const gap=cfg.wallGap/1000;
  for(const x of [-W*.33,W*.33])for(const y of [H*.20,H*.80]){box(x,y,-gap/2,.025,.048,gap,steel,g);box(x,y,-gap+.003,.038,.070,.006,steel,g);for(const off of [-.018,.018])pipe([x,y+off,-gap-.002],[x,y+off,-gap+.007],.003,steel,g);}
  if(cfg.connection==='none')return;
  const left=cfg.connection.endsWith('Left'),side=cfg.connection.startsWith('side'),sg=left?-1:1;
  const at=sg*(W/2-.025),z=D*.42;
  if(side){for(const y of [.045,H-.045]){pipe([sg*W/2,y,z],[sg*(W/2+.033),y,z],.010,brass,g);pipe([sg*(W/2+.018),y,z],[sg*(W/2+.037),y,z],.015,steel,g);pipe([sg*(W/2+.037),y,z],[sg*(W/2+.037),y-.045,z],.010,steel,g);}
    pipe([sg*(W/2+.037),H-.045,z],[sg*(W/2+.090),H-.045,z],.020,white,g);for(let i=0;i<12;i++){const a=i*Math.PI/6;box(sg*(W/2+.062),H-.045+Math.sin(a)*.020,z+Math.cos(a)*.020,.038,.003,.003,white,g);}
  }else{for(let k=0;k<2;k++){const x=at-sg*k*.050;pipe([x,0,z],[x,-.035,z],.009,brass,g);pipe([x,-.020,z],[x,-.034,z],.013,steel,g);pipe([x,-.035,z],[x,-.095,z],.008,steel,g);}rbox(at-sg*.025,-.035,z,.080,.028,.034,steel,.002,g);pipe([at,-.035,z],[at+sg*.055,-.035,z],.019,white,g);}
 }
 function panel(){
  const rows=cfg.rows,step=D/rows,ph=H-.014;
  for(let k=0;k<rows;k++){const z=step*(k+.5),th=.023;
   rbox(0,H/2,z,W-.008,ph,th,paint,.003);
   if(!m.smooth||k>0){const count=Math.max(2,Math.floor((W-.02)/.025));for(let j=0;j<count;j++){let x=-W/2+.015+(j+.5)*(W-.03)/count;rbox(x,H/2,z+th/2,.017,ph-.020,.008,paint,.002);}}
   if(k<rows-1||rows===1){const fz=z+step*.37;for(let j=0;j<Math.floor((W-.025)/.016);j++){const x=-W/2+.015+j*.016;box(x,H/2,fz,.0008,H-.055,Math.max(.009,step*.42),paint);}}
  }
  for(const x of [-W/2+.003,W/2-.003])rbox(x,H/2,D/2,.006,H-.006,D-.002,paint,.001);
  for(const z of [.004,D-.004])box(0,H-.003,z,W,.006,.008,paint);
  for(let x=-W/2+.009;x<W/2-.004;x+=.012)box(x,H-.003,D/2,.006,.006,D-.016,paint);
 }
 function column(){const n=cfg.sections,p=m.pitch/1000,r=.014,rows=cfg.rows;
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*p;
   for(let j=0;j<rows;j++){const z=rows===2?.016+j*.033:.016+j*.036;
    pipe([x,.032,z],[x,H-.032,z],r,paint);for(const y of [.025,H-.025]){let g=new T.SphereGeometry(r,low?10:18,low?6:10);g.scale(1,1.3,1);add(g,[x,y,z],paint);}
   }
   for(const y of [.027,H-.027])pipe([x,y,.015],[x,y,D-.015],.016,paint);
   if(i<n-1)for(const y of [.027,H-.027])pipe([x,y,D/2],[x+p,y,D/2],.013,paint);
  }
 }
 function profile(){const n=cfg.sections,p=m.pitch/1000,s=m.section/1000,ex=m.exposed,hy=ex?H-.018:H,sz=m.shape==='round'?s:D,zz=D/2;
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*p;
   if(m.shape==='round'){pipe([x,.003,zz],[x,H-.003,zz],s/2,paint);if(m.openEnds){const g=new T.TorusGeometry(s/2-.002,.0016,low?6:10,low?14:24);g.rotateX(Math.PI/2);add(g,[x,H-.001,zz],paint);pipe([x,H-.018,zz],[x,H-.016,zz],s*.42,dark);}else for(const y of [.002,H-.002])pipe([x,y,zz],[x,y+.002,zz],s*.49,paint);}
   else if(m.shape==='oval'){const g=new T.CylinderGeometry(1,1,hy,low?14:24);g.scale(s/2,1,D/2);add(g,[x,H/2,zz],paint);}
   else rbox(x,H/2,zz,s,hy,sz,paint,.0014);
  }
  const headerZ=ex?.006:Math.max(.008,D*.25);
  for(const y of [ex?.055:.035,H-(ex?.055:.035)]){if(ex)rbox(0,y,headerZ,W,.028,.025,paint,.001);else pipe([-W/2+.008,y,headerZ],[W/2-.008,y,headerZ],.013,paint);}
 }
 function patinaMaterial(){
  if(typeof document==='undefined')return paint;
  const cn=document.createElement('canvas');cn.width=256;cn.height=512;const cx=cn.getContext('2d'),img=cx.createImageData(256,512),d=img.data;let seed=197;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const base=new T.Color(c[2]);for(let y=0;y<512;y++)for(let x=0;x<256;x++){const k=(y*256+x)*4,v=.82+.14*Math.sin(x*.071+y*.039)+.09*Math.cos(x*.17-y*.028)+.06*(rnd()-.5),f=clamp(v,.60,1.15);d[k]=clamp(Math.round(base.r**(1/2.2)*255*f),0,255);d[k+1]=clamp(Math.round(base.g**(1/2.2)*255*f),0,255);d[k+2]=clamp(Math.round(base.b**(1/2.2)*255*f),0,255);d[k+3]=255;}
  cx.putImageData(img,0,0);const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;return mat(0xffffff,.39,.72,{map});
 }
 function slab(){rbox(0,H/2,D*.38,W-.008,H-.008,D*.76,dark,.002);
  const front=m.shape==='glass'?new T.MeshPhysicalMaterial({color:c[2],roughness:.13,metalness:.08,clearcoat:1,clearcoatRoughness:.08}):m.shape==='patina'?patinaMaterial():paint;
  rbox(0,H/2,D-.006,W,H,.012,front,m.shape==='glass'?.003:.0015);
  if(m.shape==='maritime'){let n=Math.max(3,Math.floor(W/.085));for(let i=1;i<n;i++)box(-W/2+i*W/n,H/2,D+.0003,.0009,H-.008,.0006,dark);}
  if(m.shape==='dots'){const step=.013;for(let x=-W/2+.014;x<W/2-.012;x+=step)for(let y=.014;y<H-.012;y+=step){const q=Math.sin(x*21+y*18)+Math.cos(x*30-y*13);if(q<-.62)continue;pipe([x,y,D-.0002],[x,y,D+.0011],.0016,paint);}}
 }
 function mirror(){const border=.063;for(const x of [-W/2+border/2,W/2-border/2]){rbox(x,H/2,D/2,border,H,D,paint,.002);for(let k=0;k<3;k++)rbox(x+(k-1)*.018,H/2,D+.001,.012,H-.012,.004,paint,.001);}for(const y of [.022,H-.022])rbox(0,y,D/2,W,.044,D,paint,.002);const reflect=mat(0xdde1e0,.045,1);rbox(0,H/2,D-.004,W-border*2-.005,H-.08,.008,reflect,.001);}
 function trench(){// top plane y=0, recessed housing, real open grille
  const body=new T.Group();body.name='RECESSED_BOX';root.add(body);const grate=new T.Group();grate.name='REMOVABLE_GRILLE';root.add(grate);
  const rim=mat(0x939698,.40,.83), gr=cfg.grille==='oak'?mat(0xa58a65,.70):mat(({silver:0xaeb4b6,black:0x202122,graphite:0x4a4b4d,bronze:0x967353})[cfg.grille]||0xaeb4b6,.43,.65);
  box(0,-H+.003,0,W,.006,D,dark,body);for(const x of [-W/2+.003,W/2-.003])box(x,-H/2,0,.006,H,D,dark,body);for(const z of [-D/2+.003,D/2-.003])box(0,-H/2,z,W,H,.006,dark,body);
  const hx=W-.070,coreZ=m.fan?-D*.22:0,coreD=D*(m.fan?.34:.60),finH=H*.55,cy=-H+finH/2+.014;
  for(const z of [coreZ-coreD*.30,coreZ+coreD*.30])pipe([-hx/2,cy,z],[hx/2,cy,z],.007,copper,body);
  for(let x=-hx/2;x<hx/2;x+=low?.012:.006)box(x,cy,coreZ,.0009,finH,coreD,aluminium,body);
  for(const x of [-hx/2,hx/2])curve([[x,cy,coreZ-coreD*.3],[x+(x<0?-.015:.015),cy,coreZ],[x,cy,coreZ+coreD*.3]],.007,copper,body);
  if(m.fan){const z=D*.22,R=Math.min(D*.16,H*.26);for(let x=-W/2+.10;x<W/2-.065;x+=.22){box(x,-H+.026,z,.17,.047,R*2.35,black,body);pipe([x-.080,-H+.046,z],[x+.080,-H+.046,z],R*.30,steel,body);for(let j=0;j<12;j++){const a=j*Math.PI/6,g=new T.BoxGeometry(.145,.0015,R*.85);g.rotateX(a);add(g,[x,-H+.046+Math.sin(a)*R*.50,z+Math.cos(a)*R*.50],dark,null,body);}}}
  for(const x of [-W/2+.004,W/2-.004])box(x,-.004,0,.008,.008,D,rim,grate);for(const z of [-D/2+.004,D/2-.004])box(0,-.004,z,W,.008,.008,rim,grate);
  if(cfg.grilleOn){const step=cfg.pitch/1000,bw=step*.55;
    if(cfg.direction==='long'){for(let z=-D/2+.012;z<D/2-.010;z+=step)box(0,-.005,z,W-.018,.010,bw,gr,grate);for(const x of [-W*.32,0,W*.32])box(x,-.012,0,.006,.006,D-.018,black,grate);}
    else{for(let x=-W/2+.012;x<W/2-.010;x+=step)box(x,-.005,0,bw,.010,D-.018,gr,grate);for(const z of [-D*.29,D*.29])box(0,-.012,z,W-.018,.006,.006,black,grate);}
  }
 }
 if(m.shape==='trench')trench();else{if(m.shape==='panel')panel();else if(m.shape==='column')column();else if(['profile','round','oval'].includes(m.shape))profile();else if(m.shape==='mirror')mirror();else slab();mountAndValves();}
 // Merge each material batch; actual section geometry and grille openings are retained.
 for(const {group,material,geos} of buckets.values()){
  let merged=null;if(mergeGeometries){const normalized=geos.map(g=>{const n=g.index?g.toNonIndexed():g;for(const k of Object.keys(n.attributes))if(!['position','normal','uv'].includes(k))n.deleteAttribute(k);n.clearGroups();return n});try{merged=mergeGeometries(normalized,false)}catch{}if(merged){for(const g of new Set([...geos,...normalized]))g.dispose();}else for(const n of normalized)if(!geos.includes(n))n.dispose();}
  for(const geo of merged?[merged]:geos){const mesh=new T.Mesh(geo,material);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);}
 }
 root.userData={...cfg,name:m.name,group:m.group,modelFamily:m.shape,fan:!!m.fan,dimensions:[W,H,D],mounting:m.group==='floor'?'floor-recess':'wall',approximation:true};
 return root;
}
export function disposeHeating(root){const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.isMesh){gs.add(o.geometry);for(const m of [].concat(o.material)){ms.add(m);if(m.map)ts.add(m.map);}}});gs.forEach(g=>g.dispose());ts.forEach(t=>t.dispose());ms.forEach(m=>m.dispose());}
