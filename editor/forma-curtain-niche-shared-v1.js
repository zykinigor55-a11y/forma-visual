// Shared CURTAIN006 niche calculation; values in metres.
export function fitCurtainNiche(q,{sillProjection=0,left=2,right=2}={}){
 const z0=-.022,sheerStart=Math.max(sillProjection+.012,q.wallOffset),sheerDepth=.049*q.sheerDepth,outerStart=sheerStart+sheerDepth+.016,outerDepth=.074*q.outerDepth;
 const width=Math.max(q.nicheWidth,outerStart+outerDepth+.038-z0),half=(q.width+.06)/2;
 const offset=Math.min(right-half,Math.max(half-left,q.sideOffset));
 return {width,z0,z1:z0+width,half,offset,sheerStart,sheerDepth,outerStart,outerDepth};
}
