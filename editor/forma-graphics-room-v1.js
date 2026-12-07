/* WALK 09: bind existing wall triangles to per-room charts without moving vertices. */
(function(){
'use strict';
function splitWalls(T,group,rs,inside){
 const shell=group.getObjectByName('INTERIOR_WALL_UNION');if(!shell||shell.geometry.index)return {count:0,unmapped:0};
 const g=shell.geometry,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),edges=[];
 for(const r of rs)for(let i=0;i<r.poly.length;i++){const a=r.poly[i],b=r.poly[(i+1)%r.poly.length],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<.001)continue;let nx=-dz/L,nz=dx/L;if(!inside({x:(a.x+b.x)/2+nx*.06,z:(a.z+b.z)/2+nz*.06},r.poly)){nx=-nx;nz=-nz}edges.push({r,i,a,dx,dz,L,nx,nz})}
 const sets=new Map(),rest=[];for(let i=0;i<p.count;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3, nx=n.getX(i),nz=n.getZ(i);let chosen=null,best=.24;if(Math.abs(n.getY(i))<.1)for(const e of edges){const qx=x-e.a.x,qz=z-e.a.z,u=(qx*e.dx+qz*e.dz)/(e.L*e.L),dist=Math.abs(qx*e.nx+qz*e.nz);if(u<-.015||u>1.015||y<-.01||y>e.r.height+.02||nx*e.nx+nz*e.nz<.95||dist>=best)continue;if(!inside({x:x+nx*.27,z:z+nz*.27},e.r.poly))continue;best=dist;chosen=e}
 if(!chosen){rest.push(i);continue}const k=chosen.r.key+'|wall-'+chosen.i;if(!sets.has(k))sets.set(k,{e:chosen,ids:[]});sets.get(k).ids.push(i)}
 function geometry(ids){const pp=[],nn=[],tt=[];for(const i of ids)for(let j=i;j<i+3;j++){pp.push(p.getX(j),p.getY(j),p.getZ(j));nn.push(n.getX(j),n.getY(j),n.getZ(j));if(uv)tt.push(uv.getX(j),uv.getY(j))}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pp,3));q.setAttribute('normal',new T.Float32BufferAttribute(nn,3));if(uv)q.setAttribute('uv',new T.Float32BufferAttribute(tt,2));return q}
 for(const {e,ids} of sets.values()){const m=new T.Mesh(geometry(ids),shell.material);m.name='FORMA_WALL_CHART';m.userData.labRoomKey=e.r.key;m.userData.labSurfaceSide='wall-'+e.i;m.castShadow=m.receiveShadow=true;group.add(m)}
 shell.geometry=geometry(rest);g.dispose();return {count:sets.size,unmapped:rest.length,triangles:rest.length+[...sets.values()].reduce((a,v)=>a+v.ids.length,0)}
}
function decorate(T,group,r,sofa,rounded,inside){
 if(!r||!sofa)return null;const root=new T.Group();root.name='FORMA_WALK09_DECOR';const mats={rug:new T.MeshStandardMaterial({color:0xaca395,roughness:1}),stone:new T.MeshStandardMaterial({color:0x9d8870,roughness:.44}),metal:new T.MeshStandardMaterial({color:0x2c2925,roughness:.4,metalness:.65}),book:new T.MeshStandardMaterial({color:0x7a7969,roughness:.8}),shade:new T.MeshStandardMaterial({color:0xd7cbbb,roughness:.92,side:T.DoubleSide}),pillow:new T.MeshPhysicalMaterial({color:0xb6a38b,roughness:.9,sheen:.5,sheenColor:new T.Color(0xd8cbb7)})};
 // Small, mipmapped material maps in physical scale; no additional geometry or draw calls.
 function surfaceTexture(kind){
  const n=256,c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d'),im=ctx.createImageData(n,n);
  const hash=(x,y)=>{let v=Math.imul(x+11,374761393)^Math.imul(y+7,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const r=hash(x,y)-.5,u=x/n,v=y/n;let gray=220;
   if(kind==='rug')gray=218+13*Math.cos(x*Math.PI/2)*Math.cos(y*Math.PI/2)+r*24;
   else if(kind==='stone')gray=232+6*Math.sin(6.28318*(u+v*2+.18*Math.sin(v*6.28318)))+4*Math.sin(6.28318*(u*5-v*3))+r*9;
   else gray=232+r*12+4*Math.sin(x*Math.PI);
   const i=(y*n+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=Math.max(0,Math.min(255,gray));im.data[i+3]=255;
  }
  ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.repeat.set(kind==='rug'?6:1,kind==='rug'?4:1);return t;
 }
 mats.rug.map=surfaceTexture('rug');mats.rug.color.setHex(0xc5beb1);mats.rug.dithering=true;
 mats.stone.map=surfaceTexture('stone');mats.stone.color.setHex(0xb9ac98);mats.stone.roughness=.60;mats.stone.dithering=true;
 mats.metal.color.setHex(0x45413c);mats.metal.roughness=.58;mats.metal.metalness=.35;mats.metal.dithering=true;
 mats.book.map=surfaceTexture('book');mats.book.color.setHex(0x7d8175);mats.book.dithering=true;
 mats.pillow.roughness=.96;mats.pillow.sheen=.22;mats.pillow.specularIntensity=.32;
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o}
 const angle=(sofa.rotation||0)*Math.PI/180,fx=Math.sin(angle),fz=Math.cos(angle),sx=Math.cos(angle),sz=-Math.sin(angle),center=sofa.a,sign=inside({x:center.x+fx*1.4,z:center.z+fz*1.4},r.poly)?1:-1;
 function at(f,s){return {x:center.x+fx*f*sign+sx*s,z:center.z+fz*f*sign+sz*s}}
 function fits(p,w,d){return [-1,1].every(a=>[-1,1].every(b=>inside({x:p.x+sx*a*w/2+fx*b*d/2,z:p.z+sz*a*w/2+fz*b*d/2},r.poly)))}
 let p=at(1.05,0);if(fits(p,2.3,1.45)){const rug=mesh(new T.BoxGeometry(2.3,.014,1.45),mats.rug,p.x,.019,p.z);rug.rotation.y=angle;rug.castShadow=false}
 p=at(1.15,0);if(fits(p,.76,.76)){mesh(new T.CylinderGeometry(.38,.38,.045,48),mats.stone,p.x,.40,p.z);mesh(new T.CylinderGeometry(.18,.24,.36,48),mats.metal,p.x,.20,p.z);mesh(new T.BoxGeometry(.24,.026,.17),mats.book,p.x+.07,.438,p.z)}
 p=at(.45,(sofa.width||3.09)/2+.22);if(fits(p,.36,.36)){mesh(new T.CylinderGeometry(.18,.18,.026,32),mats.metal,p.x,.025,p.z);mesh(new T.CylinderGeometry(.012,.012,1.44,16),mats.metal,p.x,.75,p.z);mesh(new T.CylinderGeometry(.16,.23,.27,40,1,true),mats.shade,p.x,1.48,p.z)}
 // Only place decorative cushions where the actual sofa mesh supports them.
 const sofaNode=group.children.find(o=>o.userData.formaEditId===sofa.id);
 if(rounded&&sofaNode&&(sofa.width||0)>1.8){
  sofaNode.updateWorldMatrix(true,true);
  const ray=new T.Raycaster(),offset=Math.min(.92,sofa.width*.25);
  for(const s of [-offset,offset]){
   const q=at(.12,s);ray.set(new T.Vector3(q.x,1.2,q.z),new T.Vector3(0,-1,0));
   const hit=ray.intersectObject(sofaNode,true).find(h=>h.point.y>.28&&h.point.y<.63);
   if(!hit)continue;
   const o=mesh(new rounded(.39,.39,.15,5,.07),mats.pillow,q.x,hit.point.y+.18,q.z);o.rotation.set(-.12,angle,.13*Math.sign(s));
  }
 }
 group.add(root);return root
}
window.FormaLabRoom={splitWalls,decorate};
})();