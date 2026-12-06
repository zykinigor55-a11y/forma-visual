// FORMA TREE PACK 01. Original procedural botanical profiles; lab only.
export const PACK=Object.freeze({
 birch:{label:'Берёза повислая',ages:[{years:10,h:6,w:3.6,r:.075,limbs:12,start:.39},{years:35,h:12,w:6,r:.19,limbs:19,start:.32},{years:75,h:18,w:9,r:.36,limbs:24,start:.28}],leaf:'#718b51',autumn:'#c5a64c',bark:'#dbd9cb'},
 poplar:{label:'Тополь пирамидальный',ages:[{years:8,h:6,w:1.8,r:.065,limbs:12,start:.20},{years:20,h:12,w:3,r:.17,limbs:19,start:.18},{years:40,h:20,w:4.7,r:.33,limbs:27,start:.14}],leaf:'#64834c',autumn:'#bda44b',bark:'#716954'},
 boxwood:{label:'Самшит · стриженый',ages:[{years:3,h:.45,w:.48,r:.012,limbs:12,start:.03},{years:8,h:.8,w:.85,r:.024,limbs:18,start:.03},{years:15,h:1.2,w:1.3,r:.037,limbs:24,start:.03}],leaf:'#49643b',autumn:'#49643b',bark:'#6a6651'}
});
const atlasCache=new WeakMap();
function rng(seed){let x=seed>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)}
function canvas(T,id){
 let cache=atlasCache.get(T);if(!cache){cache=new Map();atlasCache.set(T,cache)}if(cache.has(id))return cache.get(id);
 const c=document.createElement('canvas');c.width=c.height=1024;const ctx=c.getContext('2d'),r=rng(id==='birch'?151:id==='poplar'?359:723);
 const W=256,H=512;
 for(let tile=0;tile<8;tile++){
  ctx.save();ctx.translate(tile%4*W,Math.floor(tile/4)*H);ctx.beginPath();ctx.rect(4,4,W-8,H-8);ctx.clip();
  const shrub=id==='boxwood',pop=id==='poplar',bend=(r()-.5)*42;
  const stem=t=>[W*.5+Math.sin(t*2.6)*bend,H*.93-t*H*.84];
  ctx.strokeStyle='#877f62';ctx.lineWidth=shrub?2.7:2.1;ctx.beginPath();ctx.moveTo(...stem(0));for(let k=1;k<=16;k++)ctx.lineTo(...stem(k/16));ctx.stroke();
  const n=shrub?24:pop?15:13;
  for(let j=0;j<n;j++){
   const t=.10+.86*j/(n-1),[x,y]=stem(t),sign=j%2?1:-1,reach=(shrub?66:78)*Math.sin(Math.PI*(.14+.77*t))*(.72+r()*.33);
   const ex=x+sign*reach,ey=y-15-r()*24;ctx.strokeStyle='#928969';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
   const count=shrub?3:2;
   for(let k=0;k<count;k++){
    const f=(k+1)/count,px=x+(ex-x)*f,py=y+(ey-y)*f,angle=sign*(.55+r()*.85)+(r()-.5)*.55;
    const len=(shrub?20:pop?34:31)*(.76+r()*.45),wid=len*(shrub?.56:pop?.67:.51);
    ctx.save();ctx.translate(px,py);ctx.rotate(angle);
    const g=ctx.createLinearGradient(-wid/2,0,wid/2,-len);const tone=158+Math.floor(r()*72);g.addColorStop(0,'rgb('+tone+','+tone+','+Math.round(tone*.93)+')');g.addColorStop(1,'rgb('+Math.min(255,tone+30)+','+Math.min(255,tone+30)+','+Math.min(255,tone+10)+')');ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(0,0);
    if(shrub){ctx.bezierCurveTo(-wid*.82,-len*.24,-wid*.65,-len*.84,0,-len);ctx.bezierCurveTo(wid*.65,-len*.84,wid*.82,-len*.24,0,0)}
    else{for(let q=1;q<=8;q++){let u=q/8,edge=Math.sin(Math.PI*u)*(pop?1.02:1.0);ctx.lineTo(-wid*.54*edge*(q%2?1:.83),-len*u)}for(let q=7;q>=0;q--){let u=q/8;ctx.lineTo(wid*.54*Math.sin(Math.PI*u)*(q%2?1:.83),-len*u)}}
    ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(235,235,211,.42)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-len*.91);ctx.stroke();ctx.restore();
   }
  }
  ctx.restore();
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;cache.set(id,tex);return tex;
}
function buffer(T,b){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();return g}
const buf=()=>({p:[],uv:[],c:[],i:[]});
export function packPrototype(T,{id,age=1,height,diameter,seed,detail='middle',season='summer',barkMap}){
 const spec=PACK[id],p=spec.ages[age]||spec.ages[1],h=height||p.h,R=(diameter||p.w)/2,shrub=id==='boxwood',pop=id==='poplar',r=rng(seed),V=(x,y,z)=>new T.Vector3(x,y,z);
 const woody=[],sprays=[],gold=2.39996323;
 const addBranch=(points,r0,r1,kind)=>woody.push({points,r0,r1,kind});
 const addSpray=(point,axis,len,tile)=>{const a=axis.clone().normalize(),ref=Math.abs(a.y)>.94?V(1,0,0):V(0,1,0),u=new T.Vector3().crossVectors(a,ref).normalize();u.applyAxisAngle(a,(r()-.5)*Math.PI*1.5);sprays.push({point:point.clone(),axis:a,u,len,tile,tone:.79+r()*.21})};
 const lean=shrub?0:(r()-.5)*h*.035;
 const stem=t=>V(lean*Math.sin(t*2.3),h*t,lean*.42*Math.sin(t*3.1));
 if(!shrub)addBranch(Array.from({length:9},(_,i)=>stem(i/8)),p.r*Math.sqrt(h/p.h),.012,'trunk');
 for(let i=0;i<p.limbs;i++){
  const u=(i+.35)/p.limbs,az=i*gold+(r()-.5)*.55;
  const radial=(a,d,y)=>V(Math.cos(a)*d,y,Math.sin(a)*d);
  let a,end;
  if(shrub){const sy=.08+.88*u,rr=R*Math.sqrt(Math.max(.05,1-Math.pow((sy-.50)/.52,2)));a=V((r()-.5)*R*.12,0,(r()-.5)*R*.12);end=radial(az,rr*(.72+r()*.18),h*sy)}
  else{const t=p.start+u*(.91-p.start);a=stem(t);const envelope=pop?Math.pow(Math.sin(Math.PI*(.15+.83*u)),.54):Math.pow(Math.sin(Math.PI*(.11+.86*u)),.78);const rr=R*envelope*(.72+r()*.20);end=a.clone().add(radial(az,rr,pop?h*(.12+.09*r())*(1-u*.65):h*(.025+.055*r())));end.y=Math.min(h*.98,end.y)}
  const mid=a.clone().lerp(end,.52);mid.y+=shrub?h*.08:pop?h*.025:h*.035;
  const curve=new T.CatmullRomCurve3([a,mid,end]);addBranch(curve.getPoints(shrub?4:6),p.r*(shrub?.52:.29)*(1-u*.55),shrub?.0015:.004,'limb');
  const sub=shrub?5:pop?7:8;
  for(let j=0;j<sub;j++){
   const f=.20+.78*(j+.5)/sub,q=curve.getPoint(f),ang=az+(j%2?1:-1)*(.48+r()*.85),span=R*(shrub?.21:pop?.14:.17)*(.65+r()*.55)*(1-u*.36);
   const rise=shrub?h*.065:pop?h*.065:-h*(.012+.022*r()),e=q.clone().add(radial(ang,span,rise));e.y=Math.min(h*.99,Math.max(.03,e.y));
   if(shrub){const max=R*Math.sqrt(Math.max(.04,1-Math.pow((e.y/h-.50)/.54,2))),d=Math.hypot(e.x,e.z);if(d>max){e.x*=max/d;e.z*=max/d}}
   const m=q.clone().lerp(e,.48);m.y+=shrub?h*.035:pop?h*.015:h*.018;const branch=new T.CatmullRomCurve3([q,m,e]);addBranch(branch.getPoints(3),shrub?.0045:Math.max(.003,p.r*.046*(1-f*.55)),.001,'twig');
   const clusters=shrub?7:pop?7:6;
   for(let k=0;k<clusters;k++){
    const v=(k+.65)/clusters,origin=branch.getPoint(v),theta=ang+(k%2?1:-1)*(.65+r()*.8),axis=radial(theta,1,shrub?.35+r()*.9:pop?.7+r()*.8:-.35-r()*.8);
    const len=shrub?Math.min(.20,h*.20)*(.72+r()*.4):Math.min(.67,Math.max(.26,h*.046))*(.72+r()*.45);
    addSpray(origin,axis,len,Math.floor(r()*8));
   }
  }
 }
 // Same generated skeleton for every LOD. Geometry only is reduced.
 const b=buf(),fine=buf(),fol=buf();
 function tube(branch){
  const {points,r0,r1,kind}=branch,far=detail==='far',mid=detail==='middle';const isTrunk=kind==='trunk';
  const sides=isTrunk?(far?6:mid?9:14):kind==='limb'?(far?3:mid?4:7):3;
  const stride=isTrunk?1:far?3:mid?2:1,pts=points.filter((_,i)=>i%stride===0||i===points.length-1),out=kind==='twig'?fine:b,base=out.p.length/3;
  for(let i=0;i<pts.length;i++){
   const q=pts[i],axis=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize(),ref=Math.abs(axis.y)>.95?V(1,0,0):V(0,1,0),U=new T.Vector3().crossVectors(axis,ref).normalize(),W=new T.Vector3().crossVectors(axis,U).normalize(),t=i/(pts.length-1),radius=r1+(r0-r1)*Math.pow(1-t,1.15);
   for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2,v=q.clone().addScaledVector(U,radius*Math.cos(a)).addScaledVector(W,radius*Math.sin(a));out.p.push(v.x,v.y,v.z);out.uv.push(j/sides,t*q.y/1.6+t);out.c.push(1,1,1);if(i&&j<sides){const k=base+(i-1)*(sides+1)+j,z=k+sides+1;out.i.push(k,z,k+1,k+1,z,z+1)}}
  }
 }
 woody.forEach((x,i)=>{if(x.kind==='twig'&&detail==='far'&&i%3!==0)return;tube(x)});
 const leafStride=detail==='far'?4:detail==='middle'?2:1;
 if(season!=='winter'||shrub)for(let i=0;i<sprays.length;i+=leafStride){
  const {point,axis,u,len,tile,tone}=sprays[i],l=len*(detail==='far'?1.20:detail==='middle'?1.08:1),half=l*(shrub?.42:.25),k=fol.p.length/3;
  const pts=[point.clone().addScaledVector(u,-half),point.clone().addScaledVector(u,half),point.clone().addScaledVector(axis,l).addScaledVector(u,half),point.clone().addScaledVector(axis,l).addScaledVector(u,-half)];
  for(const q of pts){fol.p.push(q.x,q.y,q.z);fol.c.push(tone,tone,tone)}
  const x=tile%4*.25,y=1-(Math.floor(tile/4)+1)*.5,eps=.004;fol.uv.push(x+eps,y+eps,x+.25-eps,y+eps,x+.25-eps,y+.5-eps,x+eps,y+.5-eps);fol.i.push(k,k+1,k+2,k,k+2,k+3);
 }
 const wood=new T.MeshStandardMaterial({map:barkMap||null,color:spec.bark,roughness:.96,side:T.DoubleSide});
 const twig=new T.MeshStandardMaterial({color:id==='birch'?'#77664f':'#655d45',roughness:.98,side:T.DoubleSide});
 const leaf=new T.MeshStandardMaterial({map:canvas(T,id),color:season==='autumn'?spec.autumn:spec.leaf,vertexColors:true,alphaTest:.40,side:T.DoubleSide,roughness:.93,emissive:season==='autumn'?spec.autumn:spec.leaf,emissiveIntensity:.14});
 const parts=[{geometry:buffer(T,b),material:wood},{geometry:buffer(T,fine),material:twig}];if(fol.i.length)parts.push({geometry:buffer(T,fol),material:leaf});else leaf.dispose();
 return parts;
}
