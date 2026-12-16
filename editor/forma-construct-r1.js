// FORMA CONSTRUCT R1 — wall-local metres; +Z faces room.
export function roundedPath(T,w,h,r,x=0,y=0,hole=false){
 r=Math.max(0,Math.min(r,w/2-.0001,h/2-.0001));
 const p=hole?new T.Path():new T.Shape(),a=w/2,b=h/2;
 const v=[];for(let k=0;k<4;k++){const cx=(k===0||k===3?1:-1)*(a-r),cy=(k<2?1:-1)*(b-r);for(let j=0;j<=16;j++){const t=k*Math.PI/2+j*Math.PI/32;v.push([x+cx+r*Math.cos(t),y+cy+r*Math.sin(t)]);}}
 const pts=v.filter((q,i)=>!i||Math.hypot(q[0]-v[i-1][0],q[1]-v[i-1][1])>1e-10);if(pts.length>1&&Math.hypot(pts[0][0]-pts.at(-1)[0],pts[0][1]-pts.at(-1)[1])<1e-10)pts.pop();if(hole)pts.reverse();p.moveTo(...pts[0]);for(const q of pts.slice(1))p.lineTo(...q);p.closePath();return p;
}
export function wallGeometry(T,{width,height,depth,openingWidth,openingHeight,radius,openingX=0,openingY=0,wallX=0,wallY=0,edgeRadius=.018}){
 const values=[width,height,depth,openingWidth,openingHeight,radius,openingX,openingY,wallX,wallY,edgeRadius];if(!values.every(Number.isFinite)||Math.min(width,height,depth,openingWidth,openingHeight)<=0||radius<0||edgeRadius<0)throw Error('Некорректные размеры');
 if(Math.abs(openingX-wallX)+openingWidth/2>width/2-.01||Math.abs(openingY-wallY)+openingHeight/2>height/2-.01)throw Error('Ниша выходит за границы стены');
 const s=new T.Shape();s.moveTo(wallX-width/2,wallY-height/2);s.lineTo(wallX+width/2,wallY-height/2);s.lineTo(wallX+width/2,wallY+height/2);s.lineTo(wallX-width/2,wallY+height/2);s.closePath();
 s.holes.push(roundedPath(T,openingWidth,openingHeight,radius,openingX,openingY,true));
 const er=Math.max(0,Math.min(edgeRadius,depth-.001,radius-.001,openingWidth/2-.001,openingHeight/2-.001));
 if(er<.0005)return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1});
 // One continuous wall mesh: front face, tangential rounded reveal and back.
 const P=[],N=[],I=[];const add=(x,y,z,nx,ny,nz)=>{P.push(x,y,z);N.push(nx,ny,nz);return P.length/3-1};
 function cap(shape,z,front){const g=new T.ShapeGeometry(shape),p=g.attributes.position,ind=g.index,base=P.length/3;
 for(let i=0;i<p.count;i++)add(p.getX(i),p.getY(i),z,0,0,front?1:-1);
 for(let i=0;i<ind.count;i+=3){const a=base+ind.getX(i),b=base+ind.getX(i+1),c=base+ind.getX(i+2);I.push(a,front?b:c,front?c:b);}g.dispose();}
 cap(s,depth,true);
 const back=new T.Shape();back.moveTo(wallX-width/2,wallY-height/2);back.lineTo(wallX+width/2,wallY-height/2);back.lineTo(wallX+width/2,wallY+height/2);back.lineTo(wallX-width/2,wallY+height/2);back.closePath();
 back.holes.push(roundedPath(T,openingWidth-2*er,openingHeight-2*er,radius-er,openingX,openingY,true));cap(back,0,false);
 const corners=[[wallX-width/2,wallY-height/2],[wallX+width/2,wallY-height/2],[wallX+width/2,wallY+height/2],[wallX-width/2,wallY+height/2]];
 for(let j=0;j<4;j++){const a=corners[j],b=corners[(j+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=dy/l,ny=-dx/l,k=P.length/3;
 add(...a,0,nx,ny,0);add(...b,0,nx,ny,0);add(...b,depth,nx,ny,0);add(...a,depth,nx,ny,0);I.push(k,k+1,k+2,k,k+2,k+3);}
 const loop=d=>{const v=roundedPath(T,openingWidth-2*d,openingHeight-2*d,radius-d,openingX,openingY).getPoints();if(v[0].distanceToSquared(v[v.length-1])<1e-16)v.pop();return v;};
 const profile=[];for(let k=0;k<=8;k++){const t=k*Math.PI/16;profile.push([er*Math.sin(t),depth-er*(1-Math.cos(t)),t]);}profile.push([er,0,Math.PI/2]);
 const base=P.length/3,count=loop(0).length;
 for(const [d,z,t] of profile){const v=loop(d);if(v.length!==count)throw Error('Некорректный контур откоса');for(let j=0;j<count;j++){const a=v[(j+count-1)%count],b=v[(j+1)%count],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;add(v[j].x,v[j].y,z,-dy/l*Math.sin(t),dx/l*Math.sin(t),Math.cos(t));}}
 for(let k=0;k<profile.length-1;k++)for(let j=0;j<count;j++){const a=base+k*count+j,b=base+k*count+(j+1)%count;I.push(a,b,b+count,a,b+count,a+count);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));geo.setIndex(I);geo.computeBoundingSphere();return geo;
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
 const er=Math.max(0,Math.min(p.edgeRadius??.018,p.depth-.001,r-.001,w/2-.001,h/2-.001));
 const inset=er+.025,iw=w-2*inset,ih=h-2*inset;if(Math.min(iw,ih)<.025){g.userData.spec={...p,...quantities(p)};return g;}
 const ir=Math.max(0,r-inset),rim=roundedPath(T,iw,ih,ir);
 rim.holes.push(roundedPath(T,iw-.009,ih-.009,Math.max(0,ir-.0045),0,0,true));
 const color=new T.Color(p.temperature>=4500?0xfff4e5:p.temperature>=3500?0xffe1bd:p.temperature>=3000?0xffd6a5:0xffc28a);
 const ledMat=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2*p.power});
 const emitter=add(new T.ExtrudeGeometry(rim,{depth:.002,bevelEnabled:false}),ledMat,x,y,.009);emitter.castShadow=false;
 // The emitter is behind an inset floating panel, not a raised frame on the wall.
 const coverInset=er+.017,cw=w-2*coverInset,ch=h-2*coverInset,cr=Math.max(0,r-coverInset);
 add(new T.ExtrudeGeometry(roundedPath(T,cw,ch,cr),{depth:.008,bevelEnabled:false}),back,x,y,.016);
 // Soft indirect light on the recess back, driven by the same dimmer.
 const points=roundedPath(T,w-2*(er+.010),h-2*(er+.010),Math.max(0,r-er-.010)).getSpacedPoints(20);for(let i=0;i<20;i++){const q=points[i],l=new T.PointLight(color,.16*p.power,.22,2);l.position.set(x+q.x,y+q.y,.015);g.add(l);}
 }
 g.userData.spec={...p,...quantities(p)};return g;
}
