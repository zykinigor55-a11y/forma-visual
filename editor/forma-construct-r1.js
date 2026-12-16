// FORMA CONSTRUCT R1 — wall-local metres; +Z faces room.
export function roundedPath(T,w,h,r,x=0,y=0,hole=false){
 r=Math.max(0,Math.min(r,w/2-.0001,h/2-.0001));
 const p=hole?new T.Path():new T.Shape(),a=w/2,b=h/2;
 const v=[];for(let k=0;k<4;k++){const cx=(k===0||k===3?1:-1)*(a-r),cy=(k<2?1:-1)*(b-r);for(let j=0;j<=16;j++){const t=k*Math.PI/2+j*Math.PI/32;v.push([x+cx+r*Math.cos(t),y+cy+r*Math.sin(t)]);}}
 if(hole)v.reverse();p.moveTo(...v[0]);for(const q of v.slice(1))p.lineTo(...q);p.closePath();return p;
}
export function wallGeometry(T,{width,height,depth,openingWidth,openingHeight,radius,openingX=0,openingY=0,wallX=0,wallY=0}){
 const values=[width,height,depth,openingWidth,openingHeight,radius,openingX,openingY,wallX,wallY];if(!values.every(Number.isFinite)||Math.min(width,height,depth,openingWidth,openingHeight)<=0||radius<0)throw Error('Некорректные размеры');
 if(Math.abs(openingX-wallX)+openingWidth/2>width/2-.01||Math.abs(openingY-wallY)+openingHeight/2>height/2-.01)throw Error('Ниша выходит за границы стены');
 const s=new T.Shape();s.moveTo(wallX-width/2,wallY-height/2);s.lineTo(wallX+width/2,wallY-height/2);s.lineTo(wallX+width/2,wallY+height/2);s.lineTo(wallX-width/2,wallY+height/2);s.closePath();
 s.holes.push(roundedPath(T,openingWidth,openingHeight,radius,openingX,openingY,true));
 return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1});
}
export function quantities(p){
 const r=Math.max(0,Math.min(p.radius,p.openingWidth/2,p.openingHeight/2)),area=p.openingWidth*p.openingHeight-(4-Math.PI)*r*r,perimeter=2*(p.openingWidth+p.openingHeight)-8*r+2*Math.PI*r;
 return {floor:p.width*p.depth,face:p.width*p.height-area,reveal:perimeter*p.depth,led:perimeter,opening:area};
}
export function buildNiche(T,p){
 const g=new T.Group();g.name='FORMA CONSTRUCT · ниша';
 const mat=new T.MeshStandardMaterial({color:p.color||0xc9beac,roughness:.87});
 const add=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
 add(wallGeometry(T,p),mat);
 const x=p.openingX||0,y=p.openingY||0,w=p.openingWidth,h=p.openingHeight,r=Math.min(p.radius,w/2-.0001,h/2-.0001);
 const back=new T.MeshStandardMaterial({color:p.backColor||0xd2c7b8,roughness:.83});
 add(new T.ExtrudeGeometry(roundedPath(T,w,h,r),{depth:.008,bevelEnabled:false}),back,x,y,0);
 if(p.led&&p.depth>.025){
 const inset=.014,iw=w-2*inset,ih=h-2*inset,ir=Math.max(.001,r-inset),rim=roundedPath(T,iw,ih,ir);
 rim.holes.push(roundedPath(T,iw-.009,ih-.009,Math.max(.001,ir-.0045),0,0,true));
 const color=new T.Color(p.temperature>=4500?0xfff4e5:p.temperature>=3500?0xffe1bd:p.temperature>=3000?0xffd6a5:0xffc28a);
 const ledMat=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2*p.power});
 const emitter=add(new T.ExtrudeGeometry(rim,{depth:.002,bevelEnabled:false}),ledMat,x,y,p.depth-.016);emitter.castShadow=false;
 // Soft indirect light on the recess back, driven by the same dimmer.
 for(let i=0;i<8;i++){const a=i*Math.PI/4,px=Math.cos(a)*(w/2-.045),py=Math.sin(a)*(h/2-.045);const l=new T.PointLight(color,1.2*p.power,.55,2);l.position.set(x+px,y+py,p.depth-.02);g.add(l);}
 }
 g.userData.spec={...p,...quantities(p)};return g;
}
