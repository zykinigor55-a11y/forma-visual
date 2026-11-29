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
 const bark=new T.MeshStandardMaterial({color:'#6f5542',roughness:.96});
 // A single branching flattened spray contains overlapping scale leaves, no billboard.
 const C=new T.Color();
 function tri(a,b,c,tint){const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();for(const p of [a,b,c]){positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(tint.r,tint.g,tint.b);}}
 function scaleLeaf(p,dir,size,width,tone,side){
  const q=p.clone().addScaledVector(dir,size),m=p.clone().lerp(q,.52),u=V(dir.z,0,-dir.x).normalize();
  const l=m.clone().addScaledVector(u,width),r=m.clone().addScaledVector(u,-width),ridge=m.clone().add(V(0,side*width*.45,0));
  tri(p,l,ridge,tone);tri(l,q,ridge,tone);tri(q,r,ridge,tone);tri(r,p,ridge,tone);
 }
 function sprig(a,b,width){
  const dir=b.clone().sub(a).normalize(),length=a.distanceTo(b),side=V(dir.z,0,-dir.x).normalize(),n=Math.max(mobile?3:5,Math.floor(length/(mobile?.105:.065)));
  for(let j=0;j<n;j++){
   const t=(j+.16)/n,p=a.clone().lerp(b,t),k=(1-.40*t);
   for(const sign of [-1,1]){
    const leafDir=dir.clone().multiplyScalar(.91).addScaledVector(side,sign*.40).normalize();
    const root=p.clone().addScaledVector(side,sign*width*.13);
    C.setRGB(.84+.12*rand(),.90+.10*rand(),.78+.14*rand());
    scaleLeaf(root,leafDir,.105*k,width*k,C,sign);
   }
   C.setRGB(.88,.94,.83);scaleLeaf(p,dir,.085*k,width*.56*k,C,1);
  }
 }
 sprig(V(),V(0,0,1),.033);
 for(let j=0;j<(mobile?4:6);j++){
  const z=.14+j*(mobile?.19:.125),len=.39*(1-j*(mobile?.15:.105));
  for(const side of [-1,1]){
   const a=V(0,0,z),b=V(side*len,.025*Math.sin(j*2),z+len*.72);
   sprig(a,b,.030);
   for(let k=1;k<=(mobile?1:2);k++){
    const root=a.clone().lerp(b,k*.31),end=root.clone().add(V(side*len*.28,.012*Math.cos(k+j),len*.26));sprig(root,end,.025);
   }
  }
 }
 const fan=new T.BufferGeometry();fan.setAttribute('position',new T.Float32BufferAttribute(positions,3));fan.setAttribute('normal',new T.Float32BufferAttribute(normals,3));fan.setAttribute('color',new T.Float32BufferAttribute(colors,3));fan.computeBoundingSphere();
 const greens=season==='winter'?['#506849','#627553','#52684d','#73815b']:['#436542','#54774c','#638653','#486b43','#71935c','#395d3c'];
 const trunkR=Math.min(.13,d*.067);
 tube(V(0,-.012,0),V(0,h*.985,0),trunkR,trunkR*.085);
 const irr=s.irregularity/100;
 const tiers=Math.round((mobile?22:30)*Math.sqrt(h/3.3)),branchCount=Math.max(18,tiers*5);
 // R328: broad lower skirt, straight tapering sides and a single narrow leader.
 const silhouette=t=>Math.min(1,.82+t*3.6)*Math.pow(Math.max(.012,(1-t)/.93),.98);
 for(let i=0;i<branchCount;i++){
  const t=.023+.94*(i+.5)/branchCount,az=i*2.399963+(rand()-.5)*.26,radial=V(Math.cos(az),0,Math.sin(az)),lateral=V(-Math.sin(az),0,Math.cos(az));
  const l=d*.46*silhouette(t)*(.94+rand()*.10+irr*.10*Math.sin(az*3+t*17)),base=V(0,t*h,0),tip=base.clone().addScaledVector(radial,l*.88).add(V(0,l*(.12+.18*rand()),0)),mid=base.clone().lerp(tip,.46).add(V(0,-l*.07,0));
  tube(base,mid,trunkR*(1-t)*.30,trunkR*(1-t)*.13);tube(mid,tip,trunkR*(1-t)*.13,.0015);
  const count=Math.round((mobile?8:12)*s.density/100);
  for(let j=0;j<count;j++){
   const q=.12+.86*(j+.5)/count,sign=j%2?1:-1,root=base.clone().lerp(tip,q).addScaledVector(lateral,sign*l*(.10+.28*rand())*Math.sin(q*Math.PI));
   const sprayLen=Math.max(.045,Math.min(h*.14,l*(.29+.24*rand()))),aim=radial.clone().multiplyScalar(.47+.25*rand()).addScaledVector(lateral,sign*(.25+.50*rand())).add(V(0,.63+.66*rand(),0)).normalize();
   const scale=sprayLen*(.82+.30*rand());sprays.push({p:root,aim,scale,roll:(rand()-.5)*1.8,c:greens[Math.floor(rand()*greens.length)]});
  }
 }
 // Fill the pointed leader with smaller upright sprays.
 for(let j=0;j<14;j++){const t=.87+j*.008,az=j*2.399; sprays.push({p:V(Math.cos(az)*d*.025,t*h,Math.sin(az)*d*.025),aim:V(Math.cos(az)*.30,1,Math.sin(az)*.30).normalize(),scale:h*(.035+.012*rand())*(1-j*.048),roll:az,c:greens[j%greens.length]});}
 const stemGeo=new T.CylinderGeometry(1,1,1,mobile?5:7,1),stems=new T.InstancedMesh(stemGeo,bark,wood.length);
 wood.forEach((w,i)=>{const axis=w.b.clone().sub(w.a);dummy.position.copy(w.a).lerp(w.b,.5);dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.scale.set((w.r1+w.r2)*.5,axis.length(),(w.r1+w.r2)*.5);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);});stems.instanceMatrix.needsUpdate=true;stems.name='thuja-woody-stems-r328';stems.castShadow=stems.receiveShadow=true;g.add(stems);
 const foliage=new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.76,side:T.DoubleSide,emissive:'#18291a',emissiveIntensity:.13});
 const leaves=new T.InstancedMesh(fan,foliage,sprays.length);
 sprays.forEach((p,i)=>{dummy.position.copy(p.p);dummy.quaternion.setFromUnitVectors(forward,p.aim);dummy.rotateZ(p.roll);dummy.scale.set(p.scale*(.83+.23*rand()),p.scale,p.scale);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,C.set(p.c));});
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.name='thuja-scale-foliage-r328';leaves.castShadow=leaves.receiveShadow=true;g.add(leaves);
 g.userData={nativeThujaR327:true,species:'thuja',physicalHeight:h,crownDiameter:d,age:s.age,sprayCount:sprays.length,season};return g;
}
export function thujaInspectorR327(o){const p=thujaSettingsR327(o);return '<div class="roof-garland-editor"><strong>ТУЯ СМАРАГД</strong>'+[['age','Возраст, лет',3,60,1],['density','Густота хвои, %',35,125,5],['irregularity','Естественная форма, %',0,100,5]].map(([k,l,min,max,step])=>'<label>'+l+' <output>'+p[k]+'</output><input type="range" data-thuja="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"></label>').join('')+'</div>';}
