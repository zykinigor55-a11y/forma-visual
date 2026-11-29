// FORMA R327 · Thuja occidentalis 'Smaragd', native evergreen geometry.
const clamp=(v,a,b,d)=>v==null||v===''||!Number.isFinite(+v)?d:Math.max(a,Math.min(b,+v));
export function thujaStageR327(age=15){
 age=clamp(age,3,60,15);
 const t=age<=15?(age-3)/12:(age-15)/45;
 return {age,height:age<=15?.65+2.65*t:3.3+3.2*t,diameter:age<=15?.34+.91*t:1.25+1.2*t};
}
export function thujaSettingsR327(o={}){
 const p=o?.thuja||o||{};
 return {age:clamp(p.age,3,60,15),density:clamp(p.density,35,125,100),irregularity:clamp(p.irregularity,0,100,38)};
}
export function createNaturalThujaR327(T,o,{season='summer',mobile=false}={}){
 const s=thujaSettingsR327(o),stage=thujaStageR327(s.age),h=+o.height||stage.height,d=+o.diameter||stage.diameter,g=new T.Group();
 let seed=(327+Math.round(s.age)*117+Math.round(o.variant||1)*813)>>>0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),forward=V(0,0,1),dummy=new T.Object3D();
 // R334: fine textured scale foliage on curved, intersecting 3D sprays.
 const wood=[],sprays=[],C=new T.Color();
 function tube(a,b,r1,r2){if(a.distanceToSquared(b)>1e-8)wood.push({a:a.clone(),b:b.clone(),r1,r2});}
 const bark=new T.MeshStandardMaterial({color:'#665447',roughness:.96});
 // Draw overlapping rounded scale leaves, not long pointed needles.
 // Local texture is neutral green-grey so instance tint controls seasonal color.
 const cv=document.createElement('canvas');cv.width=cv.height=512;const cx=cv.getContext('2d');
 let texSeed=81273;const tr=()=>{texSeed=(Math.imul(texSeed,1664525)+1013904223)>>>0;return texSeed/4294967296;};
 function scaledShoot(ax,ay,bx,by,w){
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,nx=-uy,ny=ux,steps=Math.max(2,Math.ceil(len/5.0));
  cx.strokeStyle='#86947b';cx.lineWidth=Math.max(1,w*.48);cx.lineCap='round';cx.beginPath();cx.moveTo(ax,ay);cx.lineTo(bx,by);cx.stroke();
  for(let k=0;k<=steps;k++){
   const t=k/steps,x=ax+dx*t,y=ay+dy*t,r=w*(.95-.52*t)*(.91+.16*tr());
   for(const sign of [-1,1]){
    const ex=x+nx*sign*r*.93+ux*r*.65,ey=y+ny*sign*r*.93+uy*r*.65;
    const v=Math.round(183+tr()*31+t*9);cx.fillStyle='rgb('+v+','+Math.min(245,v+7)+','+(v-8)+')';
    cx.beginPath();cx.moveTo(x-ux*r*.62,y-uy*r*.62);
    cx.quadraticCurveTo(x+nx*sign*r*1.12-ux*r*.18,y+ny*sign*r*1.12-uy*r*.18,ex,ey);
    cx.quadraticCurveTo(ex+ux*r*.20,ey+uy*r*.20,x+ux*r*1.22,y+uy*r*1.22);
    cx.quadraticCurveTo(x+nx*sign*r*.11,y+ny*sign*r*.11,x-ux*r*.62,y-uy*r*.62);cx.fill();
    cx.strokeStyle='rgba(101,115,91,.29)';cx.lineWidth=.8;cx.stroke();
   }
  }
 }
 // Repeated irregular forks with short, crowded terminal branchlets.
 const main=t=>[256+18*Math.sin(t*3.4),488-445*t];
 for(let i=0;i<15;i++){
  const t=.08+i*.055,[x,y]=main(t),span=(.72+.28*Math.sin(t*Math.PI))*(1-.64*Math.pow(t,1.6))*155;
  for(const sign of [-1,1]){
   const xx=x+sign*span*(.80+.24*tr()),yy=y-39-33*tr();
   scaledShoot(x,y,xx,yy,8.2);
   for(let j=0;j<6;j++){
    const q=.14+j*.14,px=x+(xx-x)*q,py=y+(yy-y)*q,L=(40+22*tr())*(1-q*.60);
    for(const side of [-1,1]){
     const endx=px+sign*L*.48+side*L*.25,endy=py-L*(.75+.12*tr());
     scaledShoot(px,py,endx,endy,5.8);
     if(j<4){const mx=(px+endx)*.52,my=(py+endy)*.52;scaledShoot(mx,my,endx-side*9,endy-12,4.6);}
    }
   }
  }
 }
 for(let i=0;i<14;i++){const a=main(i/14),b=main((i+1)/14);scaledShoot(a[0],a[1],b[0],b[1],8.4-i*.27);}
 const scaleMap=new T.CanvasTexture(cv);scaleMap.colorSpace=T.SRGBColorSpace;scaleMap.anisotropy=4;scaleMap.generateMipmaps=true;
 // Real curved multi-segment fan: not a flat camera-facing billboard.
 const positions=[],uvs=[],indices=[],nx=4,nz=5;
 for(let j=0;j<=nz;j++){const v=j/nz;for(let i=0;i<=nx;i++){const u=i/nx,x=(u-.5)*.87;positions.push(x+.045*v*v,.12*Math.sin(v*Math.PI)*(1-.8*Math.abs(2*u-1))+.055*x*x*v,v);uvs.push(u,v);}}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const fan=new T.BufferGeometry();fan.setAttribute('position',new T.Float32BufferAttribute(positions,3));fan.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));fan.setIndex(indices);fan.computeVertexNormals();fan.computeBoundingSphere();
 const greens=season==='winter'?['#637b51','#72855b','#566b49','#687d55']:season==='spring'?['#638b4e','#759956','#587d49','#6c9053']:['#63824d','#587747','#6c8b52','#4e6c43','#719158','#607e4c'];
 const trunkR=Math.min(.055,d*.018);
 for(let k=0;k<12;k++){const t=k/12,u=(k+1)/12;tube(V(0,t*h*.97,0),V(0,u*h*.97,0),trunkR*(1-t*.94),trunkR*(1-u*.94));}
 const irr=s.irregularity/100,density=s.density/100,young=s.age<10,old=s.age>30;
 const silhouette=t=>Math.min(1,.82+t*5.2)*Math.pow(Math.max(.001,(1-t)/.94),young?.75:old?.83:.82);
 const length=Math.min(.17,Math.max(.072,h*(young?.082:.047)));
 const clusterN=Math.min(mobile?950:1550,Math.max(young?180:270,Math.round(h*d/(length*length)*3.8*density)));
 function addFan(p,aim,size,roll,tangent,c){sprays.push({p,aim,scale:size,roll,c,tangent});}
 for(let i=0;i<clusterN;i++){
  const u=(i+.5)/clusterN,t=.018+.97*(1-Math.pow(1-u,.68)),az=i*2.399963+(rand()-.5)*.6;
  const radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-Math.sin(az),0,Math.cos(az)),R=d*.5*silhouette(t);
  const ripple=.92+irr*.19*Math.sin(az*4.7+t*23)+.10*(rand()-.5);
  const tip=V(0,t*h,0).addScaledVector(radial,R*ripple);
  const root=V(0,Math.max(.012,t*h-R*.26),0),mid=root.clone().addScaledVector(radial,R*.55).add(V(0,R*.14,0));
  if(i%3===0){tube(root,mid,trunkR*(1-t)*.07,.001);tube(mid,tip,.001,.0005);}
  for(let j=0;j<5;j++){
   const sign=j%2?1:-1,aim=radial.clone().multiplyScalar(.18+.64*rand()).addScaledVector(lateral,sign*(.15+.58*rand())).add(V(0,.55+.65*rand(),0)).normalize();
   const size=Math.min(length*(.75+.55*rand()),Math.max(h*.012,(1-t)*h*.90));
   const p=mid.clone().lerp(tip,j<2?.25+.40*rand():.70+.30*rand()).addScaledVector(aim,-size*.42).addScaledVector(lateral,sign*length*.18*rand());
   p.y=Math.max(.008,p.y);
   addFan(p,aim,size,(rand()-.5)*2.3,lateral,greens[Math.floor(rand()*greens.length)]);
  }
  if(i%2===0||young){const p=root.clone().lerp(mid,.72);addFan(p,V(radial.x*.5,1,radial.z*.5).normalize(),length*1.15,(rand()-.5)*2.2,lateral,greens[1]);}
 }
 for(let i=0;i<100;i++){const t=.018+.97*(i+.5)/100,az=i*2.399963,radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-radial.z,0,radial.x);
  addFan(radial.clone().multiplyScalar(d*.5*silhouette(t)*.25).add(V(0,t*h,0)),V(radial.x*.4,1,radial.z*.4).normalize(),Math.min(length*1.1,(1-t)*h*.95),(rand()-.5)*2,lateral,greens[i%greens.length]);}
 const stemGeo=new T.CylinderGeometry(1,1,1,mobile?5:7,1),stems=new T.InstancedMesh(stemGeo,bark,wood.length);
 wood.forEach((w,i)=>{const axis=w.b.clone().sub(w.a);dummy.position.copy(w.a).lerp(w.b,.5);dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.scale.set((w.r1+w.r2)*.5,axis.length(),(w.r1+w.r2)*.5);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);});stems.instanceMatrix.needsUpdate=true;stems.name='thuja-woody-stems-r334';stems.castShadow=stems.receiveShadow=true;g.add(stems);
 const foliage=new T.MeshStandardMaterial({color:0xffffff,map:scaleMap,alphaTest:.42,roughness:.86,side:T.DoubleSide,emissive:'#23331b',emissiveIntensity:.10});
 const leaves=new T.InstancedMesh(fan,foliage,sprays.length);
 sprays.forEach((p,i)=>{dummy.position.copy(p.p);if(p.tangent){const z=p.aim.clone(),x=p.tangent.clone().addScaledVector(z,-p.tangent.dot(z)).normalize(),y=z.clone().cross(x).normalize();dummy.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));}else dummy.quaternion.setFromUnitVectors(forward,p.aim);dummy.rotateZ(p.roll);dummy.scale.set(p.scale*(.90+.22*rand()),p.scale,p.scale);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,C.set(p.c));});
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.name='thuja-scale-foliage-r334';leaves.castShadow=leaves.receiveShadow=true;leaves.userData.textures=[scaleMap];g.add(leaves);
 g.userData={nativeThujaR327:true,species:'thuja',physicalHeight:h,crownDiameter:d,age:s.age,sprayCount:sprays.length,season};return g;
}
export function thujaInspectorR327(o){const p=thujaSettingsR327(o);return '<div class="roof-garland-editor"><strong>ТУЯ СМАРАГД</strong>'+[['age','Возраст, лет',3,60,1],['density','Густота хвои, %',35,125,5],['irregularity','Естественная форма, %',0,100,5]].map(([k,l,min,max,step])=>'<label>'+l+' <output>'+p[k]+'</output><input type="range" data-thuja="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"></label>').join('')+'</div>';}
