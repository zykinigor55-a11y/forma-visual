/* FORMA Oak 06: six independent generated texture images; no atlas sampling. */
(()=>{'use strict';
const COUNT=6,files=Array.from({length:COUNT},(_,i)=>'oak_0'+(i+1)+'_albedo.webp');
const roots=['./wood-collection/oak06/','https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual/gh-pages/editor/wood-collection/oak06/'];
let imagesPromise;
function image(url){return new Promise((resolve,reject)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>im.naturalWidth===2048&&im.naturalHeight===256?resolve(im):reject(Error('Неверный размер текстуры '+url));im.onerror=()=>reject(Error('Не удалось загрузить '+url));im.src=url})}
async function images(){
 if(!imagesPromise)imagesPromise=Promise.all(files.map(async f=>{for(const root of roots){try{return await image(root+f+'?v=06')}catch{}}throw Error('Не найдена плашка '+f)})).catch(e=>{imagesPromise=null;throw e});
 return imagesPromise;
}
function canvas(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h})}
async function materials(T,v){
 const ims=await images(),mobile=matchMedia('(any-pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent);
 const w=mobile?1024:2048,h=w/8;
 const tint={natural:[1,1,1],bleached:[1.08,1.10,1.13],sand:[1.04,1.02,.97],greige:[.96,.99,1.05],honey:[1.02,.92,.80]}[v.oakTint||'natural']||[1,1,1];
 const finish={matte:[.93,.36,.025,.88],oil:[.72,.27,.08,.53],lacquer:[.55,.32,.24,.49],semigloss:[.38,.26,.35,.34]}[v.finish]||[.72,.27,.08,.53];
 function texture(im,srgb){const t=new T.CanvasTexture(im);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=mobile?8:16;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;return t}
 return ims.map((im,boardIndex)=>{
  const c=canvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);
  const img=ctx.getImageData(0,0,w,h),pix=img.data,luma=new Float32Array(w*h),height=new Float32Array(w*h);
  // Mild chroma/contrast correction, preserve each board's grain and neutral color.
  let avg=0;for(let i=0;i<pix.length;i+=4)avg+=(.2126*pix[i]+.7152*pix[i+1]+.0722*pix[i+2]);avg/=w*h;
  for(let i=0;i<pix.length;i+=4){const y=.2126*pix[i]+.7152*pix[i+1]+.0722*pix[i+2],base=avg+(y-avg)*.92;for(let k=0;k<3;k++)pix[i+k]=Math.max(0,Math.min(255,base+(pix[i+k]-y)*.91));}
  ctx.putImageData(img,0,0);
  for(let j=0;j<luma.length;j++)luma[j]=(pix[j*4]*.2126+pix[j*4+1]*.7152+pix[j*4+2]*.0722)/255;
  const at=(x,y)=>luma[Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x))];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x; height[i]=(luma[i]-(at(x-4,y)+at(x+4,y)+at(x,y-4)+at(x,y+4))*.25)*.65}
  const nc=canvas(w,h),rc=canvas(w,h),sc=canvas(w,h),ng=nc.getContext('2d'),rg=rc.getContext('2d'),sg=sc.getContext('2d'),ni=ng.createImageData(w,h),ri=rg.createImageData(w,h),si=sg.createImageData(w,h);
  const hh=(x,y)=>height[Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x))];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,dx=(hh(x+1,y)-hh(x-1,y))*1.15,dy=(hh(x,y+1)-hh(x,y-1))*1.15,len=Math.hypot(dx,dy,1);
   ni.data[i]=127.5-dx/len*127.5;ni.data[i+1]=127.5+dy/len*127.5;ni.data[i+2]=127.5+127.5/len;ni.data[i+3]=255;
   const grain=(at(x-2,y)+at(x+2,y)+at(x,y-2)+at(x,y+2))*.25;const broad=(at(x-24,y)+at(x+24,y)+at(x,y-9)+at(x,y+9))*.25;const pore=Math.abs(height[y*w+x]);const variation=[-.045,.035,-.012,.055,-.03,.012][boardIndex];const r=Math.max(.42,Math.min(.98,.73+variation+(broad-grain)*1.45+pore*.8+(0.50-grain)*.24));const rv=Math.round(r*255);ri.data[i]=ri.data[i+1]=ri.data[i+2]=rv;ri.data[i+3]=255;si.data[i]=si.data[i+1]=si.data[i+2]=255;si.data[i+3]=Math.round(255*Math.max(.70,Math.min(1,1-(r-.42)*.40)));
  }
  ng.putImageData(ni,0,0);rg.putImageData(ri,0,0);sg.putImageData(si,0,0);
  const roughnessMap=texture(rc,false);const m=new T.MeshPhysicalMaterial({map:texture(c,true),normalMap:texture(nc,false),roughnessMap,clearcoatRoughnessMap:roughnessMap,specularIntensityMap:texture(sc,false),specularIntensity:1,normalScale:new T.Vector2(finish[1],finish[1]),roughness:finish[0],clearcoat:finish[2],clearcoatRoughness:finish[3],metalness:0,ior:1.48,anisotropy:.19,anisotropyRotation:0,vertexColors:true,dithering:true,side:T.DoubleSide});m.userData.oak06Reflection=true;m.userData.oak06Index=boardIndex;
  m.color.setRGB(...tint);m.userData.interiorLightingSurface=true;m.userData.interiorReflection=1.05;return m;
 });
}
function rect(b){return b.shape||[{x:b.x,z:b.z},{x:b.X,z:b.z},{x:b.X,z:b.Z},{x:b.x,z:b.Z}]}
function edgeNear(a,b,tol){
 for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<1e-8)continue;const ux=dx/L,uz=dz/L;
  for(let j=0;j<b.length;j++){const r=b[j],s=b[(j+1)%b.length],ex=s.x-r.x,ez=s.z-r.z,E=Math.hypot(ex,ez);if(E<1e-8||Math.abs(ux*ez-uz*ex)/E>1e-5)continue;
   if(Math.abs((r.x-p.x)*uz-(r.z-p.z)*ux)>tol||Math.abs((s.x-p.x)*uz-(s.z-p.z)*ux)>tol)continue;
   const t0=(r.x-p.x)*ux+(r.z-p.z)*uz,t1=(s.x-p.x)*ux+(s.z-p.z)*uz;
   if(Math.min(L,Math.max(t0,t1))-Math.max(0,Math.min(t0,t1))>.0001)return true;
  }
 }return false;
}
function neighbors(lay,v){
 const B=lay.boards,N=B.length,adj=Array.from({length:N},()=>new Set()),grid=new Map(),tol=Math.max(.0001,(Number(v.gap)||0)/1000)+.00015,step=Math.max(.12,(Number(v.width)||190)/1000);
 const polys=B.map(b=>rect(b).map(b.world||lay.world));
 for(let i=0;i<N;i++){
  const p=polys[i],xs=p.map(q=>q.x),zs=p.map(q=>q.z),x0=Math.floor((Math.min(...xs)-tol)/step),x1=Math.floor((Math.max(...xs)+tol)/step),z0=Math.floor((Math.min(...zs)-tol)/step),z1=Math.floor((Math.max(...zs)+tol)/step),near=new Set();
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){let k=x+':'+z,cell=grid.get(k);if(!cell){cell=[];grid.set(k,cell)}for(const j of cell)near.add(j);cell.push(i)}
  for(const j of near)if(edgeNear(p,polys[j],tol)){adj[i].add(j);adj[j].add(i)}
 }return adj;
}
function distribute(lay,v,hash){
 const adj=neighbors(lay,v),N=adj.length;
 // Smallest-last graph ordering: a planar edge-neighbor graph can be colored in six colors.
 const degree=adj.map(s=>s.size),buckets=Array.from({length:Math.max(0,...degree)+1},()=>new Set());
 degree.forEach((d,i)=>buckets[d].add(i));
 const removed=new Uint8Array(N),order=[];
 for(let k=0;k<N;k++){let d=0;while(d<buckets.length&&!buckets[d].size)d++;if(d===buckets.length)throw Error('Ошибка графа соседства');const i=buckets[d].values().next().value;buckets[d].delete(i);removed[i]=1;order.push(i);for(const j of adj[i])if(!removed[j]){buckets[degree[j]].delete(j);degree[j]--;buckets[degree[j]].add(j)}}
 const color=new Int16Array(N).fill(-1),usage=new Uint32Array(COUNT);
 for(let k=N-1;k>=0;k--){const i=order[k],forbidden=new Set([...adj[i]].map(j=>color[j])),options=Array.from({length:COUNT},(_,c)=>c).filter(c=>!forbidden.has(c));
  if(!options.length)throw Error('Шести рисунков недостаточно для данной схемы: проверьте геометрию укладки');
  options.sort((a,b)=>usage[a]-usage[b]||hash(i,a,Number(v.seed)||1)-hash(i,b,Number(v.seed)||1));
  const c=options[0];color[i]=c;usage[c]++;lay.boards[i].index=c;lay.boards[i].shade=.982+hash(i,42,Number(v.seed)||1)*.036;
 }
 let links=0;for(let i=0;i<N;i++)for(const j of adj[i])if(j>i){links++;if(color[i]===color[j])throw Error('Повтор соседних плашек')}
 lay.oak06={boards:N,links,usage:[...usage],conflicts:0};return lay;
}
const attached=new WeakSet();
function attachFinish(m){
 if(!m.userData.oak06Reflection||attached.has(m))return;
 attached.add(m);
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer);
  shader.vertexShader='attribute float oakFinish;\nvarying float vOakFinish;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOakFinish=oakFinish;');
  shader.fragmentShader='varying float vOakFinish;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*vOakFinish,.12,1.);');
 };
 m.customProgramCacheKey=()=>key+'|oak06-individual-finish';m.needsUpdate=true;
}
window.FormaOak06={images,materials,distribute,neighbors,attachFinish,count:COUNT};
})();