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
 // R333: compact, three-dimensional dichotomous scale shoots rather than fern-shaped ribbons.
 // All terminal shoots are joined to a fork and have a closed, flattened cross-section.
 function shoot(a,b,w,phase){
  const axis=b.clone().sub(a),len=axis.length(),dir=axis.clone().normalize();
  const x=V(dir.z,0,-dir.x).normalize(),y=dir.clone().cross(x).normalize();
  const n=mobile?4:6,ring=[]; 
  for(let i=0;i<=n;i++){
   const t=i/n,p=a.clone().lerp(b,t).addScaledVector(y,.045*Math.sin(t*Math.PI+phase)*Math.sin(t*Math.PI));
   const r=w*(.72+.28*Math.sin(t*Math.PI))*(1-.91*t*t*t)*(i%2?.86:1);
   const row=[p.clone().addScaledVector(x,r),p.clone().addScaledVector(y,r*.45),p.clone().addScaledVector(x,-r),p.clone().addScaledVector(y,-r*.30)];
   if(i){for(let j=0;j<4;j++){const k=(j+1)%4,v=.92+.075*t+.025*rand();C.setRGB(v,v,v*.96);
    tri(ring[i-1][j],row[j],ring[i-1][k],C);tri(ring[i-1][k],row[j],row[k],C);}}
   ring.push(row);
  }
 }
 // Short, unequal, repeatedly forked fans with depth, curved tips and a rounded outline.
 const base=V(),fork=V(.015,.025,.30);shoot(base,fork,.037,0);
 for(let i=0;i<4;i++){
  const az=i===0?-1.0:i===1?.96:i===2?-.40:.44,side=Math.sign(az),start=fork.clone().add(V(side*.012,0,i*.025));
  const joint=V(Math.sin(az)*.31,.055*Math.sin(i*2.8),.49+i*.048);
  shoot(start,joint,.036,i);
  for(let k=0;k<3;k++){
   const angle=az+(k-1)*.48,p=joint.clone().lerp(start,k===0?0:.21*k),len=.22+.035*Math.sin(i+k*1.7);
   const end=p.clone().add(V(Math.sin(angle)*len,.07*Math.sin(i*1.9+k*1.4),Math.cos(angle)*len));
   shoot(p,end,.029,k+i);
   const split=p.clone().lerp(end,.63);
   const q=end.clone().add(V(Math.sin(angle+.48*side)*.13,.055*Math.cos(k+i),Math.cos(angle+.48*side)*.13));
   shoot(split,q,.023,i-k);
  }
 }
 const fan=new T.BufferGeometry();fan.setAttribute('position',new T.Float32BufferAttribute(positions,3));fan.setAttribute('normal',new T.Float32BufferAttribute(normals,3));fan.setAttribute('color',new T.Float32BufferAttribute(colors,3));fan.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));fan.computeBoundingSphere();
 const greens=season==='winter'?['#576b47','#61754e','#526748']:['#527047','#56764b','#5a794c','#4b6940','#607f50','#506f44'];
 const trunkR=Math.min(.055,d*.018);
 for(let k=0;k<12;k++){const t=k/12,u=(k+1)/12;tube(V(0,t*h*.97,0),V(0,u*h*.97,0),trunkR*(1-t*.94),trunkR*(1-u*.94));}
 // R333: dense core and staggered branching clusters on a broad pyramidal envelope.
 const irr=s.irregularity/100,density=s.density/100,young=s.age<10,old=s.age>30;
 const silhouette=t=>Math.min(1,.82+t*5.2)*Math.pow(Math.max(.001,(1-t)/.94),young?.78:old?.82:.87);
 const length=Math.min(.21,Math.max(.085,h*(young?.094:.060)));
 const clusterN=Math.min(mobile?390:550,Math.max(young?155:210,Math.round(h*d/(length*length)*1.8*density)));
 function addFan(p,aim,size,roll,tangent,c){sprays.push({p,aim,scale:size,roll,c,tangent});}
 for(let i=0;i<clusterN;i++){
  const u=(i+.5)/clusterN,t=.012+.97*(1-Math.pow(1-u,.68)),az=i*2.399963+(rand()-.5)*.65;
  const radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-Math.sin(az),0,Math.cos(az)),R=d*.5*silhouette(t);
  const ripple=.93+irr*.23*Math.sin(az*4.7+t*23)+.10*(rand()-.5);
  const root=V(0,Math.max(.008,t*h-R*.27),0),mid=root.clone().addScaledVector(radial,R*.46).add(V(0,R*.13,0)),tip=V(0,t*h,0).addScaledVector(radial,R*ripple);
  tube(root,mid,trunkR*(1-t)*.08,.001);tube(mid,tip,.001,.0005);
  for(let j=0;j<(mobile?7:9);j++){
   const q=j<2?.10+.36*rand():.48+.52*rand(),sign=j%2?1:-1;
   const p=mid.clone().lerp(tip,q).addScaledVector(lateral,sign*length*(.04+.26*rand())).add(V(0,(rand()-.60)*length*.66,0));
   const size=Math.min(length*(.80+.55*rand()),Math.max(h*.012,(1-t)*h*.90));
   const aim=radial.clone().multiplyScalar(.36+.65*rand()).addScaledVector(lateral,sign*(.12+.63*rand())).add(V(0,.37+.85*rand(),0)).normalize();
   addFan(p,aim,size,(rand()-.5)*2.8,lateral,greens[Math.floor(rand()*greens.length)]);
  }
  const p=root.clone().lerp(mid,.8).add(V(0,length*.05,0));
  addFan(p,V(radial.x*.80,.65,radial.z*.80).normalize(),length*1.3,(rand()-.5)*2.3,lateral,greens[i%greens.length]);
 }
 // Small central branch clusters close the lower trunk and tip without an artificial cone.
 for(let i=0;i<(young?100:85);i++){
  const n=young?100:85,t=.015+.975*(i+.5)/n,az=i*2.399963,radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-radial.z,0,radial.x);
  const r=d*.5*silhouette(t)*(.15+.30*rand());
  addFan(radial.clone().multiplyScalar(r).add(V(0,t*h,0)),V(radial.x*.50,1,radial.z*.50).normalize(),Math.min(length*1.25,(1-t)*h*.97),(rand()-.5)*2,lateral,greens[i%greens.length]);
 }
 // Fine scale pattern on the green shoot surface; no photo-card silhouette.
 const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d');cx.fillStyle='#e8e8e1';cx.fillRect(0,0,256,256);
 for(let y=-8;y<264;y+=8)for(let x=-8;x<264;x+=10){const X=x+((y/8)&1)*5;cx.beginPath();cx.moveTo(X-4,y+3);cx.quadraticCurveTo(X,y-4,X+4,y+3);cx.strokeStyle='rgba(108,121,97,.24)';cx.lineWidth=.7;cx.stroke();cx.beginPath();cx.moveTo(X,y-2);cx.lineTo(X,y+3);cx.strokeStyle='rgba(255,255,246,.25)';cx.stroke();}
 const scaleMap=new T.CanvasTexture(cv);scaleMap.colorSpace=T.SRGBColorSpace;scaleMap.wrapS=scaleMap.wrapT=T.RepeatWrapping;scaleMap.anisotropy=4;
 const stemGeo=new T.CylinderGeometry(1,1,1,mobile?5:7,1),stems=new T.InstancedMesh(stemGeo,bark,wood.length);
 wood.forEach((w,i)=>{const axis=w.b.clone().sub(w.a);dummy.position.copy(w.a).lerp(w.b,.5);dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.scale.set((w.r1+w.r2)*.5,axis.length(),(w.r1+w.r2)*.5);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);});stems.instanceMatrix.needsUpdate=true;stems.name='thuja-woody-stems-r333';stems.castShadow=stems.receiveShadow=true;g.add(stems);
 const foliage=new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,map:scaleMap,roughness:.82,side:T.DoubleSide,emissive:'#23331b',emissiveIntensity:.11});
 const leaves=new T.InstancedMesh(fan,foliage,sprays.length);
 sprays.forEach((p,i)=>{dummy.position.copy(p.p);if(p.tangent){const z=p.aim.clone(),x=p.tangent.clone().addScaledVector(z,-p.tangent.dot(z)).normalize(),y=z.clone().cross(x).normalize();dummy.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));}else dummy.quaternion.setFromUnitVectors(forward,p.aim);dummy.rotateZ(p.roll);dummy.scale.set(p.scale*(1.08+.23*rand()),p.scale,p.scale);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,C.set(p.c));});
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.name='thuja-scale-foliage-r333';leaves.castShadow=leaves.receiveShadow=true;leaves.userData.textures=[scaleMap];g.add(leaves);
 g.userData={nativeThujaR327:true,species:'thuja',physicalHeight:h,crownDiameter:d,age:s.age,sprayCount:sprays.length,season};return g;
}
export function thujaInspectorR327(o){const p=thujaSettingsR327(o);return '<div class="roof-garland-editor"><strong>ТУЯ СМАРАГД</strong>'+[['age','Возраст, лет',3,60,1],['density','Густота хвои, %',35,125,5],['irregularity','Естественная форма, %',0,100,5]].map(([k,l,min,max,step])=>'<label>'+l+' <output>'+p[k]+'</output><input type="range" data-thuja="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"></label>').join('')+'</div>';}
