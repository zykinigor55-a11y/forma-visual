(()=>{const K=(function kernel(){
const E=1e-8;
const PROFILES={
glulam:{pitch:.203,levels:[[0,.108],[.012,.12],[.191,.12],[.203,.108]],seat:.12,land:0,transition:.001},
lafet:{pitch:.333,levels:[[0,.077],[.025,.091],[.070,.125],[.263,.125],[.308,.091],[.333,.077]],seat:.100,land:.120,transition:.035},
log:{pitch:.48,levels:[[0,.17],[.045,.22],[.12,.273],[.24,.313],[.36,.273],[.435,.22],[.48,.17]],seat:.145,land:.21,transition:.06},
round:{pitch:.235,levels:[[0,.077],[.025,.10],[.06,.127],[.1175,.14],[.175,.127],[.21,.10],[.235,.077]],seat:.105,land:.10,transition:.035}};
const APPROVED_LAFET=[[0.125,0.121688],[0.040672,0.206017],[0.030813,0.207727],[0.020584,0.208989],[0.010304,0.209747],[0.0,0.21],[-0.010304,0.209747],[-0.020584,0.208989],[-0.030813,0.207727],[-0.041713,0.205798],[-0.125,0.122511],[-0.125,-0.118577],[-0.079414,-0.164163],[-0.041836,-0.126584],[-0.030906,-0.12465],[-0.020645,-0.123384],[-0.010335,-0.122624],[0.0,-0.12237],[0.010335,-0.122624],[0.020645,-0.123384],[0.030906,-0.12465],[0.040814,-0.126369],[0.08016,-0.165716],[0.125,-0.120875]];
if(window.FormaRoofKit?.profiles.lafet){window.FormaRoofKit.profiles.lafet.p=APPROVED_LAFET;window.FormaRoofKit.profiles.lafet.pitch=.333}
function approvedLafet({span,bottom,top,openings=[],sectionWidth=.25,courseHeight=.333,notches=[],cornerSeats=[]}){
 const phase=arguments[0].phase||0;const source=APPROVED_LAFET,sy=courseHeight/.333,sx=sectionWidth/.25,minY=Math.min(...source.map(q=>q[1])),profile=source.map(([z,y])=>[z*sx,(y-minY)*sy]),maxY=Math.max(...profile.map(q=>q[1])),lo=-span/2,hi=span/2;
 const holes=[...openings,...notches].map(o=>({l:Math.max(lo,o.x-o.width/2),r:Math.min(hi,o.x+o.width/2),b:o.bottom,t:o.bottom+o.height,cut:o.cut!==false})).filter(o=>o.r>o.l&&o.t>bottom&&o.b<top),pos=[],uv=[],color=[];let courses=0,cutFaces=0;
 const uniq=a=>[...new Set(a.map(x=>Math.round(x*1e8)/1e8))].sort((a,b)=>a-b),half=sectionWidth/2,land=.120,transition=.035,flat=Math.max(.015,half-.025);
 const horizontalSeats=openings.flatMap(o=>{let b=o.casingWidth??.14,l=o.x-o.width/2-b-.015,r=o.x+o.width/2+b+.015;return [{l,r,b:o.bottom+o.height,t:o.bottom+o.height+b+.015},...(o.kind==='door'?[]:[{l,r,b:o.bottom-b-.015,t:o.bottom}])];});
 const horizontalLimit=(x,y)=>{let w=half;for(let o of horizontalSeats){let a=Math.max(0,Math.min(1,(x-o.l+transition)/transition,(o.r+transition-x)/transition,(y-o.b+transition)/transition,(o.t+transition-y)/transition));w=Math.min(w,half-a*(half-flat));}return w;};
 function limit(x,active){let w=half;for(let o of [...active,...cornerSeats]){if(!o.cut)continue;let d=x<=o.l+E?o.l-x:x>=o.r-E?x-o.r:Infinity;if(d<=land+transition+E)w=Math.min(w,flat+(half-flat)*Math.max(0,Math.min(1,(d-land)/transition)))}return w}
 function tri(a,b,c,shade=1,end=false){let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<1e-10)return;for(let p of [a,b,c]){pos.push(...p);uv.push(end?p[2]/.42:(p[0]+span/2)/1.8,p[1]/.42);color.push(shade,shade*.995,shade*.98)}if(shade<.95)cutFaces++}
 const quad=(a,b,c,d,s=1,end=false)=>{tri(a,b,c,s,end);tri(a,c,d,s,end)};
 for(let base=bottom-phase;base<top-E;base+=courseHeight){courses++;let start=Math.max(bottom,base),end=Math.min(base+maxY,top);if(end<=start+E)continue;let ys=uniq([start,end,...profile.map(q=>base+q[1]).filter(y=>y>start+E&&y<end-E),...holes.flatMap(o=>[o.b,o.t]).filter(y=>y>start+E&&y<end-E),...horizontalSeats.flatMap(o=>[o.b-transition,o.b,o.t,o.t+transition]).filter(y=>y>start+E&&y<end-E)]);
 for(let j=0;j<ys.length-1;j++){let y0=ys[j],y1=ys[j+1],mid=(y0+y1)/2,local=mid-base,active=holes.filter(o=>mid>o.b&&mid<o.t),intervals=[];let at=lo;for(let h of active.slice().sort((a,b)=>a.l-b.l)){if(h.l>at+E)intervals.push([at,h.l]);at=Math.max(at,h.r)}if(at<hi-E)intervals.push([at,hi]);
 let edges=[];for(let i=0;i<profile.length;i++){let a=profile[i],b=profile[(i+1)%profile.length];if((a[1]<=local&&b[1]>local)||(b[1]<=local&&a[1]>local)){let value=y=>a[0]+(b[0]-a[0])*(y-base-a[1])/(b[1]-a[1]);edges.push({z:value(mid),value})}}edges.sort((a,b)=>a.z-b.z);
 for(let [l,r] of intervals){let xs=uniq([l,r,...[...active.filter(o=>o.cut),...cornerSeats].flatMap(o=>[o.l-land-transition,o.l-land,o.r+land,o.r+land+transition]).filter(x=>x>l+E&&x<r-E),...horizontalSeats.filter(o=>mid>=o.b-transition&&mid<=o.t+transition).flatMap(o=>[o.l-transition,o.l,o.r,o.r+transition]).filter(x=>x>l+E&&x<r-E)]);
 for(let k=0;k<edges.length-1;k+=2){let L=edges[k].value,R=edges[k+1].value;
 for(let i=0;i<xs.length-1;i++){let a=xs[i],b=xs[i+1],limA=limit(a,active),limB=limit(b,active),bound=(x,y,edge,lim)=>{lim=Math.min(lim,horizontalLimit(x,y));return [x,y,Math.max(-lim,Math.min(lim,edge(y)))]},A=bound(a,y0,R,limA),B=bound(b,y0,R,limB),C=bound(b,y1,R,limB),D=bound(a,y1,R,limA),F=bound(a,y0,L,limA),G=bound(b,y0,L,limB),H=bound(b,y1,L,limB),I=bound(a,y1,L,limA),shade=Math.min(limit((a+b)/2,active),horizontalLimit((a+b)/2,mid))<half-.0001?.78:1;
 quad(A,B,C,D,shade);quad(G,F,I,H,shade);quad(F,G,B,A);quad(D,C,H,I);if(i===0)quad(F,A,D,I,.92,true);if(i===xs.length-2)quad(B,G,H,C,.92,true);
 }
 }
 }
 }
 }
 return {position:pos,uv,color,courses,cutFaces};
}
function build(params){const {span,bottom,top,openings=[],type='lafet',sectionWidth,courseHeight,notches=[],cornerSeats=[]}=params;if(type==='lafet')return approvedLafet(params);
 const original=PROFILES[type]||PROFILES.lafet;
 const sx=(sectionWidth??Math.max(...original.levels.map(q=>q[1]))*2)/(Math.max(...original.levels.map(q=>q[1]))*2),sy=(courseHeight??original.pitch)/original.pitch;
 const p={...original,pitch:original.pitch*sy,levels:original.levels.map(([y,w])=>[y*sy,w*sx]),seat:original.seat*sx,land:original.land*sx,transition:original.transition*sx},lo=-span/2,hi=span/2;
 if(![span,bottom,top].every(Number.isFinite)||span<=0||top<=bottom)return {position:[],uv:[],color:[],courses:0,cutFaces:0};
 const holes=[...openings,...notches].filter(o=>[o.x,o.width,o.bottom,o.height].every(Number.isFinite)&&o.width>0&&o.height>0).map(o=>({l:Math.max(lo,o.x-o.width/2),r:Math.min(hi,o.x+o.width/2),b:o.bottom,t:o.bottom+o.height,cut:o.cut!==false})).filter(o=>o.r>o.l+E&&o.t>bottom&&o.b<top);
 const pos=[],uv=[],color=[];let courses=0,cutFaces=0;
 const uniq=a=>[...new Set(a.map(x=>Math.round(x*1e8)/1e8))].sort((a,b)=>a-b);
 function width(y){let k=Math.max(0,Math.min(p.pitch,y));for(let i=1;i<p.levels.length;i++){let [a,u]=p.levels[i-1],[b,v]=p.levels[i];if(k<=b+E)return u+(v-u)*(k-a)/(b-a)}return p.levels.at(-1)[1]}
 function seat(x,w,near){let z=w;for(let h of [...near,...cornerSeats]){if(!h.cut)continue;let d=x<=h.l+E?h.l-x:x>=h.r-E?x-h.r:Infinity;if(d<=p.land+p.transition+E){let a=Math.max(0,Math.min(1,(d-p.land)/p.transition));z=Math.min(z,p.seat+(w-p.seat)*a)}}return Math.min(w,z)}
 function tri(a,b,c,shade=1,end=false){let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(Math.hypot(...n)<E)return;for(let q of [a,b,c]){pos.push(...q);uv.push(end?q[2]/.42:(q[0]+span/2)/1.8,q[1]/.42);color.push(shade,shade*.995,shade*.98)}if(shade<.95)cutFaces++}
 function quad(a,b,c,d,shade=1,end=false){tri(a,b,c,shade,end);tri(a,c,d,shade,end)}
 for(let base=bottom-(params.phase||0);base<top-E;base+=p.pitch){courses++;let start=Math.max(bottom,base),end=Math.min(base+p.pitch,top);if(end<=start+E)continue;let ys=uniq([start,end,...p.levels.map(q=>base+q[0]).filter(y=>y>start+E&&y<end-E),...holes.flatMap(o=>[o.b,o.t]).filter(y=>y>start+E&&y<end-E)]);
 // Each y band has exact aperture boundaries. Faces on the opening edge are
 // actual closed end faces, not dark decals or a solid wall behind the glass.
 for(let j=0;j<ys.length-1;j++){let y0=ys[j],y1=ys[j+1],mid=(y0+y1)/2,active=holes.filter(o=>mid>o.b&&mid<o.t),intervals=[],at=lo;
 for(let h of active.slice().sort((a,b)=>a.l-b.l)){if(h.l>at+E)intervals.push([at,h.l]);at=Math.max(at,h.r)}if(at<hi-E)intervals.push([at,hi]);
 for(let [l,r] of intervals){let xs=uniq([l,r,...[...active.filter(o=>o.cut),...cornerSeats].flatMap(o=>[o.l-p.land-p.transition,o.l-p.land,o.r+p.land,o.r+p.land+p.transition]).filter(x=>x>l+E&&x<r-E)]);
 const point=(x,y,side)=>[x,y,side*seat(x,width(y-base),active)];
 for(let i=0;i<xs.length-1;i++){let a=xs[i],b=xs[i+1],x=(a+b)/2,w=width(mid-base),shade=seat(x,w,active)<w-.0001?.78:1;
 let A=point(a,y0,1),B=point(b,y0,1),C=point(b,y1,1),D=point(a,y1,1),F=point(a,y0,-1),G=point(b,y0,-1),H=point(b,y1,-1),I=point(a,y1,-1);
 quad(A,B,C,D,shade);quad(G,F,I,H,shade);quad(F,G,B,A);quad(D,C,H,I);
 if(i===0)quad(F,A,D,I,.92,true);if(i===xs.length-2)quad(B,G,H,C,.92,true);
 }
 }
 }
 }
 return {position:pos,uv,color,courses,cutFaces};
}
return {build,PROFILES}
})();
const buildTimberWallData=K.build;
const timberOpeningProfiles=K.PROFILES;
function addTimberOpeningWall(T,facade,params,material){const d=K.build(params);if(!d.position.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.position,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(d.color,3));g.computeVertexNormals();const m=material.clone();m.vertexColors=true;m.userData={...material.userData,ownedTimberMaterial:true};const mesh=new T.Mesh(g,m);mesh.name='timber-courses-with-jamb-seats';mesh.castShadow=mesh.receiveShadow=true;mesh.userData={architecturePart:'solid-wall',facade:params.facade,timberOpeningSeats:true,courses:d.courses,cutFaces:d.cutFaces};facade.add(mesh);return mesh;}

window.FormaTimberStudio=(function timberStudio(C,K,X,wallBuild){
const dot2=(a,b)=>a[0]*b[0]+a[1]*b[1];const E=1e-6,add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(p,s)=>p.map(v=>v*s),sub=(a,b)=>a.map((v,i)=>v-b[i]),dist=(a,b)=>Math.hypot(...sub(a,b)),mid=(a,b)=>mul(add(a,b),.5);
function wallsToContour(walls){if(walls.length<3)throw Error("Нарисуйте замкнутый наружный контур.");let left=walls.slice(),w=left.shift(),p=[w.a.slice(),w.b.slice()];while(left.length){let end=p.at(-1),i=left.findIndex(w=>dist(w.a,end)<.015||dist(w.b,end)<.015);if(i<0)throw Error("Контур стен не замкнут или имеет ответвления.");let w=left.splice(i,1)[0];p.push((dist(w.a,end)<.015?w.b:w.a).slice())}if(dist(p[0],p.at(-1))>.015)throw Error("Соедините концы стен.");p.pop();if(!X.simple(p))throw Error("Контур стен пересекается.");let a=p.reduce((s,v,i)=>{let q=p[(i+1)%p.length];return s+v[0]*q[1]-q[0]*v[1]},0);if(a<0)p.reverse();return p}
function autoRoof(walls,params={}){let p=wallsToContour(walls),eave=Math.max(...walls.map(w=>w.base+w.height)),pitch=params.pitch??32,over=params.over??.5,kind=params.kind??"hip",r;let xs=p.map(v=>v[0]),zs=p.map(v=>v[1]),x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,h=Math.max(...zs)-z;
if(p.length===4&&p.every(q=>(Math.abs(q[0]-x)<E||Math.abs(q[0]-x-w)<E)&&(Math.abs(q[1]-z)<E||Math.abs(q[1]-z-h)<E)))r=[{x,y:z,w,h,kind,dir:w>=h?"x":"y"}];
else if(window.FormaRoofCore.convex(p))r=[{poly:p,kind:"hip"}];else{try{r=window.FormaRoofCore.outline(p).map(r=>({...r,kind}))}catch(e){r=[{poly:p,kind:"hip",approx:true}]}}
return r.map((r,i)=>({...r,id:"roof_auto_"+i,pitch,eave,over:r.approx?0:over,linked:true}))}
function normalize(input){let d=JSON.parse(JSON.stringify(input));for(let k of ['walls','openings','roofs','beams','columns','decks','stairs','rails']){if(!Array.isArray(d[k])||d[k].length>100)throw Error('Неверный список объектов: '+k)}return d}
function validate(doc){normalize(doc);if(doc.foundation&&(!['strip','slab'].includes(doc.foundation.type)||![doc.foundation.width,doc.foundation.embed,doc.foundation.projection].every(Number.isFinite)||doc.foundation.width<.25||doc.foundation.width>1.5||doc.foundation.embed<.2||doc.foundation.embed>2||doc.foundation.projection<.02||doc.foundation.projection>.12))throw Error('Проверьте размеры фундамента');for(let d of doc.decks){if(d.roofKind&&!['gable','shed'].includes(d.roofKind))throw Error('Некорректный навес');if(d.roofPitch!==undefined&&(!Number.isFinite(d.roofPitch)||d.roofPitch<5||d.roofPitch>45))throw Error('Уклон навеса от 5 до 45°');if(d.roofOver!==undefined&&(!Number.isFinite(d.roofOver)||d.roofOver<.1||d.roofOver>1))throw Error('Свес навеса от 0,1 до 1 м')}for(let o of doc.openings)if(o.casingWidth!==undefined&&(!Number.isFinite(o.casingWidth)||o.casingWidth<.12||o.casingWidth>.25))throw Error('Ширина наличника от 120 до 250 мм');let ids=new Set();for(let k of ['walls','openings','roofs','beams','columns','decks','stairs','rails'])for(let o of doc[k]){if(!o||typeof o.id!=='string'||ids.has(o.id))throw Error('Повторный или отсутствующий идентификатор');ids.add(o.id)}for(let o of doc.openings)if(!doc.walls.some(w=>w.id===o.wallId))throw Error('У проёма отсутствует стена');for(let r of doc.roofs){if(!['gable','hip','shed'].includes(r.kind)||![r.pitch,r.eave,r.over].every(Number.isFinite)||r.pitch<5||r.pitch>65||r.eave<.1||r.eave>15||r.over<0||r.over>2)throw Error('Некорректные параметры кровли');if(r.poly){if(!X.simple(r.poly)||r.poly.length>24||r.poly.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||Math.abs(v)>100)))throw Error('Некорректный контур крыши')}else if(![r.x,r.y,r.w,r.h].every(Number.isFinite)||r.w<.25||r.h<.25||r.w>40||r.h>40)throw Error('Некорректные размеры крыши')}return true}
// A visual joinery seat is derived from the actual timber mesh, not its bounding box.
// Partition each rafter at the bearing edges; interpolate the upper timber surface inside.
function fitRafterSeats(parts,doc,roof,bearingDepth){
 if(!roof||doc.showFrame===false)return {seats:0,maxCut:0};
 const plan=v=>[v[0],v[2]],timber=p=>['cedar','log_cedar','wood_oak','timber_cut','timber_end'].includes(p.group),key=p=>p.map(v=>Math.round(v*1e7)).join(',');
 let supports=doc.walls.map(w=>({a:w.a,b:w.b,width:w.sectionWidth??.25,parts:parts.filter(p=>p.id===w.id&&timber(p)),wall:true,top:w.base+w.height}));
 let members=new Map();for(let p of parts){if(!p.memberAxis||!timber(p))continue;let k=p.memberAxis.map(key).sort().join('|');if(!members.has(k))members.set(k,{a:p.memberAxis[0],b:p.memberAxis[1],width:p.memberWidth??doc.walls.find(w=>w.id===p.hostWall)?.sectionWidth??.25,parts:[],wall:false});members.get(k).parts.push(p);}
 supports.push(...members.values());for(let s of supports){let L=dist(s.a,s.b);s.u=mul(sub(s.b,s.a),1/Math.max(L,E));s.n=[-s.u[1],s.u[0]];s.L=L;s.bins=new Map();for(let p of s.parts)for(let f of p.fs)for(let j=1;j<f.length-1;j++){let v=[p.vs[f[0]],p.vs[f[j]],p.vs[f[j+1]]],q=v.map(plan),D=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]);if(Math.abs(D)<1e-10||s.wall&&Math.max(...v.map(a=>a[1]))<s.top-.18)continue;let along=q.map(p=>dot2(sub(p,s.a),s.u));let lo=Math.floor(Math.min(...along)/.5),hi=Math.floor(Math.max(...along)/.5);for(let b=lo;b<=hi;b++){if(!s.bins.has(b))s.bins.set(b,[]);s.bins.get(b).push({v,q,D})}}}
 function surface(s,p){let at=dot2(sub(p,s.a),s.u),z=-Infinity;for(let b of [Math.floor(at/.5)-1,Math.floor(at/.5),Math.floor(at/.5)+1])for(let t of s.bins.get(b)||[]){let [a,c,d]=t.q,x=p[0]-a[0],y=p[1]-a[1],u=(x*(d[1]-a[1])-y*(d[0]-a[0]))/t.D,v=((c[0]-a[0])*y-(c[1]-a[1])*x)/t.D;if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)z=Math.max(z,t.v[0][1]+u*(t.v[1][1]-t.v[0][1])+v*(t.v[2][1]-t.v[0][1]));}return z}
 function clip(poly,fn){let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],x=fn(a),y=fn(b);if(x>=-1e-8)out.push(a);if((x>1e-8&&y< -1e-8)||(x< -1e-8&&y>1e-8))out.push(add(a,mul(sub(b,a),x/(x-y))))}return out.filter((p,i)=>!i||dist(p,out[i-1])>1e-8)}
 const area=p=>Math.abs(p.reduce((a,v,i)=>{let w=p[(i+1)%p.length];return a+v[0]*w[1]-v[1]*w[0]},0))*.5;
 let seats=0,maxCut=0,misses=0;
 for(let p of parts.filter(p=>p.group==='rafter')){let N=p.vs.length/2,poly=p.vs.slice(0,N).map(plan);if(poly.length<3)continue;let center=mul(poly.reduce((s,v)=>add(s,v),[0,0]),1/poly.length),face=roof.faces.filter(f=>f.poly.every((a,i)=>{let b=f.poly[(i+1)%f.poly.length];return (b[0]-a[0])*(center[1]-a[1])-(b[1]-a[1])*(center[0]-a[0])>=-1e-6})||f.poly.every((a,i)=>{let b=f.poly[(i+1)%f.poly.length];return (b[0]-a[0])*(center[1]-a[1])-(b[1]-a[1])*(center[0]-a[0])<=1e-6})).sort((a,b)=>window.FormaRoofCore.val(b.p,...center)-window.FormaRoofCore.val(a.p,...center))[0];if(!face)continue;
 let h=q=>window.FormaRoofCore.val(face.p,...q),slope=Math.hypot(face.p[0],face.p[1]);if(slope<1e-6)continue;let d=[face.p[0]/slope,face.p[1]/slope],u=[-d[1],d[0]],cuts=[],active=[];
 for(let s of supports){if(!s.bins.size||Math.abs(dot2(s.u,u))<.995)continue;let along=poly.map(q=>dot2(sub(q,s.a),s.u)),cross=poly.map(q=>dot2(sub(q,s.a),s.n));if(Math.max(...along)<-.001||Math.min(...along)>s.L+.001||Math.max(...cross)<-s.width/2||Math.min(...cross)>s.width/2)continue;active.push(s);let offsets=Array.from({length:13},(_,i)=>(i/12-.5)*s.width);for(let x of offsets)cuts.push(q=>dot2(sub(q,s.a),s.n)-x);for(let x of [0,s.L])cuts.push(q=>dot2(sub(q,s.a),s.u)-x)}
 if(!active.length)continue;let cells=[poly];for(let fn of cuts){cells=cells.flatMap(poly=>{let v=poly.map(fn);return Math.min(...v)<-1e-7&&Math.max(...v)>1e-7?[clip(poly,fn),clip(poly,q=>-fn(q))].filter(p=>p.length>=3&&area(p)>1e-9):[poly]});if(cells.length>400)break}
 if(cells.length>400)continue;let vs=[],fs=[],contacts=0,cutDepth=0;for(let q of cells){let mid=mul(q.reduce((s,v)=>add(s,v),[0,0]),1/q.length),ss=active.filter(s=>Math.abs(dot2(sub(mid,s.a),s.n))<s.width/2+1e-6&&dot2(sub(mid,s.a),s.u)>-1e-6&&dot2(sub(mid,s.a),s.u)<s.L+1e-6),bottom=v=>{let base=h(v)-bearingDepth,top=Math.max(-Infinity,...ss.map(s=>surface(s,v)));if(!Number.isFinite(top))return base;// A rounded lower shoulder is clearance, not a bearing surface. Never grow a rafter down into it.
if(top<base-.002)return base;if(top>h(v)-.10||top-base>.12){misses++;return base}let z=Math.max(base,top-.001);if(Math.abs(z-base)>.002){contacts++;cutDepth=Math.max(cutDepth,Math.abs(z-base))}return z},n=q.length,at=vs.length;vs.push(...q.map(v=>[v[0],h(v)-.028,v[1]]),...q.map(v=>[v[0],bottom(v),v[1]]));for(let j=1;j<n-1;j++)fs.push([at,at+j+1,at+j],[at+n,at+n+j,at+n+j+1]);for(let j=0;j<n;j++)fs.push([at+j,at+(j+1)%n,at+(j+1)%n+n,at+j+n]);}
 if(contacts){let unique=[],lookup=new Map(),remap=vs.map(v=>{let k=key(v);if(!lookup.has(k)){lookup.set(k,unique.length);unique.push(v)}return lookup.get(k)}),faces=new Map();for(let raw of fs){let f=raw.map(i=>remap[i]);if(new Set(f).size!==f.length)continue;let k=f.slice().sort((a,b)=>a-b).join(',');if(faces.has(k))faces.delete(k);else faces.set(k,f)}p.vs=unique;p.fs=[...faces.values()];p.detail='rafter-timber-bearing-seat';p.bearingSamples=contacts;p.bearingMaxAdjustment=cutDepth;seats++;maxCut=Math.max(maxCut,cutDepth)}
 }
 return {seats,maxCut,misses};
}
function gableDecorBeams(doc,details,warnings){
 const unit=v=>mul(v,1/(Math.hypot(...v)||1));
 const cfg=doc.gableDecor;if(!cfg||cfg.style==='off')return [];
 if(!['king','brace','fan','truss'].includes(cfg.style)||!['near','far','both'].includes(cfg.side)||!Number.isFinite(cfg.section)||cfg.section<.12||cfg.section>.40)throw Error('Проверьте параметры декоративного фронтона');
 const candidates=(details.parts||[]).filter(p=>p.memberAxis&&p.vs?.length&&/timber-(ridge|intermediate|wall)/.test(p.detail||''));
 const ridge=candidates.filter(p=>p.detail==='timber-ridge-member').sort((a,b)=>dist(b.memberAxis[0],b.memberAxis[1])-dist(a.memberAxis[0],a.memberAxis[1]))[0];if(!ridge){warnings.push('Декоративная ферма: не найдена коньковая балка');return []}
 let u=unit(sub(ridge.memberAxis[1],ridge.memberAxis[0])),n=[-u[1],u[0]],W=cfg.section,result=[];
 for(let side of cfg.side==='both'?[-1,1]:[cfg.side==='near'?-1:1]){
  let anchors=[];for(let part of candidates){let axis=part.memberAxis,dir=unit(sub(axis[1],axis[0]));if(Math.abs(dot2(dir,u))<.98)continue;
   let p=axis.slice().sort((a,b)=>side*(dot2(b,u)-dot2(a,u)))[0],t=dot2(p,u),x=dot2(p,n),near=part.vs.filter(v=>Math.abs(dot2([v[0],v[2]],u)-t)<.14);if(!near.length)continue;let y=Math.min(...near.map(v=>v[1]));
   let same=anchors.find(a=>Math.abs(a.x-x)<.12);if(same){if(side*(t-same.t)>.03)Object.assign(same,{x,t,y});else if(Math.abs(t-same.t)<.03)same.y=Math.min(same.y,y)}else anchors.push({x,t,y});
  }
  anchors.sort((a,b)=>a.x-b.x);if(anchors.length<3){warnings.push('Декоративная ферма: недостаточно выступающих балок');continue}
  let peak=anchors.reduce((a,b)=>a.y>b.y?a:b),left=anchors[0],right=anchors.at(-1);if(peak.x-left.x<.3||right.x-peak.x<.3||peak.y-Math.max(left.y,right.y)<.35){warnings.push('Декоративная ферма: требуется двускатный фронтон');continue}
  let base=Math.min(left.y,right.y)-W*.5,plane=peak.t-side*W*.5,pt=(x,y,t=plane)=>[n[0]*x+u[0]*t,y,n[1]*x+u[1]*t],end=a=>pt(a.x,a.y-W*.04,a.t-side*W*.5),lo=pt(left.x,base),hi=pt(right.x,base),mid=pt(peak.x,base);
  function beam(a,b){if(Math.hypot(...a.map((v,i)=>v-b[i]))<.12)return;result.push({id:'roof_system',type:'solid',a,b,width:W,height:W,roll:0,decorative:true})}
  beam(lo,hi);beam(mid,end(peak));let others=anchors.filter(a=>a!==peak&&a!==left&&a!==right);
  if(cfg.style==='brace'||cfg.style==='fan'||cfg.style==='truss'){let L=others.filter(a=>a.x<peak.x).at(-1),R=others.find(a=>a.x>peak.x);if(L)beam(mid,end(L));if(R)beam(mid,end(R));if(cfg.style==='fan'){for(let a of [left,right])beam(pt(peak.x,base+W*.6),end(a))}if(cfg.style==='truss'){if(L)beam(pt(L.x,base),end(L));if(R)beam(pt(R.x,base),end(R));beam(lo,pt(peak.x,base+(peak.y-base)*.45));beam(hi,pt(peak.x,base+(peak.y-base)*.45));}}
 }return result;
}
function build(doc){validate(doc);
let parts=[],warnings=[],cutFaces=0;const push=(group,vs,fs,id,uv)=>parts.push({group,vs,fs,id,uv});
function box(w,group,x,y,z,width,height,depth,id){if(width<=E||height<=E||depth<=E)return;let a=w.a,b=w.b,L=dist(a,b),u=mul(sub(b,a),1/L),n=[-u[1],u[0]],m=mid(a,b),vs=[];for(let yy of [y-height/2,y+height/2])for(let [xx,zz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let q=add(m,add(mul(u,x+xx*width/2),mul(n,z+zz*depth/2)));vs.push([q[0],yy,q[1]])}push(group,vs,[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],id)}
for(let w of doc.walls||[]){if(![w.a,w.b].every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=100))||!timberOpeningProfiles[w.type])throw Error('Некорректная стена');let L=dist(w.a,w.b);if(!Number.isFinite(L)||L<.25||L>40||!Number.isFinite(w.height)||w.height<.5||w.height>8||!Number.isFinite(w.base)||w.base<0||w.base>5)throw Error("Некорректные размеры стены.");let u=mul(sub(w.b,w.a),1/L),n=[-u[1],u[0]],m=mid(w.a,w.b);let openings=(doc.openings||[]).filter(o=>o.wallId===w.id).map(o=>({...o,x:o.offset-L/2,bottom:w.base+o.bottom}));for(let o of openings){if(![o.x,o.width,o.bottom,o.height].every(Number.isFinite)||o.width<.25||o.height<.3||o.x-o.width/2< -L/2+.04||o.x+o.width/2>L/2-.04||o.bottom<w.base-E||o.bottom+o.height>w.base+w.height+E)throw Error("Проём выходит за границу стены.");}
for(let i=0;i<openings.length;i++)for(let j=i+1;j<openings.length;j++){let a=openings[i],b=openings[j];if(Math.abs(a.x-b.x)<(a.width+b.width)/2&&a.bottom<b.bottom+b.height&&b.bottom<a.bottom+a.height)throw Error("Проёмы пересекаются.")}
const profile=timberOpeningProfiles[w.type],width=w.sectionWidth??Math.max(...profile.levels.map(q=>q[1]))*2,pitch=w.courseHeight??profile.pitch,extension=w.extension??.25;
if(!Number.isFinite(width)||width<.1||width>.8||!Number.isFinite(pitch)||pitch<.1||pitch>.8||!Number.isFinite(extension)||extension<0||extension>1)throw Error('Недопустимое сечение древесины');
let extA=0,extB=0,notches=[],cornerSeats=[];const refWall=doc.walls.find(q=>q.joint!=='butt'),refU=refWall?mul(sub(refWall.b,refWall.a),1/dist(refWall.a,refWall.b)):u;const phase=w.joint!=='butt'&&Math.abs(dot2(u,refU))<.015?pitch/2:0;
if(w.joint!=='butt')for(let other of doc.walls){if(other===w||other.joint==='butt')continue;let ov=sub(other.b,other.a),ol=dist(other.a,other.b);if(ol<E)continue;let ou=mul(ov,1/ol);if(Math.abs(u[0]*ou[0]+u[1]*ou[1])>.015)continue;
for(let [end,index] of [[w.a,0],[w.b,1]])if(dist(end,other.a)<.015||dist(end,other.b)<.015){let ow=other.sectionWidth??Math.max(...timberOpeningProfiles[other.type].levels.map(q=>q[1]))*2,ext=ow/2+extension;if(index===0)extA=Math.max(extA,ext);else extB=Math.max(extB,ext);
if(Math.abs((other.courseHeight??timberOpeningProfiles[other.type].pitch)-pitch)>.001)warnings.push('У соединённых стен разный шаг венца: проверьте сопряжение или примените параметры ко всем стенам.');let upper=window.FormaTimberEdit?window.FormaTimberEdit.upperNotch(u,ou):Math.abs(u[0])>.5;if(w.type==='lafet'||w.type==='log')cornerSeats.push({l:index===0?-L/2:L/2,r:index===0?-L/2:L/2,cut:true});
for(let y=w.base;y<w.base+w.height-E;y+=pitch){let bottom=y+(upper?pitch/2:0),height=pitch/2;notches.push({x:(index===0?-L/2:L/2),width:ow+.002,bottom,height,cut:false})}
}}
let approved=window.FormaTimberLibrary?.wall({type:w.type,width,pitch,L,extA,extB,openings,w,u,m,n,doc,notches,phase});if(approved){parts.push(...approved.parts);cutFaces+=approved.cutFaces;}else{if(window.FormaTimberLibrary?.state.packs[w.type]&&w.type!=='round')warnings.push('Сложный или короткий участок: параметрический резерв вместо шаблона');let shift=(extB-extA)/2;let raw=wallBuild({span:L+extA+extB,bottom:w.base,top:w.base+w.height,openings:openings.map(o=>({...o,x:o.x-shift})),notches:notches.map(o=>({...o,x:o.x-shift})),cornerSeats:cornerSeats.map(o=>({...o,l:o.l-shift,r:o.r-shift})),type:w.type,sectionWidth:width,courseHeight:pitch,phase});cutFaces+=raw.cutFaces;let vs=[],fs=[],darkV=[],darkF=[],endV=[],endF=[],uv=[],darkUV=[],endUV=[];for(let i=0;i<raw.position.length;i+=9){let dark=raw.color[i]<.95,end=raw.color[i]>.9&&dark,arr=end?endV:dark?darkV:vs,faces=end?endF:dark?darkF:fs,j=arr.length;for(let k=0;k<9;k+=3){let q=add(m,add(mul(u,raw.position[i+k]+shift),mul(n,raw.position[i+k+2])));arr.push([q[0],raw.position[i+k+1],q[1]]);(end?endUV:dark?darkUV:uv).push([raw.uv[(i+k)/3*2],raw.uv[(i+k)/3*2+1]])}faces.push([j,j+1,j+2])}if(vs.length)push(w.type==="glulam"?"wood_oak":w.type==="log"?"log_cedar":"cedar",vs,fs,w.id,uv);if(darkV.length)push("timber_cut",darkV,darkF,w.id,darkUV);if(endV.length)push("timber_end",endV,endF,w.id,endUV);}
for(let o of openings){
 let x=o.x,y=o.bottom+o.height/2,b=o.width,h=o.height,buck=Math.min(.08,b*.12),fw=b-2*buck,fh=h-.12,frameSize=Math.min(.056,fw*.18),seat=w.type==='lafet'?width/2-.025:w.type==='log'?width*.145/.626:width/2-.015,casingWidth=o.casingWidth??(w.type==='lafet'||w.type==='log'?.14:.18),casingThick=.035,casingGroup=o.casingFinish==='cedar'?'wood_casing_cedar':'wood_casing_graphite';
 function part(group,xx,yy,zz,ww,hh,dd,role,vertical=false){if(ww<=E||hh<=E||dd<=E)return;box(w,group,xx,yy,zz,ww,hh,dd,o.id);let p=parts.at(-1);p.detail=role;if(group.startsWith('wood_'))p.uv=p.vs.map(v=>{let axis=(v[0]-m[0])*u[0]+(v[2]-m[1])*u[1];return vertical?[v[1]/1.8,axis/.42]:[axis/1.8,v[1]/.42]})}
 let libraryWindow=null;if(o.kind==='window'&&window.FormaTimberWindowBridge){try{libraryWindow=window.FormaTimberWindowBridge.build({width:fw,height:fh,columns:fw>1.1?2:1,profile:o.profile||'pvc',color:o.frameColor||'#34383b'});if(!libraryWindow.length)libraryWindow=null;}catch(e){warnings.push('Окно: '+e.message)}}
 // Buck and recessed frame are independent from the external wooden casing.
 for(let side of [-1,1]){
 part('wood_buck',x+side*(b/2-buck/2),y,0,buck,h,Math.min(.17,width*.8),'window-buck',true);
 if(!libraryWindow){part('steel',x+side*(fw/2-frameSize/2),y,0,frameSize,fh,.074,'window-frame',true);
 part('steel',x,y+side*(fh/2-frameSize/2),0,fw,frameSize,.074,'window-frame');}
 if(side===1||o.kind==='window')part('wood_buck',x,y+side*(h/2-.03),0,fw,.06,Math.min(.17,width*.8),'window-buck');
 }
 if(o.kind==='door'){
 part('wood_casing_graphite',x,y,0,fw-2*frameSize,fh-2*frameSize,.06,'door-leaf',true);part('steel',x+fw*.32,y,.065,.025,.17,.025,'door-handle',true);
 }else if(libraryWindow){for(let p of libraryWindow){let orientation=1;try{let contour=wallsToContour(doc.walls);if(contour.some((q,i)=>dist(q,w.a)<.015&&dist(contour[(i+1)%contour.length],w.b)<.015))orientation=-1;}catch(e){}let vs=p.vs.map(v=>{let q=add(m,add(mul(u,x+orientation*v[0]),mul(n,orientation*v[2])));return [q[0],y-fh/2+v[1],q[1]]});parts.push({...p,id:o.id,vs});}
 }else{
 let lightWidth=fw-2*frameSize,lightHeight=fh-2*frameSize;part('glass',x,y,.015,lightWidth,lightHeight,.024,'window-glazing');
 if(fw>1.1){part('steel',x,y,.025,.056,lightHeight,.07,'window-mullion',true);part('seal',x+.037,y,.059,.012,lightHeight,.008,'window-seal',true)}
 for(let face of [-1,1])for(let side of [-1,1]){
 part('seal',x+side*(lightWidth/2+.006),y,face*.042,.012,lightHeight+.024,.008,'window-seal',true);
 part('seal',x,y+side*(lightHeight/2+.006),face*.042,lightWidth,.012,.008,'window-seal');
 }
 part('steel',x+(fw>1.1?.065:fw*.3),y,.065,.018,.14,.025,'window-handle',true);
 }
 if(o.casing!==false)for(let face of [-1,1]){
 let casingSeat=w.type==='lafet'?(approved?width*.40:Math.max(.015,width/2-.025))+.004:width/2+.008,z=face*(casingSeat+casingThick/2),inner=b/2-.025,boardH=casingWidth,lower=o.kind==='door'?o.bottom:o.bottom-boardH+.025,upper=o.bottom+h+boardH-.025,jointGap=.003;
 // Same butt-jointed board construction as the approved round-log casing.
 for(let side of [-1,1])part(casingGroup,x+side*(inner+casingWidth/2), (lower+upper)/2,z,casingWidth,upper-lower,casingThick,'window-casing',true);
 part(casingGroup,x,upper-boardH/2,z,Math.max(.05,2*inner-2*jointGap),boardH,casingThick,'window-casing');
 if(o.kind==='window')part(casingGroup,x,lower+boardH/2,z,Math.max(.05,2*inner-2*jointGap),boardH,casingThick,'window-casing');
 }
 // Folded sill: real outward slope and downturned drip, without a solid slab.
 if(o.kind==='window')for(let face of [-1,1]){
 let z0=width/2+.01,z1=Math.max(width/2+.13,seat+.16),y0=o.bottom+.045,y1=o.bottom+.015,points=[[x-b/2-.04,y0,face*z0],[x+b/2+.04,y0,face*z0],[x+b/2+.04,y1,face*z1],[x-b/2-.04,y1,face*z1]],vs=points.map(p=>{let q=add(m,add(mul(u,p[0]),mul(n,p[2])));return [q[0],p[1],q[1]]});
 let p={group:'sill',id:o.id,detail:'window-sill',vs,fs:[[0,1,2,3]]};parts.push(p);part('sill',x,y1-.012,face*z1,b+.08,.024,.002,'window-sill-drip');
 }
}
}

let roofMesh=null;const bearingDepth=.365;let roofDoc=(doc.roofs||[]).map(r=>r.linked?{...r,eave:Math.max(...doc.walls.map(w=>w.base+w.height))}:r);
// The linked gable eave is a derived elevation, not the top of the wall at the outer overhang.
if(roofDoc.length===1&&roofDoc[0].linked&&roofDoc[0].kind==='gable'&&!roofDoc[0].poly&&doc.walls.length){let r=roofDoc[0],trial=K.solve([r]),axis=r.dir==='x'?0:1,parallel=doc.walls.filter(w=>Math.abs(w.b[1-axis]-w.a[1-axis])<.015&&Math.abs(w.b[axis]-w.a[axis])>.25),samples=parallel.map(w=>({w,h:X.height(trial,mid(w.a,w.b))})).filter(q=>Number.isFinite(q.h));if(samples.length>=2){let corrections=samples.map(q=>q.w.base+q.w.height+bearingDepth-q.h);if(Math.max(...corrections)-Math.min(...corrections)<.015)r.eave+=corrections.reduce((s,v)=>s+v,0)/corrections.length;}}

if(window.FormaTimberDetails)roofDoc=window.FormaTimberDetails.roofVolumes(doc,roofDoc);if(roofDoc.length){let primary=roofDoc.filter(r=>!r.terraceId),roof=K.solve(primary);for(let r of roofDoc.filter(r=>r.terraceId)){let nav=K.solve([r]);roof.faces.push(...nav.faces);roof.edges.push(...nav.edges);roof.area+=nav.area;roof.planArea=(roof.planArea||0)+nav.planArea}roof.edges=roof.edges.filter(e=>{let p=[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2],h=X.height(roof,p);return h===null||window.FormaRoofCore.val(e.p,...p)>=h-.025});roof.terraceRooms=roofDoc.filter(r=>r.terraceId);roofMesh=roof;let walls=doc.walls.map(w=>({a:w.a,b:w.b}));let timber=doc.walls[0]?.type||"lafet";let rm=K.meshKit(roof,walls,{thickness:.028,timber,timberWidth:doc.walls[0]?.sectionWidth,timberPitch:doc.walls[0]?.courseHeight,base:doc.walls.length?Math.max(...doc.walls.map(w=>w.base+w.height)):3,cover:doc.roofCover||"tile",premiumTile:true,bearingDepth,extension:0,levels:0,showFrame:doc.showFrame!==false,showCover:doc.showRoof!==false,showDrain:false,showSnow:false});let originalGables=rm.parts.filter(p=>p.group==='gable'),newGables=doc.walls.map(w=>window.FormaTimberLibrary?.gable(w,roof,doc));parts.push(...rm.parts.filter(p=>!["ridge","valley","fascia","soffit","gable","purlin"].includes(p.group)).map(p=>({...p,id:"roof_system"})));for(let [i,w] of doc.walls.entries()){let g=newGables[i];if(g){parts.push(...g.parts);/* Wall extensions are owned exclusively by FormaTimberDetails; legacy stepped consoles overlap the same crowns. */continue;}let fallback=K.meshKit(roof,[{a:w.a,b:w.b}],{thickness:.028,timber:w.type,timberWidth:w.sectionWidth,timberPitch:w.courseHeight,base:w.base+w.height,showFrame:false,showCover:false,showDrain:false,showSnow:false,levels:0});let generated=fallback.parts.filter(p=>p.group==='gable');for(let p of generated){let dir=mul(sub(w.b,w.a),1/dist(w.a,w.b)),group=w.type==='glulam'?'wood_oak':w.type==='log'?'log_cedar':'cedar';parts.push({...p,id:"roof_system",group,detail:'profile-gable-fallback',uv:p.vs.map(v=>[dot2([v[0],v[2]],dir)/1.8,v[1]/.42])});}if(generated.length&&window.FormaTimberLibrary?.state.revision)warnings.push('Фронтон '+w.id+': профильный резерв');}if(roof.approx)warnings.push("Диагональная невыпуклая крыша: приближённая форма, без точных ендов и комплектующих.");if(roof.steps)warnings.push("Перепады кровли требуют проверки примыканий.");if(rm.limited)warnings.push("Лимит детализации крыши.")}
let contour=null;try{contour=wallsToContour(doc.walls)}catch(e){}
let details=window.FormaTimberDetails?window.FormaTimberDetails.build(doc,roofMesh,contour,parts):{parts:[],stats:{},warnings:[]};parts.push(...details.parts);warnings.push(...details.warnings);const bearing=fitRafterSeats(parts,doc,roofMesh,bearingDepth);details.stats.rafterSeats=bearing.seats;details.stats.rafterMaxAdjustment=bearing.maxCut;details.stats.rafterUnresolvedSamples=bearing.misses||0;if(bearing.misses)warnings.push('Кровля: отдельные глубокие пересечения опор требуют ручной проверки.');
let construction={beams:doc.beams.map(b=>{let next={...b,a:b.a.slice(),b:b.b.slice()};if(b.roofLinked&&roofMesh)for(let end of ['a','b']){let h=X.height(roofMesh,[b[end][0],b[end][2]]);if(h!==null)next[end][1]=h-bearingDepth-b.height/2;else warnings.push('Балка вне кровли: сохранена заданная отметка.')}return next}),columns:doc.columns.map(c=>{let next={...c};if(c.roofLinked&&roofMesh){let h=X.height(roofMesh,c.p);if(h!==null){let top=h-bearingDepth;let beam=doc.beams.filter(b=>b.roofLinked).find(b=>{let a=[b.a[0],b.a[2]],q=[b.b[0],b.b[2]],v=sub(q,a),t=Math.max(0,Math.min(1,dot2(sub(c.p,a),v)/(dot2(v,v)||1)));return dist(add(a,mul(v,t)),c.p)<c.bottom/2+.03});if(beam)top-=beam.height;if(Number.isFinite(details.postSeats?.[c.id])){top=details.postSeats[c.id];let member=details.parts.find(p=>p.supportPost===c.id&&p.memberAxis);if(member)next.saddle=details.postProfiles?.[c.id]??{axis:sub(member.memberAxis[1],member.memberAxis[0]),width:member.memberWidth??.30};}next.height=top-c.base}else warnings.push('Колонна вне кровли: сохранена заданная высота.')}return next}),decks:doc.decks,stairs:doc.stairs,rails:doc.rails};
let decor=gableDecorBeams(doc,details,warnings);if(decor.length){let extra=C.build({beams:decor,columns:[],decks:[],stairs:[],rails:[]});parts.push(...extra.parts.map(p=>({...p,detail:'parametric-gable-decoration'})));warnings.push(...extra.warnings)}let cm=C.build(construction);parts.push(...cm.parts);warnings.push(...cm.warnings);for(let part of parts){if(!['cedar','log_cedar','wood_oak','timber_cut','timber_end'].includes(part.group)||!part.uv)continue;let map=new Map(),vs=[],uv=[],indices=[];for(let i=0;i<part.vs.length;i++){let key=part.vs[i].concat(part.uv[i]).map(v=>Math.round(v*1e6)).join(',');let index=map.get(key);if(index===undefined){index=vs.length;map.set(key,index);vs.push(part.vs[i]);uv.push(part.uv[i])}indices[i]=index}part.fs=part.fs.map(f=>f.map(i=>indices[i]));part.vs=vs;part.uv=uv}
if(parts.reduce((s,p)=>s+p.vs.length,0)>650000||parts.reduce((s,p)=>s+p.fs.length,0)>900000)throw Error('Слишком много деталей: выберите LOD2 или разделите дом на несколько проектов');return {parts,details:details.stats,resolved:construction,roofVolumes:roofDoc,vertices:parts.reduce((s,p)=>s+p.vs.length,0),warnings,cutFaces}
}
return {build,autoRoof,wallsToContour,obj:C.obj,profiles:K.profiles,defaults:timberOpeningProfiles,validate,normalize}
})(window.FormaConstruction,window.FormaRoofKit,window.FormaRoofExtras,buildTimberWallData);})();
