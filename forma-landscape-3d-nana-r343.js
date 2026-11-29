// FORMA R343 — clipped Salix purpurea Nana, metric 3D botanical geometry.
export function createNanaR343(T,o,{season='summer',mobile=false}={}){
 const group=new T.Group();group.userData.nativeNanaR343=true;
 const H=Math.max(.3,Number(o.height)||1),D=Math.max(.4,Number(o.diameter)||1.4),R=D*.5;
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 let seed=13692+Math.round(H*1000)+Math.round(Number(o.variant)||1)*19;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const range=(a,b)=>a+(b-a)*rand(),up=V(0,1,0),center=V(0,H*.505,0);
 const branches=[],leaves=[],snow=[],catkins=[];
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
   for(let k=0;k<count;k++){
     const t=(k+range(.1,.8))/count,p=curve(a,b,c,t);
     if(season==='winter'){
       if(k%5===0&&p.y>H*.60&&rand()<.30)snow.push([p,range(.018,.035)]);
       continue;
     }
     if(season==='autumn'&&rand()<.23)continue;
     const tangent=curve(a,b,c,Math.min(1,t+.025)).sub(curve(a,b,c,Math.max(0,t-.025))).normalize();
     const normal=p.clone().sub(center).normalize();
     const dir=randomDir().addScaledVector(tangent,range(.1,.65)).normalize();
     // Keep leaf tips within the trimmed envelope. No whips protrude above the ball.
     const len=range(.028,.047)*(season==='spring'?.82:1);
     let end=p.clone().addScaledVector(dir,len);
     if(norm(end)>1){dir.copy(end.lerp(center,.12).sub(p).normalize());}
     const scale=len/.04;
     leaves.push([p,dir,scale,range(0,Math.PI*2),Math.min(1,norm(p)),rand()]);
     if(season==='spring'&&k%8===0&&rand()<.23)catkins.push([p,tangent]);
   }
 }
 // Fibonacci sampling covers the entire ellipsoid, including its lower skirt.
 // Flexible forked stems converge at the base, with very short clipped shoots.
 const count=Math.round((H<.75?130:H>1.25?245:190)*(mobile?.72:1));
 for(let i=0;i<count;i++){
   const y=-.98+1.98*(i+.5)/count,az=i*2.399963+range(-.09,.09),r=Math.sqrt(Math.max(0,1-y*y));
   const surface=V(Math.cos(az)*r*rx,center.y+y*ry,Math.sin(az)*r*rz);
   const edge=surface.clone().sub(center).multiplyScalar(range(.78,.90)).add(center);
   const base=V(range(-.095,.095)*R,range(.008,.035)*H,range(-.095,.095)*R);
   const bend=base.clone().lerp(edge,.53).add(V(range(-.10,.10)*R,range(-.06,.06)*H,range(-.10,.10)*R));
   twig(base,bend,edge,range(.0018,.0032)*Math.sqrt(H),.00042,6);
   for(let j=0;j<7;j++){
     const t=.28+j*.105,origin=curve(base,bend,edge,t);
     const radial=edge.clone().sub(center).normalize(),side=randomDir();
     const end=clip(origin.clone().addScaledVector(radial,range(.10,.24)*R).addScaledVector(side,range(.12,.26)*R),range(.87,.97));
     const mid=origin.clone().lerp(end,.5).addScaledVector(randomDir(),R*.025);
     twig(origin,mid,end,.00115,.00036,3);
     foliage(origin,mid,end,5);
     for(let k=0;k<2;k++){
       const start=curve(origin,mid,end,.48+k*.30);
       const tip=clip(start.clone().addScaledVector(randomDir(),range(.075,.15)*R).addScaledVector(radial,R*.11),range(.91,.985));
       const control=start.clone().lerp(tip,.5);
       twig(start,control,tip,.0006,.00022,2);
       foliage(start,control,tip,5);
     }
   }
 }
 // A second, explicitly distributed outer layer closes the canopy without a solid sphere.
 // Small coherent sprays: foliage follows short lateral twigs, with overlapping lanceolate leaves.
 const sprayCount=Math.round((H<.75?850:H>1.25?2350:1550)*(mobile?.82:1));
 const cap=Math.round(sprayCount*1.1);
 for(let i=0;i<cap;i++){
   const u=-.985+1.985*(i+.5)/cap,az=i*2.399963+range(-.045,.045),r=Math.sqrt(Math.max(0,1-u*u));
   const n=V(r*Math.cos(az),u,r*Math.sin(az));
   const modulation=.985+.013*Math.sin(az*9+u*14)+.010*Math.sin(az*17-u*11);
   const p=V(rx*n.x,center.y+ry*n.y,rz*n.z);
   p.sub(center).multiplyScalar(modulation).add(center);
   const normal=V(n.x/rx,n.y/ry,n.z/rz).normalize();
   const axis=randomDir();axis.addScaledVector(normal,-axis.dot(normal)).normalize();
   if(axis.lengthSq()<.1)axis.set(1,0,0);
   const side=normal.clone().cross(axis).normalize();
   const span=range(.034,.057),depth=range(.018,.048);
   const a=p.clone().addScaledVector(axis,-span*.5).addScaledVector(normal,-depth);
   const b=p.clone().addScaledVector(normal,-depth*.45);
   const end=clip(p.clone().addScaledVector(axis,span*.5).addScaledVector(normal,-.005),.991);
   twig(a,b,end,.00047,.00019,2);
   if(season==='winter'){
     if(n.y>.12&&rand()<.72)snow.push([b,range(.032,.052)]);
     continue;
   }
   const count=mobile?20:24;
   const patch=rand(),colorTone=.22+.58*patch;
   for(let j=0;j<count;j++){
     if(season==='autumn'&&rand()<.27)continue;
     const f=(j+.5)/count,sign=j%2===0?1:-1;
     const pt=curve(a,b,end,f).addScaledVector(side,range(.001,.020)*sign).addScaledVector(normal,range(-.017,.003));
     clip(pt,.985);
     const dir=axis.clone().multiplyScalar(range(.25,.75)).addScaledVector(side,sign*range(.48,.95)).addScaledVector(normal,range(-.20,.23)).normalize();
     const len=range(.034,.052)*(season==='spring'?.79:1);
     if(norm(pt.clone().addScaledVector(dir,len))>1.012)dir.addScaledVector(normal,-.35).normalize();
     leaves.push([pt,dir,len/.04,range(-.85,.85)+Math.PI*.5,Math.min(1,norm(pt)),Math.min(.999,Math.max(0,colorTone+range(-.16,.16)))]);
   }
 }
 // Curved lanceolate leaves, economical three-section mesh.
 function leafGeo(){
   const p=[],ix=[];const widths=[0,.0034,.0038,0];
   for(let i=0;i<4;i++){let t=i/3;for(let j=-1;j<=1;j++)p.push(j*widths[i],t*.04,Math.sin(t*Math.PI)*.0035+Math.abs(j)*.00065);}
   for(let i=0;i<3;i++)for(let j=0;j<2;j++){let a=i*3+j;ix.push(a,a+1,a+3,a+1,a+4,a+3);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 const dummy=new T.Object3D(),c=new T.Color();
 const wood=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),branches.length);
 branches.forEach(([a,b,r],i)=>{const d=b.clone().sub(a);dummy.position.copy(a).lerp(b,.5);dummy.quaternion.setFromUnitVectors(up,d.clone().normalize());dummy.scale.set(r,d.length(),r);dummy.updateMatrix();wood.setMatrixAt(i,dummy.matrix);wood.setColorAt(i,c.setHex([0x4a4538,0x605343,0x615847,0x494437][i%4]));});
 wood.name='Nana reddish woody twigs';wood.castShadow=true;wood.receiveShadow=true;group.add(wood);
 if(leaves.length){
   // Hex values are sRGB, converted by Three.js into linear working space.
   // R341 used high linear HSL lightness and an emissive tint, causing whitening.
   const palettes={summer:[0x526b4e,0x597153,0x61785a,0x4e654a,0x637b61,0x566f53],spring:[0x537143,0x648249,0x708d55,0x48643c],autumn:[0x727747,0x88834a,0x9a914b,0x5b6b43,0x9b854f]};
   const palette=palettes[season]||palettes.summer;
   const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.91,metalness:0,side:T.DoubleSide,emissive:0x000000,envMapIntensity:.20});
   const mesh=new T.InstancedMesh(leafGeo(),mat,leaves.length);
   leaves.forEach(([p,d,s,a,depth,h],i)=>{
     dummy.position.copy(p);dummy.quaternion.setFromUnitVectors(up,d);dummy.quaternion.multiply(new T.Quaternion().setFromAxisAngle(up,a));dummy.scale.setScalar(s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
     c.setHex(palette[Math.min(palette.length-1,Math.floor(h*palette.length))]);c.multiplyScalar(.72+.28*Math.min(1,depth));mesh.setColorAt(i,c);
   });
   mesh.name='Nana clipped lanceolate leaves';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
 if(snow.length){const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xe9eef0,roughness:.98}),snow.length);snow.forEach(([p,r],i)=>{dummy.position.copy(p);dummy.position.y+=r*.25;dummy.rotation.set(0,range(0,6.28),0);dummy.scale.set(r*1.8,r*.42,r);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.name='Nana winter snow';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}
 if(catkins.length){const mesh=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xaaa58a,roughness:.95}),catkins.length);catkins.forEach(([p,d],i)=>{dummy.position.copy(p);dummy.quaternion.setFromUnitVectors(up,d);dummy.scale.set(.0025,.009,.0025);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});group.add(mesh);}
 return group;
}
