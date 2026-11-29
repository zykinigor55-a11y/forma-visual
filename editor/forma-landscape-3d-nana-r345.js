// FORMA R345 — clipped Salix purpurea Nana, metric 3D botanical geometry.
export function createNanaR345(T,o,{season='summer',mobile=false}={}){
 const group=new T.Group();group.userData.nativeNanaR345=true;
 const H=Math.max(.3,Number(o.height)||1),D=Math.max(.4,Number(o.diameter)||1.4),R=D*.5;
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 let seed=13692+Math.round(H*1000)+Math.round(Number(o.variant)||1)*19;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const range=(a,b)=>a+(b-a)*rand(),up=V(0,1,0),center=V(0,H*.50,0);
 const branches=[],leaves=[],snow=[],catkins=[];
 const young=H<.75,old=H>1.25;
 const rx=R*.97,ry=H*.475,rz=R*.97;
 const norm=p=>Math.sqrt((p.x/rx)**2+((p.y-center.y)/ry)**2+(p.z/rz)**2);
 function clip(p,limit=.97){
   const n=norm(p);if(n>limit)p.sub(center).multiplyScalar(limit/n).add(center);return p;
 }
 function curve(a,b,c,t){return a.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(c,t*t);}
 function twig(a,b,c,thick,thin,n){
   let last=a;for(let j=1;j<=n;j++){const t=j/n,p=curve(a,b,c,t);branches.push([last,p,thick+(thin-thick)*t]);last=p;}
 }
 function randomDir(){const y=range(-1,1),a=range(0,Math.PI*2),r=Math.sqrt(1-y*y);return V(r*Math.cos(a),y,r*Math.sin(a));}
 function foliage(a,b,c,count){
   const upper=Math.max(0,(c.y/H-.48)/.52);count=Math.round(count*(young?1.12:old?1.20:1.12)*(1+(old?.28:.22)*upper));
   for(let k=0;k<count;k++){
     const t=(k+range(.1,.8))/count,p=curve(a,b,c,t);
     if(season==='winter'){
       if(k%4===0&&p.y>H*.49&&rand()<.36)snow.push([p,range(.022,.039)]);
       continue;
     }
     if(season==='autumn'&&rand()<.23)continue;
     const tangent=curve(a,b,c,Math.min(1,t+.025)).sub(curve(a,b,c,Math.max(0,t-.025))).normalize();
     const normal=p.clone().sub(center).normalize();
     const lateral=randomDir();lateral.addScaledVector(tangent,-lateral.dot(tangent)).normalize();
     const dir=tangent.clone().multiplyScalar(range(.32,.73)).addScaledVector(lateral,range(.55,.93)).addScaledVector(normal,range(-.08,.20)).normalize();
     // Keep leaf tips within the trimmed envelope. No whips protrude above the ball.
     const len=(young?range(.019,.030):range(.029,.046))*(season==='spring'?.82:1);
     let end=p.clone().addScaledVector(dir,len);
     if(norm(end)>1){dir.copy(end.lerp(center,.12).sub(p).normalize());}
     const scale=len/.04;
     leaves.push([p,dir,scale,range(-1.15,1.15)+Math.PI*.5,Math.min(1,norm(p)),rand()]);
     if(season==='spring'&&k%8===0&&rand()<.23)catkins.push([p,tangent]);
   }
 }
 // Fibonacci sampling covers the entire ellipsoid, including its lower skirt.
 // Flexible forked stems converge at the base, with very short clipped shoots.
 const count=Math.round((young?190:old?330:245)*(mobile?.72:1));
 for(let i=0;i<count;i++){
   const y=-.94+1.94*(i+.5)/count,az=i*2.399963+range(-.09,.09),r=Math.sqrt(Math.max(0,1-y*y));
   const surface=V(Math.cos(az)*r*rx,center.y+y*ry,Math.sin(az)*r*rz);
   const variation=.014*Math.sin(az*7+y*11)+.009*Math.cos(az*13-y*7);
   const edge=surface.clone().sub(center).multiplyScalar(range(young?.88:.89,.98)+variation).add(center);
   const base=V(range(-.095,.095)*R,range(.008,.035)*H,range(-.095,.095)*R);
   const bend=base.clone().lerp(edge,.53).add(V(range(-.10,.10)*R,range(-.06,.06)*H,range(-.10,.10)*R));
   twig(base,bend,edge,range(.0018,.0035)*Math.sqrt(H),.00043,6);
   const forks=old?10:young?9:9;
   for(let j=0;j<forks;j++){
     const t=.23+j*.72/(forks-1),origin=curve(base,bend,edge,t);
     const radial=edge.clone().sub(center).normalize(),side=randomDir();side.addScaledVector(radial,-side.dot(radial)).normalize();
     const end=clip(origin.clone().addScaledVector(radial,range(.15,.26)*R).addScaledVector(side,range(.10,.22)*R),range(.90,.985));
     const mid=origin.clone().lerp(end,.5).addScaledVector(randomDir(),R*.025);
     twig(origin,mid,end,.0009,.00028,3);
     foliage(origin,mid,end,10);
     for(let k=0;k<2;k++){
       const start=curve(origin,mid,end,.48+k*.30);
       const tip=clip(start.clone().addScaledVector(randomDir(),range(.075,.15)*R).addScaledVector(radial,R*.11),range(.91,.985));
       const control=start.clone().lerp(tip,.5);
       twig(start,control,tip,.00046,.00018,2);
       foliage(start,control,tip,9);
     }
   }
 }
 // Each lanceolate leaf is curved in 3D; only 12 triangles to retain mobile FPS.
 function leafGeo(){
   const p=[],ix=[];const widths=[0,.0027,.0034,.0026,0];
   for(let i=0;i<5;i++){let t=i/4;for(let j=-1;j<=1;j++)p.push(j*widths[i],t*.04,Math.sin(t*Math.PI)*.0035+Math.abs(j)*.00065);}
   for(let i=0;i<4;i++)for(let j=0;j<2;j++){let a=i*3+j;ix.push(a,a+1,a+3,a+1,a+4,a+3);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 const dummy=new T.Object3D(),c=new T.Color();
 const wood=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),branches.length);
 branches.forEach(([a,b,r],i)=>{const d=b.clone().sub(a);dummy.position.copy(a).lerp(b,.5);dummy.quaternion.setFromUnitVectors(up,d.clone().normalize());dummy.scale.set(r,d.length(),r);dummy.updateMatrix();wood.setMatrixAt(i,dummy.matrix);wood.setColorAt(i,c.setHex([0x4d4036,0x5f5040,0x6a5949,0x494337][i%4]));});
 wood.name='Nana slender branching twigs R345';wood.castShadow=true;wood.receiveShadow=true;group.add(wood);
 if(leaves.length){
   // Hex values are sRGB, converted by Three.js into linear working space.
   // R341 used high linear HSL lightness and an emissive tint, causing whitening.
   const palettes={summer:[0x4b6547,0x556e50,0x607759,0x485e44,0x647b60,0x536a4e],spring:[0x537143,0x648249,0x708d55,0x48643c],autumn:[0x727747,0x88834a,0x9a914b,0x5b6b43,0x9b854f]};
   const palette=palettes[season]||palettes.summer;
   const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.91,metalness:0,side:T.DoubleSide,emissive:0x000000,envMapIntensity:.20});
   const mesh=new T.InstancedMesh(leafGeo(),mat,leaves.length);
   leaves.forEach(([p,d,s,a,depth,h],i)=>{
     dummy.position.copy(p);dummy.quaternion.setFromUnitVectors(up,d);dummy.quaternion.multiply(new T.Quaternion().setFromAxisAngle(up,a));dummy.scale.setScalar(s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
     c.setHex(palette[Math.min(palette.length-1,Math.floor(h*palette.length))]);c.multiplyScalar(.66+.34*Math.min(1,depth));mesh.setColorAt(i,c);
   });
   mesh.name='Nana age-adjusted lanceolate leaves R345';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
 if(snow.length){const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xe9eef0,roughness:.98}),snow.length);snow.forEach(([p,r],i)=>{dummy.position.copy(p);dummy.position.y+=r*.25;dummy.rotation.set(0,range(0,6.28),0);dummy.scale.set(r*1.8,r*.42,r);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.name='Nana winter snow';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}
 if(catkins.length){const mesh=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xaaa58a,roughness:.95}),catkins.length);catkins.forEach(([p,d],i)=>{dummy.position.copy(p);dummy.quaternion.setFromUnitVectors(up,d);dummy.scale.set(.0025,.009,.0025);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});group.add(mesh);}
 return group;
}
