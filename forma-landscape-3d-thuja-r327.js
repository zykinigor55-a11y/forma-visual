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
 const wood=[],sprays=[],positions=[],colors=[],normals=[],uvs=[];
 function tube(a,b,r1,r2){if(a.distanceToSquared(b)>1e-8)wood.push({a:a.clone(),b:b.clone(),r1,r2});}
 const bark=new T.MeshStandardMaterial({color:'#665447',roughness:.96});
 const C=new T.Color();
 function tri(a,b,c,tint){const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();for(const p of [a,b,c]){positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(tint.r,tint.g,tint.b);uvs.push(p.x*1.8+.5,p.z);}}
 // Continuous overlapping scale-leaf strips along real flattened branching shoots.
 // Scalloped edges, folded cross section and several levels of lateral branching.
 function ribbon(a,b,width,curve){
  const dir=b.clone().sub(a),len=dir.length(),side=V(dir.z,0,-dir.x).normalize(),n=Math.max(3,Math.ceil(len/(mobile?.105:.065)));
  let prev=null;
  for(let j=0;j<=n;j++){
   const t=j/n,p=a.clone().lerp(b,t);p.y+=curve*Math.sin(t*Math.PI);
   const w=width*(.72+.28*Math.sin(t*Math.PI))*(1-.82*Math.pow(t,3))*(j%2?.84:1);
   const L=p.clone().addScaledVector(side,w),R=p.clone().addScaledVector(side,-w),M=p.clone().add(V(0,w*.30,0));
   if(prev){const c=.92+.065*rand();C.setRGB(c,c,c*.97);
    tri(prev[0],L,M,C);tri(prev[0],M,prev[1],C);tri(prev[1],M,R,C);tri(prev[1],R,prev[2],C);
   }prev=[L,M,R];
  }
 }
 ribbon(V(),V(.02,.035,1),.040,.065);
 for(let i=0;i<5;i++){
  const z=.12+i*.158,L=.32*(1-i*.12);
  for(const sign of [-1,1]){
   const a=V(.01,0,z),b=V(sign*L,.025*Math.sin(i*1.7),z+L*.72);
   ribbon(a,b,.034,.07*(sign===1?1:-1));
   for(let j=0;j<2;j++){
    const t=.22+j*.25,p=a.clone().lerp(b,t),e=p.clone().add(V(sign*L*(.27-.035*j),.025*Math.cos(i+j),L*(.50-.04*j)));
    ribbon(p,e,.023,.035);
   }
  }
 }
 const fan=new T.BufferGeometry();fan.setAttribute('position',new T.Float32BufferAttribute(positions,3));fan.setAttribute('normal',new T.Float32BufferAttribute(normals,3));fan.setAttribute('color',new T.Float32BufferAttribute(colors,3));fan.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));fan.computeBoundingSphere();
 const greens=season==='winter'?['#576b47','#61754e','#526748']:['#527047','#56764b','#5a794c','#4b6940','#607f50','#506f44'];
 const trunkR=Math.min(.075,d*.027);
 for(let k=0;k<12;k++){const t=k/12,u=(k+1)/12;tube(V(0,t*h*.97,0),V(0,u*h*.97,0),trunkR*(1-t*.94),trunkR*(1-u*.94));}
 // R332: age-specific crown proportions, smaller sprays, solid interior and a tapered leader.
 const irr=s.irregularity/100,density=s.density/100,young=s.age<10,old=s.age>30;
 const silhouette=t=>Math.min(1,.79+t*5.8)*Math.pow(Math.max(.001,(1-t)/.94),young?.66:old?.86:.77);
 const length=Math.min(.19,Math.max(.065,h*(young?.065:.047)));
 const clusterN=Math.min(mobile?340:520,Math.max(young?145:180,Math.round(h*d/(length*length)*1.25*density)));
 function addFan(p,aim,size,roll,tangent,c){sprays.push({p,aim,scale:size,roll,c,tangent});}
 for(let i=0;i<clusterN;i++){
  const u=(i+.5)/clusterN,t=.015+.95*(1-Math.pow(1-u,.74)),az=i*2.399963+(rand()-.5)*.48;
  const radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-Math.sin(az),0,Math.cos(az)),R=d*.5*silhouette(t);
  const ripple=.92+irr*.14*Math.sin(az*4.2+t*19)+.065*(rand()-.5);
  const root=V(0,Math.max(.012,t*h-R*.22),0),mid=root.clone().addScaledVector(radial,R*.50).add(V(0,R*.11,0)),tip=V(0,t*h,0).addScaledVector(radial,R*ripple);
  tube(root,mid,trunkR*(1-t)*.09,.0012);tube(mid,tip,.0012,.00055);
  for(let j=0;j<(mobile?5:7);j++){
   const q=j===0?.12:j===1?.55:.72+.28*rand(),sign=j%2?1:-1;
   const p=mid.clone().lerp(tip,q).addScaledVector(lateral,sign*length*(.05+.20*rand())).add(V(0,(rand()-.5)*length*.50,0));
   const size=Math.min(length*(.79+.48*rand()),Math.max(h*.012,(1-t)*h*.85));
   const aim=radial.clone().multiplyScalar(j===0?.25:.12+.38*rand()).addScaledVector(lateral,sign*(.14+.35*rand())).add(V(0,.65+.65*rand(),0)).normalize();
   addFan(p,aim,size,(rand()-.5)*2.1,lateral,greens[Math.floor(rand()*greens.length)]);
  }
  // Inward and upright secondary foliage masks the wood without a solid cone.
  if(i%2===0||young){const p=root.clone().lerp(mid,.73).add(V(0,length*.12,0));addFan(p,V(radial.x*.55,.8,radial.z*.55).normalize(),length*1.12,(rand()-.5)*1.7,lateral,greens[i%greens.length]);}
 }
 // Central upright shoots at the base and single tapered apex.
 const centralN=young?52:42;
 for(let i=0;i<centralN;i++){
  const t=.025+.96*(i+.5)/centralN,az=i*2.399963,radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-radial.z,0,radial.x);
  const r=d*.5*silhouette(t)*.21;
  addFan(radial.clone().multiplyScalar(r).add(V(0,t*h,0)),V(radial.x*.24,1,radial.z*.24).normalize(),Math.min(length*1.2,(1-t)*h*.94),(rand()-.5)*1.3,lateral,greens[i%greens.length]);
 }
 // Fine scale pattern on the green shoot surface; no photo-card silhouette.
 const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d');cx.fillStyle='#e8e8e1';cx.fillRect(0,0,256,256);
 for(let y=-8;y<264;y+=8)for(let x=-8;x<264;x+=10){const X=x+((y/8)&1)*5;cx.beginPath();cx.moveTo(X-4,y+3);cx.quadraticCurveTo(X,y-4,X+4,y+3);cx.strokeStyle='rgba(108,121,97,.24)';cx.lineWidth=.7;cx.stroke();cx.beginPath();cx.moveTo(X,y-2);cx.lineTo(X,y+3);cx.strokeStyle='rgba(255,255,246,.25)';cx.stroke();}
 const scaleMap=new T.CanvasTexture(cv);scaleMap.colorSpace=T.SRGBColorSpace;scaleMap.wrapS=scaleMap.wrapT=T.RepeatWrapping;scaleMap.anisotropy=4;
 const stemGeo=new T.CylinderGeometry(1,1,1,mobile?5:7,1),stems=new T.InstancedMesh(stemGeo,bark,wood.length);
 wood.forEach((w,i)=>{const axis=w.b.clone().sub(w.a);dummy.position.copy(w.a).lerp(w.b,.5);dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.scale.set((w.r1+w.r2)*.5,axis.length(),(w.r1+w.r2)*.5);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);});stems.instanceMatrix.needsUpdate=true;stems.name='thuja-woody-stems-r332';stems.castShadow=stems.receiveShadow=true;g.add(stems);
 const foliage=new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,map:scaleMap,roughness:.78,side:T.DoubleSide,emissive:'#23331b',emissiveIntensity:.18});
 const leaves=new T.InstancedMesh(fan,foliage,sprays.length);
 sprays.forEach((p,i)=>{dummy.position.copy(p.p);if(p.tangent){const z=p.aim.clone(),x=p.tangent.clone().addScaledVector(z,-p.tangent.dot(z)).normalize(),y=z.clone().cross(x).normalize();dummy.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));}else dummy.quaternion.setFromUnitVectors(forward,p.aim);dummy.rotateZ(p.roll);dummy.scale.set(p.scale*(.90+.26*rand()),p.scale,p.scale);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,C.set(p.c));});
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.name='thuja-scale-foliage-r332';leaves.castShadow=leaves.receiveShadow=true;leaves.userData.textures=[scaleMap];g.add(leaves);
 g.userData={nativeThujaR327:true,species:'thuja',physicalHeight:h,crownDiameter:d,age:s.age,sprayCount:sprays.length,season};return g;
}
export function thujaInspectorR327(o){const p=thujaSettingsR327(o);return '<div class="roof-garland-editor"><strong>ТУЯ СМАРАГД</strong>'+[['age','Возраст, лет',3,60,1],['density','Густота хвои, %',35,125,5],['irregularity','Естественная форма, %',0,100,5]].map(([k,l,min,max,step])=>'<label>'+l+' <output>'+p[k]+'</output><input type="range" data-thuja="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"></label>').join('')+'</div>';}
