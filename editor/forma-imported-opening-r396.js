import {recognizeOpenings} from './forma-openings-r395.js?v=R396';
import {normalizeContour,classifyContour} from './forma-windows-v5.js?v=5';
const sourceCache=new WeakMap();
const apertureTag=/window|door|glaz|glass|pane|sash|mullion|casement|architrave|casing|sill|окн|двер|витраж|стекл/i;
const forbidden=/wall|facade|roof|foundation|floor|terrain|column|beam|ceiling|стен|кровл|фундамент/i;
function tag(n){return (n.name||'')+' '+(n.userData.architecturePart||'');}
function sourceTagged(n,host){for(let p=n;p&&p!==host;p=p.parent){const s=tag(p);if(apertureTag.test(s)&&!forbidden.test(s))return true;}const mats=Array.isArray(n.material)?n.material:[n.material];return n.userData.formaSurfaceOverride==='window'||n.userData.formaSurfaceOverride==='door'||mats.some(m=>m&&(m.transmission>.25||m.transparent&&m.opacity<.6));}
function region(T,host,o){
 const n=o.normal.clone().normalize(),u=new T.Vector3(0,1,0).cross(n).normalize(),plane=o.center.dot(n),cx=o.center.dot(u),y=o.bottom,inv=new T.Matrix4().copy(host.matrixWorld).invert();
 return {n,u,plane,cx,y,inv};
}
function meshBox(T,n,f){const pos=n.geometry?.attributes?.position,ix=n.geometry?.index;if(!pos)return null;const mat=f.inv.clone().multiply(n.matrixWorld),count=ix?ix.count:pos.count;if(count>240000)return null;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],v=new T.Vector3();for(let i=0;i<count;i++){v.fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(mat);const q=[v.dot(f.u)-f.cx,v.y-f.y,v.dot(f.n)-f.plane];for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],q[j]);hi[j]=Math.max(hi[j],q[j]);}}return {lo,hi};}
function sourceCandidates(T,host,o){if(sourceCache.has(o))return sourceCache.get(o);const f=region(T,host,o),ids=[],ambiguous=[];host.updateMatrixWorld(true);const walls=new Set(o.wallMeshes||[]);
 host.traverse(n=>{if(!n.isMesh||!n.geometry||n.userData.editorOnly||n.userData.exteriorPart||n.userData.selectionProxy||n.userData.roofProfile||walls.has(n)||n.userData.recognizedRoof)return;
  const b=meshBox(T,n,f);if(!b){if(sourceTagged(n,host))ambiguous.push(n.name||String(n.userData.extMeshId));return;}const {lo,hi}=b,w=o.width/2,h=o.height;
  if(hi[0]<-w+.025||lo[0]>w-.025||hi[1]<.025||lo[1]>h-.025||hi[2]<-.55||lo[2]>.24)return;
  const within=lo[0]>=-w-.18&&hi[0]<=w+.18&&lo[1]>=-.18&&hi[1]<=h+.18&&lo[2]>=-.65&&hi[2]<=.30;
  if(within&&sourceTagged(n,host)&&n.userData.extMeshId!=null&&!n.isSkinnedMesh&&!n.isInstancedMesh)ids.push(String(n.userData.extMeshId));
  else if(within||sourceTagged(n,host))ambiguous.push(n.name||String(n.userData.extMeshId));
 });const result={ids:[...new Set(ids)].sort(),ambiguous};sourceCache.set(o,result);return result;}
export function importedOpeningOptions(T,host){return recognizeOpenings(T,host).openings.filter(o=>o.confidence==='topology'&&o.normal&&o.contour);}
function sameIds(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i]);}
function measure(T,host,o,part){const f=region(T,host,o);let contour;try{contour=normalizeContour(o.contour);}catch{return {error:'Контур невыпуклый или слишком сложный. Исходная модель сохранена.'};}if(part.kind==='door'&&classifyContour(contour)!=='rectangle')return {error:'Дверь поддерживается только в прямоугольном проёме.'};if(part.kind==='door'&&(o.height<1.5||o.width<.55||o.height>4.5||o.width>5))return {error:'Размер существующего отверстия не подходит для двери.'};
 const source=sourceCandidates(T,host,o);if(source.ambiguous.length)return {error:'Не удалось безопасно отделить исходное заполнение проёма: '+source.ambiguous.slice(0,3).join(', ')+'.'};
 if(o.mesh&&!source.ids.includes(String(o.mesh.userData.extMeshId)))return {error:'Стекло не удалось отделить от исходной геометрии.'};
 const position=f.u.clone().multiplyScalar(f.cx).addScaledVector(f.n,f.plane-.045);position.y=o.bottom;const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(f.u,new T.Vector3(0,1,0),f.n));
 return {position:position.toArray(),quaternion:q.toArray(),width:o.width,height:o.height,contour,sourceIds:source.ids,center:o.center.toArray(),normal:f.n.toArray(),openingKind:o.kind};
}
export function prepareExistingImportedOpening(T,host,part,hit,selectedId){
 const options=importedOpeningOptions(T,host);let o=selectedId?options.find(x=>x.id===selectedId):null;
 if(!o&&hit?.mesh){const candidates=options.filter(x=>x.mesh===hit.mesh||sourceTagged(hit.mesh,host)&&x.center.distanceTo(hit.point)<Math.max(x.width,x.height)*.72);candidates.sort((a,b)=>a.center.distanceTo(hit.point)-b.center.distanceTo(hit.point));o=candidates[0];}
 if(!o)return {error:'Не найден подтверждённый контур проёма. Выберите его в списке распознанных отверстий.'};
 const m=measure(T,host,o,part);if(m.error)return m;if(!selectedId&&hit?.mesh&&!m.sourceIds.includes(String(hit.mesh.userData.extMeshId)))return {error:'Выбранная сетка не принадлежит изолированному заполнению проёма.'};
 return {position:m.position,quaternion:m.quaternion,window:{...part.window,width:m.width,height:m.height,shape:classifyContour(m.contour),contour:m.contour},importExisting:{center:m.center,normal:m.normal,width:m.width,height:m.height,sourceIds:m.sourceIds,openingKind:m.openingKind,scale:host.userData.importFit?.scale||1}};
}
export function resolveExistingImportedOpening(T,host,part){
 const a=part.importExisting;if(!a)return null;const ratio=a.scale?(host.userData.importFit?.scale||1)/a.scale:1;if(!Number.isFinite(ratio)||ratio<=0)return null;const center=new T.Vector3().fromArray(a.center).multiplyScalar(ratio),normal=new T.Vector3().fromArray(a.normal);
 const options=importedOpeningOptions(T,host).filter(o=>o.center.distanceTo(center)<.055&&o.normal.dot(normal)>.97&&Math.abs(o.width-a.width*ratio)<.025&&Math.abs(o.height-a.height*ratio)<.025);if(options.length!==1)return null;
 const m=measure(T,host,options[0],part);if(m.error||!sameIds(m.sourceIds,a.sourceIds))return null;
 return {...part,position:m.position,quaternion:m.quaternion,window:{...part.window,width:m.width,height:m.height,shape:classifyContour(m.contour),contour:m.contour},sourceIds:m.sourceIds};
}
