// R38.107 · entry furniture in the existing 2220 x 1800 mm vestibule.
// Reuse the actual hall mirror and independent Leman K9 pouf geometry.
import {buildMirrorHall} from './forma-house9950-mirror-hall-r38-12.js?v=3837';
import {makeBathOak,bathOakUV} from './forma-house9950-bath-oak-r38104.js?v=38104';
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
 // Single tall composition, same FORMA artwork source and bronze frame as the bedroom.
 // North return: x=3.87..4.395 before the door casing, room-facing plane z=7.675.
 // Keep the west-wall electrical block (z=8.06, y=1.00) fully accessible.
 let disposed=false;
 const art=hallPainting(T,1,.400,1.800,()=>{if(!disposed)changed();});
 art.name='Прихожая · Слои времени · 400 × 1800 мм';
 art.position.set(4.13,1.55,7.680);art.rotation.y=0;root.add(art);
 // No local floor meshes: the original house-wide herringbone generator already
 // covers the vestibule and under the cabinet in the same continuous layout.
 root.userData.open=false;root.userData.setOpen=on=>{root.userData.open=!!on;doors[0].rotation.y=on?-Math.PI*.48:0;doors[1].rotation.y=on?Math.PI*.48:0;changed();};
 root.userData.setPower=v=>{v=Math.max(0,Math.min(1,v));led.emissiveIntensity=v*.9;shoeLight.intensity=v*.20;mirrorLight.intensity=v*.40;};
 root.userData.adoptSofa=hall.adoptSofa;root.userData.dispose=()=>{disposed=true;hall.dispose();art.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose();m.bumpMap?.dispose();m.dispose();}}});};
 root.userData.spec={id:'ENT-01',roomMm:[2220,1800],wardrobeMm:[880,550,2840],nicheMm:[Math.round(nw*1000),275],artworks:[{modelId:'forma-abstract-1',title:'Слои времени',widthMm:400,heightMm:1800,centerMm:1550,frame:'bronze 8 mm',wall:'north return'}],ceilingMm:2965,mirrorMm:[800,1900],poufMm:[440,440,440],source:'Original hall geometry, duplicated; original hall intact',floor:'Shared house herringbone oak 450 × 90 mm; no overlay',clearWidthMm:1535,doorSwingReview:true};
 return root;
}
