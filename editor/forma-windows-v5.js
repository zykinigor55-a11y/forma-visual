// FORMA WINDOWS V4 — metres, X horizontal, Y up, +Z exterior.
// Convex planar opening contours; no mesh subtraction or automatic wall edits.
const EPS=1e-7;
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const area=p=>p.reduce((s,a,i)=>s+cross(a,p[(i+1)%p.length]),0)/2;
export function bounds(p){return {l:Math.min(...p.map(q=>q[0])),r:Math.max(...p.map(q=>q[0])),b:Math.min(...p.map(q=>q[1])),t:Math.max(...p.map(q=>q[1]))};}
function clean(p){return p.filter((q,i)=>Math.hypot(...sub(q,p[(i+p.length-1)%p.length]))>EPS);}
export function normalizeContour(points){
 let p=clean(points.map(q=>[Number(q[0]),Number(q[1])]));
 if(p.length<3||p.length>128||p.some(q=>q.some(v=>!Number.isFinite(v)))||Math.abs(area(p))<EPS)throw Error('Нужен замкнутый плоский контур из 3–128 точек.');
 if(area(p)<0)p.reverse();
 for(let i=0;i<p.length;i++)if(cross(sub(p[(i+1)%p.length],p[i]),sub(p[(i+2)%p.length],p[(i+1)%p.length]))<-EPS)throw Error('В V3 поддерживаются выпуклые контуры.');
 const b=bounds(p);return p.map(q=>[q[0]-(b.l+b.r)/2,q[1]-b.b]);
}
export function outline(shape,w,h,archRise=h*.35,left=h,right=h*.58){
 const l=-w/2,r=w/2;
 if(shape==='triangle')return [[l,0],[r,0],[0,h]];
 if(shape==='trapezoid')return [[l,0],[r,0],[r,Math.max(.2,right)],[l,Math.max(.2,left)]];
 if(shape==='circle')return Array.from({length:64},(_,i)=>[Math.cos(i*Math.PI/32)*w/2,h/2+Math.sin(i*Math.PI/32)*h/2]);
 if(shape==='arch'||shape==='semicircle'){
 const rise=shape==='semicircle'?h:Math.min(h*.75,archRise),spring=h-rise;
 return clean([[l,0],[r,0],...Array.from({length:41},(_,i)=>[Math.cos(i*Math.PI/40)*w/2,spring+Math.sin(i*Math.PI/40)*rise])]);
 }
 return [[l,0],[r,0],[r,h],[l,h]];
}
export function classifyContour(p){
 const b=bounds(p),w=b.r-b.l,h=b.t-b.b;
 if(p.length===3)return 'triangle';
 if(p.length===4){const rect=p.every((q,i)=>{const n=p[(i+1)%p.length];return Math.abs(q[0]-n[0])<w*.002||Math.abs(q[1]-n[1])<h*.002;});return rect?'rectangle':'trapezoid';}
 const base=p.filter(q=>Math.abs(q[1]-b.b)<h*.003);
 if(p.length>10&&base.length>=2)return 'arch';
 if(p.length>16&&base.length<2)return 'circle';
 return 'custom';
}
function clip(p,dist){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=dist(a),db=dist(b);if(da>=-EPS)out.push(a);if((da<-EPS&&db>EPS)||(da>EPS&&db<-EPS)){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return clean(out);}
function inset(p,d){let out=p.slice();for(let i=0;i<p.length&&out.length>=3;i++){const a=p[i],v=sub(p[(i+1)%p.length],a),len=Math.hypot(...v);if(len>EPS)out=clip(out,q=>cross(v,sub(q,a))/len-d);}return out.length>=3&&area(out)>EPS?out:[];}
function cell(p,l,r,b,t){return clip(clip(clip(clip(p,q=>q[0]-l),q=>r-q[0]),q=>q[1]-b),q=>t-q[1]);}
function rectangular(p){if(p.length!==4)return false;return p.every((q,i)=>{const n=p[(i+1)%4];return Math.abs(q[0]-n[0])<.0001||Math.abs(q[1]-n[1])<.0001;});}
export function buildWindow(T,params){
 const p={width:1.8,height:1.5,shape:'rectangle',profile:'pvc',color:'#e5e3dc',columns:2,rows:1,v:[],h:[],opening:{},sill:true,sillDepth:.22,sillColor:'#45494d',sillSlope:6,glassChambers:2,previewOpen:false,tiltPreview:false,selectedSection:null,impostWidth:null,...params};
 const poly=normalizeContour(p.contour||outline(p.shape,p.width,p.height,p.archRise,p.trapLeft??p.height,p.trapRight??p.height*.58)),b=bounds(poly),w=b.r-b.l,h=b.t-b.b;
 const alu=p.profile==='alu',depth=Math.max(.05,Math.min(.12,Number(p.profileDepth)||(alu?.070:.082))),face=Math.max(.035,Math.min(.105,Number(p.frameWidth)||(alu?.048:.064))),impost=Math.max(.045,Math.min(.12,Number(p.impostWidth)||(alu?.055:.076)));
 if(p.glassChambers===3&&depth<.078)throw Error('Для пакета 56 мм выберите профиль от 78 мм.');
 const group=new T.Group(),sashes=[],warnings=[];
 const mat=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const profile=mat(p.color,alu?.45:0,.31),gasket=mat('#25292c',0,.78),spacer=mat('#999d9d',.7,.28),metal=mat(p.sillColor,.65,.36),handle=mat(alu?'#adb1b1':p.color,.35,.35);
 const glass=new T.MeshPhysicalMaterial({color:'#f2faf8',metalness:0,roughness:.045,transmission:.98,ior:1.52,thickness:.004,transparent:false,side:T.FrontSide,envMapIntensity:1});
 const innerGlass=new T.MeshPhysicalMaterial({color:'#f3fbfa',metalness:0,roughness:.035,transparent:true,opacity:.065,ior:1.52,side:T.FrontSide,depthWrite:false});
 const thermal=mat('#34373a',0,.66), steel=mat('#92989a',.8,.3);
 const selectedMat=new T.LineBasicMaterial({color:'#e0bb7e',transparent:true,opacity:.9,depthTest:false});
 function shape(q){const s=new T.Shape();q.forEach((v,i)=>i?s.lineTo(...v):s.moveTo(...v));s.closePath();return s;}
 function extrude(parent,outer,inner,z,d,m,name){if(outer.length<3||area(outer)<EPS)return;const s=shape(outer);if(inner?.length>=3){const hole=new T.Path();[...inner].reverse().forEach((v,i)=>i?hole.lineTo(...v):hole.moveTo(...v));hole.closePath();s.holes.push(hole);}
 const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:1});g.translate(0,0,z);const obj=new T.Mesh(g,m);obj.name=name;obj.castShadow=m!==glass&&m!==innerGlass;obj.receiveShadow=m!==glass&&m!==innerGlass;parent.add(obj);return obj;}
 function ring(parent,q,width,z,d,m,name){const i=inset(q,width);if(i.length)extrude(parent,q,i,z,d,m,name);return i;}
 // Stepped profile, separate exterior and interior shells, recessed glazing rebate.
 function band(parent,q,from,to,z,d,m,name){const a=from?inset(q,from):q,b=inset(q,to);if(a.length&&b.length)extrude(parent,a,b,z,d,m,name);}
 function sectionProfile(parent,q,f,d,name){
  const e=alu?.003:.005,step=alu?.008:.012;
  band(parent,q,e,f-step,-d/2,d*.24,profile,name+' · внутренняя полка');
  band(parent,q,0,e+step,-d*.26,d*.52,profile,name+' · наружная стенка');
  band(parent,q,e+step,f-step,-d*.26,d*.52,alu?thermal:profile,name+' · '+(alu?'термовставка':'корпус'));
  band(parent,q,e,f,-d*.02,d*.22,profile,name+' · фальц');
  band(parent,q,e,f-step,d*.20,d*.29,profile,name+' · наружная полка');
  band(parent,q,0,e,d*.22,d*.24,profile,name+' · кромка');
  band(parent,q,f-step,f,d*.04,d*.11,gasket,name+' · контур уплотнения');
  band(parent,q,f-step-.003,f-step,d*.20,d*.12,profile,name+' · ступень');
  return inset(q,f);
 }
 const inner=sectionProfile(group,poly,face,depth,'Рама');
 if(!inner.length)throw Error('Проём слишком мал для выбранного профиля.');
 const ib=bounds(inner),cuts=(arr,n)=>Array.from({length:Math.max(0,n-1)},(_,i)=>Math.max(.08,Math.min(.92,Number(arr[i]??((i+1)/n))))).sort((a,b)=>a-b);
 const vx=cuts(p.v,Math.max(1,Math.min(6,p.columns))).map(t=>ib.l+t*(ib.r-ib.l)),hy=cuts(p.h,Math.max(1,Math.min(4,p.rows))).map(t=>ib.b+t*(ib.t-ib.b));
 for(const [a,l,r] of [[vx,ib.l,ib.r],[hy,ib.b,ib.t]]){const v=[l,...a,r];if(v.some((x,i)=>i>0&&x-v[i-1]<impost+.055))throw Error('Импосты слишком близко: увеличьте промежуток между секциями.');}
 function mullion(q,name){if(q.length<3)return;extrude(group,q,null,-depth*.43,depth*.86,profile,name+' · корпус');const a=inset(q,.004);if(a.length){extrude(group,a,null,depth*.43,.004,profile,name+' · лицевая планка');extrude(group,a,null,-depth*.43-.004,.004,profile,name+' · внутренняя планка');}}
 for(const x of vx)mullion(cell(inner,x-impost/2,x+impost/2,ib.b,ib.t),'Вертикальный импост');
 const spans=[ib.l,...vx,ib.r];
 for(const y of hy)for(let k=0;k<spans.length-1;k++)mullion(cell(inner,spans[k]+(k?impost/2:0),spans[k+1]-(k<vx.length?impost/2:0),y-impost/2,y+impost/2),'Горизонтальный импост');
 const xs=[ib.l,...vx,ib.r],ys=[ib.b,...hy,ib.t];
 for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
 const q=cell(inner,xs[i]+(i?impost/2:0),xs[i+1]-(i<vx.length?impost/2:0),ys[j]+(j?impost/2:0),ys[j+1]-(j<hy.length?impost/2:0));if(q.length<3||area(q)<.003)continue;
 const id=i+':'+j,bb=bounds(q),canOpen=rectangular(q)&&bb.r-bb.l>.30&&bb.t-bb.b>.30,requested=p.opening[id]||'fixed',mode=canOpen?requested:'fixed';if(mode!==requested)warnings.push(id+' — нестандартная секция оставлена глухой');
 const moving=new T.Group(),pivot=new T.Group();group.add(pivot);pivot.add(moving);pivot.userData.sectionId=id;moving.userData.sectionId=id;
 let gq=q;
 if(mode!=='fixed'){
 const outer=inset(q,.0035);gq=sectionProfile(moving,outer,Math.max(.035,Math.min(.09,Number(p.sashWidth)||(alu?.040:.052))),Math.max(depth*.78,(p.glassChambers===3?.072:.054)),'Створка');
 if(!gq.length)gq=outer;
 const right=mode==='right'||mode==='tiltRight',hx=right?bb.r:bb.l;
 const tilt=mode==='tilt'||(p.tiltPreview&&(mode==='tiltLeft'||mode==='tiltRight'));const px=tilt?0:hx,py=tilt?bb.b:0;
 pivot.position.set(px,py,-depth*.45);moving.position.set(-px,-py,depth*.45);
 if(p.previewOpen){if(tilt)pivot.rotation.x=-.15;else pivot.rotation.y=(right?-1:1)*.55;}
 const handleX=right?bb.l+.025:bb.r-.025,handleY=(bb.b+bb.t)/2;
 const hx2=tilt?(bb.l+bb.r)/2:handleX,hy2=tilt?bb.t-.025:handleY;
 const fitting=(geo,m,x,y,z,name)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.name=name;moving.add(o);return o;};
 fitting(new T.BoxGeometry(.029,.066,.008),handle,hx2,hy2,-depth*.43,'Розетка ручки');
 const stem=fitting(new T.CylinderGeometry(.008,.008,.036,12),handle,hx2,hy2,-depth*.67,'Ось ручки');stem.rotation.x=Math.PI/2;
 fitting(new T.BoxGeometry(.017,.103,.020),handle,hx2,hy2-.038,-depth*.93,'Ручка');
 for(const yy of [bb.b+.09,bb.t-.09]){const hinge=fitting(new T.CylinderGeometry(.009,.009,.045,12),handle,right?bb.r-.009:bb.l+.009,yy,-depth*.45,'Петля');hinge.rotation.z=tilt?Math.PI/2:0;}

 }
 const gInner=inset(gq,.014);if(!gInner.length)continue;
 band(moving,gq,0,.014,-(p.glassChambers===3?.035:.027),.009,profile,'Внутренний штапик');
 band(moving,gq,.002,.010,-(p.glassChambers===3?.026:.018),.004,profile,'Ступень штапика');
 band(moving,gq,.009,.015,-(p.glassChambers===3?.031:.023),.005,gasket,'Внутреннее уплотнение');
 band(moving,gq,0,.011,(p.glassChambers===3?.028:.020),.005,profile,'Наружный фальц');
 band(moving,gq,.009,.015,(p.glassChambers===3?.025:.017),.006,gasket,'Наружное уплотнение');
 const panes=Math.max(2,Math.min(4,Number(p.glassChambers)+1)),span=panes===2?.024:panes===3?.040:.056,step=(span-.004)/(panes-1);
 for(let k=0;k<panes;k++)extrude(moving,gInner,null,-span/2+k*step,.004,k===panes-1?glass:innerGlass,'Стекло 4 мм');
 for(let k=0;k<panes-1;k++)ring(moving,gInner,.010,-span/2+k*step+.004,step-.004,spacer,'Дистанционная рамка');
 if(p.selectedSection===id){const pts=[...q,q[0]].map(a=>new T.Vector3(a[0],a[1],depth/2+.008));const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),selectedMat);line.name='Выделенная секция';line.renderOrder=10;moving.add(line);}
 sashes.push({id,i,j,mode,canOpen,width:bb.r-bb.l,height:bb.t-bb.b});
 }
 // Folded sheet sill: horizontal bottom only; exterior is +Z.
 const flatBottom=poly.some((q,i)=>Math.abs(q[1]-b.b)<.0001&&Math.abs(poly[(i+1)%poly.length][1]-b.b)<.0001&&Math.abs(q[0]-poly[(i+1)%poly.length][0])>.10);
 if(p.sill&&flatBottom){
 const base=poly.filter(q=>Math.abs(q[1]-b.b)<.0001),l=Math.min(...base.map(q=>q[0]))-.025,r=Math.max(...base.map(q=>q[0]))+.025,z0=depth/2-.01,z1=z0+p.sillDepth,y0=b.b-.008,y1=y0-Math.tan(p.sillSlope*Math.PI/180)*p.sillDepth;
 // Each fold is a 0.7-mm solid sheet, including edge thickness.
 const sheet=(a,b,c,d,name)=>{const va=new T.Vector3(...a),vb=new T.Vector3(...b),vc=new T.Vector3(...c),n=vb.clone().sub(va).cross(vc.clone().sub(va)).normalize().multiplyScalar(.0007),v=[a,b,c,d].map(q=>new T.Vector3(...q)),back=v.map(q=>q.clone().sub(n));const verts=[...v,...back].flatMap(q=>q.toArray()),geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);const flat=geo.toNonIndexed();geo.dispose();flat.computeVertexNormals();const o=new T.Mesh(flat,metal);o.name=name;o.castShadow=true;o.receiveShadow=true;group.add(o);};
 sheet([l,y0,z0],[r,y0,z0],[r,y1,z1],[l,y1,z1],'Отлив — наклонная полка');sheet([l,y0+.025,z0],[r,y0+.025,z0],[r,y0,z0],[l,y0,z0],'Монтажный загиб');sheet([l,y1,z1],[r,y1,z1],[r,y1-.022,z1],[l,y1-.022,z1],'Капельник');sheet([l,y1-.022,z1],[r,y1-.022,z1],[r,y1-.022,z1-.008],[l,y1-.022,z1-.008],'Подгиб капельника');
 for(const x of [l,r])sheet([x,y0,z0],[x,y0+.018,z0],[x,y1+.018,z1],[x,y1,z1],'Боковой бортик');
 }else if(p.sill)warnings.push('У проёма нет горизонтального низа: стандартный отлив не добавлен.');
 group.userData={windowV4:true,profile:p.profile,shape:classifyContour(poly),width:w,height:h,contour:poly,sashes,warnings,passport:{profile:p.profile,color:p.color,depthMm:depth*1000,glassChambers:p.glassChambers,sill:!!(p.sill&&flatBottom),sillColor:p.sillColor,sillDepthMm:p.sillDepth*1000,verticalImposts:vx.length,horizontalImposts:hy.length,impostWidthMm:impost*1000,glassThicknessMm:p.glassChambers===1?24:p.glassChambers===3?56:40,sillSheetMm:.7}};
 return group;
}
