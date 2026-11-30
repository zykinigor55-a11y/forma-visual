/* P56: persistent planting paths, deterministic metric sampling. No WebGL dependency. */
const clamp=(x,a,b,d)=>x!==null&&x!==''&&Number.isFinite(Number(x))?Math.max(a,Math.min(b,Number(x))):d;
const safeId=v=>typeof v==='string'&&/^[a-z0-9-]{1,32}$/i.test(v);
const round=x=>Math.round(x*1000)/1000;
export function normalizePlantLines(raw,site,lookup,heights={}){
 const list=[],seen=new Set();
 for(const x of (Array.isArray(raw)?raw:[]).slice(0,100)){
  if(!x||!safeId(x.id)||seen.has(x.id)||!Array.isArray(x.points))continue;
  const points=x.points.slice(0,110).filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)).map(p=>({x:clamp(p.x,0,site.width,0),y:clamp(p.y,0,site.height,0)})).filter((p,i,a)=>!i||Math.hypot(p.x-a[i-1].x,p.y-a[i-1].y)>.01);
  const palette=(Array.isArray(x.palette)?x.palette:[]).slice(0,12).flatMap(p=>{const e=lookup(p?.catalogId);if(!e||!['trees','shrubs'].includes(e.group))return [];return [{catalogId:e.id,height:clamp(p.height,.15,40,e.group==='trees'?heights[e.id]||12:1),diameter:clamp(p.diameter,.1,30,e.diameter||1),variant:Math.round(clamp(p.variant,1,3,1)),rotation:clamp(p.rotation,-360,360,0),gap:clamp(p.gap,0,20,0)}];});
  if(points.length<2||!palette.length)continue;seen.add(x.id);list.push({id:x.id,points,palette,spacing:clamp(x.spacing,.2,20,1.2),offset:clamp(x.offset,-15,15,0),rowGap:clamp(x.rowGap,.2,15,1),rows:x.rows===2?2:1,stagger:x.stagger!==false,smooth:x.smooth===true,random:x.random===true,variation:clamp(x.variation,0,40,0),seed:Math.round(clamp(x.seed,1,999999,1)),excluded:(Array.isArray(x.excluded)?x.excluded:[]).filter(v=>typeof v==='string'&&/^\d-\d{1,3}$/.test(v)).slice(0,500)});
 }return list;
}
export function plantPath(points,smooth=false){
 if(!smooth||points.length<3)return points.map(p=>({...p}));
 const out=[{...points[0]}];for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],l=Math.hypot(a.x-b.x,a.y-b.y),r=Math.hypot(c.x-b.x,c.y-b.y),d=Math.min(l,r)*.28;if(d<.01){out.push(b);continue;}const u={x:b.x+(a.x-b.x)*d/l,y:b.y+(a.y-b.y)*d/l},v={x:b.x+(c.x-b.x)*d/r,y:b.y+(c.y-b.y)*d/r};for(let j=0;j<=12;j++){const t=j/12,k=1-t;out.push({x:k*k*u.x+2*k*t*b.x+t*t*v.x,y:k*k*u.y+2*k*t*b.y+t*t*v.y});}}out.push({...points.at(-1)});return out;
}
export function plantLength(points){return points.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-points[i].x,p.y-points[i].y),0);}
function offsetPath(pts,d){
 if(!d)return pts;const dir=(a,b)=>{const L=Math.hypot(b.x-a.x,b.y-a.y)||1;return {x:(b.x-a.x)/L,y:(b.y-a.y)/L};};
 return pts.map((p,i)=>{const a=dir(pts[Math.max(0,i-1)],pts[i||1]),b=dir(pts[i===pts.length-1?i-1:i],pts[Math.min(i+1,pts.length-1)]);let nx=-a.y-b.y,ny=a.x+b.x,L=Math.hypot(nx,ny);if(L<.001){nx=-b.y;ny=b.x;L=1;}nx/=L;ny/=L;const m=d/Math.max(.35,nx*(-b.y)+ny*b.x);return {x:p.x+nx*m,y:p.y+ny*m};});
}
function seeded(seed,n){let x=Math.imul(seed+11,2654435761)^Math.imul(n+37,1597334677);x^=x>>>16;x=Math.imul(x,2246822519);x^=x>>>13;return (x>>>0)/4294967296;}
export function samplePlantLine(line,lookup,inside=()=>true,limit=500){
 const path=plantPath(line.points,line.smooth),out=[];let overflow=false,outside=0;
 for(let row=0;row<line.rows;row++){
  const pts=offsetPath(path,line.offset+(line.rows===2?(row-.5)*line.rowGap:0)),ls=[0];for(let i=1;i<pts.length;i++)ls.push(ls.at(-1)+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
  const L=ls.at(-1),closed=Math.hypot(pts[0].x-pts.at(-1).x,pts[0].y-pts.at(-1).y)<.005;let d=row&&line.stagger?line.spacing/2:0,seg=1;
  for(let i=0;d<=L+1e-7&&!(closed&&d>=L-.005);i++){
   if(i>=500||out.length>=limit){overflow=true;break;}
   while(seg<ls.length-1&&ls[seg]<d)seg++;
   const a=pts[seg-1],b=pts[seg],t=(d-ls[seg-1])/Math.max(.000001,ls[seg]-ls[seg-1]),p={x:round(a.x+(b.x-a.x)*t),y:round(a.y+(b.y-a.y)*t)},idx=row*503+i;
   const slot=line.palette[line.random?Math.floor(seeded(line.seed,idx)*line.palette.length):i%line.palette.length],key=row+'-'+i,v=1+(seeded(line.seed+71,idx)*2-1)*line.variation/100;
   if(!inside(p))outside++;
   else if(!line.excluded?.includes(key)){const e=lookup(slot.catalogId);if(e)out.push({id:line.id+'-'+key,type:e.group,catalogId:e.id,x:p.x,y:p.y,height:round(clamp(slot.height*v,.15,40,1)),diameter:round(clamp(slot.diameter*v,.1,30,1)),rotation:slot.rotation,variant:slot.variant,plantLineId:line.id,plantSlot:key});}
   d+=slot.gap>0?slot.gap:line.spacing;
  }
 }return {objects:out,overflow,outside,length:plantLength(path)};
}
