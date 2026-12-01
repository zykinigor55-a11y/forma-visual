'use strict';window.FormaTimberLibrary=(function library(){
 const files={lafet:'FORMA_LAFET_V14_APPROVED_PACK.json',glulam:'FORMA_GLULAM_V4_EDITOR_PACK.json',log:'FORMA_RUBLENOE_V10_V11_EDITOR_PACK_LOD1.json',logLow:'FORMA_RUBLENOE_V10_V11_EDITOR_PACK_LOD2.json'};
 const state={packs:{},textures:{},revision:0,lod:'fast',errors:[]};
 const eps=1e-7, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 function decode(d){
  let templates={};const add=(key,vs,uv,fs,tex)=>{let a=templates[key]??=[];if(vs.length!==uv.length||!vs.length||fs.some(f=>f.length!==3||f.some(i=>!Number.isInteger(i)||i<0||i>=vs.length)))throw Error('Invalid template '+key);if(vs.some(v=>v.length!==3||v.some(x=>!Number.isFinite(x)))||uv.some(v=>v.length!==2||v.some(x=>!Number.isFinite(x))))throw Error('Invalid coordinates');if(fs.length)a.push({vs,uv,fs,tex})};
  if(d.type==='lafet'){for(let k of ['corner','plain','jamb']){let t=d[k];for(let end of [false,true])add(k,t.v,t.uv,t.f.filter((f,i)=>!!t.end[i]===end),end?5:4)}}
  else for(let [k,parts] of Object.entries(d.templates))for(let t of parts){let f=new Float32Array(b64(t.positionUV).buffer),ids=new Uint32Array(b64(t.indices).buffer),vs=[],uv=[],fs=[];if(f.length!==t.vertices*5||ids.length!==t.triangles*3)throw Error('Invalid packed size');for(let i=0;i<f.length;i+=5){vs.push([f[i],f[i+1],f[i+2]]);uv.push([f[i+3],f[i+4]])}for(let i=0;i<ids.length;i+=3)fs.push([ids[i],ids[i+1],ids[i+2]]);add(k,vs,uv,fs,d.type==='log'?6:7)}
  for(let [key,parts] of Object.entries(templates)){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let p of parts)for(let v of p.vs)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i])}parts.lo=lo;parts.hi=hi;if(!parts.length||hi[0]-lo[0]<eps)throw Error('Empty template '+key)}
  if(!Number.isFinite(d.width)||!Number.isFinite(d.pitch)||d.width<=0||d.pitch<=0)throw Error('Invalid dimensions');
  return {type:d.type,width:d.width,pitch:d.pitch,center:d.center,templates,textures:d.type==='lafet'?{4:d.textures.cedar,5:d.textures.endgrain}:d.type==='log'?{6:d.texture}:{7:'assets/timber/materials/cedar.jpg'}};
 }
 function install(d,key=d.type){let p=decode(d);state.packs[key]=p;Object.assign(state.textures,p.textures);state.revision++;return p}
 async function load(lod='fast'){state.lod=lod;if(lod==='fast'){state.errors=[];state.revision++;return state}const key=lod==='LOD2'?'logLow':'log';let keys=['lafet','glulam',key];state.errors=[];await Promise.all(keys.map(async k=>{if(state.packs[k])return;try{let r=await fetch('assets/timber/editor-library/'+files[k]);if(!r.ok)throw Error('HTTP '+r.status);install(await r.json(),k)}catch(e){state.errors.push(k+': '+e.message)}}));state.revision++;return state}
 // Clip textured triangles against planes, interpolating UV rather than moving cut vertices.
 function clip(poly,axis,limit,sign){if(!poly.length)return poly;let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],da=sign*(a[axis]-limit),db=sign*(b[axis]-limit),ia=da>=-eps,ib=db>=-eps;if(ia)out.push(a);if(ia!==ib){let t=da/(da-db);out.push(a.map((x,j)=>x+(b[j]-x)*t))}}return out}
 function wall(params){if(state.lod==='fast')return null;
  let {type,width,pitch,L,extA,extB,openings,w,u,m,n,doc,roofCuts,clipBottom,notches=[],phase=0}=params,p=state.packs[type==='log'&&state.lod==='LOD2'?'logLow':type];if(!p)return null;
  // Only matched right-angle, same-section neighbours can use the sampled corner lock.
  for(let o of (roofCuts?[]:doc.walls)){if(o===w)continue;let touches=[w.a,w.b].some(a=>[o.a,o.b].some(b=>Math.hypot(a[0]-b[0],a[1]-b[1])<.015));if(!touches)continue;let dx=o.b[0]-o.a[0],dz=o.b[1]-o.a[1],len=Math.hypot(dx,dz);if(!len||Math.abs((u[0]*dx+u[1]*dz)/len)>.015||o.type!==type||o.joint==='butt'!== (w.joint==='butt')||Math.abs((o.sectionWidth??p.width)-width)>.001||Math.abs((o.courseHeight??p.pitch)-pitch)>.001||Math.abs(o.base-w.base)>.001)return null}
  let T=p.templates,axis=Math.abs(u[0])>.5?'X':'Z',plain=T['plain'+axis]||T.plainX||T.plain,corner=T['corner'+axis]||T.cornerX||T.corner,end=T['end'+axis]||T.endX||T.plain,jamb=T.jamb||end;
  if(!plain||!corner||!end||!jamb)return null;
  const sx=width/p.width,sy=pitch/p.pitch,lo=-L/2-extA,hi=L/2+extB,base=w.base,top=base+w.height;
  // Preserve the local scale of joint and jamb pieces. Only straight runs are length-fitted.
  const interior=type==='lafet'?.32:type==='glulam'?.13:.65;
  const cornerLen=interior*sx,jambSource=type==='lafet'?-.255:type==='log'?-.36:end.lo[0],jambLen=Math.abs(jambSource)*sx,endLen=type==='lafet'?.18*sx:Math.abs(end.lo[0])*sx;
  const bins=new Map(),faceKeys=new Set();function cutPlane(poly,fn){if(!poly.length)return poly;let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],da=fn(a),db=fn(b),ia=da>=-eps,ib=db>=-eps;if(ia)out.push(a);if(ia!==ib){let t=da/(da-db);out.push(a.map((x,j)=>x+(b[j]-x)*t))}}return out}let faces=0,cutFaces=0,courses=0,activeNotches=[];const limit=320000;
  // Match the actual profile at each visible splice; the original carved opening and cup stay untouched.
  function sectionAt(t,x){let segments=[];for(let part of t)for(let f of part.fs){let q=f.map(i=>part.vs[i]),hits=[];for(let i=0;i<3;i++){let a=q[i],b=q[(i+1)%3];if((a[0]<x)!==(b[0]<x)){let k=(x-a[0])/(b[0]-a[0]);hits.push([a[1]+k*(b[1]-a[1]),a[2]+k*(b[2]-a[2])])}}if(hits.length===2&&Math.hypot(hits[0][0]-hits[1][0],hits[0][1]-hits[1][1])>eps)segments.push(hits)}return segments}
  const joinSections=type==='lafet'?[sectionAt(plain,.41),sectionAt(plain,1.74)]:[];
  function snapSection(v,segments,w){if(w<=0)return v;let best=null,min=Infinity;for(let [a,b] of segments){let dy=b[0]-a[0],dz=b[1]-a[1],t=clamp(((v[1]-a[0])*dy+(v[2]-a[1])*dz)/(dy*dy+dz*dz),0,1),q=[a[0]+t*dy,a[1]+t*dz],d=Math.hypot(v[1]-q[0],v[2]-q[1]);if(d<min){min=d;best=q}}return best&&min<.025?[v[0],v[1]+(best[0]-v[1])*w,v[2]+(best[1]-v[2])*w,v[3],v[4]]:v}
  function emit(t,x0,x1,d0,d1,yc,yl,yh,reverse,role){
   if(x1-x0<eps||Math.abs(d1-d0)<eps)return;
   for(let part of t){
    for(let f of part.fs){let source=f.map(i=>[...part.vs[i],...part.uv[i]]),poly=clip(clip(source,0,x0,1),0,x1,-1);if(poly.length<3)continue;
     let shade=1;if(type==='lafet'&&part.tex===4&&(role==='jamb'||role==='corner')){let [a,b,c]=source,v=b.map((x,i)=>x-a[i]),q=c.map((x,i)=>x-a[i]),no=[v[1]*q[2]-v[2]*q[1],v[2]*q[0]-v[0]*q[2],v[0]*q[1]-v[1]*q[0]],len=Math.hypot(...no)||1,cx=(a[0]+b[0]+c[0])/3,cy=(a[1]+b[1]+c[1])/3,cz=(a[2]+b[2]+c[2])/3,nx=Math.abs(no[0])/len,nz=Math.abs(no[2])/len; if(role==='jamb'&&cx>-.156&&Math.abs(cz)>.094&&Math.abs(cz)<.125&&nz>.6&&nx<.99)shade=.83;}
     if(type==='lafet'&&role==='jamb')poly=poly.map(v=>snapSection(v,joinSections[reverse?0:1],clamp(1-(v[0]-x0)/.085,0,1)));if(type==='lafet'&&role==='corner'&&Math.abs(x1-interior)<eps)poly=poly.map(v=>snapSection(v,joinSections[reverse?1:0],clamp(1-(x1-v[0])/.075,0,1)));if(type==='lafet'&&role==='end')poly=poly.map(v=>snapSection(v,joinSections[reverse?0:1],clamp(1-(v[0]-x0)/.075,0,1)));
     poly=poly.map(v=>[d0+(v[0]-x0)/(x1-x0)*(d1-d0),yc+v[1]*sy+(type==='lafet'&&role==='corner'?0.004*sy*clamp((.17-Math.abs(v[0]))/.045,0,1)*clamp((.13-v[1])/.05,0,1):0),v[2]*sx,v[3],v[4]]);poly=clip(clip(poly,1,yl,1),1,yh,-1);if(poly.length<3)continue;
     let pieces=roofCuts?roofCuts.map(s=>cutPlane(clip(clip(poly,0,s.a,1),0,s.b,-1),v=>s.ha+(s.hb-s.ha)*(v[0]-s.a)/(s.b-s.a)+s.cross*v[2]-s.clearance-v[1])):[poly];
     for(let notch of (role==='corner'&&(type==='lafet'||type==='log')?[]:activeNotches))pieces=pieces.flatMap(q=>[clip(q,0,notch.x-notch.width/2,-1),clip(q,0,notch.x+notch.width/2,1)]).filter(q=>q.length>=3);
     // Mill the horizontal casing seats into the existing approved lafet surface.
     // Split at every transition boundary before moving vertices; keep the original UV and aperture.
     if((type==='lafet'||type==='log')&&!roofCuts&&openings.length){
      const fade=(type==='log'?.065:.035)*sx,cap=type==='log'?width*.145/.626:.40*width;
      for(let o of openings){
       const board=o.casingWidth??.14,extra=type==='log'?.08:.035,l=o.x-o.width/2-board-extra,r=o.x+o.width/2+board+extra;
       const bands=[[o.bottom+o.height,o.bottom+o.height+board+extra,l,r]];
       if(o.kind!=='door')bands.push([o.bottom-board-extra,o.bottom,l,r]);if(type==='log'){bands.push([o.bottom,o.bottom+o.height,l,o.x-o.width/2],[o.bottom,o.bottom+o.height,o.x+o.width/2,r]);}
       for(let [low,high,bl,br] of bands){let l=bl,r=br;
        const limits=[[0,l-fade],[0,l],[0,r],[0,r+fade],[1,low-fade],[1,low],[1,high],[1,high+fade]];
        pieces=pieces.flatMap(poly=>{
         let xx=poly.map(v=>v[0]),yy=poly.map(v=>v[1]);
         if(Math.max(...xx)<l-fade||Math.min(...xx)>r+fade||Math.max(...yy)<low-fade||Math.min(...yy)>high+fade)return [poly];
         let cells=[poly];
         for(let [axis,k] of limits)cells=cells.flatMap(q=>{let values=q.map(v=>v[axis]);if(Math.min(...values)>=k-eps||Math.max(...values)<=k+eps)return [q];return [clip(q,axis,k,1),clip(q,axis,k,-1)].filter(p=>p.length>=3)});
         return cells.map(q=>q.map(v=>{let a=clamp(Math.min((v[0]-l+fade)/fade,(r+fade-v[0])/fade,(v[1]-low+fade)/fade,(high+fade-v[1])/fade),0,1),z=Math.abs(v[2]);return [v[0],v[1],Math.sign(v[2])*(z-a*Math.max(0,z-cap)),v[3],v[4]]}));
        });
       }
      }
      // V10/V11 log corners already contain the carved shoulder and saddle. Never mill a second continuous seat over the approved template.
     }
     // Local corner shoulder V44: mill the exposed shoulders, not the original saddle or end face.
     if(type==='log'&&!roofCuts&&role==='corner'){
      const cap=width*.145/.626,guard=cap+.025*sx,land=.115*sx,fade=.085*sx,endGuard=.045*sx;
      for(let [axis,ext] of [[-L/2,extA],[L/2,extB]]){
       if(ext<=eps)continue;
       for(let sign of [-1,1]){
        // Both sides of each crossing, with a protected untouched saddle at the centre.
        const available=sign<0?axis-lo:hi-axis;
        const a=guard,b=a+Math.min(.045*sx,fade*.5),c=b+land,d=c+fade;
        if(available<d+endGuard)continue;
        const planes=[a,b,c,d].map(q=>axis+sign*q);
        pieces=pieces.flatMap(poly=>{
         const distances=poly.map(v=>sign*(v[0]-axis));
         if(Math.max(...distances)<=a+eps||Math.min(...distances)>=d-eps)return [poly];
         let cells=[poly];
         for(let k of planes)cells=cells.flatMap(q=>{let values=q.map(v=>v[0]);return Math.min(...values)>=k-eps||Math.max(...values)<=k+eps?[q]:[clip(q,0,k,1),clip(q,0,k,-1)].filter(p=>p.length>=3)});
         return cells.map(q=>q.map(v=>{let t=sign*(v[0]-axis),weight=clamp(Math.min((t-a)/(b-a),(d-t)/(d-c)),0,1),z=Math.abs(v[2]);return [v[0],v[1],Math.sign(v[2])*(z-weight*Math.max(0,z-cap)),v[3],v[4]]}));
        });
       }
      }
     }
     const va=source[1].map((v,i)=>v-source[0][i]),vb=source[2].map((v,i)=>v-source[0][i]),normal=[va[1]*vb[2]-va[2]*vb[1],va[2]*vb[0]-va[0]*vb[2],va[0]*vb[1]-va[1]*vb[0]],nx=Math.abs(normal[0])/(Math.hypot(...normal)||1);
     const axial=nx>.985;const realEndPlanes=[lo,hi,...openings.flatMap(o=>[o.x-o.width/2,o.x+o.width/2])];
     // Continuous metric grain on the assembled crown; separate end grain.
     if(role==='plain'&&nx>.985)continue;if(type==='lafet'&&nx>.999&&((['jamb','end'].includes(role)&&source.every(q=>Math.abs(q[0]-x0)<eps))||(role==='corner'&&x1===interior&&source.every(q=>Math.abs(q[0]-x1)<eps))))continue;
     for(let polygon of pieces){if(polygon.length<3)continue;const exposed=realEndPlanes.some(x=>polygon.every(q=>Math.abs(q[0]-x)<.003));const isEnd=type==='lafet'?part.tex===5&&exposed:axial&&exposed;const tex=isEnd?(type==='lafet'?5:2):(type==='lafet'?1:type==='log'?3:7);if(axial&&!exposed&&source.every(q=>Math.abs(q[0]-x0)<eps||Math.abs(q[0]-x1)<eps))continue;let surfaceShade=shade;if(type==='log'&&!isEnd&&!roofCuts){let x=polygon.reduce((s,v)=>s+v[0],0)/polygon.length,y=polygon.reduce((s,v)=>s+v[1],0)/polygon.length,z=Math.abs(polygon.reduce((s,v)=>s+v[2],0)/polygon.length),cap=width*.145/.626;let nearCorner=(extA>eps&&Math.abs(x+L/2)<width*.34)||(extB>eps&&Math.abs(x-L/2)<width*.34),nearOpening=openings.some(o=>{let b=(o.casingWidth??.14)+.08,l=o.x-o.width/2,r=o.x+o.width/2;return x>=l-b&&x<=r+b&&y>=o.bottom-b&&y<=o.bottom+o.height+b&&(x<=l||x>=r||y<=o.bottom||y>=o.bottom+o.height)});if((nearCorner||nearOpening)&&z<=cap+.008&&z>=cap-.025)surfaceShade=Math.min(surfaceShade,.90)}if(type==='lafet'&&!isEnd&&!roofCuts&&openings.length){let x=polygon.reduce((s,v)=>s+v[0],0)/polygon.length,y=polygon.reduce((s,v)=>s+v[1],0)/polygon.length,z=Math.abs(polygon.reduce((s,v)=>s+v[2],0)/polygon.length);for(let o of openings){let B=o.casingWidth??.14,L=o.x-o.width/2,R=o.x+o.width/2,side=(y>=o.bottom-eps&&y<=o.bottom+o.height+eps&&((x>=L-B-.015&&x<=L+eps)||(x>=R-eps&&x<=R+B+.015))),band=(x>=L-B-.015&&x<=R+B+.015&&((y>=o.bottom+o.height&&y<=o.bottom+o.height+B+.015)||(o.kind!=='door'&&y>=o.bottom-B-.015&&y<=o.bottom)));if((side||band)&&z>=width*.30&&z<=width*.49)surfaceShade=Math.min(surfaceShade,.76);}}surfaceShade=1;let key=String(tex),g=bins.get(key);if(!g){g={group:isEnd?'timber_end':type==='glulam'?'wood_oak':type==='log'?'log_cedar':'cedar',id:w.id,vs:[],uv:[],fs:[],textureKind:tex,atlasShade:surfaceShade,detail:'approved-timber-template',templateRoles:{},crownCenters:[]};bins.set(key,g)}
     if(reverse)polygon.reverse();let start=g.vs.length;for(let v of polygon){g.crownCenters.push(yc);g.vs.push([m[0]+u[0]*v[0]+n[0]*v[2],v[1],m[1]+u[1]*v[0]+n[1]*v[2]]);g.uv.push(isEnd?(()=>{let a=Math.sin(yc*17.43)*.12,b=Math.cos(yc*11.37)*.045,xx=v[2]/width*.88,yy=(v[1]-yc)/(maxY-minY||pitch)*.88;return [clamp(.5+xx*Math.cos(a)-yy*Math.sin(a)+b,.005,.995),clamp(.5+xx*Math.sin(a)+yy*Math.cos(a)+a*.25,.005,.995)]})():[(v[0]+L/2)/1.8+(type==='lafet'?Math.round(yc/pitch*2)*.0865:courses*.173),(v[1]-yc)/.42+(type==='lafet'?Math.round(yc/pitch*2)*.0635:courses*.127)])}
     for(let i=1;i<polygon.length-1;i++){let a=polygon[0],b=polygon[i],c=polygon[i+1],d=b.map((x,j)=>x-a[j]),e=c.map((x,j)=>x-a[j]);if(Math.hypot(d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0])<1e-10)continue;let key=[a,b,c].map(v=>v.slice(0,3).map(x=>Math.round(x*1e6)).join(',')).sort().join('|');if(faceKeys.has(key))continue;faceKeys.add(key);g.fs.push([start,start+i,start+i+1]);faces++;if(role==='jamb'||role==='corner')cutFaces++;if(faces>limit)throw Error('template triangle budget')}
     g.templateRoles[role]=(g.templateRoles[role]||0)+1;}
    }
   }
  }
  function segment(l,r,left,right,yc,yl,yh){
   const length=r-l,need=(left==='corner'?extA+cornerLen:left==='jamb'?jambLen:endLen)+(right==='corner'?extB+cornerLen:right==='jamb'?jambLen:endLen);
   if(length<need+.015)return false;
   let a=l,b=r;
   function edge(side,kind){let isLeft=side===0,d=isLeft?a:b,dir=isLeft?1:-1,t,from,to,dist;
    if(kind==='corner'){t=corner;from=t.lo[0];to=interior;dist=(isLeft?extA:extB)+cornerLen;
      // Split at the joint axis to preserve the interior shoulder when extension changes.
      let at=isLeft?-L/2:L/2;if(type==='lafet'&&Math.abs(d-at)>.18*sx+.015&&from<-.18){let shoulder=at-dir*.18*sx;emit(t,from,-.18,d,shoulder,yc,yl,yh,!isLeft,'corner');emit(t,-.18,0,shoulder,at,yc,yl,yh,!isLeft,'corner')}else emit(t,from,0,d,at,yc,yl,yh,!isLeft,'corner');emit(t,0,to,at,d+dir*dist,yc,yl,yh,!isLeft,'corner');
    }else if(kind==='jamb'){t=jamb;from=jambSource;to=0;dist=jambLen;emit(t,from,to,d+dir*dist,d,yc,yl,yh,isLeft,'jamb');
    }else{t=end;dist=endLen;if(type==='lafet'){from=t.hi[0]-dist/sx;to=t.hi[0]}else{from=t.lo[0];to=t.hi[0]}emit(t,from,to,d+dir*dist,d,yc,yl,yh,isLeft,'end')}
    if(isLeft)a+=dist;else b-=dist;
   }
   edge(0,left);edge(1,right);let sourceA=type==='lafet'?.41:plain.lo[0],sourceB=type==='lafet'?1.74:plain.hi[0],nominal=(sourceB-sourceA)*sx;let count=type==='lafet'?1:Math.max(1,Math.ceil((b-a)/nominal));for(let i=0;i<count;i++)emit(plain,sourceA,sourceB,a+(b-a)*i/count,a+(b-a)*(i+1)/count,yc,yl,yh,false,'plain');
   return true
  }
  const minY=Math.min(plain.lo[1],corner.lo[1],jamb.lo[1],end.lo[1])*sy,maxY=Math.max(plain.hi[1],corner.hi[1],jamb.hi[1],end.hi[1])*sy;
  // Every crown is clipped against the exact aperture edges, including partial crowns.
  try{for(let y=base-phase;y<top-eps;y+=pitch){courses++;let yc=y+(-plain.lo[1]*sy),yl=Math.max(base,clipBottom??base,yc+minY),yh=Math.min(top,yc+maxY);if(yh<=yl)continue;let cuts=[yl,yh];for(let o of [...openings,...notches])for(let edge of [o.bottom,o.bottom+o.height])if(edge>yl+eps&&edge<yh-eps)cuts.push(edge);cuts=[...new Set(cuts)].sort((a,b)=>a-b);
    for(let i=0;i<cuts.length-1;i++){let low=cuts[i],high=cuts[i+1],mid=(low+high)/2;activeNotches=notches.filter(o=>mid>o.bottom&&mid<o.bottom+o.height);let holes=openings.filter(o=>mid>o.bottom&&mid<o.bottom+o.height).map(o=>({l:o.x-o.width/2,r:o.x+o.width/2})).sort((a,b)=>a.l-b.l);let at=lo,left=extA>eps?'corner':'end';for(let h of holes){if(h.l-at>eps&&!segment(at,h.l,left,'jamb',yc,low,high))return null;at=Math.max(at,h.r);left='jamb'}if(hi-at>eps&&!segment(at,hi,left,extB>eps?'corner':'end',yc,low,high))return null}
   }
  }catch(e){return null}
  if(!faces)return null;return {parts:[...bins.values()],faces,courses,cutFaces}
 }
 function gable(w,roof,doc){if(state.lod==='fast')return null;const X=window.FormaRoofExtras,C=window.FormaRoofCore,L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);if(L<.25)return null;let u=w.b.map((v,i)=>(v-w.a[i])/L),n=[-u[1],u[0]],m=w.a.map((v,i)=>(v+w.b[i])/2),p=state.packs[w.type==='log'&&state.lod==='LOD2'?'logLow':w.type];if(!p)return null;let width=w.sectionWidth??p.width,pitch=w.courseHeight??p.pitch,base=w.base+w.height,segments=X.segments(roof,w.a,w.b),cuts=segments.map(s=>{let at=q=>(q[0]-m[0])*u[0]+(q[1]-m[1])*u[1],q=s.a.map((v,i)=>(v+s.b[i])/2),f=roof.faces.filter(f=>{let signs=f.poly.map((a,i)=>{let b=f.poly[(i+1)%f.poly.length];return (b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0])});return signs.every(x=>x>=-1e-7)||signs.every(x=>x<=1e-7)}).sort((a,b)=>C.val(b.p,...q)-C.val(a.p,...q))[0],cross=f?(C.val(f.p,q[0]+n[0],q[1]+n[1])-C.val(f.p,...q)):0;return {a:at(s.a),b:at(s.b),ha:s.ha,hb:s.hb,cross,clearance:.035}}).filter(s=>s.b-s.a>eps);let top=Math.max(base,...cuts.flatMap(s=>[s.ha+Math.abs(s.cross)*width/2,s.hb+Math.abs(s.cross)*width/2]))-.035;if(top<=base+.012)return {parts:[]};let ref=doc.walls.find(q=>q.joint!=='butt'),ru=ref?ref.b.map((v,i)=>(v-ref.a[i])/Math.hypot(ref.b[0]-ref.a[0],ref.b[1]-ref.a[1])):u,phase=w.joint!=='butt'&&Math.abs(ru[0]*u[0]+ru[1]*u[1])<.015?pitch/2:0,origin=w.base-phase,start=origin+Math.floor((base-origin+eps)/pitch)*pitch,fw={...w,base:start,height:top-start};let result=wall({type:w.type,width,pitch,L,extA:0,extB:0,openings:[],w:fw,u,m,n,doc,roofCuts:cuts,clipBottom:base});if(!result)return null;for(let part of result.parts){part.id='roof_system';part.detail='approved-gable-template'}return result}
 function consoles(w,roof,doc){if(state.lod==='fast')return [];let X=window.FormaRoofExtras,C=window.FormaRoofCore,p=state.packs[w.type==='log'&&state.lod==='LOD2'?'logLow':w.type],parts=[];if(!p||w.joint==='butt')return parts;let L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);if(L<1)return parts;let width=w.sectionWidth??p.width,pitch=w.courseHeight??p.pitch,top=w.base+w.height,u=w.b.map((v,i)=>(v-w.a[i])/L),n=[-u[1],u[0]],ends=[w.a,w.b];for(let i=0;i<2;i++){let at=ends[i],d=u.map(v=>v*(i===0?-1:1));if(!doc.walls.some(o=>o!==w&&[o.a,o.b].some(q=>Math.hypot(q[0]-at[0],q[1]-at[1])<.02)))continue;let atDist=z=>at.map((v,j)=>v+d[j]*z),clearance=z=>{let q=atDist(z);return Math.min(...[-width/2,0,width/2].map(k=>X.height(roof,q.map((v,j)=>v+n[j]*k))??-Infinity))};let max=0;for(let z=.05;z<=2.25;z+=.05){if(clearance(z)<top-.06)break;max=z}let existing=width/2+(w.extension??.25),reach=Math.min(max-.14,existing+1.15);if(reach-existing<.20)continue;let crown=Math.floor((w.height+eps)/pitch),steps=Math.min(3,crown);for(let j=0;j<steps;j++){let low=w.base+(crown-1-j)*pitch,high=Math.min(top,low+pitch),len=existing+(reach-existing)*(steps-j)/steps,from=existing-.015,to=len;if(to-from<.12)continue;let a=atDist(from),b=atDist(to),m=a.map((v,k)=>(v+b[k])/2),localN=[-d[1],d[0]],fake={...w,a,b,base:low,height:high-low},seg=wall({type:w.type,width,pitch,L:to-from,extA:0,extB:0,openings:[],w:fake,u:d,m,n:localN,doc:{walls:[]}});if(seg){for(let q of seg.parts){q.id='roof_system';q.detail='approved-timber-console';parts.push(q)}continue}
// Narrow extensions still use the original cross section, as a visual profile extrusion.
let profile=window.FormaRoofKit.profiles[w.type],pts=profile?.p;if(!pts)continue;let ymin=Math.min(...pts.map(q=>q[1])),ymax=Math.max(...pts.map(q=>q[1])),zmax=Math.max(...pts.map(q=>Math.abs(q[0]))),vs=[],uv=[];for(let [k,q] of [a,b].entries())for(let [z,y] of pts){let off=z/zmax*width/2;vs.push([q[0]+localN[0]*off,low+(y-ymin)/(ymax-ymin)*(high-low),q[1]+localN[1]*off]);uv.push([k*(to-from)/1.8,(y-ymin)/.42])}let N=pts.length,fs=[];for(let k=0;k<N;k++)fs.push([k,(k+1)%N,(k+1)%N+N,k+N]);parts.push({id:'roof_system',group:w.type==='log'?'log_cedar':w.type==='glulam'?'wood_oak':'cedar',detail:'profile-timber-console',vs,uv,fs});let ends=[];try{ends=window.FormaRoofKit.triangulate(pts).map(tr=>tr.map(q=>pts.indexOf(q)+N))}catch(e){}if(ends.length)parts.push({id:'roof_system',group:'timber_end',detail:'console-endgrain',vs,uv:vs.map(v=>[(v[0]*localN[0]+v[2]*localN[1])/.42,v[1]/.42]),fs:ends})}}return parts}
 return {state,install,load,wall,clip,gable,consoles};
})();