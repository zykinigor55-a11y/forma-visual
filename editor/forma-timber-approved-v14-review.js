window.FormaApprovedTimber=(function approvedWall(C,K,X){
const E=1e-7,range=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b, dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function verify(p){if(p?.version!==1||p.type!=='lafet'||p.source!=='FORMA TIMBER V14 approved original GLB')throw Error('Неверный пакет исходной геометрии V14');if(p.sourceHashes?.['forma_lafet_corner_v14.glb']!=='f3bda87de6aabe6d5f96402a7c8519103fec0bf909b3f82c74a8bbbed34ff0ff'||p.sourceHashes?.['forma_lafet_window_v14.glb']!=='81151fba1a02f1ea891ca3bed08558098b77ec857a1f2646d20bb1cebcf67aa2')throw Error('Пакет не содержит контрольные суммы утверждённого V14');for(let k of ['plain','corner','jamb']){let t=p[k];if(!Array.isArray(t?.v)||t.v.length>10000||!Array.isArray(t.f)||t.f.length>10000||t.uv?.length!==t.v.length||t.end?.length!==t.f.length||t.v.some(v=>v.length!==3||v.some(x=>!range(x,-5,5)))||t.uv.some(v=>v.length!==2||v.some(x=>!range(x,-5,5)))||t.f.some(f=>f.length!==3||f.some(i=>!Number.isInteger(i)||i<0||i>=t.v.length)))throw Error('Повреждён исходный меш '+k)}}
function clip(poly,fn){let q=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],u=fn(a),v=fn(b);if(u>=-E)q.push(a);if((u>E&&v< -E)||(v>E&&u< -E)){let t=u/(u-v);q.push(a.map((x,j)=>x+(b[j]-x)*t))}}return q}
function make(doc,p){
verify(p);
let roofRooms=doc.roofs.map(r=>r.linked?{...r,eave:Math.max(...doc.walls.map(w=>w.base+w.height))}:r),roof=roofRooms.length?K.solve(roofRooms):null,parts=[],warnings=[],count=0,cutFaces=0;
for(let w of doc.walls.filter(w=>w.type==='lafet')){
let L=dist(w.a,w.b),u=[(w.b[0]-w.a[0])/L,(w.b[1]-w.a[1])/L],n=[-u[1],u[0]],sx=(w.sectionWidth??.25)/.25,sy=(w.courseHeight??.333)/.333,pitch=.333*sy,top=w.base+w.height;
let linked=end=>w.joint!=='butt'&&doc.walls.some(o=>o!==w&&o.type==='lafet'&&o.joint!=='butt'&&Math.abs(dot(u,[(o.b[0]-o.a[0])/dist(o.a,o.b),(o.b[1]-o.a[1])/dist(o.a,o.b)]))<.015&&Math.min(dist(end,o.a),dist(end,o.b))<.015);
let left=linked(w.a),right=linked(w.b),ext=.43*sx;
if((left||right)&&Math.abs((w.extension??.305)-.305*sx)>.012)warnings.push('Угол V14: сохранён исходный относительный выпуск 430 мм от оси; произвольная длина выпуска пока не применена.');
let holes=doc.openings.filter(o=>o.wallId===w.id).map(o=>({l:o.offset-o.width/2,r:o.offset+o.width/2,b:w.base+o.bottom,t:w.base+o.bottom+o.height}));
let roofSegments=roof&&!roof.approx?X.segments(roof,w.a,w.b).map(s=>({a:dot([s.a[0]-w.a[0],s.a[1]-w.a[1]],u),b:dot([s.b[0]-w.a[0],s.b[1]-w.a[1]],u),ha:s.ha-.04,hb:s.hb-.04})):[],maxTop=Math.max(top,...roofSegments.map(s=>Math.max(s.ha,s.hb)));
let groups=new Map();
function emit(group,poly){if(poly.length<3)return;if(!groups.has(group))groups.set(group,{group,id:w.id,vs:[],fs:[],uv:[],map:new Map(),detail:'approved-v14'});let g=groups.get(group);
function ix(v){let q=[w.a[0]+u[0]*v[0]+n[0]*v[2],v[1],w.a[1]+u[1]*v[0]+n[1]*v[2]],k=[...q,v[3],v[4]].map(x=>Math.round(x*1e6)).join(',');let j=g.map.get(k);if(j===undefined){j=g.vs.length;g.map.set(k,j);g.vs.push(q);g.uv.push([v[3],v[4]])}return j}
for(let i=1;i<poly.length-1;i++){let a=poly[0],b=poly[i],c=poly[i+1],r=b.map((x,j)=>x-a[j]),s=c.map((x,j)=>x-a[j]);if(Math.hypot(r[1]*s[2]-r[2]*s[1],r[2]*s[0]-r[0]*s[2],r[0]*s[1]-r[1]*s[0])<1e-10)continue;let f=[ix(a),ix(b),ix(c)];if(new Set(f).size===3){g.fs.push(f);if(group==='timber_cut')cutFaces++}}}
function template(key,from,to,anchor,sign,center,ylo,yhi,roofPart){
if(to-from<E)return;let t=p[key],xs=t.v.map(v=>v[0]),min=Math.min(...xs),max=Math.max(...xs),factor=key==='plain'?(to-from)/(max-min):sx;
let mapX=x=>key==='plain'?from+(x-min)*factor:anchor+sign*x*factor;
for(let i=0;i<t.f.length;i++){let f=t.f[i],end=!!t.end[i],v0=t.v[f[0]],v1=t.v[f[1]],v2=t.v[f[2]],a=v1.map((x,j)=>x-v0[j]),b=v2.map((x,j)=>x-v0[j]),normal=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...normal)||1,nx=Math.abs(normal[0])/l,nz=Math.abs(normal[2])/l,cx=(v0[0]+v1[0]+v2[0])/3,cy=(v0[1]+v1[1]+v2[1])/3,cz=(v0[2]+v1[2]+v2[2])/3,cut=key==='corner'&&Math.abs(cx)<.345&&Math.abs(cy)>.065&&nx>.12&&nx<.995||key==='jamb'&&cx>-.156&&Math.abs(cz)>.094&&Math.abs(cz)<.125&&nz>.6&&nx<.99;
let poly=f.map(j=>{let v=t.v[j],q=t.uv[j],x=mapX(v[0]),U=end?(q[0]-.75)/.25:key==='plain'?(x-from)/1.8:q[0]/.75,V=end?(q[1]-.5)/.5:q[1];return [x,center+v[1]*sy,v[2]*sx,U,V]});
for(let fn of [v=>v[0]-from,v=>to-v[0],v=>v[1]-ylo,v=>yhi-v[1]]){poly=clip(poly,fn);if(poly.length<3)break}
if(poly.length<3)continue;if(roofPart){let s=roofPart;poly=clip(poly,v=>s.ha+(s.hb-s.ha)*(v[0]-s.a)/(s.b-s.a||1)-v[1]);if(poly.length<3)continue}if(sign<0&&key!=='plain')poly.reverse();emit(end?'timber_end':cut?'timber_cut':'cedar',poly);
}}
function interval(a,b,leftKey,rightKey,center,ylo,yhi,roofPart){
if(b-a<E)return;let a1=a,b1=b;
if(leftKey==='corner'){let q=Math.min(b,a+.43*sx+.45*sx);template('corner',a,q,0,1,center,ylo,yhi,roofPart);a1=q}
else if(leftKey==='jamb'){let q=Math.min(b,a+.20*sx);template('jamb',a,q,a,-1,center,ylo,yhi,roofPart);a1=q}
if(rightKey==='corner'){let q=Math.max(a1,b-.43*sx-.45*sx);template('corner',q,b,L,-1,center,ylo,yhi,roofPart);b1=q}
else if(rightKey==='jamb'){let q=Math.max(a1,b-.20*sx);template('jamb',q,b,b,1,center,ylo,yhi,roofPart);b1=q}
if(b1>a1+E)template('plain',a1,b1,0,1,center,ylo,yhi,roofPart)
}
let stagger=Math.abs(u[0])>.5?0:pitch/2;
for(let k=-1;k<Math.ceil((maxTop-w.base)/pitch)+1;k++){let center=w.base+.1685*sy+stagger+k*pitch,low=Math.max(w.base,center-.169*sy),high=Math.min(maxTop,center+.21*sy);if(high-low<E)continue;
let bands=[low,high,top,...holes.flatMap(o=>[o.b,o.t])].filter(y=>y>=low-E&&y<=high+E).sort((a,b)=>a-b);bands=[...new Set(bands)];for(let j=0;j<bands.length-1;j++){let ylo=bands[j],yhi=bands[j+1],mid=(ylo+yhi)/2;if(yhi-ylo<E)continue;
if(mid>top+E){for(let s of roofSegments){let a=Math.max(0,s.a),b=Math.min(L,s.b);if(b>a+E&&Math.max(s.ha,s.hb)>ylo)interval(a,b,null,null,center,ylo,yhi,s)}continue}
let active=holes.filter(o=>mid>o.b&&mid<o.t).sort((a,b)=>a.l-b.l),at=left?-ext:0,start=left?'corner':null;
for(let o of active){interval(at,o.l,start,'jamb',center,ylo,yhi,null);at=o.r;start='jamb'}interval(at,right?L+ext:L,start,right?'corner':null,center,ylo,yhi,null)
}}
for(let g of groups.values()){delete g.map;count+=g.vs.length;parts.push(g)}
}
if(count>450000)throw Error('Исходная геометрия слишком большая для текущего проекта.');
return {parts,warnings,cutFaces,count}
}
const original=C.build;C.build=function(doc){let m=original(doc);if(window.FormaTimberLibrary?.state.packs.lafet||!doc.approvedTimber||!doc.walls.some(w=>w.type==='lafet'))return m;let a=make(doc,doc.approvedTimber),ids=new Set(doc.walls.filter(w=>w.type==='lafet').map(w=>w.id));m.parts=m.parts.filter(p=>!(ids.has(p.id)&&['cedar','timber_cut','timber_end'].includes(p.group))&&!(p.group==='gable'&&doc.walls.every(w=>w.type==='lafet')));m.parts.push(...a.parts);m.vertices=m.parts.reduce((s,p)=>s+p.vs.length,0);m.cutFaces=a.cutFaces;m.warnings.push(...a.warnings);m.approvedSource=true;return m};
return {verify,make}
})(window.FormaTimberStudio,window.FormaRoofKit,window.FormaRoofExtras);
