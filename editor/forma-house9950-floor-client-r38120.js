import {wfLayout,wfRect,tileHash} from './forma-floor-layout-shared-v1.js';
import {bathStonePack} from './forma-house9950-bath-pbr-r38104.js?v=38104';
// R38.113: independently tiled vestibule with clipped wood, flush at y=0.
// All coordinates metres, surfaces flush at finished floor datum. Three batched meshes.
export function buildHouseFloor(T,{parent,oak,tile,bronze,box,portable=false}){
 const E=.475,N=9.475,xSplit=4.075,zSplit=3.83,strip=.008,y=0;
 const group=new T.Group();group.name='Покрытия первого этажа · прямая доска / плитка / бронза';parent.add(group);
 const rnd=(i,j)=>{let v=Math.sin(i*127.1+j*311.7)*43758.5453123;return v-Math.floor(v)};
 const meshData=()=>({p:[],uv:[],col:[],idx:[]});
 // Axis aligned polygon clipping, preserving the original plank grain coordinates.
 function cut(poly,axis,bound,sign){const out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-bound)*sign,db=(b[axis]-bound)*sign;if(da>=-1e-8)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push(a.map((v,k)=>v+(b[k]-v)*t));}}return out;}
 function clip(poly,r){for(const [axis,bound,sign] of [[0,r[0],1],[0,r[1],-1],[1,r[2],1],[1,r[3],-1]]){poly=cut(poly,axis,bound,sign);if(poly.length<3)return [];}return poly;}
 function face(data,poly,tint){if(poly.length<3)return;let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a[0]*b[1]-b[0]*a[1];}if(Math.abs(area)<1e-8)return;if(area>0)poly=[...poly].reverse();const base=data.p.length/3;for(const [x,z,u,v] of poly){data.p.push(x,y,z);data.uv.push(u,v);data.col.push(tint,tint,tint);}for(let i=1;i<poly.length-1;i++)data.idx.push(base,base+i,base+i+1);}
 function finish(data,mat,name){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(data.col,3));g.setIndex(data.idx);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;m.userData.floorFinish=true;group.add(m);return m;}
 // Original FORMA generator; separate boards and tiles, clipped by room and zone.
 const wetRects=[[E,3.99,5.10,7.555],[3.99,4.013,6.155,6.955]];
 // Room-facing wall planes and door centre lines; no overlapping rectangles.
 // Wall rotation -PI/2 transforms local extrusion +Z into world -X.
 // West partition is x=3.63..3.75, NOT 3.75..3.87. Extend 10 mm below solid wall
 // faces to hide construction margins; only door apertures extend to leaf centres.
 const entryRects=[[3.74,5.98,7.665,9.475],[4.45,5.35,7.615,7.665],[3.69,3.74,8.355,9.155],[4.35,5.35,9.475,9.7125]];
 // Clip original board polygons, keeping their original UVs, tint and distribution outside the entry.
 function withoutEntry(poly){let parts=[poly];for(const h of entryRects){const next=[];for(let p of parts){if(p.every(v=>v[0]<=h[0])||p.every(v=>v[0]>=h[1])||p.every(v=>v[1]<=h[2])||p.every(v=>v[1]>=h[3])){next.push(p);continue;}for(const [axis,bound,sign] of [[0,h[0],-1],[0,h[1],1],[1,h[2],-1],[1,h[3],1]]){const outside=cut(p,axis,bound,sign);if(outside.length>=3)next.push(outside);p=cut(p,axis,bound,-sign);if(p.length<3)break;}}parts=next;}return parts;}
 const woodPoly=wfRect(E,E,N,N),holes=[wfRect(E,E,xSplit+strip/2,zSplit+strip/2),...wetRects.map(r=>wfRect(r[0],r[2],r[1],r[3]))];
 const layout=wfLayout(woodPoly,holes,{len:1200,width:180,gap:1,layout:'half',angle:0,seed:2731,tone:20,woodPackCount:12});
 const plank=meshData(),bevel=meshData();let plankCount=layout.boards.length;
 const underlay=new T.MeshStandardMaterial({color:0x493326,roughness:.94});
 function subtractRect(r,h){const [l,R,f,B]=r,[a,b,c,d]=h,x=Math.max(l,a),X=Math.min(R,b),z=Math.max(f,c),Z=Math.min(B,d);if(X<=x||Z<=z)return [r];return [[l,x,f,B],[X,R,f,B],[x,X,f,z],[x,X,Z,B]].filter(q=>q[1]-q[0]>1e-8&&q[3]-q[2]>1e-8);}
 const underlayRects=[[xSplit+strip/2,N,E,zSplit],[E,N,zSplit+strip/2,5.10],[3.99,N,5.10,7.555],[E,N,7.555,N]].flatMap(r=>entryRects.reduce((parts,h)=>parts.flatMap(p=>subtractRect(p,h)),[r]));
 for(const r of underlayRects){const q=box(group,(r[0]+r[1])/2,-.0025,(r[2]+r[3])/2,r[1]-r[0],.003,r[3]-r[2],underlay);q.name='Тёмная подложка швов паркета';}

 for(const b of layout.boards){const world=b.world||layout.world,phase=tileHash(b.index,1,2731)*.70,across=tileHash(b.index,2,2731)*.55;for(const p of b.parts){const verts=p.map(v=>{const q=world(v);return [q.x,q.z,(b.flip?b.X-v.x:v.x-b.x)/2.4+phase,(v.z-b.z)/.30+across]});for(const part of withoutEntry(verts))face(plank,part,b.shade);for(let i=0;i<p.length;i++){const j=(i+1)%p.length,a=p[i],q=p[j],dx=q.x-a.x,dz=q.z-a.z,l=Math.hypot(dx,dz);if(l<.002)continue;const edge=(Math.abs(a.x-b.x)<1e-6&&Math.abs(q.x-b.x)<1e-6)||(Math.abs(a.x-b.X)<1e-6&&Math.abs(q.x-b.X)<1e-6)||(Math.abs(a.z-b.z)<1e-6&&Math.abs(q.z-b.z)<1e-6)||(Math.abs(a.z-b.Z)<1e-6&&Math.abs(q.z-b.Z)<1e-6);if(!edge)continue;const A=verts[i],B=verts[j],cx=(b.x+b.X)/2,cz=(b.z+b.Z)/2;let nx=-dz/l,nz=dx/l;if(nx*(cx-(a.x+q.x)/2)+nz*(cz-(a.z+q.z)/2)<0){nx=-nx;nz=-nz}const v2=v=>{const t=world({x:v.x+nx*.00055,z:v.z+nz*.00055});return [t.x,t.z,0,0]};for(const part of withoutEntry([A,B,v2(q),v2(a)]))face(bevel,part,1);}}}
 finish(plank,oak,'Дубовая доска · прямая укладка 1200×180 мм · смещение 1/2');
 const edgeMesh=finish(bevel,new T.MeshStandardMaterial({color:0x654b39,roughness:.9}),'Тёмная микрофаска 0,55 мм');edgeMesh.position.y=.00015;edgeMesh.castShadow=false;
 // R38.96: bathroom visible floor belongs to dedicated bathroom tile layout; preserve original kitchen and threshold.
 const tiles=meshData(),rects=[[E,xSplit-strip/2,E,zSplit-strip/2],[E,3.99,5.10,6.145],wetRects[1]];let tileCount=0;const grout=new T.MeshStandardMaterial({color:0xbdb4a5,roughness:.92});
 for(const r of rects){let q=box(group,(r[0]+r[1])/2,-.0017,(r[2]+r[3])/2,r[1]-r[0],.003,r[3]-r[2],grout);q.name='FORMA Marble 01 · затирка 2 мм';
 const lay=wfLayout(wfRect(r[0],r[2],r[1],r[3]),[],{len:1200,width:600,gap:2,angle:0,layout:'grid',seed:2731,tone:0});
 for(const b of lay.boards){tileCount++;const idx=window.FormaMarble01.variant(Math.round(b.x/1.202),Math.round(b.z/.602));for(const p of b.parts)face(tiles,p.map(v=>{let q=lay.world(v),u=(v.x-b.x)/(b.X-b.x),z=(v.z-b.z)/(b.Z-b.z);return [q.x,q.z,(idx%4+(2+508*u)/512)/4,(1-Math.floor(idx/4)+(2+508*(1-z))/512)/2]}),1);}}
 finish(tiles,tile,'FORMA Marble 01 · 1200×600 · сатин · шов 2 мм · разнотон 5%');
 // One tile grid continues across all entrance rectangles without false seams.
 const entryMat=new T.MeshStandardMaterial({color:0xb9ae9d,roughness:.96,vertexColors:true});
 entryMat.name='Прихожая · матовый тёплый greige · камень';
 bathStonePack(T,portable).apply('Marble018',[entryMat],{roughness:1,normal:.16,color:0xc9beac});
 const entryGrout=new T.MeshStandardMaterial({color:0x938776,roughness:.98});
 const entryTile=meshData(),allEntryRects=entryRects;
 const xOrigin=3.658,zOrigin=7.669,xPitch=1.202,zPitch=.602;
 let entryTileParts=0;
 for(const r of allEntryRects){
  const q=box(group,(r[0]+r[1])/2,-.00165,(r[2]+r[3])/2,r[1]-r[0],.003,r[3]-r[2],entryGrout);q.name='Прихожая · затирка 2 мм';
  for(let j=Math.floor((r[2]-zOrigin)/zPitch);zOrigin+j*zPitch<r[3]-1e-8;j++)for(let i=Math.floor((r[0]-xOrigin)/xPitch);xOrigin+i*xPitch<r[1]-1e-8;i++){
   const x=xOrigin+i*xPitch,z=zOrigin+j*zPitch,l=Math.max(x+.001,r[0]),R=Math.min(x+1.201,r[1]),f=Math.max(z+.001,r[2]),B=Math.min(z+.601,r[3]);if(R-l<1e-7||B-f<1e-7)continue;
   // Continuous stone texture at twice the former physical scale. Grid dimensions unchanged.
   const uv=(X,Z)=>[X,Z,(X-3.74)/2.40+.13,(Z-7.665)/2.40+.19],tint=.98+tileHash(i,j,38113)*.035;
   face(entryTile,[uv(l,f),uv(R,f),uv(R,B),uv(l,B)],tint);entryTileParts++;
  }
 }
 const entryMesh=finish(entryTile,entryMat,'Прихожая · керамогранит 1200×600 · шов 2 мм · заподлицо с паркетом');
 entryMesh.userData.entryFloor=true;
 const a=box(group,xSplit,-.002,(E+zSplit)/2,strip,.004,zSplit-E,bronze);a.name='Бронзовый разделитель 8 мм · заподлицо';
 const b=box(group,(E+xSplit-strip/2)/2,-.002,zSplit,xSplit-strip/2-E,.004,strip,bronze);b.name='Бронзовое примыкание у границы кухни';
 group.userData={plankMm:[1200,180],tileMm:[1200,600],bronzeMm:8,plankCount,tileCount,kitchenZone:[E,xSplit,E,zSplit],wetZoneDoorThreshold:4.013,entryFloor:{rects:allEntryRects,tileMm:[1200,600],jointMm:2,datumMm:0,entryTileParts,textureScaleMeters:2.4,material:'existing Marble018 PBR warm matte; visual approximation of limestone porcelain'},layoutSource:'FORMA WALK wfLayout'};
 return group;
}
