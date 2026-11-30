/* R375 — safe editable imported rectangular solid walls. Source GLB is never changed. */
const EPS=1e-5,UP=T=>new T.Vector3(0,1,0);
function frame(T,normal){const n=new T.Vector3(normal[0],0,normal[2]).normalize(),x=UP(T).cross(n).normalize();return {n,x,y:UP(T)};}
const coords=(v,f)=>[v.dot(f.x),v.dot(f.y),v.dot(f.n)];
function localMatrix(T,group,mesh){group.updateMatrixWorld(true);return new T.Matrix4().copy(group.matrixWorld).invert().multiply(mesh.matrixWorld);}
export function inspectImportedWall(T,group,mesh,normal){
 if(!mesh?.isMesh||mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.geometry?.morphAttributes?.position?.length)return null;
 const geo=mesh.geometry,attr=geo?.attributes?.position,idx=geo?.index;if(!attr||Object.keys(geo.attributes).some(k=>!['position','normal','uv'].includes(k))||attr.count<8||attr.count>120000||Math.abs(normal.y)>.15)return null;
 const f=frame(T,normal.toArray()),m=localMatrix(T,group,mesh),v=new T.Vector3(),ps=Array.from({length:attr.count},(_,i)=>coords(v.fromBufferAttribute(attr,i).applyMatrix4(m),f)),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const p of ps)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}
 const size=hi.map((h,i)=>h-lo[i]),tol=Math.max(.0005,Math.max(...size)*.0001);
 if(size[0]<.7||size[1]<.7||size[2]<.025||size[2]>1.2||size[2]>Math.min(size[0],size[1])*.6)return null;
 const sides=Array(6).fill(0),uvs=Array(6).fill(null),sideMaterials=Array(6).fill(null),uv=geo.attributes.uv,n=idx?idx.count:attr.count,multi=Array.isArray(mesh.material);
 if(n%3)return null;
 for(let i=0;i<n;i+=3){const ids=[i,i+1,i+2].map(j=>idx?idx.getX(j):j),[a,b,c]=ids.map(j=>ps[j]);let side=-1;
 for(let k=0;k<3;k++)for(let t=0;t<2;t++)if([a,b,c].every(p=>Math.abs(p[k]-(t?hi[k]:lo[k]))<tol))side=2*k+t;
 const e=b.map((p,k)=>p-a[k]),g=c.map((p,k)=>p-a[k]),ar=Math.hypot(e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0])/2;if(ar<EPS)continue;if(side<0)return null;sides[side]+=ar;const materialIndex=multi?geo.groups.find(q=>i>=q.start&&i+2<q.start+q.count)?.materialIndex:0;if(materialIndex==null||multi&&!mesh.material[materialIndex])return null;if(sideMaterials[side]!=null&&sideMaterials[side]!==materialIndex)return null;sideMaterials[side]=materialIndex;
 if(uv&&!uvs[side]){const axes=[0,1,2].filter(k=>k!==Math.floor(side/2)),[u,w]=axes,det=e[u]*g[w]-e[w]*g[u];if(Math.abs(det)>EPS){const u0=uv.getX(ids[0]),v0=uv.getY(ids[0]),du=uv.getX(ids[1])-u0,dv=uv.getY(ids[1])-v0,eu=uv.getX(ids[2])-u0,ev=uv.getY(ids[2])-v0;uvs[side]={axes,origin:[a[u],a[w]],base:[u0,v0],du:[(du*g[w]-eu*e[w])/det,(eu*e[u]-du*g[u])/det],dv:[(dv*g[w]-ev*e[w])/det,(ev*e[u]-dv*g[u])/det]};}}
 if(uv&&uvs[side]){const z=uvs[side], [u,w]=z.axes;for(let k=0;k<3;k++){const p=ps[ids[k]],dx=p[u]-z.origin[0],dy=p[w]-z.origin[1];if(Math.abs(uv.getX(ids[k])-(z.base[0]+dx*z.du[0]+dy*z.du[1]))>.004||Math.abs(uv.getY(ids[k])-(z.base[1]+dx*z.dv[0]+dy*z.dv[1]))>.004)return null;}}
 }
 for(let k=0;k<3;k++){const other=[0,1,2].filter(i=>i!==k),a=size[other[0]]*size[other[1]];if(sides.slice(k*2,k*2+2).some(v=>Math.abs(v-a)>Math.max(.001,a*.015)))return null;}
 return {meshId:String(mesh.userData.extMeshId),normal:f.n.toArray(),lo,hi,uvs,sideMaterials};
}
export function importedWindowPose(T,wall,x,y){const f=frame(T,wall.normal),p=f.x.clone().multiplyScalar(x).addScaledVector(f.y,y).addScaledVector(f.n,wall.hi[2]-.05),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(f.x,f.y,f.n));return {position:p.toArray(),quaternion:q.toArray()};}
export function importedWallPoint(T,wall,p){return coords(p,frame(T,wall.normal));}
function shape(T,points){const s=new T.Shape();points.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();return s;}
export function cutImportedWalls(T,group,nodes,parts){
 group.userData.importWallConflicts=[];
 const completed=new Set(),sets=new Map();for(const p of parts||[]){if(['window','door','opening'].includes(p.kind)&&p.importWall){const id=p.importWall.meshId;if(!sets.has(id))sets.set(id,[]);sets.get(id).push(p);}}
 for(const [id,openings] of sets){const mesh=nodes.find(n=>n.userData.extMeshId===id);if(!mesh){group.userData.importWallConflicts.push(...openings.map(p=>p.id));continue;}const wall=openings[0].importWall,f=frame(T,wall.normal),lo=wall.lo,hi=wall.hi;
 const current=inspectImportedWall(T,group,mesh,f.n);if(!current||[...lo,...hi].some((v,i)=>Math.abs(v-[...current.lo,...current.hi][i])>.005)){group.userData.importWallConflicts.push(...openings.map(p=>p.id));continue;}
 const valid=openings.every((p,i)=>{const w=p.window.width,h=p.window.height,x=p.importX,y=p.importY;if(![w,h,x,y].every(Number.isFinite)||w<.35||h<.35||x-w/2<lo[0]+.115||x+w/2>hi[0]-.115||y<lo[1]-.001||y+h>hi[1]-.115||!Array.isArray(p.window.contour))return false;return !openings.slice(0,i).some(q=>Math.abs(q.importX-x)<(q.window.width+w)/2+.075&&q.importY<y+h+.075&&q.importY+q.window.height>y-.075);});if(!valid){group.userData.importWallConflicts.push(...openings.map(p=>p.id));continue;}
 const floorCuts=openings.filter(p=>p.kind==='door'&&Math.abs(p.importY-lo[1])<.005).sort((a,b)=>a.importX-b.importX),poly=[[lo[0],lo[1]]];
 for(const p of floorCuts){const w=p.window.width,h=p.window.height,x=p.importX;poly.push([x-w/2,lo[1]],[x-w/2,lo[1]+h],[x+w/2,lo[1]+h],[x+w/2,lo[1]]);}
 poly.push([hi[0],lo[1]],[hi[0],hi[1]],[lo[0],hi[1]]);const outer=shape(T,poly);
 for(const p of openings.filter(p=>!floorCuts.includes(p))){const h=new T.Path();[...p.window.contour].reverse().forEach((q,i)=>i?h.lineTo(q[0]+p.importX,q[1]+p.importY):h.moveTo(q[0]+p.importX,q[1]+p.importY));h.closePath();outer.holes.push(h);}
 const geo=new T.ExtrudeGeometry(outer,{depth:hi[2]-lo[2],bevelEnabled:false,curveSegments:1});geo.translate(0,0,lo[2]);
 const pos=geo.attributes.position,uv=geo.attributes.uv;
 // Preserve per-side material assignments, including exterior/interior finishes.
 // Reveal faces inherit the nearest broad wall face; their UVs are planar.
 geo.clearGroups();let last=-1,start=0;
 for(let i=0;i<pos.count;i+=3){const tri=[i,i+1,i+2].map(j=>[pos.getX(j),pos.getY(j),pos.getZ(j)]);let side=-1;for(let k=0;k<3;k++)for(let j=0;j<2;j++)if(tri.every(p=>Math.abs(p[k]-(j?hi[k]:lo[k]))<.0001))side=k*2+j;
 const material=side>=0?current.sideMaterials[side]:current.sideMaterials[5];if(material!==last){if(last>=0)geo.addGroup(start,i-start,last);last=material;start=i;}
 for(let j=0;j<3;j++){const p=tri[j],mapping=current.uvs[side];if(mapping){const [a,b]=mapping.axes,dx=p[a]-mapping.origin[0],dy=p[b]-mapping.origin[1];uv.setXY(i+j,mapping.base[0]+dx*mapping.du[0]+dy*mapping.du[1],mapping.base[1]+dx*mapping.dv[0]+dy*mapping.dv[1]);}else{const vertical=Math.abs(tri[0][0]-tri[1][0])+Math.abs(tri[0][0]-tri[2][0])<.001;uv.setXY(i+j,vertical?p[2]:p[0],vertical?p[1]:p[2]);}}
 }if(last>=0)geo.addGroup(start,pos.count-start,last);
 const toGroup=new T.Matrix4().makeBasis(f.x,f.y,f.n),toMesh=localMatrix(T,group,mesh).invert().multiply(toGroup);geo.applyMatrix4(toMesh);geo.computeVertexNormals();const oldGeometry=mesh.geometry;mesh.geometry=geo;oldGeometry.dispose();mesh.userData.formaImportedCut=true;for(const p of openings)completed.add(p.id);
 }
 return completed;
}

export function resolveImportedWallParts(T,group,nodes,parts){
 const inspected=new Map();return parts.map(p=>{if(!p.importWall||!p.importAnchor)return p;const id=p.importWall.meshId;let w=inspected.get(id);if(!inspected.has(id)){const n=nodes.find(v=>v.userData.extMeshId===id);w=n?inspectImportedWall(T,group,n,new T.Vector3().fromArray(p.importWall.normal)):null;inspected.set(id,w);}if(!w)return p;
 const a=p.importAnchor,x=w.lo[0]+a.u*(w.hi[0]-w.lo[0]),y=a.floor?w.lo[1]:w.lo[1]+a.v*(w.hi[1]-w.lo[1]);
 return {...p,importWall:{meshId:id,normal:w.normal,lo:w.lo,hi:w.hi},importX:x,importY:y,...importedWindowPose(T,w,x,y)};
 });
}
