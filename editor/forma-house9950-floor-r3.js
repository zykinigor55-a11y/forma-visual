import {wfLayout,wfRect,tileHash} from './forma-floor-layout-shared-v1.js';
// FORMA house floor: actual clipped herringbone planks and 600 mm tile units.
// All coordinates metres, surfaces flush at finished floor datum. Three batched meshes.
export function buildHouseFloor(T,{parent,oak,tile,bronze,box}){
 const E=.475,N=9.475,xSplit=4.075,zSplit=3.83,strip=.008,y=0;
 const group=new T.Group();group.name='Покрытия первого этажа · ёлочка / плитка / бронза';parent.add(group);
 const rnd=(i,j)=>{let v=Math.sin(i*127.1+j*311.7)*43758.5453123;return v-Math.floor(v)};
 const meshData=()=>({p:[],uv:[],col:[],idx:[]});
 // Axis aligned polygon clipping, preserving the original plank grain coordinates.
 function cut(poly,axis,bound,sign){const out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-bound)*sign,db=(b[axis]-bound)*sign;if(da>=-1e-8)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push(a.map((v,k)=>v+(b[k]-v)*t));}}return out;}
 function clip(poly,r){for(const [axis,bound,sign] of [[0,r[0],1],[0,r[1],-1],[1,r[2],1],[1,r[3],-1]]){poly=cut(poly,axis,bound,sign);if(poly.length<3)return [];}return poly;}
 function face(data,poly,tint){if(poly.length<3)return;let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a[0]*b[1]-b[0]*a[1];}if(Math.abs(area)<1e-8)return;if(area>0)poly=[...poly].reverse();const base=data.p.length/3;for(const [x,z,u,v] of poly){data.p.push(x,y,z);data.uv.push(u,v);data.col.push(tint,tint,tint);}for(let i=1;i<poly.length-1;i++)data.idx.push(base,base+i,base+i+1);}
 function finish(data,mat,name){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(data.col,3));g.setIndex(data.idx);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;m.userData.floorFinish=true;group.add(m);return m;}
 // Original FORMA generator; separate boards and tiles, clipped by room and zone.
 const wetRects=[[E,3.99,5.10,7.555],[3.99,4.013,6.155,6.955]];
 const woodPoly=wfRect(E,E,N,N),holes=[wfRect(E,E,xSplit+strip/2,zSplit+strip/2),...wetRects.map(r=>wfRect(r[0],r[2],r[1],r[3]))];
 const layout=wfLayout(woodPoly,holes,{len:450,width:90,gap:1,layout:'herringbone',angle:0,seed:2731,tone:20,woodPackCount:12});
 const plank=meshData(),bevel=meshData();let plankCount=layout.boards.length;
 const underlay=new T.MeshStandardMaterial({color:0x493326,roughness:.94});
 for(const r of [[xSplit+strip/2,N,E,zSplit],[E,N,zSplit+strip/2,5.10],[3.99,N,5.10,7.555],[E,N,7.555,N]]){const q=box(group,(r[0]+r[1])/2,-.0025,(r[2]+r[3])/2,r[1]-r[0],.003,r[3]-r[2],underlay);q.name='Тёмная подложка швов паркета';}

 for(const b of layout.boards){const world=b.world||layout.world,phase=tileHash(b.index,1,2731)*.70,across=tileHash(b.index,2,2731)*.55;for(const p of b.parts){const verts=p.map(v=>{const q=world(v);return [q.x,q.z,(b.flip?b.X-v.x:v.x-b.x)/2.4+phase,(v.z-b.z)/.30+across]});face(plank,verts,b.shade);for(let i=0;i<p.length;i++){const j=(i+1)%p.length,a=p[i],q=p[j],dx=q.x-a.x,dz=q.z-a.z,l=Math.hypot(dx,dz);if(l<.002)continue;const edge=(Math.abs(a.x-b.x)<1e-6&&Math.abs(q.x-b.x)<1e-6)||(Math.abs(a.x-b.X)<1e-6&&Math.abs(q.x-b.X)<1e-6)||(Math.abs(a.z-b.z)<1e-6&&Math.abs(q.z-b.z)<1e-6)||(Math.abs(a.z-b.Z)<1e-6&&Math.abs(q.z-b.Z)<1e-6);if(!edge)continue;const A=verts[i],B=verts[j],cx=(b.x+b.X)/2,cz=(b.z+b.Z)/2;let nx=-dz/l,nz=dx/l;if(nx*(cx-(a.x+q.x)/2)+nz*(cz-(a.z+q.z)/2)<0){nx=-nx;nz=-nz}const v2=v=>{const t=world({x:v.x+nx*.00055,z:v.z+nz*.00055});return [t.x,t.z,0,0]};face(bevel,[A,B,v2(q),v2(a)],1);}}}
 finish(plank,oak,'Штучный дубовый паркет · FORMA английская ёлочка 450×90 мм');
 const edgeMesh=finish(bevel,new T.MeshStandardMaterial({color:0x654b39,roughness:.9}),'Тёмная микрофаска 0,55 мм');edgeMesh.position.y=.00015;edgeMesh.castShadow=false;
 // R38.96: bathroom visible floor belongs to dedicated bathroom tile layout; preserve original kitchen and threshold.
 const tiles=meshData(),rects=[[E,xSplit-strip/2,E,zSplit-strip/2],[E,3.99,5.10,6.145],wetRects[1]];let tileCount=0;const grout=new T.MeshStandardMaterial({color:0xbdb4a5,roughness:.92});
 for(const r of rects){let q=box(group,(r[0]+r[1])/2,-.0017,(r[2]+r[3])/2,r[1]-r[0],.003,r[3]-r[2],grout);q.name='FORMA Marble 01 · затирка 2 мм';
 const lay=wfLayout(wfRect(r[0],r[2],r[1],r[3]),[],{len:1200,width:600,gap:2,angle:0,layout:'grid',seed:2731,tone:0});
 for(const b of lay.boards){tileCount++;const idx=window.FormaMarble01.variant(Math.round(b.x/1.202),Math.round(b.z/.602));for(const p of b.parts)face(tiles,p.map(v=>{let q=lay.world(v),u=(v.x-b.x)/(b.X-b.x),z=(v.z-b.z)/(b.Z-b.z);return [q.x,q.z,(idx%4+(2+508*u)/512)/4,(1-Math.floor(idx/4)+(2+508*(1-z))/512)/2]}),1);}}
 finish(tiles,tile,'FORMA Marble 01 · 1200×600 · сатин · шов 2 мм · разнотон 5%');
 const a=box(group,xSplit,-.002,(E+zSplit)/2,strip,.004,zSplit-E,bronze);a.name='Бронзовый разделитель 8 мм · заподлицо';
 const b=box(group,(E+xSplit-strip/2)/2,-.002,zSplit,xSplit-strip/2-E,.004,strip,bronze);b.name='Бронзовое примыкание у границы кухни';
 group.userData={plankMm:[450,90],tileMm:[1200,600],bronzeMm:8,plankCount,tileCount,kitchenZone:[E,xSplit,E,zSplit],wetZoneDoorThreshold:4.013,layoutSource:'FORMA WALK wfLayout'};
 return group;
}
