// Adapted from verified House11 grove; independent Iowa-only local geometry.
export function createIowaEditorialOak(THREE,o,{mobile=false}={}){
 const group=new THREE.Group();group.name='House11-derived editorial oak';
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 let seed=371;for(const ch of String(o.id||''))seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const j=n=>n*(random()*2-1);
 const bp=[],bc=[],bi=[],lp=[],lc=[],li=[];
 const bark=new THREE.Color(),green=new THREE.Color();
 function tube(points,r0,r1,sides=7){
  const curve=new THREE.CatmullRomCurve3(points,false,'centripetal');
  const count=Math.max(3,Math.min(28,Math.ceil(curve.getLength()*3)));
  const frames=curve.computeFrenetFrames(count,false),offset=bp.length/3;
  for(let i=0;i<=count;i++){
   const t=i/count,p=curve.getPointAt(t),r=THREE.MathUtils.lerp(r0,r1,Math.pow(t,.88));
   for(let k=0;k<sides;k++){
    const a=k/sides*Math.PI*2,rr=r*(1+.075*Math.sin(k*3.7+i*.35)+.04*Math.sin(k*6.1-i*.61));
    const q=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr);
    bp.push(q.x,q.y,q.z);bark.set('#554b3e').multiplyScalar(.68+.28*(.5+.5*Math.sin(k*4.1+i*.3))+.18*random());bc.push(bark.r,bark.g,bark.b);
    if(i<count){const m=offset+i*sides+k,n=offset+i*sides+(k+1)%sides;bi.push(m,m+sides,n,n,m+sides,n+sides);}
   }
  }return curve;
 }
 function tuft(p,spread,n,leafScale=1,extra=false){
  // Small leaf silhouettes, not green spheres. Clustered unevenly around twig tips.
  n=Math.max(5,Math.round(n*(mobile?.57:1)));for(let k=0;k<n;k++){
   const a=random()*Math.PI*2,r=Math.sqrt(random()),c=p.clone().add(V(Math.cos(a)*spread*r,j(spread*.28),Math.sin(a)*spread*r));
   const w=(.032+random()*.055)*leafScale,h=(.058+random()*.082)*leafScale,b=random()*Math.PI*2;
   const u=V(Math.cos(b),j(.24),Math.sin(b)).normalize().multiplyScalar(w);
   const v=V(-Math.sin(b)*.55,j(.64)+.28,Math.cos(b)*.55).normalize().multiplyScalar(h);
   const i=lp.length/3;
   const cs=[c.clone().sub(u),c.clone().add(v),c.clone().add(u),c.clone().sub(v),c.clone().add(V(0,.024,0))];
   green.set(['#59613c','#606d41','#4b5832','#71774a','#3e4e32'][Math.floor(random()*5)]).multiplyScalar(.88+random()*.23);
   for(const q of cs){lp.push(q.x,q.y,q.z);lc.push(green.r,green.g,green.b);}
   li.push(i,i+1,i+4,i+1,i+2,i+4,i+2,i+3,i+4,i+3,i,i+4);
  }
  if(!extra&&leafScale>.7){const saved=seed;seed=(seed^0x41c64e6d)>>>0;tuft(p,spread*.94,Math.ceil(n*.4),leafScale,true);seed=saved;}
 }
 function oak(x,z,H,span,lean,hero){
  const o=V(x,0,z),inward=0,D=(a,r,y)=>o.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r));
  const t0=D(inward,0,0),t1=D(inward+.52,lean*.40,H*.18),t2=D(inward-.28,lean*.82,H*.35),t3=D(inward+.12,lean*1.3,H*.60),t4=D(inward+.46,lean*.85,H*.81);
  const reference=/r182/.test(String(o.id));const trunk=reference?.47:hero?.45:.36;
  const trunkCurve=tube([t0,t1,t2,t3,t4],trunk,.09,10);
  for(let i=0;i<5;i++){const a=inward+i*Math.PI*2/5+j(.22);tube([D(a,trunk*1.8,.015),D(a,trunk*.8,.18),D(a,trunk*.24,.66)],.11,.07,6);}
  if(hero){
   // Real attached low sweeping limbs, kept high and to the sides of the camera sightline.
   const sx=-1,sz=-1,base=trunkCurve.getPointAt(reference?.29:.38),mid=D(inward+.12,span*.42,H*(reference?.29:.36)),end=D(inward-.12,span*1.12,H*(reference?.39:.53));
   const arm=tube([base,mid,mid.clone().lerp(end,.58).add(V(0,.12,sz*.22)),end],.18,.027,8);
   for(let k=0;k<7;k++){const start=arm.getPointAt(.25+k*.115),dir=k%2?1:-1,tip=start.clone().add(V(-sx*(.42+random()*.65),.34+random()*.6,dir*(.46+random()*.65)));const twig=tube([start,start.clone().lerp(tip,.5).add(V(0,-.08,0)),tip],.025,.0035,5);for(let n=0;n<4;n++)tuft(twig.getPointAt(.4+n*.19),.20+random()*.18,18,.82);}
  }
  const limbs=hero?7:5;
  for(let k=0;k<limbs;k++){
   const a=inward+k*Math.PI*2/limbs+j(.30),start=trunkCurve.getPointAt(.38+k*.067);
   const extent=span*(k===0?(hero?1.30:1.05):.64+random()*.38);
   const endY=hero&&k<2?Math.max(start.y+.5,H*(.53+random()*.07)):Math.min(H*1.04,Math.max(start.y+1.25,H*(.75+random()*.23)));
   const p1=start.clone().add(V(Math.cos(a)*extent*.24,.28+j(.28),Math.sin(a)*extent*.24));
   const p2=D(a+j(.20),extent*.66,(start.y+endY)*.52+j(.44));
   const p3=D(a+j(.22),extent,endY);
   const main=tube([start,p1,p2,p3],(hero?.245:.17)*(1-k*.045),.025,8);
   for(let m=0;m<5;m++){
    const base=main.getPointAt(.33+m*.15),dir=a+(m%2?-.78:.80)+j(.37),len=span*(.19+random()*.20);
    const bend=base.clone().add(V(Math.cos(dir)*len*.48,.28+j(.25),Math.sin(dir)*len*.48));
    const tip=base.clone().add(V(Math.cos(dir)*len,.48+random()*.80,Math.sin(dir)*len));
    const fork=tube([base,bend,tip],.059*(1-m*.085),.008,6);
    for(let n=0;n<5;n++){
     const at=fork.getPointAt(.38+n*.14),b=dir+(n%2?.83:-.91)+j(.50),l=.35+random()*.7;
     const q=at.clone().add(V(Math.cos(b)*l,.13+random()*.5,Math.sin(b)*l));
     tube([at,at.clone().lerp(q,.5).add(V(j(.09),-.06,j(.09))),q],.014,.0028,5);
     tuft(q,.31+random()*.21,hero?30:25);
    }
    tuft(tip,.55,22);
   }
   tuft(p3,.52,24);
  }
 }
 oak(0,0,Math.max(5,Number(o.height)||10),Math.max(2,(Number(o.diameter)||8)*.52),.72,true);
 function make(name,p,c,idx,mat){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();const m=new THREE.Mesh(geo,mat);m.name=name;m.castShadow=true;m.receiveShadow=true;group.add(m);}
 make('Reference live oak · twisted trunks and limbs',bp,bc,bi,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,side:THREE.DoubleSide,envMapIntensity:.22}));
 make('Reference live oak · airy olive foliage',lp,lc,li,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide,envMapIntensity:.20}));
 return group;
}
