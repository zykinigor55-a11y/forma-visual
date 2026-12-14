/** FORMA • parametric Scots pine (Pinus sylvestris), meters, +Y up, Three.js r169 tested.
 *  Horticultural growth envelope, not a dendrochronological age estimator.
 */
const PI=Math.PI, TAU=2*PI, GOLD=PI*(3-Math.sqrt(5));
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=(a)=>Math.hypot(...a);
const plus=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s);
const unit=(a)=>mul(a,1/Math.max(1e-10,len(a)));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vlerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
function seedNum(x){let h=2166136261;for(const c of String(x??1))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6d2b79f5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const stage=(a)=>a<12?'juvenile':a<42?'young':'mature';
const stageFull=(a)=>a>=95?'old-growth':stage(a);
const hAge=(t)=>.18+27.1*Math.pow(1-Math.exp(-t/34),1.81);
export function estimatePineAge(height){
  // Inverse only of this asset model's height curve. Real trees require ring/core measurements.
  return Math.round(cl(-34*Math.log(1-Math.pow(cl((height-.18)/27.1,.00004,.998),1/1.81)),2,240));
}
export function pineParameters(options={}){
 const age=cl(Number.isFinite(+options.age)?+options.age:42,2,240);
 const openness=cl(Number.isFinite(+options.openness)?+options.openness:.57,0,1);
 const height=cl(Number.isFinite(+options.height)?+options.height:hAge(age),.25,44);
 const ageStr=(a)=>stageFull(a);
 return {
  species:'Pinus sylvestris', axis:'+Y', unit:'m', age, stage:ageStr(age),
  height, seed:options.seed??1,
  lod:cl(Math.round(+options.lod||0),0,2),
  openness,
  wind:cl(Number.isFinite(+options.wind)?+options.wind:.22,0,1),
  leanAzimuth:Number.isFinite(+options.leanAzimuth)?+options.leanAzimuth:null,
  barkTint:options.barkTint||null, foliageTint:options.foliageTint||null,
 };
}
const trilerp=(p,t)=>{const f=cl(t,0,1)*(p.length-1),i=Math.min(p.length-2,Math.floor(f));return vlerp(p[i],p[i+1],f-i);};
function basis(t){const u=unit(cross(t,Math.abs(t[1])>.86?[0,0,1]:[0,1,0]));return [u,unit(cross(t,u))];}
function bend(start,end,drop,arc,steps=5){
 const out=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=vlerp(start,end,t);
  const d=sub(end,start), plan=unit([-d[2],0,d[0]]), l=Math.hypot(d[0],d[2]);
  const s=Math.sin(PI*t), sway=(Math.sin(start[0]*2.33+end[2]*1.17)*.09+.041)*l;
  p[0]+=plan[0]*s*sway;p[2]+=plan[2]*s*sway;
  p[1]+=drop*s+arc*Math.sin(TAU*t)*.35+l*.045*Math.sin(TAU*t);out.push(p);
 }
 return out;
}
const BASE_BARK=[.175,.113,.074], UPPER_BARK=[.39,.212,.118], DEAD=[.30,.239,.174];
const BASE_LEAF=[.114,.186,.101], TIP_LEAF=[.215,.309,.150], SHADE_LEAF=[.065,.117,.090];
function buildSkeleton(p){
 const r=rng(seedNum(p.seed)^0x190f111d), H=p.height,a=p.age,m=ss(15,100,a), veteran=ss(88,220,a);
 const open=p.openness, wind=p.wind, az=p.leanAzimuth??TAU*r(), seedPhase=TAU*r();
 const trunk=[];
 for(let i=0;i<=30;i++){
  const t=i/30,k=H*wind*(.025+.075*m+.019*veteran)*Math.pow(t,1.9);
  const wander=H*mix(.006,.026,m)*Math.sin(4.2*t+seedPhase)*t*(1-t)*2.1;
  trunk.push([k*Math.cos(az)+wander*Math.sin(az),t*H,k*Math.sin(az)+wander*Math.cos(az)]);
 }
 const baseR=H*mix(.014,.019,ss(3,120,a))*mix(.78,1.22,open)*mix(.91,1.09,r());
 const trunkR=(t)=>baseR*(1-t)**.70*(1+.50*Math.exp(-65*t))+.003*(1-t);
 const crownStart=cl(mix(.16,.47,ss(6,70,a))+(1-open)*mix(.06,.24,m),.09,.77);
 const branchRise=mix(.11,.17,m)*open;
 const width=H*mix(.24,.275,m)*mix(.79,1.31,open)*(1+veteran*mix(.025,.15,open));
 const envelope=(t)=>{
  const u=cl((t-crownStart)/(1-crownStart),0,1);
  const juvenile=width*(1-u)**(.89+(.3*(1-open)))*mix(.62,1,ss(0,.15,u));
  const adult=width*(Math.sin(PI*cl(u,.03,.995))**mix(.61,.46,veteran))*mix(.82,1.04,ss(0,.53,u));
  return mix(juvenile,adult,ss(19,49,a));
 };
 const nodes=[{id:0,parent:-1,order:0,birthYear:0,dead:false,points:trunk,r0:trunkR(0),r1:.001,radial:'stem'}];
 const shoots=[];
 const add=(parent,points,r0,r1,meta={})=>{
   const n={id:nodes.length,parent:parent.id,order:parent.order+1,points,r0,r1,dead:!!meta.dead,birthYear:meta.birthYear??parent.birthYear,whorl:meta.whorl??parent.whorl};
   nodes.push(n);return n;
 };
 const num=cl(Math.round(7+a*.38),5,30);
 let whorlAz=TAU*r();
 for(let i=0;i<num;i++){
  const t=.099+(.875*i)/(num-1)+(.034*(r()-.5));
  const birthYear=Math.max(0,Math.round(a*(1-Math.pow(1-t,1.25))));
  const candidate=3+Math.floor(r()*3)-(t>.86?1:0);
  whorlAz+=GOLD+(r()-.5)*.8;
  for(let j=0;j<candidate;j++){
   const theta=whorlAz+j*TAU/candidate+(r()-.5)*.55;
   const uneven=(Math.sin(theta*2+seedPhase)+1.4*Math.sin(theta-az)*wind)*m*(1+.41*veteran);
   const facing=(theta-az);
   const live=t>=crownStart-.035 && r()>.04+m*.15*(1-ss(crownStart,crownStart+.29,t));
   if(!live && (t>.76||r()>(a<15?.18:.22))) continue;
   const s=trilerp(trunk,cl(t+(r()-.5)*mix(.027,.047,m),.03,.994));
   const L=live?Math.max(.070,H*.008,envelope(t)*mix(.59,1.24,r())*(1+.22*uneven)):H*mix(.010,.043,r());
   const dir=[Math.cos(theta),0,Math.sin(theta)];
   const tipY=live?L*(mix(-.20,.38,ss(crownStart,.97,t))+branchRise+(r()-.5)*.54+.12*Math.sin(facing+seedPhase)):L*(r()-.27)*.42;
   const e=plus(s,[dir[0]*L,tipY,dir[2]*L]);
   const pnts=bend(s,e,-L*mix(.045,.172,r())*ss(4,70,a),L*(r()-.5)*.10);
   const r0=cl(trunkR(t)*mix(.16,.38,r()),.003,L*.10);
   const b=add(nodes[0],pnts,r0,Math.max(.001,r0*.10),{dead:!live,whorl:i,birthYear});
   if(!live)continue;
   const c=2+Math.floor(mix(3,5,r())*ss(.15,H*.12,L));
   for(let q=0;q<c;q++){
    const u=.29+q/c*.61+(r()-.5)*.071;
    const bs=trilerp(pnts,u), polarity=q%2===0?-1:1;
    const th=theta+polarity*mix(.39,1.08,r())+(r()-.5)*.25;
    const l=L*(1-u)*mix(.43,.88,r())+H*.009;
    const be=plus(bs,[Math.cos(th)*l,l*mix(.07,.53,r())+.035*L,Math.sin(th)*l]);
    const bsPath=bend(bs,be,-l*.08,.03*l,3);
    const sec=add(b,bsPath,r0*(1-u)*mix(.30,.63,r()),Math.max(.0007,r0*.08));
    const aNum=3+Math.floor(r()*3);
    for(let k=0;k<aNum;k++){
     const st=.46+(k/aNum)*.52;
     const es=trilerp(bsPath,st);
     const ta=th+(k%2?1:-1)*mix(.33,.86,r());
     const tl=Math.max(H*.009,l*mix(.24,.60,r())*(1-st*.46));
     const ee=plus(es,[Math.cos(ta)*tl,tl*mix(.17,.61,r()),Math.sin(ta)*tl]);
     const twig=add(sec,bend(es,ee,-tl*.045,tl*.029,3),Math.max(.001,sec.r0*.42),.00065);
     shoots.push({axis:unit(sub(ee,es)),pos:ee,prev:es,len:cl(tl*.67,.12,H*.055+.2),tier:t,shade:cl(1-(u*.56+ss(.65,.97,t)*.35),0,1),node:twig.id});
    }
    const tt=unit(sub(be,bs));shoots.push({axis:tt,pos:be,prev:trilerp(bsPath,.73),len:cl(l*.50,.10,H*.062+.22),tier:t,shade:.42,node:sec.id});
    for(let n=0;n<2+(m>.54?1:0);n++){
     const fr=.49+.16*n;const c=trilerp(bsPath,fr);
     const turn=th+n*GOLD;
     const a0=unit([Math.cos(turn),mix(.12,.72,r()),Math.sin(turn)]);
     shoots.push({axis:unit(vlerp(tt,a0,.58)),pos:c,prev:trilerp(bsPath,fr-.13),len:cl(l*mix(.28,.65,r()),.10,H*.064+.24),tier:t,shade:.38,node:sec.id});
    }
   }
   const tt=unit(sub(e,pnts[pnts.length-2]));
   shoots.push({axis:tt,pos:e,prev:trilerp(pnts,.85),len:cl(L*.21,.13,H*.049+.18),tier:t,shade:.35,node:b.id});
  }
 }
 if(m>.42){
   // Older side leader replaces part of the apical dominance; never starts at the ground.
   const t=mix(.59,.73,r()), th=az+GOLD*(r()+1), s=trilerp(trunk,t);
   const end=plus(s,[Math.cos(th)*H*.135,H*mix(.13,.22,r()),Math.sin(th)*H*.135]);
   const lead=add(nodes[0],bend(s,end,-H*.018,H*.012,6),trunkR(t)*.49,.004,{birthYear:Math.round(t*a),whorl:-1});
   for(let i=0;i<5;i++){
    const ls=trilerp(lead.points,.45+i*.115);
    const theta=th+GOLD*i+(r()-.5)*.42, LL=H*mix(.023,.061,r())*(1-i*.11);
    const le=plus(ls,[Math.cos(theta)*LL,LL*.39,Math.sin(theta)*LL]);
    const twig=add(lead,bend(ls,le,-LL*.10,.03*LL,3),lead.r0*.24*(1-i*.12),.001);
    for(let j=0;j<4;j++){
     const prev=trilerp(twig.points,.48+j*.17), theta2=theta+(j%2?1:-1)*mix(.32,.68,r());
     const dest=plus(prev,[Math.cos(theta2)*LL*.52,LL*.31,Math.sin(theta2)*LL*.52]); 
     const shootNode=add(twig,[prev,vlerp(prev,dest,.58),dest],.003,.00065);
     shoots.push({axis:unit(sub(dest,prev)),pos:dest,prev,len:cl(LL*.42,.15,H*.055+.22),tier:.8,shade:.4,node:shootNode.id});
    }
   }
 }
 // Foliage on the terminal leader preserves a visible apex on the juvenile.
 for(let i=0;i<7;i++){
  const t=.94+i*.0098,theta=whorlAz+i*GOLD;
  const p0=trilerp(trunk,t),delta=H*.015*(1-(i/10));
  const p1=plus(p0,[Math.cos(theta)*delta,delta*.60,Math.sin(theta)*delta]);
  const twig=add(nodes[0],[p0,vlerp(p0,p1,.67),p1],trunkR(t)*.45,.00065,{whorl:num});
  shoots.push({axis:unit(sub(p1,p0)),pos:p1,prev:p0,len:cl(H*.026,.10,.53),tier:t,shade:.28,node:twig.id});
 }
 return {nodes,shoots,crownStart,baseR,trunkR};
}
class Buffer {
 constructor(){this.positions=[];this.colors=[];this.uv=[];this.index=[];}
 vert(p,c,u,v){const i=this.positions.length/3;this.positions.push(...p);this.colors.push(...c);this.uv.push(u,v);return i;}
 tri(a,b,c){this.index.push(a,b,c);}
 quad(a,b,c,d){this.index.push(a,b,c,a,c,d);}
 geometry(T){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
  g.setIndex(this.index);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
 }
}
function tube(buf,n,parameters,radius,ringSeg){
 const H=parameters.height, a=parameters.age;
 const sleeve=n.points, m=sleeve.length, head=buf.positions.length/3;
 let dist=0;
 for(let j=0;j<m;j++){
  const p=sleeve[j], f=j/(m-1), t=unit(sub(sleeve[Math.min(j+1,m-1)],sleeve[Math.max(j-1,0)]));
  const [u,v]=basis(t), sq=radius(f), yaw=n.id*.42;
  if(j)dist+=len(sub(p,sleeve[j-1]));
  for(let i=0;i<=ringSeg;i++){
   const ii=i%ringSeg,q=ii*TAU/ringSeg;
   const rootWeight=n.order===0?(1-ss(.03,.34,p[1]/H))*(.5+.5*ss(9,74,a)):0;
   const ridge=n.order===0?(.042*Math.sin(4*q+yaw)+.022*Math.sin(9*q-.3+f*10)+rootWeight*(.055*Math.sin(6*q+.91*f)+.018*Math.cos(13*q+f*.42))): .027*Math.sin(3*q+yaw+f*3);
   const rr=sq*(1+ridge*(1-.5*f))*(1+.018*Math.sin(ii*2.7+j*3.1+n.id));
   const pt=plus(p,plus(mul(u,rr*Math.cos(q)),mul(v,rr*Math.sin(q))));
   if(n.order===0 && j===0)pt[1]=0;
   else if(pt[1]<0)pt[1]=0;
   const upper=ss(.36,.86,p[1]/H)*mix(.77,1.04,ss(5,45,a));
   const pigment=n.dead?DEAD:vlerp(BASE_BARK,UPPER_BARK,upper);
   const lift=cl(.94+.115*Math.sin(ii*1.67+j*.63+yaw)+.07*Math.sin(ii*4.3-j*1.6),.61,1.19);
   buf.vert(pt,mul(pigment,lift),i/ringSeg*Math.max(1,Math.round(TAU*n.r0/1.76)),dist/1.76);
  }
  if(j>0)for(let i=0;i<ringSeg;i++){
   const x=head+(j-1)*(ringSeg+1)+i,y=x+ringSeg+1;
   buf.quad(x,x+1,y+1,y);
  }
 }
 const end=sleeve[m-1],s=buf.vert(end,n.dead?DEAD:UPPER_BARK,.5,.5);
 for(let i=0;i<ringSeg;i++)buf.tri(head+(m-1)*(ringSeg+1)+i,head+(m-1)*(ringSeg+1)+i+1,s);
}
function shootShade(s,r){
 const tint=mix(.61,1.18,r());
 return mul(vlerp(vlerp(BASE_LEAF,TIP_LEAF,mix(.16,.48,r())),SHADE_LEAF,s.shade*.58),tint);
}
function needle(buf,start,d,L,width,c,t){
 const [u]=basis(d), tip=plus(start,mul(d,L)), b=plus(vlerp(start,tip,.53),[0,L*.10,0]);
 const p=buf.vert(plus(start,mul(u,-width*.30)),mul(c,.77),0,0);
 const q=buf.vert(plus(start,mul(u,width*.30)),mul(c,.86),1,0);
 const x=buf.vert(plus(b,mul(u,width)),c,1,.48);
 const y=buf.vert(plus(b,mul(u,-width)),mul(c,1.04),0,.48);
 const z=buf.vert(tip,mul(c,1.22+t*.06),.5,1);
 buf.quad(p,q,x,y);buf.tri(y,x,z);
}
function needleGeometry(buf,s,r,H){
 const axis=s.axis, [u,v]=basis(axis), col=shootShade(s,r);
 const L0=cl(H*.0055,.034,.078);
 const pred=plus(s.pos,mul(axis,-s.len*.70)); 
 const end=plus(s.pos,mul(axis,s.len*.44));
 const fascicles=6+Math.floor(4*r());
 for(let j=0;j<fascicles;j++){
  const t=j/Math.max(1,fascicles-1), a=j*GOLD+r()*.45;
  const rad=plus(mul(u,Math.cos(a)),mul(v,Math.sin(a)));
  const root=plus(vlerp(pred,end,t),mul(rad,L0*.017));
  const L=cl(L0*mix(.66,1.38,r()),.032,.094);
  for(const k of [-1,1]){
   const twist=plus(mul(u,-Math.sin(a)*k*.13),mul(v,Math.cos(a)*k*.13));
   const var1=mix(.11,.55,r());
   const d=unit(plus(plus(mul(rad,1-var1),mul(axis,var1+.16*t)),twist));
   needle(buf,root,d,L,cl(.00068+H*.000015,.00070,.00108),mul(col,mix(.80,1.20,r())),t);
  }
 }
}
function card(buf,center,axis,width,length,turn,col){
 const [u,v]=basis(axis);
 const side=plus(mul(u,Math.cos(turn)),mul(v,Math.sin(turn)));
 const x=mul(side,width*.5),y=mul(axis,length*.5);
 const a=buf.vert(sub(sub(center,x),y),mul(col,.72),0,0);
 const b=buf.vert(plus(sub(center,y),x),mul(col,.88),1,0);
 const c=buf.vert(plus(plus(center,x),y),mul(col,1.22),1,1);
 const d=buf.vert(plus(sub(center,x),y),mul(col,1.04),0,1);
 buf.quad(a,b,c,d);
}
const stores=new WeakMap();
function canvasTex(T,fn,w=256,h=256,{srgb=true,repeat=false}={}){
 let c;if(typeof document!=='undefined')c=document.createElement('canvas');
 else if(typeof OffscreenCanvas!=='undefined')c=new OffscreenCanvas(w,h);
 else return null;
 c.width=w;c.height=h;
 const ctx=c.getContext('2d');if(!ctx)return null;
 fn(ctx,w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
 if(repeat){tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;}
 tex.anisotropy=4;return tex;
}
function makeTextures(T){
 if(stores.has(T))return stores.get(T);
 const bark=canvasTex(T,(ctx,w,h)=>{
   const r=rng(408);ctx.fillStyle='#ded9cc';ctx.fillRect(0,0,w,h);
   for(let i=0;i<155;i++){
    const x=r()*w,y=r()*h,k=mix(3,23,r()),l=mix(12,86,r()),p=mix(.11,.38,r());
    for(const dx of [-w,0,w])for(const dy of [-h,0,h]){
     ctx.beginPath();ctx.moveTo(x+dx,y+dy);
     ctx.lineTo(x+dx+k,y+dy+l*.24);ctx.lineTo(x+dx+k*.76,y+dy+l*.73);
     ctx.lineTo(x+dx+k*.17,y+dy+l);ctx.lineTo(x+dx-k*.17,y+dy+l*.73);ctx.closePath();
     ctx.fillStyle=r()<.5?'rgba(75,70,62,'+p+')':'rgba(255,251,240,'+p+')';ctx.fill();
     ctx.strokeStyle='rgba(35,25,24,.21)';ctx.lineWidth=.85;ctx.stroke();
    }
   }
   for(let i=0;i<300;i++){
    ctx.fillStyle=r()<.6?'rgba(12,12,10,.18)':'rgba(255,255,255,.25)';
    ctx.fillRect(r()*w,r()*h,mix(.18,1.3,r()),mix(1.0,12.0,r()));
   }
 },256,256,{repeat:true});
 const foliage=canvasTex(T,(ctx,w,h)=>{
   // Elliptical open twig spray: actual gaps at edge and defined terminal needle silhouettes.
   const r=rng(8404);
   for(let j=0;j<8;j++){
    const xx=w*.5+(j-3.5)*w*.065, y0=h*mix(.7,.92,r()), y1=h*mix(.13,.33,r());
    const ex=w*.5+(j-3.5)*w*.129, bend=w*(r()-.5)*.04;
    ctx.beginPath();ctx.moveTo(xx,y0);ctx.quadraticCurveTo((ex+xx)*.5+bend,(y1+y0)*.5,ex,y1);
    ctx.strokeStyle='rgba(154,141,100,.9)';ctx.lineWidth=mix(.9,2.1,r());ctx.stroke();
    for(let n=0;n<36;n++){
      const t=mix(.04,1,r()), x=mix(xx,ex,t)+Math.sin(PI*t)*bend,y=mix(y0,y1,t);
      for(const sign of [-1,1]){
       const z=mix(5,22,r())*(1-t*.26),up=mix(6,26,r());
       ctx.beginPath();ctx.moveTo(x,y);
       ctx.quadraticCurveTo(x+sign*z*.78,y-up*.34,x+sign*z,y-up);
       const g=Math.floor(mix(163,250,r()));
       ctx.strokeStyle='rgba('+g+','+Math.min(255,g+6)+','+Math.floor(g*.9)+','+mix(.69,.99,r())+')';ctx.lineWidth=mix(.79,1.95,r());ctx.stroke();
      }
    }
   }
 },256,256);
 const out={bark,foliage};stores.set(T,out);return out;
}
function renderMesh(T,group,name,buf,material,shadow=true){
 if(!buf.index.length)return null;
 const mesh=new T.Mesh(buf.geometry(T),material);
 mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=true;group.add(mesh);return mesh;
}
export function createScotsPine(T, options={}){
 if(!T?.BufferGeometry)throw Error('Provide THREE namespace or compatible module for the generator.');
 const p=pineParameters(options), S=buildSkeleton(p), L=p.lod,H=p.height;
 const r=rng(seedNum(p.seed)^0xed07a8d1);const bark=new Buffer(), dead=new Buffer(), needleBuf=new Buffer(),cards=new Buffer();
 const kept=new Set([0]);
 for(const n of S.nodes){
   if(n.order===0){
    const tCount=L===0?47:L===1?23:11; const old=n.points;n.points=Array.from({length:tCount},(_,i)=>trilerp(old,i/(tCount-1)));
    tube(bark,n,p,S.trunkR,[24,13,7][L]);n.points=old;continue;
   }
   if(!kept.has(n.parent))continue;
   if(n.order>=3 && (L===2||L===1&&n.id%3!==0))continue;
   if(n.order===2 && L===2 && n.id%5!==0)continue;
   if(n.dead && L===2 && n.id%2!==0)continue;
   kept.add(n.id);
   tube(n.dead?dead:bark,n,p,(t)=>mix(n.r0,n.r1,t)*Math.pow(1-.27*t,1.2),n.order===1?[8,6,5][L]:[5,4,3][L]);
 }
 // Stable spatial sampling by a separately seeded stream. Amount of foliage is not a change to the skeleton.
 const list=S.shoots.map((s,i)=>({...s,_sort:r(),_i:i})).sort((a,b)=>a._sort-b._sort);
 const cap=[p.age<=11?750:1700,p.age<=11?495:1060,p.age<=11?190:415][L];
 const selected=list.slice(0,cap);
 for(const s of selected){
   const col=shootShade(s,r),turn=TAU*r(), spread=cl(s.len*mix(.87,1.70,r())*mix(1.0,1.23,ss(15,100,p.age)),.16,H*.065+.25);
   const isNear=L===0 && s._i%6!==0;
   if(isNear)needleGeometry(needleBuf,s,r,H);
   const texType=L===0 ? (isNear?1:2) : L===1?3:2;
   const wide=spread*(L===2?1.23:.86), lng=spread*(L===2?1.61:1.16);
   const center=plus(s.pos,mul(s.axis,-s.len*.12));
   // Each spray has a real terminal woody stem, even when its original twig
   // order was culled for this LOD. Tie back to the first retained parent.
   let parent=S.nodes[s.node], child=parent;
   while(parent && !kept.has(parent.id)){child=parent;parent=S.nodes[parent.parent];}
   const root=child!==parent ? child.points[0] : s.prev;
   const tip=plus(s.pos,mul(s.axis,lng*.47)), rad=cl(lng*.023,.0012,.011);
   if(root&&len(sub(tip,root))>.002&&(L<2||s._i%3===0)){
    const stalk={id:s.node,order:4,points:[root,vlerp(root,s.pos,.67),tip],r0:rad,r1:rad*.13};
    tube(bark,stalk,p,(t)=>mix(rad,rad*.17,t),L===2?3:4);
   }
   for(let j=0;j<texType;j++){
    const [u,v]=basis(s.axis), d=.15*spread*(j-.5);
    const anchor=L===0?plus(center,mul(s.axis,.17*lng)):plus(center,plus(mul(s.axis,.27*lng),mul(u,d)));
    const axis=unit(plus(s.axis,plus(mul(u,(j-1)*.12),mul(v,.10*Math.sin(turn+j)))));
    const C=L===0?col:mul(col,1.34); 
    card(cards,anchor,axis,wide*mix(.82,1.16,r()),lng*mix(.91,1.12,r()),turn+j*PI*.54,C);
   }
 }
 const maps=makeTextures(T), M=options.materials||{}, g=new T.Group();
 g.name='FORMA · Scots pine';
 const texBark=M.barkMap??maps.bark, texFoliage=(L===0?(M.foliageHighMap??maps.foliage):M.foliageMap)??maps.foliage;
 const matBark=M.bark??new T.MeshStandardMaterial({name:'Pine · lower bark to copper crown',color:p.barkTint??0xffffff,map:texBark,normalMap:M.barkNormalMap??null,bumpMap:M.barkNormalMap?null:texBark,bumpScale:.017,roughnessMap:M.barkRoughnessMap??null,roughness:.93,vertexColors:true});
 const matDead=M.deadwood??new T.MeshStandardMaterial({name:'Pine · weathered deadwood',color:p.barkTint??0xffffff,map:texBark,normalMap:M.barkNormalMap??null,roughnessMap:M.barkRoughnessMap??null,roughness:.96,vertexColors:true});
 const matNeedle=M.needles??new T.MeshStandardMaterial({name:'Pine · individual needle fascicles',color:p.foliageTint??0xffffff,roughness:.76,side:T.DoubleSide,vertexColors:true});
 const matCard=M.sprays??new T.MeshStandardMaterial({name:'Pine · sparse needle sprays',color:p.foliageTint??0xffffff,roughness:.89,side:T.DoubleSide,map:texFoliage,alphaTest:texFoliage ? (L===0?.37:.25) : 0,vertexColors:true});
 renderMesh(T,g,'Trunk and attached branches',bark,matBark);renderMesh(T,g,'Deadwood stubs',dead,matDead);
 renderMesh(T,g,'Needle fascicles geometry',needleBuf,matNeedle);
 // No opaque paper foliage headless. Supply canvas or custom foliage texture to export cards.
 if(texFoliage||M.sprays)renderMesh(T,g,'Masked needle spray geometry',cards,matCard);
 else if(L!==0){
  for(const s of selected)needleGeometry(needleBuf,s,r,H);
  renderMesh(T,g,'Needle fallback geometry',needleBuf,matNeedle);
 }
 // Limit protruding terminal needle/twig extents consistently across LODs.
 // Deform positions through the same smooth map so branch junctions remain closed.
 const stageY=y=>y<=H*.88?y:H*(.88+.205*(1-Math.exp(-(y/H-.88)/.205)));
 for(const o of g.children){
  const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,stageY(pos.getY(i)));
  pos.needsUpdate=true;o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();o.geometry.computeVertexNormals();
 }
 const seen=new Set(),mpty=p=>{if(!seen.has(p)){seen.add(p);p[1]=stageY(p[1]);}};
 for(const n of S.nodes)for(const p of n.points)mpty(p);
 for(const shoot of S.shoots){mpty(shoot.pos);mpty(shoot.prev);}
 const count=(b)=>b.index.length/3;
 const stats={triangles:g.children.reduce((sum,o)=>sum+o.geometry.index.count/3,0),barkTriangles:count(bark),deadTriangles:count(dead),
              needleTriangles:count(needleBuf),sprayTriangles:(texFoliage||M.sprays)?count(cards):0,drawCalls:g.children.length,
              firstOrderCount:S.nodes.filter(n=>n.order===1).length,shootCandidates:S.shoots.length,retainedShoots:selected.length,
              crownBaseM:S.crownStart*H,heightM:H,hasFoliageAtlas:!!texFoliage};
 g.userData={species:p.species,age:p.age,seed:p.seed,lod:L,unit:'m',stats};
 return {group:g,stats,params:p,skeleton:{nodes:S.nodes,shoots:S.shoots,crownStartM:S.crownStart*H}};
}
