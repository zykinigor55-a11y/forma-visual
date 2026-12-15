// FORMA 9950 · custom vanity. Metres, origin on finished south wall at floor.
export function buildBathVanity(T, parent, {oak,RoundedBoxGeometry,Reflector,portable=false}){
 const g=new T.Group();g.name='Санузел · FORMA радиусная тумба 900';g.position.set(3.30,0,7.397);g.rotation.y=Math.PI;parent.add(g);
 const W=.9,D=.42,R=.075,Y=.38,H=.45,top=.85;
 const wood=oak.clone();wood.name='Копчёный дуб · влагостойкая отделка';wood.roughness=.64;wood.color.setHex(0x795b43);wood.map=null;wood.bumpMap=null;
 const grain=document.createElement('canvas');grain.width=256;grain.height=512;const gc=grain.getContext('2d'),gi=gc.createImageData(256,512);for(let y=0;y<512;y++)for(let x=0;x<256;x++){const d=(y*256+x)*4,v=7*Math.sin(x*.31+Math.sin(y*.009)*.65)+3*Math.sin(x*1.1+Math.sin(y*.021)*.8)+2*Math.sin(x*3.1+y*.02);gi.data[d]=98+v*.75;gi.data[d+1]=85+v*.65;gi.data[d+2]=72+v*.55;gi.data[d+3]=255;}gc.putImageData(gi,0,0);const gt=new T.CanvasTexture(grain);gt.colorSpace=T.SRGBColorSpace;gt.wrapS=gt.wrapT=T.RepeatWrapping;wood.map=gt;wood.color.setHex(0xffffff);
 const dark=new T.MeshStandardMaterial({color:0x494139,roughness:.83});
 const stone=new T.MeshStandardMaterial({color:0xe9e5db,roughness:.46});
 const ceramic=new T.MeshPhysicalMaterial({color:0xf5f3ed,roughness:.19,clearcoat:.32});
 const bronze=new T.MeshStandardMaterial({color:0x827464,metalness:.82,roughness:.42});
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
  const by=dy+.015;for(const sign of [-1,1])box(dr,'Бок ящика',sign*.335,by+.066,.208,.014,.132,.32,dark);
  if(i===0){box(dr,'Дно ящика',0,by,.208,.66,.014,.32,dark);box(dr,'Задняя стенка ящика',0,by+.066,.053,.66,.132,.014,dark);}
  else{for(const sign of [-1,1]){box(dr,'Дно верхнего ящика',sign*.22,by,.208,.22,.014,.32,dark);box(dr,'Внутренний борт обхода сифона',sign*.115,by+.066,.208,.014,.132,.32,dark);}box(dr,'Перемычка перед сифоном',0,by,.348,.23,.014,.04,dark);}
 }
 // Actual inset opening in the counter. Final cutout follows manufacturer template.
 const counter=outline(W+.004,D+.002,R),cutout=new T.Path();cutout.moveTo(-.231,-.083);cutout.lineTo(.231,-.083);cutout.quadraticCurveTo(.239,-.083,.239,-.091);cutout.lineTo(.239,-.349);cutout.quadraticCurveTo(.239,-.357,.231,-.357);cutout.lineTo(-.231,-.357);cutout.quadraticCurveTo(-.239,-.357,-.239,-.349);cutout.lineTo(-.239,-.091);cutout.quadraticCurveTo(-.239,-.083,-.231,-.083);cutout.closePath();counter.holes.push(cutout);const ctg=new T.ExtrudeGeometry(counter,{depth:.02,bevelEnabled:false,curveSegments:12});ctg.rotateX(-Math.PI/2);mesh(g,'Столешница · светлый камень · монтажный вырез предварительный',ctg,stone,0,top-.02,0);
 // Basin, open interior: parametric concentric rounded-rect rings, top rim and slope.
 const sinkW=.50,sinkD=.35,centerZ=.205,sy=top+.012; // Florentina Anita 500; overall height 120 mm, visible rim provisional
 function ring(w,d,r,n=48){const out=[];for(let i=0;i<n;i++){const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a);out.push([Math.sign(c)*(w/2-r)+r*c,Math.sign(s)*(d/2-r)+r*s]);}return out;}
 // Sample quadrant arcs with exact corner centres.
 function rr(w,d,r){const out=[];for(let q=0;q<4;q++){const cx=[1,-1,-1,1][q]*(w/2-r),cz=[1,1,-1,-1][q]*(d/2-r);for(let i=0;i<13;i++){const a=(q*Math.PI/2)+(i/12)*Math.PI/2;out.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]);}}return out;}
 const pos=[],ind=[];const layers=[[.34,.19,.05,sy-.12],[.45,.29,.035,sy-.034],[.478,.328,.025,top],[sinkW,sinkD,.023,sy-.006],[sinkW-.006,sinkD-.006,.022,sy],[.432,.242,.043,sy],[.414,.224,.042,sy-.012],[.37,.19,.041,sy-.059],[.30,.13,.035,sy-.098],[.27,.11,.029,sy-.103]];
 for(let j=0;j<layers.length;j++){const [w,d,r,y]=layers[j];for(const [x,z] of rr(w,d,r))pos.push(x,y,z+centerZ+(j>=5?.021:0));}
 const count=52;for(let j=0;j<layers.length-1;j++)for(let i=0;i<count;i++){const a=j*count+i,b=j*count+(i+1)%count;ind.push(a,a+count,b,b,a+count,b+count);}const ci=pos.length/3;pos.push(0,sy-.103,centerZ+.021);for(let i=0;i<count;i++)ind.push(ci,(layers.length-1)*count+(i+1)%count,(layers.length-1)*count+i);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ind);geo.computeVertexNormals();ceramic.side=T.FrontSide;mesh(g,'Florentina Анита 500 · 10.150.00500.001 · габаритная модель',geo,ceramic);
 mesh(g,'Донный клапан',new T.CylinderGeometry(.019,.019,.003,32),bronze,0,sy-.101,centerZ+.021);
 function pipe(n,points,r){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(g,n,new T.TubeGeometry(curve,24,r,12,false),bronze);}
 // Rear deck is part of the continuous basin ring; no separate overlapping slab.
mesh(g,'Основание Sancos Etna SC9001BB',new T.CylinderGeometry(.023,.023,.005,32),bronze,0,sy+.002,.07);
 mesh(g,'Корпус смесителя',new T.CylinderGeometry(.019,.020,.11,40),bronze,0,sy+.055,.07);pipe('Sancos Etna SC9001BB · излив 125 мм',[[0,sy+.098,.07],[0,sy+.117,.085],[0,sy+.117,.163],[0,sy+.104,.195]],.011);mesh(g,'Аэратор',new T.CylinderGeometry(.008,.008,.004,24),dark,0,sy+.101,.195);
 mesh(g,'Поворотная втулка рычага',new T.CylinderGeometry(.012,.012,.013,32),bronze,.018,sy+.105,.07);box(g,'Рычаг смесителя',.034,sy+.109,.07,.048,.009,.013,bronze,.003);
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
