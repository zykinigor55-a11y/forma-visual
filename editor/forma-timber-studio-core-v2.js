(()=>{const K=(function kernel(){
const E=1e-8;
const PROFILES={
glulam:{pitch:.203,levels:[[0,.108],[.012,.12],[.191,.12],[.203,.108]],seat:.12,land:0,transition:.001},
lafet:{pitch:.333,levels:[[0,.077],[.025,.091],[.070,.125],[.263,.125],[.308,.091],[.333,.077]],seat:.100,land:.120,transition:.035},
log:{pitch:.48,levels:[[0,.17],[.045,.22],[.12,.273],[.24,.313],[.36,.273],[.435,.22],[.48,.17]],seat:.23,land:.15,transition:.06},
round:{pitch:.235,levels:[[0,.077],[.025,.10],[.06,.127],[.1175,.14],[.175,.127],[.21,.10],[.235,.077]],seat:.105,land:.10,transition:.035}};
function build({span,bottom,top,openings=[],type='lafet',sectionWidth,courseHeight,notches=[],cornerSeats=[]}){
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
 for(let base=bottom;base<top-E;base+=p.pitch){courses++;let end=Math.min(base+p.pitch,top),ys=uniq([base,end,...p.levels.map(q=>base+q[0]).filter(y=>y>base+E&&y<end-E),...holes.flatMap(o=>[o.b,o.t]).filter(y=>y>base+E&&y<end-E)]);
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
const E=1e-6,add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(p,s)=>p.map(v=>v*s),sub=(a,b)=>a.map((v,i)=>v-b[i]),dist=(a,b)=>Math.hypot(...sub(a,b)),mid=(a,b)=>mul(add(a,b),.5);
function wallsToContour(walls){if(walls.length<3)throw Error("Нарисуйте замкнутый наружный контур.");let left=walls.slice(),w=left.shift(),p=[w.a.slice(),w.b.slice()];while(left.length){let end=p.at(-1),i=left.findIndex(w=>dist(w.a,end)<.015||dist(w.b,end)<.015);if(i<0)throw Error("Контур стен не замкнут или имеет ответвления.");let w=left.splice(i,1)[0];p.push((dist(w.a,end)<.015?w.b:w.a).slice())}if(dist(p[0],p.at(-1))>.015)throw Error("Соедините концы стен.");p.pop();if(!X.simple(p))throw Error("Контур стен пересекается.");let a=p.reduce((s,v,i)=>{let q=p[(i+1)%p.length];return s+v[0]*q[1]-q[0]*v[1]},0);if(a<0)p.reverse();return p}
function autoRoof(walls,params={}){let p=wallsToContour(walls),eave=Math.max(...walls.map(w=>w.base+w.height)),pitch=params.pitch??32,over=params.over??.5,kind=params.kind??"hip",r;let xs=p.map(v=>v[0]),zs=p.map(v=>v[1]),x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,h=Math.max(...zs)-z;
if(p.length===4&&p.every(q=>(Math.abs(q[0]-x)<E||Math.abs(q[0]-x-w)<E)&&(Math.abs(q[1]-z)<E||Math.abs(q[1]-z-h)<E)))r=[{x,y:z,w,h,kind,dir:w>=h?"x":"y"}];
else if(window.FormaRoofCore.convex(p))r=[{poly:p,kind:"hip"}];else{try{r=window.FormaRoofCore.outline(p).map(r=>({...r,kind}))}catch(e){r=[{poly:p,kind:"hip",approx:true}]}}
return r.map((r,i)=>({...r,id:"roof_auto_"+i,pitch,eave,over:r.approx?0:over,linked:true}))}
function normalize(input){let d=JSON.parse(JSON.stringify(input));for(let k of ['walls','openings','roofs','beams','columns','decks','stairs','rails']){if(!Array.isArray(d[k])||d[k].length>100)throw Error('Неверный список объектов: '+k)}return d}
function validate(doc){normalize(doc);let ids=new Set();for(let k of ['walls','openings','roofs','beams','columns','decks','stairs','rails'])for(let o of doc[k]){if(!o||typeof o.id!=='string'||ids.has(o.id))throw Error('Повторный или отсутствующий идентификатор');ids.add(o.id)}for(let o of doc.openings)if(!doc.walls.some(w=>w.id===o.wallId))throw Error('У проёма отсутствует стена');for(let r of doc.roofs){if(!['gable','hip','shed'].includes(r.kind)||![r.pitch,r.eave,r.over].every(Number.isFinite)||r.pitch<5||r.pitch>65||r.eave<.1||r.eave>15||r.over<0||r.over>2)throw Error('Некорректные параметры кровли');if(r.poly){if(!X.simple(r.poly)||r.poly.length>24||r.poly.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||Math.abs(v)>100)))throw Error('Некорректный контур крыши')}else if(![r.x,r.y,r.w,r.h].every(Number.isFinite)||r.w<.25||r.h<.25||r.w>40||r.h>40)throw Error('Некорректные размеры крыши')}return true}
function build(doc){validate(doc);
let parts=[],warnings=[],cutFaces=0;const push=(group,vs,fs,id,uv)=>parts.push({group,vs,fs,id,uv});
function box(w,group,x,y,z,width,height,depth,id){if(width<=E||height<=E||depth<=E)return;let a=w.a,b=w.b,L=dist(a,b),u=mul(sub(b,a),1/L),n=[-u[1],u[0]],m=mid(a,b),vs=[];for(let yy of [y-height/2,y+height/2])for(let [xx,zz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let q=add(m,add(mul(u,x+xx*width/2),mul(n,z+zz*depth/2)));vs.push([q[0],yy,q[1]])}push(group,vs,[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],id)}
for(let w of doc.walls||[]){if(![w.a,w.b].every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=100))||!timberOpeningProfiles[w.type])throw Error('Некорректная стена');let L=dist(w.a,w.b);if(!Number.isFinite(L)||L<.25||L>40||!Number.isFinite(w.height)||w.height<.5||w.height>8||!Number.isFinite(w.base)||w.base<0||w.base>5)throw Error("Некорректные размеры стены.");let u=mul(sub(w.b,w.a),1/L),n=[-u[1],u[0]],m=mid(w.a,w.b);let openings=(doc.openings||[]).filter(o=>o.wallId===w.id).map(o=>({...o,x:o.offset-L/2,bottom:w.base+o.bottom}));for(let o of openings){if(![o.x,o.width,o.bottom,o.height].every(Number.isFinite)||o.width<.25||o.height<.3||o.x-o.width/2< -L/2+.04||o.x+o.width/2>L/2-.04||o.bottom<w.base-E||o.bottom+o.height>w.base+w.height+E)throw Error("Проём выходит за границу стены.");}
for(let i=0;i<openings.length;i++)for(let j=i+1;j<openings.length;j++){let a=openings[i],b=openings[j];if(Math.abs(a.x-b.x)<(a.width+b.width)/2&&a.bottom<b.bottom+b.height&&b.bottom<a.bottom+a.height)throw Error("Проёмы пересекаются.")}
const profile=timberOpeningProfiles[w.type],width=w.sectionWidth??Math.max(...profile.levels.map(q=>q[1]))*2,pitch=w.courseHeight??profile.pitch,extension=w.extension??.25;
if(!Number.isFinite(width)||width<.1||width>.8||!Number.isFinite(pitch)||pitch<.1||pitch>.8||!Number.isFinite(extension)||extension<0||extension>1)throw Error('Недопустимое сечение древесины');
let extA=0,extB=0,notches=[],cornerSeats=[];
if(w.joint!=='butt')for(let other of doc.walls){if(other===w||other.joint==='butt')continue;let ov=sub(other.b,other.a),ol=dist(other.a,other.b);if(ol<E)continue;let ou=mul(ov,1/ol);if(Math.abs(u[0]*ou[0]+u[1]*ou[1])>.015)continue;
for(let [end,index] of [[w.a,0],[w.b,1]])if(dist(end,other.a)<.015||dist(end,other.b)<.015){let ow=other.sectionWidth??Math.max(...timberOpeningProfiles[other.type].levels.map(q=>q[1]))*2,ext=ow/2+extension;if(index===0)extA=Math.max(extA,ext);else extB=Math.max(extB,ext);
if(Math.abs((other.courseHeight??timberOpeningProfiles[other.type].pitch)-pitch)>.001)warnings.push('У соединённых стен разный шаг венца: проверьте сопряжение или примените параметры ко всем стенам.');let upper=Math.abs(u[0])>.5;if(w.type==='lafet'||w.type==='log')cornerSeats.push({l:index===0?-L/2:L/2,r:index===0?-L/2:L/2,cut:true});
for(let y=w.base;y<w.base+w.height-E;y+=pitch){let bottom=y+(upper?pitch/2:0),height=pitch/2;notches.push({x:(index===0?-L/2:L/2),width:ow+.002,bottom,height,cut:false})}
}}
let shift=(extB-extA)/2;let raw=wallBuild({span:L+extA+extB,bottom:w.base,top:w.base+w.height,openings:openings.map(o=>({...o,x:o.x-shift})),notches:notches.map(o=>({...o,x:o.x-shift})),cornerSeats:cornerSeats.map(o=>({...o,l:o.l-shift,r:o.r-shift})),type:w.type,sectionWidth:width,courseHeight:pitch});cutFaces+=raw.cutFaces;let vs=[],fs=[],darkV=[],darkF=[],uv=[],darkUV=[];for(let i=0;i<raw.position.length;i+=9){let dark=raw.color[i]<.95,arr=dark?darkV:vs,faces=dark?darkF:fs,j=arr.length;for(let k=0;k<9;k+=3){let q=add(m,add(mul(u,raw.position[i+k]+shift),mul(n,raw.position[i+k+2])));arr.push([q[0],raw.position[i+k+1],q[1]]);(dark?darkUV:uv).push([raw.uv[(i+k)/3*2],raw.uv[(i+k)/3*2+1]])}faces.push([j,j+1,j+2])}if(vs.length)push(w.type==="glulam"?"wood_oak":w.type==="log"?"log_cedar":"cedar",vs,fs,w.id,uv);if(darkV.length)push("timber_cut",darkV,darkF,w.id,darkUV);
for(let o of openings){let x=o.x,y=o.bottom+o.height/2,b=o.width,h=o.height,dep=width/2+.018;let color="steel";for(let side of [-1,1]){box(w,color,x+side*(b/2-.027),y,0,.054,h,.11,o.id);for(let face of [-1,1])box(w,color,x+side*(b/2+.045),y,face*dep,.09,h+.12,.034,o.id);box(w,color,x,y+side*(h/2-.027),0,b,.054,.11,o.id);if(side===1||o.kind==="window")for(let face of [-1,1])box(w,color,x,y+side*(h/2+.045),face*dep,b+.18,.09,.034,o.id)}if(o.kind==="door")box(w,color,x,y,0,b-.11,h-.11,.07,o.id);else{box(w,"glass",x,y,0,b-.11,h-.11,.018,o.id);if(b>1.1)box(w,color,x,y,.025,.055,h-.11,.09,o.id);box(w,"steel",x+b*.23,y,.07,.018,.13,.025,o.id);for(let face of [-1,1])box(w,color,x,o.bottom-.025,face*dep,b+.2,.035,.22,o.id)}}}
let roofDoc=(doc.roofs||[]).map(r=>r.linked?{...r,eave:Math.max(...doc.walls.map(w=>w.base+w.height))}:r);
if(roofDoc.length){let roof=K.solve(roofDoc);let walls=doc.walls.map(w=>({a:w.a,b:w.b}));let timber=doc.walls[0]?.type||"lafet";let rm=K.meshKit(roof,walls,{timber,timberWidth:doc.walls[0]?.sectionWidth,timberPitch:doc.walls[0]?.courseHeight,base:doc.walls.length?Math.max(...doc.walls.map(w=>w.base+w.height)):3,cover:doc.roofCover||"tile",extension:0,levels:0,showFrame:doc.showFrame!==false,showCover:doc.showRoof!==false,showDrain:doc.showDrain!==false,showSnow:doc.showSnow!==false});parts.push(...rm.parts.map(p=>({...p,id:"roof_system"})));if(roof.approx)warnings.push("Диагональная невыпуклая крыша: приближённая форма, без точных ендов и комплектующих.");if(roof.steps)warnings.push("Перепады кровли требуют проверки примыканий.");if(rm.limited)warnings.push("Лимит детализации крыши.")}
if(doc.walls.length>=3){try{let poly=wallsToContour(doc.walls),y=Math.min(...doc.walls.map(w=>w.base)),n=poly.length,vs=poly.map(p=>[p[0],0,p[1]]).concat(poly.map(p=>[p[0],y-.025,p[1]])),fs=[];for(let t of K.triangulate(poly)){let f=t.map(p=>poly.indexOf(p));fs.push(f.slice().reverse(),f.map(i=>i+n))}for(let i=0;i<n;i++)fs.push([i,(i+1)%n,(i+1)%n+n,i+n]);if(y>.05)push('foundation',vs,fs,'foundation')}catch(e){warnings.push('Для основания нужен один замкнутый контур стен.')}}
let cm=C.build({beams:doc.beams,columns:doc.columns,decks:doc.decks,stairs:doc.stairs,rails:doc.rails});parts.push(...cm.parts);warnings.push(...cm.warnings);if(parts.reduce((s,p)=>s+p.vs.length,0)>450000)throw Error('Слишком много деталей: разделите дом на несколько проектов');return {parts,vertices:parts.reduce((s,p)=>s+p.vs.length,0),warnings,cutFaces}
}
return {build,autoRoof,wallsToContour,obj:C.obj,profiles:K.profiles,defaults:timberOpeningProfiles,validate,normalize}
})(window.FormaConstruction,window.FormaRoofKit,window.FormaRoofExtras,buildTimberWallData);})();
