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
 // 450 × 90 mm blocks; alternating long axes in 45° English herringbone.
 const plank=meshData(),w=.09,n=5,L=w*n,halfGap=.00055,C=Math.SQRT1_2;
 // Exact complement of kitchen zone and a provisional tiled bathroom/utility zone.
 const zones=[[xSplit+strip/2,N,E,zSplit],[E,N,zSplit+strip/2,5.10],[4.23,N,5.10,7.555],[E,N,7.555,N]];
 let plankCount=0;
 for(let j=-150;j<=150;j++)for(let k=-30;k<=30;k++){let i=j+2*n*k;
  for(let orientation=0;orientation<2;orientation++){
   const a=(i-(orientation?1:0))*w,b=j*w,dx=orientation?w:L,dz=orientation?L:w,phase=rnd(i,j)*.8,across=rnd(i+5,j+7)*.7;
   const poly=[[a+halfGap,b+halfGap],[a+dx-halfGap,b+halfGap],[a+dx-halfGap,b+dz-halfGap],[a+halfGap,b+dz-halfGap]].map(([u,v])=>[(u-v)*C,(u+v)*C,(orientation?v-b:u-a)/2.4+phase,(orientation?u-a:v-b)/.30+across]);
   if(poly.every(p=>p[0]<E)||poly.every(p=>p[0]>N)||poly.every(p=>p[1]<E)||poly.every(p=>p[1]>N))continue;
   for(const r of zones){const q=clip(poly,r);if(q.length>=3){face(plank,q,.89+rnd(i+orientation*7,j+1)*.18);plankCount++;}}
  }
 }
 finish(plank,oak,'Штучный дубовый паркет · английская ёлочка 450×90 мм');
 const tiles=meshData(),tileGap=.002,rects=[[E,xSplit-strip/2,E,zSplit-strip/2],[E,4.23,5.10,7.555]];let tileCount=0;
 for(const r of rects)for(let i=0;i<Math.ceil((r[1]-r[0])/.6);i++)for(let j=0;j<Math.ceil((r[3]-r[2])/.6);j++){
  const x=r[0]+i*.6,z=r[2]+j*.6,offX=rnd(i,j),offZ=rnd(i+4,j+8);
  const p=[[x+tileGap/2,z+tileGap/2],[x+.6-tileGap/2,z+tileGap/2],[x+.6-tileGap/2,z+.6-tileGap/2],[x+tileGap/2,z+.6-tileGap/2]].map(([a,b])=>[a,b,(a-x)/.6+offX,(b-z)/.6+offZ]);
  const q=clip(p,r);if(q.length>=3){face(tiles,q,.95+rnd(i+3,j+4)*.10);tileCount++;}
 }
 finish(tiles,tile,'Керамогранит 600×600 · шов 2 мм');
 const a=box(group,xSplit,-.002,(E+zSplit)/2,strip,.004,zSplit-E,bronze);a.name='Бронзовый разделитель 8 мм · заподлицо';
 const b=box(group,(E+xSplit-strip/2)/2,-.002,zSplit,xSplit-strip/2-E,.004,strip,bronze);b.name='Бронзовое примыкание у границы кухни';
 group.userData={plankMm:[450,90],tileMm:600,bronzeMm:8,plankCount,tileCount,kitchenZone:[E,xSplit,E,zSplit],wetZoneProvisional:true};
 return group;
}
