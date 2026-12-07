/* FORMA upholstery v2 • photographic PBR linen/velour; explicit Franco material roles; metric UVs. Other presets remain procedural. */
(function(){
"use strict";
const presets={
 boucle:['Букле',.91,.43,0xddd2bd,64],
 chenille:['Шенилл',.86,.34,0xb6a08a,64],
 linen:['Бельгийский лён',.91,.22,0xc2b69e,64],
 velvet:['Мохеровый велюр',.72,.54,0x72775d,64],
 wool:['Мебельная шерсть',.92,.30,0xaaa69e,64],
 leather:['Анилиновая кожа',.56,0,0x9d5936,64],
 herringbone:['Мелкая ёлочка',.91,.25,0xb8ad9a,64],
 corduroy:['Микровельвет',.84,.39,0xb29a7e,64],
 basket:['Итальянская рогожка',.91,.28,0xa69c8f,64],
 custom:['Своя бесшовная текстура',.86,.24,0xffffff,100]
};
const palettes=Object.freeze({"boucle":["#eee7d9","#ddd2bd","#c9bda8","#b2a697","#a49c8c","#8e8c7c","#77736b","#4e4c47"],"chenille":["#dfd3c0","#c5b29a","#b6a08a","#a88e7c","#938878","#858674","#70675d","#4b4946"],"linen":["#eee6d8","#d8cbb4","#c2b69e","#b2a795","#a0988b","#8f907d","#7c8482","#565a58"],"velvet":["#d3c2a7","#a99882","#929177","#72775d","#59695d","#536370","#855b58","#424448"],"wool":["#e6e1d8","#c9c4bc","#aaa69e","#93918b","#827f79","#6f7472","#56595a","#3f4142"],"leather":["#c39b70","#b47d4e","#9d5936","#8d492e","#724b39","#5a3d31","#493831","#292929"],"herringbone":["#e0d7c7","#cbbfab","#b8ad9a","#a79b8c","#97918a","#878779","#727775","#505253"],"corduroy":["#e8ddcd","#d2bfa5","#b29a7e","#a17e5f","#9a8b74","#777c63","#68615b","#494c4b"],"basket":["#e1d8c9","#c9baa4","#b4a58f","#a69c8f","#958e82","#828775","#6e716c","#4d4c49"]});
const sofa=a=>['mbb','mbb-built','mbb-preset'].includes(a?.type);
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const fabricTileMM=Object.freeze({boucle:128,chenille:128,linen:270,velvet:284,wool:128,leather:64,herringbone:160,corduroy:128,basket:128,custom:100});
function defaults(id){const p=presets[id]||presets.linen;return {id,color:hex(p[3]),tile:fabricTileMM[id]||p[4],angle:0,textureRevision:9}}
function normalized(c){if(!c||!presets[c.id])return null;const base=defaults(c.id);return {...base,...c,tile:Math.max(10,Math.min(2000,(!c.textureRevision&&c.id!=='custom'&&Number(c.tile)===64)?base.tile:Number(c.tile)||base.tile)),angle:((Number(c.angle)||0)%360+360)%360,textureRevision:9}}
const explicitMaterials=Object.freeze({'franco/franco-04.glb':['Материал'],
'forte/forte-04.glb':['Материал.001'],'forte/forte-02.glb':['Материал.001'],'forte/forte-06.glb':['Материал.001'],'forte/forte-14.glb':['Материал.001'],
'brioni/brioni-01.glb':['brown_brick_02'],'brioni/brioni-12.glb':['brown_brick_02'],
'malta/malta-08.glb':['Материал'],'malta/malta-02.glb':['Материал'],'malta/malta-10.glb':['Материал'],'malta/malta-01.glb':['Материал'],
'maestro/maestro-04-01.glb':['maestro (1)_Material__2']
});
const familyMaterials=Object.freeze({forte:['Материал.001'],brioni:['brown_brick_02'],malta:['Материал'],maestro:['maestro (1)_Material__2'],kenzo:['Ткань'],lui:['Ткань'],accord:['Fabric 131.001'],loft:['Ткань'],vivo:['Material.002','вставки']});
const hardware=m=>/ножк|каркас|метал|wood|metal|leg|frame|plastic|пластик|chrome|хром|стекл|glass|zipper/i.test(m?.name||'');
function classify(part,m){
 const name=(m?.name||'').replace(/ · FORMA .*$/,'');const family=String(part||'').split('/')[0],exact=explicitMaterials[part],known=familyMaterials[family];
 if(exact?.some(n=>name===n||name.startsWith(n+'_')&&/^\d+$/.test(name.slice(n.length+1))))return 'fabric';
 if(hardware(m)||part==='franco/franco-04.glb'&&name==='Материал.003')return 'hardware';
 if(known?.some(n=>name===n||name.startsWith(n+'_')&&/^\d+$/.test(name.slice(n.length+1))))return 'fabric';
 if(isFabric(m))return 'fabric';
 if(family==='forte'&&name==='Материал'||family==='brioni'&&name==='Материал'||family==='maestro'&&name==='maestro (1)_Material__3'||family==='vivo'&&name==='Material.004')return 'hardware';
 return 'unknown';
}
const isFabric=m=>/ткан|обив|кож|велюр|шенилл|букле|fabric|upholster|textile|leather|velvet|linen|cloth|chenille|boucl/i.test(m?.name||'')&&!/ножк|каркас|металл|wood|metal|leg|frame/i.test(m?.name||'');
function uvDensity(mesh,slot){
 const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv,ix=g.index;
 if(!p||!uv||p.count!==uv.count)return null;
 const matrix=mesh.matrixWorld.elements,groups=Array.isArray(mesh.material)?g.groups.filter(q=>q.materialIndex===slot):[{start:0,count:ix?.count||p.count}];
 let areas=0,good=0,samples=[];
 function edge(a,b){let x=p.getX(b)-p.getX(a),y=p.getY(b)-p.getY(a),z=p.getZ(b)-p.getZ(a);return [matrix[0]*x+matrix[4]*y+matrix[8]*z,matrix[1]*x+matrix[5]*y+matrix[9]*z,matrix[2]*x+matrix[6]*y+matrix[10]*z]}
 for(const range of groups)for(let i=range.start;i+2<Math.min(range.start+range.count,ix?.count||p.count);i+=3){
 let a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2,u=edge(a,b),v=edge(a,c);
 let area=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])*.5;
 if(!Number.isFinite(area)||area<1e-11)continue;areas+=area;
 let ux=uv.getX(b)-uv.getX(a),uy=uv.getY(b)-uv.getY(a),vx=uv.getX(c)-uv.getX(a),vy=uv.getY(c)-uv.getY(a),det=Math.abs(ux*vy-uy*vx)*.5;
 if(!Number.isFinite(det)||det<1e-12)continue;
 good+=area;samples.push([Math.sqrt(det/area),area]);
 }
 if(!areas||good/areas<.97||samples.length<1)return null;
 samples.sort((a,b)=>a[0]-b[0]);const quantile=q=>{let sum=0;for(const [d,w] of samples){sum+=w;if(sum>=good*q)return d}return samples.at(-1)[0]};
 const lo=quantile(.1),med=quantile(.5),hi=quantile(.9);
 if(!(med>0)||!Number.isFinite(med)||hi/lo>1.8)return null;
 return med;
}
const tiles=new Map();
function swatch(id,N=512){
 const cacheKey=id+':'+N;if(tiles.has(cacheKey))return tiles.get(cacheKey);
 const make=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c};
 const c=make(),height=make(),rough=make(),normal=make(),ctx=c.getContext('2d'),hc=height.getContext('2d'),rc=rough.getContext('2d'),nc=normal.getContext('2d');
 const img=ctx.createImageData(N,N),hi=hc.createImageData(N,N),ri=rc.createImageData(N,N),ni=nc.createImageData(N,N),heights=new Float32Array(N*N);
 const tau=Math.PI*2,fract=x=>x-Math.floor(x),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
 function hash(x,y,period){x=((x%period)+period)%period;y=((y%period)+period)%period;let k=Math.imul(x+1,374761393)^Math.imul(y+1,668265263);k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295}
 function noise(u,v,k){const X=u*k,Y=v*k,x=Math.floor(X),y=Math.floor(Y);let a=fract(X),b=fract(Y);a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hash(x,y,k),hash(x+1,y,k),a),mix(hash(x,y+1,k),hash(x+1,y+1,k),a),b)}
 function weave(u,v,k){const U=u*k,V=v*k,a=Math.cos(tau*U),b=Math.cos(tau*V),over=Math.cos(Math.PI*U)*Math.cos(Math.PI*V);return mix(a,b,.5+.45*over)}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
 const u=x/N,v=y/N,n=noise(u,v,48)-.5,f=hash(x,y,N)-.5,m=noise(u,v,8)-.5;let h=0,l=0;
 if(id==='herringbone'){
  // alternating twill direction; 8 columns = 20 mm per chevron at 160 mm tile width.
  const col=Math.floor(u*8),t=fract(u*8),dir=col%2===0?1:-1;
  const phase=v*28+(dir>0?t:1-t)*1.75;
  const rib=Math.tanh(2.1*Math.sin(tau*phase));
  const yarn=weave(u,v,64);
  h=.54*rib+.16*yarn+.16*n+.06*f;
  l=.28*rib+.08*yarn+.045*n+.035*m;
 }else if(id==='boucle'){
  const X=u*32,Y=v*32,ix=Math.floor(X),iy=Math.floor(Y),a=fract(X)-.5,b=fract(Y)-.5;
  const angle=hash(ix,iy,32)*tau,ca=Math.cos(angle),sa=Math.sin(angle);
  const R=Math.hypot((a*ca-b*sa)*1.16,(a*sa+b*ca)*.84);
  const ring=Math.exp(-Math.pow((R-.29)/.115,2)),strand=.22*weave(u,v,80);
  h=.76*ring+strand+.16*n+.09*f-.35;l=.24*ring+.075*strand+.07*n+.05*m-.08;
 }else if(id==='chenille'){
  const yarn=weave(u,v,36),nap=noise(u,v,72)-.5;
  h=.45*yarn+.38*nap+.13*f;l=.15*yarn+.12*nap+.07*m;
 }else if(id==='linen'){
  const yarn=weave(u,v,56),slub=noise(u,0,32)-.5,slub2=noise(0,v,32)-.5;
  h=.45*yarn+.21*(slub+slub2)+.14*n;l=.19*yarn+.075*(slub+slub2)+.04*m;
 }else if(id==='velvet'){
  const nap=noise(u,v,24)-.5,grain=noise(u,v,96)-.5;
  h=.28*nap+.18*grain+.06*f;l=.20*nap+.07*grain+.055*m;
 }else if(id==='wool'){
  const yarn=weave(u,v,42),fib=noise(u,v,64)-.5;
  h=.43*yarn+.23*fib+.08*f;l=.16*yarn+.10*fib+.055*m;
 }else if(id==='leather'){
  const ridge=Math.cos(tau*(u*22+noise(u,v,12)*1.8))*Math.cos(tau*(v*22+noise(v,u,12)*1.8));
  h=.29*ridge+.25*n+.05*f;l=.105*ridge+.075*n+.04*m;
 }else if(id==='corduroy'){
  const rib=Math.pow(Math.max(0,.5+.5*Math.cos(tau*u*24)),.65);
  h=.8*rib+.12*weave(u,v,64)+.12*n-.4;l=.30*rib+.035*n-.12;
 }else{
  const U=u*24,V=v*24,over=(Math.floor(U)+Math.floor(V))%2===0;
  const yarn=Math.cos(tau*(over?U:V)),threads=Math.cos(tau*(over?V*3:U*3));
  h=.50*yarn+.13*threads+.13*n;l=.22*yarn+.04*threads+.05*n;
 }
 const i=(y*N+x)*4;heights[y*N+x]=h;
 // A visibly structured diffuse map, not a nearly white image multiplied by the tint.
 const gray=clamp(Math.round(220+170*l),48,255),bump=clamp(Math.round(128+h*110),0,255),rv=clamp(Math.round(244-h*(id==='leather'?42:22)),100,255);
 img.data[i]=img.data[i+1]=img.data[i+2]=gray;img.data[i+3]=255;
 hi.data[i]=hi.data[i+1]=hi.data[i+2]=bump;hi.data[i+3]=255;
 ri.data[i]=ri.data[i+1]=ri.data[i+2]=rv;ri.data[i+3]=255;
 }
 const power={boucle:4.2,chenille:3,linen:2.8,velvet:1.15,wool:2.8,leather:1.9,herringbone:3.2,corduroy:4.2,basket:3.8}[id]||2.5;
 const at=(x,y)=>heights[((y+N)%N)*N+((x+N)%N)];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(at(x+1,y)-at(x-1,y))*power,dy=(at(x,y+1)-at(x,y-1))*power,d=Math.hypot(dx,dy,1),i=(y*N+x)*4;ni.data[i]=Math.round(127.5-127.5*dx/d);ni.data[i+1]=Math.round(127.5+127.5*dy/d);ni.data[i+2]=Math.round(127.5+127.5/d);ni.data[i+3]=255}
 ctx.putImageData(img,0,0);hc.putImageData(hi,0,0);rc.putImageData(ri,0,0);nc.putImageData(ni,0,0);const out={color:c,height,rough,normal};tiles.set(cacheKey,out);return out;
}
async function customCanvas(key,get){
 const bytes=await get(key);if(!bytes)throw Error('Файл ткани не найден на этом устройстве');
 const bmp=await createImageBitmap(new Blob([bytes]));try{const c=document.createElement('canvas'),s=Math.min(1,1024/Math.max(bmp.width,bmp.height));c.width=Math.max(1,Math.round(bmp.width*s));c.height=Math.max(1,Math.round(bmp.height*s));c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c}finally{bmp.close()}
}
// Classify otherwise unnamed, dominant upholstered surfaces from physical module bounds.
// Never use this heuristic for transparent, metallic, named hardware or small isolated parts.
function inferFabric(stats,overall,mat){
 if(!stats||!overall||!mat||mat.transparent||Number(mat.opacity??1)<.98||Number(mat.metalness??0)>.25||Number(mat.roughness??1)<.45||hardware(mat))return false;
 const h=overall.maxY-overall.minY,w=overall.maxX-overall.minX,z=overall.maxZ-overall.minZ;
 if(!(h>.12&&w>.12&&z>.12))return false;
 return stats.tris>=500&&stats.tris/overall.tris>=.45&&stats.maxY>=overall.minY+h*.85&&(stats.maxY-stats.minY)>=h*.38&&(stats.maxX-stats.minX)>=w*.55&&(stats.maxZ-stats.minZ)>=z*.45;
}
function geometryStats(T,model){
 const modules=new Map(),slots=new Map();
 function empty(){return {minX:Infinity,minY:Infinity,minZ:Infinity,maxX:-Infinity,maxY:-Infinity,maxZ:-Infinity,tris:0}}
 function add(q,p){q.minX=Math.min(q.minX,p.x);q.minY=Math.min(q.minY,p.y);q.minZ=Math.min(q.minZ,p.z);q.maxX=Math.max(q.maxX,p.x);q.maxY=Math.max(q.maxY,p.y);q.maxZ=Math.max(q.maxZ,p.z)}
 model.traverse(mesh=>{
 if(!mesh.isMesh)return;const source=mesh.userData.formaSofaSource;if(source&&!/^(franco|loft|vivo|maestro|forte|brioni|malta|kenzo|lui|accord)\//.test(source))return;
 const g=mesh.geometry,attrs=g.attributes.position,ix=g.index;if(!attrs)return;
 // Each wrapper is a separate physical module, including repeated instances of the same file.
 let root=mesh;while(root.parent&&root.parent!==model)root=root.parent;if(!source)root=model;
 const key=root.uuid||root;let overall=modules.get(key);if(!overall){overall=empty();modules.set(key,overall)}
 const list=Array.isArray(mesh.material)?mesh.material:[mesh.material],records=[];
 for(let i=0;i<list.length;i++){
 const stat=empty(),point=new T.Vector3(),groups=Array.isArray(mesh.material)?g.groups.filter(q=>q.materialIndex===i):[{start:0,count:ix?.count||attrs.count}];
 for(const q of groups){const end=Math.min(q.start+q.count,ix?.count||attrs.count);stat.tris+=Math.floor((end-q.start)/3);for(let k=q.start;k<end;k++){const j=ix?ix.getX(k):k,p=point.set(attrs.getX(j),attrs.getY(j),attrs.getZ(j)).applyMatrix4(mesh.matrixWorld);add(stat,p);add(overall,p)}}
 overall.tris+=stat.tris;records.push({stat,overall});
 }slots.set(mesh,records);
 });return slots;
}
const photoAssets={linen:'rough_linen',velvet:'velour_velvet'};
const photoCache=new Map();
async function photoMaps(id){
 const asset=photoAssets[id];if(!asset)return null;
 if(photoCache.has(id))return photoCache.get(id);
 const task=(async()=>{let manifest=null;try{let res=await fetch('https://api.polyhaven.com/files/'+asset,{signal:AbortSignal.timeout(4500)});if(res.ok)manifest=await res.json()}catch{}
 const fetchMap=async(k)=>{const url=manifest?.[k]?.['1k']?.jpg?.url||'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+asset+'/'+asset+'_'+k+'_1k.jpg';const res=await fetch(url,{signal:AbortSignal.timeout(9000)});if(!res.ok)throw Error(asset+' '+k+' HTTP '+res.status);const bmp=await createImageBitmap(await res.blob());try{const canvas=document.createElement('canvas');canvas.width=bmp.width;canvas.height=bmp.height;canvas.getContext('2d').drawImage(bmp,0,0);return canvas}finally{bmp.close()}};
 const [color,normal,rough]=await Promise.all(['diff','nor_gl','rough'].map(fetchMap));
 // Neutralize source red/blue hue, retain measured lightness variations; use the user-selected tint.
 const ctx=color.getContext('2d'),im=ctx.getImageData(0,0,color.width,color.height),a=im.data;let mean=0;
 for(let i=0;i<a.length;i+=4)mean+=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];mean/=a.length/4;
 for(let i=0;i<a.length;i+=4){const y=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2],v=Math.max(115,Math.min(255,216+(y-mean)*(id==='velvet'?.35:.7)));a[i]=a[i+1]=a[i+2]=v}ctx.putImageData(im,0,0);
 return {color,normal,rough,photo:true,asset};})();
 photoCache.set(id,task);try{return await task}catch(e){photoCache.delete(id);console.warn('FORMA photographic PBR unavailable',e);return null}
}
async function apply(T,model,raw,get){
 const c=normalized(raw);if(!c)return {applied:0,skipped:0};
 const p=presets[c.id],maps=c.id==='custom'?{color:await customCanvas(c.key,get)}:(await photoMaps(c.id)||swatch(c.id));if(!maps.photo&&photoAssets[c.id]&&!raw.photoFallbackTile)c.tile=c.id==='velvet'?128:128;
 model.updateMatrixWorld(true);const stats=geometryStats(T,model);let applied=0,skipped=0,unknown=0,repaired=0,inferred=0,colorOnly=0;
 function texture(image,d,isColor){
 let t=new T.CanvasTexture(image);t.wrapS=t.wrapT=T.RepeatWrapping;t.flipY=false;t.colorSpace=isColor?T.SRGBColorSpace:T.NoColorSpace;
 const width=c.tile/1000,height=width*image.height/image.width;
 t.repeat.set(1/(d*width),1/(d*height));t.rotation=c.angle*Math.PI/180;t.anisotropy=4;t.needsUpdate=true;return t;
 }
 model.traverse(mesh=>{
 if(!mesh.isMesh)return;const multi=Array.isArray(mesh.material),materials=multi?mesh.material.slice():[mesh.material];
 for(let i=0;i<materials.length;i++){
 const original=materials[i];const part=mesh.userData.formaSofaSource;let role=classify(part,original);const bounds=stats.get(mesh)?.[i];if(role==='unknown'&&bounds&&inferFabric(bounds.stat,bounds.overall,original)){role='fabric';inferred++}if(role!=='fabric'){if(role==='unknown')unknown++;continue}
 let d=uvDensity(mesh,i),uvRepaired=false;if((!d||part==='franco/franco-04.glb')&&window.FormaSofaUVRepair&&!mesh.userData.formaUVRepair){const repair=window.FormaSofaUVRepair.repair(mesh,T,i);if(repair){const old=mesh.geometry,oldDensity=d;mesh.geometry=repair.geometry;d=uvDensity(mesh,i);if(!d){mesh.geometry=old;repair.geometry.dispose();d=oldDensity}else{repaired++;uvRepaired=true;mesh.userData.formaUVRepair={charts:repair.charts,retained:repair.retained,rebuilt:repair.rebuilt};}}}if(!d){skipped++;colorOnly++;}
 // Use one WebGL shader path for every upholstery, including leather, to avoid optional sheen shader variants on mobile GPUs.
 const opts={name:original.name+' · FORMA '+p[0],color:c.color,metalness:0,roughness:maps.photo?1:p[1],side:original.side,opacity:original.opacity,transparent:original.transparent,dithering:true};
 const m=c.id==='velvet'||c.id==='chenille'||c.id==='linen'?new T.MeshPhysicalMaterial({...opts,sheen:c.id==='velvet'?.53:.40,sheenColor:new T.Color(c.color).lerp(new T.Color(0xffffff),.35),sheenRoughness:c.id==='velvet'?.88:.95}):new T.MeshStandardMaterial(opts);m.userData.formaFabricId=c.id;m.userData.interiorLightingSurface=true;
 // Fine material-space nap independent of legacy UV charts; no geometry changes.
 if(c.id==='velvet'||c.id==='chenille'||c.id==='linen'){
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vFormaClothPos;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFormaClothPos=(modelMatrix*vec4(transformed,1.0)).xyz;');
 shader.fragmentShader='varying vec3 vFormaClothPos;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 cp=vFormaClothPos*680.0;float pixel=max(length(dFdx(cp)),length(dFdy(cp)));float fade=1.0-smoothstep(.35,2.5,pixel);
 float nap=sin(cp.x*2.41+sin(cp.y*1.7))*sin(cp.z*2.17+cp.y*1.51);
 float cloud=sin(cp.x*.018+cp.y*.031)*sin(cp.z*.025-cp.y*.016);
 diffuseColor.rgb*=1.0+nap*.065*fade+cloud*.025;
 `);
 };m.customProgramCacheKey=()=> 'forma-cloth-nap-v1';
 }
 if(d){m.map=texture(maps.color,d,true);if(maps.rough)m.roughnessMap=texture(maps.rough,d,false);
 if(maps.normal){m.normalMap=texture(maps.normal,d,false);m.normalScale.set(c.id==='velvet'?.26:.48,c.id==='velvet'?.26:.48)}else if(maps.height){m.bumpMap=texture(maps.height,d,false);m.bumpScale=.001}}
 // Never retain an old upholstery normal map: it can override the new bump map and keep the leather appearance.
 materials[i]=m;applied++;
 }
 mesh.material=multi?materials:materials[0];
 });
 return {applied,skipped,unknown,repaired,inferred,colorOnly,photo:!!maps.photo,source:maps.asset||'procedural'};
}
const fabricPreviewSources=Object.freeze({"boucle":{"url":"https://cdn.meshy.ai/landing-assets/textures/fabric/cream-boucle/cream-boucle-preview.webp","source":"Meshy · CC0 · AI","zoom":1.7},"chenille":{"url":"https://cdn.polyhaven.com/asset_img/renders/caban/reference.jpg?height=440&quality=95&v=60d6ce4d","source":"Poly Haven · аналог ворса","zoom":1.15,"approx":true},"linen":{"url":"https://cdn.polyhaven.com/asset_img/renders/rough_linen/reference.jpg?height=440&quality=95&v=e0220d40","source":"Poly Haven · CC0","zoom":1.15},"velvet":{"url":"https://cdn.polyhaven.com/asset_img/renders/velour_velvet/reference.JPG?height=440&quality=95&v=78f4b9e4","source":"Poly Haven · аналог велюра","zoom":1.15,"approx":true},"wool":{"url":"https://cdn.meshy.ai/landing-assets/textures/fabric/grey-wool-weave/grey-wool-weave-color.webp","source":"ambientCG / Meshy · CC0","zoom":3},"leather":{"url":"https://cdn.polyhaven.com/asset_img/primary/brown_leather.png?height=440&quality=95&v=12e0f851","source":"Poly Haven · CC0","zoom":1.3},"herringbone":{"url":"https://cdn.polyhaven.com/asset_img/renders/poly_wool_herringbone/reference.jpg?height=440&quality=95&v=21be4e99","source":"Poly Haven · CC0","zoom":1.3},"corduroy":{"url":"https://cdn.polyhaven.com/asset_img/renders/ribbed_corduroy/reference.jpg?height=440&quality=95&v=1122e267","source":"Poly Haven · CC0","zoom":1.25},"basket":{"url":"https://proctexture.com/preview-gallery/fabric/basket-weave/3d-plane.webp","source":"ProcTexture · CC0 · рендер","zoom":2.2}});
function fields(root,a,api){
 const wrap=document.createElement('section');wrap.style.cssText='border:1px solid #7775;border-radius:10px;padding:10px;margin:10px 0;display:grid;gap:7px';
 const h=document.createElement('strong');h.textContent='FORMA · Обивка';wrap.append(h);
 function update(value){api.checkpoint();a.upholstery=value?{...value}:null;api.refresh();api.msg(value?'Обивка: '+presets[value.id][0]+' · '+value.color:'Оригинальная обивка')}
 const file=document.createElement('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';file.hidden=true;wrap.append(file);
 file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>8*1024*1024)throw Error('Максимальный размер 8 МБ');const key='forma-sofa-fabric-'+crypto.randomUUID(),bytes=await f.arrayBuffer();const bmp=await createImageBitmap(new Blob([bytes]));bmp.close();await api.store(key,bytes);update({...defaults('custom'),key})}catch(e){api.msg(e.message)}};
 const c=normalized(a.upholstery);
 const previewGrid=document.createElement('div');previewGrid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;min-width:0';
 const labels={boucle:'Мягкие петли',chenille:'Бархатистый ворс',linen:'Натуральное плетение',velvet:'Тонкий ворс',wool:'Шерстяное волокно',leather:'Натуральное зерно',herringbone:'Рисунок ёлочка',corduroy:'Мелкий рубчик',basket:'Объёмная рогожка'};
 function card(id){
 const selected=c?.id===id,p=presets[id],tone=selected?c.color:hex(p[3]);
 const tile=document.createElement('div');tile.style.cssText='min-width:0;overflow:hidden;border:1px solid '+(selected?'#b79b70':'#7775')+';border-radius:8px;padding:4px;display:grid;gap:4px;box-shadow:'+(selected?'0 0 0 1px #b79b70':'none');
 const button=document.createElement('button');button.type='button';button.setAttribute('aria-pressed',String(selected));button.style.cssText='width:100%;min-width:0;display:grid;gap:4px;padding:0;border:0;background:transparent;text-align:left;white-space:normal;line-height:1.2';
 const img=document.createElement('canvas');img.width=128;img.height=88;img.style.cssText='width:100%;height:auto;aspect-ratio:1.45;display:block;border-radius:5px';
 const ctx=img.getContext('2d'),map=swatch(id,128),height=map.height.getContext('2d').getImageData(0,0,128,128).data,out=ctx.createImageData(128,88);
 const rgb=[parseInt(tone.slice(1,3),16),parseInt(tone.slice(3,5),16),parseInt(tone.slice(5,7),16)];
 for(let y=0;y<88;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,h=height[i],dx=height[(y*128+(x+1)%128)*4]-height[(y*128+(x+127)%128)*4],dy=height[(((y+1)%128)*128+x)*4]-height[(((y+127)%128)*128+x)*4];const relief=1+(h-128)*.0022+(dx+dy)*.003;for(let k=0;k<3;k++)out.data[i+k]=Math.max(0,Math.min(255,rgb[k]*relief));out.data[i+3]=255}
 ctx.putImageData(out,0,0);
 const visual=document.createElement('div');visual.style.cssText='position:relative;isolation:isolate;overflow:hidden;display:block;aspect-ratio:1.3;border-radius:6px;background:'+tone;
 img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block';
 visual.append(img);
 const ref=fabricPreviewSources[id], photo=document.createElement('img');photo.alt=p[0]+' · визуальный образец фактуры';photo.title=ref.source;photo.decoding='async';photo.loading='lazy';photo.referrerPolicy='no-referrer';
 photo.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale('+ref.zoom+');filter:grayscale(1) contrast(1.12);mix-blend-mode:luminosity;opacity:0;transition:opacity .18s';
 photo.onload=()=>{img.style.opacity='0';photo.style.opacity='0.88';visual.dataset.preview='reference';};photo.onerror=()=>{photo.remove();visual.dataset.preview='procedural';};photo.src=ref.url;visual.append(photo);
 const name=document.createElement('span');name.textContent=p[0];name.style.cssText='font-size:11px;font-weight:650;overflow-wrap:anywhere';
 button.append(visual,name);button.title=labels[id]+' · '+ref.source;button.onclick=e=>{e.preventDefault();e.stopPropagation();update(selected?c:defaults(id))};tile.append(button);
 const palette=document.createElement('div');palette.style.cssText='display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px';
 for(const shade of palettes[id]){const b=document.createElement('button');b.type='button';b.title=p[0]+' '+shade;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(selected&&tone===shade));b.style.cssText='min-width:0;width:100%;padding:0;aspect-ratio:1;border-radius:50%;background:'+shade+';border:1px solid '+(selected&&tone===shade?'#e0b780':'#7775')+';'+(selected&&tone===shade?'box-shadow:0 0 0 1px #b79b70;':'');b.onclick=e=>{e.preventDefault();e.stopPropagation();update({... (selected?c:defaults(id)),color:shade})};palette.append(b)}
 tile.append(palette);return tile;
 }
 for(const id of Object.keys(palettes))previewGrid.append(card(id));
 const own=document.createElement('button');own.type='button';own.textContent=c?.id==='custom'?'Своя ткань · выбрана':'＋ Своя ткань';own.style.cssText='min-height:74px;white-space:normal;border:1px dashed #b79b70;border-radius:8px';own.onclick=()=>file.click();previewGrid.append(own);wrap.append(previewGrid);
 const reset=document.createElement('button');reset.type='button';reset.textContent='Вернуть оригинальную обивку';reset.disabled=!c;reset.onclick=()=>update(null);wrap.append(reset);
 if(c){
 const color=document.createElement('input');color.type='color';color.value=c.color;color.onchange=()=>update({...c,color:color.value});const label=document.createElement('label');label.textContent='Цвет ткани';label.append(color);wrap.append(label);
 
 for(const [name,key,min,max,step] of [['Ширина одного повтора, мм','tile',10,2000,1],['Поворот плетения, °','angle',0,359,1]]){const l=document.createElement('label');l.textContent=name;const n=document.createElement('input');n.type='number';n.min=min;n.max=max;n.step=step;n.value=c[key];n.onchange=()=>update({...c,[key]:Math.max(min,Math.min(max,Number(n.value)||min))});l.append(n);wrap.append(l)}
 }
 if(c&&c.id!=='custom'){const sample=document.createElement('canvas');sample.width=256;sample.height=96;sample.style.cssText='width:100%;height:72px;border-radius:6px;object-fit:cover';const ctx=sample.getContext('2d');ctx.fillStyle=c.color;ctx.fillRect(0,0,256,96);ctx.globalCompositeOperation='multiply';ctx.drawImage(swatch(c.id).color,0,0,256,256);wrap.append(sample)}
 const note=document.createElement('small');note.textContent='Карточки — визуальные референсы (Poly Haven, Meshy, ProcTexture); шенилл и мохер — близкие аналоги. Лён и велюр: фотокарты PBR Poly Haven при доступности сети, иначе процедурный резерв. Остальные ткани пока процедурные. При отсутствии сети показан локальный образец. Для своей ткани загрузите бесшовную карту.';wrap.append(note);root.append(wrap)
}
window.FormaSofaFabrics={presets,palettes,swatch,fabricTileMM,fabricPreviewSources,explicitMaterials,classify,inferFabric,sofa,defaults,normalized,uvDensity,apply,fields};
})();
