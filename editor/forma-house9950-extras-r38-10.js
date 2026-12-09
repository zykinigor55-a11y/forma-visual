// R38.10: working clock and independent lighting circuits for FORMA house 9950.
// All coordinates metres; locations are conceptual pending site verification.
export function buildClock(T,parent,oak){
 const g=new T.Group();g.name='FORMA · часы двойное бронзовое кольцо';g.position.set(3.96,1.89,.50);parent.add(g);
 const bronze=new T.MeshStandardMaterial({color:0xb38a5e,metalness:.93,roughness:.36});
 function mesh(p,n,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.name=n;m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m;}
 function cyl(p,n,r,h,x,y,z,mat=bronze){return mesh(p,n,new T.CylinderGeometry(r,r,h,40),mat,x,y,z)}
 // Two thin rings inclined in depth, meet at the upper and lower wooden supports.
 for(const sign of [-1,1]){const pts=[];for(let i=0;i<96;i++){const a=i/96*2*Math.PI;pts.push(new T.Vector3(.205*Math.sin(a),.205*Math.cos(a),.062+sign*.026*Math.sin(a)));}const path=new T.CatmullRomCurve3(pts,true);mesh(g,'Бронзовое кольцо',new T.TubeGeometry(path,96,.0022,8,true),bronze);}
 cyl(g,'Вертикальная бронзовая ось',.0028,.54,0,0,.062);
 for(const sign of [-1,1])mesh(g,'Дубовый держатель кольца',new T.BoxGeometry(.061,.026,.046),oak,0,sign*.205,.062);
 const hub=cyl(g,'Корпус часового механизма',.046,.028,0,0,.076);hub.rotation.x=Math.PI/2;
 function hand(name,len,w,depth){const p=new T.Group();p.name=name;p.position.z=depth;g.add(p);
 const shape=new T.Shape();shape.moveTo(-w*.54,-.038);shape.quadraticCurveTo(-w*.65,-.048,0,-.049);shape.quadraticCurveTo(w*.65,-.048,w*.54,-.038);shape.lineTo(w*.36,.025);shape.lineTo(.0015,len);shape.quadraticCurveTo(0,len+.002,-.0015,len);shape.lineTo(-w*.36,.025);shape.closePath();
 const hole=new T.Path();hole.moveTo(-.002,.048);hole.lineTo(-.001,len*.79);hole.lineTo(.001,len*.79);hole.lineTo(.002,.048);hole.closePath();shape.holes.push(hole);
 const geo=new T.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:true,bevelSize:.0007,bevelThickness:.0007,bevelSegments:2});const uv=geo.attributes.uv,P=geo.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,P.getY(i)/.27+.25,P.getX(i)/.12+.5);uv.needsUpdate=true;
 mesh(p,name,geo,oak);return p}
 const hour=hand('Часовая стрелка · дуб',.115,.019,.095),minute=hand('Минутная стрелка · дуб',.175,.017,.106);
 const pin=cyl(g,'Бронзовая ось стрелок',.005,.014,0,0,.12);pin.rotation.x=Math.PI/2;
 let last=-1;function tick(){const d=new Date();const t=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();if(t===last)return;last=t;hour.rotation.z=-2*Math.PI*t/43200;minute.rotation.z=-2*Math.PI*t/3600;}tick();return {group:g,tick};
}
export function buildExtraLights(T,ground,upper,stair,{mobile=false}={}){
 const entries=[],bronze=new T.MeshStandardMaterial({color:0xa98b65,metalness:.85,roughness:.4}),white=new T.MeshStandardMaterial({color:0xe9e5db,roughness:.65});
 function fixture(parent,id,name,x,y,z,kind,watts,rotation=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);g.rotation.y=rotation;parent.add(g);
 const m=new T.MeshStandardMaterial({color:0xfff1de,emissive:0xffe1b5,emissiveIntensity:0,roughness:.45});
 const geo=kind==='bar'?new T.BoxGeometry(.45,.032,.055):new T.CylinderGeometry(.085,.085,.035,32);
 const body=new T.Mesh(geo,kind==='bar'?bronze:white);g.add(body);
 const face=new T.Mesh(kind==='bar'?new T.BoxGeometry(.43,.025,.004):new T.CylinderGeometry(.075,.075,.004,32),m);if(kind==='bar')face.position.z=.029;else face.position.y=-.019;g.add(face);
 const light=new T.PointLight(0xffe3c3,0,kind==='bar'?2.4:3.8,2);light.position.set(0,-.10,kind==='bar'?.12:0);light.castShadow=false;g.add(light);
 entries.push({id,g,m,light,nominal:watts,x,y,z});}
 fixture(ground,'bathMain','Санузел · потолочный свет',2.75,3.075,6.35,'disc',24);
 fixture(ground,'bathMirror','Санузел · линейный свет у зеркала',3.975,1.95,5.70,'bar',9,-Math.PI/2);
 // Stair wall lighting avoids the stair opening and the existing concrete beam.
 fixture(stair,'stairMain','Лестница · нижний настенный свет',.49,2.65,5.65,'bar',15,Math.PI/2);
 fixture(stair,'stairMain','Лестница · верхний настенный свет',.49,4.35,5.65,'bar',15,Math.PI/2);
 fixture(ground,'outside','Терраса · наружный свет',5.82,2.35,-.037,'bar',16,Math.PI);
 function apply(values){for(const x of entries){const v=Math.max(0,Math.min(1,(Number(values[x.id])||0)/100));x.m.emissiveIntensity=1.8*v;x.light.intensity=x.nominal*v;x.light.visible=v>0;}}
 const spec=()=>entries.map(({id,g,x,y,z})=>({zone:id,model:g.name,positionMm:[Math.round(x*1000),Math.round(z*1000)],heightMm:Math.round(y*1000),provisional:true}));
 return {apply,spec};
}
export function bindKitchenLights(T,root){
 const records=[],seen=new Set(),work=[];
 root.traverse(o=>{const key=o.userData.kitchenLightZone;
 const zone=key==='work'?'kitchenWork':key==='glass'?'kitchenGlass':/LED за рамкой|Мягкая боковая засветка/.test(o.name)?'kitchenGlass':null;
 if(!zone)return;if(o.isLight)records.push({zone,o,base:o.intensity,type:'light'});
 if(o.isMesh){for(const m of [].concat(o.material||[])){if(seen.has(m))continue;seen.add(m);if(m.emissiveIntensity>0)records.push({zone,o:m,base:m.emissiveIntensity,type:'emission'});else if(m.transparent&&/засветка/.test(o.name))records.push({zone,o:m,base:m.opacity,type:'opacity'});}if(key==='work')work.push(o);}
 });
 // Linear worktop strips originally had only emissive meshes; add limited actual fill lights.
 if(!records.some(r=>r.zone==='kitchenWork'&&r.type==='light'))for(const o of work.filter((o,i)=>i%Math.max(1,Math.ceil(work.length/3))===0).slice(0,3)){const p=new T.PointLight(0xffe0b3,4,1.4,2);p.position.copy(o.position);p.position.y-=.03;o.parent.add(p);records.push({zone:'kitchenWork',o:p,base:4,type:'light'});}
 function apply(values){for(const r of records){const v=Math.max(0,Math.min(1,(Number(values[r.zone])||0)/100));if(r.type==='light'){r.o.intensity=r.base*v;r.o.visible=v>0;}else if(r.type==='emission')r.o.emissiveIntensity=r.base*v;else r.o.opacity=r.base*v;}}
 return {apply};
}
