/* FORMA furniture oak: existing shared smoked oak albedo, metric UVs, satin finish. */
(function(G){
'use strict';
const ROOT=new URL('.',document.currentScript.src),ID='albedo-pack-forma-oak12-08',SRC=new URL('assets/material-previews/wood/albedo/forma-oak12-08.webp',ROOT).href,cache=new WeakMap();
async function material(T){
 if(!cache.has(T))cache.set(T,(async()=>{const map=await new T.TextureLoader().loadAsync(SRC);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.anisotropy=8;
 const cv=document.createElement('canvas'),im=map.image;cv.width=im.width;cv.height=im.height;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);const d=c.getImageData(0,0,cv.width,cv.height),w=cv.width,h=cv.height;const l=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=(d.data[i*4]*.2126+d.data[i*4+1]*.7152+d.data[i*4+2]*.0722)/255;
 const at=(x,y)=>l[Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x))];
 function derived(kind){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d'),out=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=at(x,y),detail=v-(at(x-3,y)+at(x+3,y)+at(x,y-3)+at(x,y+3))*.25,q=kind==='bump'?.5+detail*2:kind==='rough'?.84-detail*.75:.88+detail*.5;const k=Math.max(0,Math.min(255,Math.round(q*255)));out.data[i]=out.data[i+1]=out.data[i+2]=kind==='spec'?255:k;out.data[i+3]=kind==='spec'?k:255}ctx.putImageData(out,0,0);const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=8;return t}
 const m=new T.MeshPhysicalMaterial({name:'FORMA · Дуб копчёный · сатин',map,bumpMap:derived('bump'),bumpScale:.00028,roughnessMap:derived('rough'),roughness:.62,specularIntensityMap:derived('spec'),specularIntensity:1,metalness:0,ior:1.48,clearcoat:.13,clearcoatRoughness:.48});m.userData={woodId:ID,formaFinish:'satin',formaWoodSurface:true,formaCustomPBR:ID,formaWoodFace:'veneer'};return m})().catch(e=>{cache.delete(T);throw e}));
 const base=await cache.get(T),m=base.clone();for(const k of ['map','bumpMap','roughnessMap','specularIntensityMap']){m[k]=base[k].clone();m[k].needsUpdate=true}return m;
}

const L=1.8,W=1.0125;
function uvGeo(T,o,fn){
 const src=o.geometry,g=src.index?src.toNonIndexed():src.clone(),p=g.attributes.position;
 const uv=new Float32Array(p.count*2),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3();
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.crossVectors(b.sub(a),c.sub(a)).normalize();
  for(let j=0;j<3;j++){const k=i+j,q=fn(p.getX(k),p.getY(k),p.getZ(k),n);uv[2*k]=q[0];uv[2*k+1]=q[1]}}
 g.setAttribute('uv',new T.BufferAttribute(uv,2));if(!g.attributes.normal)g.computeVertexNormals();g.deleteAttribute('tangent');o.geometry=g;
}
function tableUV(T,o,i){
 const name=o.name||'';
 if(/stave/i.test(name)){
  // One continuous lengthwise slice per individual stave; no reflected patches.
  const k=(i*.137)%1,u0=.08+(k*.21),v0=.09+((i*.173)%1)*.7;
  uvGeo(T,o,(x,y,z,n)=>[u0+y/L,v0+(Math.abs(n.z)>.5?x:z)/W]);return
 }
 if(/pedestal core/i.test(name)){
  uvGeo(T,o,(x,y,z)=>[.13+y/L,.08+Math.atan2(z,x)/(2*Math.PI)*.65]);return
 }
 if(/tabletop|Extension leaf|base plate/i.test(name)||o.geometry.type==='CylinderGeometry'){
  const off=/Extension leaf/i.test(name)?o.position.z:0;
  uvGeo(T,o,(x,y,z,n)=>{
   if(Math.abs(n.y)>.65)return [.48+x/L,.49+(z+off)/W];
   // Veneered rim: grain follows the edge, never a repeated cross-section.
   if(/Extension leaf/i.test(name))return [.48+(Math.abs(n.x)>.5?z+off:x)/L,.14+y/W];
   if(/tabletop/i.test(name)&&Math.abs(x)<.003)return [.48+z/L,.14+y/W];
   const r=Math.hypot(x,z),arc=Math.atan2(z,x)*r;
   return [.48+arc/L,.14+y/W];
  });return
 }
}
// Original GLBs have POSITION and TEXCOORD_0 but no NORMAL. Restore smooth
// vertex normals before replacing the flat-shaded importer material.
function chairUV(T,o,mode,seed=0){
 const g=o.geometry.clone(),uv=g.attributes.uv,p=g.attributes.position;
 if(!p||!uv)throw Error('Missing wood geometry attributes: '+o.name);
 if(!g.attributes.normal)g.computeVertexNormals();
 g.deleteAttribute('tangent');
 // GLB is Z-up in mesh-local coordinates; authored U/V follows each swept part.
 // glTF V is inverted by the exporter. Convert to physical metres without
 // stretching short members or replacing the bentwood arc by planar UV.
 for(let i=0;i<uv.count;i++){
  const u=uv.getX(i),v=uv.getY(i);let x,y;
  if(mode==='leg'||mode==='rod'){x=.17+(1-v)*.65/L;y=.12+seed+u*.115/W}
  else if(mode==='apron'){x=.17+(1-v)*.55/L;y=.12+seed+u*.13/W}
  else if(mode==='back'){x=.12+u/22/L;y=.1+seed+(1-v)/22/W}
  else{x=.5+p.getX(i)/L;y=.5+p.getY(i)/W}
  uv.setXY(i,x,y)
 }
 uv.needsUpdate=true;o.geometry=g;
}
async function apply(T,root,kind){
 const base=await material(T);let n=0;
 root.traverse(o=>{
  if(!o.isMesh||o.userData.formaDiningOakRevision===4)return;
  const name=o.name||'',mat=Array.isArray(o.material)?o.material[0]:o.material;
  if(kind==='chair'){
   if(!/Tobacco_Oak/i.test(mat?.name||'')&&!/Seat_Plywood|Backrest_Inner|External_Bentwood|FrontLeg|RearStile|DiagonalSeatApron|Footrest|Stretcher/.test(name))return;
   if(/Glide|Boucle/i.test(name)&&!/Plywood|Bentwood/.test(name))return;
   const mode=/Seat_Plywood/.test(name)?'seat':/Backrest_Inner/.test(name)?'back':/Apron/.test(name)?'apron':/Leg|Stile/.test(name)?'leg':'rod';
   chairUV(T,o,mode,(n++%5)*.11);
  }else{
   if(!/base plate|oak stave|tabletop|Extension leaf|Central pedestal core/i.test(name)&&!/CylinderGeometry/.test(o.geometry.type))return;
   if(/runner|rail/i.test(name)||mat?.metalness>.4)return;
   tableUV(T,o,n++);
  }
  // Reliable dielectric material, no derivative bump on degenerate UV caps.
  // Normal maps on swept wood are deliberately omitted until tangent-space validation.
  const m=base.clone();m.bumpMap=kind==='chair'?null:base.bumpMap;m.bumpScale=.00012;
  m.specularIntensityMap=null;m.roughness=.66;m.clearcoat=.08;m.color.set(0xffffff);
  m.flatShading=false;m.needsUpdate=true;
  o.material=m;o.userData.formaDiningOak=ID;o.userData.formaDiningOakRevision=4;
 });return root
}
G.FormaDiningOak={ID,apply,material};
})(globalThis);
