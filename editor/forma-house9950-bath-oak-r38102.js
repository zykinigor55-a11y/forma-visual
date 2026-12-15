// R38.102: one photographic smoked-oak veneer for all bathroom joinery.
// Generate an edge-matched mirrored tile from the existing photographic FORMA oak06 albedo.
const cache=new Map();
export function makeBathOak(T,portable=false){
 const mat=new T.MeshStandardMaterial({color:0x806956,roughness:.72});
 mat.name='FORMA · табачный дуб · бесшовный фотографический шпон';
 const size=portable?2048:4096;
 if(!cache.has(size))cache.set(size,new T.TextureLoader().loadAsync('./wood-collection/oak06/oak_01_albedo.webp').then(src=>{
  const im=src.image,w=size/2,h=size/2,cell=document.createElement('canvas');cell.width=w;cell.height=h;const c=cell.getContext('2d',{willReadFrequently:true});
  // Approved oak06 plank grain follows its long axis. Rotate that axis vertically.
  c.save();c.translate(w/2,h/2);if(im.width>im.height){c.rotate(Math.PI/2);c.drawImage(im,-h/2,-w/2,h,w);}else c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  const d=c.getImageData(0,0,w,h),a=d.data;let mean=0;for(let i=0;i<a.length;i+=4)mean+=(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]);mean/=a.length/4;
  const target=[132,111,91],cl=x=>Math.round(Math.max(0,Math.min(255,x)));
  for(let i=0;i<a.length;i+=4){const l=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2],delta=(l-mean)*.86;for(let j=0;j<3;j++)a[i+j]=cl(target[j]+delta+(a[i+j]-l)*.13);}
  c.putImageData(d,0,0);
  const out=document.createElement('canvas');out.width=out.height=size;const g=out.getContext('2d');
  for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.save();g.translate((x?2:0)*w,(y?2:0)*h);g.scale(x?-1:1,y?-1:1);g.drawImage(cell,0,0);g.restore();}
  const tex=new T.CanvasTexture(out);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=portable?4:8;tex.name='FORMA smoked veneer '+size+' · mirrored seamless photographic derivative';src.dispose();return tex;
 }).catch(e=>{cache.delete(size);throw e;}));
 cache.get(size).then(tex=>{mat.map=tex;mat.color.setHex(0xffffff);mat.needsUpdate=true;mat.userData.source=tex.name;}).catch(e=>console.warn('Bath oak texture',e));
 return mat;
}
// Project the same scale on flat joinery faces; vertical veneer in Y.
export function bathOakUV(mesh){const p=mesh.geometry?.attributes.position,n=mesh.geometry?.attributes.normal,u=mesh.geometry?.attributes.uv;if(!p||!n||!u)return;for(let i=0;i<p.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));const x=p.getX(i),y=p.getY(i),z=p.getZ(i);u.setXY(i,(nx>.5?z:x)/.90,(ny>.5?z:y)/1.80);}u.needsUpdate=true;}
