/* FORMA SURFACE SNAP V1 — metres, horizontal XZ footprints. */
(function(G){
'use strict';
const kinds=/^(glassware|electronics|vases?|books?|magazines?|bottles?|candles?|tableware|plates?|bowls?|decor|accessories|tabletop|desk[-_]?accessories|table[-_]?lamps?|laptops?|phones?|keyboards?|mice)$/i;
const round=/^(glassware|vases?|bottles?|candles?|bowls?|plates?)$/i;
function isSurface(a,def=a){
 const mode=a?.placementMode??def?.placementMode;
 if(mode!=null)return mode==='surface';
 return kinds.test(a?.type||def?.type||'')||kinds.test(a?.category||def?.category||'');
}
function number(v,f){return Number.isFinite(+v)&&+v>0?+v:f;}
function footprint(a,def=a){
 const val=k=>a?.[k]??def?.[k];
 const shape=val('surfaceFootprint')||(round.test(a?.type||def?.type||'')?'circle':'rect');
 const w=number(val('surfaceSizeX'),number(val('width'),.1)),l=number(val('surfaceSizeZ'),number(val('length'),w));
 const r=number(val('surfaceRadius'),Math.max(w,l)/2);
 const inset=val('edgeInset')==null?.003:Math.max(0,Number(val('edgeInset'))||0);
 return {shape:shape==='circle'?'circle':'rect',hx:w/2,hz:l/2,r,inset,avoid:val('avoidCollisions')!==false};
}
function rotate(x,z,angle){const c=Math.cos(angle),s=Math.sin(angle);return [x*c-z*s,x*s+z*c];}
function points(f,angle=0,pad=f.inset){
 let p=[[0,0]];
 if(f.shape==='circle'){for(let i=0;i<12;i++){const a=i*Math.PI/6;p.push([Math.cos(a)*(f.r+pad),Math.sin(a)*(f.r+pad)]);}}
 else{const x=f.hx+pad,z=f.hz+pad;for(const a of [-1,0,1])for(const b of [-1,0,1])if(a||b)p.push(rotate(a*x,b*z,angle));}
 return p;
}
function radius(f){return f.shape==='circle'?f.r+f.inset:Math.hypot(f.hx+f.inset,f.hz+f.inset);}
function overlaps(a,b,gap=.002){
 const dx=b.x-a.x,dz=b.z-a.z,fa=a.f,fb=b.f;
 if(fa.shape==='circle'&&fb.shape==='circle')return Math.hypot(dx,dz)<fa.r+fb.r+gap;
 if(fa.shape==='circle'||fb.shape==='circle'){
  const c=fa.shape==='circle'?a:b,r=c===a?b:a;
  const [x,z]=rotate(c.x-r.x,c.z-r.z,-r.angle);
  return Math.hypot(Math.max(0,Math.abs(x)-r.f.hx),Math.max(0,Math.abs(z)-r.f.hz))<c.f.r+gap;
 }
 const aa=a.angle,bb=b.angle;
 const ax=[Math.cos(aa),Math.sin(aa)],az=[-ax[1],ax[0]],bx=[Math.cos(bb),Math.sin(bb)],bz=[-bx[1],bx[0]];
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1];
 for(const axis of [ax,az,bx,bz]){
  const ar=fa.hx*Math.abs(dot(ax,axis))+fa.hz*Math.abs(dot(az,axis));
  const br=fb.hx*Math.abs(dot(bx,axis))+fb.hz*Math.abs(dot(bz,axis));
  if(Math.abs(dx*axis[0]+dz*axis[1])>=ar+br+gap)return false;
 }
 return true;
}
G.FormaSurfaceSnap=Object.freeze({isSurface,footprint,points,radius,overlaps});
})(typeof window==='undefined'?globalThis:window);
