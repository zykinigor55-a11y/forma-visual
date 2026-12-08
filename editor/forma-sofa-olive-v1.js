/* FORMA OLIVE R1 — photo-based parametric upholstery, dimensions are estimates. */
(function(G){
'use strict';
const KEY='forma-olive-lounge-r1',clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const defaults={leftWidth:1.18,rightWidth:1.52,leftDepth:1.62,rightDepth:1.46,seatHeight:.43,backHeight:.77,armWidth:.15,arm:'left',color:'#626344',fabric:'velvet',backCushions:true};
const num=(v,d,a,b)=>Number.isFinite(+v)&&v!==null&&v!==''?clamp(+v,a,b):d;
function config(a={}){return {leftWidth:num(a.leftWidth,1.18,.85,1.8),rightWidth:num(a.rightWidth,1.52,.85,2.1),leftDepth:num(a.leftDepth,1.62,1.05,2),rightDepth:num(a.rightDepth,1.46,1.05,2),seatHeight:num(a.seatHeight,.43,.36,.49),backHeight:num(a.backHeight,.77,.66,.92),armWidth:num(a.armWidth,.15,.11,.24),arm:['left','right','both','none'].includes(a.arm)?a.arm:'left',color:/^#[0-9a-f]{6}$/i.test(a.color||'')?a.color:defaults.color,fabric:a.fabric==='weave'?'weave':'velvet',backCushions:a.backCushions!==false}}
function dimensions(c){c=config(c);return {width:c.leftWidth+c.rightWidth+.008,length:Math.max(c.leftDepth,c.rightDepth),height:c.backHeight}}
const cache=new WeakMap();
function maps(T,mode){if(!cache.has(T))cache.set(T,new Map());const bank=cache.get(T);if(bank.has(mode))return bank.get(mode);
 const N=256,cv=document.createElement('canvas'),nv=document.createElement('canvas');cv.width=cv.height=nv.width=nv.height=N;
 const ctx=cv.getContext('2d'),nctx=nv.getContext('2d'),im=ctx.createImageData(N,N),nm=nctx.createImageData(N,N);let seed=8971;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const h=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;h[i]=mode==='weave'? .5+.13*Math.sin(x*Math.PI/2)*Math.cos(y*Math.PI/2)+.08*(rnd()-.5):.5+.09*(rnd()-.5)+.055*Math.sin(y*Math.PI/8+x*Math.PI/16)}
 const at=(x,y)=>h[((y+N)%N)*N+(x+N)%N];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,v=h[y*N+x];const mottling=.035*Math.sin(x*2*Math.PI/N)*Math.sin(y*4*Math.PI/N)+.018*Math.cos((x+y)*6*Math.PI/N);const k=Math.round(255*clamp(.89+(v-.5)*.24+mottling,0,1));im.data.set([k,k,k,255],i);const dx=(at(x+1,y)-at(x-1,y))*.85,dy=(at(x,y+1)-at(x,y-1))*.85,l=Math.hypot(dx,dy,1);nm.data.set([128-dx/l*127,128+dy/l*127,128+127/l,255],i)}
 ctx.putImageData(im,0,0);nctx.putImageData(nm,0,0);
 function tex(c,s){const t=new T.CanvasTexture(c);t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
 const pair={map:tex(cv,true),normalMap:tex(nv,false)};bank.set(mode,pair);return pair}
function materials(T,c){const m=new T.MeshPhysicalMaterial({name:'FORMA · Olive '+c.fabric,color:c.color,...maps(T,c.fabric),roughness:c.fabric==='weave'?.96:.84,normalScale:new T.Vector2(.45,.45),sheen:1,sheenColor:new T.Color(c.color).multiplyScalar(1.35),sheenRoughness:.75,specularIntensity:.27});const seam=m.clone();seam.name='Upholstery seam';seam.color.multiplyScalar(.81);seam.normalMap=null;const base=new T.MeshStandardMaterial({color:0x28251f,roughness:.95});return {m,seam,base}}
// Rounded cuboid with shared geometric normals at the face boundaries; UVs in metres.
function rounded(T,w,h,d,r,detail){const geo=new T.BoxGeometry(w,h,d,detail,detail,detail),p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;const rr=Math.min(r,w/2-.001,h/2-.001,d/2-.001),hx=w/2-rr,hy=h/2-rr,hz=d/2-rr;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),cx=clamp(x,-hx,hx),cy=clamp(y,-hy,hy),cz=clamp(z,-hz,hz),dx=x-cx,dy=y-cy,dz=z-cz,l=Math.hypot(dx,dy,dz)||1;const nx=dx/l,ny=dy/l,nz=dz/l;const fx=n.getX(i),fy=n.getY(i);p.setXYZ(i,cx+rr*nx,cy+rr*ny,cz+rr*nz);n.setXYZ(i,nx,ny,nz);if(Math.abs(fy)>.5)uv.setXY(i,x/.11,z/.11);else if(Math.abs(fx)>.5)uv.setXY(i,z/.11,y/.11);else uv.setXY(i,x/.11,y/.11)}
 p.needsUpdate=n.needsUpdate=uv.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();return geo}
function mesh(T,g,geo,mat,name,x,y,z){const o=new T.Mesh(geo,mat);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function soft(T,g,w,h,d,r,mat,name,x,y,z,detail){return mesh(T,g,rounded(T,w,h,d,r,detail),mat,name,x,y,z)}
function seamLoop(T,g,w,d,r,mat,x,y,z){const points=[],rx=w/2-r,rz=d/2-r;for(let i=0;i<4;i++){let a=i*Math.PI/2,centerX=Math.cos(a+Math.PI/4)>0?rx:-rx,centerZ=Math.sin(a+Math.PI/4)>0?rz:-rz;for(let j=0;j<=12;j++){const t=a+j*Math.PI/24;points.push(new T.Vector3(x+centerX+r*Math.cos(t),y,z+centerZ+r*Math.sin(t)))}}const curve=new T.CatmullRomCurve3(points,true,'centripetal');return mesh(T,g,new T.TubeGeometry(curve,64,.00125,5,true),mat,'Fine perimeter upholstery seam',0,0,0)}
function build(T,raw={},opt={}){const c=config(raw),dim=dimensions(c),g=new T.Group(),m=materials(T,c),detail=opt.lod==='low'?10:22;g.name='FORMA_OLIVE_LOUNGE_R1';g.userData={formaModelId:KEY,formaSofaConfig:c,dimensions:dim,formaFabric:c.fabric};
 let x=-dim.width/2;for(const [i,w,d] of [[0,c.leftWidth,c.leftDepth],[1,c.rightWidth,c.rightDepth]]){const part=new T.Group();part.name=i?'Right lounge module':'Left lounge module';g.add(part);part.position.set(x+w/2,0,-dim.length/2+d/2);x+=w+.008;const a= i===0?['left','both'].includes(c.arm):['right','both'].includes(c.arm),side=i===0?-1:1,arm=a?c.armWidth:0,back=.17,seatW=w-arm+.016,seatD=d-back+.018,seatX=-side*arm/2,seatZ=back/2-.009;
 const plinth=soft(T,part,w-.075,.047,d-.08,.018,m.base,'Recessed concealed plinth',0,.028,0,detail);plinth.castShadow=true;
 const bodyH=c.seatHeight-.16;soft(T,part,w,bodyH,d,.105,m.m,'Full upholstered low platform',0,.045+bodyH/2,0,detail);
 const padH=.205,padY=c.seatHeight-padH/2+.011;
 soft(T,part,seatW-.012,padH,seatD-.01,.095,m.m,'Continuous deep rounded seat',seatX,padY,seatZ,detail);
 seamLoop(T,part,seatW-.010,seatD-.008,.095,m.seam,seatX,padY-.020,seatZ);
 const bh=c.backHeight-.085;
 soft(T,part,w-.003,bh,back,.074,m.m,'Continuous upholstered low backrest',0,.085+bh/2,-d/2+back/2,detail);
 if(a){soft(T,part,arm,bh,d-back+.018,.065,m.m,'Full depth upholstered side bolster',side*(w-arm)/2,.085+bh/2,back/2-.009,detail)}
 if(c.backCushions){const bw=Math.min(seatW*.62,.84),bh2=Math.min(.33,c.backHeight-c.seatHeight+.035);const cushion=soft(T,part,bw,bh2,.16,.076,m.m,'Matching structural back cushion',seatX,c.seatHeight+bh2*.43,-d/2+back+.075,detail);cushion.rotation.x=-.14}
 }
 return g}
G.FormaOliveSofa={KEY,defaults,config,dimensions,build};
})(globalThis);
