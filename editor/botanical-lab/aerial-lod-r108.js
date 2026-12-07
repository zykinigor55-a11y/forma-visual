// R10.8: dense, opaque octagonal cluster caps from the ORIGINAL crown positions.
export function capData(pos,colors){
 const p=[],uv=[],col=[],idx=[];if(pos.length%24!==0||colors.length!==pos.length)return {p,uv,col,idx};
 for(let i=0;i<pos.length;i+=24){
  const x=(pos[i]+pos[i+6])*.5,y=(pos[i+1]+pos[i+7])*.5,z=(pos[i+2]+pos[i+8])*.5;
  const dx=(pos[i+3]-pos[i])*.5,dz=(pos[i+5]-pos[i+2])*.5,rad=Math.hypot(dx,dz)*1.24;
  if(rad<.00001)continue;const k=p.length/3,angle=Math.atan2(dz,dx);
  p.push(x,y+rad*.20,z);uv.push(.5,.5);col.push(colors[i],colors[i+1],colors[i+2]);
  for(let t=0;t<8;t++){const a=angle-t*Math.PI/4,rr=rad*(t%2?.88:1);p.push(x+Math.cos(a)*rr,y,z+Math.sin(a)*rr);uv.push(.5+.48*Math.cos(a-angle),.5+.48*Math.sin(a-angle));const v=.93+.07*(t%3)/2;col.push(colors[i]*v,colors[i+1]*v,colors[i+2]*v)}
  for(let t=0;t<8;t++)idx.push(k,k+1+t,k+1+(t+1)%8);
 }
 return {p,uv,col,idx};
}
export function crownCaps(T,g){
 const a=g.getAttribute('position'),c=g.getAttribute('color');if(!a||!c)return null;const d=capData(a.array,c.array);if(!d.idx.length)return null;
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(d.p,3));out.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));out.setAttribute('color',new T.Float32BufferAttribute(d.col,3));out.setIndex(d.idx);out.computeVertexNormals();out.computeBoundingSphere();return out;
}
const textures=new WeakMap();
export function capMaterial(T,source){
 let tex=textures.get(source.map);if(!tex){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.drawImage(source.map.image,0,0,256,256);const d=ctx.getImageData(0,0,256,256).data;let n=0,r=0,g=0,b=0;
 for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;if(a>.35){n+=a;r+=d[i]*a;g+=d[i+1]*a;b+=d[i+2]*a;}}
 ctx.globalCompositeOperation='destination-over';ctx.fillStyle=n?'rgb('+Math.round(r/n*.92)+','+Math.round(g/n*.92)+','+Math.round(b/n*.92)+')':'#70824e';ctx.fillRect(0,0,256,256);ctx.globalCompositeOperation='source-over';
 tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.name='FORMA dense aerial foliage';textures.set(source.map,tex);}
 return new T.MeshStandardMaterial({map:tex,color:source.color.clone(),vertexColors:true,side:T.DoubleSide,roughness:.96,metalness:0,alphaTest:0,alphaToCoverage:false});
}
export function aboveRatio(cx,cy,cz,x,y,z){return (cy-y)/Math.max(.001,Math.hypot(cx-x,cz-z))}
