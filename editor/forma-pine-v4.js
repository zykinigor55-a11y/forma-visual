import {createScotsPine} from './assets/pine-v4/scots-pine.mjs';
const types={solitary:.70,forest:.30,garden:.89};
const limit=(n,min,max,f)=>Math.max(min,Math.min(max,Number(n)||f));
const maps=new WeakMap();
function mats(T){
 if(maps.has(T))return maps.get(T);
 const base=new URL('./assets/pine-v4/',import.meta.url), loader=new T.TextureLoader();
 const images=['bark.jpg','normal.jpg','roughness.jpg','sprig.png'];
 const [c,n,r,s]=images.map((p,i)=>{
  const t=loader.load(new URL(p,base).href,undefined,undefined,(e)=>console.warn('FORMA Pine V4 image:',p,e?.message||'missing'));
  if(i<3)t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=4;return t;
 });
 c.colorSpace=s.colorSpace=T.SRGBColorSpace;
 const v={barkMap:c,barkNormalMap:n,barkRoughnessMap:r,foliageMap:s};maps.set(T,v);return v;
}
const isMobile=()=>globalThis.matchMedia?.('(max-width: 860px), (pointer: coarse)').matches===true;
function treeSeed(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
export function createFormaPineV4(T,instance,growth){
 const tree=new T.Group();
 const height=limit(instance?.height,.25,40,14),diameter=limit(instance?.diameter,.2,30,7.3);
 const pine={age:limit(growth?.age,3,150,40),seed:treeSeed((instance?.id||'pine')+':'+(growth?.seed||1)),height,openness:types[growth?.pineType]??types.solitary,materials:mats(T)};
 let body=null;
 Object.assign(tree.userData,{species:'pine',formaPineV4:true,botanicalLod:true,botanicalMode:isMobile()?'tablet':'standard',physicalHeight:height,crownDiameter:diameter});
 tree.userData.formaPineV4SetTier=tier=>{
  // Render only one version of the tree and create higher tiers only when requested.
  const level=tier==='near'?0:tier==='middle'?1:2;
  const next=createScotsPine(T,{...pine,lod:level}).group;
  const b=new T.Box3().setFromObject(next,true),e=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  if(!(e.y>0&&e.x>0&&e.z>0))throw new Error('Empty Scots pine V4');
  const w=diameter/Math.max(e.x,e.z), h=height/e.y;
  next.scale.set(w,h,w);next.position.set(-c.x*w,-b.min.y*h,-c.z*w);
  next.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;m.userData.formaPineV4Part=true;});
  tree.add(next);
  if(body){tree.remove(body);body.traverse(m=>{if(!m.isMesh)return;m.geometry?.dispose();m.material?.dispose();});}
  body=next;tree.userData.botanicalCurrentLod=tier;tree.userData.formaPineTriangles=body.userData.stats.triangles;
  return tier;
 };
 tree.userData.formaPineV4SetTier('far');return tree;
}
