// R10.7: horizontal crown cards derived from the original R4 paired leaf-cluster planes.
export function capData(pos,colors){
 const p=[],uv=[],col=[],idx=[];if(pos.length%24!==0||colors.length!==pos.length)return {p,uv,col,idx};
 for(let i=0;i<pos.length;i+=24){
  const x=(pos[i]+pos[i+6])*.5,y=(pos[i+1]+pos[i+7])*.5,z=(pos[i+2]+pos[i+8])*.5;
  const dx=(pos[i+3]-pos[i])*.5,dz=(pos[i+5]-pos[i+2])*.5;
  if(Math.hypot(dx,dz)<.00001)continue;
  const ux=dx*1.15,uz=dz*1.15,vx=-uz,vz=ux,k=p.length/3;
  for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){p.push(x+ux*a+vx*b,y,z+uz*a+vz*b);col.push(colors[i],colors[i+1],colors[i+2]);}
  uv.push(0,0,0,1,1,1,1,0);idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 return {p,uv,col,idx};
}
export function crownCaps(T,g){
 const a=g.getAttribute('position'),c=g.getAttribute('color');if(!a||!c)return null;
 const d=capData(a.array,c.array);if(!d.idx.length)return null;
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(d.p,3));out.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));out.setAttribute('color',new T.Float32BufferAttribute(d.col,3));out.setIndex(d.idx);out.computeVertexNormals();out.computeBoundingSphere();return out;
}
export function aboveRatio(cx,cy,cz,x,y,z){return (cy-y)/Math.max(.001,Math.hypot(cx-x,cz-z))}
