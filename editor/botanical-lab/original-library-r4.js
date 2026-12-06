// R4: original FORMA botanical models and shared forest LODs.
import {createNaturalOak,OAK_STAGES} from '../forma-landscape-3d-oak-r74.js?v=R74';
import {createNaturalBirch,BIRCH_STAGES} from '../forma-landscape-3d-birch-r56.js?v=R56';
import {createNaturalOak as oakLOD} from './oak-r74-forest.js';
import {createNaturalBirch as birchLOD} from './birch-r56-forest.js';
export const LIBRARY={oak:{ages:OAK_STAGES.map(p=>({years:p.age,h:p.height,w:p.diameter})),name:'Дуб R74'},birch:{ages:BIRCH_STAGES.map(p=>({years:p.age,h:p.height,w:p.diameter})),name:'Берёза R56'}};
export function originalTree(T,{id,age,height,diameter,seed,season,detail='near'}){
 const a=LIBRARY[id].ages[age]||LIBRARY[id].ages[1];
 const o={catalogId:id,id:'library-'+seed,variant:1,height,diameter,[id]:{age:a.years}};
 const build=id==='oak'?(detail==='near'?createNaturalOak:oakLOD):(detail==='near'?createNaturalBirch:birchLOD);
 return build(T,o,{season,labDetail:detail});
}
const cache=new WeakMap();
function rand(seed){let a=seed>>>0;return()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)}
function atlas(T,map,id,detail){
 if(!map?.image)throw Error('Нет оригинальной текстуры листа');
 let variants=cache.get(map);if(!variants){variants=new Map();cache.set(map,variants)}
 const key=id+'-'+detail;if(variants.has(key))return variants.get(key);
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),r=rand(id==='oak'?74:56);
 const count=detail==='far'?145:78;
 for(let i=0;i<count;i++){
  const a=r()*Math.PI*2,d=Math.sqrt(r())*.41,x=(.5+Math.cos(a)*d)*512,y=(.5+Math.sin(a)*d)*512;
  const sz=(detail==='far'?31:44)*(.64+r()*.72);
  ctx.save();ctx.translate(x,y);ctx.rotate(r()*Math.PI*2);ctx.drawImage(map.image,-sz*.5,-sz*.5,sz,sz*(id==='oak'?1.42:1.25));ctx.restore();
 }
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.name='FORMA original leaf cluster '+key;variants.set(key,texture);return texture;
}
function crownGeometry(T,mesh,{id,height,diameter,detail}){
 const far=detail==='far',step=Math.max(.18,Math.max(height,diameter)/(far?15:29));
 const cells=new Map(),m=new T.Matrix4(),v=new T.Vector3(),color=new T.Color();
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,m);v.setFromMatrixPosition(m);
  const key=[Math.floor(v.x/step),Math.floor(v.y/step),Math.floor(v.z/step)].join(',');
  let c=cells.get(key);if(!c){c={n:0,sum:new T.Vector3(),min:v.clone(),max:v.clone(),col:new T.Color(0,0,0)};cells.set(key,c)}
  c.n++;c.sum.add(v);c.min.min(v);c.max.max(v);if(mesh.instanceColor){mesh.getColorAt(i,color);c.col.r+=color.r;c.col.g+=color.g;c.col.b+=color.b}else{c.col.r++;c.col.g++;c.col.b++}
 }
 const pos=[],uv=[],colors=[],idx=[],rng=rand(7361);
 for(const c of cells.values()){
  const center=c.sum.multiplyScalar(1/c.n),sz=c.max.clone().sub(c.min),radius=Math.max(step*.24,Math.min(step*.88,Math.max(sz.x,sz.z,sz.y)*.75+step*.15)),r=radius*(far?1.14:1);
  const tone=c.col.multiplyScalar(1/c.n),offset=rng()*Math.PI;
  for(let j=0;j<2;j++){
   const angle=offset+j*Math.PI/2,u=new T.Vector3(Math.cos(angle),0,Math.sin(angle)),w=new T.Vector3(0,1,0),halfY=Math.max(step*.2,Math.min(step*.86,sz.y*.65+step*.16)),k=pos.length/3;
   for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const p=center.clone().addScaledVector(u,x*r).addScaledVector(w,y*halfY);pos.push(p.x,p.y,p.z);colors.push(tone.r,tone.g,tone.b)}
   uv.push(0,0,1,0,1,1,0,1);idx.push(k,k+1,k+2,k,k+2,k+3);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function sharedOriginal(T,opts){
 const root=originalTree(T,opts),parts=[];
 for(const node of root.children){
  if(!node.isMesh)continue;
  if(node.isInstancedMesh){
   const g=crownGeometry(T,node,opts),m=new T.MeshStandardMaterial({map:atlas(T,node.material.map,opts.id,opts.detail),color:node.material.color,vertexColors:true,alphaTest:.40,side:T.DoubleSide,roughness:.92,emissive:'#829268',emissiveIntensity:.055});
   parts.push({geometry:g,material:m});node.geometry.dispose();node.material.dispose();node.dispose();
  }else parts.push({geometry:node.geometry,material:node.material});
 }
 return parts;
}
