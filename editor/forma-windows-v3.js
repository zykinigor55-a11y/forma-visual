// FORMA WINDOWS V3 — metres, X horizontal, Y up, +Z exterior.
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
export function outline(shape,w,h,archRise=h*.35){
 const l=-w/2,r=w/2;
 if(shape==='triangle')return [[l,0],[r,0],[0,h]];
 if(shape==='trapezoid')return [[l,0],[r,0],[r,h*.58],[l,h]];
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
 const p={width:1.8,height:1.5,shape:'rectangle',profile:'pvc',color:'#e5e3dc',columns:2,rows:1,v:[],h:[],opening:{},sill:true,sillDepth:.22,sillColor:'#45494d',sillSlope:6,glassChambers:2,previewOpen:false,...params};
 const poly=normalizeContour(p.contour||outline(p.shape,p.width,p.height,p.archRise)),b=bounds(poly),w=b.r-b.l,h=b.t-b.b;
 const alu=p.profile==='alu',depth=alu?.070:.082,face=alu?.048:.064,impost=alu?.055:.076;
 const group=new T.Group(),sashes=[],warnings=[];
 const mat=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const profile=mat(p.color,alu?.45:0,.31),gasket=mat('#25292c',0,.78),spacer=mat('#999d9d',.7,.28),metal=mat(p.sillColor,.65,.36),handle=mat(alu?'#adb1b1':p.color,.35,.35);
 const glass=new T.MeshPhysicalMaterial({color:'#dce9e8',metalness:0,roughness:.075,transmission:.92,ior:1.52,thickness:.012,transparent:true,opacity:1,side:T.DoubleSide,depthWrite:false});
 function shape(q){const s=new T.Shape();q.forEach((v,i)=>i?s.lineTo(...v):s.moveTo(...v));s.closePath();return s;}
 function extrude(parent,outer,inner,z,d,m,name){if(outer.length<3||area(outer)<EPS)return;const s=shape(outer);if(inner?.length>=3){const hole=new T.Path();[...inner].reverse().forEach((v,i)=>i?hole.lineTo(...v):hole.moveTo(...v));hole.closePath();s.holes.push(hole);}
 const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:1});g.translate(0,0,z);const obj=new T.Mesh(g,m);obj.name=name;obj.castShadow=m!==glass;obj.receiveShadow=true;parent.add(obj);return obj;}
 function ring(parent,q,width,z,d,m,name){const i=inset(q,width);if(i.length)extrude(parent,q,i,z,d,m,name);return i;}
 const inner=ring(group,poly,face,-depth/2,depth,profile,'Наружная рама');
 if(!inner.length)throw Error('Проём слишком мал для выбранного профиля.');
 const lip=inset(poly,.009);if(lip.length)ring(group,lip,face-.018,depth/2,.005,profile,'Лицевая ступень');
 ring(group,inner,.006,depth/2-.003,.008,gasket,'Уплотнитель рамы');
 const ib=bounds(inner),cuts=(arr,n)=>Array.from({length:Math.max(0,n-1)},(_,i)=>Math.max(.08,Math.min(.92,Number(arr[i]??((i+1)/n))))).sort((a,b)=>a-b);
 const vx=cuts(p.v,Math.max(1,Math.min(6,p.columns))).map(t=>ib.l+t*(ib.r-ib.l)),hy=cuts(p.h,Math.max(1,Math.min(4,p.rows))).map(t=>ib.b+t*(ib.t-ib.b));
 for(const x of vx)extrude(group,cell(inner,x-impost/2,x+impost/2,ib.b,ib.t),null,-depth/2,depth,profile,'Вертикальный импост');
 for(const y of hy)extrude(group,cell(inner,ib.l,ib.r,y-impost/2,y+impost/2),null,-depth/2,depth,profile,'Горизонтальный импост');
 const xs=[ib.l,...vx,ib.r],ys=[ib.b,...hy,ib.t];
 for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
 const q=cell(inner,xs[i]+(i?impost/2:0),xs[i+1]-(i<vx.length?impost/2:0),ys[j]+(j?impost/2:0),ys[j+1]-(j<hy.length?impost/2:0));if(q.length<3||area(q)<.003)continue;
 const id=i+':'+j,bb=bounds(q),canOpen=rectangular(q)&&bb.r-bb.l>.30&&bb.t-bb.b>.30,requested=p.opening[id]||'fixed',mode=canOpen?requested:'fixed';if(mode!==requested)warnings.push(id+' — нестандартная секция оставлена глухой');
 const moving=new T.Group(),pivot=new T.Group();group.add(pivot);pivot.add(moving);
 let gq=q;
 if(mode!=='fixed'){
 const outer=inset(q,.004);gq=ring(moving,outer,alu?.041:.052,-depth*.4,depth*.75,profile,'Рама створки');
 if(!gq.length)gq=outer;
 const right=mode==='right'||mode==='tiltRight',hx=right?bb.r:bb.l;
 const tilt=mode==='tilt';const px=tilt?0:hx,py=tilt?bb.b:0;
 pivot.position.set(px,py,-depth*.45);moving.position.set(-px,-py,depth*.45);
 if(p.previewOpen){if(tilt)pivot.rotation.x=-.15;else pivot.rotation.y=(right?-1:1)*.55;}
 const handleX=right?bb.l+.025:bb.r-.025,handleY=(bb.b+bb.t)/2;
 const knob=new T.Mesh(new T.BoxGeometry(.016,.095,.021),handle);knob.position.set(tilt?(bb.l+bb.r)/2:handleX,tilt?bb.t-.025:handleY,-depth*.65);moving.add(knob);knob.name='Ручка';
 }
 const gInner=ring(moving,gq,.013,-.020,.040,profile,'Штапик');if(!gInner.length)continue;
 ring(moving,gInner,.004,.019,.004,gasket,'Уплотнение стеклопакета');
 const panes=p.glassChambers===1?2:3,span=panes===2?.024:.040,step=(span-.004)/(panes-1);
 for(let k=0;k<panes;k++)extrude(moving,gInner,null,-span/2+k*step,.004,glass,'Стекло 4 мм');
 for(let k=0;k<panes-1;k++)ring(moving,gInner,.010,-span/2+k*step+.004,step-.004,spacer,'Дистанционная рамка');
 sashes.push({id,i,j,mode,canOpen,width:bb.r-bb.l,height:bb.t-bb.b});
 }
 // Folded sheet sill: horizontal bottom only; exterior is +Z.
 const flatBottom=poly.some((q,i)=>Math.abs(q[1]-b.b)<.0001&&Math.abs(poly[(i+1)%poly.length][1]-b.b)<.0001&&Math.abs(q[0]-poly[(i+1)%poly.length][0])>.10);
 if(p.sill&&flatBottom){
 const base=poly.filter(q=>Math.abs(q[1]-b.b)<.0001),l=Math.min(...base.map(q=>q[0]))-.025,r=Math.max(...base.map(q=>q[0]))+.025,z0=depth/2-.01,z1=z0+p.sillDepth,y0=b.b-.008,y1=y0-Math.tan(p.sillSlope*Math.PI/180)*p.sillDepth;
 const sheet=(a,b,c,d,name)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));geo.computeVertexNormals();const m=metal.clone();m.side=T.DoubleSide;const o=new T.Mesh(geo,m);o.name=name;group.add(o);};
 sheet([l,y0,z0],[r,y0,z0],[r,y1,z1],[l,y1,z1],'Отлив — наклонная полка');sheet([l,y0+.025,z0],[r,y0+.025,z0],[r,y0,z0],[l,y0,z0],'Монтажный загиб');sheet([l,y1,z1],[r,y1,z1],[r,y1-.022,z1],[l,y1-.022,z1],'Капельник');sheet([l,y1-.022,z1],[r,y1-.022,z1],[r,y1-.022,z1-.008],[l,y1-.022,z1-.008],'Подгиб капельника');
 for(const x of [l,r])sheet([x,y0,z0],[x,y0+.018,z0],[x,y1+.018,z1],[x,y1,z1],'Боковой бортик');
 }else if(p.sill)warnings.push('У проёма нет горизонтального низа: стандартный отлив не добавлен.');
 group.userData={windowV3:true,profile:p.profile,shape:classifyContour(poly),width:w,height:h,contour:poly,sashes,warnings,passport:{profile:p.profile,color:p.color,depthMm:depth*1000,glassChambers:p.glassChambers,sill:!!(p.sill&&flatBottom),sillColor:p.sillColor,sillDepthMm:p.sillDepth*1000,verticalImposts:vx.length,horizontalImposts:hy.length}};
 return group;
}
