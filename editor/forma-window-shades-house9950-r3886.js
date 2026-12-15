import {fabricMaps} from './forma-curtain006-fabrics.js?v=9-mime';
// FORMA Window Shades R1: actual mesh generators; local top centre, positive Z toward room, metres.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
export function normalizeShade(config={}){
 return {type:['roman','venetian','roller'].includes(config.type)?config.type:'roman',width:clamp(finite(config.width,.85),.25,3),height:clamp(finite(config.height,1.6),.35,3.5),drop:clamp(finite(config.drop,.65),0,1),tilt:clamp(finite(config.tilt,28),-80,80),slat:clamp(finite(config.slat,.05),.025,.07),fabric:['softLinen','linen','cotton','blackout'].includes(config.fabric)?config.fabric:'softLinen',color:/^#[0-9a-f]{6}$/i.test(config.color||'')?config.color:'#c9beac',finish:['wood','aluminium'].includes(config.finish)?config.finish:'wood'};
}
// Sequential fold stacking from the lower hem, with a continuous two-sided cloth shell.
// R3: rounded cloth loops, progressive lower-fold stacking, physical cloth arc length.
// R4: monotonic fold sections with rounded tips and continuous cloth arc length.
export function romanProfile(h,drop){
 const n=Math.max(2,Math.round((h-.06)/.28)),L=(h-.06)/n,stack=Math.min(.073,L*.65),ys=[.006],zs=[0],s=[0],fold=[0];let y=0;
 for(let j=0;j<n;j++){
  const f=clamp(drop*n-j,0,1),q=1-f,pitch=stack+(L-stack)*f,yy=[],bell=[];
  for(let k=0;k<=64;k++){const t=k/64,B=Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.6)*(1+.10*q*Math.sin(2*Math.PI*t+.35*j));bell.push(B);yy.push(pitch*(t-.52*q*Math.sin(2*Math.PI*t)/(2*Math.PI)+.065*q*Math.sin(Math.PI*t)**2));}
  const length=d=>{let len=0;for(let k=1;k<=64;k++)len+=Math.hypot(yy[k]-yy[k-1],d*(bell[k]-bell[k-1]));return len};
  let lo=0,hi=L*.7;for(let k=0;k<24;k++){const d=(lo+hi)/2;if(length(d)<L)lo=d;else hi=d;}
  const depth=Math.max(.0012,(lo+hi)/2),arc=length(depth);let traveled=0;
  for(let k=1;k<=64;k++){traveled+=Math.hypot(yy[k]-yy[k-1],depth*(bell[k]-bell[k-1]));ys.push(.006+y+yy[k]);zs.push(depth*bell[k]);s.push(j*L+L*traveled/arc);fold.push(q*Math.sin(Math.PI*k/64)**2);}
  y+=pitch;
 }
 return {ys,zs,s,fold,span:y+.006};
}
export function buildWindowShade(T,options={}){
 let cfg=normalizeShade(options);const root=new T.Group();root.name='FORMA SHADE · '+cfg.type;
 const own=new Set(),textures=new Set(),add=(g,m,p=root)=>{const o=new T.Mesh(g,m);p.add(o);o.castShadow=true;o.receiveShadow=true;o.userData.curtain=true;return o};
 const mat=p=>{const m=new T.MeshStandardMaterial(p);own.add(m);return m};
 const casing=mat({color:0xbdb7ac,roughness:.65,metalness:.25}),accent=mat({color:0x9b8b73,roughness:.7,metalness:.12}),cord=mat({color:0x968b7a,roughness:.95});
 const {width:w,height:h}=cfg;const maps=fabricMaps(T,cfg.fabric,256);Object.values(maps).forEach(t=>textures.add(t));
 const fabric=new T.MeshPhysicalMaterial({color:cfg.color,map:maps.map,normalMap:maps.normalMap,normalScale:new T.Vector2(.19,.19),roughness:.93,roughnessMap:maps.roughnessMap,sheen:.26,sheenColor:new T.Color(0xe4d8c6),sheenRoughness:.95,side:T.DoubleSide});own.add(fabric);
 const hem=fabric.clone();hem.color.multiplyScalar(.94);own.add(hem);
 const wood=mat({color:cfg.finish==='wood'?0xae9b81:0xc9c1b6,roughness:cfg.finish==='wood'?.76:.68,metalness:cfg.finish==='wood'?0:.15}),woodEdge=wood.clone();woodEdge.color.multiplyScalar(.8);own.add(woodEdge);
 const box=(x,y,z,ww,hh,dd,m,p=root)=>{const o=add(new T.BoxGeometry(ww,hh,dd),m,p);o.position.set(x,y,z);return o};
 const dynamic=new T.Group();root.add(dynamic);let disposed=false;
 const tube=(a,b,r,m,p=dynamic)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);if(d.length()<1e-6)return;const o=add(new T.CylinderGeometry(r,r,d.length(),12),m,p);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
 function cloth(ys,zs,ss,thickness=.0015,fold=null){
 const nx=cfg.type==='roman'?60:24,ny=ys.length,stride=nx+1,n=stride*ny,pos=[],uv=[],idx=[];
 for(const side of [-1,1])for(let j=0;j<ny;j++)for(let i=0;i<=nx;i++){const x=(i/nx-.5)*w,F=fold?.[j]||0;if(fold){const a=Math.max(0,j-1),b=Math.min(ny-1,j+1),dy=ys[b]-ys[a],dz=zs[b]-zs[a],len=Math.max(1e-9,Math.hypot(dy,dz)),sag=F*(.010*Math.cos(x/w*Math.PI)+.0018*Math.sin(x/w*Math.PI*3+.4+ss[j]*2));pos.push(x,-ys[j]-sag+side*thickness*.5*dz/len,zs[j]+side*thickness*.5*dy/len+.0035*F*Math.sin(x/w*Math.PI*2+ss[j]*4));}else{pos.push(x,-ys[j]+.0018*Math.cos(x/w*Math.PI)*Math.sin(ys[j]*12),zs[j]+side*thickness/2)}uv.push(x/.05,ss[j]/.05)}
 for(let side=0;side<2;side++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx;i++){const a=side*n+j*stride+i,b=a+1,c=a+stride,d=c+1;idx.push(...(side===0?[a,b,c,b,d,c]:[a,c,b,b,c,d]))}
 const edge=[...Array.from({length:stride},(_,i)=>i),...Array.from({length:ny-1},(_,j)=>(j+1)*stride+nx),...Array.from({length:nx},(_,i)=>n-2-i),...Array.from({length:ny-2},(_,i)=>(ny-2-i)*stride)];
 edge.forEach((a,i)=>{const b=edge[(i+1)%edge.length];idx.push(a,a+n,b,b,a+n,b+n)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return add(g,fabric,dynamic);
 }
 if(cfg.type==='roman')box(0,-.018,-.023,w-.012,.036,.035,casing);
 if(cfg.type==='venetian')box(0,-.023,0,w+.012,.046,.054,wood);
 if(cfg.type==='roller'){box(0,-.012,-.018,w+.04,.025,.048,casing);for(const x of [-w/2-.012,w/2+.012])box(x,-.038,0,.018,.07,.07,casing)}
 function update(values={}){
 if(disposed)return;cfg=normalizeShade({...cfg,drop:values.drop??cfg.drop,tilt:values.tilt??cfg.tilt});root.userData.config={...cfg};
 for(const o of dynamic.children.slice()){o.geometry?.dispose();dynamic.remove(o)}
 const v=cfg.drop;
 if(cfg.type==='roman'){
 const {ys,zs,s,span,fold}=romanProfile(h,v);cloth(ys,zs,s,.0012,fold);box(0,-span-.003,-.003,w-.014,.008,.006,hem,dynamic);
 for(let j=64;j<ys.length;j+=64)tube([-w/2+.011,-ys[j],zs[j]-.002],[w/2-.011,-ys[j],zs[j]-.002],.0007,hem);
 }else if(cfg.type==='venetian'){
 const n=Math.max(3,Math.round((h-.08)/(cfg.slat-.001))),pitch=(h-.10)/(n-1),open=v*(n-1);let y=-.07;
 const slats=new T.InstancedMesh(new T.BoxGeometry(w,.003,cfg.slat),wood,n);slats.name='Горизонтальные ламели · 50 мм';slats.castShadow=true;slats.receiveShadow=true;slats.userData.curtain=true;dynamic.add(slats);const dummy=new T.Object3D();for(let j=0;j<n;j++){const f=clamp(open-j,0,1);dummy.position.set(0,y,0);dummy.rotation.set(T.MathUtils.degToRad(cfg.tilt*f),0,0);dummy.updateMatrix();slats.setMatrixAt(j,dummy.matrix);if(j<n-1)y-=.006+(pitch-.006)*f}slats.instanceMatrix.needsUpdate=true;slats.computeBoundingSphere();
 const bottom=y-.032;box(0,bottom,0,w,.023,.048,woodEdge,dynamic);
 for(const x of [-w*.36,w*.36])for(const z of [-cfg.slat*.54,cfg.slat*.54])tube([x,-.045,z],[x,bottom,z],.0013,cord);
 }else{
 const r=Math.sqrt(.018*.018+Math.max(0,(1-v)*(h-.10))*.0007/Math.PI);tube([-w/2,-.04,0],[w/2,-.04,0],r,fabric);
 const span=.04+(h-.11)*v,ys=Array.from({length:41},(_,i)=>.04+span*i/40);cloth(ys,ys.map(()=>r),ys.map(y=>y-.04),.0008);box(0,-ys.at(-1)-.01,r,w+.006,.021,.015,casing,dynamic);
 for(const z of [-.005,.005])tube([w/2+.023,-.05,z],[w/2+.023,-Math.min(.85,h*.65),z],.0014,cord);
 }
 options.changed?.();
 }
 root.userData.update=update;root.userData.dispose=()=>{disposed=true;root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});own.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());root.removeFromParent()};
 update();return root;
}
