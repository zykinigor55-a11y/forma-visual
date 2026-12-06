// Laboratory-only batching of the actual FORMA Birch R56 model.
import {createNaturalBirch} from './birch-r56-lab.js';
function mergeLeaves(T,mesh,detail){
 const stride=detail==='far'?4:detail==='middle'?2:1;
 // Native curved leaf mesh at near; actual native texture and same attachment transforms at other levels.
 const g=detail==='near'?mesh.geometry:new T.PlaneGeometry(1,1,1,1);
 const a=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,idx=g.index;
 const count=Math.ceil(mesh.count/stride),vCount=a.count,idxCount=idx?idx.count:vCount;
 const pos=new Float32Array(count*vCount*3),nor=new Float32Array(pos.length),col=new Float32Array(pos.length),tex=new Float32Array(count*vCount*2),indices=new Uint32Array(count*idxCount);
 const m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),normal=new T.Vector3(),c=new T.Color();
 let j=0;
 for(let i=0;i<mesh.count;i+=stride,j++){
  mesh.getMatrixAt(i,m);nm.getNormalMatrix(m);if(mesh.instanceColor)mesh.getColorAt(i,c);else c.set(0xffffff);
  for(let k=0;k<vCount;k++){
   v.fromBufferAttribute(a,k).applyMatrix4(m);normal.fromBufferAttribute(n,k).applyMatrix3(nm).normalize();const p=(j*vCount+k)*3,u=(j*vCount+k)*2;
   pos[p]=v.x;pos[p+1]=v.y;pos[p+2]=v.z;nor[p]=normal.x;nor[p+1]=normal.y;nor[p+2]=normal.z;col[p]=c.r;col[p+1]=c.g;col[p+2]=c.b;tex[u]=uv.getX(k);tex[u+1]=uv.getY(k);
  }
  for(let k=0;k<idxCount;k++)indices[j*idxCount+k]=j*vCount+(idx?idx.getX(k):k);
 }
 const out=new T.BufferGeometry();out.setAttribute('position',new T.BufferAttribute(pos,3));out.setAttribute('normal',new T.BufferAttribute(nor,3));out.setAttribute('uv',new T.BufferAttribute(tex,2));out.setAttribute('color',new T.BufferAttribute(col,3));out.setIndex(new T.BufferAttribute(indices,1));out.computeBoundingSphere();
 if(g!==mesh.geometry)g.dispose();return out;
}
export function birchPrototype(T,{height,diameter,seed,detail,season,age=35}){
 const root=createNaturalBirch(T,{catalogId:'birch',id:'lab-r56-'+seed,variant:1,height,diameter,birch:{age}},{season,labDetail:detail});
 const parts=[];
 for(const node of root.children){
  if(!node.isMesh)continue;
  if(node.isInstancedMesh){const geo=mergeLeaves(T,node,detail);node.material.vertexColors=true;parts.push({geometry:geo,material:node.material});node.geometry.dispose();node.dispose();}
  else parts.push({geometry:node.geometry,material:node.material});
 }
 return parts;
}
