/* WALK 11 experimental CPU triangle BVH. Aperture-sampled diffuse sky and indirect sun
   on actual receiver triangles. Opaque meshes only, scalar diffuse reflectance. */
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)},add=(a,b,t=1)=>a.map((v,i)=>v+b[i]*t);
function makeBVH(data){const tris=[];for(let i=0;i<data.length;i+=10){const a=Array.from(data.slice(i,i+3)),b=Array.from(data.slice(i+3,i+6)),c=Array.from(data.slice(i+6,i+9)),e=sub(b,a),f=sub(c,a),n=cross(e,f);if(Math.hypot(...n)<1e-9)continue;tris.push({a,e,f,n:unit(n),rho:data[i+9],lo:a.map((v,k)=>Math.min(v,b[k],c[k])),hi:a.map((v,k)=>Math.max(v,b[k],c[k])),mid:a.map((v,k)=>(v+b[k]+c[k])/3)})}
function build(ts){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const t of ts)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],t.lo[i]);hi[i]=Math.max(hi[i],t.hi[i])}if(ts.length<=8)return {lo,hi,ts};let k=0;for(let i=1;i<3;i++)if(hi[i]-lo[i]>hi[k]-lo[k])k=i;ts.sort((a,b)=>a.mid[k]-b.mid[k]);let m=ts.length>>1;return {lo,hi,l:build(ts.slice(0,m)),r:build(ts.slice(m))}}
return tris.length?build(tris):null}
function ray(root,p,d,max=1000){if(!root)return null;const inv=d.map(v=>1/v);let best=max,hit=null;function visit(node){let t0=.0004,t1=best;for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-10){if(p[k]<node.lo[k]-1e-6||p[k]>node.hi[k]+1e-6)return;continue}let a=(node.lo[k]-p[k])*inv[k],b=(node.hi[k]-p[k])*inv[k];if(a>b){let q=a;a=b;b=q}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t1<t0)return}
if(!node.ts){visit(node.l);visit(node.r);return}for(const t of node.ts){const h=cross(d,t.f),det=dot(t.e,h);if(Math.abs(det)<1e-9)continue;const v=sub(p,t.a),u=dot(v,h)/det;if(u<0||u>1)continue;const q=cross(v,t.e),w=dot(d,q)/det;if(w<0||u+w>1)continue;const dist=dot(t.f,q)/det;if(dist>.0004&&dist<best){best=dist;hit={t:dist,n:dot(t.n,d)<0?t.n:t.n.map(x=>-x),rho:t.rho}}}}visit(root);return hit}
function throughWindow(p,d,windows){for(const w of windows){const q=d[0]*w.nx+d[2]*w.nz;if(q>=-1e-7)continue;const t=((w.x-p[0])*w.nx+(w.z-p[2])*w.nz)/q;if(t<=0)continue;const x=p[0]+t*d[0]-w.x,z=p[2]+t*d[2]-w.z,y=p[1]+t*d[1];if(Math.abs(x*w.ux+z*w.uz)<w.width*.5+.005&&y>=w.sill&&y<=w.sill+w.height)return true}return false}
function bounce(n,u,v){const k=Math.sqrt(u),a=2*Math.PI*v,t=unit(Math.abs(n[1])>.9?[1,0,0]:[n[2],0,-n[0]]),b=cross(n,t);return [0,1,2].map(i=>k*Math.cos(a)*t[i]+k*Math.sin(a)*b[i]+Math.sqrt(1-u)*n[i])}
function bake(root,chart,windows,sun,ppm,samples,bounces){const {rect,side,vertices,key,normal:n}=chart,wall=side.startsWith('wall-'),[x,z,sx,sz,h]=rect,L=wall?Math.hypot(sx-x,sz-z):sx,Hm=wall?h:sz,W=Math.max(8,Math.min(192,Math.ceil(L*ppm))),H=Math.max(8,Math.min(192,Math.ceil(Hm*ppm))),N=W*H;
const points=new Float32Array(N*3),valid=new Uint8Array(N),out=new Float32Array(N*3);const uv=p=>wall?[((p[0]-x)*(sx-x)+(p[2]-z)*(sz-z))/(L*L),p[1]/h]:[(p[0]-x)/sx,(p[2]-z)/sz];
for(let i=0;i<vertices.length;i+=9){const a=Array.from(vertices.slice(i,i+3)),b=Array.from(vertices.slice(i+3,i+6)),c=Array.from(vertices.slice(i+6,i+9));if(dot(unit(cross(sub(b,a),sub(c,a))),n)<.6)continue;const [A,B,C]=[a,b,c].map(uv),den=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(den)<1e-10)continue;const i0=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0])*W)),i1=Math.min(W-1,Math.ceil(Math.max(A[0],B[0],C[0])*W)),j0=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1])*H)),j1=Math.min(H-1,Math.ceil(Math.max(A[1],B[1],C[1])*H));
for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const u=(k+.5)/W,v=(j+.5)/H,wa=((B[1]-C[1])*(u-C[0])+(C[0]-B[0])*(v-C[1]))/den,wb=((C[1]-A[1])*(u-C[0])+(A[0]-C[0])*(v-C[1]))/den,wc=1-wa-wb;if(Math.min(wa,wb,wc)<-1e-5)continue;const idx=j*W+k,p=a.map((v,l)=>v*wa+b[l]*wb+c[l]*wc);if(valid[idx]&&dot(p,n)<dot(Array.from(points.slice(idx*3,idx*3+3)),n))continue;valid[idx]=1;points.set(p,idx*3)}}
// Sample the aperture explicitly, rather than waiting for random paths to find it.
// Sky estimator in irradiance units, direct sun excluded from lightmap.
const light=(p,d)=>throughWindow(p,d,windows)&&!ray(root,p,d);
const area=windows.reduce((a,w)=>a+w.width*w.height,0);
function skyNEE(p,n,u,v,wPick){if(!area)return 0;let a=wPick*area,w=windows[windows.length-1];for(const q of windows){a-=q.width*q.height;if(a<=0){w=q;break}}
 const target=[w.x+w.ux*w.width*(u-.5),w.sill+w.height*v,w.z+w.uz*w.width*(u-.5)],delta=sub(target,p),d2=dot(delta,delta);if(d2<.0001)return 0;
 const d=unit(delta),c=Math.max(0,dot(n,d)),cw=Math.max(0,-d[0]*w.nx-d[2]*w.nz);
 if(c<=0||cw<=0||!light(p,d))return 0;
 return Math.min(6.2831853,area*c*cw/d2)*(.55+.45*Math.max(0,d[1]));
}
for(let k=0;k<N;k++){if(!valid[k])continue;const p=add(Array.from(points.slice(k*3,k*3+3)),n,.005);let sky=0,solar=0,occ=0;
// Common random numbers across adjacent texels: reduce spatial variance in diffuse gradients.
let state=19790321;const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
for(let a=0;a<samples;a++){
 let d=bounce(n,(a+.5)/samples,(a*.61803398875+.13)%1),origin=p,normal=n,through=1;
 sky+=skyNEE(origin,normal,(a+.5)/samples,(a*.754877666+.31)%1,(a*.56984029+.17)%1);
 for(let b=0;b<bounces;b++){const hit=ray(root,origin,d);if(!hit)break;if(b===0)occ+=Math.max(0,1-hit.t/.45);through*=hit.rho;origin=add(add(origin,d,hit.t),hit.n,.005);normal=hit.n;
 sky+=through*skyNEE(origin,normal,rnd(),rnd(),rnd());
 if(sun){const c=Math.max(0,dot(normal,sun));if(c>0&&light(origin,sun))solar+=through*c}
 d=bounce(normal,rnd(),rnd())}
}out[k*3]=sky/samples;out[k*3+1]=Math.max(.3,1-occ/samples*.75);out[k*3+2]=solar/samples;
}
// Diffuse irradiance is low frequency. Filter it independently of contact visibility.
// Do not blur direct sunlight (it is rendered by the realtime shadow map).
let data=out;for(let pass=0;pass<3;pass++){const next=new Float32Array(out.length),step=1<<pass;
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;let ws=0,wa=0,a=0,b=0,c=0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){let u=i+dx*step,v=j+dz*step;if(u<0||u>=W||v<0||v>=H)continue;let q=v*W+u;if(!valid[q])continue;let w=Math.exp(-(dx*dx+dz*dz)/2.5),w2=w*(valid[k]?Math.exp(-Math.abs(data[k*3+1]-data[q*3+1])*6):1);ws+=w;wa+=w2;a+=data[q*3]*w;b+=data[q*3+1]*w2;c+=data[q*3+2]*w}next[k*3]=ws?a/ws:0;next[k*3+1]=wa?b/wa:1;next[k*3+2]=ws?c/ws:0}data=next}
let covered=valid.reduce((a,b)=>a+b,0);
return {key,side,rect,width:W,height:H,data,covered}
}
self.onmessage=e=>{const {id,triangles,charts,windows,sun,ppm,samples,bounces}=e.data;try{const root=makeBVH(triangles);if(!root)throw Error('Нет геометрии');for(const chart of charts){const m=bake(root,chart,windows,sun,ppm,samples,bounces);if(m.covered)self.postMessage({id,...m},[m.data.buffer])}self.postMessage({id,done:true,bounces,triangles:triangles.length/10})}catch(e){self.postMessage({id,error:String(e)})}};
