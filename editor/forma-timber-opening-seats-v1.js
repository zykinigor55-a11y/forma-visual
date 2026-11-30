const K=(function kernel(){
const E=1e-8;
const PROFILES={
lafet:{pitch:.333,levels:[[0,.077],[.025,.091],[.070,.125],[.263,.125],[.308,.091],[.333,.077]],seat:.100,land:.120,transition:.035},
log:{pitch:.48,levels:[[0,.17],[.045,.22],[.12,.273],[.24,.313],[.36,.273],[.435,.22],[.48,.17]],seat:.23,land:.15,transition:.06},
round:{pitch:.235,levels:[[0,.077],[.025,.10],[.06,.127],[.1175,.14],[.175,.127],[.21,.10],[.235,.077]],seat:.105,land:.10,transition:.035}};
function build({span,bottom,top,openings=[],type='lafet'}){
 const p=PROFILES[type]||PROFILES.lafet,lo=-span/2,hi=span/2;
 if(![span,bottom,top].every(Number.isFinite)||span<=0||top<=bottom)return {position:[],uv:[],color:[],courses:0,cutFaces:0};
 const holes=openings.filter(o=>[o.x,o.width,o.bottom,o.height].every(Number.isFinite)&&o.width>0&&o.height>0).map(o=>({l:Math.max(lo,o.x-o.width/2),r:Math.min(hi,o.x+o.width/2),b:o.bottom,t:o.bottom+o.height,cut:o.cut!==false})).filter(o=>o.r>o.l+E&&o.t>bottom&&o.b<top);
 const pos=[],uv=[],color=[];let courses=0,cutFaces=0;
 const uniq=a=>[...new Set(a.map(x=>Math.round(x*1e8)/1e8))].sort((a,b)=>a-b);
 function width(y){let k=Math.max(0,Math.min(p.pitch,y));for(let i=1;i<p.levels.length;i++){let [a,u]=p.levels[i-1],[b,v]=p.levels[i];if(k<=b+E)return u+(v-u)*(k-a)/(b-a)}return p.levels.at(-1)[1]}
 function seat(x,w,near){let z=w;for(let h of near){if(!h.cut)continue;let d=x<=h.l+E?h.l-x:x>=h.r-E?x-h.r:Infinity;if(d<=p.land+p.transition+E){let a=Math.max(0,Math.min(1,(d-p.land)/p.transition));z=Math.min(z,p.seat+(w-p.seat)*a)}}return Math.min(w,z)}
 function tri(a,b,c,shade=1,end=false){let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(Math.hypot(...n)<E)return;for(let q of [a,b,c]){pos.push(...q);uv.push(end?q[2]/.42:(q[0]+span/2)/1.8,q[1]/.42);color.push(shade,shade*.995,shade*.98)}if(shade<.95)cutFaces++}
 function quad(a,b,c,d,shade=1,end=false){tri(a,b,c,shade,end);tri(a,c,d,shade,end)}
 for(let base=bottom;base<top-E;base+=p.pitch){courses++;let end=Math.min(base+p.pitch,top),ys=uniq([base,end,...p.levels.map(q=>base+q[0]).filter(y=>y>base+E&&y<end-E),...holes.flatMap(o=>[o.b,o.t]).filter(y=>y>base+E&&y<end-E)]);
 // Each y band has exact aperture boundaries. Faces on the opening edge are
 // actual closed end faces, not dark decals or a solid wall behind the glass.
 for(let j=0;j<ys.length-1;j++){let y0=ys[j],y1=ys[j+1],mid=(y0+y1)/2,active=holes.filter(o=>mid>o.b&&mid<o.t),intervals=[],at=lo;
 for(let h of active.slice().sort((a,b)=>a.l-b.l)){if(h.l>at+E)intervals.push([at,h.l]);at=Math.max(at,h.r)}if(at<hi-E)intervals.push([at,hi]);
 for(let [l,r] of intervals){let xs=uniq([l,r,...active.filter(o=>o.cut).flatMap(o=>[o.l-p.land-p.transition,o.l-p.land,o.r+p.land,o.r+p.land+p.transition]).filter(x=>x>l+E&&x<r-E)]);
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
export const buildTimberWallData=K.build;
export const timberOpeningProfiles=K.PROFILES;
export function addTimberOpeningWall(T,facade,params,material){const d=K.build(params);if(!d.position.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.position,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(d.color,3));g.computeVertexNormals();const m=material.clone();m.vertexColors=true;m.userData={...material.userData,ownedTimberMaterial:true};const mesh=new T.Mesh(g,m);mesh.name='timber-courses-with-jamb-seats';mesh.castShadow=mesh.receiveShadow=true;mesh.userData={architecturePart:'solid-wall',facade:params.facade,timberOpeningSeats:true,courses:d.courses,cutFaces:d.cutFaces};facade.add(mesh);return mesh;}
