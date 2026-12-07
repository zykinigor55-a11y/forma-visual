/* World-space diffuse transport for WALK 16. The worker retains the BVH and transfer weights. */
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)},add=(a,b,t=1)=>a.map((v,i)=>v+b[i]*t);
function makeBVH(data){const tris=[];for(let i=0;i<data.length;i+=10){const a=Array.from(data.slice(i,i+3)),b=Array.from(data.slice(i+3,i+6)),c=Array.from(data.slice(i+6,i+9)),e=sub(b,a),f=sub(c,a),n=cross(e,f);if(Math.hypot(...n)<1e-9)continue;tris.push({a,e,f,n:unit(n),rho:data[i+9],lo:a.map((v,k)=>Math.min(v,b[k],c[k])),hi:a.map((v,k)=>Math.max(v,b[k],c[k])),mid:a.map((v,k)=>(v+b[k]+c[k])/3)})}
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
  if(lateral<.502&&y>=w.sill&&y<=w.sill+w.height)return w.sheer&&lateral>.29?.58:.88;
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


function prepare({triangles,charts,windows,fixtures,ppm,samples},progress){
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
 const aperture=(p,d)=>{
  const transmission=windowTransmission(p,d,windows);
  return transmission&&!ray(root,p,d)?transmission:0;
 };
 function skyAt(p,n){
  if(!area)return 0;
  let sum=0;
  const count=Math.max(48,samples);
  for(let i=0;i<count;i++){
   let pick=(i+.5)/count*area,w=windows[windows.length-1];
   for(const candidate of windows){
    pick-=candidate.width*candidate.height;
    if(pick<=0){w=candidate;break}
   }
   const u=(i*.754877666+.31)%1-.5,v=(i*.56984029+.17)%1;
   const delta=sub([w.x+w.ux*w.width*u,w.sill+w.height*v,w.z+w.uz*w.width*u],p);
   const d2=dot(delta,delta);
   if(d2<.0001)continue;
   const d=unit(delta),c=Math.max(0,dot(n,d)),cw=Math.max(0,-d[0]*w.nx-d[2]*w.nz);
   if(c&&cw)sum+=Math.min(2*Math.PI,area*c*cw/d2)*(.63+.37*Math.max(0,d[1]))*aperture(p,d);
  }
  return Math.min(Math.PI,sum/count);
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
  return found;
 }
 function lampsAt(p,n){
  let power=0;
  for(const f of fixtures){
   const delta=sub(f.position,p),dist=Math.hypot(...delta);
   if(dist<.07||dist>f.distance)continue;
   const dir=delta.map(v=>v/dist),cos=Math.max(0,dot(n,dir));
   const cone=f.direction?Math.max(0,-dot(dir,f.direction)):1;
   const edge=Math.max(0,Math.min(1,(cone-f.outer)/Math.max(.001,f.inner-f.outer)));
   if(!cos||!edge||ray(root,p,dir,dist-.08))continue;
   const limit=Math.max(0,1-(dist/f.distance)**4);
   power+=f.intensity*cos*edge*edge*(3-2*edge)*limit*limit/Math.max(.04,dist*dist);
  }
  return power;
 }
 for(let i=0;i<patches.length;i++){
  const patch=patches[i],weights=new Map();
  patch.sky=skyAt(patch.p,patch.n);
  patch.lamps=lampsAt(patch.p,patch.n);
  let occ=0;
  for(let j=0;j<samples;j++){
   const d=bounce(patch.n,(j+.5)/samples,(j*.61803398875+.13)%1);
   const hit=ray(root,patch.p,d);
   if(!hit)continue;
   occ+=Math.max(0,1-hit.t/.42);
   const k=lookup(add(patch.p,d,hit.t),hit.n);
   if(k>=0&&k!==i)weights.set(k,(weights.get(k)||0)+hit.rho/samples);
  }
  patch.links=Array.from(weights);
  patch.ao=1-occ/samples;
  if(i%128===0)progress('transport',i,patches.length);
 }
 return {grids,patches,aperture,triangles:triangles.length/10};
}
function transport(patches,seed,bounces){
 let previous=seed;
 for(let b=0;b<bounces;b++){
  const next=new Float32Array(seed.length);
  for(let i=0;i<next.length;i++){
   let incident=seed[i];
   for(const [j,weight] of patches[i].links)incident+=weight*previous[j];
   next[i]=incident;
  }
  previous=next;
 }
 return previous;
}
// Track only paths that have bounced from the floor at least once.
function transportFloor(patches,seed,bounces){
 let total=seed, floor=new Float32Array(seed.length);
 for(let b=0;b<bounces;b++){
  const next=new Float32Array(seed.length),marked=new Float32Array(seed.length);
  for(let i=0;i<next.length;i++){
   let e=seed[i],f=0;
   for(const [j,w] of patches[i].links){e+=w*total[j];f+=w*(patches[j].floor?total[j]:floor[j]);}
   next[i]=e;marked[i]=Math.min(e,f);
  }
  total=next;floor=marked;
 }
 return {total,floor};
}
let scene;
self.onmessage=({data:m})=>{
 const {id,bounces,sun}=m,start=performance.now();
 try{
  const progress=(stage,done,total)=>self.postMessage({id,progress:true,stage,done,total});
  const reused=!m.triangles&&scene?.signature===m.signature;
  if(!reused){
   scene={signature:m.signature,...prepare(m,progress)};
   const {patches}=scene;
   const sky=transportFloor(patches,Float32Array.from(patches,p=>p.sky),bounces);scene.sky=sky.total;scene.skyFloor=sky.floor;
   scene.lampSeed=Float32Array.from(patches,p=>p.lamps);
   scene.lamps=transport(patches,scene.lampSeed,bounces);
  }
  const {patches,grids,aperture}=scene;
  const solarSeed=Float32Array.from(patches,p=>Math.max(0,dot(p.n,sun))*aperture(p.p,sun));
  const sunTransport=transportFloor(patches,solarSeed,bounces),solar=sunTransport.total;
  const gaussian=Array.from({length:25},(_,i)=>Math.exp(-((i%5-2)**2+(Math.floor(i/5)-2)**2)/3.1));
  for(const g of grids){
   const {W,H,ids,chart}=g,data=new Float32Array(W*H*4),warm=new Float32Array(W*H*4);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let sky=0,indirectSun=0,ao=0,lamps=0,total=0,floorSky=0,floorSun=0;
    for(let j=Math.max(0,y-2);j<=Math.min(H-1,y+2);j++)for(let i=Math.max(0,x-2);i<=Math.min(W-1,x+2);i++){
     const k=ids[j*W+i];
     if(k<0)continue;
     const weight=gaussian[(j-y+2)*5+i-x+2];
     total+=weight;sky+=scene.sky[k]*weight;floorSky+=scene.skyFloor[k]*weight;floorSun+=sunTransport.floor[k]*weight;
     indirectSun+=(solar[k]-solarSeed[k])*weight;
     ao+=patches[k].ao*weight;lamps+=(scene.lamps[k]-scene.lampSeed[k])*weight;
    }
    const k=(y*W+x)*4;
    if(total){data[k]=sky/total;data[k+1]=indirectSun/total;data[k+2]=ao/total;data[k+3]=lamps/total;warm[k]=floorSky/total;warm[k+1]=floorSun/total;warm[k+3]=1}
    else {data[k+2]=1}
   }
   self.postMessage({id,key:chart.key,side:chart.side,rect:chart.rect,width:W,height:H,data,warm},[data.buffer,warm.buffer]);
  }
  self.postMessage({id,done:true,bounces,reused,triangles:scene.triangles,patches:patches.length,ms:performance.now()-start});
 }catch(error){
  scene=null;
  self.postMessage({id,error:String(error)});
 }
};
