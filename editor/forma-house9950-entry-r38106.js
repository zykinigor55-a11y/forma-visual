// R38.106 · entry furniture in the existing 2220 x 1800 mm vestibule.
// Reuse the actual hall mirror and independent Leman K9 pouf geometry.
import {buildMirrorHall} from './forma-house9950-mirror-hall-r38-12.js?v=3837';
import {makeBathOak,bathOakUV} from './forma-house9950-bath-oak-r38104.js?v=38104';
import {bathStonePack} from './forma-house9950-bath-pbr-r38104.js?v=38104';
import {buildPainting,disposePainting} from './forma-zykina-art-v1.js';
import {painting as fallbackPainting} from './forma-house-styling-house9950-r38-23.js?v=3836-material-name';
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
 const mid=(front+back)/2;
 box(cabinet,'Цоколь утопленный',mid+.025,.04,zc,D-.05,.08,W-.02,shadow);
 for(const z of [z0+board/2,z1-board/2])box(cabinet,'Боковина шкафа',mid,H/2,z,D,H,board,lacquer);
 box(cabinet,'Задняя стенка',back-.006,H/2,zc,.012,H-.04,W-2*board,carcass);
 box(cabinet,'Дно шкафа',mid,.089,zc,D-.012,board,W-2*board,oak);
 box(cabinet,'Обувная ниша · задник',back-.018,.205,zc,.018,.216,W-2*board,oak);
 for(const z of [z0+board+.009,z1-board-.009])box(cabinet,'Обувная ниша · дубовой откос',mid,.205,z,D-.025,.216,.018,oak);
 box(cabinet,'Обувная ниша · верхняя полка',mid,.325,zc,D-.018,.025,W-2*board,oak);
 box(cabinet,'Ниша · дубовая видимая кромка',front-.001,.325,zc,.024,.026,W-.040,oak);
 box(cabinet,'Обувная ниша · скрытый LED',front+.07,.310,zc,.009,.003,W-.10,led);
 const shoeLight=new T.PointLight(0xffdfb5,0,.8,2);shoeLight.position.set(front+.10,.275,zc);cabinet.add(shoeLight);
 // Full-depth clothes compartment, upper shelf and two removable bottom shelves.
 for(const y of [.48,.67,2.18,H-.009])box(cabinet,'Внутренняя полка',mid,y,zc,D-.04,board,W-2*board,carcass);
 const rail=new T.Mesh(new T.CylinderGeometry(.013,.013,W-.075,32),bronze);rail.name='Штанга для одежды';rail.rotation.x=Math.PI/2;rail.position.set(mid,1.98,zc);cabinet.add(rail);
 for(const z of [z0+.045,z1-.045])box(cabinet,'Держатель штанги',mid,1.98,z,.045,.045,.018,bronze,.003);
 const doors=[],doorLo=.344,doorHi=H-.003,doorW=(W-.006)/2;
 for(const sign of [-1,1]){
  const pivot=new T.Group();pivot.name=sign<0?'Фасад левый · push-to-open':'Фасад правый · push-to-open';pivot.position.set(front+.009,doorLo,sign<0?z0+.0015:z1-.0015);cabinet.add(pivot);doors.push(pivot);
  box(pivot,'Матовый фасад greige',-.009,(doorHi-doorLo)/2,sign<0?doorW/2:-doorW/2,.020,doorHi-doorLo,doorW,lacquer,.0015);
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
 for(const o of hall.group.children.slice())if(o.name.startsWith('Eurosvet Swan')){o.removeFromParent();o.traverse(m=>{if(m.isMesh)m.geometry.dispose();});}
 for(const o of hall.group.children)if(o.name.startsWith('Зеркало'))o.position.y=1.30;
 const bench=hall.group.getObjectByName('Пуф Leman K9 · 440 × 440 × 440');
 if(bench)bench.position.x=.315;
 // Separate perimeter emitters sit behind the original frame; no solid luminous plate in front of glass.
 for(const z of [nc-.405,nc+.405])box(dressing,'Зеркало · боковая LED',5.923,1.30,z,.006,1.90,.006,led);
 for(const y of [.345,2.255])box(dressing,'Зеркало · горизонтальная LED',5.923,y,nc,.006,.006,.81,led);
 box(dressing,'Ниша · верхний скрытый LED',nFront+.045,2.312,nc,.008,.003,nw-.060,led);
 const mirrorLight=new T.PointLight(0xffdfba,0,1.4,2);mirrorLight.position.set(5.77,2.17,nc);dressing.add(mirrorLight);
 // Small gallery on the solid west return (x=3.87, z=7.675..8.355), above the switch level.
 // Keep original image proportions: fit uniformly in a 440 x 520 mm envelope.
 let disposed=false;const artRoots=[];
 const artMount=new T.Group();artMount.name='Прихожая · ZYKINA ART · две работы';root.add(artMount);
 for(const [id,y,index] of [[19,1.64,0],[2,2.24,1]]){
  const mount=new T.Group();mount.position.set(3.876,y,8.015);mount.rotation.y=Math.PI/2;artMount.add(mount);
  const place=art=>{if(disposed){if(art.userData.art)disposePainting(art);return;}const b=new T.Box3().setFromObject(art),size=b.getSize(new T.Vector3()),k=Math.min(.44/size.x,.52/size.y,1);art.scale.setScalar(k);mount.add(art);artRoots.push(art);changed();};
  buildPainting(T,{art:id,height:.50,frame:'bronze',frameWidth:.008,depth:.024,relief:.001}).then(place).catch(e=>{console.warn('Entry artwork '+id,e);if(!disposed)place(fallbackPainting(T,index,.40,.48,changed));});
 }
 // Durable entry floor, same warm stone family as the bath, independently laid on a 1200 x 600 grid.
 const floor=new T.MeshStandardMaterial({color:0xb9ae9d,roughness:.93});
 bathStonePack(T,portable).apply('Marble018',[floor],{roughness:1,normal:.20,color:0xc2b7a5});
 const grout=new T.MeshStandardMaterial({color:0xa69b8a,roughness:.95});
 box(root,'Подложка плитки прихожей',4.98,.0002,8.575,2.22,.0016,1.80,grout);
 for(let z=7.675;z<9.475-.0001;z+=.602)for(let x=3.87;x<6.09-.0001;x+=1.202){
  const w=Math.min(1.202,6.09-x),d=Math.min(.602,9.475-z);
  if(w<.003||d<.003)continue;
  const tile=box(root,'Керамогранит прихожей · шов 2 мм',x+w/2,.002,z+d/2,w-.002,.002,d-.002,floor);
  const p=tile.geometry.attributes.position,u=tile.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+tile.position.x)/1.2,(p.getZ(i)+tile.position.z)/1.2);u.needsUpdate=true;
 }
 root.userData.open=false;root.userData.setOpen=on=>{root.userData.open=!!on;doors[0].rotation.y=on?-Math.PI*.48:0;doors[1].rotation.y=on?Math.PI*.48:0;changed();};
 root.userData.setPower=v=>{v=Math.max(0,Math.min(1,v));led.emissiveIntensity=v*.9;shoeLight.intensity=v*.20;mirrorLight.intensity=v*.40;};
 root.userData.adoptSofa=hall.adoptSofa;root.userData.dispose=()=>{disposed=true;hall.dispose();for(const a of artRoots)if(a.userData.art)disposePainting(a);};
 root.userData.spec={id:'ENT-01',roomMm:[2220,1800],wardrobeMm:[880,550,2840],nicheMm:[Math.round(nw*1000),275],artworks:[19,2],ceilingMm:2965,mirrorMm:[800,1900],poufMm:[440,440,440],source:'Original hall geometry, duplicated; original hall intact',floor:'1200 x 600 warm stone',clearWidthMm:1535,doorSwingReview:true};
 return root;
}
