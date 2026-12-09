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
// R6: fit the full 1200 mm tabletop within the actual 16:9 albedo image.
const TOP_L=2.24,TOP_W=1.26;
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
   if(Math.abs(n.y)>.65)return [.5+x/TOP_L,.5+(z+off)/TOP_W];
   // Veneered rim: grain follows the edge, never a repeated cross-section.
   if(/Extension leaf/i.test(name))return [.5+(Math.abs(n.x)>.5?z+off:x)/TOP_L,.14+y/TOP_W];
   if(/tabletop/i.test(name)&&Math.abs(x)<.003&&Math.abs(n.x)>.9)return [.5+z/TOP_L,.14+y/TOP_W];
   const r=Math.hypot(x,z);let theta=Math.atan2(z,x);
   // The left half crosses atan2's branch cut; unwrap it before interpolating UVs.
   if(/Left sliding tabletop/i.test(name)){if(theta<0)theta+=2*Math.PI;theta-=Math.PI;}
   const arc=theta*r;
   return [.5+arc/TOP_L,.14+y/TOP_W];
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

// R6: 56.82 mm repeat, 25% larger loop-yarn clusters.
// Raised irregular loop-yarn clusters, coherent albedo/normal/roughness and cloth sheen.
const boucleCache=new WeakMap();
function boucleMaterial(T){
 if(boucleCache.has(T))return boucleCache.get(T);
 const N=512,H=new Float32Array(N*N);let seed=17493;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const wrap=i=>(i+N)%N;
 const at=(x,y)=>H[wrap(y)*N+wrap(x)];
 for(let k=0;k<1050;k++){
  const cx=rand()*N,cy=rand()*N,rx=3.0+rand()*5.6,ry=2.8+rand()*4.4,a=rand()*Math.PI,cs=Math.cos(a),sn=Math.sin(a),amp=.48+rand()*.52;
  for(let dy=-14;dy<=14;dy++)for(let dx=-14;dx<=14;dx++){
   const X=dx*cs+dy*sn,Y=-dx*sn+dy*cs,r=Math.hypot(X/rx,Y/ry),angle=Math.atan2(Y/ry,X/rx);
   const wobble=.08*Math.sin(3*angle+k)+.04*Math.cos(5*angle+k*.7);
   const loop=Math.exp(-Math.pow((r-1-wobble)/.31,2))*amp;
   const fuzz=.12*Math.exp(-Math.pow((r-1-wobble)/.58,2))*(.5+.5*Math.sin(dx*2.7+dy*1.9+k));
   const j=wrap(Math.floor(cy)+dy)*N+wrap(Math.floor(cx)+dx);
   H[j]=Math.max(H[j],loop+fuzz)
  }
 }
 for(let i=0;i<H.length;i++)H[i]+=.04*rand();
 const colors=new Uint8ClampedArray(N*N*4),normals=new Uint8ClampedArray(colors.length),rough=new Uint8ClampedArray(colors.length);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=(y*N+x)*4,z=at(x,y),shade=.87+.13*Math.min(1,z)+.035*(rand()-.5);
  colors[i]=234*shade;colors[i+1]=226*shade;colors[i+2]=211*shade;colors[i+3]=255;
  const dx=(at(x+1,y)-at(x-1,y))*1.6,dy=(at(x,y+1)-at(x,y-1))*1.6,len=Math.hypot(dx,dy,1);
  normals[i]=127.5-127.5*dx/len;normals[i+1]=127.5+127.5*dy/len;normals[i+2]=127.5+127.5/len;normals[i+3]=255;
  rough[i]=rough[i+1]=rough[i+2]=Math.round(235+15*Math.min(z,1));rough[i+3]=255
 }
 function tex(data,srgb){const q=document.createElement('canvas');q.width=q.height=N;const ctx=q.getContext('2d'),im=ctx.createImageData(N,N);im.data.set(data);ctx.putImageData(im,0,0);const t=new T.CanvasTexture(q);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.minFilter=T.LinearMipmapLinearFilter;return t}
 const m=new T.MeshPhysicalMaterial({name:'FORMA · Bouclé Ivory Loft R6',map:tex(colors,true),normalMap:tex(normals,false),normalScale:new T.Vector2(.88,.88),roughnessMap:tex(rough,false),roughness:.98,metalness:0,sheen:1,sheenColor:new T.Color(0xece1cf),sheenRoughness:.85,specularIntensity:.24,ior:1.45,clearcoat:0,flatShading:false});
 m.userData={formaFabricId:'forma-boucle-ivory-loft-r6',formaFinish:'matte',formaFabric:'ivory loop-yarn boucle',loopRepeatMetres:1.25/22,formaPile:'raised loops and soft fibre sheen',interiorLightingSurface:true};
 boucleCache.set(T,m);return m
}
function applyBoucle(T,o){
 if(o.userData.formaBoucleRevision===6)return;
 const g=o.geometry.clone();if(!g.attributes.position||!g.attributes.uv)return;
 if(!g.attributes.normal)g.computeVertexNormals();
 // Smooth duplicate seam vertices on the upholstery without changing positions.
 const p=g.attributes.position,n=g.attributes.normal,sums=new Map();
 for(let i=0;i<p.count;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*1e6)).join(',');let a=sums.get(key);if(!a){a=[0,0,0];sums.set(key,a)}a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i)}
 for(let i=0;i<p.count;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*1e6)).join(','),a=sums.get(key),l=Math.hypot(...a);if(l>1e-8)n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}
 n.needsUpdate=true;g.deleteAttribute('tangent');
 // Retain the seam-aware UV layout; increase all yarn dimensions by 25%.
 const m=boucleMaterial(T).clone();
 for(const k of ['map','normalMap','roughnessMap']){m[k]=m[k].clone();m[k].repeat.set(.8,.8);m[k].needsUpdate=true;}
 o.geometry=g;o.material=m;
 o.userData.formaBoucleRevision=6;
}

async function apply(T,root,kind,shared=null){
 const base=shared||await material(T);let n=0;
 root.traverse(o=>{
  if(!o.isMesh||o.userData.formaDiningOakRevision===6)return;
  const name=o.name||'',mat=Array.isArray(o.material)?o.material[0]:o.material;
  if(kind==='chair'){
   if(/Ivory_Boucle/i.test(mat?.name||'')||/^(Seat_Boucle|Backrest_Boucle)/i.test(name)){applyBoucle(T,o);return}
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
  if(shared){const uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,.5+(u-.5)*1.8/2.4,.5+(v-.5)*1.0125/.30);}uv.needsUpdate=true;}
  const m=shared||base.clone();if(!shared){m.bumpMap=kind==='chair'?null:base.bumpMap;m.bumpScale=.00012;
  m.specularIntensityMap=null;m.roughness=.66;m.clearcoat=.08;m.color.set(0xffffff);
  m.flatShading=false;m.needsUpdate=true;}
  o.material=m;o.userData.formaDiningOak=ID;o.userData.formaDiningOakRevision=6;
 });return root
}

 // Share the actual R6 loop-yarn maps with the Leman upholstery, not a second boucle approximation.
 function sofaBoucle(T,root){
  root.updateMatrixWorld(true);const base=boucleMaterial(T),converted=new Map(),sampled=new Map();let changed=0,skipped=0;
  // Neutralize the ivory albedo's colour cast, keeping the very same loop relief.
  const source=base.map.image,cv=document.createElement('canvas');cv.width=source.width;cv.height=source.height;const ctx=cv.getContext('2d');ctx.drawImage(source,0,0);const im=ctx.getImageData(0,0,cv.width,cv.height);let avg=0;for(let i=0;i<im.data.length;i+=4)avg+=.2126*im.data[i]+.7152*im.data[i+1]+.0722*im.data[i+2];avg/=im.data.length/4;for(let i=0;i<im.data.length;i+=4){let q=Math.max(0,Math.min(255,244+(.2126*im.data[i]+.7152*im.data[i+1]+.0722*im.data[i+2]-avg)));im.data[i]=im.data[i+1]=im.data[i+2]=q;}ctx.putImageData(im,0,0);const neutral=base.map.clone();neutral.image=cv;neutral.needsUpdate=true;
  function colorInfo(m){if(sampled.has(m))return sampled.get(m);let color=m.color?.clone()||new T.Color(0xffffff),green=color.g>color.b*1.22&&color.r>color.b*1.12&&color.g>=color.r*.85;let ratio=0;
   if(m.map?.image){try{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m.map.image,0,0,32,32);let a=g.getImageData(0,0,32,32).data,count=0,all=0,r=0,gg=0,b=0;for(let i=0;i<a.length;i+=4){if(a[i+3]<128)continue;let v=new T.Color().setRGB(a[i]/255,a[i+1]/255,a[i+2]/255,T.SRGBColorSpace).multiply(color);if(v.g>v.b*1.22&&v.r>v.b*1.12&&v.g>=v.r*.85)count++;r+=v.r;gg+=v.g;b+=v.b;all++;}if(all){ratio=count/all;if(ratio>.45){color.setRGB(r/all,gg/all,b/all);green=true;}}}catch{}}
   const out={green,ratio,color};sampled.set(m,out);return out;
  }
  function density(o){const g=o.geometry,p=g.attributes.position,u=g.attributes.uv,ix=g.index;if(!p||!u)return 0;const len=ix?.count||p.count,step=Math.max(1,Math.floor(len/3/3500))*3,ab=new T.Vector3(),ac=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),values=[];for(let i=0;i+2<len;i+=step){const j=ix?ix.getX(i):i,k=ix?ix.getX(i+1):i+1,l=ix?ix.getX(i+2):i+2;a.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(p,l).applyMatrix4(o.matrixWorld);let area=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length(),uvArea=Math.abs((u.getX(k)-u.getX(j))*(u.getY(l)-u.getY(j))-(u.getY(k)-u.getY(j))*(u.getX(l)-u.getX(j)));if(area>1e-10&&uvArea>1e-12)values.push(Math.sqrt(uvArea/area));}values.sort((a,b)=>a-b);return values[Math.floor(values.length*.5)]||0;}
  root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.geometry.attributes.uv)return;const m=o.material,n=(m.name+' '+o.name).toLowerCase();if(/metal|chrome|wood|frame|leg|zipper|пластик|металл|ножк/.test(n)||m.metalness>.35||m.transparent)return;const info=colorInfo(m);if(!info.green&&!/olive|олив|moss/.test(n)){skipped++;return;}if(/light.pillow|ivory|white.pillow|светл.*подуш/.test(n)){skipped++;return;}const f=density(o);if(!(f>0))return;let g=o.geometry.clone(),u=g.attributes.uv;const scale=1/(f*(1.25/22));for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*scale,u.getY(i)*scale);u.needsUpdate=true;g.deleteAttribute('tangent');if(!g.attributes.normal)g.computeVertexNormals();o.geometry=g;let bm=converted.get(m);if(!bm){bm=base.clone();bm.map=neutral;bm.color.set(0x5b6042);bm.sheenColor.set(0x74795b);bm.normalScale.set(.88,.88);bm.name='FORMA · Bouclé R6 · Leman Soft Olive';bm.userData={...base.userData,formaColor:'#5B6042'};bm.needsUpdate=true;converted.set(m,bm);}o.material=bm;changed++;});
  return {changed,skipped};
 }

G.FormaDiningOak={ID,apply,material,sofaBoucle};
})(globalThis);
