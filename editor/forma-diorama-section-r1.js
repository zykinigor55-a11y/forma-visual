// FORMA_SECTION_R1 — reversible horizontal geometry section, independent of renderer.
function formaSection(T,roots,height){
 const saved=[],caps=[],seen=new Set(),eps=1e-6;
 const world=new T.Vector3(),normal=new T.Vector3(0,1,0);
 const capMat=new T.MeshBasicMaterial({color:0xe9e5db,side:T.DoubleSide});
 const component=(a,i,k)=>k===0?a.getX(i):k===1?a.getY(i):k===2?a.getZ(i):a.getW(i);
 const restore=()=>{for(const cap of caps){cap.removeFromParent();cap.geometry.dispose()}for(const x of saved.reverse()){if(x.next){x.o.geometry=x.g;x.next.dispose()}x.o.visible=x.visible}capMat.dispose()};
 function clip(o){
  if(seen.has(o)||!o.isMesh||!o.geometry?.attributes.position)return;seen.add(o);
  const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();if(g.boundingBox.isEmpty())return;
  const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(b.min.y>height-eps){saved.push({o,visible:o.visible});o.visible=false;return}
  if(b.max.y<=height+eps)return;
  // Batched geometry is clipped in both LODs, regardless of current visibility.
  if(o.isInstancedMesh||o.isSkinnedMesh)return;
  const p=g.attributes.position,keys=Object.keys(g.attributes).filter(k=>g.attributes[k].itemSize<=4),attrs=keys.map(k=>g.attributes[k]),sizes=attrs.map(a=>a.itemSize),out=keys.map(()=>[]),idx=g.index,n=idx?idx.count:p.count,m=o.matrixWorld.elements,cache=new Array(p.count),groups=g.groups.length?g.groups:[{start:0,count:n,materialIndex:0}],newGroups=[],wall=!!o.parent?.userData?.dioWall||o.parent?.parent?.name==='FORMA_ROOM_DIORAMA',segments=[];
  const point=i=>{if(cache[i])return cache[i];return cache[i]=[height-(m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]),...attrs.flatMap((a,j)=>Array.from({length:sizes[j]},(_,k)=>component(a,i,k)))]};
  const emit=v=>{let k=1;for(let j=0;j<keys.length;j++)for(let q=0;q<sizes[j];q++)out[j].push(v[k++])};
  const pi=1+sizes.slice(0,keys.indexOf('position')).reduce((a,b)=>a+b,0);
  let count=0;
  for(const group of groups){
   const start=count;
   for(let i=group.start;i+2<Math.min(n,group.start+group.count);i+=3){
    const tri=[point(idx?idx.getX(i):i),point(idx?idx.getX(i+1):i+1),point(idx?idx.getX(i+2):i+2)],poly=[],cut=[];
    for(let k=0;k<3;k++){
     const a=tri[k],b=tri[(k+1)%3],ina=a[0]>=-eps,inb=b[0]>=-eps;
     if(ina)poly.push(a);
     if(ina!==inb){const t=a[0]/(a[0]-b[0]),v=a.map((x,j)=>x+(b[j]-x)*t);v[0]=0;poly.push(v);cut.push(v)}
    }
    for(let k=1;k+1<poly.length;k++){emit(poly[0]);emit(poly[k]);emit(poly[k+1]);count+=3}
    if(wall&&cut.length===2){
     const a=cut[0],b=cut[1],z0=g.boundingBox.min.z;
     // Intersections with the front face give exact longitudinal wall intervals.
     if(Math.abs(a[pi+2]-z0)<.0001&&Math.abs(b[pi+2]-z0)<.0001)segments.push([Math.min(a[pi],b[pi]),Math.max(a[pi],b[pi])]);
    }
   }
   if(count>start)newGroups.push({start,count:count-start,materialIndex:group.materialIndex});
  }
  if(!count){saved.push({o,visible:o.visible});o.visible=false;return}
  const next=new T.BufferGeometry();keys.forEach((k,i)=>next.setAttribute(k,new T.Float32BufferAttribute(out[i],sizes[i])));
  newGroups.forEach(q=>next.addGroup(q.start,q.count,q.materialIndex));if(!next.attributes.normal)next.computeVertexNormals();next.computeBoundingBox();next.computeBoundingSphere();
  saved.push({o,g,next,visible:o.visible});o.geometry=next;
  // Close the cut wall tops without changing the source wall width or filling openings.
  if(wall&&segments.length&&Math.abs(m[5])>.99&&Math.abs(m[1])+Math.abs(m[9])<.001){
   segments.sort((a,b)=>a[0]-b[0]);const merged=[];
   for(const a of segments){if(a[1]-a[0]<eps)continue;const last=merged[merged.length-1];if(last&&a[0]<=last[1]+.0001)last[1]=Math.max(last[1],a[1]);else merged.push(a)}
   const z0=g.boundingBox.min.z,z1=g.boundingBox.max.z,y=(height-m[13])/m[5],pos=[];
   for(const [a,b] of merged)pos.push(a,y,z0,a,y,z1,b,y,z1,a,y,z0,b,y,z1,b,y,z0);
   if(pos.length){const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(pos,3));cg.computeVertexNormals();cg.computeBoundingSphere();const cap=new T.Mesh(cg,capMat);cap.name='FORMA · чистый торец среза';o.add(cap);caps.push(cap)}
  }
 }
 try{for(const r of roots){if(!r)continue;r.updateWorldMatrix(true,true);const list=[];r.traverse(o=>{if(o.isMesh)list.push(o)});for(const o of list)clip(o)}}catch(e){restore();throw e}
 return {height,restore};
}
