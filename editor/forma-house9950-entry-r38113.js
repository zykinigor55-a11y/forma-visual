// R38.113 · entry furniture in the existing 2220 x 1800 mm vestibule.
// Reuse the actual hall mirror and independent Leman K9 pouf geometry.
import {buildMirrorHall} from './forma-house9950-mirror-hall-r38-12.js?v=3837';
import {makeBathOak,bathOakUV} from './forma-house9950-bath-oak-r38104.js?v=38104';
import {createBotanical} from './forma-botanical-models-v4.js?v=4';
import {painting as hallPainting} from './forma-house-styling-house9950-r38-23.js?v=3836-material-name';
export function buildEntry9950(T,parent,{Reflector,RoundedBoxGeometry,portable=false,changed=()=>{}}){
 const root=new T.Group();root.name='Прихожая · ENT-01';parent.add(root);
 const W=.88,D=.55,H=2.84,board=.018,front=5.405,back=5.955,z0=7.725,z1=z0+W,zc=(z0+z1)/2; // room-facing wall x=5.970, not 6.090
 const lacquer=new T.MeshStandardMaterial({color:0xc2b7a8,roughness:.76});
 const carcass=new T.MeshStandardMaterial({color:0xb6aea0,roughness:.82});
 const oak=makeBathOak(T,portable),bronze=new T.MeshStandardMaterial({color:0x87705b,metalness:.85,roughness:.4});
 const led=new T.MeshStandardMaterial({color:0xffe6bf,emissive:0xffd5a1,emissiveIntensity:0,roughness:.7});
 const shadow=new T.MeshStandardMaterial({color:0x554b40,roughness:.96});
 const cabinet=new T.Group();cabinet.name='ENT-01 · шкаф и обувная ниша';root.add(cabinet);
 function box(p,n,x,y,z,w,h,d,m,r=0){const geo=r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d);const o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.castShadow=m!==led;o.receiveShadow=true;p.add(o);if(m===oak)bathOakUV(o);return o;}
 // Cabinet is aligned along world Z, not X. Explicit grain axes on every shoe-niche component.
 function entryWoodUV(o,axis){const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,u=o.geometry.attributes.uv;
 for(let i=0;i<p.count;i++){const x=p.getX(i)+o.position.x,y=p.getY(i)+o.position.y,z=p.getZ(i)+o.position.z;const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));const f=nx>=ny&&nx>=nz?'x':ny>=nz?'y':'z';
 // Longitudinal edge banding: same veneer and scale as the broad face, never compressed.
 let a,b;if(axis==='z'){a=f==='y'?x:f==='x'?y:x;b=f==='z'?y:z;}else{a=f==='x'?z:x;b=f==='y'?z:y;}
 u.setXY(i,a/.30,b/2.40);
 }u.needsUpdate=true;o.userData.veneerGrain=axis;}
 const mid=(front+back)/2;
 entryWoodUV(box(cabinet,'Цоколь утопленный · табачный дуб',mid+.025,.04,zc,D-.05,.08,W-.02,oak),'z');
 for(const z of [z0+board/2,z1-board/2])box(cabinet,'Боковина шкафа',mid,H/2,z,D,H,board,lacquer);
 box(cabinet,'Задняя стенка',back-.006,H/2,zc,.012,H-.04,W-2*board,carcass);
 entryWoodUV(box(cabinet,'Дно шкафа',mid,.089,zc,D-.012,board,W-2*board,oak),'z');
 entryWoodUV(box(cabinet,'Обувная ниша · задник',back-.018,.205,zc,.018,.216,W-2*board,oak),'y');
 for(const z of [z0+board+.009,z1-board-.009])entryWoodUV(box(cabinet,'Обувная ниша · дубовой откос',mid,.205,z,D-.025,.216,.018,oak),'y');
 entryWoodUV(box(cabinet,'Обувная ниша · верхняя полка',mid,.325,zc,D-.018,.025,W-2*board,oak),'z');
 entryWoodUV(box(cabinet,'Ниша · дубовая видимая кромка',front-.001,.325,zc,.024,.026,W-.040,oak),'z');
 box(cabinet,'Обувная ниша · скрытый LED',front+.07,.310,zc,.009,.003,W-.10,led);
 const shoeLight=new T.PointLight(0xffdfb5,0,.8,2);shoeLight.position.set(front+.10,.275,zc);cabinet.add(shoeLight);
 // Full-depth clothes compartment, upper shelf and two removable bottom shelves.
 for(const y of [.48,.67,2.18,H-.009])box(cabinet,'Внутренняя полка',mid,y,zc,D-.04,board,W-2*board,carcass);
 const rail=new T.Mesh(new T.CylinderGeometry(.013,.013,W-.075,32),bronze);rail.name='Штанга для одежды';rail.rotation.x=Math.PI/2;rail.position.set(mid,1.98,zc);cabinet.add(rail);
 for(const z of [z0+.045,z1-.045])box(cabinet,'Держатель штанги',mid,1.98,z,.045,.045,.018,bronze,.003);
 const doors=[],doorFaces=[],doorStates=[],doorLo=.344,doorHi=H-.003,doorW=(W-.006)/2;
 for(const sign of [-1,1]){
  const pivot=new T.Group();pivot.name=sign<0?'Фасад левый · push-to-open':'Фасад правый · push-to-open';pivot.position.set(front+.009,doorLo,sign<0?z0+.0015:z1-.0015);cabinet.add(pivot);doors.push(pivot);
  const face=box(pivot,'Матовый фасад greige · нажмите для открытия',-.009,(doorHi-doorLo)/2,sign<0?doorW/2:-doorW/2,.020,doorHi-doorLo,doorW,lacquer,.0015);
  face.userData.entryDoorIndex=doors.length-1;doorFaces.push(face);doorStates.push({state:'closed',motion:null,sign});
  // Concealed push latch at the free edge, schematic 35 mm release travel.
  box(cabinet,'Толкатель Push-to-open · условная модель',front+.026,1.10,sign<0?z0+doorW-.025:z1-doorW+.025,.040,.016,.018,bronze,.002);
  for(const yy of [.13,1.08,doorHi-doorLo-.13])box(pivot,'Скрытая мебельная петля',.012,yy,sign<0?.024:-.024,.018,.044,.035,bronze,.002);
 }
 // Full-depth ceiling infill, not a floating front strip. Real ceiling range 2.865–2.965.
 const top=new T.Group();top.name='Верхняя подрезка под потолок · полный объём';cabinet.add(top);
 const filler=box(top,'Добор шкафа до потолка',mid,H+.015,zc,D,.030,W,lacquer);
 // Connected open oak dressing niche from wardrobe to exterior wall.
 const n0=z1+.004,n1=9.455,nw=n1-n0,nc=(n0+n1)/2,nFront=5.68,nBack=5.955;
 const dressing=new T.Group();dressing.name='ENT-01 · открытая дубовая ниша, зеркало и пуф';root.add(dressing);
 box(dressing,'Задник ниши · табачный дуб',nBack-.009,1.405,nc,.018,2.81,nw,oak);
 box(dressing,'Правая боковина ниши · дуб', (nFront+nBack)/2,H/2,n1-.009,nBack-nFront,H,.018,oak);
 box(dressing,'Общая левая боковина ниши · дуб',(nFront+nBack)/2,H/2,n0+.009,nBack-nFront,H,.018,oak);
 // Thin vertical relief on the visible outer edge; not behind reflective glass.
 for(const z of [n0+.021,n1-.021])box(dressing,'Дубовый вертикальный профиль',nFront-.007,1.405,z,.014,2.81,.012,oak,.001);
 box(dressing,'Антресоль над зеркалом · корпус',(nFront+nBack)/2,2.58,nc,nBack-nFront,.52,nw-.036,carcass);
 box(dressing,'Антресоль · матовый фасад',nFront-.01,2.58,nc,.02,.516,nw-.040,lacquer,.0015);
 const nicheTop=box(top,'Добор антресоли до потолка',(nFront+nBack)/2,H+.015,nc,nBack-nFront,.030,nw,lacquer);
 root.userData.setHeight=y=>{const gap=Math.max(.001,y-H-.002);for(const m of [filler,nicheTop]){m.position.y=H+gap/2;m.scale.y=gap/.030;}root.userData.spec&&(root.userData.spec.ceilingMm=Math.round(y*1000));};
 root.userData.setHeight(2.965);
 // Reuse actual hall mirror and original pouf, but move both in FRONT of the partition.
 const hall=buildMirrorHall(T,dressing,{Reflector,RoundedBoxGeometry,mobile:portable});
 hall.group.name='Прихожая · оригинальное зеркало и пуф Leman K9 из холла';
 hall.group.position.set(5.916,0,nc);hall.group.rotation.y=Math.PI;
 const originalPendants=hall.group.children.filter(o=>o.name.startsWith('Eurosvet Swan'));const entryPendant=originalPendants.shift();for(const o of originalPendants){o.removeFromParent();o.traverse(m=>{if(m.isMesh)m.geometry.dispose();});}
 for(const o of hall.group.children)if(o.name.startsWith('Зеркало'))o.position.y=1.30;
 const bench=hall.group.getObjectByName('Пуф Leman K9 · 440 × 440 × 440');
 if(bench)bench.position.x=.315;
 // Separate perimeter emitters sit behind the original frame; no solid luminous plate in front of glass.
 for(const z of [nc-.405,nc+.405])box(dressing,'Зеркало · боковая LED',5.923,1.30,z,.006,1.90,.006,led);
 for(const y of [.345,2.255])box(dressing,'Зеркало · горизонтальная LED',5.923,y,nc,.006,.006,.81,led);
 box(dressing,'Ниша · верхний скрытый LED',nFront+.045,2.312,nc,.008,.003,nw-.060,led);
 const mirrorLight=new T.PointLight(0xffdfba,0,1.4,2);mirrorLight.position.set(5.77,2.17,nc);dressing.add(mirrorLight);
 // ENT-02 · single 16 mm routed lacquered MDF panel with wall-gap backlight.
 let disposed=false;
 const artZone=new T.Group();artZone.name='ENT-02 · панно, ящик, искусство и свет';root.add(artZone);
 const ax=4.13,wallZ=7.675,panelZ=wallZ+.040,panelW=.46,panelBottom=.47,panelTop=2.76,panelH=panelTop-panelBottom,panelGap=.020,panelThickness=.016,panelBack=wallZ+panelGap,panelFace=panelBack+panelThickness;
 const haloMat=new T.MeshStandardMaterial({color:0xffe6c6,emissive:0xffc98d,emissiveIntensity:0,roughness:.65});
 // Hidden load-bearing spacer positions are schematic; anchor drawer independently to wall.
 const cash=new T.MeshStandardMaterial({color:0xb9ad9e,roughness:.89});
 const greige=new T.MeshStandardMaterial({color:0xd2c7b8,roughness:.91});
 const cy=(panelTop+panelBottom)/2;
 for(const x of [ax-.12,ax+.12])for(const y of [cy-.82,cy+.82])box(artZone,'Скрытая дистанционная опора 20 мм',x,y,wallZ+panelGap/2,.045,.080,panelGap,shadow,.001);
 // One watertight 16 mm MDF part: machined front, full thickness edge and closed rear.
 // The back is 20 mm from the wall; all groove troughs remain 13 mm thick.
 function contour(w,h,r,N=12){const pts=[];r=Math.min(r,w/2-.0001,h/2-.0001);for(let c=0;c<4;c++){const t=c*Math.PI/2,cx=(c===0||c===3?1:-1)*(w/2-r),yy=(c<2?1:-1)*(h/2-r);for(let j=0;j<=N;j++){const a=t+j*Math.PI/(2*N);pts.push([cx+r*Math.cos(a),yy+r*Math.sin(a)]);}}return pts;}
 const ww=panelW,hh=panelH,rr=.085,levels=[[0,panelThickness]];
 for(let k=0;k<8;k++){const t=.011+k*.018;levels.push([t-.002,panelThickness],[t-.0014,panelThickness-.0015],[t-.0006,panelThickness-.003],[t+.0006,panelThickness-.003],[t+.0014,panelThickness-.0015],[t+.002,panelThickness]);}levels.push([.16,panelThickness]);
 const pos=[],idx=[];let N=0;for(const [d,z] of levels){const v=contour(ww-2*d,hh-2*d,Math.max(.009,rr-d*.34));N=v.length;for(const [x,y] of v)pos.push(x,y,z);}
 for(let k=0;k<levels.length-1;k++)for(let j=0;j<N;j++){const i=k*N+j,n=k*N+(j+1)%N;idx.push(i,n,n+N,i,n+N,i+N);}
 const end=(levels.length-1)*N,center=pos.length/3;pos.push(0,0,panelThickness);for(let j=0;j<N;j++)idx.push(end+j,end+(j+1)%N,center);
 const outer=contour(ww,hh,rr),rear=pos.length/3;for(const [x,y] of outer)pos.push(x,y,0);
 const rearCenter=pos.length/3;pos.push(0,0,0);for(let j=0;j<N;j++)idx.push(rear+j,rearCenter,rear+(j+1)%N);
 // Duplicate vertices at the perimeter to preserve the crisp front/rear edge normals.
 const side=pos.length/3;for(const z of [0,panelThickness])for(const [x,y] of outer)pos.push(x,y,z);
 for(let j=0;j<N;j++){const i=side+j,n=side+(j+1)%N;idx.push(i,n,n+N,i,n+N,i+N);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();
 if(Math.abs(geo.boundingBox.max.z-geo.boundingBox.min.z-panelThickness)>1e-6)throw Error('ENT-02 panel thickness invalid');
 const routed=new T.Mesh(geo,greige);routed.name='ENT-02 · единая МДФ 16 мм · 8 контурных канавок 4 × 3 мм';routed.position.set(ax,cy,panelBack);routed.castShadow=routed.receiveShadow=true;artZone.add(routed);
 // Only one hidden LED circuit, fitted entirely between the wall and the single board.
 const ledZ=wallZ+.012;
 for(const sign of [-1,1])box(artZone,'COB LED · за единственной панелью',ax+sign*(panelW/2-.027),cy,ledZ,.008,panelH-.16,.004,haloMat);
 for(const y of [panelBottom+.027,panelTop-.027])box(artZone,'COB LED · за единственной панелью',ax,y,ledZ,panelW-.16,.008,.004,haloMat);
 // Low-intensity supplementary lights plus a continuous soft wall-wash mesh, without visible lamps.
 const haloLights=[];for(const y of [.75,1.55,2.50])for(const sign of [-1,1]){const l=new T.PointLight(0xffd5a5,0,.24,2);l.position.set(ax+sign*(panelW/2-.018),y,wallZ+.009);artZone.add(l);haloLights.push(l);}
 const hp=[],ha=[],hi=[];for(let k=0;k<=9;k++){const d=k/9,o=-.003+.065*d;for(const [x,y] of contour(panelW+2*o,panelH+2*o,rr+o)){hp.push(x,y,.0015);ha.push(Math.exp(-3*d)*(1-d));}}
 for(let k=0;k<9;k++)for(let j=0;j<N;j++){const i=k*N+j,n=k*N+(j+1)%N;hi.push(i,n,n+N,i,n+N,i+N);}
 const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(hp,3));hg.setAttribute('falloff',new T.Float32BufferAttribute(ha,1));hg.setIndex(hi);
 const hm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{power:{value:0},tint:{value:new T.Color(0xffdfb8)}},vertexShader:'attribute float falloff; varying float vFalloff; void main(){vFalloff=falloff;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float power; uniform vec3 tint; varying float vFalloff; void main(){gl_FragColor=vec4(tint,vFalloff*power);}'});
 const wallHalo=new T.Mesh(hg,hm);wallHalo.name='Панно · мягкий непрерывный ореол на стене';wallHalo.position.set(ax,cy,wallZ);wallHalo.visible=false;artZone.add(wallHalo);
 const sy=.925,dh=.108,dw=.438,dd=.202,db=panelFace+.001,dz=db+dd/2;
 box(artZone,'Консоль · верхняя полка',ax,sy-.009,dz,dw,.018,dd,greige,.002);
 box(artZone,'Консоль · дно',ax,sy-dh-.018,dz,dw,.015,dd,greige,.002);
 for(const sign of [-1,1])box(artZone,'Консоль · боковина',ax+sign*(dw/2-.009),sy-dh/2-.009,dz,.018,dh,dd,greige,.001);
 box(artZone,'Консоль · задняя стенка',ax,sy-dh/2-.009,db+.009,dw-.036,dh,.018,greige);
 const drawer=new T.Group();drawer.name='Ящик ключей · push-to-open';artZone.add(drawer);
 box(drawer,'Фасад ящика · кашемир',ax,sy-dh/2-.009,db+dd-.009,dw-.040,dh-.006,.018,cash,.002);
 box(drawer,'Ящик · дно',ax,sy-dh+.004,dz,.36,.012,.16,greige);
 for(const sign of [-1,1])box(drawer,'Ящик · боковина',ax+sign*.173,sy-dh/2-.014,dz,.012,.072,.16,greige);
 box(drawer,'Ящик · задняя стенка',ax,sy-dh/2-.014,db+.035,.35,.072,.012,greige);
 const art=hallPainting(T,1,.400,1.250,()=>{if(!disposed)changed();});
 art.name='Прихожая · Слои времени · 400 × 1250 мм';art.position.set(ax,1.755,panelFace+.003);artZone.add(art);
 const vase=createBotanical(T,{type:'vase',vessel:'ribbed',fill:'none',density:.8,seed:17,lod:portable?'low':'high',water:false,palette:'natural'});
 vase.name='FORMA · ваза на консоли';vase.updateMatrixWorld(true);const vb=new T.Box3().setFromObject(vase),vs=vb.getSize(new T.Vector3()),vc=vb.getCenter(new T.Vector3());const vk=Math.min(.09/Math.max(.001,vs.x),.16/Math.max(.001,vs.y),.09/Math.max(.001,vs.z));vase.scale.setScalar(vk);vase.position.set(ax-.145-vc.x*vk,sy-vb.min.y*vk,dz-vc.z*vk);artZone.add(vase);
 const wax=new T.MeshStandardMaterial({color:0xe9ded0,roughness:.82}),wick=new T.MeshStandardMaterial({color:0x302a25,roughness:.95});
 const candleGlass=new T.MeshPhysicalMaterial({color:0xb28c65,roughness:.20,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide});
 function prop(n,g,m,x,y,z){const o=new T.Mesh(g,m);o.name=n;o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;artZone.add(o);return o;}
 for(const [x,rad,h] of [[ax+.133,.026,.072],[ax+.069,.022,.050]]){const pts=[[0,0],[rad-.002,0],[rad,.003],[rad,h],[rad-.002,h],[rad-.003,.005],[0,.005]];prop('Свеча · стеклянный стакан',new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),32),candleGlass,x,sy,dz);prop('Свеча · воск',new T.CylinderGeometry(rad-.004,rad-.004,h-.015,24),wax,x,sy+(h-.015)/2,dz);prop('Свеча · фитиль',new T.CylinderGeometry(.0009,.0009,.008,8),wick,x,sy+h-.012,dz);}
 const tray=new T.MeshStandardMaterial({color:0x827965,roughness:.75}),keyMetal=new T.MeshStandardMaterial({color:0xa8a9a7,metalness:.85,roughness:.36});
 box(artZone,'Поднос для ключей',ax-.024,sy+.006,dz+.037,.13,.012,.075,tray,.005);
 const ring=prop('Кольцо ключей',new T.TorusGeometry(.012,.0015,8,24),keyMetal,ax-.055,sy+.017,dz+.035);ring.rotation.x=Math.PI/2;
 for(const [i,rot] of [[0,.22],[1,-.38]]){const k=new T.Group();k.position.set(ax-.038,sy+.018+i*.002,dz+.038+i*.009);k.rotation.y=rot;artZone.add(k);box(k,'Ключ · головка',0,0,0,.018,.004,.014,keyMetal,.002);box(k,'Ключ · стержень',.022,0,0,.032,.003,.006,keyMetal,.001);for(let j=0;j<3;j++)box(k,'Ключ · зубец',.026+j*.005,0,.004,.004,.003,.005,keyMetal);}
 box(artZone,'Брелок ключей',ax+.010,sy+.020,dz+.058,.035,.010,.020,wick,.003);
 let pendantBody=null,pendantCable=null,pendantLights=[],pendantEmit=[];
 if(entryPendant){entryPendant.removeFromParent();artZone.add(entryPendant);entryPendant.name='Прихожая · оригинальный стеклянный Eurosvet Swan';entryPendant.position.set(ax,2.965,panelZ+.19);pendantBody=entryPendant.children.find(o=>o.name.startsWith('Плафон 360'));pendantCable=entryPendant.children.find(o=>o.name==='Кабель чёрный');entryPendant.traverse(o=>{if(o.isLight)pendantLights.push(o);if(o.name.startsWith('COB LED'))pendantEmit.push(o.material);});}
 const previousHeight=root.userData.setHeight;
 root.userData.setHeight=y=>{previousHeight(y);if(entryPendant){entryPendant.position.y=y;const top=Math.min(-.155,2.53-y);if(pendantBody)pendantBody.position.y=top;const len=Math.max(.005,-.15-top);if(pendantCable){pendantCable.scale.y=len;pendantCable.position.y=(-.15+top)/2;}}};
 root.userData.setHeight(2.965);
 root.userData.drawerOpen=false;root.userData.toggleDrawer=()=>{root.userData.drawerOpen=!root.userData.drawerOpen;drawer.position.z=root.userData.drawerOpen?.145:0;changed();return root.userData.drawerOpen;};
 // No local floor meshes: the original house-wide herringbone generator already
 // covers the vestibule and under the cabinet in the same continuous layout.
 // Independent leaf state machine: press 2 mm, release 35 mm at free edge, then swing.
 const popAngle=Math.asin(.035/doorW),pressAngle=Math.asin(.002/doorW),fullAngle=Math.PI*.48;
 const ease=t=>t*t*(3-2*t);
 function moveDoor(i,target,duration,next,done=null){const d=doorStates[i];d.motion={from:doors[i].rotation.y,to:target,start:performance.now(),duration,next,done};}
 function syncOpen(){root.userData.open=doorStates.some(d=>d.state!=='closed'||d.motion);}
 root.userData.open=false;
 root.userData.doorFaces=doorFaces;
 root.userData.pressDoor=i=>{const d=doorStates[i];if(!d||d.motion)return false;
  if(d.state==='closed'){moveDoor(i,-d.sign*pressAngle,90,'pressing',()=>moveDoor(i,d.sign*popAngle,190,'released'));}
  else if(d.state==='released')moveDoor(i,d.sign*fullAngle,430,'open');
  else moveDoor(i,0,350,'closed');
  syncOpen();changed();return true;
 };
 root.userData.tickDoors=now=>{let dirty=false;for(let i=0;i<doors.length;i++){const d=doorStates[i],m=d.motion;if(!m)continue;const t=Math.max(0,Math.min(1,(now-m.start)/m.duration));doors[i].rotation.y=m.from+(m.to-m.from)*ease(t);dirty=true;if(t>=1){d.motion=null;d.state=m.next;if(m.done)m.done();}}if(dirty){syncOpen();changed();}};
 root.userData.setOpen=on=>{for(let i=0;i<doors.length;i++)moveDoor(i,on?doorStates[i].sign*fullAngle:0,420,on?'open':'closed');root.userData.open=!!on;changed();};
 root.userData.setPower=v=>{v=Math.max(0,Math.min(1,v));led.emissiveIntensity=v*.9;shoeLight.intensity=v*.20;mirrorLight.intensity=v*.40;haloMat.emissiveIntensity=v*1.6;hm.uniforms.power.value=Math.min(.85,v*1.25);wallHalo.visible=v>0;for(const l of haloLights)l.intensity=v*.025;for(const l of pendantLights){l.visible=v>0;l.intensity=v*12;}for(const m of pendantEmit)m.emissiveIntensity=v*2;};
 root.userData.adoptSofa=hall.adoptSofa;root.userData.dispose=()=>{disposed=true;hall.dispose();art.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose();m.bumpMap?.dispose();m.dispose();}}});};
 root.userData.spec={id:'ENT-01',roomMm:[2220,1800],wardrobeMm:[880,550,2840],nicheMm:[Math.round(nw*1000),275],artworks:[{modelId:'forma-abstract-1',title:'Слои времени',widthMm:400,heightMm:1250,centerMm:1755,frame:'bronze 8 mm',wall:'north return'}],artPanel:{id:'ENT-02',widthMm:460,heightMm:2290,drawerMm:[438,202,108],finish:'single routed greige lacquered MDF',panelThicknessMm:16,wallGapMm:20,totalProjectionMm:36,minimumRemainingThicknessMm:13,grooves:{count:8,pitchMm:18,depthMm:3,widthMm:4},light:'original Eurosvet Swan',shadeTopMm:2530,shadeBottomMm:2170,backlight:true},ceilingMm:2965,mirrorMm:[800,1900],poufMm:[440,440,440],source:'Original hall geometry, duplicated; original hall intact',floor:'Clipped base floor: warm matte porcelain 1200 × 600 mm; joints 2 mm; correct west wall x=3.75; texture physical scale 2.4 m',clearWidthMm:1535,doorSwingReview:true,shoeNiche:{plinth:'same tobacco oak as shelves',grain:'horizontal Z on shelf, front edge and plinth; vertical Y on backs and jambs'},doorHardware:{type:'push-to-open',leafCount:2,releaseMm:35,pressMm:2,simulation:true}};
 return root;
}
