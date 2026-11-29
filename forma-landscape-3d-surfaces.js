/* FORMA · measured outdoor ground materials.
 * Legacy surface JPGs stay fully local. New CC0 Poly Haven materials use
 * photographed albedo, OpenGL normal and roughness at an honest metre scale.
 * Loader falls back to the proven local palette if network access is blocked.
 */
const textureCache=new Map();
const terrainCache=new Map();
export const SURFACE_PHOTO_IDS=Object.freeze([
 'concrete-pavers','granite-setts','clinker-herringbone','slate-pavers','radial-setts','grass-grid',
 'marble-chips','granite-chips','river-pebble','slate-chips','pine-bark',
 'formal','universal','shade','meadow'
]);
export const GROUND_PBR_SOURCES=Object.freeze({
 'sand-fine':{name:'Песок природный',slug:'sand_01',scale:.58,fallback:'marble-chips',roughness:.98},
 'gravel-natural':{name:'Гравий природный',slug:'gravel',scale:.52,fallback:'river-pebble',roughness:.95},
 'crushed-stone':{name:'Щебень мелкой фракции',slug:'gravel_ground_01',scale:.61,fallback:'granite-chips',roughness:.98},
 'sandy-gravel':{name:'Песчано-гравийная смесь',slug:'sandy_gravel',scale:.55,fallback:'granite-chips',roughness:.96}
});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pbrAsset=(slug,channel)=>'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+slug+'/'+slug+'_'+channel+'_1k.jpg';
export function surfacePreviewURL(id){
 const source=GROUND_PBR_SOURCES[id];
 return source?'https://cdn.polyhaven.com/asset_img/thumbs/'+source.slug+'.png':'./assets/landscape-photo/'+id+'.jpg';
}
export function surfaceTexture(T,id){
 if(GROUND_PBR_SOURCES[id])return terrainPBR(T,id).diffuse;
 if(!SURFACE_PHOTO_IDS.includes(id))return null;
 if(textureCache.has(id))return textureCache.get(id);
 // Always give the GPU a valid local texel, even during download or on 404.
 const pixel=document.createElement('canvas');pixel.width=pixel.height=64;
 const ctx=pixel.getContext('2d'),lawns=['formal','universal','shade','meadow'].includes(id);
 const base=lawns?'#68764d':id==='pine-bark'?'#79624a':id==='slate-chips'||id==='slate-pavers'?'#777d7c':'#aaa79c';
 ctx.fillStyle=base;ctx.fillRect(0,0,64,64);
 let seed=1337;for(const c of id)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 for(let i=0;i<1300;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%64,y=(seed>>>8)%64;ctx.fillStyle=(seed&1)?'rgba(255,255,255,.12)':'rgba(0,0,0,.13)';ctx.fillRect(x,y,1+(seed%3),1);}
 const t=new T.CanvasTexture(pixel);
 new T.ImageLoader().load(new URL('./assets/landscape-photo/'+id+'.jpg',import.meta.url).href,image=>{
  // Update the shared Source rather than swapping out clones independently.
  t.image=image;t.needsUpdate=true;
  if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('forma-surface-texture-ready',{detail:{id,channel:'diff'}}));
 },undefined,()=>console.warn('FORMA local surface unavailable:',id));
 t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.repeat.set(id==='concrete-pavers'?.58:id==='granite-setts'?1.1:
  id==='pine-bark'||id==='river-pebble'?1.5:
  ['formal','universal','shade','meadow'].includes(id)?1.35:.86,
  id==='concrete-pavers'?.58:id==='granite-setts'?1.1:1.3);
 t.anisotropy=8;
 textureCache.set(id,t);return t;
}
function terrainPBR(T,id){
 if(terrainCache.has(id))return terrainCache.get(id);
 const data=GROUND_PBR_SOURCES[id];
 if(!data)return null;
 const loader=new T.TextureLoader();
 const make=(channel,rgba)=>{
  // Valid 1x1 texel until the photograph finishes downloading; even a
  // blocked CDN never leaves the 3D editor with a black / invalid material.
  // CanvasTexture accepts an HTMLImageElement later without using the
  // DataTexture upload path (which requires image.data and would fail).
  const pixel=document.createElement('canvas');pixel.width=pixel.height=1;
  const ctx=pixel.getContext('2d');
  ctx.fillStyle='rgba('+rgba[0]+','+rgba[1]+','+rgba[2]+','+(rgba[3]/255)+')';
  ctx.fillRect(0,0,1,1);
  const out=new T.CanvasTexture(pixel);
  out.wrapS=out.wrapT=T.RepeatWrapping;
  out.repeat.set(data.scale,data.scale);
  out.anisotropy=8;
  if(channel==='diff')out.colorSpace=T.SRGBColorSpace;
  out.needsUpdate=true;
  loader.load(pbrAsset(data.slug,channel),image=>{
   out.image=image.image;out.needsUpdate=true;
   if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('forma-surface-texture-ready',{detail:{id,channel}}));
  },undefined,()=>{
   if(channel!=='diff')return; // Neutral normal and white roughness survive.
   loader.load('./assets/landscape-photo/'+data.fallback+'.jpg',image=>{
    out.image=image.image;out.needsUpdate=true;
    if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('forma-surface-texture-ready',{detail:{id,channel:'fallback'}}));
   },undefined,()=>console.warn('FORMA surface image unavailable:',id));
  });
  return out;
 };
 const maps={
  diffuse:make('diff',[255,255,255,255]),
  normal:make('nor_gl',[128,128,255,255]),
  roughness:make('rough',[255,255,255,255])
 };
 terrainCache.set(id,maps);
 return maps;
}
// R297: deterministic local albedo, separate relief and roughness maps.
const slabCacheR297=new WeakMap();
function slabMapsR297(T){
 if(slabCacheR297.has(T))return slabCacheR297.get(T);
 const N=1024,make=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c;};
 const albedo=make(),height=make(),rough=make(),a=albedo.getContext('2d'),h=height.getContext('2d'),q=rough.getContext('2d');
 let seed=297;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 // 2.4 x 2.4 metres per repeat: four 600 mm square modules each way.
 const cell=256,joint=3.4,bevel=2.2;
 a.fillStyle='#77756e';a.fillRect(0,0,N,N);h.fillStyle='#303030';h.fillRect(0,0,N,N);q.fillStyle='#dddddd';q.fillRect(0,0,N,N);
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){
  const X=x*cell+joint/2,Y=y*cell+joint/2,W=cell-joint,t=168+Math.floor(rand()*15);
  a.fillStyle='rgb('+t+','+(t-1)+','+(t-5)+')';a.fillRect(X,Y,W,W);
  h.fillStyle='#909090';h.fillRect(X,Y,W,W);h.fillStyle='#d5d5d5';h.fillRect(X+bevel,Y+bevel,W-2*bevel,W-2*bevel);
  q.fillStyle='#c4c4c4';q.fillRect(X,Y,W,W);
  a.fillStyle='rgba(250,245,230,.10)';a.fillRect(X,Y,W,bevel);a.fillRect(X,Y,bevel,W);
  a.fillStyle='rgba(35,32,29,.12)';a.fillRect(X,Y+W-bevel,W,bevel);a.fillRect(X+W-bevel,Y,bevel,W);
  for(let i=0;i<1550;i++){const px=X+bevel+rand()*(W-2*bevel),py=Y+bevel+rand()*(W-2*bevel),rad=.25+rand()*.85;a.fillStyle=rand()<.55?'rgba(53,50,45,.10)':'rgba(235,230,218,.12)';a.fillRect(px,py,rad,rad);if(i%5===0){h.fillStyle='rgba(55,55,55,.15)';h.fillRect(px,py,rad,rad);}}
 }
 const tex=(canvas,color)=>{const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace;return t;};
 const maps={map:tex(albedo,true),bumpMap:tex(height,false),roughnessMap:tex(rough,false)};slabCacheR297.set(T,maps);return maps;
}
export function surfaceMaterial(T,id,color='#888888'){
 if(id==='concrete-pavers'){
  const maps=slabMapsR297(T);
  const m=new T.MeshStandardMaterial({...maps,color:'#ffffff',bumpScale:.009,roughness:.94,metalness:0,envMapIntensity:.42,side:T.DoubleSide});
  m.userData.formaMaterialId=id;m.userData.formaSlabModuleM=.6;return m;
 }
 const data=GROUND_PBR_SOURCES[id];
 if(data){
  const maps=terrainPBR(T,id);
  return new T.MeshStandardMaterial({
   color:'#ffffff',map:maps.diffuse,
   normalMap:maps.normal,normalScale:new T.Vector2(.72,.72),
   roughnessMap:maps.roughness,roughness:clamp(data.roughness,.8,1),
   metalness:0,side:T.DoubleSide
  });
 }
 const tex=surfaceTexture(T,id);
 if(!tex)return new T.MeshStandardMaterial({color,roughness:.96,metalness:0,side:T.DoubleSide});
 const lawn=['formal','universal','shade','meadow'].includes(id);
 const depth=({'granite-setts':.018,'concrete-pavers':.012,'clinker-herringbone':.014,'slate-pavers':.018,'radial-setts':.013,'grass-grid':.025,'marble-chips':.033,'granite-chips':.035,'river-pebble':.026,'slate-chips':.035,'pine-bark':.04})[id]||.017;
 return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:depth,color:'#ffffff',
  roughness:lawn?.97:.92,envMapIntensity:lawn?.16:.3,metalness:0,side:T.DoubleSide});
}

/** A path is a measured ribbon, not a flat 1x1 UV swatch. Distinct selected
 * catalog surfaces keep their own real photo and joint scale in 3D and as the
 * input reference to AI reconstruction. Texture clones share the image source.
 */
export function pavingPathMaterial(T,id,width,length,color='#a8a99f'){
 const material=surfaceMaterial(T,id,color);
 material.userData={...(material.userData||{}),formaMaterialId:id,formaMeasuredPaving:true};
 if(material.map&&typeof material.map.clone==='function'){
  const map=material.map.clone();
  const jointScale={
   'concrete-pavers':.90,'granite-setts':.18,
   'clinker-herringbone':.26,'slate-pavers':.58,
   'radial-setts':.20,'grass-grid':.50
  }[id]||.50;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(Math.max(.2,Number(width||1.2)/jointScale),
   Math.max(.2,Number(length||1)/jointScale));
  map.anisotropy=Math.max(map.anisotropy||1,8);
  map.name='forma-path-material-'+id;
  map.needsUpdate=true;
  material.map=map;
 }
 return material;
}
