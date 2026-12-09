// R38.16: shared exterior and decorative steam-fire preview, no changes to architectural openings.
export function createHouseExterior(T,scene,camera){
 const root=new T.Group();root.name='Единое окружение всех окон';scene.add(root);
 const ground=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshBasicMaterial({color:0x879472}));ground.rotation.x=-Math.PI/2;ground.position.set(4.975,-.20,4.975);root.add(ground);
 const mat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:T.BackSide,toneMapped:true});
 const ring=new T.Mesh(new T.CylinderGeometry(33,33,13,96,1,true),mat);ring.position.set(4.975,6.3,4.975);ring.visible=false;ring.renderOrder=-20;root.add(ring);
 new T.TextureLoader().load('./assets/panoramas/r197/Backdrop001-4k.webp',tex=>{tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.MirroredRepeatWrapping;tex.repeat.x=4;mat.map=tex;mat.needsUpdate=true;ring.visible=true;},undefined,()=>{});
 return {setEvening(on){mat.color.set(on?0x566785:0xffffff);ground.material.color.set(on?0x344452:0x879472)}};
}
export function createSteamFire(T,parent,{x,y,z,embedded=false}){
 const g=new T.Group();g.name='Паровой камин · декоративный Opti-myst';g.position.set(x,y,z);parent.add(g);
 const black=new T.MeshStandardMaterial({color:0x202124,roughness:.5,metalness:.25});
 function box(w,h,d,x,y,z,mat){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);g.add(o);return o}
 if(embedded){box(.64,.09,.27,0,-.045,0,black);box(.67,.004,.30,0,.001,0,black);box(.58,.002,.22,0,.004,0,new T.MeshStandardMaterial({color:0x0b0c0d,roughness:.9}));}else{box(.67,.045,.30,0,.0225,0,black);box(.58,.006,.22,0,.047,0,new T.MeshStandardMaterial({color:0x0b0c0d,roughness:.9}));}
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;const ctx=cv.getContext('2d');const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,opacity:.80});
 for(let i=0;i<3;i++){const o=new T.Mesh(new T.PlaneGeometry(.58,.23),mat);o.position.set(0,embedded?.119:.15,(i-1)*.045);o.renderOrder=10;g.add(o)}
 const light=new T.PointLight(0xffac55,.22,.75,2);light.position.set(0,.10,0);g.add(light);
 let last=-1,night=false;
 function tick(t){if(t-last<.12)return;last=t;ctx.clearRect(0,0,256,128);for(let i=0;i<20;i++){const a=i*12.7+6,hh=23+48*(.5+.5*Math.sin(i*2.7+t*2.1)),w=10+8*(.5+.5*Math.cos(i*1.4+t));const grad=ctx.createRadialGradient(a,116,1,a+Math.sin(t+i)*4,116-hh*.35,hh*.64);grad.addColorStop(0,'rgba(255,235,186,.8)');grad.addColorStop(.24,'rgba(255,165,66,.5)');grad.addColorStop(.68,'rgba(245,179,128,.15)');grad.addColorStop(1,'rgba(255,212,180,0)');ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(a,116-hh*.45,w,hh*.6,Math.sin(t+i)*.15,0,Math.PI*2);ctx.fill()}tex.needsUpdate=true;light.intensity=(night?.8:.25)*(1+.12*Math.sin(t*5));}
 tick(0);return {tick,setEvening(on){night=on;mat.opacity=on?.95:.70;}};
}
