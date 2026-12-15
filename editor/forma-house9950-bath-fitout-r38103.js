import {makeBathOak,bathOakUV} from './forma-house9950-bath-oak-r38103.js?v=38103';
import {bathBronze,bathStonePack} from './forma-house9950-bath-pbr-r38100.js?v=38100';
// R38.100 bathroom fitout. Original room coordinates; catalog-inspired preliminary geometry.
export function buildBathFitout(T,parent,{RoundedBoxGeometry,oak,portable=false,changed=()=>{}}){
 const g=new T.Group();g.name='Санузел · сантехника, отделка и подвесы';parent.add(g);
 const X=.475,Z=7.555,H=2.965,F=6.145;
 const bronze=bathBronze(T);
 const ceramic=new T.MeshPhysicalMaterial({color:0xf4f3ef,roughness:.19,clearcoat:.32});
 const glass=new T.MeshPhysicalMaterial({color:0xf4faf9,roughness:.045,transparent:true,opacity:.075,depthWrite:false,side:T.DoubleSide});
 const grout=new T.MeshStandardMaterial({color:0xbdb2a0,roughness:.94});
 const stone=new T.MeshStandardMaterial({color:0xe5e0d7,roughness:.77});
 const floorMat=new T.MeshStandardMaterial({color:0xd7d3cb,roughness:.90});
 const wood=makeBathOak(T,portable);
 const led=new T.MeshStandardMaterial({color:0xffe6c6,emissive:0xffce95,emissiveIntensity:0});
 function mesh(p,n,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;p.add(o);if(m===wood&&!n.includes('Фрезерованный фасад'))bathOakUV(o);return o;}
 function box(p,n,x,y,z,w,h,d,m,r=0){return mesh(p,n,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d),m,x,y,z);}
 function pipe(p,n,pts,r,m=bronze){return mesh(p,n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),32,r,12,false),m,0,0,0);}

 // Do not display the old blurry JPG. Neutral fallback until local PBR files load.
 const walls=Array.from({length:4},()=>stone.clone()),floors=Array.from({length:4},()=>floorMat.clone()),marbles=Array.from({length:4},()=>new T.MeshStandardMaterial({color:0xe7e5df,roughness:.57}));
 g.userData.pbrStatus={};
 const pack=bathStonePack(T,portable,(id,status)=>{g.userData.pbrStatus[id]=status;changed();});
 pack.apply('Marble018',walls,{roughness:.93,normal:.18,color:0xffffff});
 pack.apply('Marble014',marbles,{roughness:.78,normal:.10,color:0xffffff});
 pack.apply('Marble018',floors,{roughness:1,normal:.22,color:0xe4dfd6});
 const seam=new T.MeshStandardMaterial({color:0xaaa398,roughness:1});const floorSeam=new T.MeshStandardMaterial({color:0xa8a197,roughness:1});
 function panel(n,x,y,z,w,h,d,m=walls[0]){const o=box(g,n,x,y,z,w,h,d,m);if([...walls,...floors,...marbles].includes(m)){const pos=o.geometry.attributes.position,uv=o.geometry.attributes.uv,nor=o.geometry.attributes.normal;const isFloor=floors.includes(m),scale=isFloor?1.2:1.2;for(let i=0;i<pos.count;i++){const nx=Math.abs(nor.getX(i)),ny=Math.abs(nor.getY(i));const u=nx>.5?pos.getZ(i)+z:pos.getX(i)+x;const v=ny>.5?pos.getZ(i)+z:pos.getY(i)+y;uv.setXY(i,u/scale,v/scale);}uv.needsUpdate=true;}if(n.startsWith('Боковая')||n.startsWith('Подложка швов боковой'))o.userData.bathSide=x<1?'west':'east';return o;}
 g.userData.setCutaway=(camera,all)=>{for(const o of g.children){if(o.userData.bathSide)o.visible=all||(o.userData.bathSide==='west'?camera.x>X:camera.x<3.99);}};
 function tileWall(x0,x1,y0,y1,z,finish=walls){
  panel('Подложка затирки стены',(x0+x1)/2,(y0+y1)/2,z+.006,x1-x0,y1-y0,.009,seam);
  let row=0;for(let y=y0;y<y1-.004;y+=.602,row++){let col=0;for(let x=x0;x<x1-.004;x+=1.197,col++){const w=Math.min(1.197,x1-x),h=Math.min(.602,y1-y);panel('Светлый камень 1195×600 · шов 2 мм',x+w/2,y+h/2,z,w-.002,h-.002,.010,finish[(row+col*3)%4]);}}
 }
 function sideTiles(x,z0,z1,y0,y1){panel('Подложка швов боковой стены',x,(y0+y1)/2,(z0+z1)/2,.006,y1-y0,z1-z0,seam);for(let y=y0,row=0;y<y1-.004;y+=.602,row++)for(let z=z0,col=0;z<z1-.004;z+=1.197,col++){const h=Math.min(.602,y1-y),d=Math.min(1.197,z1-z);panel('Боковая облицовка 1195×600',x,(y+h/2),z+d/2,.012,h-.002,d-.002,walls[(row+col*3)%4]);}}
 // Wall finish: surround the two architectural inserts rather than covering niche apertures.
 const commonFace=Z-.15;
 // Common lining plane, no protruding WC column. Oak insert and tile are flush.
 for(const [l,r] of [[1.475,1.71],[2.49,3.99]]){panel('Общая фальшстена',(l+r)/2,H/2,(commonFace+Z)/2,r-l,H,Z-commonFace-.012,seam);tileWall(l,r,0,H,commonFace+.005,l>2?marbles:walls);}
 sideTiles(X+.008,F,commonFace,0,H);
 sideTiles(3.99-.008,6.955,commonFace,0,H);sideTiles(3.99-.008,6.155,6.955,2.1,H);
 const showerX=.975,face=commonFace;
 for(const [x0,x1,y0,y1] of [[X,1.475,0,1.10],[X,1.475,1.41,H],[X,.64,1.10,1.41],[1.29,1.475,1.10,1.41]]){panel('Основание фальшстены душевой',(x0+x1)/2,(y0+y1)/2,(face+Z)/2+.003,x1-x0,y1-y0,Z-face-.012,seam);tileWall(x0,x1,y0,y1,face+.004);}
 panel('Душевая · ниша · каменный задник',.965,1.255,Z-.012,.65,.31,.012,walls[2]);
 panel('Душевая · нижняя полка',.965,1.106,face+.045,.65,.012,.09,walls[2]);
 panel('Душевая · верхняя грань',.965,1.404,face+.045,.65,.012,.09,walls[2]);
 for(const x of [.646,1.284])panel('Душевая · боковой откос',x,1.255,face+.045,.012,.31,.09,walls[2]);
 panel('Душевая · LED профиль',.965,1.389,face+.025,.59,.006,.012,led);
 // Bath flooring is exclusive to this room. Finish raised 5 mm above structural datum to prevent coplanar floor rendering.
 panel('Сплошная подложка затирки', (X+3.99)/2,.001,(6.08+commonFace)/2,3.99-X,.002,commonFace-6.08,floorSeam);
 // Keep the original 600 mm grid anchored at F; extend the edge tile beneath cabinet toe and washer.
 const floorRects=[[X,3.99,6.08,commonFace],[3.99,4.11,6.155,6.955]];
 panel('Подложка порога · тот же пол',4.05,.001,6.555,.12,.002,.80,floorSeam);
 for(const [xl,xr,zl,zr] of floorRects)for(let z=F+Math.floor((zl-F)/.602)*.602;z<zr-.0001;z+=.602)for(let x=X+Math.floor((xl-X)/.602)*.602;x<xr-.0001;x+=.602){
  const l=Math.max(x+.001,xl),r=Math.min(x+.601,xr),f=Math.max(z+.001,zl),b=Math.min(z+.601,zr);if(r-l<.0005||b-f<.0005)continue;
  panel('Пол · единый керамогранит 600×600', (l+r)/2,.0035,(f+b)/2,r-l,.003,b-f,floors[0]);
 }
 g.userData.floorFinish={material:'Marble018',gridMm:602,jointMm:2,extendsUnderJoinery:true,thresholdSameFinish:true};
 // Walk-in shower: fixed glass across 450 mm, 550 mm access at end; check splash control before construction.
 const shower=new T.Group();shower.name='Душевая · Sancos Etna SC9007BB · реконструкция';g.add(shower);
 const glassFront=Z-.80;const sideDepth=face-glassFront;
 box(shower,'Боковой экран · прозрачное стекло 8 мм',1.47,1.05,(face+glassFront)/2,.008,2.1,sideDepth,glass);
 box(shower,'Тонкий стеновой профиль',1.47,1.05,face-.009,.018,2.1,.018,bronze);
 box(shower,'Тонкое основание экрана',1.47,.012,(face+glassFront)/2,.014,.024,sideDepth,bronze);
 pipe(shower,'Стабилизатор стекла',[[1.47,2.08,glassFront+.02],[.49,2.08,glassFront+.02]],.006);
 box(shower,'Линейный трап · тёмный паз',.975,.001,face-.055,.76,.004,.055,grout,.001);
 box(shower,'Вставка линейного трапа · камень',.975,.003,face-.055,.744,.004,.039,walls[2],.001);

 // Surface-mounted thermostatic shower column, catalog-inspired geometry.
 const sZ=face-.012,sx=1.075,barZ=face-.105,headZ=face-.365,headY=2.205;
 const rubber=new T.MeshStandardMaterial({color:0x5c5953,roughness:.86});
 const metalDark=new T.MeshStandardMaterial({color:0x534b40,metalness:.65,roughness:.48});
 function cyl(p,n,x,y,z,r,h,m=bronze,axis='y'){const o=mesh(p,n,new T.CylinderGeometry(r,r,h,portable?40:64),m,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o;}
 for(const x of [sx-.075,sx+.075]){cyl(shower,'Розетка водоподвода',x,1.05,sZ,.029,.012,bronze,'z');cyl(shower,'Эксцентрик',x,1.05,face-.05,.013,.065,bronze,'z');}
 const bodyProfile=[[0,-.132],[.022,-.132],[.025,-.130],[.027,-.126],[.027,.126],[.025,.130],[.022,.132],[0,.132]].map(p=>new T.Vector2(...p));const mixer=mesh(shower,'Единый корпус термостата · фаски',new T.LatheGeometry(bodyProfile,64),bronze,sx,1.05,barZ);mixer.rotation.z=Math.PI/2;
 for(const sign of [-1,1]){const x=sx+sign*.146;const knob=mesh(shower,'Рукоятка термостата · скругление',new T.LatheGeometry([[0,-.016],[.023,-.016],[.026,-.013],[.026,.013],[.023,.016],[0,.016]].map(p=>new T.Vector2(...p)),64),bronze,x,1.05,barZ);knob.rotation.z=Math.PI/2;cyl(shower,'Кольцо стыка регулятора',sx+sign*.130,1.05,barZ,.026,.0018,metalDark,'x');cyl(shower,'Торцевая риска',x+sign*.016,1.05,barZ,.021,.002,metalDark,'x');box(shower,'Кнопка ограничения температуры',x,1.076,barZ,.009,.006,.013,metalDark,.002);}
 cyl(shower,'Вертикальная цельная штанга',sx,1.62,barZ,.0115,1.10);cyl(shower,'Резьбовая муфта на термостате',sx,1.087,barZ,.016,.028);
 cyl(shower,'Телескопическая муфта',sx,2.095,barZ,.014,.047);
 pipe(shower,'Гнутый верхний отвод',[[sx,2.12,barZ],[sx,2.20,barZ],[sx,2.245,barZ-.06],[sx,2.245,headZ],[sx,2.225,headZ]],.0115);
 cyl(shower,'Верхняя стеновая розетка',sx,1.96,sZ,.025,.012,bronze,'z');
 cyl(shower,'Крепление штанги',sx,1.96,(sZ+barZ)/2,.009,sZ-barZ,bronze,'z');
 cyl(shower,'Шарнир верхнего душа',sx,2.222,headZ,.016,.022);
 mesh(shower,'Верхний душ Ø250 · скруглённая металлическая оболочка',new T.LatheGeometry([[0,-.007],[.120,-.007],[.124,-.006],[.125,-.004],[.125,.003],[.123,.006],[.120,.007],[0,.007]].map(p=>new T.Vector2(...p)),96),bronze,sx,headY,headZ);
 cyl(shower,'Вставка форсунок',sx,headY-.008,headZ,.116,.003,rubber);
 const count=91,holes=new T.InstancedMesh(new T.CylinderGeometry(.0018,.0018,.003,8),metalDark,count),matrix=new T.Matrix4();
 for(let i=0;i<count;i++){const a=i*2.399963,rr=.108*Math.sqrt(i/(count-1));matrix.makeTranslation(sx+rr*Math.cos(a),headY-.010,headZ+rr*Math.sin(a));holes.setMatrixAt(i,matrix);}holes.instanceMatrix.needsUpdate=true;holes.name='91 форсунка';shower.add(holes);
 cyl(shower,'Регулируемый хомут',sx,1.46,barZ,.020,.042);
 pipe(shower,'Держатель лейки',[[sx,1.46,barZ],[sx-.09,1.46,barZ-.015]],.012);
 const hx=sx-.09,hz=barZ-.028;
 pipe(shower,'Рукоять ручного душа',[[hx,1.30,hz],[hx,1.44,hz],[hx,1.50,hz-.025]],.012);
 const hand=mesh(shower,'Ручная лейка',new RoundedBoxGeometry(.058,.096,.022,5,.010),bronze,hx,1.52,hz-.025);hand.rotation.x=-.19;
 const insert=box(shower,'Силиконовая вставка лейки',hx,1.52,hz-.039,.047,.076,.003,rubber,.006);insert.rotation.x=-.19;
 const hn=new T.InstancedMesh(new T.SphereGeometry(.0016,6,4),metalDark,24);let q=0;for(let i=0;i<6;i++)for(let j=0;j<4;j++){matrix.makeTranslation(hx+(j-1.5)*.010,1.52+(i-2.5)*.012,hz-.042-(i-2.5)*.0023);hn.setMatrixAt(q++,matrix);}hn.instanceMatrix.needsUpdate=true;shower.add(hn);
 cyl(shower,'Штуцер выхода шланга',sx-.045,1.014,barZ,.010,.025);
 cyl(shower,'Гайка ручной лейки',hx,1.288,hz,.010,.020);
 pipe(shower,'Гибкий шланг · свободная петля',[[sx-.045,1.002,barZ],[sx-.045,.78,barZ-.025],[sx-.13,.54,barZ-.065],[sx-.25,.54,barZ-.075],[hx-.085,.90,hz-.035],[hx,1.278,hz]],.0055);
 shower.userData.dimensionsMm={top:2205,control:1050,head:250,glassSideDepth:Math.round(sideDepth*1000),entry:Math.round((glassFront-F)*1000),status:'catalog-inspired; exact shape and mounting drawing pending'};
 // Concealed installation and dual flush plate. Keep service access via plate.
 const wc=new T.Group();wc.name='Инсталляция Sigma и унитаз из WC Collection V4';g.add(wc);
 // Full-height installation composition, oak panel above with recessed oak interior.
 const wcW=.78,wcFace=Z-.15,wcL=2.10-wcW/2,wcR=2.10+wcW/2;
 box(wc,'Инсталляция · несущая облицовка',2.10,.61,Z-.068,wcW,1.22,.136,seam);
 for(let y=0,j=0;y<1.22-.004;y+=.602,j++){const h=Math.min(.602,1.22-y);const o=box(wc,'Инсталляция · светлый камень',2.10,y+h/2,wcFace+.004,wcW-.002,h-.002,.010,walls[j%4]);const p=o.geometry.attributes.position,u=o.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+2.10)/1.2,(p.getY(i)+y+h/2)/1.2);u.needsUpdate=true;}
 const nLo=1.22,nHi=1.57,nW=.75,backZ=Z-.022;
 for(const xx of [wcL+.009,wcR-.009])box(wc,'Боковина дубовой архитектурной вставки',xx,(1.22+H)/2,(wcFace+Z)/2,.018,H-1.22,Z-wcFace,wood);
 box(wc,'Перемычка над инсталляцией',2.10,1.22+.009,(wcFace+Z)/2,wcW-.036,.018,Z-wcFace,wood);
 // Individual shallow storage cabinet, two operable fluted doors; all closed faces flush.
 const cab=new T.Group();cab.name='WC-01 · встроенный шкаф над инсталляцией';wc.add(cab);
 const cabLo=nHi+.002,cabHi=H-.002,doorH=cabHi-cabLo,doorW=(wcW-.006)/2;
 const cabBack=Z-.009,cabFront=wcFace+.024,insideD=cabBack-cabFront;
 box(cab,'Задняя стенка шкафа 8 мм',2.10,(cabLo+cabHi)/2,cabBack,.744,doorH,.008,wood);
 for(const y of [cabLo+.009,cabHi-.009,cabLo+.34,cabLo+.68,cabLo+1.02])box(cab,'Внутренняя полка 18 мм',2.10,y,(cabBack+cabFront)/2,.744,.018,insideD-.008,wood);
 const doors=[];
 for(const sign of [-1,1]){
  const pivot=new T.Group();pivot.name=sign<0?'Левый фасад · push-to-open':'Правый фасад · push-to-open';pivot.position.set(sign<0?wcL+.002:wcR-.002,cabLo,wcFace+.018);cab.add(pivot);doors.push(pivot);
  const a=sign<0?0:-doorW,b=sign<0?doorW:0;
  // Actual continuous fluted cross section. Front groove depth 2.2 mm, 14 mm pitch.
  const sh=new T.Shape(),steps=Math.ceil(doorW/.0014);
  for(let i=0;i<=steps;i++){const x=a+(b-a)*i/steps;const z=-.018+.0022*(.5+.5*Math.cos((x-a)/.014*2*Math.PI));if(i===0)sh.moveTo(x,-z);else sh.lineTo(x,-z);}
  sh.lineTo(b,-.002);sh.lineTo(a,-.002);sh.closePath();
  const geo=new T.ExtrudeGeometry(sh,{depth:doorH,bevelEnabled:false,curveSegments:2});geo.rotateX(-Math.PI/2);const p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+pivot.position.x)/.30,(p.getY(i)+cabLo)/2.40);u.needsUpdate=true;mesh(pivot,'Фрезерованный фасад · шаг 14 мм',geo,wood,0,0,0);
  for(const yy of [.13,doorH/2,doorH-.13])box(pivot,'Условный узел скрытой петли',sign<0?.019:-.019,yy,.008,.024,.044,.014,bronze,.002);
 }
 g.userData.cabinetOpen=false;
 g.userData.setCabinet=(open)=>{g.userData.cabinetOpen=!!open;doors[0].rotation.y=open?Math.PI*.48:0;doors[1].rotation.y=open?-Math.PI*.48:0;changed();};
 g.userData.cabinetSpec={id:'WC-01',widthMm:780,heightMm:Math.round(doorH*1000),overallDepthMm:150,approxInternalDepthMm:Math.round((insideD-.008)*1000),doors:2,shelves:3,finish:'копчёный дуб, вертикальная фрезеровка 14 мм',hardware:'push-to-open, скрытые петли; подобрать для узкой глубины',niche:[750,350],status:'индивидуальное изготовление; глубина и фурнитура подлежат проверке по обмеру'};
 for(const xx of [wcL+(wcW-nW)/4,wcR-(wcW-nW)/4])box(wc,'Дубовая рама ниши',xx,(nLo+nHi)/2,wcFace+.008,(wcW-nW)/2,nHi-nLo,.020,wood);
 box(wc,'Дубовый задник ниши',2.10,(nLo+nHi)/2,backZ,nW,nHi-nLo,.018,wood);
 for(const y of [nLo+.009,nHi-.009])box(wc,'Дубовая полка',2.10,y,(backZ+wcFace)/2,nW-.036,.018,backZ-wcFace,wood);
 for(const xx of [2.10-nW/2+.009,2.10+nW/2-.009])box(wc,'Дубовый боковой откос',xx,(nLo+nHi)/2,(backZ+wcFace)/2,.018,nHi-nLo,backZ-wcFace,wood);
 box(wc,'Скрытый LED профиль дубовой ниши',2.10,nHi-.012,wcFace+.085,nW-.055,.003,.010,led);
 const wcNicheLight=new T.PointLight(0xffdfb5,0,.7,2);wcNicheLight.position.set(2.10,nHi-.04,wcFace+.04);wc.add(wcNicheLight);
 const decorMat=new T.MeshStandardMaterial({color:0xd9d3c7,roughness:.85});const cupProfile=[[0,0],[.025,0],[.028,.004],[.033,.095],[.032,.10],[.028,.10],[.027,.095],[.023,.008],[0,.008]].map(p=>new T.Vector2(...p));mesh(wc,'Керамический стакан · полый',new T.LatheGeometry(cupProfile,48),decorMat,2.30,nLo+.018,wcFace+.065);
 const vase=new T.MeshStandardMaterial({color:0x625448,roughness:.88});mesh(wc,'Декоративная вазочка',new T.LatheGeometry([[0,0],[.037,0],[.049,.045],[.033,.105],[.023,.135],[.019,.135]].map(p=>new T.Vector2(...p)),32),vase,1.92,nLo+.018,wcFace+.065);
 for(let i=0;i<5;i++)pipe(wc,'Сухоцвет',[[1.92,nLo+.12,wcFace+.065],[1.92+(i-2)*.018,nLo+.22+(i%2)*.022,wcFace+.065+(i-2)*.007]],.0018,vase);
 box(wc,'Клавиша Sigma 20 · бронза',2.10,1.04,Z-.158,.246,.164,.012,bronze,.004);
 for(const [x,r] of [[2.048,.043],[2.158,.032]]){const ring=mesh(wc,'Теневой зазор клавиши',new T.CylinderGeometry(r+.0015,r+.0015,.002,64),metalDark,x,1.04,Z-.165);ring.rotation.x=Math.PI/2;const b=mesh(wc,'Кнопка двойного смыва',new T.LatheGeometry([[0,-.002],[r-.001,-.002],[r,-.001],[r,.001],[r-.001,.002],[0,.002]].map(p=>new T.Vector2(...p)),64),bronze,x,1.04,Z-.168);b.rotation.x=Math.PI/2;}
 // Keep library model exact; no silent substitution when the data file is absent.
 const bowl=new T.Group();bowl.name='WC Collection V4 · Geberit iCon Square';wc.add(bowl);
 const marker=box(bowl,'Монтажный габарит · ожидает файл WC V4',2.10,.275,Z-.15-.27,.365,.35,.54,ceramic,.075);
 marker.material=new T.MeshStandardMaterial({color:0xe7e6e1,roughness:.6,transparent:true,opacity:.34,wireframe:true});
 const loadWC=async()=>{try{const response=await fetch('./forma-wc-v4-models.json?v=4');if(!response.ok)throw Error('WC V4 '+response.status);const data=await response.json();const m=data.find(q=>q.name==='Geberit iCon Square');if(!m)throw Error('Нет iCon Square');marker.removeFromParent();marker.geometry.dispose();marker.material.dispose();const mod=new T.Group();mod.name='Geberit iCon Square · исходные полигоны V4';mod.position.set(2.10,.10,Z-.15-m.size[1]/2);mod.rotation.y=0; /* WC V4 mounting face at positive Z. */for(const [i,p] of m.parts.entries()){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.v.flat(),3));geo.setAttribute('normal',new T.Float32BufferAttribute(p.n.flat(),3));geo.setIndex(p.f.flat());const mat=ceramic.clone();mat.color.set(p.c);mesh(mod,['Чаша','Сиденье','Крышка'][i],geo,mat,0,0,0);}bowl.add(mod);g.userData.wcLoaded=true;changed();}catch(e){g.userData.wcLoaded=false;console.warn('WC Collection V4 not loaded',e);}};
 loadWC();

 // Pair of made-to-order decorative glass pendants; ARTLIGHT ART-S-GLASS is a reference, not a certified SKU.
 const opal=new T.MeshPhysicalMaterial({color:0xf5efe4,roughness:.34,emissive:0xffe0b5,emissiveIntensity:0,clearcoat:.10});
 const lamps=[];
 const cableMat=new T.MeshStandardMaterial({color:0x514b44,roughness:.8});
 for(const x of [2.83,3.77]){
  const y=1.6375,z=commonFace-.22,s=new T.Group();s.name='Подвес · опаловое стекло / сатиновая бронза';g.add(s);
  cyl(s,'Потолочная чашка',x,H-.017,z,.037,.034,bronze);
  cyl(s,'Цанга',x,H-.041,z,.006,.016,bronze);
  cyl(s,'Тонкий кабель',x,(H-.049+1.805)/2,z,.002,(H-.049)-1.805,cableMat);
  cyl(s,'Латунный патрон',x,1.804,z,.018,.036,bronze);
  const pts=[[0,-.1575],[.018,-.1575],[.027,-.151],[.030,-.137],[.030,.137],[.027,.151],[.018,.1575],[0,.1575]].map(p=>new T.Vector2(...p));
  const shade=mesh(s,'Опаловое стекло · 315 мм',new T.LatheGeometry(pts,48),opal,x,y,z);shade.castShadow=false;
  for(const yy of [1.476,1.799])cyl(s,'Тонкое бронзовое кольцо',x,yy,z,.028,.007,bronze);
  const l=new T.PointLight(0xffdfb8,0,1.9,2);l.position.set(x,y,z-.045);s.add(l);lamps.push(l);
 }
 const acc=new T.Group();acc.name='Санузел · аксессуары Sancos Base и текстиль';g.add(acc);
 const paper=new T.MeshStandardMaterial({color:0xe8e4dc,roughness:.94});
 const towel=new T.MeshStandardMaterial({color:0xb6aea0,roughness:.95});
 const soap=new T.MeshStandardMaterial({color:0x736b60,roughness:.65});
 box(acc,'SC9026BB · монтажная площадка',2.62,.70,commonFace-.012,.045,.045,.015,bronze,.003);
 pipe(acc,'SC9026BB · держатель бумаги',[[2.62,.70,commonFace-.018],[2.62,.70,commonFace-.105],[2.48,.70,commonFace-.105]],.006);
 cyl(acc,'Рулон бумаги',2.55,.70,commonFace-.105,.052,.105,paper,'x');
 cyl(acc,'Втулка рулона',2.496,.70,commonFace-.105,.015,.003,soap,'x');
 cyl(acc,'SC9032BB · стакан ёршика',2.58,.17,commonFace-.105,.043,.20,soap);
 cyl(acc,'Крышка ёршика',2.58,.273,commonFace-.105,.043,.009,bronze);
 cyl(acc,'Ручка ёршика',2.58,.385,commonFace-.105,.006,.215,bronze);
 cyl(acc,'Дозатор · корпус',3.60,.91,commonFace-.17,.028,.12,soap);
 cyl(acc,'Дозатор · помпа',3.60,.98,commonFace-.17,.012,.020,bronze);
 pipe(acc,'Носик дозатора',[[3.60,.991,commonFace-.17],[3.60,.991,commonFace-.20],[3.60,.985,commonFace-.205]],.004,bronze);
 const tx=3.925,tz=7.17;
 for(const z of [tz-.125,tz+.125]){cyl(acc,'Вертикальная трубка полотенцесушителя',tx,1.40,z,.009,.68);for(const y of [1.12,1.68])cyl(acc,'Кронштейн полотенцесушителя',(tx+3.978)/2,y,z,.008,.053,bronze,'x');}
 for(let i=0;i<6;i++)cyl(acc,'Поперечина полотенцесушителя',tx,1.12+i*.108,tz,.007,.25,bronze,'z');
 box(acc,'Сложенное полотенце',tx-.024,1.40,tz,.018,.34,.19,towel,.006);
 const nicheLight=new T.PointLight(0xffdfb5,0,.8,2);nicheLight.position.set(.965,1.36,face-.04);g.add(nicheLight);
 g.userData.syncOak=()=>{ /* bathroom-specific shared photographic veneer, retain asynchronous texture and fallback */ };g.userData.syncOak();
 g.userData.setLight=(v)=>{led.emissiveIntensity=1.5*v;opal.emissiveIntensity=.9*v;for(const l of lamps)l.intensity=3.1*v;nicheLight.intensity=.34*v;wcNicheLight.intensity=.19*v;};
 g.userData.catalog={wood:'FORMA oak06 photographic derivative, native-aspect 512×4096 / 256×2048; edge blended; tobacco tone',tile:'Marble018 · нейтральная имитация известняка, визуальный материал, не товарный артикул',accent:'Marble014 · кремовый мрамор',floor:'Marble018 · матовый greige, проектная раскладка',cabinet:'WC-01 · индивидуальное изготовление',shower:'Sancos Etna SC9007BB · проектная круглая лейка; сверить чертёж',wc:'Geberit iCon Square · WC V4',flush:'115.882.BR.1',pendants:'ARTLIGHT ART-S-GLASS · индивидуальный проект, IP не подтверждён',accessories:'Sancos Base SC9026BB, SC9032BB · габаритные реконструкции'};
 return g;
}
