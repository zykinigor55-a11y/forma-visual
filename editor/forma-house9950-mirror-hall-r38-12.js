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
 const bench=new T.Group();bench.name='Пуф Leman K9 · 800 × 420 × 440';bench.position.set(.226,0,0);g.add(bench);
 // The original GLB contains the upholstered seat and its matching dark base as separate named meshes.
 // No unrelated cushions, backrest, labels, or generated box geometry.
 bench.userData.source='Leman_K9_002 + Leman_K9_010';
 function adoptSofa(sofa){
  sofa.updateWorldMatrix(true,true);
  const a=sofa.getObjectByName('Leman_K9_002'),b=sofa.getObjectByName('Leman_K9_010');
  if(!a?.isMesh||!b?.isMesh){bench.userData.loadError='Original seat/base nodes not found';return false;}
  const source=new T.Group();
  for(const [obj,label] of [[a,'Оригинальное сиденье Leman K9'],[b,'Оригинальное основание Leman K9']]){
   const geo=obj.geometry.clone();geo.applyMatrix4(obj.matrixWorld);geo.computeBoundingBox();
   const copy=new T.Mesh(geo,obj.material);copy.name=label;copy.castShadow=copy.receiveShadow=true;source.add(copy);
  }
  source.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(source),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  if(!Number.isFinite(size.x)||Math.min(size.x,size.y,size.z)<.001){bench.userData.loadError='Invalid original seat bounds';return false;}
  // Keep the relative position of the original upholstered piece and its base.
  for(const o of source.children){o.geometry.translate(-center.x,-bounds.min.y,-center.z);o.geometry.scale(.8/size.x,.44/size.y,.42/size.z);o.geometry.rotateY(Math.PI/2);o.geometry.computeBoundingBox();}
  for(const o of [...bench.children]){o.traverse(n=>{if(n.isMesh)n.geometry.dispose()});o.removeFromParent();}
  bench.add(source);delete bench.userData.loadError;return true;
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
