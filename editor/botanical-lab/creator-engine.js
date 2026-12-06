// Reference-driven broadleaf authoring. Original geometry and procedural textures.
export const PROFILES={
 birch:{name:'Берёза повислая',latin:'Betula pendula',h:16,w:9,ages:[10,35,75],r:.23,start:.31,limbs:19,angle:66,droop:.72,leaf:6,leafShape:'birch',color:'#77945b',bark:'#e1dfd4',shape:'airy',arrangement:'alternate',ref:'https://landscapeplants.oregonstate.edu/plants/betula-pendula',note:'Мелкие зубчатые листья, тонкие свисающие побеги, светлая кора.'},
 oak:{name:'Дуб черешчатый',latin:'Quercus robur',h:17,w:15,ages:[15,60,150],r:.48,start:.22,limbs:18,angle:57,droop:.16,leaf:11,leafShape:'oak',color:'#657f42',bark:'#8b8271',shape:'wide',arrangement:'alternate',ref:'https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/british-trees/a-z-of-british-trees/english-oak',note:'Округлые лопасти листа, мощные извилистые ветви, широкая крона.'},
 poplar:{name:'Тополь пирамидальный',latin:'Populus nigra Italica',h:14,w:3.8,ages:[8,20,40],r:.19,start:.15,limbs:25,angle:30,droop:.08,leaf:8,leafShape:'poplar',color:'#64884c',bark:'#817d70',shape:'column',arrangement:'alternate',ref:'https://dendro.cnre.vt.edu/dendrology/syllabus/factsheet.cfm?ID=538',note:'Узкая крона, ветви направлены вверх, треугольные листья.'},
 boxwood:{name:'Самшит стриженый',latin:'Buxus sempervirens',h:.9,w:1.05,ages:[3,8,15],r:.018,start:.04,limbs:25,angle:52,droop:.05,leaf:2.5,leafShape:'oval',color:'#476b3b',bark:'#82775b',shape:'sphere',arrangement:'opposite',shrub:true,evergreen:true,ref:'https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?fam=1083&isprofile=0&taxonid=272109',note:'Мелкие овальные супротивные листья, густая стриженая поверхность.'},
 willow:{name:'Ива Nana',latin:'Salix purpurea Nana',h:1.3,w:1.8,ages:[2,5,10],r:.018,start:.03,limbs:24,angle:66,droop:.48,leaf:5,leafShape:'lance',color:'#759083',bark:'#8a776d',shape:'round',arrangement:'alternate',shrub:true,ref:'https://landscapeplants.oregonstate.edu/plants/salix-purpurea-nana',note:'Компактный куст, тонкие дуговидные ветви, узкие сизо-зелёные листья.'},
 maple:{name:'Клён остролистный',latin:'Acer platanoides',h:14,w:10,ages:[8,30,65],r:.28,start:.29,limbs:18,angle:58,droop:.17,leaf:12,leafShape:'maple',color:'#748e48',bark:'#807465',shape:'round',arrangement:'opposite',ref:'https://landscapeplants.oregonstate.edu/plants/acer-platanoides',note:'Пальчатый пяти-лопастный лист, супротивное расположение, широкая крона.'}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const random=seed=>{let x=seed>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)};
const leafCache=new Map();
function leafTexture(T,type){
 if(leafCache.has(type))return leafCache.get(type);
 const c=document.createElement('canvas');c.width=256;c.height=384;const ctx=c.getContext('2d'),w=c.width,h=c.height;
 const r=random(455+type.length*19),path=new Path2D(),cx=w*.5,base=h*.92,tip=h*.055,len=base-tip;
 const edge=(t)=>{const f=Math.sin(Math.PI*t);if(type==='birch')return Math.pow(f,.72)*(1.22-.62*t);if(type==='poplar')return Math.pow(f,.61)*(1.43-.87*t);if(type==='oak')return Math.pow(f,.5)*(.72+.23*Math.cos(t*Math.PI*10));if(type==='maple')return Math.pow(f,.55)*(.58+.41*Math.pow(Math.abs(Math.sin(t*Math.PI*4)),.6));return Math.pow(f,.82)};
 const half=w*(type==='lance'?.16:type==='oval'?.37:type==='maple'?.45:.42);
 path.moveTo(cx,base);
 for(let i=1;i<=80;i++){const t=i/80,serr=type==='birch'||type==='poplar'?1-(i%4===0?.12:i%2===0?.055:0):1;path.lineTo(cx-half*edge(t)*serr,base-t*len)}
 for(let i=79;i>=0;i--){const t=i/80,serr=type==='birch'||type==='poplar'?1-(i%4===0?.12:i%2===0?.055:0):1;path.lineTo(cx+half*edge(t)*serr,base-t*len)}
 path.closePath();
 const gr=ctx.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#e4e7d4');gr.addColorStop(.46,'#c1c6ae');gr.addColorStop(1,'#a0a58c');ctx.fillStyle=gr;ctx.fill(path);
 ctx.save();ctx.clip(path);
 for(let i=0;i<3400;i++){ctx.fillStyle=i%2?'rgba(255,255,235,.08)':'rgba(20,40,14,.055)';ctx.fillRect(r()*w,r()*h,.5+r()*1.6,.5+r()*2.2)}
 ctx.strokeStyle='rgba(247,249,219,.75)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(cx,base);ctx.quadraticCurveTo(cx+4,h*.45,cx,tip);ctx.stroke();
 for(let i=1;i<=9;i++){const t=i/11,y=base-t*len;for(const sign of [-1,1]){ctx.strokeStyle='rgba(241,245,213,.47)';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(cx,y);ctx.quadraticCurveTo(cx+sign*half*edge(t)*.57,y-len*.045,cx+sign*half*edge(t+.08)*.98,y-len*.10);ctx.stroke();for(let k=1;k<4;k++){const v=k/4,x=cx+sign*half*edge(t)*v;ctx.strokeStyle='rgba(235,238,211,.21)';ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(x,y-v*len*.08);ctx.lineTo(x+sign*half*.16,y-v*len*.08-len*.045);ctx.stroke()}}}
 ctx.restore();ctx.strokeStyle='#b8bd99';ctx.lineWidth=2.1;ctx.beginPath();ctx.moveTo(cx,base);ctx.lineTo(cx-3,h*.99);ctx.stroke();
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;leafCache.set(type,tex);return tex;
}
export function buildPlant(T,c,{barkMap=null,leafMap=null}={}){
 const p=PROFILES[c.species],h=c.height,R=c.width*.5,r=random(c.seed),V=(x,y,z)=>new T.Vector3(x,y,z),gold=2.39996323;
 const root=new T.Group(),verts=[],uv=[],indices=[],leaves=[],segments=[];
 const lean=(r()-.5)*h*.06*c.bend,stem=t=>V(lean*Math.sin(t*3),h*t,lean*.5*Math.sin(t*5));
 const rad=(a,d,y)=>V(Math.cos(a)*d,y,Math.sin(a)*d);
 function branch(points,base,tip,sides,steps){
  const path=new T.CatmullRomCurve3(points),samples=path.getPoints(steps),frames=path.computeFrenetFrames(steps,false),offset=verts.length/3;
  let d=0;for(let i=0;i<=steps;i++){if(i)d+=samples[i].distanceTo(samples[i-1]);const f=i/steps,rr=tip+(base-tip)*Math.pow(1-f,1.25);for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2,q=samples[i].clone().addScaledVector(frames.normals[i],rr*Math.cos(a)).addScaledVector(frames.binormals[i],rr*Math.sin(a));verts.push(q.x,q.y,q.z);uv.push(j/sides,d/Math.max(.14,base*5));if(i&&j<sides){const k=offset+(i-1)*(sides+1)+j,n=k+sides+1;indices.push(k,n,k+1,k+1,n,n+1)}}}
  return path;
 }
 const ageScale=Math.sqrt(h/p.h),radius=p.r*ageScale*c.trunk,shrub=p.shrub||c.shape==='sphere'||c.shape==='ground';
 if(!shrub)branch(Array.from({length:7},(_,i)=>stem(i/6)),radius,.005,18,32);
 const primary=clamp(Math.round(p.limbs*c.branches),6,42),secondary=clamp(Math.round(9*c.branches),5,14),tertiary=clamp(Math.round(5*c.complexity),2,9);
 const leafLen=c.leaf/100;
 function addLeaves(path,az){
  const count=clamp(Math.round(path.getLength()/Math.max(.008,leafLen*.60)*c.density),5,42),pair=p.arrangement==='opposite'?2:1;
  for(let k=0;k<count;k++){const t=(k+.3)/count,at=path.getPoint(t),tangent=path.getTangent(t);
   for(let j=0;j<pair;j++){const a=az+k*gold+(j*Math.PI),out=rad(a,1,(r()-.52)*1.2).addScaledVector(tangent,.32).normalize();const size=leafLen*(.72+r()*.56);leaves.push({at:at.clone().addScaledVector(out,size*.39),out,size,roll:(r()-.5)*1.7,tone:.80+r()*.27});}
  }
 }
 const start=clamp(c.start,.03,.85),riseAngle=c.angle*Math.PI/180;
 for(let i=0;i<primary;i++){
  const t=(i+.45)/primary,a=i*gold+(r()-.5)*.55;let base,end;
  if(shrub){const y=.10+.88*t,env=c.shape==='ground'?Math.sin(Math.PI*(.18+.72*t)):Math.sqrt(Math.max(.04,1-((y-.50)/.52)**2));base=V((r()-.5)*R*.14,0,(r()-.5)*R*.14);end=rad(a,R*env*(.83+r()*.12),h*y)}
  else{const y=start+(1-start)*t*.95,env=c.shape==='column'?Math.pow(Math.sin(Math.PI*(.14+.84*t)),.47):c.shape==='wide'?Math.pow(Math.sin(Math.PI*(.12+.86*t)),.58):Math.pow(Math.sin(Math.PI*(.12+.86*t)),.86);
   base=stem(y);const reach=R*env*(.68+r()*.25);const rise=Math.min(h*.26,reach/Math.max(.30,Math.tan(riseAngle)))*(.75+r()*.36)*(1-.45*t);end=base.clone().add(rad(a,reach,rise));end.y=Math.min(h*.98,end.y)}
  const side=rad(a+Math.PI/2,R*.12*c.bend*(i%2?1:-1),0);
  const main=branch([base,base.clone().lerp(end,.37).add(side),base.clone().lerp(end,.73).addScaledVector(side,-.4).add(V(0,h*.025,0)),end],radius*(shrub?.48:.35)*(1-.65*t),Math.max(.001,leafLen*.026),shrub?7:10,12);
  for(let j=0;j<secondary;j++){
   const f=.17+.81*(j+.5)/secondary,b=main.getPoint(f),az=a+(j%2?1:-1)*(.5+r()*.95),span=R*(shrub?.25:.18)*(.6+r()*.65)*(1-.45*t);
   let e=b.clone().add(rad(az,span,h*(shrub?.09:.045)*(1-c.droop*.8)));
   e.y=clamp(e.y,.025,h*.995);
   const sec=branch([b,b.clone().lerp(e,.46).add(V(0,h*.013,0)),e],Math.max(.002,radius*.085*(1-f*.6)),.001,5,5);
   for(let k=0;k<tertiary;k++){
    const q=sec.getPoint(.12+.84*(k+.4)/tertiary),theta=az+(k%2?1:-1)*(.65+r()*1.4);
    const length=Math.max(leafLen*2.8,R*(shrub?.18:.095))*(.72+r()*.55)*(1-.33*t);
    let z=q.clone().add(rad(theta,length*(shrub?.92:.75),length*(shrub?.4:.18)-length*c.droop*(.45+r()*.65)));
    z.y=clamp(z.y,.015,h*1.01);
    if(shrub&&c.shape==='sphere'){const v=z.clone().sub(V(0,h*.5,0)),ell=Math.hypot(v.x/R,v.z/R,v.y/(h*.5));if(ell>1){z.copy(v.multiplyScalar(1/ell).add(V(0,h*.5,0)))}}
    const twig=branch([q,q.clone().lerp(z,.43).add(V(0,length*.16,0)),z],Math.max(.0007,leafLen*.035),.00035,3,3);
    if(c.season!=='winter'||p.evergreen)addLeaves(twig,theta);
   }
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 const wood=new T.Mesh(geo,new T.MeshStandardMaterial({color:c.bark,map:barkMap,roughness:.92,side:T.DoubleSide}));wood.castShadow=wood.receiveShadow=true;root.add(wood);
 if(leaves.length){
  const g=new T.PlaneGeometry(1,1,2,3),pos=g.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);pos.setZ(i,.12*(1-Math.abs(x)*2)-.10*y*y)}g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({map:leafMap||leafTexture(T,p.leafShape),color:c.season==='autumn'&&!p.evergreen?'#b9a34e':c.color,alphaTest:.38,side:T.DoubleSide,roughness:.84,emissive:c.color,emissiveIntensity:.12});
  const m=new T.InstancedMesh(g,mat,leaves.length),dummy=new T.Object3D(),Y=V(0,1,0),tone=new T.Color();
  const aspect=p.leafShape==='lance'?.23:p.leafShape==='oval'?.68:p.leafShape==='oak'?.65:.86;
  leaves.forEach((l,i)=>{dummy.position.copy(l.at);dummy.quaternion.setFromUnitVectors(Y,l.out);dummy.rotateY(l.roll);dummy.scale.set(l.size*aspect,l.size,l.size);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);tone.setRGB(l.tone,l.tone,l.tone);m.setColorAt(i,tone)});
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();m.castShadow=m.receiveShadow=true;root.add(m);
 }
 root.userData={species:c.species,leaves:leaves.length,settings:{...c}};return root;
}
