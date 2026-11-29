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
 const wood=[],sprays=[],snowCaps=[],C=new T.Color();
 function tube(a,b,r1,r2){if(a.distanceToSquared(b)>1e-8)wood.push({a:a.clone(),b:b.clone(),r1,r2});}
 const bark=new T.MeshStandardMaterial({color:'#665447',roughness:.96});
 // R335: four distinct open, recursively forked scale sprays, with micro-relief per scale.
 const cv=document.createElement('canvas');cv.width=cv.height=1024;const cx=cv.getContext('2d');
 let texSeed=81273;const tr=()=>{texSeed=(Math.imul(texSeed,1664525)+1013904223)>>>0;return texSeed/4294967296;};
 function terminal(ax,ay,angle,len,w){
  const ux=Math.sin(angle),uy=-Math.cos(angle),nx=-uy,ny=ux,bx=ax+ux*len,by=ay+uy*len;
  cx.strokeStyle='#a6ae9c';cx.lineWidth=Math.max(1,w*.55);cx.lineCap='round';cx.beginPath();cx.moveTo(ax,ay);cx.lineTo(bx,by);cx.stroke();
  const n=Math.max(3,Math.ceil(len/(w*.95)));
  for(let i=0;i<=n;i++){
   const t=i/n,x=ax+ux*len*t,y=ay+uy*len*t,r=w*(1-.48*t)*(.94+.12*tr());
   for(const sign of [-1,1]){
    const ex=x+nx*sign*r*.85+ux*r*.66,ey=y+ny*sign*r*.85+uy*r*.66;
    const shade=Math.round(216+tr()*12+t*8);
    const grad=cx.createLinearGradient(x-nx*sign*r*.3,y-ny*sign*r*.3,ex,ey);
    grad.addColorStop(0,'rgb('+Math.round(shade*.84)+','+Math.round(shade*.86)+','+Math.round(shade*.82)+')');
    grad.addColorStop(.48,'rgb('+shade+','+Math.min(255,shade+4)+','+(shade-5)+')');
    grad.addColorStop(1,'rgb('+Math.round(shade*.89)+','+Math.round(shade*.92)+','+Math.round(shade*.86)+')');
    cx.fillStyle=grad;cx.beginPath();cx.moveTo(x-ux*r*.65,y-uy*r*.65);
    cx.quadraticCurveTo(x+nx*sign*r*1.1,y+ny*sign*r*1.1,ex,ey);
    cx.quadraticCurveTo(ex+ux*r*.25,ey+uy*r*.25,x+ux*r*1.35,y+uy*r*1.35);
    cx.quadraticCurveTo(x+nx*sign*r*.15,y+ny*sign*r*.15,x-ux*r*.65,y-uy*r*.65);cx.fill();
   }
  }
 }
 function branch(ax,ay,angle,len,w,depth){
  terminal(ax,ay,angle,len,w);
  if(!depth)return;
  const n=depth===2?4:3;
  for(let j=0;j<n;j++){
   const q=.22+j*(.62/(n-1)),px=ax+Math.sin(angle)*len*q,py=ay-Math.cos(angle)*len*q;
   const sign=j%2?1:-1;
   const L=len*(.40-.13*q)*(.90+.23*tr());
   branch(px,py,angle+sign*(.54+.28*tr()),L,w*.72,depth-1);
   if(depth===2)branch(px,py,angle-sign*(.48+.28*tr()),L*.85,w*.69,depth-1);
  }
 }
 for(let variant=0;variant<4;variant++){
  cx.save();cx.translate((variant%2)*512,Math.floor(variant/2)*512);cx.beginPath();cx.rect(4,4,504,504);cx.clip();
  const bend=(variant-1.5)*13,main=t=>[256+bend*Math.sin(t*2.8),484-447*t];
  for(let i=0;i<8;i++){
   const t=.12+i*.105,[x,y]=main(t);
   const span=(.82+.18*Math.sin(t*Math.PI))*(1-.76*Math.pow(t,1.8));
   for(const sign of [-1,1]){
    const angle=sign*(.66+.30*tr()+(variant===2?.16:0));
    branch(x,y,angle,(155+26*tr())*span,7.1,2);
   }
  }
  for(let i=0;i<12;i++){const p=main(i/12),q=main((i+1)/12),ang=Math.atan2(q[0]-p[0],p[1]-q[1]);terminal(p[0],p[1],ang,Math.hypot(q[0]-p[0],q[1]-p[1]),7.1-i*.25);}
  cx.restore();
 }
 const scaleMap=new T.CanvasTexture(cv);scaleMap.colorSpace=T.SRGBColorSpace;scaleMap.anisotropy=4;scaleMap.generateMipmaps=true;
 // Four geometries share a single atlas. UVs stay within their tile including a mip-safe border.
 const fans=[];
 for(let k=0;k<4;k++){
  const positions=[],uvs=[],indices=[],nx=2,nz=4;
  for(let j=0;j<=nz;j++){const v=j/nz;for(let i=0;i<=nx;i++){const u=i/nx,x=(u-.5)*.90;positions.push(x+.035*Math.sin(k+1)*v*v,.20*Math.sin(v*Math.PI)*(1-.72*Math.abs(2*u-1))+.12*x*x*v,v);uvs.push(((k%2)*512+8+496*u)/1024,1-(Math.floor(k/2)*512+504-496*v)/1024);}}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;indices.push(a,b,a+1,a+1,b,b+1);}
  const fan=new T.BufferGeometry();fan.setAttribute('position',new T.Float32BufferAttribute(positions,3));fan.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));fan.setIndex(indices);fan.computeVertexNormals();fan.computeBoundingSphere();fans.push(fan);
 }
 const greens=season==='winter'?['#4b6940','#557348','#49643d','#5a754a']:season==='spring'?['#537b43','#608b4b','#4d723f','#688f50']:['#456b3c','#4c7542','#567b46','#3e6238','#5c814b','#4b7240'];
 const trunkR=Math.min(.043,d*.013);
 for(let k=0;k<12;k++){const t=k/12,u=(k+1)/12;tube(V(0,t*h*.97,0),V(0,u*h*.97,0),trunkR*(1-t*.94),trunkR*(1-u*.94));}
 // R336: irregular upright lobes, overlapping mid-size sprays and dense interior.
 const irr=s.irregularity/100,density=s.density/100,young=s.age<10,old=s.age>30;
 const silhouette=t=>Math.min(1,.88+t*4.8)*Math.pow(Math.max(.001,(1-t)/.94),young?.91:old?.72:.80);
 const length=Math.min(.19,Math.max(.075,h*(young?.092:.050)));
 const clusterN=Math.min(mobile?840:1400,Math.max(young?230:330,Math.round(h*d/(length*length)*4.1*density)));
 function addFan(p,aim,size,roll,tangent,c){sprays.push({p,aim,scale:size,roll,c,tangent});}
 for(let i=0;i<clusterN;i++){
  const u=(i+.5)/clusterN,t=.014+.96*(1-Math.pow(1-u,.72)),az=i*2.399963+(rand()-.5)*.45;
  const radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-Math.sin(az),0,Math.cos(az)),R=d*.5*silhouette(t);
  const lobe=.5+.5*Math.cos(az*(young?7:9)+.72*Math.sin(t*15)+t*2.4);
  const ripple=.79+.19*lobe+irr*.09*Math.sin(az*3+t*21)+.035*(rand()-.5);
  const tip=V(0,t*h,0).addScaledVector(radial,R*ripple);
  const root=V(0,Math.max(.012,t*h-R*.25),0),mid=root.clone().addScaledVector(radial,R*.48).add(V(0,R*.10,0));
  if(i%7===0){tube(root,mid,trunkR*(1-t)*.06,.001);tube(mid,tip,.001,.0005);}
  for(let j=0;j<(mobile?7:8);j++){
   const sign=j%2?1:-1,inner=j<3,aim=radial.clone().multiplyScalar(.13+.55*rand()).addScaledVector(lateral,sign*(.13+.42*rand())).add(V(0,.75+.55*rand(),0)).normalize();
   const size=Math.min(length*(.84+.38*rand())*(inner?1.10:1),Math.max(h*.016,(1-t)*h*.96));
   const p=mid.clone().lerp(tip,inner?.05+.45*rand():.68+.32*rand()).addScaledVector(aim,-size*.45).addScaledVector(lateral,sign*length*.22*rand());
   p.y=Math.max(.009,p.y);
   addFan(p,aim,size,(rand()-.5)*1.65,lateral,greens[inner?0:Math.floor(rand()*greens.length)]);
   // Actual branch-tip support for the adjustable winter snow shells.
   if(j===5&&i%3===0&&t>.055&&t<.94&&lobe>.30){
    const q=p.clone().addScaledVector(aim,size*.68);
    const width=Math.min(R*.58,size*(.63+.19*lobe)),depth=Math.min(R*.66,size*.73);
    if(width>.008&&depth>.008)snowCaps.push({x:q.x,y:q.y,z:q.z,width,depth,thick:size*(.27+.13*lobe),az,rank:rand()});
   }
  }
  if(i%2===0||young){const p=root.clone().lerp(mid,.58);addFan(p,V(radial.x*.43,1,radial.z*.43).normalize(),length*1.30,(rand()-.5)*2.4,lateral,greens[0]);}
 }
 // Dense inner layers prevent long views through to the straight central stem.
 const innerN=Math.round(clusterN*.80);
 for(let i=0;i<innerN;i++){
  const t=.012+.975*(i+.5)/innerN,az=i*2.399963,radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-radial.z,0,radial.x),R=d*.5*silhouette(t);
  const p=radial.clone().multiplyScalar(R*(.10+.42*rand())).add(V(0,t*h,0));
  const aim=V(radial.x*.45,.8,radial.z*.45).addScaledVector(lateral,(rand()-.5)*.6).normalize();
  addFan(p,aim,Math.min(length*1.28,(1-t)*h*.94),(rand()-.5)*2.7,lateral,greens[i%2]);
 }
 snowCaps.push({x:0,y:h*.973,z:0,width:d*.037,depth:d*.037,thick:Math.min(.05,h*.018),az:0,rank:-1});
 const stemGeo=new T.CylinderGeometry(1,1,1,mobile?5:7,1),stems=new T.InstancedMesh(stemGeo,bark,wood.length);
 wood.forEach((w,i)=>{const axis=w.b.clone().sub(w.a);dummy.position.copy(w.a).lerp(w.b,.5);dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.scale.set((w.r1+w.r2)*.5,axis.length(),(w.r1+w.r2)*.5);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);});stems.instanceMatrix.needsUpdate=true;stems.name='thuja-woody-stems-r336';stems.castShadow=stems.receiveShadow=true;g.add(stems);
 const foliage=new T.MeshStandardMaterial({color:0xffffff,map:scaleMap,alphaTest:.28,alphaToCoverage:false,roughness:.83,side:T.DoubleSide,emissive:'#263b23',emissiveIntensity:.13});
 const groups=[[],[],[],[]];sprays.forEach(p=>groups[Math.floor(rand()*4)].push(p));
 for(let k=0;k<4;k++){
  const leaves=new T.InstancedMesh(fans[k],foliage,groups[k].length);
  groups[k].forEach((p,i)=>{dummy.position.copy(p.p);const z=p.aim.clone(),x=p.tangent.clone().addScaledVector(z,-p.tangent.dot(z)).normalize(),y=z.clone().cross(x).normalize();dummy.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));dummy.rotateZ(p.roll);dummy.scale.set(p.scale*(1.12+.22*rand()),p.scale,p.scale);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,C.set(p.c));});
  leaves.instanceMatrix.needsUpdate=true;if(leaves.instanceColor)leaves.instanceColor.needsUpdate=true;leaves.name='thuja-scale-foliage-r336-'+k;leaves.castShadow=leaves.receiveShadow=true;if(k===0)leaves.userData.textures=[scaleMap];g.add(leaves);
 }
 g.userData={nativeThujaR327:true,species:'thuja',physicalHeight:h,crownDiameter:d,age:s.age,sprayCount:sprays.length,season,formaThujaSnowCapsR336:snowCaps};return g;
}
// R340: approved catalog model R339; the three growth presets match the test scene.
export function thujaInspectorR327(o){
 const p=thujaSettingsR327(o);
 return '<div class="roof-garland-editor"><strong>ТУЯ СМАРАГД</strong><div style="display:flex;gap:5px;flex-wrap:wrap">'+[[5,'Молодая'],[15,'Взрослая'],[45,'Старая']].map(([age,label])=>'<button type="button" data-thuja-age="'+age+'" aria-pressed="'+(p.age===age)+'" style="flex:1;'+(p.age===age?'border-color:#c9ae85;background:#514839':'')+'">'+label+'</button>').join('')+'</div></div>';
}
