// FORMA R38: targeted geometry refinements, no change to layout or circuit assignments.
export function refineVitrines(T,S,root){
 const bronze=new T.MeshStandardMaterial({color:0x9b7c58,metalness:.78,roughness:.36});
 const rubber=new T.MeshStandardMaterial({color:0x37332d,roughness:.85});
 const led=new T.MeshStandardMaterial({color:0xf0d4ad,emissive:0xffd5a5,emissiveIntensity:.75,roughness:.48});
 const edge=new T.MeshStandardMaterial({color:0xa6b7ad,metalness:.10,roughness:.22,transparent:true,opacity:.46,depthWrite:false});
 const glass=new T.MeshPhysicalMaterial({color:0xe9f0ed,metalness:0,roughness:.085,transmission:0,transparent:true,opacity:.17,depthWrite:false,ior:1.5,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:1.1});
 // Soft broad highlights remain legible even in the flat working sketch.
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;
 const cx=canvas.getContext('2d');const grad=cx.createLinearGradient(0,0,128,40);
 for(const [p,a] of [[0,0],[.12,.025],[.24,.13],[.34,.035],[.50,0],[.73,0],[.81,.065],[.87,.018],[1,0]])grad.addColorStop(p,'rgba(240,248,249,'+a+')');
 cx.fillStyle=grad;cx.fillRect(0,0,128,256);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const reflection=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.65,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 function box(p,name,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=!m.transparent;p.add(o);return o}
 function dims(o){o.geometry.computeBoundingBox();return o.geometry.boundingBox.getSize(new T.Vector3()).multiply(o.scale)}
 for(const m of S.modules.filter(m=>m.type==='vitrine'&&m.endVitrine)){
  let node;root.traverse(o=>{if(o.userData?.moduleId===m.id)node=o});if(!node||node.userData.formaVitrineR53)continue;
  const shelves=[],doors=[],remove=[];
  node.traverse(o=>{if(o===node)return;const n=o.name||'';
   if(o.isMesh&&/Стеклянная полка/.test(n))shelves.push(o);
   if(o.isMesh&&/Стекло витрины/.test(n)&&!/полк/i.test(n))doors.push(o);
   if(o.userData?.kitchenLightZone==='glass'||/LED за рамкой|Мягкая боковая засветка|засветка полки|Утопленный вертикальный профиль витрины|Подсветка содержимого витрины|Книга \/ декоративный альбом/.test(n))remove.push(o);
  });
  if(!shelves.length||!doors.length){console.warn('FORMA: vitrine geometry not recognized',m.id);continue;}
  for(const o of remove)o.removeFromParent();
  const w=m.w/1000,d=m.d/1000,h=m.h/1000;
  // Each panel is physically supported by four side-mounted shelf pins, not floating.
  for(const o of shelves){const s=dims(o);if(![s.x,s.y,s.z].every(Number.isFinite))continue;
    const shelfMat=glass.clone();shelfMat.opacity=.22;shelfMat.name='Прозрачное стекло полки · 8 мм';o.material=shelfMat;
    const x0=o.position.x,y=o.position.y,z0=o.position.z;
    for(const sign of [-1,1])for(const end of [-1,1]){
      const x=x0+sign*(s.x/2-.007),z=z0+end*(s.z/2-.037);
      box(node,'Полкодержатель · бронзовый корпус',x,y-s.y/2-.006,z,.020,.012,.020,bronze);
      box(node,'Полкодержатель · силиконовая прокладка',x,y-s.y/2-.0015,z,.016,.003,.018,rubber);
    }
    const e=box(node,'Полированная передняя кромка стеклянной полки',x0,y,z0+s.z/2-.0006,s.x,s.y,.0012,edge);e.renderOrder=3;
  }
  for(const o of doors){
    const s=dims(o);if(s.x<.03||s.y<.03||s.z<=0)continue;
    const old=o.geometry;o.geometry=new T.BoxGeometry(s.x/Math.abs(o.scale.x||1),s.y/Math.abs(o.scale.y||1),.006/Math.abs(o.scale.z||1));o.material=glass.clone();o.material.name='Стеклянная дверца · 6 мм · прозрачное полированное стекло';o.castShadow=false;o.receiveShadow=false;o.renderOrder=4;
    // Children inherit the original door rotation and move with the glass panel.
    const fx=Math.abs(o.scale.x||1),fy=Math.abs(o.scale.y||1),fz=Math.abs(o.scale.z||1);
    const overlay=new T.Mesh(new T.PlaneGeometry(s.x/fx,s.y/fy),reflection);overlay.name='Стекло · мягкий отражённый блик';overlay.position.z=.0035/fz;overlay.renderOrder=5;o.add(overlay);
    for(const k of [-1,1]){box(o,'Полированная кромка дверцы',k*(s.x/2-.001)/fx,0,.002/fz,.002/fx,s.y/fy,.003/fz,edge).renderOrder=5;box(o,'Полированная кромка дверцы',0,k*(s.y/2-.001)/fy,.002/fz,s.x/fx,.002/fy,.003/fz,edge).renderOrder=5}
  }
  // Existing on/off/dimmer binding recognizes the glass light zone.
  for(const sign of [-1,1]){
   const x=sign*(w/2-.029),z=-d/2+.028;
   box(node,'Вертикальный профиль LED · задний угол',x,h/2,z,.012,h-.040,.012,bronze);
   const line=box(node,'LED за рамкой · задняя вертикальная линия',x-sign*.002,h/2,z+.0065,.007,h-.048,.003,led.clone());line.userData.kitchenLightZone='glass';
   // One restrained practical fill per module, no additive wall wash.
   if(sign===1){const p=new T.PointLight(0xffdfbd,.20,.46,2);p.position.set(x-sign*.018,h/2,z+.05);p.userData.kitchenLightZone='glass';p.name='Мягкая подсветка витрины';node.add(p);}
  }
  node.userData.formaVitrineR53=true;
 }
}
export function refineHallConsole(T,parent){
 const g=parent.getObjectByName('Консоль · олива и дуб');if(!g||g.userData.formaConsoleR53)return;
 const drawers=g.children.filter(o=>/Ящик Push-to-open/.test(o.name));
 if(drawers.length!==2){console.warn('FORMA: console drawers not recognized');return}
 // Keep the approved outer envelope; align front planes and close the excess edge reveal.
 const sides=g.children.filter(o=>/Дубовая боковина/.test(o.name)),top=g.children.find(o=>/Дубовая столешница/.test(o.name)),bottom=g.children.find(o=>/Нижняя дубовая плита/.test(o.name));
 const faces=drawers.map(q=>q.children.find(o=>/Оливковый фасад/.test(o.name)));
 if(sides.length!==2||!top||!bottom||faces.some(o=>!o?.geometry))return;
 const size=o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox.getSize(new T.Vector3()).multiply(o.scale)};
 const inner=Math.abs(sides[1].position.x-sides[0].position.x)-(size(sides[0]).x+size(sides[1]).x)/2;
 const low=bottom.position.y+size(bottom).y/2,high=top.position.y-size(top).y/2;
 const gap=.003,fw=(inner-3*gap)/2,fh=high-low-2*gap;if(fw<.05||fh<.05)return;
 const sorted=drawers.map((q,i)=>({q,f:faces[i]})).sort((a,b)=>a.q.position.x-b.q.position.x);
 for(let i=0;i<2;i++){const {q,f}=sorted[i],s=size(f);q.position.x=(i===0?-1:1)*(fw+gap)/2;q.position.y=(low+high)/2;f.scale.x*=fw/s.x;f.scale.y*=fh/s.y;f.position.y=0;f.name='Оливковый фасад · равномерный зазор 3 мм';}
 // A recessed shadow rail makes the joinery intentional without leaving see-through holes.
 const dark=new T.MeshStandardMaterial({color:0x47483c,roughness:.85});
 const front=sorted[0].f,depth=size(front).z,rail=new T.Mesh(new T.BoxGeometry(inner,fh,.006),dark);rail.position.set(0,(low+high)/2,front.position.z-depth/2-.008);rail.name='Утопленная подложка за фасадами';g.add(rail);
 g.userData.formaConsoleR53=true;
}
export function refineSwitches(T,root){
 if(!root)return;
 root.traverse(g=>{
  if(!g.isGroup||!/^Электрика ·/.test(g.name))return;
  const keys=g.children.filter(o=>o.isMesh&&o.userData?.feKey);
  if(!keys.length)return;
  // Match physical key count and existing controls exactly. Make a single key read as one uninterrupted rocker.
  for(const o of keys){const k=o.userData.feKey;if(!o.geometry?.attributes?.position)continue;o.geometry.computeBoundingBox();const s=o.geometry.boundingBox.getSize(new T.Vector3());if(s.x<.01||s.y<.03||s.z<.001)continue;
   o.name=o.userData.r38MasterOff?'Мастер-клавиша · ВЫКЛ':'Цельная клавиша выключателя · '+(k.key+1);
   o.material=o.material.clone();o.material.roughness=.60;o.material.needsUpdate=true;
   // Narrow existing gaps, never invent/delete a circuit or key.
   o.scale.x*=s.x>.05?1.012:1.008;o.scale.y*=1.006;
  }
 });
}
