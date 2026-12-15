// R38.104 · photographic veneer, native 1:8 aspect, no mirror / square stretch.
const cache=new Map();
export const BATH_OAK_WIDTH=.30,BATH_OAK_LENGTH=2.40;
export function makeBathOak(T,portable=false){
 const mat=new T.MeshStandardMaterial({color:0x806956,roughness:.72});
 mat.name='FORMA · табачный дуб · продольный фотографический шпон';
 const size=portable?2048:4096;
 if(!cache.has(size))cache.set(size,new T.TextureLoader().loadAsync('./wood-collection/oak06/oak_01_albedo.webp').then(src=>{
  const im=src.image,w=size/8,h=size,cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});
  // Source is 2048 x 256 with horizontal grain; turn exactly 90°, keep aspect.
  c.translate(w,0);c.rotate(Math.PI/2);c.drawImage(im,0,0,h,w);c.setTransform(1,0,0,1,0,0);
  const d=c.getImageData(0,0,w,h),a=d.data;let mean=0;for(let i=0;i<a.length;i+=4)mean+=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];mean/=a.length/4;
  const target=[130,108,90],cl=x=>Math.round(Math.max(0,Math.min(255,x)));
  for(let i=0;i<a.length;i+=4){const l=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2],delta=(l-mean)*.52;for(let j=0;j<3;j++)a[i+j]=cl(target[j]+delta+(a[i+j]-l)*.10);}
  // Symmetric edge weights only in narrow seam bands, never mirror the actual wood pattern.
  const blend=(v,n)=>{const dist=Math.min(v,n-1-v),b=Math.max(2,Math.round(n*.035));const t=Math.max(0,1-dist/b);return .5*t*t*(3-2*t);};
  const copy=new Uint8ClampedArray(a);
  for(let y=0;y<h;y++){const wy=blend(y,h);for(let x=0;x<w;x++){const wx=blend(x,w);if(!wx&&!wy)continue;const ix=(y*w+x)*4,jx=(y*w+(w-1-x))*4,iy=((h-1-y)*w+x)*4,jy=((h-1-y)*w+(w-1-x))*4;for(let k=0;k<3;k++)a[ix+k]=cl(copy[ix+k]*(1-wx)*(1-wy)+copy[jx+k]*wx*(1-wy)+copy[iy+k]*(1-wx)*wy+copy[jy+k]*wx*wy);}}
  c.putImageData(d,0,0);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=portable?4:8;tex.name='FORMA smoked veneer '+w+'×'+h+' · aspect-preserved, edge blended';src.dispose();return tex;
 }).catch(e=>{cache.delete(size);throw e;}));
 cache.get(size).then(tex=>{mat.map=tex;mat.color.setHex(0xffffff);mat.needsUpdate=true;mat.userData.source=tex.name;}).catch(e=>console.warn('Bath oak texture',e));
 return mat;
}
// Grain along the long dimension of the board. Fronts, backs, jambs: Y.
// Shelves and crosspieces: X (or Z for a board deeper than wide).
export function bathOakUV(mesh,grain='auto'){
 const g=mesh.geometry,p=g?.attributes.position,n=g?.attributes.normal,u=g?.attributes.uv;if(!p||!n||!u)return;
 g.computeBoundingBox();const b=g.boundingBox,dx=b.max.x-b.min.x,dy=b.max.y-b.min.y,dz=b.max.z-b.min.z;
 const horizontal=/полка|перемычка|нижняя панель|верхний добор|облицовка соединительной рамки/i.test(mesh.name);
 if(grain==='auto')grain=horizontal?(dx>=dz?'x':'z'):'y';
 const ox=mesh.position.x,oy=mesh.position.y,oz=mesh.position.z;
 for(let i=0;i<p.count;i++){
  const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i)),face=nx>=ny&&nx>=nz?'x':ny>=nz?'y':'z';
  const x=p.getX(i)+ox,y=p.getY(i)+oy,z=p.getZ(i)+oz;
  let a,b;
  if(grain==='x'){a=face==='y'?z:y;b=face==='x'?z:x;}
  else if(grain==='z'){a=face==='y'?x:y;b=face==='z'?x:z;}
  else{a=face==='x'?z:x;b=face==='y'?z:y;}
  u.setXY(i,a/BATH_OAK_WIDTH,b/BATH_OAK_LENGTH);
 }
 u.needsUpdate=true;mesh.userData.veneerGrain=grain;
}
