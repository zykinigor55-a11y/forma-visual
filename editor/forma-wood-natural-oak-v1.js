/* FORMA Wood 01: verified, aligned 30-board PBR collection. */
(()=>{'use strict';
const local='./wood-collection/natural-oak/';
const remote='https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual/gh-pages/editor/wood-collection/natural-oak/';
let manifestPromise;
async function manifest(){
 if(!manifestPromise)manifestPromise=(async()=>{
  for(const root of [local,remote]){
   try{
    const r=await fetch(root+'manifest.json',{signal:AbortSignal.timeout(8000),cache:'no-cache'});
    if(!r.ok)continue;
    const m=await r.json();
    if(m.id!=='forma-wood-01-natural-oak'||m.count!==30||m.grid?.[0]!==4||m.grid?.[1]!==8)continue;
    return {root,m};
   }catch{}
  }
  return null;
 })();
 return manifestPromise;
}
async function load(T){
 const info=await manifest();if(!info)return null;
 const {root,m}=info,portable=matchMedia('(any-pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent);
 const tier=portable?'mobile':'desktop',a=m.atlas?.[tier];
 if(!a||!a.tile||!a.files?.albedo||!a.files?.normal||!a.files?.roughness)return null;
 const loader=new T.TextureLoader();loader.setCrossOrigin('anonymous');
 const jobs=['albedo','normal','roughness'].map(async k=>{
  const t=await loader.loadAsync(root+a.files[k]);
  t.colorSpace=k==='albedo'?T.SRGBColorSpace:T.NoColorSpace;
  t.anisotropy=portable?4:8;t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  const w=a.tile[0]*4,h=a.tile[1]*8;
  if(t.image.width!==w||t.image.height!==h){t.dispose();throw Error('Wrong atlas size: '+k)}
  return t;
 });
 const result=await Promise.allSettled(jobs);
 if(result.some(x=>x.status==='rejected')){result.forEach(x=>{if(x.status==='fulfilled')x.value.dispose()});return null}
 const [map,normalMap,roughnessMap]=result.map(x=>x.value);
 return {map,normalMap,roughnessMap,manifest:m,tier,tile:a.tile,gutter:a.gutter,cols:4,rows:8,count:30};
}
function uv(pack,index,u,v){
 const [w,h]=pack.tile,g=pack.gutter;
 return [(index%pack.cols+(g+.5+Math.max(0,Math.min(1,u))*(w-2*g-1))/w)/pack.cols,
 (pack.rows-1-Math.floor(index/pack.cols)+(g+.5+(1-Math.max(0,Math.min(1,v)))*(h-2*g-1))/h)/pack.rows];
}
window.FormaNaturalOak={load,uv,manifest};
})();
