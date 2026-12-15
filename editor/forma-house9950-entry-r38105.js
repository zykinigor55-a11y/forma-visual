// R38.105 · entry furniture in the existing 2220 x 1800 mm vestibule.
// Reuse the actual hall mirror and independent Leman K9 pouf geometry.
import {buildMirrorHall} from './forma-house9950-mirror-hall-r38-12.js?v=3837';
import {makeBathOak,bathOakUV} from './forma-house9950-bath-oak-r38104.js?v=38104';
import {bathStonePack} from './forma-house9950-bath-pbr-r38104.js?v=38104';
export function buildEntry9950(T,parent,{Reflector,RoundedBoxGeometry,portable=false,changed=()=>{}}){
 const root=new T.Group();root.name='Прихожая · ENT-01';parent.add(root);
 const W=.88,D=.55,H=2.725,board=.018,front=5.52,back=6.07,z0=7.73,z1=z0+W,zc=(z0+z1)/2;
 const lacquer=new T.MeshStandardMaterial({color:0xbcb4a7,roughness:.76});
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
 const top=new T.Group();top.name='Верхняя подрезка под потолок';cabinet.add(top);const filler=box(top,'Добор в цвет фасадов',front+.009,H+.015,zc,.02,.030,W-.004,lacquer);
 root.userData.setHeight=y=>{const gap=Math.max(.001,y-H);filler.position.y=H+gap/2;filler.scale.y=gap/.030;};
 root.userData.setHeight(2.84);
 // Original hall model builder; remove the pendant fixtures only from this new instance.
 const hall=buildMirrorHall(T,root,{Reflector,RoundedBoxGeometry,mobile:portable});
 hall.group.name='Прихожая · оригинальное зеркало и пуф Leman K9 из холла';
 hall.group.position.set(6.068,0,9.045);hall.group.rotation.y=Math.PI;
 for(const o of hall.group.children.slice())if(o.name.startsWith('Eurosvet Swan')){o.removeFromParent();o.traverse(m=>{if(m.isMesh)m.geometry.dispose();});}
 // The existing mirror is kept at full original dimensions, mounted lower for full-length viewing.
 for(const o of hall.group.children)if(o.name.startsWith('Зеркало'))o.position.y=1.30;
 const bench=hall.group.getObjectByName('Пуф Leman K9 · 440 × 440 × 440');
 if(bench)bench.position.x=.275;
 const glow=box(root,'Зеркало · скрытая подсветка',6.052,1.30,9.045,.012,1.93,.83,led,.004);
 // Only a narrow border should be visible; place backing behind mirror frame.
 glow.position.x=6.066;
 const mirrorLight=new T.PointLight(0xffdfba,0,1.3,2);mirrorLight.position.set(5.96,1.40,9.045);root.add(mirrorLight);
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
 root.userData.adoptSofa=hall.adoptSofa;root.userData.dispose=hall.dispose;
 root.userData.spec={id:'ENT-01',roomMm:[2220,1800],wardrobeMm:[880,550,2725],mirrorMm:[800,1900],poufMm:[440,440,440],source:'Original hall geometry, duplicated; original hall intact',floor:'1200 x 600 warm stone',clearWidthMm:1650,doorSwingReview:true};
 return root;
}
