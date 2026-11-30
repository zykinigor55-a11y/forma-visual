/* P48 — geometric fills use the same polygon model in 2D and 3D. */
export function fillShapePoints(shape,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 if(shape==='circle'){const r=Math.hypot(dx,dy);return r>=.2?Array.from({length:48},(_,i)=>({x:a.x+r*Math.cos(i*Math.PI/24),y:a.y+r*Math.sin(i*Math.PI/24)})):[];}
 const w=shape==='square'?Math.max(Math.abs(dx),Math.abs(dy)):Math.abs(dx),h=shape==='square'?w:Math.abs(dy);
 if(w<.4||h<.4)return [];const x=a.x+Math.sign(dx||1)*w,y=a.y+Math.sign(dy||1)*h;
 return [{x:a.x,y:a.y},{x,y:a.y},{x,y},{x:a.x,y}];
}
export function fillShapeDimensions(o){const p=o.points||[],center={x:p.reduce((n,v)=>n+v.x,0)/Math.max(1,p.length),y:p.reduce((n,v)=>n+v.y,0)/Math.max(1,p.length)};if(o.fillShape==='circle'){const diameter=p.length?2*Math.hypot(p[0].x-center.x,p[0].y-center.y):0;return {center,width:diameter,height:diameter,angle:0};}if(p.length!==4)return null;return {center,width:Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y),height:Math.hypot(p[2].x-p[1].x,p[2].y-p[1].y),angle:Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x)};}
export function resizeFillShape(o,width,height,angle){const g=fillShapeDimensions(o);if(!g)return [];const c=g.center;if(o.fillShape==='circle')return fillShapePoints('circle',c,{x:c.x+width/2,y:c.y});const h=o.fillShape==='square'?width:height;return [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>({x:c.x+x*width*Math.cos(angle)-y*h*Math.sin(angle),y:c.y+x*width*Math.sin(angle)+y*h*Math.cos(angle)}));}
