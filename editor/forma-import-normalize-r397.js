/* Preserve source transforms and material groups; isolate disconnected imported
 * shells only on explicit opt-in. Source geometry is never mutated. */
export function connectedTriangleGroups(vertices,indices,tolerance=.00002){
 const parents=[],vertexKeys=new Map(),owners=new Map();
 const root=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}return i;};
 const join=(a,b)=>{a=root(a);b=root(b);if(a!==b)parents[Math.max(a,b)]=Math.min(a,b);};
 const count=indices.length/3;if(count>90000)return null;
 for(let i=0;i<count;i++){parents[i]=i;for(let j=0;j<3;j++){const index=indices[i*3+j],v=vertices[index];if(!v||!v.every(Number.isFinite))return null;
  let key=vertexKeys.get(index);if(key==null){key=v.map(x=>Math.round(x/tolerance)).join(',');vertexKeys.set(index,key);}
  if(owners.has(key))join(i,owners.get(key));else owners.set(key,i);}}
 const groups=new Map();for(let i=0;i<count;i++){const k=root(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i);}return [...groups.values()].sort((a,b)=>b.length-a.length||a[0]-b[0]);
}
export function isolateImportedShells(T,host){
 let split=0,added=0,skipped=0,budget=0;const meshes=[];host.traverse(n=>{if(n.isMesh)meshes.push(n);});
 for(const n of meshes){const g=n.geometry,p=g?.attributes?.position;if(!p||n.isInstancedMesh||n.isSkinnedMesh||Object.keys(g.morphAttributes||{}).length)continue;
  const count=g.index?.count||p.count;if(count<24||count%3||budget+count/3>150000||g.drawRange.start!==0||g.drawRange.count<count){skipped++;continue;}budget+=count/3;
  const vertices=Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)]),indices=Array.from({length:count},(_,i)=>g.index?g.index.getX(i):i);
  const groups=connectedTriangleGroups(vertices,indices);if(!groups||groups.length<2)continue;
  if(groups.length>96||added+groups.length-1>160||groups.some(q=>q.length<2)){skipped++;continue;}
  const multi=Array.isArray(n.material),materialAt=i=>multi?g.groups.find(x=>i*3>=x.start&&i*3+2<x.start+x.count)?.materialIndex:0;
  if(multi&&groups.some(q=>q.some(i=>materialAt(i)==null||!n.material[materialAt(i)]))){skipped++;continue;}
  const subset=tris=>{const geo=g.clone(),ix=tris.flatMap(i=>indices.slice(i*3,i*3+3));geo.setIndex(ix);geo.clearGroups();geo.setDrawRange(0,Infinity);
   if(multi){let last=-1,start=0;for(let j=0;j<tris.length;j++){const m=materialAt(tris[j]);if(m!==last){if(last>=0)geo.addGroup(start,j*3-start,last);start=j*3;last=m;}}if(last>=0)geo.addGroup(start,tris.length*3-start,last);}
   const compact=geo.toNonIndexed();geo.dispose();compact.computeBoundingBox();compact.computeBoundingSphere();return compact;};
  const material=n.material,partMaterial=(geo,clone)=>{if(!multi)return clone?material.clone():material;const used=[...new Set(geo.groups.map(q=>q.materialIndex))];if(used.length===1){geo.clearGroups();return clone?material[used[0]].clone():material[used[0]];}for(const q of geo.groups)q.materialIndex=used.indexOf(q.materialIndex);return used.map(i=>clone?material[i].clone():material[i]);},children=groups.slice(1).map(tris=>{const geo=subset(tris);const child=new T.Mesh(geo,partMaterial(geo,true));child.name=(n.name||'Mesh')+' · shell '+tris[0];child.userData={...n.userData,formaIsolatedShell:true};child.castShadow=n.castShadow;child.receiveShadow=n.receiveShadow;return child;});
  n.geometry=subset(groups[0]);n.material=partMaterial(n.geometry,false);g.dispose();for(const c of children)n.add(c);split++;added+=children.length;
 }
 return {split,added,skipped};
}
export function importedUniformScale(width,depth,sourceWidth,sourceDepth){return Math.min(100,Math.max(.001,Math.min(width/Math.max(.01,sourceWidth),depth/Math.max(.01,sourceDepth))));}
export function fitImportedClone(T,content,width,depth,margin=1){
 content.updateMatrixWorld(true);const b=new T.Box3().setFromObject(content),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),scale=importedUniformScale(width*margin,depth*margin,s.x,s.z);
 const group=new T.Group(),fit=new T.Group();fit.scale.setScalar(scale);fit.position.set(-c.x*scale,-b.min.y*scale,-c.z*scale);fit.add(content);group.add(fit);
 group.userData.importFit={scale,source:[s.x,s.y,s.z],actual:[s.x*scale,s.y*scale,s.z*scale],requested:[width,depth]};return group;
}
