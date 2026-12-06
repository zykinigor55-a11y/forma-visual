import {corners} from './forma-plan-precision-p43.js';

const epsilon=1e-7;
const subtract=(a,b)=>({x:a.x-b.x,y:a.y-b.y});
const dot=(a,b)=>a.x*b.x+a.y*b.y;
const cross=(a,b)=>a.x*b.y-a.y*b.x;
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
export function setbackLine(ring,house,side,wall){
 const a=ring[side],b=ring[(side+1)%ring.length],walls=corners(house);
 if(!a||!b||!walls[wall])return null;
 const edge=subtract(b,a),length=Math.hypot(edge.x,edge.y);
 if(length<epsilon)return null;
 const sign=Math.sign(ring.reduce((sum,p,i)=>sum+cross(p,ring[(i+1)%ring.length]),0));
 const n={x:-sign*edge.y/length,y:sign*edge.x/length};
 const start=walls[wall],end=walls[(wall+1)%4];
 const distance=p=>dot(n,subtract(p,a));
 const position=p=>dot(subtract(p,a),edge)/(length*length);
 let point=distance(start)<distance(end)?start:end;
 if(Math.abs(distance(start)-distance(end))<epsilon){
  const u=position(start),v=position(end),overlap=(Math.max(0,Math.min(u,v))+Math.min(1,Math.max(u,v)))/2;
  point=mix(start,end,Math.max(0,Math.min(1,(overlap-u)/(v-u)||0)));
 }
 const gap=distance(point),foot={x:point.x-n.x*gap,y:point.y-n.y*gap};
 return {n,gap,points:[foot,point],onSide:position(foot)>=-epsilon&&position(foot)<=1+epsilon,
  facing:walls.every(p=>distance(p)>=gap-epsilon)};
}
function contains(ring,p){
 let inside=false;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],ab=subtract(b,a),ap=subtract(p,a);
  if(Math.abs(cross(ab,ap))<=epsilon&&dot(ap,subtract(p,b))<=epsilon)return true;
  if((a.y>p.y)!==(b.y>p.y)&&p.x<a.x+ab.x*(p.y-a.y)/ab.y)inside=!inside;
 }
 return inside;
}
function insideParcel(ring,house){
 const box=corners(house);
 return box.every((a,i)=>{
  const b=box[(i+1)%4],v=subtract(b,a),cuts=[0,1];
  if(!contains(ring,a))return false;
  for(let j=0;j<ring.length;j++){
   const c=ring[j],d=ring[(j+1)%ring.length],w=subtract(d,c),delta=subtract(c,a),det=cross(v,w);
   if(Math.abs(det)<epsilon)continue;
   const t=cross(delta,w)/det,u=cross(delta,v)/det;
   if(t>0&&t<1&&u>=-epsilon&&u<=1+epsilon)cuts.push(t);
  }
  cuts.sort((x,y)=>x-y);
  return cuts.slice(1).every((t,k)=>contains(ring,mix(a,b,(t+cuts[k])/2)));
 });
}
export function fitHouse(ring,house,rules){
 const lines=rules.map(r=>setbackLine(ring,house,r.side,r.wall));
 if(lines.some(l=>!l)||rules.some(r=>!Number.isFinite(r.value)||r.value<0))return {error:'Введите два отступа в метрах.'};
 const [a,b]=lines,det=cross(a.n,b.n);
 if(Math.abs(det)<epsilon)return {error:'Выберите две непараллельные стороны участка.'};
 if(lines.some(l=>!l.facing))return {error:'Выбранная стена находится за другой стеной дома.'};
 const x=rules[0].value-a.gap,y=rules[1].value-b.gap;
 const placed={...house,x:house.x+(x*b.n.y-y*a.n.y)/det,y:house.y+(a.n.x*y-b.n.x*x)/det};
 if(!insideParcel(ring,placed))return {error:'При этих отступах часть дома выходит за участок.'};
 const final=rules.map(r=>setbackLine(ring,placed,r.side,r.wall));
 if(final.some(l=>!l.onSide))return {error:'Размер попадает на продолжение границы. Выберите другую сторону.'};
 return {house:placed,lines:final};
}
