/* Metric upholstery UV repair. Uses existing seam islands where usable; chart projection for damaged islands.
 * Repeating-material UV, not a packed bake atlas. Geometry positions, normals and other attributes are preserved.
 */
(function(){
'use strict';
function repair(mesh,T,slot){
 const g=mesh.geometry, p=g.attributes.position, old=g.attributes.uv, ix=g.index;
 if(!p||!old||p.count!==old.count||g.morphAttributes&&Object.keys(g.morphAttributes).length||mesh.isSkinnedMesh)return null;
 const total=ix?.count||p.count;
 if(Array.isArray(mesh.material))return null; // GLTFLoader creates separate primitives; never alter mixed material geometry.
 const world=mesh.matrixWorld.elements, dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], sub=(a,b)=>a.map((v,i)=>v-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>Math.hypot(...a), unit=a=>{let l=norm(a);return l?a.map(x=>x/l):[0,1,0]};
 // Object-local orientation, physical lengths include GLB wrapper scale. World rotation is irrelevant.
 const sx=Math.hypot(world[0],world[1],world[2]),sy=Math.hypot(world[4],world[5],world[6]),sz=Math.hypot(world[8],world[9],world[10]);
 const pos=Array.from({length:p.count},(_,i)=>[p.getX(i)*sx,p.getY(i)*sy,p.getZ(i)*sz]);
 const uv=Array.from({length:p.count},(_,i)=>[old.getX(i),old.getY(i)]);
 const verts=new Map(),weld=new Int32Array(p.count);let count=0;
 for(let i=0;i<p.count;i++){const k=[...pos[i],...uv[i]].map(x=>Math.round(x*1e6)).join(',');if(!verts.has(k))verts.set(k,count++);weld[i]=verts.get(k)}
 const faces=[],edgeMap=new Map(),parent=[];
 function find(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 function join(a,b){a=find(a);b=find(b);if(a!==b)parent[b]=a}
 for(let i=0;i+2<total;i+=3){
 const ids=[0,1,2].map(k=>ix?ix.getX(i+k):i+k),a=pos[ids[0]],u=sub(pos[ids[1]],a),v=sub(pos[ids[2]],a),n=cross(u,v),area=norm(n)/2,uu=sub(uv[ids[1]],uv[ids[0]]),vv=sub(uv[ids[2]],uv[ids[0]]),det=Math.abs(uu[0]*vv[1]-uu[1]*vv[0])/2;
 // Principal stretch ratio of UV Jacobian against the physical tangent plane.
 let stretch=Infinity;
 const L=norm(u),H=L?norm(n)/L:0;
 if(L>1e-10&&H>1e-10&&det>1e-12){const K=dot(u,v)/L,a=uu[0]/L,b=(vv[0]-a*K)/H,c=uu[1]/L,d=(vv[1]-c*K)/H,tr=a*a+b*b+c*c+d*d,disc=Math.sqrt(Math.max(0,tr*tr-4*(a*d-b*c)**2));stretch=(tr+disc)/(2*Math.abs(a*d-b*c))}
 const f={ids,area,n:unit(n),density:area>1e-11&&det>1e-12?Math.sqrt(det/area):0,stretch,adj:[]};
 let fi=faces.length;faces.push(f);parent.push(fi);
 for(let k=0;k<3;k++){let a=weld[ids[k]],b=weld[ids[(k+1)%3]];if(a===b)continue;const key=a<b?a+':'+b:b+':'+a;if(!edgeMap.has(key))edgeMap.set(key,[]);edgeMap.get(key).push(fi)}
 }
 for(const e of edgeMap.values())if(e.length===2){const [a,b]=e;faces[a].adj.push(b);faces[b].adj.push(a);join(a,b)}
 const islands=new Map();for(let i=0;i<faces.length;i++){const k=find(i);if(!islands.has(k))islands.set(k,[]);islands.get(k).push(i)}
 const result=new Float32Array(total*2);let retained=0,rebuilt=0,charts=0,areaTotal=0,areaProjected=0;
 function quant(list,q,key){const a=list.filter(f=>f.area>1e-11&&Number.isFinite(f[key])&&f[key]>0).sort((a,b)=>a[key]-b[key]),sum=a.reduce((s,f)=>s+f.area,0);let s=0;for(const f of a){s+=f.area;if(s>=sum*q)return f[key]}return 0}
 function put(fi,fn){for(let k=0;k<3;k++){let t=fn(faces[fi].ids[k]);result[(fi*3+k)*2]=t[0];result[(fi*3+k)*2+1]=t[1]}}
 const claimed=new Uint8Array(faces.length);
 for(const list of islands.values()){
 const fs=list.map(i=>faces[i]),area=fs.reduce((s,f)=>s+f.area,0),good=fs.reduce((s,f)=>s+(f.density&&Number.isFinite(f.stretch)?f.area:0),0),lo=quant(fs,.1,'density'),med=quant(fs,.5,'density'),hi=quant(fs,.9,'density'),anis=quant(fs,.9,'stretch');
 areaTotal+=area;
 if(area>0&&good/area>=.995&&lo>0&&med>0&&hi/lo<=1.25&&anis>0&&anis<=1.35){const origin=uv[faces[list[0]].ids[0]];for(const i of list)put(i,id=>[(uv[id][0]-origin[0])/med,(uv[id][1]-origin[1])/med]);retained++;continue}
 rebuilt++;areaProjected+=area;
 const order=list.slice().sort((a,b)=>faces[b].area-faces[a].area);
 // Seed charts with largest faces; bound angular divergence to prevent projection stretch.
 for(const seed of order){if(claimed[seed])continue;claimed[seed]=1;charts++;const n=faces[seed].n,axis=Math.abs(n[1])>.75?[1,0,0]:[0,1,0],u=unit(sub(axis,n.map(x=>x*dot(axis,n)))),v=unit(cross(n,u)),origin=pos[faces[seed].ids[0]],queue=[seed];
 for(let h=0;h<queue.length;h++){const i=queue[h];put(i,id=>{const d=sub(pos[id],origin);return [dot(d,u),dot(d,v)]});for(const j of faces[i].adj)if(!claimed[j]&&find(j)===find(seed)&&dot(faces[j].n,n)>=.94){claimed[j]=1;queue.push(j)}}
 }
 }
 const out=ix?g.toNonIndexed():g.clone();
 out.setAttribute('uv',new T.BufferAttribute(result,2));out.deleteAttribute?.('tangent'); // old tangent basis no longer applies.
 return {geometry:out,retained,rebuilt,charts,areaProjected,areaTotal};
}
window.FormaSofaUVRepair={repair};
})();
