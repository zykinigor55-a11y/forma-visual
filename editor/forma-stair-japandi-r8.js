// FORMA Japandi stairs R8 — round timber rails and actual RectAreaLight per tread.
// Initialise RectAreaLightUniformsLib once in the host WebGL renderer. Area lights have no built-in shadow maps.
export const STAIR_JAPANDI={baluster:.025,newel:.060,pitch:.080,railWidth:.048,railHeight:.048,guardHeight:1,kelvin:2700,lumensPerMeter:18,dimmer:76.7};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function kelvinColor(T,k){let t=clamp(k,1000,40000)/100,r,g,b;if(t<=66){r=255;g=99.4708025861*Math.log(t)-161.1195681661;b=t<=19?0:138.5177312231*Math.log(t-10)-305.0447927307;}else{r=329.698727446*Math.pow(t-60,-.1332047592);g=288.1221695283*Math.pow(t-60,-.0755148492);b=255;}return new T.Color().setRGB(clamp(r,0,255)/255,clamp(g,0,255)/255,clamp(b,0,255)/255,T.SRGBColorSpace);}
export function linearStep(T,{parent,box,edge,top,dir,z,width,thickness=.035,on=true,onMat,offMat,housing,settings=STAIR_JAPANDI,tread=.294,rise=.178}){
 const span=width-.070,zz=z+width/2,x=edge-dir*.010,y=top-thickness;
 const shell=box(parent,x,y-.002,zz,.010,.004,span,housing);shell.name='Алюминиевый профиль COB под носиком';
 const diffuser=box(parent,x,y-.0045,zz,.007,.001,span,on?onMat:offMat);diffuser.name='Опаловый рассеиватель';diffuser.userData.stairLED=true;
 const light=new T.RectAreaLight(kelvinColor(T,settings.kelvin),0,span,.007);
 light.position.set(x,y-.006,zz);light.lookAt(x-dir*.045,y-.155,zz);light.name='FORMA LED — реальный линейный светильник';light.userData={stairLED:true,span,fixtureType:'linear-COB',kelvin:settings.kelvin,lumensPerMeter:settings.lumensPerMeter};parent.add(light);
 const entry={diffuser,light,span,baked:makeStepBake(T,{parent,edge,top,dir,z,width,tread,rise,thickness})};toggleLinear([entry],on,onMat,offMat,settings,T);return entry;
}
export function toggleLinear(entries,on,onMat,offMat,settings=STAIR_JAPANDI,T){
 const gain=clamp(Number(settings.dimmer),0,100)/100,flux=clamp(Number(settings.lumensPerMeter),0,300),k=clamp(Number(settings.kelvin),2200,4000);
 const color=kelvinColor(T,k);onMat.emissive.copy(color);onMat.color.copy(color).lerp(new T.Color(0xffffff),.55);onMat.emissiveIntensity=on?gain*.2475:0;
 for(const e of entries){e.diffuser.material=on&&gain>0?onMat:offMat;e.light.color.copy(color);e.light.power=on?flux*e.span*gain:0;e.light.visible=on&&gain>0&&flux>0;e.light.userData.kelvin=k;e.light.userData.lumensPerMeter=flux;e.light.userData.dimmer=gain;for(const b of e.baked||[]){b.material.color.copy(color);b.material.opacity=clamp(flux*gain/11.7,0,6)*b.userData.baseOpacity;b.visible=false;}}
}
function roundedPath(T,points,radius=.035){
 const pts=points.map(p=>new T.Vector3(...p)),path=new T.CurvePath();let last=pts[0];
 for(let i=1;i<pts.length-1;i++){const p=pts[i],a=pts[i-1].clone().sub(p),b=pts[i+1].clone().sub(p),la=a.length(),lb=b.length();if(la<1e-5||lb<1e-5)continue;a.normalize();b.normalize();
 if(a.dot(b)<-.9999){if(last.distanceTo(p)>1e-5)path.add(new T.LineCurve3(last,p));last=p;continue;}
 const d=Math.min(radius,la*.32,lb*.32),start=p.clone().addScaledVector(a,d),end=p.clone().addScaledVector(b,d);
 if(last.distanceTo(start)>1e-5)path.add(new T.LineCurve3(last,start));path.add(new T.QuadraticBezierCurve3(start,p,end));last=end;
 }const end=pts.at(-1);if(last.distanceTo(end)>1e-5)path.add(new T.LineCurve3(last,end));return path;
}
export function timberRail(T,{parent,points,material,width=.048,height=width,name='Круглый дубовый поручень'}){
 const radius=width/2,path=roundedPath(T,points,Math.max(.035,radius*1.6)),length=path.getLength(),g=new T.TubeGeometry(path,Math.max(32,Math.ceil(length/.018)),radius,20,false);
 const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*length/1.2,uv.getY(i)*Math.PI*width/.32);uv.needsUpdate=true;
 const m=new T.Mesh(g,material);m.name=name;parent.add(m);
 for(const p of [points[0],points.at(-1)]){const cap=new T.Mesh(new T.SphereGeometry(radius,20,12),material);cap.position.set(...p);cap.name='Скруглённый торец поручня';parent.add(cap);}return m;
}
export function timberGuard(T,{parent,points,bases,material,mountAt=null,mountMaterial=null,inserts=false}){
 const o=STAIR_JAPANDI,rail=timberRail(T,{parent,points,material}),path=roundedPath(T,points,Math.max(.035,o.railWidth/2*1.6));
 // Project every post onto the actual curved handrail, rather than the unrounded control polygon.
 const samples=path.getSpacedPoints(Math.max(100,Math.ceil(path.getLength()/.004)));
 const onRail=(x,z)=>{let best=null,error=Infinity;for(let i=0;i<samples.length-1;i++){const a=samples[i],b=samples[i+1],dx=b.x-a.x,dz=b.z-a.z,den=dx*dx+dz*dz,t=den?clamp(((x-a.x)*dx+(z-a.z)*dz)/den,0,1):0;const px=a.x+dx*t,pz=a.z+dz*t,e=(px-x)**2+(pz-z)**2;if(e<error){error=e;best={x:px,z:pz,y:a.y+(b.y-a.y)*t};}}return best;};
 const candidates=[];
 for(let j=0;j<points.length-1;j++){
  const A=points[j],B=points[j+1],len=Math.hypot(B[0]-A[0],B[2]-A[2]),n=Math.max(1,Math.ceil(len/o.pitch));
  for(let i=0;i<=n;i++){if(j>0&&i===0)continue;const t=i/n,x=A[0]+(B[0]-A[0])*t,z=A[2]+(B[2]-A[2])*t;
   // Larger newels at ends and significant horizontal turns, not at every little pitch break.
   const k=i===0?j:i===n?j+1:-1;let key=k===0||k===points.length-1;
   if(k>0&&k<points.length-1){const a=points[k-1],p=points[k],b=points[k+1],ux=p[0]-a[0],uz=p[2]-a[2],vx=b[0]-p[0],vz=b[2]-p[2];key=(ux*vx+uz*vz)/(Math.hypot(ux,uz)*Math.hypot(vx,vz)||1)<.70;}
   if(i>0&&i<n&&i%24===0)key=true;
   const hit=onRail(x,z);if(!hit)continue;const base=bases[j](hit.x,hit.z);if(!Number.isFinite(base))continue;
   candidates.push({...hit,base,key,r:(key?o.newel:o.baluster)/2});
  }
 }
 // Resolve very short transition segments without overlapping cylinders.
 const kept=[];for(const c of candidates){const prev=kept.at(-1),min=prev?prev.r+c.r+.005:0;
  if(prev&&Math.hypot(c.x-prev.x,c.z-prev.z)<min){if(c.key&&!prev.key)kept[kept.length-1]=c;continue;}kept.push(c);}
 const rods=[];
 for(const c of kept){const top=c.y-.003,mount=mountAt?.(c)||null,base=mount?.postBase??c.base,h=top-base+.003;if(h<.06)continue;
  const g=new T.CylinderGeometry(c.r,c.r,h,24,1),uv=g.attributes.uv,norm=g.attributes.normal;for(let k=0;k<uv.count;k++){if(Math.abs(norm.getY(k))<.5)uv.setXY(k,uv.getY(k)*h/1.2,uv.getX(k)*Math.PI*2*c.r/.32);}uv.needsUpdate=true;
  const p=new T.Mesh(g,material);p.position.set(c.x,(top+base-.003)/2,c.z);p.name=c.key?'Круглая дубовая опора Ø60':'Цилиндрическая дубовая балясина Ø25';p.userData.stairBatch='rod';p.userData.rod={r:c.r,h};parent.add(p);rods.push({...c,bottom:base,top});
  if(mount?.type==='timber-side'){
   // Oak block fitted to exposed concrete cheek. The full wooden cylinder hangs
   // below the block, with a concealed transverse fastening (visual concept).
   const face=mount.faceZ,side=Math.sign(c.z-face)||-1,depth=Math.abs(c.z-face)+.004,width=Math.max(.038,c.r*2+.010);
   const blockH=.112,blockTop=mount.blockTop,py=blockTop-blockH/2;
   const geo=new T.BoxGeometry(width,blockH,depth),pos=geo.attributes.position,norm=geo.attributes.normal,uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++){if(Math.abs(norm.getY(i))<.5)uv.setXY(i,pos.getY(i)/1.2+.5,(Math.abs(norm.getX(i))>.5?pos.getZ(i):pos.getX(i))/.32+.5);}uv.needsUpdate=true;
   const shoe=new T.Mesh(geo,material);shoe.position.set(c.x,py,face+side*(depth/2-.002));shoe.name='Дубовый монтажный брусок — скрытое крепление';shoe.userData.stairBatch='block';parent.add(shoe);
  }
 }
 if(inserts){
  // Sparse short blocks fitted between neighbouring rods. Keep them close to the base,
  // not in a sequence of intermediate climbing footholds. Structural verification required.
  for(let i=3;i<rods.length-1;i+=8+(i%3)){
   const a=rods[i],b=rods[i+1],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
   if(d<.047||d>.115||a.key||b.key||Math.abs(dz)>.025)continue;
   const h=.085+(i%3)*.016,base=Math.max(a.bottom,b.bottom),y=base+h/2+.028+(i%2)*.025;
   if(y+h/2>Math.min(a.top,b.top)-.20)continue;
   const width=d-(a.r+b.r)*.72,depth=Math.min(a.r,b.r)*1.45;
   const mesh=oakInsert(T,material,width,h,depth);
   mesh.position.set((a.x+b.x)/2,y,(a.z+b.z)/2);mesh.rotation.y=-Math.atan2(dz,dx);mesh.name='Дубовый брусок между балясинами';parent.add(mesh);
  }
 }
 rail.userData.guard={nominalPitchMm:80,balusterDiameterMm:25,newelDiameterMm:60,postCount:kept.length,structuralReviewRequired:true};return rail;
}

// Oak blocks join adjacent cylinders with a small concealed overlap.
// Grain follows the vertical dimension of the block, not the width of the gap.
function oakInsert(T,material,w,h,d){
 const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++){if(Math.abs(n.getY(i))<.5)uv.setXY(i,p.getY(i)/1.2+.5,(Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i))/.32+.5);else uv.setXY(i,p.getX(i)/.32+.5,p.getZ(i)/.32+.5);}
 uv.needsUpdate=true;const mesh=new T.Mesh(g,material);mesh.userData.stairBatch='block';return mesh;
}
// Architectural timber relief on a shallow removable mounting substructure.
// LED profiles and low-voltage wiring fit behind the visible oak elements.
export function timberArtWall(T,{parent,box,fromX,toX,wallZ,topY,bottomAt,wood,plaster,ledHousing,kelvin=2700,lightOn=true}){
 const group=new T.Group();group.name='FORMA JAPANDI · арт-стена с асимметричными дубовыми брусками';parent.add(group);
 const span=toX-fromX,pitch=.082,n=Math.max(2,Math.floor(span/pitch)),gap=span/n,lights=[],ribs=[],occupied=new Map();
 const verts=[],idx=[];for(let i=0;i<=n;i++){const x=fromX+span*i/n,low=bottomAt(x);verts.push(x,low,wallZ+.001,x,topY,wallZ+.001);}
 for(let i=0;i<n;i++){const a=i*2,b=a+2;idx.push(a,b,a+1,b,b+1,a+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();const skin=new T.Mesh(g,plaster);skin.name='Существующая стена · минеральная штукатурка';group.add(skin);
 const zc=wallZ+.021,hi=topY-.012;
 for(let i=0;i<n;i++){
  const x=fromX+gap*(i+.5),end=i===0||i===n-1,r=end?.023:.017,low=bottomAt(x)+.006,h=hi-low;if(h<.06)continue;
  const geo=new T.CylinderGeometry(r,r,h,18,1,false,-Math.PI/2,Math.PI),uv=geo.attributes.uv,no=geo.attributes.normal;
  for(let k=0;k<uv.count;k++)if(Math.abs(no.getY(k))<.5)uv.setXY(k,uv.getY(k)*h/1.2,uv.getX(k)*Math.PI*r/.32);uv.needsUpdate=true;
  const rib=new T.Mesh(geo,wood);rib.position.set(x,(hi+low)/2,zc);rib.name='Дубовый полуцилиндр арт-стены';rib.userData.stairBatch='rib';rib.userData.rod={r,h};group.add(rib);
  // Slim removable backing strip in the concealed 20 mm cavity.
  const back=oakInsert(T,wood,.018,h,.020);back.position.set(x,(hi+low)/2,wallZ+.0105);back.name='Скрытая монтажная подоснова';group.add(back);
  ribs.push({i,x,r,low,hi});
 }
 // Fixed asymmetric sequence, staggered rather than random each time.
 const pattern=[.28,.68,.43,.83,.18,.55,.37,.75,.49,.21,.64,.34,.86,.46,.58,.24,.71];
 let blocks=0;
 for(let i=1;i<ribs.length-2;i++){
  if(i%5===0||i%7===0)continue;
  const a=ribs[i],b=ribs[i+1],minY=Math.max(a.low,b.low)+.11,maxY=hi-.12,range=maxY-minY;if(range<.23)continue;
  const h=.090+((i*37)%51)/1000,y=minY+range*pattern[i%pattern.length],w=gap-(a.r+b.r)*.72;
  const mesh=oakInsert(T,wood,w,h,.018);mesh.position.set((a.x+b.x)/2,y,zc+.005);mesh.name='Асимметричный дубовый брусок между рейками';group.add(mesh);blocks++;
  occupied.set(i,[y-h/2,y+h/2]);
  if(i%6===2&&range>1.3){const y2=minY+range*(pattern[i%pattern.length]>.5?.20:.78);if(Math.abs(y2-y)>.45){const second=oakInsert(T,wood,w,.112,.018);second.position.set(mesh.position.x,y2,mesh.position.z);second.name=mesh.name;group.add(second);blocks++;occupied.set(i,[Math.min(y-h/2,y2-.056),Math.max(y+h/2,y2+.056)]);}}
 }
 // Staggered lines sit between ribs, not in channels cut into the existing wall.
 const targets=[.13,.33,.54,.73,.92],desired=[.62,1.08,.44,1.32,.82],positions=[.20,.68,.37,.52,.78];
 const slots=new Set(),specs=[];
 for(let k=0;k<targets.length;k++){
  const i=Math.max(0,Math.min(ribs.length-2,Math.round((ribs.length-2)*targets[k])));if(slots.has(i))continue;slots.add(i);
  const a=ribs[i],b=ribs[i+1],lo=Math.max(a.low,b.low)+.075,high=hi-.065,blocked=occupied.get(i);
  let intervals=blocked?[[lo,blocked[0]-.035],[blocked[1]+.035,high]]:[[lo,high]];intervals=intervals.filter(q=>q[1]-q[0]>.24).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));if(!intervals.length)continue;
  const q=intervals[0],length=Math.min(desired[k],q[1]-q[0]),ly=q[0]+length/2+(q[1]-q[0]-length)*positions[k],lx=a.x+a.r+.009;
  specs.push({lx,ly,length,dir:1});
 }
 const originalLength=Math.max(.1,hi-ribs[0].low-.08)+Math.max(.1,hi-ribs.at(-1).low-.08),total=specs.reduce((sum,q)=>sum+q.length,0)||1,wattsPerM=originalLength*6.372/total;
 const onMat=new T.MeshBasicMaterial({color:kelvinColor(T,kelvin).multiplyScalar(.82),toneMapped:true}),offMat=new T.MeshStandardMaterial({color:0xbdb7a9,roughness:.7});
 for(const q of specs){
  const {lx,ly,length,dir}=q;
  const profile=box(group,lx,ly,wallZ+.012,.012,length,.014,ledHousing);profile.name='Съёмный алюминиевый LED-профиль 24В';profile.userData.stairBatch='profile';
  const diffuser=box(group,lx,ly,wallZ+.020,.007,length-.006,.003,lightOn?onMat:offMat);diffuser.name='Матовый рассеиватель COB';diffuser.userData.stairLED=true;
  const light=new T.RectAreaLight(kelvinColor(T,kelvin),0,.007,length);light.position.set(lx,ly,wallZ+.025);light.lookAt(lx+dir*.09,ly,wallZ+.002);light.name='Скрытая вертикальная LED-линия';light.power=lightOn?length*wattsPerM:0;light.visible=lightOn;light.userData={nominalPower:length*wattsPerM,artWallLED:true,dir,diffuser,onMat,offMat};group.add(light);lights.push(light);
 }
 group.userData={pitchMm:Math.round(gap*1000),projectionMm:44,finish:'tobacco-satin',type:'half-round-wall-relief',blocks,lightLines:lights.length,voltage:24,concealedServiceCavityMm:20,provisional:true};return {group,lights};
}

// Static light layers calculated once by sampling a finite strip. The result is reused as a texture.
// Local direct irradiance approximation, not a ray-traced GI lightmap.
const bakeTextures=new WeakMap();
function bakeTexture(T,kind){
 let cache=bakeTextures.get(T);if(!cache){cache=new Map();bakeTextures.set(T,cache);}if(cache.has(kind))return cache.get(kind);
 const w=96,h=32,data=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/(w-1),v=j/(h-1),z=(u-.5)*1.025;
  // Approximate Lambertian line integral: source extends 955 mm. Smooth endpoint falloff.
  const d=kind==='riser'?.022+v*.14:kind==='tread'?.13: .035+v*.20;
  const lateral=kind==='tread'?.015+v*.27:0;let e=0;
  for(let k=0;k<32;k++){const a=(k+.5)/32*.955-.4775,rr=d*d+lateral*lateral+(z-a)*(z-a);e+=d/Math.pow(rr,.9);}
  const end=Math.min(1,Math.min(u,1-u)*30),fall=kind==='riser'?Math.exp(-2.2*v):kind==='tread'?Math.exp(-3.3*v):Math.exp(-4*v);
  const a=Math.min(1,e/(kind==='riser'?70:95))*fall*end;
  const p=(j*w+i)*4;data[p]=data[p+1]=data[p+2]=255;data[p+3]=Math.round(255*a);
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;cache.set(kind,tex);return tex;
}
function bakedSurface(T,parent,positions,kind,opacity){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals();
 const mat=new T.MeshBasicMaterial({map:bakeTexture(T,kind),color:0xffffff,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:true});
 const mesh=new T.Mesh(g,mat);mesh.name='Запечённая локальная засветка';mesh.userData={stairLED:true,baseOpacity:opacity};mesh.renderOrder=2;parent.add(mesh);return mesh;
}
function makeStepBake(T,{parent,edge,top,dir,z,width,tread,rise,thickness}){
 const z0=z+.005,z1=z+width-.005,x=edge-dir*.0015,yt=top-thickness-.004,yb=top-rise+.0015;
 return [bakedSurface(T,parent,[x,yt,z0,x,yt,z1,x,yb,z0,x,yb,z1],'riser',.15),bakedSurface(T,parent,[edge-dir*.003,yb,z0,edge-dir*.003,yb,z1,edge-dir*(tread-.018),yb,z0,edge-dir*(tread-.018),yb,z1],'tread',.075)];
}
export function setStairBake(entries,on,baked){for(const e of entries){e.light.visible=!baked&&on&&e.light.power>0;for(const b of e.baked||[])b.visible=baked&&on&&e.light.power>0;}}
export function createArtBake(T,parent,lights){return lights.map(l=>{
 const x=l.position.x,y=l.position.y,z=l.position.z-.021,h=l.height/2,dir=l.userData.dir??(l.position.x<2.8?1:-1);
 const mesh=bakedSurface(T,parent,[x,y-h,z,x,y+h,z,x+dir*.23,y-h,z,x+dir*.23,y+h,z],'wall',.1003);mesh.material.color.copy(l.color);mesh.material.opacity*=Math.min(1,l.userData.nominalPower/(l.height*6.372));return mesh;
});}
// Batch repeated opaque geometry with metric wood UVs. Keep high/low segment counts.
export function batchStairDetails(T,parent,merge){
 const found=parent.children.filter(o=>o.isMesh&&(o.userData.stairBatch||/Боковая монтажная пластина|Г-образная опора|Крепление боковой пластины|Опорная втулка/.test(o.name)));
 const sets=new Map();for(const mesh of found){if(!sets.has(mesh.material))sets.set(mesh.material,[]);sets.get(mesh.material).push(mesh);}
 const hi=new T.Group(),lo=new T.Group();hi.name='LOD0';lo.name='LOD1';parent.add(hi,lo);lo.visible=false;
 let count=0,triHi=0,triLo=0;
 for(const [material,meshes] of sets){
  const high=[],low=[];
  for(const mesh of meshes){mesh.updateMatrix();high.push(mesh.geometry.clone().applyMatrix4(mesh.matrix));const spec=mesh.userData.rod;let l;
   if(spec){const rib=mesh.userData.stairBatch==='rib';l=new T.CylinderGeometry(spec.r,spec.r,spec.h,rib?8:10,1,false,rib?-Math.PI/2:0,rib?Math.PI:Math.PI*2);const uv=l.attributes.uv,no=l.attributes.normal;for(let i=0;i<uv.count;i++)if(Math.abs(no.getY(i))<.5)uv.setXY(i,uv.getY(i)*spec.h/1.2,uv.getX(i)*(rib?Math.PI:2*Math.PI)*spec.r/.32);uv.needsUpdate=true;l.applyMatrix4(mesh.matrix);}
   else l=mesh.geometry.clone().applyMatrix4(mesh.matrix);low.push(l);
  }
  const gh=merge(high,false),gl=merge(low,false);if(!gh||!gl){high.forEach(g=>g.dispose());low.forEach(g=>g.dispose());continue;}
  for(const [g,p,name] of [[gh,hi,'Детальная партия'],[gl,lo,'Облегчённая партия']]){g.computeBoundingSphere();const mesh=new T.Mesh(g,material);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;p.add(mesh);}
  triHi+=gh.index?gh.index.count/3:gh.attributes.position.count/3;triLo+=gl.index?gl.index.count/3:gl.attributes.position.count/3;
  for(const mesh of meshes){parent.remove(mesh);mesh.geometry.dispose();count++;}
  high.forEach(g=>g.dispose());low.forEach(g=>g.dispose());
 }
 return {hi,lo,sourceMeshes:count,draws:hi.children.length,triHi,triLo,setLow(v){hi.visible=!v;lo.visible=v;}};
}

// One shared central timber screen for two opposing flights.
// Concept only: long rods, concrete anchors, wiring and guard load capacity need engineering.
export function sharedStairScreen(T,{parent,box,material,bronze,housing,innerZ,turn,runEnd,L,lowBase,upBase,lowPitch,upPitch,lightOn=true}){
 const group=new T.Group();group.name='Единая центральная арт-перегородка двух маршей';parent.add(group);
 const z=innerZ-.030,first=turn-.17,last=runEnd-.047,n=Math.ceil((last-first)/.092),gap=(last-first)/n,ry=.976,rods=[],lights=[],baked=[];
 const loPitch=x=>x<turn?lowBase(x):lowPitch(x),hiPitch=x=>x<turn?lowBase(x):upPitch(x);
 for(let i=0;i<=n;i++){
  const x=first+i*gap,low=lowBase(x),high=Math.max(hiPitch(x)+ry,loPitch(x)+ry),r=i===0||i===n?.026:.018,h=high-low+.004;
  const g=new T.CylinderGeometry(r,r,h,24,1),uv=g.attributes.uv,norm=g.attributes.normal;
  for(let k=0;k<uv.count;k++)if(Math.abs(norm.getY(k))<.5)uv.setXY(k,uv.getY(k)*h/1.2,uv.getX(k)*Math.PI*2*r/.32);uv.needsUpdate=true;
  const mesh=new T.Mesh(g,material);mesh.position.set(x,(low+high-.004)/2,z);mesh.userData.stairBatch='rod';mesh.userData.rod={r,h};mesh.name='Общая цельная дубовая балясина';group.add(mesh);rods.push({x,low,high,r});
  // Bottom fixing is a compact oak block resting on the lower tread.
  const bottom=oakInsert(T,material,Math.max(.038,r*2+.004),.065,.044);bottom.position.set(x,low+.032,z);bottom.name='Нижний дубовый крепёжный брусок';group.add(bottom);
  // Upper cheek support where its concrete is exposed above the lower flight.
  const faceTop=Math.min(upBase(x-.025),upBase(x+.025))-.039;
  if(faceTop-.112>low+.075){const support=oakInsert(T,material,Math.max(.042,r*2+.008),.112,.034);support.position.set(x,faceTop-.056,innerZ-.015);support.name='Дубовый брусок бокового крепления верхнего марша';group.add(support);}
 }
 const upperPts=[[first,hiPitch(first)+ry,z],[turn,hiPitch(turn)+ry,z],[last,L+ry,z],[runEnd+.055,L+ry,z]];
 // Keep pitch derived from the actual slope; separate lower handrail on the shared rods.
 upperPts[2][1]=hiPitch(last)+ry;
 timberRail(T,{parent:group,points:upperPts,material,name:'Верхний поручень общей перегородки'});
 const lowerPts=[[first,loPitch(first)+ry,z-.032],[turn,loPitch(turn)+ry,z-.032],[last,loPitch(last)+ry,z-.032]];
 timberRail(T,{parent:group,points:lowerPts,material,width:.045,name:'Нижний поручень на общих балясинах'});
 const end=oakInsert(T,material,.045,1,.045);end.position.set(runEnd+.055,L+.5,z);end.name='Концевая стойка верхнего поручня';group.add(end);
 const pattern=[.28,.68,.43,.83,.18,.55,.37,.75,.49,.21,.64,.34,.86,.46,.58,.24,.71],occ=new Map();
 let blockCount=0;
 for(let i=2;i<n-1;i++){
  if(i%3===0||i%7===0)continue;
  const a=rods[i],b=rods[i+1],x=(a.x+b.x)/2,foot=Math.max(a.low,b.low),lowRail=loPitch(x)+ry,hiRail=hiPitch(x)+ry;
  // Concentrate decorative cross-links above the lower handrail; avoid adding a ladder of footholds.
  const low=Math.max(foot+.13,lowRail+.17),high=Math.min(a.high,b.high,hiRail)-.13;if(high-low<.18)continue;
  const h=.09+(i*37%51)/1000,y=low+h/2+(high-low-h)*pattern[i%pattern.length];
  const mesh=oakInsert(T,material,gap-(a.r+b.r)*.72,h,.025);mesh.position.set(x,y,z);mesh.name='Асимметричный брусок между общими балясинами';group.add(mesh);occ.set(i,[y-h/2,y+h/2]);blockCount++;
 }
 const onMat=new T.MeshBasicMaterial({color:kelvinColor(T,2700).multiplyScalar(.82),toneMapped:true}),offMat=new T.MeshStandardMaterial({color:0xbdb7a9,roughness:.7});
 for(const [k,f] of [.35,.51,.68,.84,.93].entries()){
  const i=Math.min(n-1,Math.max(1,Math.round(n*f))),a=rods[i],b=rods[i+1],x=(a.x+b.x)/2,lower=loPitch(x)+ry+.10,upper=Math.min(a.high,b.high)-.09;
  let intervals=occ.has(i)?[[lower,occ.get(i)[0]-.025],[occ.get(i)[1]+.025,upper]]:[[lower,upper]];
  intervals=intervals.filter(q=>q[1]-q[0]>.19).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));if(!intervals.length)continue;
  const q=intervals[0],length=Math.min([.38,.68,.52,1.05,.78][k],q[1]-q[0]),y=(q[0]+q[1])/2;
  const profile=box(group,x,y,z,.012,length,.020,housing);profile.name='Съёмный профиль 24В в центральном ограждении';profile.userData.stairBatch='profile';
  const diffuser=box(group,x,y,z-.011,.007,length-.006,.003,lightOn?onMat:offMat);diffuser.name='Матовый рассеиватель';diffuser.userData.stairLED=true;
  const light=new T.RectAreaLight(kelvinColor(T,2700),0,.007,length);light.position.set(x,y,z-.014);light.lookAt(x,y,z-.13);light.power=lightOn?length*6.372:0;light.visible=lightOn;light.userData={nominalPower:length*6.372,artWallLED:true,diffuser,onMat,offMat};group.add(light);lights.push(light);
  // Precomputed local warm glow applied to the two neighbouring wood cylinders.
  for(const rod of [a,b]){const g=new T.CylinderGeometry(rod.r+.0007,rod.r+.0007,length,16,1,true,0,Math.PI*2);const mat=new T.MeshBasicMaterial({map:bakeTexture(T,'wall'),color:kelvinColor(T,2700),transparent:true,opacity:.08,depthWrite:false,blending:T.AdditiveBlending});const mesh=new T.Mesh(g,mat);mesh.position.set(rod.x,y,z);mesh.userData.stairLED=true;mesh.visible=lightOn;group.add(mesh);baked.push(mesh);}
 }
 group.userData={rodCount:rods.length,blockCount,lightLines:lights.length,oneSharedRow:true,structuralReviewRequired:true};return {group,lights,baked,z};
}
