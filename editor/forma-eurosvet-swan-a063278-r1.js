// FORMA | Eurosvet Swan 50254/1 LED brass, a063278.
// Dimensions in metres. Ceiling mounting plane y=0, downwards is negative y.
// Reconstructed from manufacturer dimension drawing; minor internal dimensions estimated.
export const SWAN_SPEC=Object.freeze({brand:'Eurosvet',collection:'Swan',article:'50254/1 LED латунь',sku:'a063278',diameterMm:60,shadeMm:360,canopyMm:150,opticMm:250,minHeightMm:650,maxHeightMm:1200,kelvin:4000,lumen:355,watts:5,cri:93,dimmingVerified:false,source:'https://minimir.ru/catalog/interernoe-osveshchenie/podvesnye-svetilniki/podvesnoy-svetilnik-led-so-steklyannym-plafonom-50254-1-led-latun-a063278'});
export function buildSwan(T,{heightMm=1200,on=true,mobile=false,photometric=true}={}){
 const g=new T.Group();g.name='Eurosvet Swan · 50254/1 LED латунь';g.userData={...SWAN_SPEC};
 const n=mobile?32:64;
 const brass=new T.MeshStandardMaterial({color:0xb78a58,metalness:.94,roughness:.31});
 const dark=new T.MeshStandardMaterial({color:0x252423,roughness:.8});
 const glass=new T.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.045,transmission:1,ior:1.5,thickness:.0025,transparent:true,opacity:1,depthWrite:false,side:T.DoubleSide});
 const lens=new T.MeshPhysicalMaterial({color:0xfff6e8,roughness:.32,emissive:0xffead3,emissiveIntensity:on?2:0});
 function cylinder(name,r,h,y,mat){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,n),mat);m.name=name;m.position.y=y;m.castShadow=mat!==glass;m.receiveShadow=true;g.add(m);return m;}
 function ring(name,r,t,y,mat){const m=new T.Mesh(new T.TorusGeometry(r,t,8,n),mat);m.name=name;m.rotation.x=Math.PI/2;m.position.y=y;g.add(m);return m;}
 cylinder('Потолочная чашка Ø60 × 150',.03,.15,-.075,brass);
 cylinder('Ввод кабеля',.006,.012,-.155,brass);
 const body=new T.Group();body.name='Стеклянный плафон и COB';g.add(body);
 const profile=[[.030,-.36],[.030,-.25],[.030,-.16],[.029,-.12],[.024,-.085],[.020,-.065],[.021,-.045],[.026,-.018],[.029,0]];
 // Open-bottom glass shell, closed through wall thickness at both rims.
 const inner=profile.slice().reverse().map(([r,y])=>[r-.002,y]);
 const pts=[...profile,...inner,profile[0]].map(([r,y])=>new T.Vector2(r,y));
 const shade=new T.Mesh(new T.LatheGeometry(pts,n),glass);shade.name='Прозрачное стекло Ø60 × 360 · открытый низ';shade.renderOrder=3;body.add(shade);
 const move=m=>{body.add(m);return m};
 move(cylinder('Внутренняя латунная трубка 250 мм',.014,.25,-.125,brass));
 move(cylinder('Верхняя втулка',.008,.014,.006,brass));
 move(ring('Верхнее стеклодержательное кольцо',.029,.0015,-.018,brass));
 move(ring('Ободок оптики',.012,.0015,-.25,brass));
 const led=move(cylinder('COB · 4000 K',.010,.002,-.251,lens));
 const cable=cylinder('Чёрный регулируемый кабель',.0017,1,-.4,dark);
 let light=null,target=null;
 if(photometric){light=new T.SpotLight(0xffe9cf,on?355/Math.PI:0,4,.40,.45,2);light.color.setRGB(1,.82,.65); // approximate 4000K chromaticity; renderer-dependent
 light.position.set(0,-.253,0);target=new T.Object3D();target.position.set(0,-2,0);body.add(light,target);light.target=target;}
 function setHeight(mm){const h=Math.max(650,Math.min(1200,Number(mm)||1200))/1000;
 const top=-h+.36;body.position.y=top;const length=Math.max(.01,-.15-top);cable.scale.y=length;cable.position.y=(-.15+top)/2;g.userData.heightMm=Math.round(h*1000);return g;}
 function setPower(value){lens.emissiveIntensity=value?2:0;if(light)light.intensity=value?355/Math.PI:0;return g;}
 setHeight(heightMm);g.userData.on=!!on;
 return {group:g,setHeight,setPower,spec:SWAN_SPEC};
}
