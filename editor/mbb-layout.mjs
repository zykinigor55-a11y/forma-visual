// Bounding-box snapping is provisional, not manufacturer connector geometry.
export function footprint(width,depth,angle){
  const r=angle*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));
  return {width:width*c+depth*s,depth:width*s+depth*c};
}
export function snapPosition(anchor,next,side,gap=.002){
  if(!anchor||side==='free')return {x:0,z:0};
  const a=footprint(anchor.width,anchor.depth,anchor.angle),b=footprint(next.width,next.depth,next.angle);
  const dx=(a.width+b.width)/2+gap,dz=(a.depth+b.depth)/2+gap;
  return {x:anchor.x+(side==='right'?dx:side==='left'?-dx:0),z:anchor.z+(side==='front'?dz:side==='back'?-dz:0)};
}
export function overlaps(a,b,tolerance=.005){
  const f=footprint(a.width,a.depth,a.angle),g=footprint(b.width,b.depth,b.angle);
  return Math.abs(a.x-b.x)<(f.width+g.width)/2-tolerance&&Math.abs(a.z-b.z)<(f.depth+g.depth)/2-tolerance;
}
