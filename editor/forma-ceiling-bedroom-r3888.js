import {fitCurtainNiche} from './forma-curtain-niche-shared-v1.js';
// FORMA CEILING R1. Concept geometry, not structural/MEP installation drawings.
export const TYPES={plaster:'Штукатурка',pvc:'Натяжной ПВХ',fabric:'Тканевый',gypsum:'Гипсокартон'};
export const PROFILES={flush:'Бесщелевой',shadow:'Теневой',floating:'Парящий LED',track:'Магнитный трек',linear:'Световая линия'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function normalize(raw={}){
 const c={type:'pvc',profile:'shadow',drop:140,gap:8,finish:'matte',color:'#f1eee8',niches:true,nicheWidth:235,nicheDepth:105,spots:false,duct:false,cables:true,access:true,engineering:false,...raw};
 if(!TYPES[c.type])c.type='pvc';if(!PROFILES[c.profile])c.profile='shadow';
 c.drop=clamp(Number(c.drop)||140,10,500);c.gap=clamp(Number(c.gap)||8,4,25);c.nicheWidth=clamp(Number(c.nicheWidth)||235,180,850);c.nicheDepth=clamp(Number(c.nicheDepth)||105,55,115);return c;
}
export function calculate(raw,soffit=3.105,hasNiches=true){
 const c=normalize(raw),warnings=[],base=c.type==='plaster'?12:c.type==='gypsum'?55:35;
 const reservations=[{name:'Система потолка',mm:base},{name:'Профиль',mm:c.profile==='floating'?65:c.profile==='track'?75:c.profile==='linear'?55:c.profile==='shadow'?45:base}];
 if(c.cables)reservations.push({name:'Кабельная трасса (резерв)',mm:40});
 if(c.spots)reservations.push({name:'Встраиваемый свет (пример)',mm:95});
 if(c.duct)reservations.push({name:'Воздуховод с монтажным резервом (пример)',mm:200});
 if(c.niches&&hasNiches)reservations.push({name:'Ниша CURTAIN006 + верхняя обшивка',mm:c.nicheDepth+25});
 let required=Math.max(...reservations.map(r=>r.mm)),drop=Math.max(c.drop,required);
 if(c.type==='plaster'&&(c.niches&&hasNiches||c.spots||c.duct||c.profile!=='flush'))warnings.push('Штукатурка сама по себе не скрывает коммуникации: показан комбинированный подвесной участок.');
 if(c.drop<required)warnings.push('Опуск увеличен под выбранные монтажные резервы.');
 if(c.duct&&!c.access)warnings.push('Предусмотрите доступ к обслуживаемому оборудованию.');
 return {config:c,required,drop,clear:soffit-drop/1000,reservations,warnings};
}
function mat(T,c){const m=new T.MeshPhysicalMaterial({color:c.color,roughness:c.type==='pvc'?(c.finish==='gloss'?.22:c.finish==='satin'?.53:.84):.93,metalness:0,clearcoat:c.type==='pvc'&&c.finish==='gloss'?.18:0,side:T.DoubleSide});
 if(c.type==='fabric'){m.sheen=.16;m.sheenRoughness=.9;}
 return m;}
function box(T,g,name,x,y,z,w,h,d,m){if(Math.min(w,h,d)<=.00001)return;const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
const inside=(r,x,z)=>x>r[0]-1e-8&&x<r[1]+1e-8&&z>r[2]-1e-8&&z<r[3]+1e-8;
export function buildCeiling(T,{parent,rooms,windows=[],soffit=3.105,config={}}){
 const out=calculate(config,soffit,windows.length>0),c=out.config,y=out.clear,g=new T.Group();g.name='FORMA CEILING R1';parent.add(g);
 const surface=mat(T,c),edgeMat=new T.MeshStandardMaterial({color:0x323234,roughness:.65}),rail=new T.MeshStandardMaterial({color:0xbfc0bd,metalness:.65,roughness:.44}),led=new T.MeshStandardMaterial({color:0xffe6be,emissive:0xffca82,emissiveIntensity:1.6}),engineering=new T.Group();engineering.name='Монтажное пространство · условная схема';g.add(engineering);engineering.visible=c.engineering;
 const cableMat=new T.MeshStandardMaterial({color:0x69717d,roughness:.85}),ductMat=new T.MeshStandardMaterial({color:0x9ca5ab,metalness:.45,roughness:.55}),wood=new T.MeshStandardMaterial({color:0xa98c68,roughness:.8});
 const gap=c.profile==='shadow'||c.profile==='floating'?c.gap/1000:0,depth=c.nicheDepth/1000;
 let area=0,perimeter=0,nicheCount=0;const warnings=[...out.warnings],nicheInfo=[];
 for(const room of rooms){
 const r=room.rect,holes=(room.holes||[]).map(h=>[...h]),niches=[];let cornerBack=null;
 if(c.niches)for(const w of windows.filter(w=>w.room===room.id)){
  const axis=w.side==='left'||w.side==='right'?'z':'x',lo=axis==='x'?r[0]:r[2],hi=axis==='x'?r[1]:r[3],length=w.fullWidth?hi-lo:Math.min(w.width+(w.extension??.30),hi-lo-.04);
  if(length<.1)continue;
  const fit=fitCurtainNiche({width:length-.06,nicheWidth:Math.max(c.nicheWidth/1000,w.nicheWidth??0),wallOffset:w.wallOffset??.06,sheerDepth:1,outerDepth:1,sideOffset:0},{sillProjection:w.sillProjection??.05,left:w.center-lo,right:hi-w.center});
  const center=w.fullWidth?(lo+hi)/2:w.center+fit.offset,W=Math.min(fit.z1,(axis==='x'?r[3]-r[2]:r[1]-r[0])*.45);let start=w.fullWidth?lo:Math.max(lo,center-fit.half),end=w.fullWidth?hi:Math.min(hi,center+fit.half);if(w.cornerRole==='back')end=hi;if(w.cornerRole==='right'&&cornerBack){start=cornerBack[3];end=Math.min(hi,w.cornerEnd??5.0);}
  let h=w.side==='back'?[start,end,r[2],r[2]+W]:w.side==='front'?[start,end,r[3]-W,r[3]]:w.side==='left'?[r[0],r[0]+W,start,end]:[r[1]-W,r[1],start,end];
  if(holes.some(q=>Math.min(h[1],q[1])-Math.max(h[0],q[0])>.001&&Math.min(h[3],q[3])-Math.max(h[2],q[2])>.001)){warnings.push('Ниша '+w.id+' пересекает проём; пропущена.');continue;}
  holes.push(h);niches.push({h,w,fit});if(w.cornerRole==='back')cornerBack=h;nicheCount++;nicheInfo.push({window:w.id,widthMm:Math.round(W*1000),lengthMm:Math.round((end-start)*1000),depthMm:c.nicheDepth,side:w.side,rect:[...h],cornerRole:w.cornerRole||null,fullWidth:!!w.fullWidth,fabricRect:w.fullWidth&&Number.isFinite(w.fabricStart)&&axis==='x'?[Math.max(start,w.fabricStart),end,h[2],h[3]]:null,sheerTrack:fit.sheerStart+fit.sheerDepth/2,outerTrack:fit.outerStart+fit.outerDepth/2,top:y+depth-.016});
 }
 const R=[r[0]+gap,r[1]-gap,r[2]+gap,r[3]-gap],xs=[...new Set([R[0],R[1],...holes.flatMap(h=>[clamp(h[0],R[0],R[1]),clamp(h[1],R[0],R[1])])])].sort((a,b)=>a-b),zs=[...new Set([R[2],R[3],...holes.flatMap(h=>[clamp(h[2],R[2],R[3]),clamp(h[3],R[2],R[3])])])].sort((a,b)=>a-b);
 const valid=(i,j)=>i>=0&&j>=0&&i<xs.length-1&&j<zs.length-1&&!holes.some(h=>inside(h,(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2));
 const P=[],U=[],I=[];
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++)if(valid(i,j)){
 const x=xs[i],X=xs[i+1],z=zs[j],Z=zs[j+1],idx=P.length/3;area+=(X-x)*(Z-z);for(const [a,b] of [[x,z],[X,z],[X,Z],[x,Z]]){P.push(a,y,b);U.push(a,b);}I.push(idx,idx+1,idx+2,idx,idx+2,idx+3);
 for(const [ok,x0,x1,z0,z1] of [[valid(i-1,j),x,x,z,Z],[valid(i+1,j),X,X,z,Z],[valid(i,j-1),x,X,z,z],[valid(i,j+1),x,X,Z,Z]])if(!ok){
 const length=Math.hypot(x1-x0,z1-z0);perimeter+=length;if(length<.002)continue;
 const lightCut=holes.some(h=>{const w=h[1]-h[0],d=h[3]-h[2];return Math.min(w,d)<.075&&inside(h,(x0+x1)/2,(z0+z1)/2)});if(lightCut)continue;
 // Slim black reveal at the membrane edge, hidden mounting rail above.
 if(gap){box(T,g,'Теневой профиль · видимый торец',(x0+x1)/2,y+.010,(z0+z1)/2,Math.max(.002,Math.abs(x1-x0)),.020,Math.max(.002,Math.abs(z1-z0)),edgeMat);
 // Opaque recessed flange closes the optical path while preserving the visible 8mm gap.
 const flange=box(T,g,'Теневой профиль · светозащитная полка',(x0+x1)/2,y+.023,(z0+z1)/2,Math.abs(x1-x0)<.00001?gap*2+.012:Math.abs(x1-x0)+.004,.003,Math.abs(z1-z0)<.00001?gap*2+.012:Math.abs(z1-z0)+.004,edgeMat);if(flange)flange.castShadow=true;}
 box(T,engineering,'Монтажный профиль',(x0+x1)/2,y+.024,(z0+z1)/2,Math.max(.016,Math.abs(x1-x0)),.030,Math.max(.016,Math.abs(z1-z0)),rail);
 if(c.profile==='floating')box(T,g,'Скрытый LED',(x0+x1)/2,y+.029,(z0+z1)/2,Math.max(.008,Math.abs(x1-x0)),.004,Math.max(.008,Math.abs(z1-z0)),led);
 }}
 if(P.length){const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(P,3));geom.setAttribute('uv',new T.Float32BufferAttribute(U,2));geom.setIndex(I);geom.computeVertexNormals();const mesh=new T.Mesh(geom,surface);mesh.name='Чистовой потолок · '+room.id;mesh.receiveShadow=true;mesh.castShadow=true;mesh.userData.ceilingSurface=true;g.add(mesh);}
 for(const {h,w,fit} of niches){
 const [x,X,z,Z]=h,midX=(x+X)/2,midZ=(z+Z)/2,lr=w.side==='left'||w.side==='right';
 box(T,g,'CURTAIN006 · верх ниши',midX,y+depth+.0125,midZ,X-x,.025,Z-z,surface);
 const face=w.side==='left'?X:w.side==='right'?x:w.side==='back'?Z:z;
 const rightCorner=niches.find(n=>n.w.cornerRole==='right');const faceEnd=w.cornerRole==='back'&&rightCorner?rightCorner.h[0]:X;box(T,g,'CURTAIN006 · вертикальная грань',lr?face:(x+faceEnd)/2,y+depth/2,lr?midZ:face,lr?.014:faceEnd-x,depth,lr?Z-z:.014,surface);
 for(const end of [-1,1])if(!(rightCorner&&w.cornerRole==='back'&&end===1)&&!(cornerBack&&w.cornerRole==='right'&&end===-1))box(T,g,'CURTAIN006 · торец',lr?midX:end<0?x:X,y+depth/2,lr?end<0?z:Z:midZ,lr?X-x:.014,depth,lr?.014:Z-z,surface);
 if(w.cornerRole&&cornerBack&&rightCorner)continue;
 for(const track of [fit.sheerStart+fit.sheerDepth/2,fit.outerStart+fit.outerDepth/2]){
 const at=w.side==='left'?x+track:w.side==='right'?X-track:w.side==='back'?z+track:Z-track;
 box(T,g,'CURTAIN006 · скрытый карниз',lr?at:midX,y+depth-.008,lr?midZ:at,lr?.022:X-x-.06,.016,lr?Z-z-.06:.022,rail);
 }
 }
 const cb=niches.find(n=>n.w.cornerRole==='back'),cr=niches.find(n=>n.w.cornerRole==='right');if(cb&&cr){const t=cb.fit.sheerStart+cb.fit.sheerDepth/2,xx=cb.h[1]-t,zz=cb.h[2]+t;const curve=new T.CurvePath();const R=.10,Y=y+depth-.008;curve.add(new T.LineCurve3(new T.Vector3(cb.h[0]+.03,Y,zz),new T.Vector3(xx-R,Y,zz)));curve.add(new T.QuadraticBezierCurve3(new T.Vector3(xx-R,Y,zz),new T.Vector3(xx,Y,zz),new T.Vector3(xx,Y,zz+R)));curve.add(new T.LineCurve3(new T.Vector3(xx,Y,zz+R),new T.Vector3(xx,Y,cr.h[3]-.03)));const railMesh=new T.Mesh(new T.TubeGeometry(curve,64,.009,8,false),rail);railMesh.name='CURTAIN006 · непрерывный угловой карниз';g.add(railMesh);}
 const cx=(r[0]+r[1])/2,cz=(r[2]+r[3])/2,span=Math.max(0,r[1]-r[0]-.4);
 // Concept routes are deliberately straight and local, not connected or engineered.
 if(c.cables&&span>.1)box(T,engineering,'Резерв кабельной трассы',cx,soffit-.025,cz-.13,span,.025,.025,cableMat);
 if(c.duct&&span>.1)box(T,engineering,'Резерв воздуховода 150×150',cx,soffit-.095,cz+.20,span,.15,.15,ductMat);
 if(c.spots&&!holes.some(h=>inside(h,cx,cz))){box(T,engineering,'Закладная светильника',cx,y+.042,cz,.20,.018,.20,wood);box(T,g,'Место светильника · без фотометрии',cx,y-.004,cz,.082,.008,.082,rail);}
 if((c.profile==='track'||c.profile==='linear')&&!holes.some(h=>inside(h,cx,cz))&&span>.1){
 const l=Math.min(span,1.8);box(T,g,c.profile==='track'?'Магнитный трек · пример':'Световая линия · пример',cx,y-.008,cz,l,.016,.028,c.profile==='track'?edgeMat:led);
 box(T,engineering,'Закладная трека',cx,y+.030,cz,l,.025,.08,wood);
 }
 if(c.access&&c.duct&&!holes.some(h=>inside(h,cx,cz+.4)))box(T,g,'Ревизионная панель · пример',cx,y-.001,cz+.4,.30,.003,.30,surface);
 }
 g.userData={...out,area,perimeter,nicheCount,nicheInfo,warnings,engineering:'Концептуальные резервы; проверка трасс, пересечений, электрики и монтажа специалистом обязательна'};
 return {group:g,engineering,stats:g.userData};
}
