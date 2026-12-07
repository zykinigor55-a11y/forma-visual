const cache=new Map(), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function inside(x,z,p){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],c=p[j];if((a.z>z)!==(c.z>z)&&x<(c.x-a.x)*(z-a.z)/(c.z-a.z)+a.x)b=!b}return b}
function trace(p,d,r){
 let best=Infinity,n=null,albedo=0,sky=false;
 function hit(t,normal,a,isSky=false){if(t>.0005&&t<best){best=t;n=normal;albedo=a;sky=isSky}}
 if(d[1]<-1e-7)hit(-p[1]/d[1],[0,1,0],.48);
 if(d[1]>1e-7)hit((r.height-p[1])/d[1],[0,-1,0],.84);
 for(let i=0;i<r.poly.length;i++){const a=r.poly[i],b=r.poly[(i+1)%r.poly.length],ex=b.x-a.x,ez=b.z-a.z,det=d[0]*ez-d[2]*ex;if(Math.abs(det)<1e-8)continue;
 const ax=a.x-p[0],az=a.z-p[2],t=(ax*ez-az*ex)/det,u=(ax*d[2]-az*d[0])/det,y=p[1]+t*d[1];
 if(t<=.0005||t>=best||u<0||u>1||y<0||y>r.height)continue;
 const x=p[0]+t*d[0],z=p[2]+t*d[2],len=Math.hypot(ex,ez),nn=[-ez/len,0,ex/len];if(dot(nn,d)>0){nn[0]*=-1;nn[2]*=-1}
 const aperture=r.windows.some(w=>Math.abs((x-w.x)*w.nx+(z-w.z)*w.nz)<.42&&Math.abs((x-w.x)*w.ux+(z-w.z)*w.uz)<w.width/2&&y>=w.sill&&y<=w.sill+w.height);
 hit(t,nn,.82,aperture);
 }
 for(const b of r.boxes){let near=-Infinity,far=Infinity,axis=0,sgn=1;
 for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-8){if(p[k]<b.min[k]||p[k]>b.max[k]){near=Infinity;break}continue}
 let a=(b.min[k]-p[k])/d[k],c=(b.max[k]-p[k])/d[k];if(a>c){let t=a;a=c;c=t}if(a>near){near=a;axis=k;sgn=d[k]>0?-1:1}far=Math.min(far,c);}
 if(near>.0005&&near<far&&near<best){const normal=[0,0,0];normal[axis]=sgn;hit(near,normal,.40)}
 }
 return n?{t:best,n,albedo,sky}:null
}
function bounce(n,u,v){const k=Math.sqrt(u),a=2*Math.PI*v,local=[k*Math.cos(a),k*Math.sin(a),Math.sqrt(1-u)],t=Math.abs(n[1])>.9?[1,0,0]:[n[2],0,-n[0]],tl=Math.hypot(...t),q=t.map(x=>x/tl),b=[n[1]*q[2]-n[2]*q[1],n[2]*q[0]-n[0]*q[2],n[0]*q[1]-n[1]*q[0]];return [0,1,2].map(i=>local[0]*q[i]+local[1]*b[i]+local[2]*n[i])}


// ROOM CHARTS: floor/ceiling and each wall, proxy geometry with four/six diffuse bounces.
function chart(r,side,ppm,samples,bounces,sun){
 const wall=typeof side==='number',a=wall?r.poly[side]:null,b=wall?r.poly[(side+1)%r.poly.length]:null;
 const x0=Math.min(...r.poly.map(p=>p.x)),z0=Math.min(...r.poly.map(p=>p.z)),sx=Math.max(...r.poly.map(p=>p.x))-x0,sz=Math.max(...r.poly.map(p=>p.z))-z0;
 const L=wall?Math.hypot(b.x-a.x,b.z-a.z):sx,hh=wall?r.height:sz;
 let n=wall?[-(b.z-a.z)/L,0,(b.x-a.x)/L]:[0,side==='floor'?1:-1,0];
 if(wall&&!inside((a.x+b.x)/2+n[0]*.06,(a.z+b.z)/2+n[2]*.06,r.poly))n=n.map(x=>-x);
 const W=Math.max(8,Math.min(192,Math.ceil(L*ppm))),H=Math.max(8,Math.min(192,Math.ceil(hh*ppm))),v=new Float32Array(W*H*3),mask=new Uint8Array(W*H);
 const key=JSON.stringify([r,side,ppm,samples,bounces,sun]);if(cache.has(key))return {...cache.get(key),cached:true};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let u=(i+.5)/W,t=(j+.5)/H,x=wall?a.x+(b.x-a.x)*u+n[0]*.035:x0+u*sx,z=wall?a.z+(b.z-a.z)*u+n[2]*.035:z0+t*sz,y=wall?t*r.height:side==='floor'?.025:r.height-.025;
 if(!inside(x,z,r.poly))continue;let k=j*W+i;mask[k]=1;const p=[x,y,z];let energy=0,solar=0,occ=0,state=(Math.imul(k+1,2654435761)+97)>>>0;const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 if(r.boxes.some(b=>p.every((t,i)=>t>=b.min[i]&&t<=b.max[i]))){v[k*3+1]=.28;continue}
 for(let a=0;a<samples;a++){let d=bounce(n,(a+.5)/samples,((a*.61803398875)+rnd()*.08)%1),origin=p,through=1;
 for(let b=0;b<=bounces;b++){const h=trace(origin,d,r);if(!h)break;if(b===0&&!h.sky)occ+=Math.max(0,1-h.t/.55);if(h.sky){energy+=through*(.7+.3*Math.max(0,d[1]));break}if(b===bounces)break;through*=h.albedo;origin=origin.map((t,i)=>t+d[i]*h.t+h.n[i]*.012);if(sun){const cosine=Math.max(0,dot(h.n,sun));if(cosine>0&&trace(origin,sun,r)?.sky)solar+=through*cosine/Math.PI}d=bounce(h.n,rnd(),rnd())}}
 v[k*3]=energy/samples*Math.PI;v[k*3+1]=Math.max(.28,1-occ/samples*.85);v[k*3+2]=solar/samples*Math.PI;
 }
 const out=new Float32Array(v.length);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;let e=0,a=0,s=0,t=0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){let x=i+dx,z=j+dz;if(x<0||x>=W||z<0||z>=H)continue;let q=z*W+x;if(!mask[q])continue;let weight=Math.exp(-(dx*dx+dz*dz)/3);if(mask[k])weight*=Math.exp(-Math.abs(v[q*3+1]-v[k*3+1])*7);e+=v[q*3]*weight;a+=v[q*3+1]*weight;s+=v[q*3+2]*weight;t+=weight}out[k*3]=t?e/t:0;out[k*3+1]=t?a/t:1;out[k*3+2]=t?s/t:0}
 const result={key:r.key,side:wall?'wall-'+side:side,rect:wall?[a.x,a.z,b.x,b.z,r.height]:[x0,z0,sx,sz],width:W,height:H,data:out};cache.set(key,result);while(cache.size>96)cache.delete(cache.keys().next().value);return {...result,cached:false}
}
self.onmessage=e=>{const {id,rooms,ppm,samples,bounces=4,sun=null}=e.data;try{for(const r of rooms){for(const side of ['floor','ceiling',...r.poly.map((_,i)=>i)]){const m=chart(r,side,ppm,samples,bounces,sun),data=m.data.slice();self.postMessage({id,...m,data},[data.buffer])}}self.postMessage({id,done:true,bounces})}catch(err){self.postMessage({id,error:String(err)})}};
