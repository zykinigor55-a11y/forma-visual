// R8: preserve original connected leaf/frond geometry, use shared reduced 3D prototypes.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=x=>{x=Math.imul(x^x>>>16,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return((x^x>>>16)>>>0)/4294967296};
function faces(g,start,count){const idx=g.index,end=Math.min(start+count,idx?idx.count:g.attributes.position.count),out=[];for(let i=start;i+2<end;i+=3)out.push([idx?idx.getX(i):i,idx?idx.getX(i+1):i+1,idx?idx.getX(i+2):i+2]);return out}
function components(tris,n){
 const p=new Int32Array(n);p.fill(-1);
 function find(x){let a=x;while(p[a]>=0)a=p[a];while(x!==a){const q=p[x];p[x]=a;x=q}return a}
 function join(a,b){a=find(a);b=find(b);if(a===b)return;if(p[a]>p[b]){const c=a;a=b;b=c}p[a]+=p[b];p[b]=a}
 for(const t of tris){join(t[0],t[1]);join(t[0],t[2])}
 const groups=new Map();for(const t of tris){const k=find(t[0]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t)}return [...groups.values()];
}
function output(T){return {pos:[],normal:[],uv:[],colors:[],index:[],T}}
function emit(out,g,tris,m,scale=1,center=null,tint=null){
 const T=out.T,a=g.attributes.position,normal=g.attributes.normal,uv=g.attributes.uv,col=g.attributes.color,nm=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3(),n=new T.Vector3(),remap=new Map();
 const color=tint||new T.Color(1,1,1);
 for(const tri of tris)for(const i of tri){let k=remap.get(i);if(k===undefined){k=out.pos.length/3;remap.set(i,k);v.fromBufferAttribute(a,i);if(center&&scale!==1)v.sub(center).multiplyScalar(scale).add(center);v.applyMatrix4(m);out.pos.push(v.x,v.y,v.z);if(normal)n.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize();else n.set(0,1,0);out.normal.push(n.x,n.y,n.z);out.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0);out.colors.push((col?col.getX(i):1)*color.r,(col?col.getY(i):1)*color.g,(col?col.getZ(i):1)*color.b)}out.index.push(k)}
}
function centerOf(T,g,tri){const c=new T.Vector3(),v=new T.Vector3(),a=g.attributes.position;const seen=new Set();for(const t of tri)for(const i of t)if(!seen.has(i)){seen.add(i);c.add(v.fromBufferAttribute(a,i))}return c.multiplyScalar(1/Math.max(1,seen.size))}
function finish(out){const T=out.T,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(out.normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(out.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(out.colors,3));g.setIndex(out.index);g.computeBoundingSphere();return g}
// Coarse connected meshes (stems or joined leaf strips): collapse nearby vertices,
// keep coherent triangles and material boundaries, never random holes in a surface.
function clustered(T,g,tris,m,target,out){
 const a=g.attributes.position,box=new T.Box3(),v=new T.Vector3();for(const t of tris)for(const i of t)box.expandByPoint(v.fromBufferAttribute(a,i));const size=box.getSize(new T.Vector3()),diag=Math.max(size.length(),.00001);
 let step=diag/Math.max(3,Math.sqrt(target)*1.1),chosen=tris;
 for(let pass=0;pass<8;pass++){
  const cell=new Map(),remap=new Map(),seen=new Set(),next=[];
  function id(i){if(remap.has(i))return remap.get(i);v.fromBufferAttribute(a,i).sub(box.min);const u=g.attributes.uv;const key=[Math.round(v.x/step),Math.round(v.y/step),Math.round(v.z/step),u?Math.round(u.getX(i)*12):0,u?Math.round(u.getY(i)*12):0].join(',');if(!cell.has(key))cell.set(key,i);const r=cell.get(key);remap.set(i,r);return r}
  for(const t of tris){const x=id(t[0]),y=id(t[1]),z=id(t[2]);if(x===y||y===z||z===x)continue;const k=[x,y,z].sort((a,b)=>a-b).join(',');if(seen.has(k))continue;seen.add(k);next.push([x,y,z])}
  if(next.length)chosen=next;if(next.length<=target&&next.length>0)break;step*=1.65;
 }
 emit(out,g,chosen,m);
}
export function volumeLOD(T,root,id,quality=1){
 root.updateMatrixWorld(true);const jobs=[];
 root.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;const g=o.geometry,groups=Array.isArray(o.material)?g.groups:[{start:0,count:g.index?.count||g.attributes.position.count,materialIndex:0}];
 for(const q of groups){const material=Array.isArray(o.material)?o.material[q.materialIndex]:o.material;if(!material)continue;const tris=faces(g,q.start,q.count);if(tris.length)jobs.push({o,g,material,tris,total:tris.length*(o.isInstancedMesh?o.count:1)})}});
 const total=jobs.reduce((n,j)=>n+j.total,0),budget=Math.max(450,Math.round((id==='fern-original'?10000:id==='boxwood'?8500:id==='nana'?7000:8500)*Math.max(.05,Math.min(4,Number(quality)||1)))),parts=new Map();
 const m=new T.Matrix4(),world=new T.Matrix4(),tint=new T.Color(),ctr=new T.Vector3();
 for(const j of jobs){const {o,g,material,tris}=j;let out=parts.get(material);if(!out){out=output(T);parts.set(material,out)}
  const goal=Math.max(24,Math.round(budget*j.total/Math.max(1,total)));
  if(o.isInstancedMesh){const stride=Math.max(1,Math.ceil(j.total/goal)),a=g.attributes.position;g.computeBoundingBox();g.boundingBox.getCenter(ctr);
   for(let i=0;i<o.count;i+=stride){o.getMatrixAt(i,m);world.multiplyMatrices(o.matrixWorld,m);if(o.instanceColor)o.getColorAt(i,tint);else tint.setRGB(1,1,1);const grow=material.map||material.side===T.DoubleSide?clamp(Math.pow(stride,.27),1,1.65):1;emit(out,g,tris,world,grow,ctr,tint)}continue}
  if(tris.length<=goal){emit(out,g,tris,o.matrixWorld);continue}
  const groups=components(tris,g.attributes.position.count),small=groups.filter(x=>x.length<=90),large=groups.filter(x=>x.length>90);
  const sumSmall=small.reduce((n,x)=>n+x.length,0);
  // Sample whole leaf components in spatially shuffled order, not single faces.
  if(small.length){const target=Math.max(12,goal*sumSmall/tris.length),stride=Math.max(1,Math.ceil(sumSmall/target)),cells=new Map();
   for(let i=0;i<small.length;i++){const c=centerOf(T,g,small[i]);const w=c.clone().applyMatrix4(o.matrixWorld);const key=[Math.floor(w.x*12),Math.floor(w.y*12),Math.floor(w.z*12)].join(',');if(!cells.has(key))cells.set(key,[]);cells.get(key).push({tris:small[i],c,i})}
   const all=[];const lists=[...cells.values()];let max=0;for(const list of lists)max=Math.max(max,list.length);for(let k=0;k<max;k++)for(const list of lists)if(k<list.length)all.push(list[k]);
   // One deterministic representative per stride; preserve both interior and exterior.
   for(let i=0;i<all.length;i+=stride){const k=Math.min(all.length-1,i+Math.floor(hash(i+17)*stride)),e=all[k];emit(out,g,e.tris,o.matrixWorld,clamp(Math.pow(stride,.24),1,2.1),e.c)}
  }
  for(const tr of large){const target=Math.max(12,Math.round(goal*tr.length/tris.length));if(tr.length<target*1.2)emit(out,g,tr,o.matrixWorld);else clustered(T,g,tr,o.matrixWorld,target,out)}
 }
 return [...parts].filter(([,out])=>out.index.length).map(([material,out])=>{const mat=material.clone();mat.vertexColors=true;mat.side=T.DoubleSide;return {geometry:finish(out),material:mat}});
}
export function turfTexture(T){
 const c=document.createElement('canvas');c.width=c.height=1024;const ctx=c.getContext('2d'),img=ctx.createImageData(1024,1024);
 const noise=(x,y,s)=>{const u=x/s,v=y/s,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,f=a*a*(3-2*a),g=b*b*(3-2*b),period=1024/s;const h=(x,y)=>hash(Math.imul((x%period+period)%period+13,73856093)^Math.imul((y%period+period)%period+7,19349663));return (h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g};
 for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){const k=(y*1024+x)*4,v=(noise(x,y,128)-.5)*26+(noise(x,y,32)-.5)*18+(noise(x,y,8)-.5)*13+(hash(k)-.5)*18;img.data[k]=76+v;img.data[k+1]=92+v;img.data[k+2]=53+v*.7;img.data[k+3]=255}
 ctx.putImageData(img,0,0);
 for(let i=0;i<85000;i++){const x=hash(i*7+1)*1024,y=hash(i*7+2)*1024,l=2+hash(i*7+3)*6,a=hash(i*7+4)*Math.PI*2,t=hash(i*7+5);ctx.strokeStyle=t>.55?'rgba(151,157,100,.24)':'rgba(43,60,30,.24)';ctx.lineWidth=.55+hash(i*7+6);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);ctx.stroke()}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(32.5,32.5);tex.anisotropy=4;return tex;
}
