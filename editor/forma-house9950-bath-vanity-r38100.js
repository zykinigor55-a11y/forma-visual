import {bathBronze,bathStonePack} from './forma-house9950-bath-pbr-r38100.js?v=38100';
// FORMA 9950 · custom vanity. Metres, origin on finished south wall at floor.
export function buildBathVanity(T, parent, {oak,RoundedBoxGeometry,Reflector,portable=false}){
 const g=new T.Group();g.name='Санузел · FORMA радиусная тумба 900';g.position.set(3.30,0,7.397);g.rotation.y=Math.PI;parent.add(g);
 const W=.9,D=.42,R=.075,Y=.38,H=.45,top=.85;
 const wood=oak.clone();wood.name='Копчёный дуб · влагостойкая отделка';wood.roughness=.64;wood.color.setHex(0x795b43);wood.map=null;wood.bumpMap=null;
 const grain=document.createElement('canvas');grain.width=256;grain.height=512;const gc=grain.getContext('2d'),gi=gc.createImageData(256,512);for(let y=0;y<512;y++)for(let x=0;x<256;x++){const d=(y*256+x)*4,v=7*Math.sin(x*.31+Math.sin(y*.009)*.65)+3*Math.sin(x*1.1+Math.sin(y*.021)*.8)+2*Math.sin(x*3.1+y*.02);gi.data[d]=98+v*.75;gi.data[d+1]=85+v*.65;gi.data[d+2]=72+v*.55;gi.data[d+3]=255;}gc.putImageData(gi,0,0);const gt=new T.CanvasTexture(grain);gt.colorSpace=T.SRGBColorSpace;gt.wrapS=gt.wrapT=T.RepeatWrapping;wood.map=gt;wood.color.setHex(0xffffff);
 const dark=new T.MeshStandardMaterial({color:0x494139,roughness:.83});
 const stone=new T.MeshStandardMaterial({color:0xe9e5db,roughness:.58});bathStonePack(T,portable).apply('Marble014',[stone],{roughness:.78,normal:.08,color:0xffffff});
 const ceramic=new T.MeshPhysicalMaterial({color:0xf5f3ed,roughness:.19,clearcoat:.32});
 const bronze=bathBronze(T);
 const glow=new T.MeshStandardMaterial({color:0xffe6bf,emissive:0xffcb82,emissiveIntensity:0});
 function mesh(p,n,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
 function box(p,n,x,y,z,w,h,d,m,r=0){return mesh(p,n,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d),m,x,y,z);}
 // Rounded front corners, straight back against wall.
 function outline(w,d,r){const s=new T.Shape(),a=w/2;s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,-d+r);s.quadraticCurveTo(a,-d,a-r,-d);s.lineTo(-a+r,-d);s.quadraticCurveTo(-a,-d,-a,-d+r);s.closePath();return s;}
 function slab(n,w,d,r,y,h,m){const geo=new T.ExtrudeGeometry(outline(w,d,r),{depth:h,bevelEnabled:false,curveSegments:12});geo.rotateX(-Math.PI/2);return mesh(g,n,geo,m,0,y,0);}
 slab('Нижняя панель корпуса',W,D-.006,R,Y,.018,wood);
 box(g,'Задняя стенка',0,Y+H/2,.016,W-.028,H-.036,.018,dark);
 // The curved cheeks and drawer fronts share one continuous CNC-like profile.
 const core=W/2-R,straight=D-R,th=.024,step=.014;
 function surface(s){
   const arc=Math.PI*R/2;
   if(s<arc){const a=Math.PI-s/R;return [ -core+R*Math.cos(a),straight+R*Math.sin(a),Math.cos(a),Math.sin(a) ];}
   if(s<=arc+2*core)return [-core+s-arc,D,0,1];
   const a=Math.PI/2-(s-arc-2*core)/R;return [core+R*Math.cos(a),straight+R*Math.sin(a),Math.cos(a),Math.sin(a)];
 }
 const arc=Math.PI*R/2,total=2*arc+2*core;
 function profile(p,n,s0,s1,y,h){const outer=[],inner=[],nseg=Math.ceil((s1-s0)/.0014);for(let i=0;i<=nseg;i++){const t=s0+(s1-s0)*i/nseg,[x,z,nx,nz]=surface(t),q=.0055*(.5+.5*Math.cos(t/step*Math.PI*2));outer.push([x-q*nx,-(z-q*nz)]);inner.push([x-th*nx,-(z-th*nz)]);}
   const shape=new T.Shape();[...outer,...inner.reverse()].forEach(([x,z],i)=>i?shape.lineTo(x,z):shape.moveTo(x,z));shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:2});geo.rotateX(-Math.PI/2);
   const p0=geo.attributes.position,uv=new Float32Array(p0.count*2);for(let i=0;i<p0.count;i++){const x=p0.getX(i),z=p0.getZ(i);let u;if(x<-core)u=R*(Math.PI-Math.atan2(z-straight,x+core));else if(x>core)u=arc+2*core+R*(Math.PI/2-Math.atan2(z-straight,x-core));else u=arc+x+core;uv[i*2]=u/.45;uv[i*2+1]=(p0.getY(i)+y-Y)/.9;}geo.setAttribute('uv',new T.BufferAttribute(uv,2));return mesh(p,n,geo,wood,0,y,0);
 }
 for(const sign of [-1,1])box(g,'Глухая боковина · стык по касательной',sign*(W/2-th/2),Y+H/2,straight/2,th,H-.024,straight,wood);
 const drawers=[];
 for(let i=0;i<2;i++){const dy=Y+.020+i*.216,dh=.213;const dr=new T.Group();dr.name=i?'Верхний ящик · П-образный обход сифона':'Нижний ящик · полотенца';g.add(dr);drawers.push(dr);
  profile(g,'Неподвижный левый радиус R75',0,arc-.001,dy,dh);
  profile(dr,'Цельный фрезерованный фасад',arc+.001,arc+2*core-.001,dy,dh);
  profile(g,'Неподвижный правый радиус R75',arc+2*core+.001,total,dy,dh);
  const by=dy+.015;const drawerH=i===0?.132:.105;for(const sign of [-1,1])box(dr,'Бок ящика',sign*.335,by+drawerH/2,.208,.014,drawerH,.32,dark);
  if(i===0){box(dr,'Дно ящика',0,by,.208,.66,.014,.32,dark);box(dr,'Задняя стенка ящика',0,by+.066,.053,.66,.132,.014,dark);}
  else{for(const sign of [-1,1]){box(dr,'Дно верхнего ящика',sign*.26,by,.208,.14,.014,.32,dark);box(dr,'Внутренний борт обхода сифона',sign*.19,by+.0525,.208,.014,.105,.32,dark);}box(dr,'Перемычка перед сифоном',0,by,.348,.23,.014,.04,dark);}
 }
 // Actual inset opening in the counter. Final cutout follows manufacturer template.
 const counter=outline(W+.004,D+.002,R),cutout=new T.Path();cutout.moveTo(-.217,-.058);cutout.lineTo(.217,-.058);cutout.quadraticCurveTo(.232,-.058,.232,-.073);cutout.lineTo(.232,-.337);cutout.quadraticCurveTo(.232,-.352,.217,-.352);cutout.lineTo(-.217,-.352);cutout.quadraticCurveTo(-.232,-.352,-.232,-.337);cutout.lineTo(-.232,-.073);cutout.quadraticCurveTo(-.232,-.058,-.217,-.058);cutout.closePath();counter.holes.push(cutout);const ctg=new T.ExtrudeGeometry(counter,{depth:.02,bevelEnabled:false,curveSegments:20});ctg.rotateX(-Math.PI/2);const cp=ctg.attributes.position,cu=ctg.attributes.uv;for(let i=0;i<cp.count;i++)cu.setXY(i,cp.getX(i)/1.2,cp.getZ(i)/1.2);cu.needsUpdate=true;mesh(g,'Столешница · светлый камень · монтажный вырез предварительный',ctg,stone,0,top-.02,0);
 // Basin, open interior: parametric concentric rounded-rect rings, top rim and slope.
 const sinkW=.50,sinkD=.35,centerZ=.205,sy=top+.012; // Florentina Anita 500; overall height 120 mm, visible rim provisional
 function ring(w,d,r,n=48){const out=[];for(let i=0;i<n;i++){const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a);out.push([Math.sign(c)*(w/2-r)+r*c,Math.sign(s)*(d/2-r)+r*s]);}return out;}
 // Sample quadrant arcs with exact corner centres.
 function rr(w,d,r){const out=[];for(let q=0;q<4;q++){const cx=[1,-1,-1,1][q]*(w/2-r),cz=[1,1,-1,-1][q]*(d/2-r);for(let i=0;i<13;i++){const a=(q*Math.PI/2)+(i/12)*Math.PI/2;out.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]);}}return out;}
 const pos=[],ind=[];const layers=[[.34,.19,.05,sy-.12],[.45,.29,.035,sy-.034],[.478,.328,.025,top],[sinkW,sinkD,.023,sy-.006],[sinkW-.006,sinkD-.006,.022,sy],[.418,.222,.045,sy],[.408,.212,.044,sy-.010],[.37,.184,.041,sy-.059],[.30,.13,.035,sy-.098],[.27,.11,.029,sy-.103]];
 for(let j=0;j<layers.length;j++){const [w,d,r,y]=layers[j];for(const [x,z] of rr(w,d,r))pos.push(x,y,z+centerZ+(j>=5?.021:0));}
 const count=52;for(let j=0;j<layers.length-1;j++)for(let i=0;i<count;i++){const a=j*count+i,b=j*count+(i+1)%count;ind.push(a,a+count,b,b,a+count,b+count);}const ci=pos.length/3;pos.push(0,sy-.103,centerZ+.021);for(let i=0;i<count;i++)ind.push(ci,(layers.length-1)*count+(i+1)%count,(layers.length-1)*count+i);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ind);geo.computeVertexNormals();ceramic.side=T.FrontSide;mesh(g,'Florentina Анита 500 · 10.150.00500.001 · габаритная модель',geo,ceramic);
 mesh(g,'Донный клапан',new T.CylinderGeometry(.019,.019,.003,32),bronze,0,sy-.101,centerZ+.021);
 function pipe(n,points,r){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(g,n,new T.TubeGeometry(curve,24,r,12,false),bronze);}

 // SC9001BB catalog envelope: 40 mm body, 48 mm base, outlet 91 mm high and reach 125 mm.
 // Rebuild smooth solid profile; a straight cylindrical spout with radiused elbow and capped aerator.
 const tapZ=.07,baseY=sy;
 function lathe(n,pts,x,y,z,m=bronze){return mesh(g,n,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),64),m,x,y,z);}
 lathe('Sancos Etna · основание Ø48',[[0,0],[.022,0],[.024,.0015],[.024,.0035],[.022,.005],[0,.005]],0,baseY,tapZ);
 lathe('Корпус Ø40 · фаски и крышка картриджа',[[0,.004],[.0185,.004],[.020,.006],[.020,.118],[.019,.121],[.0175,.123],[0,.123]],0,baseY,tapZ);
 lathe('Поворотная головка рычага',[[0,.124],[.019,.124],[.019,.139],[.0175,.141],[0,.141]],0,baseY,tapZ);
 lathe('Тёмный стык картриджа',[[.018,.123],[.0197,.123],[.0197,.1245],[.018,.1245]],0,baseY,tapZ,dark);
 const lever=mesh(g,'Рычаг · цилиндрическая рукоять Ø8',new T.CylinderGeometry(.004,.004,.073,40),bronze,0,baseY+.138,tapZ+.035);lever.rotation.x=Math.PI/2;
 const curve=new T.CurvePath();curve.add(new T.LineCurve3(new T.Vector3(0,baseY+.105,tapZ+.012),new T.Vector3(0,baseY+.105,tapZ+.094)));
 curve.add(new T.QuadraticBezierCurve3(new T.Vector3(0,baseY+.105,tapZ+.094),new T.Vector3(0,baseY+.105,tapZ+.125),new T.Vector3(0,baseY+.093,tapZ+.125)));
 mesh(g,'Излив Ø20 · плавный изгиб 125 мм',new T.TubeGeometry(curve,64,.010,32,false),bronze);
 lathe('Обод аэратора · фаска',[[0,-.005],[.009,-.005],[.010,-.004],[.010,.004],[.009,.005],[0,.005]],0,baseY+.093,tapZ+.125);
 mesh(g,'Сетка Neoperl',new T.CylinderGeometry(.0078,.0078,.001,48),dark,0,baseY+.0875,tapZ+.125);
 const sieve=new T.InstancedMesh(new T.CylinderGeometry(.00038,.00038,.0006,8),bronze,37),sm=new T.Matrix4();for(let i=0;i<37;i++){const a=i*2.399963,rr=.0067*Math.sqrt(i/36);sm.makeTranslation(rr*Math.cos(a),baseY+.0868,tapZ+.125+rr*Math.sin(a));sieve.setMatrixAt(i,sm);}sieve.instanceMatrix.needsUpdate=true;g.add(sieve);
 const led=box(g,'LED под тумбой',0,Y+.001,D-.11,.69,.003,.008,glow,.001);led.castShadow=false;
 const light=new T.PointLight(0xffe1b5,0,1.3,2);light.position.set(0,Y-.035,.27);g.add(light);
 // 800 × 1000 mirror, radius 70, true reflector when supported.
 function mirrorShape(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
 const mirrorY=1.61;mesh(g,'Задник зеркала · подсветка',new T.ShapeGeometry(mirrorShape(.83,1.03,.083)),glow,0,mirrorY,.019);
 const mg=new T.ShapeGeometry(mirrorShape(.80,1,.07));
 if(Reflector){const ref=new Reflector(mg,{clipBias:.003,textureWidth:portable?384:768,textureHeight:portable?512:960,color:0xbcbcbc});ref.name='Зеркало 800×1000';ref.position.set(0,mirrorY,.031);g.add(ref);}else mesh(g,'Зеркало 800×1000',mg,new T.MeshStandardMaterial({color:0xb9c0bf,metalness:1,roughness:.08}),0,mirrorY,.031);
 const ml=new T.PointLight(0xffe6c6,0,1.4,2);ml.position.set(0,mirrorY,.14);g.add(ml);
 // Keep a single continuous vertical veneer map; do not inherit parquet atlas or relief.
 g.userData.syncOak=()=>{wood.bumpMap=null;wood.normalMap=null;wood.roughnessMap=null;wood.specularIntensityMap=null;wood.color.setHex(0xffffff);wood.needsUpdate=true;};g.userData.syncOak();
 g.userData.setLight=(v)=>{glow.emissiveIntensity=1.8*v;light.intensity=.9*v;ml.intensity=1.6*v;};
 g.userData.setDrawer=(i,open)=>{if(drawers[i])drawers[i].position.z=open?.25:0;};
 g.userData.dimensionsMm={width:900,depth:420,bodyHeight:450,bottom:380,worktopHeight:850,radius:75,drawerCount:2,mirror:[800,1000],basin:[500,350,120],basinSku:'Florentina 10.150.00500.001',tapSku:'Sancos SC9001BB',rimAboveCounter:12,status:'catalog envelope model, verify mounting template, overflow, trap and runners'};
 return g;
}
