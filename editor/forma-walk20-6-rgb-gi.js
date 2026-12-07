/* WALK 20: linear RGB diffuse transport, directional sky moments, two-scale AO. */
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)},add=(a,b,t=1)=>a.map((v,i)=>v+b[i]*t);
function makeBVH(data){const tris=[];for(let i=0;i<data.length;i+=12){const a=Array.from(data.slice(i,i+3)),b=Array.from(data.slice(i+3,i+6)),c=Array.from(data.slice(i+6,i+9)),e=sub(b,a),f=sub(c,a),n=cross(e,f);if(Math.hypot(...n)<1e-9)continue;tris.push({a,e,f,n:unit(n),rho:Array.from(data.slice(i+9,i+12)),lo:a.map((v,k)=>Math.min(v,b[k],c[k])),hi:a.map((v,k)=>Math.max(v,b[k],c[k])),mid:a.map((v,k)=>(v+b[k]+c[k])/3)})}
function build(ts){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const t of ts)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],t.lo[i]);hi[i]=Math.max(hi[i],t.hi[i])}if(ts.length<=8)return {lo,hi,ts};let k=0;for(let i=1;i<3;i++)if(hi[i]-lo[i]>hi[k]-lo[k])k=i;ts.sort((a,b)=>a.mid[k]-b.mid[k]);let m=ts.length>>1;return {lo,hi,l:build(ts.slice(0,m)),r:build(ts.slice(m))}}
return tris.length?build(tris):null}
function ray(root,p,d,max=1000){
 let best=max,hit=null;
 const ix=1/d[0],iy=1/d[1],iz=1/d[2],inv=[ix,iy,iz];
 function visit(node){
  let t0=.0004,t1=best;
  for(let k=0;k<3;k++){
   if(Math.abs(d[k])<1e-10){if(p[k]<node.lo[k]-1e-6||p[k]>node.hi[k]+1e-6)return;continue}
   const a=(node.lo[k]-p[k])*inv[k],b=(node.hi[k]-p[k])*inv[k];
   t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));if(t1<t0)return;
  }
  if(!node.ts){visit(node.l);visit(node.r);return}
  for(const t of node.ts){
   const [ex,ey,ez]=t.e,[fx,fy,fz]=t.f;
   const hx=d[1]*fz-d[2]*fy,hy=d[2]*fx-d[0]*fz,hz=d[0]*fy-d[1]*fx;
   const det=ex*hx+ey*hy+ez*hz;
   if(Math.abs(det)<1e-9)continue;
   const vx=p[0]-t.a[0],vy=p[1]-t.a[1],vz=p[2]-t.a[2];
   const u=(vx*hx+vy*hy+vz*hz)/det;
   if(u<0||u>1)continue;
   const qx=vy*ez-vz*ey,qy=vz*ex-vx*ez,qz=vx*ey-vy*ex;
   const w=(d[0]*qx+d[1]*qy+d[2]*qz)/det;
   if(w<0||u+w>1)continue;
   const dist=(fx*qx+fy*qy+fz*qz)/det;
   if(dist>.0004&&dist<best){best=dist;hit=t}
  }
 }
 visit(root);
 return hit?{t:best,n:dot(hit.n,d)<0?hit.n:hit.n.map(x=>-x),rho:hit.rho}:null;
}
function windowTransmission(p,d,windows){
 for(const w of windows){
  const q=d[0]*w.nx+d[2]*w.nz;
  if(q>=-1e-7)continue;
  const t=((w.x-p[0])*w.nx+(w.z-p[2])*w.nz)/q;
  if(t<=0)continue;
  const lateral=Math.abs((p[0]+t*d[0]-w.x)*w.ux+(p[2]+t*d[2]-w.z)*w.uz)/w.width;
  const y=p[1]+t*d[1];
  if(lateral<.502&&y>=w.sill&&y<=w.sill+w.height)return Number.isFinite(w.transmission)?w.transmission:w.sheer&&lateral>.29?.58:.88;
 }
 return 0;
}
function bounce(n,u,v){const k=Math.sqrt(u),a=2*Math.PI*v,t=unit(Math.abs(n[1])>.9?[1,0,0]:[n[2],0,-n[0]]),b=cross(n,t);return [0,1,2].map(i=>k*Math.cos(a)*t[i]+k*Math.sin(a)*b[i]+Math.sqrt(1-u)*n[i])}
function raster(chart,ppm){const {rect,side,vertices,key,normal:n}=chart,wall=side.startsWith('wall-'),[x,z,sx,sz,h]=rect,L=wall?Math.hypot(sx-x,sz-z):sx,Hm=wall?h:sz,W=Math.max(8,Math.min(192,Math.ceil(L*ppm))),H=Math.max(8,Math.min(192,Math.ceil(Hm*ppm))),N=W*H;
const points=new Float32Array(N*3),valid=new Uint8Array(N),out=new Float32Array(N*3);const uv=p=>wall?[((p[0]-x)*(sx-x)+(p[2]-z)*(sz-z))/(L*L),p[1]/h]:[(p[0]-x)/sx,(p[2]-z)/sz];
for(let i=0;i<vertices.length;i+=9){const a=Array.from(vertices.slice(i,i+3)),b=Array.from(vertices.slice(i+3,i+6)),c=Array.from(vertices.slice(i+6,i+9));const facing=dot(unit(cross(sub(b,a),sub(c,a))),n);
if((side==='ceiling'?Math.abs(facing):facing)<.6)continue;const [A,B,C]=[a,b,c].map(uv),den=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(den)<1e-10)continue;const i0=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0])*W)),i1=Math.min(W-1,Math.ceil(Math.max(A[0],B[0],C[0])*W)),j0=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1])*H)),j1=Math.min(H-1,Math.ceil(Math.max(A[1],B[1],C[1])*H));
for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const u=(k+.5)/W,v=(j+.5)/H,wa=((B[1]-C[1])*(u-C[0])+(C[0]-B[0])*(v-C[1]))/den,wb=((C[1]-A[1])*(u-C[0])+(A[0]-C[0])*(v-C[1]))/den,wc=1-wa-wb;if(Math.min(wa,wb,wc)<-1e-5)continue;const idx=j*W+k,p=a.map((v,l)=>v*wa+b[l]*wb+c[l]*wc);if(valid[idx]&&dot(p,n)<dot(Array.from(points.slice(idx*3,idx*3+3)),n))continue;valid[idx]=1;points.set(p,idx*3)}}
return {chart,W,H,points,valid,out,n,uv};}


// Filter only diffuse aperture visibility and near contact occlusion, within the same chart.
function smoothDiffuse(field,g,radius,sigma,range){
 const out=new Float32Array(field.length),{W,H,valid,points}=g;
 const kernel=Array.from({length:radius+1},(_,i)=>Math.exp(-i*i/(2*sigma*sigma)));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x;if(!valid[i])continue;
  let sum=0,weight=0;
  for(let yy=Math.max(0,y-radius);yy<=Math.min(H-1,y+radius);yy++)for(let xx=Math.max(0,x-radius);xx<=Math.min(W-1,x+radius);xx++){
   const j=yy*W+xx;if(!valid[j])continue;
   const dx=points[j*3]-points[i*3],dy=points[j*3+1]-points[i*3+1],dz=points[j*3+2]-points[i*3+2];
   if(Math.abs(dx*g.n[0]+dy*g.n[1]+dz*g.n[2])>.035)continue;
   const d=field[j]-field[i],w=kernel[Math.abs(xx-x)]*kernel[Math.abs(yy-y)]/(1+d*d/(range*range));
   sum+=field[j]*w;weight+=w;
  }
  out[i]=weight?sum/weight:field[i];
 }
 return out;
}
function prepare({triangles,charts,windows,fixtures,ppm,samples,objectStart=triangles.length/12,objectBounds=null},progress){
 const root=makeBVH(triangles);
 if(!root)throw Error('Нет геометрии');
 const grids=charts.map(c=>raster(c,ppm)),patches=[];
 const area=windows.reduce((a,w)=>a+w.width*w.height,0);
 for(const g of grids){
  g.ids=new Int32Array(g.valid.length).fill(-1);
  for(let k=0;k<g.valid.length;k++)if(g.valid[k]){
   g.ids[k]=patches.length;
   patches.push({p:add(Array.from(g.points.slice(k*3,k*3+3)),g.n,.012),n:g.n,floor:g.chart.side==='floor'});
  }
  if(!g.ids.some(id=>id>=0))throw Error('Пустая карта: '+g.chart.side);
 }
 // Furniture surfels are sampled from actual triangles, not bounding boxes.
 // They enter the same radiosity graph as room charts, so furniture can return colored light.
 const chartPatchCount=patches.length,cell=ppm<=5?.26:.20,candidates=new Map(),objectGrid=new Map();
 const coord=p=>p.map(v=>Math.floor(v/cell)),cellKey=p=>p.join(',');
 const keep=(p,n)=>{
  if(objectBounds&&(p[0]<objectBounds[0]||p[2]<objectBounds[1]||p[0]>objectBounds[2]||p[2]>objectBounds[3]||p[1]<-.03||p[1]>objectBounds[4]+.08))return;
  const k=cellKey(coord(p))+'|'+n.map(v=>Math.round(v*1.5)).join(',');
  if(!candidates.has(k))candidates.set(k,{p:add(p,n,.008),n,object:true});
 };
 for(let i=Math.max(0,objectStart*12);i+11<triangles.length;i+=12){
  const a=Array.from(triangles.slice(i,i+3)),b=Array.from(triangles.slice(i+3,i+6)),c=Array.from(triangles.slice(i+6,i+9)),ab=sub(b,a),ac=sub(c,a),cr=cross(ab,ac),area=Math.hypot(...cr)*.5;
  if(area<1e-8)continue;
  const n=unit(cr),div=Math.max(1,Math.min(16,Math.ceil(Math.max(Math.hypot(...ab),Math.hypot(...ac),Math.hypot(...sub(c,b)))/cell)));
  for(let j=0;j<div;j++)for(let k=0;k<div-j;k++)keep(add(add(a,ab,(j+1/3)/div),ac,(k+1/3)/div),n);
 }
 const cap=ppm<=5?800:1600,list=Array.from(candidates.values()),stride=Math.max(1,list.length/cap);
 for(let i=0;i<list.length;i+=stride){
  const q=list[Math.floor(i)],id=patches.length,k=cellKey(coord(q.p));
  patches.push(q);if(!objectGrid.has(k))objectGrid.set(k,[]);objectGrid.get(k).push(id);
 }
 const aperture=(p,d)=>{
  const transmission=windowTransmission(p,d,windows);
  return transmission&&!ray(root,p,d)?transmission:0;
 };
 function skyAt(p,n,rayCount=Math.max(48,samples),phase=0){
  if(!area)return {energy:0,moment:[0,0,0]};
  let sum=0,moment=[0,0,0];
  const count=rayCount;
  for(let i=0;i<count;i++){
   let pick=(i+.5)/count*area,w=windows[windows.length-1];
   for(const candidate of windows){
    pick-=candidate.width*candidate.height;
    if(pick<=0){w=candidate;break}
   }
   const u=(i*.754877666+.31+phase)%1-.5,v=(i*.56984029+.17+phase*.61803398875)%1;
   const delta=sub([w.x+w.ux*w.width*u,w.sill+w.height*v,w.z+w.uz*w.width*u],p);
   const d2=dot(delta,delta);
   if(d2<.0001)continue;
   const d=unit(delta),c=Math.max(0,dot(n,d)),cw=Math.max(0,-d[0]*w.nx-d[2]*w.nz);
   if(c&&cw){const e=Math.min(2*Math.PI,area*c*cw/d2)*(.63+.37*Math.max(0,d[1]))*aperture(p,d);sum+=e;for(let k=0;k<3;k++)moment[k]+=e*d[k]}
  }
  const energy=Math.min(Math.PI,sum/count);return {energy,moment:moment.map(x=>sum>0?x*energy/sum:0)};
 }
 function lookup(p,n){
  let best=(1.65/ppm)**2,found=-1;
  for(const g of grids){
   if(dot(g.n,n)<.96)continue;
   const uv=g.uv(p),x=Math.floor(uv[0]*g.W),y=Math.floor(uv[1]*g.H);
   if(x< -1||y< -1||x>g.W||y>g.H)continue;
   for(let j=Math.max(0,y-1);j<=Math.min(g.H-1,y+1);j++)for(let i=Math.max(0,x-1);i<=Math.min(g.W-1,x+1);i++){
    const id=g.ids[j*g.W+i];
    if(id<0)continue;
    const q=patches[id].p,dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
    if(Math.abs(dx*n[0]+dy*n[1]+dz*n[2])>.055)continue;
    const distance=dx*dx+dy*dy+dz*dz;
    if(distance<best){found=id;best=distance}
   }
  }
  if(objectGrid.size){
   const cell0=coord(p);
   for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    const ids=objectGrid.get(cellKey([cell0[0]+x,cell0[1]+y,cell0[2]+z]));if(!ids)continue;
    for(const id of ids){
     const q=patches[id];if(dot(q.n,n)<.70)continue;
     const delta=sub(q.p,p),dist=dot(delta,delta);
     if(Math.abs(dot(delta,n))>.085||dist>=best)continue;
     found=id;best=dist;
    }
   }
  }
  return found;
 }
 function lampsAt(p,n){
  const power=[0,0,0];
  for(const f of fixtures){
   const delta=sub(f.position,p),dist=Math.hypot(...delta);
   if(dist<.07||dist>f.distance)continue;
   const dir=delta.map(v=>v/dist),cos=Math.max(0,dot(n,dir));
   const cone=f.direction?Math.max(0,-dot(dir,f.direction)):1;
   const edge=Math.max(0,Math.min(1,(cone-f.outer)/Math.max(.001,f.inner-f.outer)));
   if(!cos||!edge||ray(root,p,dir,dist-.08))continue;
   const limit=Math.max(0,1-(dist/f.distance)**4);
   let profile=1;
   if(f.iesRadial?.length&&f.direction){const theta=Math.acos(Math.max(-1,Math.min(1,cone)))*180/Math.PI,k=Math.min(f.iesRadial.length-1,theta),lo=Math.floor(k),hi=Math.min(f.iesRadial.length-1,lo+1);profile=f.iesRadial[lo]*(1-k+lo)+f.iesRadial[hi]*(k-lo);}
   const energy=f.intensity*cos*edge*edge*(3-2*edge)*profile*limit*limit/Math.max(.04,dist*dist);
   for(let c=0;c<3;c++)power[c]+=energy*(f.color?.[c]??1);
  }
  return power;
 }
 for(let i=0;i<patches.length;i++){
  const patch=patches[i],weights=new Map();
  const sky=skyAt(patch.p,patch.n);patch.sky=sky.energy;patch.skyMoment=sky.moment;
  patch.lamps=lampsAt(patch.p,patch.n);
  let near=0,far=0;
  for(let j=0;j<samples;j++){
   const d=bounce(patch.n,(j+.5)/samples,(j*.61803398875+.13)%1);
   const hit=ray(root,patch.p,d);
   if(!hit)continue;
   near+=Math.max(0,1-hit.t/.15);far+=Math.max(0,1-hit.t/.85);
   const k=lookup(add(patch.p,d,hit.t),hit.n);
   if(k>=0&&k!==i){let w=weights.get(k);if(!w){w=[0,0,0,0,0,0,0];weights.set(k,w)}const y=.2126*hit.rho[0]+.7152*hit.rho[1]+.0722*hit.rho[2];for(let c=0;c<3;c++){w[c]+=hit.rho[c]/samples;w[c+3]+=d[c]*y/samples}w[6]+=y/samples}
  }
  patch.links=Array.from(weights);
  patch.aoNear=1-near/samples;patch.aoFar=1-far/samples;
  if(i%128===0)progress('transport',i,patches.length);
 }
 // High resolution visibility of actual window apertures, independent of bounce resolution.
 const fine=grids.map(g=>{
  const scale=ppm<=5?13:g.chart.side==='ceiling'?28:g.chart.side==='floor'?24:18;
  const h=raster(g.chart,scale),energy=new Float32Array(h.W*h.H),nearAO=new Float32Array(h.W*h.H);
  const ceiling=g.chart.side==='ceiling',floor=g.chart.side==='floor';
  const count=ceiling?(ppm<=5?48:72):(ppm<=5?24:36),aoCount=ceiling?24:12;
  for(let i=0;i<h.valid.length;i++){
   if(!h.valid[i])continue;
   const p=add(Array.from(h.points.slice(i*3,i*3+3)),h.n,.006);
   const phase=ceiling?.173:((Math.imul(i+1,0x9e3779b1)>>>0)/4294967296);energy[i]=skyAt(p,h.n,count,phase).energy;
   let occ=0;
   for(let j=0;j<aoCount;j++){
    const d=bounce(h.n,(j+.5)/aoCount,(j*.61803398875+.13+phase)%1),hit=ray(root,p,d,.12);
    if(hit)occ+=Math.max(0,1-hit.t/.12);
   }
   nearAO[i]=1-occ/aoCount;
   if(i%2048===0)progress('window-shadows',i,h.valid.length);
  }
  // Ceiling receives broad diffuse window light: suppress undersampled curtain-fold visibility without blurring direct solar shadows.
  const filtered=smoothDiffuse(energy,h,ceiling?7:floor?2:3,ceiling?3.1:floor?1.05:1.45,ceiling?.34:.16);
  return {...h,energy:ceiling?smoothDiffuse(filtered,h,4,1.8,.34):filtered,nearAO:smoothDiffuse(nearAO,h,ceiling?3:2,ceiling?1.4:.95,.24)};
 });
 return {grids,patches,aperture,fine,objectPatches:patches.length-chartPatchCount,triangles:triangles.length/12};
}
function rgbSeed(patches,fn){const a=new Float32Array(patches.length*3);for(let i=0;i<patches.length;i++){const e=fn(patches[i]);a[i*3]=a[i*3+1]=a[i*3+2]=e}return a}
function transportRGB(patches,seed,bounces){
 let previous=seed;
 for(let b=0;b<bounces;b++){const next=seed.slice();for(let i=0;i<patches.length;i++)for(const [j,w] of patches[i].links)for(let c=0;c<3;c++)next[i*3+c]+=w[c]*previous[j*3+c];previous=next}
 return previous;
}
function directional(patches,rgb){const m=new Float32Array(patches.length*4);for(let i=0;i<patches.length;i++){
 const p=patches[i],v=p.skyMoment.slice();let e=p.sky;
 for(const [j,w] of p.links){const y=.2126*rgb[j*3]+.7152*rgb[j*3+1]+.0722*rgb[j*3+2];for(let c=0;c<3;c++)v[c]+=w[c+3]*y;e+=w[6]*y}
 if(e>1e-8)for(let c=0;c<3;c++)m[i*4+c]=v[c]/e;m[i*4+3]=e;
 }return m}
let scene;
self.onmessage=({data:m})=>{
 const {id,bounces,sun}=m,start=performance.now();
 try{
  const progress=(stage,done,total)=>self.postMessage({id,progress:true,stage,done,total});
  const reused=!m.triangles&&scene?.signature===m.signature;
  if(!reused){scene={signature:m.signature,...prepare(m,progress)};const p=scene.patches;scene.sky=transportRGB(p,rgbSeed(p,q=>q.sky),bounces);scene.lampSeed=Float32Array.from(p.flatMap(q=>q.lamps));scene.lamps=transportRGB(p,scene.lampSeed,bounces);scene.dir=directional(p,scene.sky)}
  const {patches,grids,aperture,fine}=scene;
  // Average a small sun disk for the INDIRECT sunlight seed; direct shadows stay in the renderer.
  const t=unit(cross(sun,Math.abs(sun[1])>.95?[1,0,0]:[0,1,0])),b=cross(sun,t);
  const dirs=[sun,...Array.from({length:6},(_,i)=>unit(add(add(sun,t,Math.cos(i*Math.PI/3)*.00465),b,Math.sin(i*Math.PI/3)*.00465)))];
  const solarSeed=rgbSeed(patches,p=>dirs.reduce((a,d)=>a+Math.max(0,dot(p.n,d))*aperture(p.p,d),0)/dirs.length);
  const solar=transportRGB(patches,solarSeed,bounces);
  const gauss=Array.from({length:25},(_,i)=>Math.exp(-((i%5-2)**2+(Math.floor(i/5)-2)**2)/1.65));
  for(const [gi,g] of grids.entries()){const {W,H,ids,chart}=g,sky=new Float32Array(W*H*4),sunMap=new Float32Array(W*H*4),lamp=new Float32Array(W*H*4),dir=new Float32Array(W*H*4),valid=new Uint8Array(W*H),direct=new Float32Array(W*H);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=(y*W+x)*4;let total=0,dirWeight=0;
    for(let j=Math.max(0,y-2);j<=Math.min(H-1,y+2);j++)for(let i=Math.max(0,x-2);i<=Math.min(W-1,x+2);i++){
     const id=ids[j*W+i];if(id<0)continue;
     const w=gauss[(j-y+2)*5+i-x+2],dw=w*scene.dir[id*4+3];total+=w;dirWeight+=dw;
     for(let c=0;c<3;c++){sky[k+c]+=scene.sky[id*3+c]*w;sunMap[k+c]+=(solar[id*3+c]-solarSeed[id*3+c])*w;lamp[k+c]+=(scene.lamps[id*3+c]-scene.lampSeed[id*3+c])*w;dir[k+c]+=scene.dir[id*4+c]*dw}
     direct[y*W+x]+=patches[id].sky*w;sky[k+3]+=patches[id].aoNear*w;sunMap[k+3]+=patches[id].aoFar*w;
    }
    if(total){valid[y*W+x]=1;direct[y*W+x]/=total;for(let c=0;c<4;c++){sky[k+c]/=total;sunMap[k+c]/=total;lamp[k+c]/=total}for(let c=0;c<3;c++)dir[k+c]=.5+.5*(dirWeight?dir[k+c]/dirWeight:0);dir[k+3]=dirWeight>1e-8?1:0}
    else{sky[k+3]=sunMap[k+3]=1;dir[k]=dir[k+1]=dir[k+2]=.5}
   }
   // Extend nearest valid texels into chart padding to prevent dark UV borders.
   for(let pass=0;pass<3;pass++){const filled=valid.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;if(filled[p])continue;const q=[x>0?p-1:-1,x<W-1?p+1:-1,y>0?p-W:-1,y<H-1?p+W:-1].find(j=>j>=0&&filled[j]);if(q===undefined)continue;for(const map of [sky,sunMap,lamp,dir])map.set(map.subarray(q*4,q*4+4),p*4);direct[p]=direct[q];valid[p]=1;}}
   const h=fine[gi],FW=h.W,FH=h.H,FS=new Float32Array(FW*FH*4),FU=new Float32Array(FS.length),FL=new Float32Array(FS.length),FD=new Float32Array(FS.length),ok=h.valid.slice();
   for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){
    const p=y*FW+x,k=p*4;
    const u=Math.max(0,Math.min(W-1,(x+.5)*W/FW-.5)),v=Math.max(0,Math.min(H-1,(y+.5)*H/FH-.5)),x0=Math.floor(u),y0=Math.floor(v),x1=Math.min(W-1,x0+1),y1=Math.min(H-1,y0+1),a=u-x0,b=v-y0;
    const taps=[[y0*W+x0,(1-a)*(1-b)],[y0*W+x1,a*(1-b)],[y1*W+x0,(1-a)*b],[y1*W+x1,a*b]];
    let sum=0,lowDirect=0;
    for(const [q,t] of taps){if(!valid[q])continue;sum+=t;lowDirect+=direct[q]*t;for(let j=0;j<4;j++){FS[k+j]+=sky[q*4+j]*t;FU[k+j]+=sunMap[q*4+j]*t;FL[k+j]+=lamp[q*4+j]*t;FD[k+j]+=dir[q*4+j]*t}}
    if(sum>1e-7){lowDirect/=sum;for(const map of [FS,FU,FL,FD])for(let j=0;j<4;j++)map[k+j]/=sum}
    else{FS[k+3]=FU[k+3]=1;FD[k]=FD[k+1]=FD[k+2]=.5}
    if(ok[p]){for(let j=0;j<3;j++)FS[k+j]=Math.max(0,FS[k+j]-lowDirect)+h.energy[p];FS[k+3]=h.nearAO[p]}
   }
   for(let pass=0;pass<4;pass++){const filled=ok.slice();for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const p=y*FW+x;if(filled[p])continue;const q=[x>0?p-1:-1,x<FW-1?p+1:-1,y>0?p-FW:-1,y<FH-1?p+FW:-1].find(j=>j>=0&&filled[j]);if(q===undefined)continue;for(const map of [FS,FU,FL,FD])map.set(map.subarray(q*4,q*4+4),p*4);ok[p]=1}}
   self.postMessage({id,key:chart.key,side:chart.side,rect:chart.rect,normal:chart.normal,width:FW,height:FH,data:FS,sun:FU,lamp:FL,dir:FD},[FS.buffer,FU.buffer,FL.buffer,FD.buffer]);
  }
  // Return irradiance at the same geometry-derived furniture surfels used in transport.
// The main thread uses this for local directional diffuse bounce on uncharted meshes.
const first=patches.length-scene.objectPatches,objectLight=new Float32Array(scene.objectPatches*15);
for(let i=first;i<patches.length;i++){
 const p=patches[i],k=(i-first)*15;objectLight.set(p.p,k);objectLight.set(p.n,k+3);
 for(let j=0;j<3;j++){objectLight[k+6+j]=Math.max(0,scene.sky[i*3+j]-p.sky);objectLight[k+9+j]=Math.max(0,solar[i*3+j]-solarSeed[i*3+j]);objectLight[k+12+j]=Math.max(0,scene.lamps[i*3+j]-scene.lampSeed[i*3+j]);}
}
self.postMessage({id,done:true,bounces,reused,triangles:scene.triangles,patches:patches.length,objectPatches:scene.objectPatches,objectLight,ms:performance.now()-start},[objectLight.buffer]);
 }catch(error){scene=null;self.postMessage({id,error:String(error)})}
};
