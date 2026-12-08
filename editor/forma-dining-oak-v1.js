/* FORMA furniture oak: existing shared smoked oak albedo, metric UVs, satin finish. */
(function(G){
'use strict';
const ROOT=new URL('.',document.currentScript.src),ID='albedo-pack-forma-oak12-08',SRC=new URL('assets/material-previews/wood/albedo/forma-oak12-08.webp',ROOT).href,cache=new WeakMap();
async function material(T){
 if(!cache.has(T))cache.set(T,(async()=>{const map=await new T.TextureLoader().loadAsync(SRC);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.anisotropy=8;
 const cv=document.createElement('canvas'),im=map.image;cv.width=im.width;cv.height=im.height;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);const d=c.getImageData(0,0,cv.width,cv.height),w=cv.width,h=cv.height;const l=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=(d.data[i*4]*.2126+d.data[i*4+1]*.7152+d.data[i*4+2]*.0722)/255;
 const at=(x,y)=>l[Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x))];
 function derived(kind){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d'),out=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=at(x,y),detail=v-(at(x-3,y)+at(x+3,y)+at(x,y-3)+at(x,y+3))*.25,q=kind==='bump'?.5+detail*2:kind==='rough'?.84-detail*.75:.88+detail*.5;const k=Math.max(0,Math.min(255,Math.round(q*255)));out.data[i]=out.data[i+1]=out.data[i+2]=kind==='spec'?255:k;out.data[i+3]=kind==='spec'?k:255}ctx.putImageData(out,0,0);const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;return t}
 const m=new T.MeshPhysicalMaterial({name:'FORMA · Дуб копчёный · сатин',map,bumpMap:derived('bump'),bumpScale:.00028,roughnessMap:derived('rough'),roughness:.62,specularIntensityMap:derived('spec'),specularIntensity:1,metalness:0,ior:1.48,clearcoat:.13,clearcoatRoughness:.48});m.userData={woodId:ID,formaFinish:'satin',formaWoodSurface:true,formaCustomPBR:ID,formaWoodFace:'veneer'};return m})().catch(e=>{cache.delete(T);throw e}));
 const base=await cache.get(T),m=base.clone();for(const k of ['map','bumpMap','roughnessMap','specularIntensityMap']){m[k]=base[k].clone();m[k].needsUpdate=true}return m;
}
function planar(T,o,grain,offset=[0,0,0]){o.geometry=G.FormaMetricUV.geometry(T,o.geometry,{grain,length:1.8,width:1.0125,offset});o.geometry.userData.formaGrainAxis=grain}
function authored(T,o,mode,seed=0){const g=o.geometry.clone(),uv=g.attributes.uv;if(!uv)return;for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);if(mode==='rod')uv.setXY(i,v*.65/1.8+.12,u*.115/1.0125+seed);else if(mode==='apron')uv.setXY(i,v*.55/1.8+.12,u*.13/1.0125+seed);else if(mode==='back')uv.setXY(i,u/22/1.8+.1,v/22/1.0125+seed);else uv.setXY(i,u/22/1.8+.5,v/22/1.0125+.5)}uv.needsUpdate=true;o.geometry=g;}
async function apply(T,root,kind){const base=await material(T);let n=0;root.traverse(o=>{if(!o.isMesh||o.userData.formaDiningOak===ID)return;const name=o.name||'',mat=Array.isArray(o.material)?o.material[0]:o.material;
if(kind==='chair'){
 if(!/Tobacco_Oak/i.test(mat?.name||'')&&!/Seat_Plywood|Backrest_Inner|External_Bentwood|FrontLeg|RearStile|DiagonalSeatApron|Footrest|Stretcher/.test(name))return;
 if(/Glide|Boucle/i.test(name)&&!/Plywood|Bentwood/.test(name))return;
 const mode=/Seat_Plywood/.test(name)?'seat':/Backrest_Inner/.test(name)?'back':/Apron/.test(name)?'apron':'rod';authored(T,o,mode,(n++%5)*.12+.08);
}else{
 if(!/base plate|oak stave|tabletop|Extension leaf|Central pedestal core/i.test(name)&&!/CylinderGeometry/.test(o.geometry.type))return;
 if(/runner|rail/i.test(name)||mat?.metalness>.4)return;
 if(/stave|pedestal core/i.test(name)){planar(T,o,1,[0,0,(n++%9)*.055]);}
 else if(/Extension leaf/i.test(name)){planar(T,o,0,[0,0,o.position.z]);}
 else planar(T,o,0);
}
 o.material=base;o.userData.formaDiningOak=ID;
 });return root}
G.FormaDiningOak={ID,apply,material};
})(globalThis);
