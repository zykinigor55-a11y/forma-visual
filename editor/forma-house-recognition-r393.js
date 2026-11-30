/* Geometry-first recognition. All calculations are in house-local metres.
 * No source asset is modified; only the editable clone may be separated. */
const cache=new WeakMap(),semanticCache=new WeakMap();
const roofTag=/roof-layer|roof-panel|roof-slope|roof-plane|roof.surface|roof.main|roof.cover$|alpha-standing-seam-roof-with-openings/i;
const excluded=/soffit|underlay|underside|fascia|flashing|verge|apron|rooflight|skylight|window|glass|glazing|gutter|downpipe|snow|ridge|valley|profile|rib|seam-rib|trim|chimney|vent|terrace|deck|balcony|foundation|plinth|floor|vegetation|tree|furniture|перекрыт|окн|стекл/i;
const label=n=>((n.userData.architecturePart||'')+' '+(n.name||'')+' '+(Array.isArray(n.material)?n.material.map(m=>m?.name||'').join(' '):n.material?.name||'')).trim();
const opaque=n=>!(Array.isArray(n.material)?n.material:[n.material]).some(m=>!m||m.transmission>.1||m.transparent&&m.opacity<.85||m.colorWrite===false);
const xyz=p=>[p.x,p.y,p.z];
const key=p=>xyz(p).map(x=>Math.round(x*500)).join(',');
function edgeKey(a,b){const x=key(a),y=key(b);return x<y?x+'|'+y:y+'|'+x;}
function trianglePoint(T,pos,idx,i,m){return new T.Vector3().fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(m);}
function atXZ(t,x,z){const [a,b,c]=t.p,den=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(den)<1e-10)return -Infinity;const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/den,v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/den;return u>=-1e-5&&v>=-1e-5&&u+v<=1.00001?a.y*u+b.y*v+c.y*(1-u-v):-Infinity;}
function boundaries(T,patch){
 const edges=new Map();for(const t of patch.tris)for(let i=0;i<3;i++){const a=t.p[i],b=t.p[(i+1)%3],k=edgeKey(a,b),old=edges.get(k);if(old)old.count++;else edges.set(k,{a:a.clone(),b:b.clone(),center:t.center.clone(),normal:patch.normal.clone(),count:1,patch});}
 const es=[...edges.values()].filter(e=>e.count===1&&e.a.distanceTo(e.b)>.025);
 // Join collinear consecutive segments of triangulated roof perimeters.
 const adj=new Map();for(const e of es)for(const p of [e.a,e.b]){const k=key(p);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(e);}
 const used=new Set(),out=[];for(const e of es){if(used.has(e))continue;used.add(e);let a=e.a.clone(),b=e.b.clone();for(const side of [0,1]){for(let j=0;j<1000;j++){const endpoint=side?b:a,other=side?a:b,dir=endpoint.clone().sub(other).normalize(),next=(adj.get(key(endpoint))||[]).filter(n=>!used.has(n)).find(n=>{const far=key(n.a)===key(endpoint)?n.b:n.a;return far.clone().sub(endpoint).normalize().dot(dir)>.999;});if(!next)break;used.add(next);const far=key(next.a)===key(endpoint)?next.b:next.a;if(side)b=far.clone();else a=far.clone();}}
 if(a.distanceTo(b)<.15)continue;const dir=b.clone().sub(a);dir.y=0;if(dir.lengthSq()<.01)continue;dir.normalize();const mid=a.clone().lerp(b,.5),inside=e.center.clone().sub(mid);inside.y=0;inside.addScaledVector(dir,-inside.dot(dir));if(inside.lengthSq()<1e-8)continue;inside.normalize();const rise=-(e.normal.x*inside.x+e.normal.z*inside.z)/Math.max(.12,e.normal.y);out.push({...e,a,b,inside,rise,flat:Math.abs(a.y-b.y)<.07,kind:'boundary'});
 }return out;
}
function joinEdges(T,edges){
 const used=new Set(),result=[];const lim=Math.min(edges.length,1800);
 for(let i=0;i<lim;i++){const e=edges[i];if(used.has(e))continue;let best=null,bestScore=Infinity;const dir=e.b.clone().sub(e.a);dir.y=0;const len=dir.length();if(len<.15)continue;dir.normalize();
 for(let j=i+1;j<lim;j++){const f=edges[j];if(used.has(f)||e.patch===f.patch||e.normal.dot(f.normal)>.997||e.inside.dot(f.inside)>-.45)continue;
 const fd=f.b.clone().sub(f.a);fd.y=0;const fl=fd.length();if(fl<.15||Math.abs(fd.normalize().dot(dir))<.992)continue;
 const offset=q=>{const d=q.clone().sub(e.a);d.y=0;d.addScaledVector(dir,-d.dot(dir));return d.length();};const tol=e.patch.explicit&&f.patch.explicit?.23:.055;if(Math.max(offset(f.a),offset(f.b))>tol)continue;
 const proj=q=>q.clone().sub(e.a).dot(dir),lo=Math.max(0,Math.min(proj(f.a),proj(f.b))),hi=Math.min(len,Math.max(proj(f.a),proj(f.b)));if(hi-lo<.65*Math.min(len,fl)||hi-lo<.15)continue;
 const sample=(edge,t)=>{const x=proj(edge.a),y=proj(edge.b);return edge.a.clone().lerp(edge.b,Math.max(0,Math.min(1,(t-x)/(y-x))));};
 const ea=sample(e,lo),eb=sample(e,hi),fa=sample(f,lo),fb=sample(f,hi),gap=Math.max(Math.abs(ea.y-fa.y),Math.abs(eb.y-fb.y));if(gap>(e.patch.explicit&&f.patch.explicit?.30:.08))continue;
 const kind=e.rise<-.06&&f.rise<-.06?'ridge':e.rise>.06&&f.rise>.06?'valley':null;if(!kind)continue;const score=gap+offset(f.a)+offset(f.b);if(score<bestScore){bestScore=score;best={f,a:ea.lerp(fa,.5),b:eb.lerp(fb,.5),kind};}}
 if(best){used.add(e);used.add(best.f);result.push({...e,a:best.a,b:best.b,kind:best.kind,low:false,high:best.kind==='ridge',sloped:Math.abs(best.a.y-best.b.y)>.07,confidence:'high'});}
 }
 for(const e of edges){if(used.has(e))continue;const kind=e.flat&&e.rise>.06?'eave':Math.abs(e.rise)<.06&&!e.flat?'verge':e.flat&&Math.abs(e.rise)<.06?'flat-edge':e.flat&&e.rise<-.06?'unpaired-top':'verge';result.push({...e,kind,low:kind==='eave',high:false,sloped:!e.flat,confidence:kind==='unpaired-top'?'low':'medium'});}return result;
}
export function recognizeHouse(T,host){
 if(cache.has(host))return cache.get(host);
 host.updateMatrixWorld(true);const inv=new T.Matrix4().copy(host.matrixWorld).invert(),nodes=[],all=[],patchMap=new Map(),bounds=new T.Box3(),imported=host.userData.archStyle==='custom-glb';let total=0,limited=false,hasTaggedRoof=false;
 host.traverse(n=>{if(n.isMesh&&(n.userData.formaSurfaceOverride==='roof'||roofTag.test(label(n)))&&!excluded.test(label(n).replace('alpha-standing-seam-roof-with-openings','roof-layer')))hasTaggedRoof=true;});
 host.traverse(n=>{if(!n.isMesh||!n.geometry?.attributes?.position||n.userData.editorOnly||n.userData.exteriorPart||n.userData.selectionProxy||n.isInstancedMesh||n.isSkinnedMesh||!opaque(n))return;const tag=label(n),manual=n.userData.formaSurfaceOverride;if(manual&&manual!=='roof')return;const explicit=manual==='roof'||roofTag.test(tag)&&!excluded.test(tag.replace('alpha-standing-seam-roof-with-openings','roof-layer'));if(!explicit&&excluded.test(tag))return;if(!imported&&hasTaggedRoof&&!explicit)return;if(!imported&&!explicit&&/wall|facade|cladding|door|window|interior|beam|post/i.test(tag))return;const pos=n.geometry.attributes.position,ix=n.geometry.index,count=ix?ix.count:pos.count;if(total+count/3>45000){limited=true;return;}total+=count/3;const m=inv.clone().multiply(n.matrixWorld),record={n,explicit,triCount:count/3,roofTris:new Set(),wallArea:0};nodes.push(record);
 for(let i=0;i+2<count;i+=3){const p=[trianglePoint(T,pos,ix,i,m),trianglePoint(T,pos,ix,i+1,m),trianglePoint(T,pos,ix,i+2,m)];for(const q of p)bounds.expandByPoint(q);const normal=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])),area=normal.length()/2;if(area<1e-7)continue;normal.normalize();if(Math.abs(normal.y)<.18){record.wallArea+=area;continue;}if(normal.y<0)normal.negate();const center=p[0].clone().add(p[1]).add(p[2]).multiplyScalar(1/3),t={p,normal,area,center,index:i/3,record};all.push(t);
 const k=[Math.round(normal.x*45),Math.round(normal.y*45),Math.round(normal.z*45),Math.round(normal.dot(center)*35),explicit?'E':'G'].join(',');let patch=patchMap.get(k);if(!patch){patch={normal:normal.clone(),tris:[],area:0,explicit,highest:-Infinity};patchMap.set(k,patch);}patch.tris.push(t);patch.area+=area;patch.highest=Math.max(patch.highest,...p.map(q=>q.y));}
 });
 const size=bounds.getSize(new T.Vector3()),height=Math.max(.1,size.y),footprint=Math.max(1,size.x*size.z),cell=Math.max(.3,Math.max(size.x,size.z)/38),grid=new Map();
 // Index projected triangles for sky-exposure testing, including ceilings and undersides.
 const bucket=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);for(const t of all){const xs=t.p.map(q=>q.x),zs=t.p.map(q=>q.z),x0=Math.floor(Math.min(...xs)/cell),x1=Math.floor(Math.max(...xs)/cell),z0=Math.floor(Math.min(...zs)/cell),z1=Math.floor(Math.max(...zs)/cell);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t);}}
 const patches=[];for(const p of patchMap.values()){if(!p.explicit&&(limited||p.area<Math.max(.45,footprint*.009)||p.highest<bounds.min.y+height*(p.normal.y>.97?.73:.43)))continue;
 const samples=p.tris.length<=12?p.tris:p.tris.filter((_,i)=>i%Math.ceil(p.tris.length/12)===0);let visible=0;for(const t of samples){const c=t.center,above=(grid.get(bucket(c.x,c.z))||[]).some(q=>q!==t&&atXZ(q,c.x,c.z)>c.y+(p.explicit?.035:.055));if(!above)visible++;}
 if(!p.explicit&&visible<Math.ceil(samples.length*.65))continue;if(p.explicit&&visible===0&&!p.tris.some(t=>t.record.n.userData.formaSurfaceOverride==='roof'))continue;
 // Only upper exposed triangles; use original winding to exclude the underside.
 p.tris=p.tris.filter(t=>{if(t.record.explicit)return true;const c=t.center;return !(grid.get(bucket(c.x,c.z))||[]).some(q=>q!==t&&atXZ(q,c.x,c.z)>c.y+.055);});
 if(!p.tris.length)continue;patches.push(p);for(const t of p.tris)t.record.roofTris.add(t.index);
 }
 const edges=joinEdges(T,patches.flatMap(p=>boundaries(T,p)));const result={patches,edges,nodes,limited,bounds,roofMeshes:[],facades:nodes.filter(n=>n.wallArea>.6).length};
 for(const r of nodes){if(r.explicit&&r.roofTris.size&&!Array.isArray(r.n.material))result.roofMeshes.push(r.n);else if(r.roofTris.size===r.triCount&&r.triCount>0&&!Array.isArray(r.n.material))result.roofMeshes.push(r.n);}
 cache.set(host,result);return result;
}
export function prepareRecognizedRoof(T,host,data){
 const result=recognizeHouse(T,host);
 if(host.userData.archStyle!=='custom-glb'||result.limited)return result;
 const protectedIds=new Set([...(Object.keys(data?.finishes||{})),...(data?.parts||[]).map(p=>p.importWall?.meshId).filter(x=>x!=null)]);
 for(const r of result.nodes){const n=r.n,g=n.geometry,id=n.userData.extMeshId,multi=Array.isArray(n.material);if(!r.roofTris.size||protectedIds.has(id)||n.isSkinnedMesh||n.isInstancedMesh||Object.keys(g.morphAttributes||{}).length||id==null)continue;
 const matAt=i=>multi?g.groups.find(q=>i*3>=q.start&&i*3+2<q.start+q.count)?.materialIndex:0;
 if(multi){let valid=true;for(let i=0;i<r.triCount;i++){const m=matAt(i);if(m==null||!n.material[m]){valid=false;break;}}if(!valid)continue;}
 const planes=[];for(const p of result.patches){const byMat=new Map();for(const t of p.tris){if(t.record!==r)continue;const m=matAt(t.index);if(!byMat.has(m))byMat.set(m,[]);byMat.get(m).push(t.index);}for(const [mat,tris] of byMat)planes.push({p,tris,mat});}planes.sort((a,b)=>a.tris[0]-b.tris[0]);
 if(!multi&&planes.length===1&&result.roofMeshes.includes(n))continue;
 const rest=[],idx=g.index,indices=tris=>tris.flatMap(i=>[0,1,2].map(j=>idx?idx.getX(i*3+j):i*3+j));
 for(let i=0;i<r.triCount;i++)if(!r.roofTris.has(i))rest.push(i);
 if(!planes.length)continue;const originalPlane=rest.length?null:planes.shift(),baseTris=originalPlane?originalPlane.tris:rest;
 if(!baseTris.length)continue;
 const subset=(tris,preserveGroups=false)=>{const geo=g.clone();geo.clearGroups();geo.setIndex(indices(tris));geo.setDrawRange(0,Infinity);
 if(preserveGroups){let last=-1,start=0;for(let j=0;j<tris.length;j++){const m=matAt(tris[j]);if(m!==last){if(last>=0)geo.addGroup(start,j*3-start,last);last=m;start=j*3;}}if(last>=0)geo.addGroup(start,tris.length*3-start,last);}
 // Compact the used vertices: bounds and picking must not include removed faces.
 const compact=geo.toNonIndexed();geo.dispose();compact.computeBoundingBox();compact.computeBoundingSphere();return compact;};
 const originalMaterial=n.material;
 const children=planes.map(({tris,mat})=>{const child=new T.Mesh(subset(tris), (multi?originalMaterial[mat]:originalMaterial).clone());child.name='FORMA recognized roof';child.userData={architecturePart:'roof-layer',extMeshId:'roof:'+id+':'+tris[0],recognizedRoof:true};child.castShadow=n.castShadow;child.receiveShadow=n.receiveShadow;return child;});
 n.geometry=subset(baseTris,multi&&!originalPlane);g.dispose();result.roofMeshes=result.roofMeshes.filter(x=>x!==n);
 if(originalPlane){if(multi)n.material=originalMaterial[originalPlane.mat].clone();n.userData.recognizedRoof=true;n.userData.extMeshId='roof:'+id+':'+originalPlane.tris[0];result.roofMeshes.push(n);}
 for(const child of children){n.add(child);result.roofMeshes.push(child);}
 }
 return result;
}
export function recognizedCategory(T,host,mesh,point,normal,base){
 if(mesh.userData.exteriorPart)return base;if(mesh.userData.formaSurfaceOverride)return mesh.userData.formaSurfaceOverride;
 const a=recognizeHouse(T,host);if((a.roofMeshes.includes(mesh)||mesh.userData.recognizedRoof)&&normal.y>.18)return 'roof';
 if(base==='window'||base==='base'||base==='soffit')return base;
 const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];if(Math.abs(normal.y)<.2&&mats.some(m=>m&&(m.transmission>.25||m.transparent&&m.opacity<.55)))return 'window';
 if(normal.y>.18){for(const p of a.patches){if(Math.abs(p.normal.dot(point)-p.normal.dot(p.tris[0].center))>.055)continue;for(const t of p.tris){if(t.record.n!==mesh)continue;if(Math.abs(atXZ(t,point.x,point.z)-point.y)<.055)return 'roof';}}}
 if(Math.abs(normal.y)<.18&&base==='unknown')return 'facade';
 return base;
}

/** Structural semantics from mesh bounds, semantic tags and material hints.
 * Inferred regions remain candidates, not guaranteed structural openings. */
export function recognizeArchitecture(T,host){
 if(semanticCache.has(host))return semanticCache.get(host);
 const roof=recognizeHouse(T,host),surfaces=[],openings=[],categories={},inv=new T.Matrix4().copy(host.matrixWorld).invert(),whole=new T.Box3().setFromObject(host).applyMatrix4(inv),size=whole.getSize(new T.Vector3());
 host.traverse(n=>{if(!n.isMesh||!n.geometry||n.userData.editorOnly||n.userData.exteriorPart||n.userData.selectionProxy||n.userData.formaWeatherPreview||n.userData.roofProfile||n.isInstancedMesh)return;
  if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();if(!n.geometry.boundingBox)return;
  const bounds=n.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(n.matrixWorld)),s=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3()),tag=label(n),manual=n.userData.formaSurfaceOverride;
  if(s.length()<.035)return;
  let kind=manual||'',confidence=manual?'manual':'tag';
  if(!kind){if(roof.roofMeshes.includes(n))kind='roof';else if(/rooflight|skylight|window|glaz|glass|окн|витраж|стекл/i.test(tag))kind='window';else if(/door|двер/i.test(tag))kind='door';else if(/foundation|plinth|цокол|фундамент/i.test(tag))kind='base';else if(/soffit|подшив/i.test(tag))kind='soffit';else if(/terrace|deck|balcony|террас|балкон/i.test(tag))kind='terrace';else if(/column|pillar|колонн/i.test(tag))kind='column';else if(/wall|facade|cladding|фасад|стен/i.test(tag))kind='facade';}
  if(!kind){confidence='candidate';const thin=Math.min(s.x,s.z),span=Math.max(s.x,s.z);if(!opaque(n)&&s.y>.35&&span>.35&&thin<.35)kind='window';else if(s.y>.7&&span>.7&&thin<.35)kind='facade';else if(s.y>1.4&&span<.65&&s.y>span*3)kind='column';else if(s.y<.5&&span>1.1&&c.y<whole.min.y+Math.max(.65,size.y*.1))kind='base';}
  if(!kind)return;categories[kind]=(categories[kind]||0)+1;surfaces.push({mesh:n,kind,confidence,bounds});if(kind==='window'||kind==='door')openings.push({kind,confidence,mesh:n,bounds,width:Math.max(s.x,s.z),height:s.y});
 });const result={...roof,surfaces,openings,categories};semanticCache.set(host,result);return result;
}
export function makeEdgeAnchor(T,host,edge){
 const b=recognizeHouse(T,host).bounds,s=b.getSize(new T.Vector3());const norm=v=>[(v.x-b.min.x)/Math.max(.001,s.x),(v.y-b.min.y)/Math.max(.001,s.y),(v.z-b.min.z)/Math.max(.001,s.z)];
 return {type:'edge',kind:edge.kind,a:norm(edge.a),b:norm(edge.b),normal:edge.normal.toArray()};
}
export function resolveEdgeAnchor(T,host,anchor){
 const r=recognizeHouse(T,host),b=r.bounds,s=b.getSize(new T.Vector3());const den=v=>new T.Vector3(b.min.x+v[0]*s.x,b.min.y+v[1]*s.y,b.min.z+v[2]*s.z),a=den(anchor.a),z=den(anchor.b);let best=null,cost=Infinity;
 for(const e of r.edges){if(e.kind!==anchor.kind)continue;const normal=new T.Vector3().fromArray(anchor.normal);if(e.normal.dot(normal)<.45)continue;const direct=e.a.distanceTo(a)+e.b.distanceTo(z),reverse=e.b.distanceTo(a)+e.a.distanceTo(z),d=Math.min(direct,reverse);if(d<cost){cost=d;best=e;}}
 return cost<Math.max(.35,s.length()*.28)?best:null;
}
export function makeRoofPointAnchor(T,host,point,normal){
 const r=recognizeHouse(T,host);let best=null,dist=Infinity;
 for(const patch of r.patches){if(patch.normal.dot(normal)<.75)continue;for(const t of patch.tris){const y=atXZ(t,point.x,point.z),d=Math.abs(y-point.y);if(d<dist){dist=d;best=t;}}}
 if(!best||dist>.16)return null;const b=r.bounds,s=b.getSize(new T.Vector3());return {type:'roofPoint',x:(point.x-b.min.x)/Math.max(.001,s.x),z:(point.z-b.min.z)/Math.max(.001,s.z),y:(point.y-b.min.y)/Math.max(.001,s.y),normal:normal.toArray()};
}
export function resolveRoofPointAnchor(T,host,a){
 const r=recognizeHouse(T,host),b=r.bounds,s=b.getSize(new T.Vector3()),x=b.min.x+a.x*s.x,z=b.min.z+a.z*s.z,target=b.min.y+a.y*s.y,n=new T.Vector3().fromArray(a.normal);let best=null,d=Infinity;
 for(const patch of r.patches){if(patch.normal.dot(n)<.55)continue;for(const t of patch.tris){const y=atXZ(t,x,z),cost=Math.abs(y-target);if(Number.isFinite(y)&&cost<d){d=cost;best={position:[x,y,z],surfaceNormal:patch.normal.toArray()};}}}return best;
}

export function invalidateRecognition(host){cache.delete(host);semanticCache.delete(host);}
