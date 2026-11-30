/* R395: measure real apertures, separately from glazing guesses. Local metres. */
const cache=new WeakMap(),EPS=.002;
const k2=p=>Math.round(p[0]/EPS)+','+Math.round(p[1]/EPS);
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0)/2;
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function bounds(p){return {l:Math.min(...p.map(q=>q[0])),r:Math.max(...p.map(q=>q[0])),b:Math.min(...p.map(q=>q[1])),t:Math.max(...p.map(q=>q[1]))};}
function simplify(p){return p.filter((a,i)=>{const b=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-a[0],c[1]-a[1]];return Math.abs(u[0]*v[1]-u[1]*v[0])>1e-5||u[0]*v[0]+u[1]*v[1]>0;});}
export function boundaryLoops(tris){
 const edges=new Map();for(const t of tris){for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],x=k2(a),y=k2(b);if(x===y)continue;const key=x<y?x+'|'+y:y+'|'+x;const e=edges.get(key);if(e)e.n++;else edges.set(key,{a,b,x,y,n:1});}}
 const adj=new Map(),boundary=[...edges.values()].filter(e=>e.n===1);for(const e of boundary)for(const k of [e.x,e.y]){if(!adj.has(k))adj.set(k,[]);adj.get(k).push(e);}
 const used=new Set(),loops=[];for(const start of boundary){if(used.has(start))continue;const chain=[start.a,start.b];used.add(start);let key=start.y,closed=false,valid=true;for(let i=0;i<boundary.length;i++){if(key===start.x){closed=true;break;}const options=(adj.get(key)||[]).filter(e=>!used.has(e));if(options.length!==1){valid=false;break;}const e=options[0];used.add(e);chain.push(e.x===key?e.b:e.a);key=e.x===key?e.y:e.x;}if(valid&&closed){chain.pop();const p=simplify(chain);if(p.length>=3&&Math.abs(area(p))>.04)loops.push(p);}}
 return loops;
}
export function enclosedHoles(tris){const loops=boundaryLoops(tris);return loops.filter(p=>{const a=Math.abs(area(p));const parent=loops.filter(q=>q!==p&&Math.abs(area(q))>a&&p.every(v=>inside(v,q)));if(parent.length%2!==1)return false;const b=bounds(p);return b.r-b.l>=.25&&b.t-b.b>=.25&&b.r-b.l<=12&&b.t-b.b<=8;});}
export function thresholdNotches(tris){
 const loops=boundaryLoops(tris),result=[];for(const p of loops){const b=bounds(p),span=b.r-b.l;if(span<1.1)continue;
  for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length],e=p[(i+3)%p.length],w=Math.abs(e[0]-a[0]),h=Math.min(c[1],d[1])-b.b;
   if(Math.abs(a[1]-b.b)>.015||Math.abs(e[1]-b.b)>.015||Math.abs(a[0]-c[0])>.025||Math.abs(d[0]-e[0])>.025||Math.abs(c[1]-d[1])>.04||w<.55||w>Math.min(5,span*.85)||h<1.5||h>4.5)continue;
   const center=[(a[0]+e[0])/2,b.b+h*.5];if(inside(center,p))continue;const poly=[a,c,d,e];if(!result.some(x=>Math.abs(bounds(x).l-bounds(poly).l)<.02&&Math.abs(bounds(x).b-bounds(poly).b)<.02))result.push(poly);
  }
 }return result;
}
function frame(T,n){const normal=new T.Vector3(n.x,0,n.z).normalize(),u=new T.Vector3(0,1,0).cross(normal).normalize();return {normal,u};}
function worldContour(T,frame,plane,poly){return poly.map(p=>frame.u.clone().multiplyScalar(p[0]).addScaledVector(frame.normal,plane).add(new T.Vector3(0,p[1],0)));}
function rect(w,h){return [[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];}
function categoryTag(n){return ((n.userData.architecturePart||'')+' '+n.name).toLowerCase();}
export function recognizeOpenings(T,host){
 if(cache.has(host))return cache.get(host);
 host.updateMatrixWorld(true);const inv=new T.Matrix4().copy(host.matrixWorld).invert(),result={openings:[],limited:false};
 const plan=host.userData.facadeSchedule;
 if(plan){for(const [face,items] of Object.entries(plan)){const facade=host.getObjectByName('facade-'+face);if(!facade)continue;for(const o of items){const contour=o.contour||o.custom?.facadeOpening?.contour||rect(o.width,o.height);const vertices=contour.map(p=>host.worldToLocal(facade.localToWorld(new T.Vector3(o.x+p[0],o.bottom+p[1],.102))));result.openings.push({id:o.custom?.id||o.originalSlot||face+':'+o.x,kind:o.kind,confidence:'measured',face,width:o.width,height:o.height,bottom:o.bottom,contour,vertices,center:host.worldToLocal(facade.localToWorld(new T.Vector3(o.x,o.bottom+o.height/2,.102))),partId:o.custom?.id});}}cache.set(host,result);return result;}
 // Imported geometry: closed inner loops on actual vertical wall planes.
 const planes=new Map(),glazing=[];let budget=0;
 host.traverse(n=>{if(!n.isMesh||!n.geometry?.attributes?.position||n.userData.editorOnly||n.userData.exteriorPart||n.userData.selectionProxy||n.userData.recognizedRoof||n.isInstancedMesh||n.isSkinnedMesh||n.userData.roofProfile)return;
 const tag=categoryTag(n),mats=Array.isArray(n.material)?n.material:[n.material],glass=n.userData.formaSurfaceOverride==='window'||/glass|glaz|pane|rooflight|skylight|стекл/i.test(tag)||mats.some(m=>m&&(m.transmission>.2||m.transparent&&m.opacity<.65));
 if(glass){if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();const b=n.geometry.boundingBox?.clone().applyMatrix4(inv.clone().multiply(n.matrixWorld));if(b){const s=b.getSize(new T.Vector3());if(s.y>.25&&Math.max(s.x,s.z)>.25)glazing.push({mesh:n,bounds:b,center:b.getCenter(new T.Vector3())});}return;}
 if(/roof|gutter|downpipe|frame|trim|casing|sill|door|window|foundation|furniture|interior/i.test(tag)||n.userData.formaSurfaceOverride&&n.userData.formaSurfaceOverride!=='facade')return;
 const geo=n.geometry,pos=geo.attributes.position,ix=geo.index,count=ix?ix.count:pos.count;if(budget+count/3>55000){result.limited=true;return;}budget+=count/3;const m=inv.clone().multiply(n.matrixWorld);
 for(let i=0;i+2<count;i+=3){const v=[i,i+1,i+2].map(j=>new T.Vector3().fromBufferAttribute(pos,ix?ix.getX(j):j).applyMatrix4(m)),normal=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));if(normal.lengthSq()<1e-9)continue;normal.normalize();if(Math.abs(normal.y)>.07)continue;const f=frame(T,normal),plane=f.normal.dot(v[0]),key=[Math.round(f.normal.x*100),Math.round(f.normal.z*100),Math.round(plane*100)].join(',');let p=planes.get(key);if(!p){p={f,plane,tris:[],meshes:new Set()};planes.set(key,p);}p.tris.push(v.map(q=>[q.dot(f.u),q.y]));p.meshes.add(n);}
 });
 for(const p of planes.values()){if(p.tris.length<4)continue;for(const item of [...enclosedHoles(p.tris).map(contour=>({contour,door:false})),...thresholdNotches(p.tris).map(contour=>({contour,door:true}))]){const {contour,door}=item;const b=bounds(contour),width=b.r-b.l,height=b.t-b.b,vertices=worldContour(T,p.f,p.plane,contour),center=p.f.u.clone().multiplyScalar((b.l+b.r)/2).addScaledVector(p.f.normal,p.plane).add(new T.Vector3(0,(b.b+b.t)/2,0));
 const match=glazing.find(g=>{const q=g.center.clone().sub(center);return Math.abs(q.dot(p.f.normal))<.6&&Math.abs(q.dot(p.f.u))<width*.55&&Math.abs(q.y)<height*.55;});
 const existing=result.openings.find(o=>Math.abs(o.width-width)<.06&&Math.abs(o.height-height)<.06&&Math.abs(o.center.y-center.y)<.05&&o.center.distanceTo(center)<.65&&Math.abs(o.normal.dot(p.f.normal))>.97);if(existing)continue;
 result.openings.push({id:'hole:'+result.openings.length,kind:door?'door':match?'window':'opening',confidence:'topology',width,height,bottom:b.b,center,vertices,normal:p.f.normal,contour:contour.map(q=>[q[0]-(b.l+b.r)/2,q[1]-b.b]),mesh:match?.mesh,wallMeshes:[...p.meshes]});
 }}
 // Glazing alone is explicitly a candidate, not proof of a cut wall.
 for(const g of glazing){if(result.openings.some(o=>o.mesh===g.mesh))continue;const s=g.bounds.getSize(new T.Vector3()),thin=Math.min(s.x,s.z);if(thin>.45)continue;result.openings.push({id:'glass:'+result.openings.length,kind:'window',confidence:'candidate',width:Math.max(s.x,s.z),height:s.y,bottom:g.bounds.min.y,center:g.center,mesh:g.mesh,bounds:g.bounds});}
 cache.set(host,result);return result;
}
export function findOpening(T,host,hit){const report=recognizeOpenings(T,host);let best=null,d=Infinity;for(const o of report.openings){if(o.mesh===hit.mesh||hit.partId&&o.partId===hit.partId)return o;if(o.vertices?.length&&o.center){const q=o.center.distanceTo(hit.point);if(q<Math.max(o.width,o.height)*.64&&q<d){d=q;best=o;}}}return best;}
export function openingOverlap(a,b,gap=.09){return Math.abs(a.x-b.x)<(a.width+b.width)/2+gap&&a.bottom<b.bottom+b.height+gap&&a.bottom+a.height>b.bottom-gap;}
export function reflowOpening(o,span,bottom,top,others){const a=o.custom?.openingAnchor;if(!a)return o;const next={...o,x:a.u*span/2,bottom:a.floor?bottom:bottom+a.v*(top-bottom)};if(next.x-next.width/2< -span/2+.18||next.x+next.width/2>span/2-.18||next.bottom<bottom-.001||next.bottom+next.height>top-.10||others.some(b=>openingOverlap(next,b)))return null;return next;}
