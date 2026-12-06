/* FORMA GRAPHICS LAB • experimental diffuse probe baker.
   Simplified room polygons, opaque furniture bounds, sky through windows,
   two diffuse bounces; room-local denoising. Not a triangle-level lightmap or certified photometry. */
const cache=new Map(), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function inside(x,z,p){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],c=p[j];if((a.z>z)!==(c.z>z)&&x<(c.x-a.x)*(z-a.z)/(c.z-a.z)+a.x)b=!b}return b}
function trace(p,d,r){
 let best=Infinity,n=null,albedo=0,sky=false;
 function hit(t,normal,a,isSky=false){if(t>.0005&&t<best){best=t;n=normal;albedo=a;sky=isSky}}
 if(d[1]<-1e-7)hit(-p[1]/d[1],[0,1,0],.37);
 if(d[1]>1e-7)hit((r.height-p[1])/d[1],[0,-1,0],.78);
 for(let i=0;i<r.poly.length;i++){const a=r.poly[i],b=r.poly[(i+1)%r.poly.length],ex=b.x-a.x,ez=b.z-a.z,det=d[0]*ez-d[2]*ex;if(Math.abs(det)<1e-8)continue;
 const ax=a.x-p[0],az=a.z-p[2],t=(ax*ez-az*ex)/det,u=(ax*d[2]-az*d[0])/det,y=p[1]+t*d[1];
 if(t<=.0005||t>=best||u<0||u>1||y<0||y>r.height)continue;
 const x=p[0]+t*d[0],z=p[2]+t*d[2],len=Math.hypot(ex,ez),nn=[-ez/len,0,ex/len];if(dot(nn,d)>0){nn[0]*=-1;nn[2]*=-1}
 const aperture=r.windows.some(w=>Math.abs((x-w.x)*w.nx+(z-w.z)*w.nz)<.42&&Math.abs((x-w.x)*w.ux+(z-w.z)*w.uz)<w.width/2&&y>=w.sill&&y<=w.sill+w.height);
 hit(t,nn,.68,aperture);
 }
 for(const b of r.boxes){let near=-Infinity,far=Infinity,axis=0,sgn=1;
 for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-8){if(p[k]<b.min[k]||p[k]>b.max[k]){near=Infinity;break}continue}
 let a=(b.min[k]-p[k])/d[k],c=(b.max[k]-p[k])/d[k];if(a>c){let t=a;a=c;c=t}if(a>near){near=a;axis=k;sgn=d[k]>0?-1:1}far=Math.min(far,c);}
 if(near>.0005&&near<far&&near<best){const normal=[0,0,0];normal[axis]=sgn;hit(near,normal,.40)}
 }
 return n?{t:best,n,albedo,sky}:null
}
function bounce(n,u,v){const k=Math.sqrt(u),a=2*Math.PI*v,local=[k*Math.cos(a),k*Math.sin(a),Math.sqrt(1-u)],t=Math.abs(n[1])>.9?[1,0,0]:[n[2],0,-n[0]],tl=Math.hypot(...t),q=t.map(x=>x/tl),b=[n[1]*q[2]-n[2]*q[1],n[2]*q[0]-n[0]*q[2],n[0]*q[1]-n[1]*q[0]];return [0,1,2].map(i=>local[0]*q[i]+local[1]*b[i]+local[2]*n[i])}
function sample(p,r,samples,seed){let vals=[0,0,0,0,0,0],den=[0,0,0,0,0,0],state=(seed+1)>>>0;const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<samples;i++){const y=1-2*(i+.5)/samples,phi=i*2.399963229728653+seed*.173,rad=Math.sqrt(1-y*y),first=[rad*Math.cos(phi),y,rad*Math.sin(phi)];let dir=first,origin=p,through=1,energy=0;
 for(let j=0;j<=2;j++){const h=trace(origin,dir,r);if(!h)break;if(h.sky){energy=through*(.65+.35*Math.max(0,dir[1]));break}if(j===2)break;through*=h.albedo;origin=origin.map((x,k)=>x+dir[k]*h.t+h.n[k]*.012);dir=bounce(h.n,rnd(),rnd())}
 for(let k=0;k<6;k++){const w=Math.max(0,first[k%3]*(k<3?1:-1));vals[k]+=w*energy;den[k]+=w}
 }return vals.map((v,i)=>clamp(v/Math.max(.001,den[i])*1.25,0,1))
}
function bake(m){const {rect,rooms,samples}=m,W=Math.max(12,Math.min(32,Math.ceil(rect[2]/.4))),H=Math.max(12,Math.min(32,Math.ceil(rect[3]/.4))),layers=5,top=Math.max(.1,...rooms.map(r=>r.height)),stride=H+2,tw=W*2,th=stride*layers,data=new Uint8Array(tw*th*4);let reused=0,computed=0;
 for(const r of rooms){const key=JSON.stringify([rect,W,H,layers,top,samples,r]);let room=cache.get(key);if(room){reused++}else{computed++;room=[];
 const xs=r.poly.map(p=>p.x),zs=r.poly.map(p=>p.z),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let x=rect[0]+(i+.5)*rect[2]/W,z=rect[1]+(j+.5)*rect[3]/H;if(x<minX||x>maxX||z<minZ||z>maxZ||!inside(x,z,r.poly))continue;
 for(let l=0;l<layers;l++){let y=clamp(top*l/(layers-1),.04,r.height-.04),v=sample([x,y,z],r,samples,i+j*W+l*W*H);room.push([i,j,l,v.map(x=>Math.round(255*x))])}}
 // Denoise inside each room only, preserving layer separation and room boundaries.
 const map=new Map(room.map(([i,j,l,v])=>[i+','+j+','+l,v]));
 room=room.map(([i,j,l,v])=>{const sum=v.map(x=>x*4);let w=4;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const q=map.get((i+dx)+','+(j+dz)+','+l);if(!q)continue;const k=dx&&dz?.65:1.4;for(let c=0;c<6;c++)sum[c]+=q[c]*k;w+=k}return [i,j,l,sum.map(x=>Math.round(x/w))]});
 cache.set(key,room);while(cache.size>32)cache.delete(cache.keys().next().value)}
 for(const [i,j,l,v] of room)for(let side=0;side<2;side++){const k=((l*stride+j+1)*tw+i+side*W)*4;data[k]=v[side*3];data[k+1]=v[side*3+1];data[k+2]=v[side*3+2];data[k+3]=255}
 }
 for(let l=0;l<layers;l++){const src=data.slice(l*stride*tw*4,(l+1)*stride*tw*4);for(let j=1;j<=H;j++)for(let side=0;side<2;side++)for(let i=0;i<W;i++){let k=(j*tw+i+side*W)*4;if(src[k+3])continue;let best=Infinity,from=-1;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){let a=i+dx,b=j+dz,d=dx*dx+dz*dz;if(a<0||a>=W||b<1||b>H||d>=best)continue;let q=(b*tw+a+side*W)*4;if(src[q+3]){best=d;from=q}}if(from>=0)data.set(src.subarray(from,from+4),l*stride*tw*4+k)}
 const start=l*stride*tw*4,row=tw*4;data.copyWithin(start,start+row,start+2*row);data.copyWithin(start+(H+1)*row,start+H*row,start+(H+1)*row)}
 return {data,params:[W,H,layers,top],width:tw,height:th,reused,computed,samples,bounces:2}
}
self.onmessage=e=>{try{const out=bake(e.data);self.postMessage({id:e.data.id,...out},[out.data.buffer])}catch(err){self.postMessage({id:e.data.id,error:String(err)})}};
