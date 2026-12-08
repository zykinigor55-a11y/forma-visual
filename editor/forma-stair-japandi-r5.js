// FORMA Japandi stairs R5 — round timber rails and actual RectAreaLight per tread.
// Initialise RectAreaLightUniformsLib once in the host WebGL renderer. Area lights have no built-in shadow maps.
export const STAIR_JAPANDI={baluster:.025,newel:.060,pitch:.080,railWidth:.048,railHeight:.048,guardHeight:1,kelvin:2700,lumensPerMeter:18,dimmer:65};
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
export function timberGuard(T,{parent,points,bases,material,mountAt=null,mountMaterial=null}){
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
   if(i>0&&i<n&&i%18===0)key=true;
   const hit=onRail(x,z);if(!hit)continue;const base=bases[j](hit.x,hit.z);if(!Number.isFinite(base))continue;
   candidates.push({...hit,base,key,r:(key?o.newel:o.baluster)/2});
  }
 }
 // Resolve very short transition segments without overlapping cylinders.
 const kept=[];for(const c of candidates){const prev=kept.at(-1),min=prev?prev.r+c.r+.005:0;
  if(prev&&Math.hypot(c.x-prev.x,c.z-prev.z)<min){if(c.key&&!prev.key)kept[kept.length-1]=c;continue;}kept.push(c);}
 for(const c of kept){const top=c.y-.003,mount=mountAt?.(c)||null,base=mount?.postBase??c.base,h=top-base+.003;if(h<.06)continue;
  const g=new T.CylinderGeometry(c.r,c.r,h,24,1),uv=g.attributes.uv,norm=g.attributes.normal;for(let k=0;k<uv.count;k++){if(Math.abs(norm.getY(k))<.5)uv.setXY(k,uv.getY(k)*h/1.2,uv.getX(k)*Math.PI*2*c.r/.32);}uv.needsUpdate=true;
  const p=new T.Mesh(g,material);p.position.set(c.x,(top+base-.003)/2,c.z);p.name=c.key?'Круглая дубовая опора Ø60':'Цилиндрическая дубовая балясина Ø25';p.userData.stairBatch='rod';p.userData.rod={r:c.r,h};parent.add(p);
  if(mount&&mountMaterial){
   // Face plate on the exposed concrete edge, with compact bracket at the timber edge.
   // Installation design is illustrative, not a certified anchor specification.
   const add=(name,x,y,z,w,h,d)=>{if(Math.min(w,h,d)<=0)return;const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mountMaterial);mesh.position.set(x,y,z);mesh.name=name;parent.add(mesh);return mesh;};
   if(mount.type==='side'){
    const face=mount.faceZ,side=Math.sign(c.z-face)||1,py=c.base-.057;
    // Continuous bent shoe wraps the cheek and supports the post on the tread.
    add('Боковая монтажная пластина',c.x,py,face-side*.003,.034,.126,.006);
    const outer=face-side*.006,inner=c.z+side*(c.r+.003);
    add('Непрерывная Г-образная опора',c.x,c.base+.003,(outer+inner)/2,Math.max(.029,c.r*2+.004),.006,Math.abs(inner-outer));
    const collar=new T.Mesh(new T.CylinderGeometry(c.r+.0015,c.r+.0015,.008,20),mountMaterial);collar.position.set(c.x,c.base+.009,c.z);collar.name='Опорная втулка балясины';parent.add(collar);
    for(const dy of [-.035,.025]){const bolt=new T.Mesh(new T.CylinderGeometry(.0035,.0035,.003,12),mountMaterial);bolt.rotation.x=Math.PI/2;bolt.position.set(c.x,py+dy,face-side*.0075);bolt.name='Крепление боковой пластины';parent.add(bolt);}
   }
  }
 }
 rail.userData.guard={nominalPitchMm:80,balusterDiameterMm:25,newelDiameterMm:60,postCount:kept.length,structuralReviewRequired:true};return rail;
}

// Architectural half-round oak relief on an existing wall. Positions in world metres.
// Depth is restricted so the stair passage and wall handrail clearance are preserved.
export function timberArtWall(T,{parent,box,fromX,toX,wallZ,topY,bottomAt,wood,plaster,ledHousing,kelvin=2700,lightOn=true}){
 const group=new T.Group();group.name='FORMA JAPANDI · арт-стена из дубовых полуцилиндров';parent.add(group);
 const span=toX-fromX,pitch=.082,n=Math.max(2,Math.floor(span/pitch)),gap=span/n,lights=[];
 // Thin warm plaster liner in front of the existing wall, not a new structural partition.
 const verts=[],idx=[];for(let i=0;i<=n;i++){const x=fromX+span*i/n,low=bottomAt(x);verts.push(x,low,wallZ+.001,x,topY,wallZ+.001);}
 for(let i=0;i<n;i++){const a=i*2,b=a+2;idx.push(a,b,a+1,b,b+1,a+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();const skin=new T.Mesh(g,plaster);skin.name='Светлая минеральная штукатурка';group.add(skin);
 for(let i=0;i<n;i++){
  const x=fromX+gap*(i+.5),end=i===0||i===n-1,r=end?.023:.017,low=bottomAt(x)+.006,hi=topY-.012,h=hi-low;if(h<.06)continue;
  const geo=new T.CylinderGeometry(r,r,h,18,1,false,-Math.PI/2,Math.PI),uv=geo.attributes.uv,no=geo.attributes.normal;
  for(let k=0;k<uv.count;k++)if(Math.abs(no.getY(k))<.5)uv.setXY(k,uv.getY(k)*h/1.2,uv.getX(k)*Math.PI*r/.32);uv.needsUpdate=true;
  const rib=new T.Mesh(geo,wood);rib.position.set(x,(hi+low)/2,wallZ+.002);rib.name='Дубовый полуцилиндр арт-стены';rib.userData.stairBatch='rib';rib.userData.rod={r,h};group.add(rib);
  if(end){
   const sign=i===0?1:-1,lx=x+sign*(r+.006),length=h-.08,ly=(hi+low)/2;
   if(length>.1){box(group,lx,ly,wallZ+.010,.009,length,.011,ledHousing).name='Скрытый вертикальный алюминиевый профиль';
    const light=new T.RectAreaLight(kelvinColor(T,kelvin),0,.007,length);light.position.set(lx,ly,wallZ+.025);light.lookAt(lx+sign*.09,ly,wallZ+.001);light.name='Линейный акцентный свет арт-стены';light.power=lightOn?length*5.4:0;light.visible=lightOn;light.userData={nominalPower:length*5.4,artWallLED:true};group.add(light);lights.push(light);}
  }
 }
 group.userData={pitchMm:Math.round(gap*1000),projectionMm:25,finish:'tobacco-satin',type:'half-round-wall-relief',provisional:true};return {group,lights};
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
 const x=l.position.x,y=l.position.y,z=l.position.z-.021,h=l.height/2,dir=l.position.x<2.8?1:-1;
 const mesh=bakedSurface(T,parent,[x,y-h,z,x,y+h,z,x+dir*.23,y-h,z,x+dir*.23,y+h,z],'wall',.085);mesh.material.color.copy(l.color);return mesh;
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
