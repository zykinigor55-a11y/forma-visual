// FORMA 9950 · custom vanity. Metres, origin on finished south wall at floor.
export function buildBathVanity(T, parent, {oak,RoundedBoxGeometry,Reflector,portable=false}){
 const g=new T.Group();g.name='Санузел · FORMA радиусная тумба 900';g.position.set(3.30,0,7.535);g.rotation.y=Math.PI;parent.add(g);
 const W=.9,D=.42,R=.075,Y=.38,H=.45,top=.85;
 const wood=oak.clone();wood.name='Копчёный дуб · влагостойкая отделка';wood.roughness=.76;
 const dark=new T.MeshStandardMaterial({color:0x49382b,roughness:.83});
 const stone=new T.MeshStandardMaterial({color:0xe9e5db,roughness:.55});
 const ceramic=new T.MeshPhysicalMaterial({color:0xf5f3ed,roughness:.19,clearcoat:.32});
 const bronze=new T.MeshStandardMaterial({color:0x9a805c,metalness:.78,roughness:.35});
 const glow=new T.MeshStandardMaterial({color:0xffe6bf,emissive:0xffcb82,emissiveIntensity:0});
 function mesh(p,n,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
 function box(p,n,x,y,z,w,h,d,m,r=0){return mesh(p,n,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d),m,x,y,z);}
 // Rounded front corners, straight back against wall.
 function outline(w,d,r){const s=new T.Shape(),a=w/2;s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,-d+r);s.quadraticCurveTo(a,-d,a-r,-d);s.lineTo(-a+r,-d);s.quadraticCurveTo(-a,-d,-a,-d+r);s.closePath();return s;}
 function slab(n,w,d,r,y,h,m){const geo=new T.ExtrudeGeometry(outline(w,d,r),{depth:h,bevelEnabled:false,curveSegments:12});geo.rotateX(-Math.PI/2);return mesh(g,n,geo,m,0,y,0);}
 slab('Нижняя панель корпуса',W,D-.006,R,Y,.018,wood);
 box(g,'Задняя стенка',0,Y+H/2,.016,W-.028,H-.036,.018,dark);
 // Fixed rounded cheeks: curved shell with ribs spaced along actual curved front.
 const core=.375,straight=D-R;for(const sign of [-1,1]){
  box(g,'Неподвижная боковина',sign*(W/2-.012),Y+H/2,straight/2,.024,H-.026,straight,wood);
  const pts=[],uv=[],idx=[],steps=18;
  for(let i=0;i<=steps;i++){const a=i/steps*Math.PI/2,x=sign*(core+R*Math.cos(a)),z=straight+R*Math.sin(a);pts.push(x,Y+.012,z,x,Y+H-.012,z);uv.push(a*R/.3,0,a*R/.3,H/2.4);if(i<steps){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pts,3));gg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gg.setIndex(idx);gg.computeVertexNormals();const m=wood.clone();m.side=T.DoubleSide;mesh(g,'Радиусный неподвижный торец R75',gg,m);
  for(let i=0;i<=9;i++){const a=i/9*Math.PI/2;const rib=box(g,'Вертикальное рифление радиуса',sign*(core+(R+.0015)*Math.cos(a)),Y+H/2,straight+(R+.0015)*Math.sin(a),.007,H-.025,.004,wood,.0015);rib.rotation.y=sign*(Math.PI/2-a);}
 }
 const drawers=[];
 for(let i=0;i<2;i++){const dy=Y+.017+i*.218,dh=.211;const dr=new T.Group();dr.name=i?'Верхний ящик · П-образный обход сифона':'Нижний ящик · полотенца';g.add(dr);drawers.push(dr);
  box(dr,'Фасад · МДФ шпон',0,dy+dh/2,D-.012,.744,dh,.019,wood,.002);
  for(let k=0;k<52;k++){const x=-.364+k*.014;box(dr,'Фрезеровка фасада',x,dy+dh/2,D-.0015,.008,dh-.007,.003,wood,.001);}
  const by=dy+.015;for(const sign of [-1,1])box(dr,'Бок ящика',sign*.335,by+.066,.208,.014,.132,.32,dark);
  if(i===0){box(dr,'Дно ящика',0,by,.208,.66,.014,.32,dark);box(dr,'Задняя стенка ящика',0,by+.066,.053,.66,.132,.014,dark);}
  else{for(const sign of [-1,1]){box(dr,'Дно верхнего ящика',sign*.22,by,.208,.22,.014,.32,dark);box(dr,'Внутренний борт обхода сифона',sign*.115,by+.066,.208,.014,.132,.32,dark);}box(dr,'Перемычка перед сифоном',0,by,.348,.23,.014,.04,dark);}
 }
 // Actual inset opening in the counter. Final cutout follows manufacturer template.
 const counter=outline(W+.004,D+.002,R),cutout=new T.Path();cutout.moveTo(-.229,-.09);cutout.lineTo(-.229,-.339);cutout.lineTo(.229,-.339);cutout.lineTo(.229,-.09);cutout.closePath();counter.holes.push(cutout);const ctg=new T.ExtrudeGeometry(counter,{depth:.02,bevelEnabled:false,curveSegments:12});ctg.rotateX(-Math.PI/2);mesh(g,'Столешница · светлый камень · монтажный вырез предварительный',ctg,stone,0,top-.02,0);
 // Basin, open interior: parametric concentric rounded-rect rings, top rim and slope.
 const sinkW=.50,sinkD=.35,centerZ=.205,sy=top+.02; // Florentina Anita 500; overall height 120 mm, visible rim provisional
 function ring(w,d,r,n=48){const out=[];for(let i=0;i<n;i++){const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a);out.push([Math.sign(c)*(w/2-r)+r*c,Math.sign(s)*(d/2-r)+r*s]);}return out;}
 // Sample quadrant arcs with exact corner centres.
 function rr(w,d,r){const out=[];for(let q=0;q<4;q++){const cx=[1,-1,-1,1][q]*(w/2-r),cz=[1,1,-1,-1][q]*(d/2-r);for(let i=0;i<13;i++){const a=(q*Math.PI/2)+(i/12)*Math.PI/2;out.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]);}}return out;}
 const pos=[],ind=[];const layers=[[sinkW-.055,sinkD-.07,.035,sy-.12],[sinkW-.02,sinkD-.02,.022,top],[sinkW,sinkD,.014,sy],[sinkW-.065,sinkD-.12,.04,sy],[.31,.155,.035,sy-.09]];
 for(const [w,d,r,y] of layers)for(const [x,z] of rr(w,d,r))pos.push(x,y,z+centerZ);
 const count=52;for(let j=0;j<layers.length-1;j++)for(let i=0;i<count;i++){const a=j*count+i,b=j*count+(i+1)%count;ind.push(a,b,a+count,b,b+count,a+count);}const ci=pos.length/3;pos.push(0,sy-.09,centerZ);for(let i=0;i<count;i++)ind.push(ci,(layers.length-1)*count+i,(layers.length-1)*count+(i+1)%count);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ind);geo.computeVertexNormals();ceramic.side=T.DoubleSide;mesh(g,'Florentina Анита 500 · 10.150.00500.001 · габаритная модель',geo,ceramic);
 mesh(g,'Донный клапан',new T.CylinderGeometry(.019,.019,.003,32),bronze,0,sy-.088,centerZ);
 function pipe(n,points,r){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(g,n,new T.TubeGeometry(curve,24,r,12,false),bronze);}
 box(g,'Задняя площадка раковины',0,sy-.006,.07,.472,.012,.075,ceramic,.003);mesh(g,'Основание Sancos Etna SC9001BB',new T.CylinderGeometry(.023,.023,.005,32),bronze,0,sy+.002,.07);
 pipe('Sancos Etna SC9001BB · излив 125 мм',[[0,sy,.07],[0,sy+.104,.07],[0,sy+.115,.10],[0,sy+.105,.175],[0,sy+.091,.195]],.011);
 box(g,'Рычаг смесителя',.024,sy+.105,.07,.045,.008,.013,bronze,.003);
 const led=box(g,'LED под тумбой',0,Y-.003,D-.045,.69,.006,.008,glow,.002);led.castShadow=false;
 const light=new T.PointLight(0xffc98d,0,1.3,2);light.position.set(0,Y-.035,.27);g.add(light);
 // 800 × 1000 mirror, radius 70, true reflector when supported.
 function mirrorShape(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
 const mirrorY=1.61;mesh(g,'Задник зеркала · подсветка',new T.ShapeGeometry(mirrorShape(.83,1.03,.083)),glow,0,mirrorY,.019);
 const mg=new T.ShapeGeometry(mirrorShape(.80,1,.07));
 if(Reflector){const ref=new Reflector(mg,{clipBias:.003,textureWidth:portable?384:768,textureHeight:portable?512:960,color:0xbcbcbc});ref.name='Зеркало 800×1000';ref.position.set(0,mirrorY,.031);g.add(ref);}else mesh(g,'Зеркало 800×1000',mg,new T.MeshStandardMaterial({color:0xb9c0bf,metalness:1,roughness:.08}),0,mirrorY,.031);
 const ml=new T.PointLight(0xffdbad,0,1.4,2);ml.position.set(0,mirrorY,.14);g.add(ml);
 g.userData.setLight=(v)=>{glow.emissiveIntensity=1.8*v;light.intensity=2.2*v;ml.intensity=3.0*v;};
 g.userData.setDrawer=(i,open)=>{if(drawers[i])drawers[i].position.z=open?.25:0;};
 g.userData.dimensionsMm={width:900,depth:420,bodyHeight:450,bottom:380,worktopHeight:850,radius:75,drawerCount:2,mirror:[800,1000],basin:[500,350,120],basinSku:'Florentina 10.150.00500.001',tapSku:'Sancos SC9001BB',rimAboveCounter:20,status:'catalog envelope model, verify mounting template, overflow, trap and runners'};
 return g;
}
