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
 const wood=[],sprays=[],positions=[],colors=[],normals=[];
 function tube(a,b,r1,r2){if(a.distanceToSquared(b)>1e-8)wood.push({a:a.clone(),b:b.clone(),r1,r2});}
 const bark=new T.MeshStandardMaterial({color:'#665447',roughness:.96});
 const C=new T.Color();
 function tri(a,b,c,tint){const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();for(const p of [a,b,c]){positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(tint.r,tint.g,tint.b);}}
 // Continuous overlapping scale-leaf strips along real flattened branching shoots.
 // Scalloped edges, folded cross section and several levels of lateral branching.
 function ribbon(a,b,width,curve){
  const dir=b.clone().sub(a),len=dir.length(),side=V(dir.z,0,-dir.x).normalize(),n=Math.max(4,Math.ceil(len/(mobile?.065:.045)));
  let prev=null;
  for(let j=0;j<=n;j++){
   const t=j/n,p=a.clone().lerp(b,t);p.y+=curve*Math.sin(t*Math.PI);
   const w=width*(.72+.28*Math.sin(t*Math.PI))*(1-.82*Math.pow(t,3))*(j%2?.84:1);
   const L=p.clone().addScaledVector(side,w),R=p.clone().addScaledVector(side,-w),M=p.clone().add(V(0,w*.30,0));
   if(prev){const c=.84+.15*rand();C.setRGB(c,c*(.99+.025*rand()),c*.95);
    tri(prev[0],L,M,C);tri(prev[0],M,prev[1],C);tri(prev[1],M,R,C);tri(prev[1],R,prev[2],C);
   }prev=[L,M,R];
  }
 }
 ribbon(V(),V(.02,.035,1),.035,.045);
 for(let i=0;i<6;i++){
  const z=.12+i*.133,L=.39*(1-i*.105);
  for(const sign of [-1,1]){
   const a=V(.01,0,z),b=V(sign*L,.025*Math.sin(i*1.7),z+L*.72);
   ribbon(a,b,.032,.038*(sign===1?1:-1));
   for(let j=0;j<(mobile?2:3);j++){
    const t=.22+j*.25,p=a.clone().lerp(b,t),e=p.clone().add(V(sign*L*(.27-.035*j),.025*Math.cos(i+j),L*(.50-.04*j)));
    ribbon(p,e,.022,.018);
   }
  }
 }
 const fan=new T.BufferGeometry();fan.setAttribute('position',new T.Float32BufferAttribute(positions,3));fan.setAttribute('normal',new T.Float32BufferAttribute(normals,3));fan.setAttribute('color',new T.Float32BufferAttribute(colors,3));fan.computeBoundingSphere();
 const greens=season==='winter'?['#51694a','#5c7350','#59724d','#647c53']:['#4d7141','#527947','#597e4c','#46683c','#648651','#4f7445'];
 const trunkR=Math.min(.075,d*.027);
 for(let k=0;k<12;k++){const t=k/12,u=(k+1)/12;tube(V(0,t*h*.97,0),V(0,u*h*.97,0),trunkR*(1-t*.94),trunkR*(1-u*.94));}
 const irr=s.irregularity/100,density=s.density/100;
 const silhouette=t=>Math.min(1,.78+t*5.5)*Math.pow(Math.max(.008,(1-t)/.94),.82);
 const length=Math.min(.24,Math.max(.10,h*.067));
 const clusterN=Math.min(mobile?420:650,Math.max(85,Math.round(h*d/(length*length)*1.65*density)));
 // Distributed branch clusters, no horizontal rings or uniform outer shell.
 for(let i=0;i<clusterN;i++){
  const u=(i+.5)/clusterN,t=.018+.94*(1-Math.pow(1-u,.65)),az=i*2.399963+(rand()-.5)*.65;
  const radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-Math.sin(az),0,Math.cos(az)),R=d*.5*silhouette(t);
  const ripple=.90+irr*.15*Math.sin(az*4.2+t*19)+.09*(rand()-.5);
  const root=V(0,Math.max(.014,t*h-R*.22),0),mid=root.clone().addScaledVector(radial,R*.45).add(V(0,R*.14,0)),tip=V(0,t*h,0).addScaledVector(radial,R*ripple);
  tube(root,mid,trunkR*(1-t)*.12,.0016);tube(mid,tip,.0016,.0007);
  const count=mobile?7:9;
  for(let j=0;j<count;j++){
   const q=j===0?.25:.42+.52*rand(),sign=j%2?1:-1;
   const p=mid.clone().lerp(tip,q).addScaledVector(lateral,sign*length*(.08+.20*rand())).add(V(0,(rand()-.55)*length*.32,0));
   const size=Math.min(length*(.68+.64*rand()),Math.max(h*.022,(1-t)*h*.91));
   const aim=radial.clone().multiplyScalar(.16+.57*rand()).addScaledVector(lateral,sign*(.16+.40*rand())).add(V(0,.50+.80*rand(),0)).normalize();
   sprays.push({p,aim,scale:size,roll:(rand()-.5)*1.60,c:greens[Math.floor(rand()*greens.length)],tangent:lateral});
  }
 }
 for(let j=0;j<14;j++){const t=.87+j*.008,az=j*2.399,radial=V(Math.cos(az),0,Math.sin(az));sprays.push({p:radial.clone().multiplyScalar(d*.035*(1-j/15)).add(V(0,t*h,0)),aim:V(radial.x*.25,1,radial.z*.25).normalize(),scale:Math.min(length,(1-t)*h*.92),roll:(rand()-.5)*1.2,c:greens[j%greens.length],tangent:V(-radial.z,0,radial.x)});}
 const stemGeo=new T.CylinderGeometry(1,1,1,mobile?5:7,1),stems=new T.InstancedMesh(stemGeo,bark,wood.length);
 wood.forEach((w,i)=>{const axis=w.b.clone().sub(w.a);dummy.position.copy(w.a).lerp(w.b,.5);dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.scale.set((w.r1+w.r2)*.5,axis.length(),(w.r1+w.r2)*.5);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);});stems.instanceMatrix.needsUpdate=true;stems.name='thuja-woody-stems-r331';stems.castShadow=stems.receiveShadow=true;g.add(stems);
 const foliage=new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.82,side:T.DoubleSide,emissive:'#23331b',emissiveIntensity:.18});
 const leaves=new T.InstancedMesh(fan,foliage,sprays.length);
 sprays.forEach((p,i)=>{dummy.position.copy(p.p);if(p.tangent){const z=p.aim.clone(),x=p.tangent.clone().addScaledVector(z,-p.tangent.dot(z)).normalize(),y=z.clone().cross(x).normalize();dummy.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));}else dummy.quaternion.setFromUnitVectors(forward,p.aim);dummy.rotateZ(p.roll);dummy.scale.set(p.scale*(.85+.28*rand()),p.scale,p.scale);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,C.set(p.c));});
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.name='thuja-scale-foliage-r331';leaves.castShadow=leaves.receiveShadow=true;g.add(leaves);
 g.userData={nativeThujaR327:true,species:'thuja',physicalHeight:h,crownDiameter:d,age:s.age,sprayCount:sprays.length,season};return g;
}
export function thujaInspectorR327(o){const p=thujaSettingsR327(o);return '<div class="roof-garland-editor"><strong>ТУЯ СМАРАГД</strong>'+[['age','Возраст, лет',3,60,1],['density','Густота хвои, %',35,125,5],['irregularity','Естественная форма, %',0,100,5]].map(([k,l,min,max,step])=>'<label>'+l+' <output>'+p[k]+'</output><input type="range" data-thuja="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"></label>').join('')+'</div>';}
