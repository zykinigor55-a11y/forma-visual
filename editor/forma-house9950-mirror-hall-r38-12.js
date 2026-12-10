// R38.8: hallway. Glass cross-section derived from uploaded manufacturer OBJ.
// Reconstructed geometry, not an embedded original OBJ.
const outer=[[30,0],[30,227.76],[29.97,230],[29.7,231],[29,234],[28.11,239],[27.33,243.56],[26.66,248.34],[26.1,253.13],[25.66,257.91],[25.33,262.69],[25.1,267.47],[24.99,272.25],[24.99,277.04],[25.1,281.82],[25.33,286.60],[25.66,291.38],[26.1,296.16],[26.66,300.95],[27.33,305.73],[28.11,310.51],[29,315.29],[29.7,318.65],[30,321.53],[30,368.11]];
export function buildMirrorHall(T,parent,{Reflector,RoundedBoxGeometry,mobile=false}){
 const g=new T.Group();g.name='Холл · зеркало, пуф и Eurosvet Swan';parent.add(g);g.position.set(5.962,0,5.625);g.rotation.y=Math.PI;
 const brass=new T.MeshStandardMaterial({color:0xb38a5e,metalness:.93,roughness:.34});
 const fabric=new T.MeshPhysicalMaterial({color:0x777e61,roughness:.93,sheen:.65,sheenRoughness:.88});
 const dark=new T.MeshStandardMaterial({color:0x34362f,roughness:.85});
 const glass=mobile?new T.MeshStandardMaterial({color:0xd9e6e8,transparent:true,opacity:.18,roughness:.12,metalness:.12,depthWrite:false,side:T.DoubleSide}):new T.MeshPhysicalMaterial({color:0xffffff,roughness:.05,transmission:1,ior:1.5,thickness:.002,depthWrite:false,side:T.DoubleSide});
 const n=mobile?32:48;function mesh(parent,name,geo,mat,x,y,z){const o=new T.Mesh(geo,mat);o.name=name;o.position.set(x,y,z);parent.add(o);o.castShadow=mat!==glass;o.receiveShadow=true;return o}
 function rounded(parent,name,w,h,d,r,mat,x,y,z){return mesh(parent,name,new RoundedBoxGeometry(w,h,d,4,r),mat,x,y,z)}
 rounded(g,'Зеркало · рама бронза 800 × 1900',.024,1.90,.80,.012,brass,.012,1.49,0);
 const mirror=new Reflector(new T.PlaneGeometry(.784,1.884),{color:0xdfe4e5,textureWidth:mobile?256:512,textureHeight:mobile?512:1024,clipBias:.003});mirror.name='Зеркало · реальное отражение';mirror.position.set(.026,1.49,0);mirror.rotation.y=Math.PI/2;g.add(mirror);
 // Square independent pouf; never crop or stretch a sofa mesh with a backrest.
 const bench=new T.Group();bench.name='Пуф Leman K9 · 440 × 440 × 440';bench.position.set(.248,0,0);g.add(bench);
 fabric.color.set(0x5b6042);
 const foot=rounded(bench,'Утопленное основание',.382,.026,.382,.012,dark,0,.013,0);
 const body=rounded(bench,'Мягкий квадратный корпус',.440,.330,.440,.044,fabric,0,.188,0);
 const seat=rounded(bench,'Мягкое квадратное сиденье',.440,.112,.440,.048,fabric,0,.384,0);
 // Metric UVs match the sofa's shared loop-fabric repeat (one UV unit = 1.25/22 m).
 for(const m of [body,seat]){const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,u=m.geometry.attributes.uv;for(let i=0;i<u.count;i++){const x=p.getX(i),y=p.getY(i)+m.position.y,z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i)),f=22/1.25;u.setXY(i,(nx>ny&&nx>nz?z:x)*f,(ny>=nx&&ny>=nz?z:y)*f);}u.needsUpdate=true;}
 bench.userData={source:'Independent square geometry / original Leman boucle material',dimensionsMm:[440,440,440]};
 function adoptSofa(sofa){
  let cloth=null;sofa.traverse(o=>{if(cloth||!o.isMesh)return;for(const m of [].concat(o.material||[]))if(m?.userData?.formaColor==='#5B6042'||m?.name?.includes('Leman Soft Olive')){cloth=m;break;}});
  if(!cloth)return false;body.material=seat.material=cloth;return true;
 }
 const pendants=[];
 for(const side of [-1,1]){
 const p=new T.Group();p.name='Eurosvet Swan · 50254/1 LED латунь · a063278';p.position.set(.28,2.965,side*.465);g.add(p);
 const cyl=(name,r,h,y,mat,owner=p)=>mesh(owner,name,new T.CylinderGeometry(r,r,h,n),mat,0,y,0);
 cyl('Чашка Ø60 × 150',.03,.15,-.075,brass);
 const body=new T.Group();p.add(body);body.name='Плафон 360 мм · профиль из заводского OBJ';
 const profile=[...outer,...outer.slice().reverse().map(([r,y])=>[r-2,y]),outer[0]].map(([r,y])=>new T.Vector2(r/1000,(y-368.11)*.36/368.11));
 const shade=mesh(body,'Стекло с оригинальным сужением, открытый низ',new T.LatheGeometry(profile,n),glass,0,0,0);shade.renderOrder=3;
 cyl('Латунная оптическая трубка',.016,.25,-.133,brass,body);cyl('Кабельный ввод',.006,.013,.003,brass,body);
 for(let i=0;i<3;i++){const tab=rounded(body,'Латунный держатель стекла',.040,.003,.003,.001,brass,0,-.026,0);const a=i*Math.PI*2/3;tab.rotation.y=a;tab.position.x=.022*Math.cos(a);tab.position.z=-.022*Math.sin(a)}
 const emit=new T.MeshStandardMaterial({color:0xfff9f0,emissive:0xfff2df,emissiveIntensity:0,roughness:.25});cyl('COB LED · 4000 K',.0117,.001,-.258,emit,body);
 const cable=cyl('Кабель чёрный',.00175,1,-.4,dark);
 const light=new T.SpotLight(0xffe6cb,0,4,.40,.45,2),target=new T.Object3D();light.position.y=-.259;target.position.y=-2;body.add(light,target);light.target=target;
 const setHeight=y=>{p.position.y=y;const top=-1.2+.36;body.position.y=top;const len=-.15-top;cable.scale.y=len;cable.position.y=(-.15+top)/2};
 const setPower=on=>{emit.emissiveIntensity=on?2:0;light.intensity=on?42:0;light.visible=!!on};
 setHeight(2.965);setPower(false);pendants.push({setHeight,setPower});
 }
 // Original art remains above the original console on the opposite wall.
 return {group:g,adoptSofa,setHeight:y=>pendants.forEach(p=>p.setHeight(y)),setPower:on=>pendants.forEach(p=>p.setPower(on)),dispose:()=>mirror.getRenderTarget().dispose()};
}
