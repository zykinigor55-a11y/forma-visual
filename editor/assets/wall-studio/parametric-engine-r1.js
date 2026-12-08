import * as T from 'https://esm.sh/three@0.180.0';
import {GLTFLoader} from 'https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader.js';
import {GLTFExporter} from 'https://esm.sh/three@0.180.0/examples/jsm/exporters/GLTFExporter.js';
export {T,GLTFExporter};
const EPS=1e-6,base=new URL('./',import.meta.url),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export async function loadPanel(entry){
 const root=(await new GLTFLoader().loadAsync(new URL(entry.model,base).href)).scene;
 root.updateMatrixWorld(true);
 let size=new T.Box3().setFromObject(root).getSize(new T.Vector3()),rot=new T.Matrix4();
 if(size.y<Math.min(size.x,size.z))rot.makeRotationX(Math.PI/2);
 else if(size.x<Math.min(size.y,size.z))rot.makeRotationY(-Math.PI/2);
 const parts=[],lights=[],bounds=new T.Box3(),mats=new Map();
 root.traverse(o=>{if(o.isMesh){let g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(rot,o.matrixWorld));g.computeBoundingBox();bounds.union(g.boundingBox);let ms=[].concat(o.material).map(m=>{if(!mats.has(m))mats.set(m,m.clone());return mats.get(m)});parts.push({g,m:Array.isArray(o.material)?ms:ms[0],name:o.name});}else if(o.isLight){let q=o.clone();q.position.setFromMatrixPosition(o.matrixWorld).applyMatrix4(rot);lights.push(q);}});
 if(bounds.isEmpty())throw Error('GLB не содержит геометрию');
 size=bounds.getSize(new T.Vector3());
 for(const p of parts){p.g.translate(-bounds.min.x,-bounds.min.y,-bounds.min.z);p.g.computeBoundingBox();}
 for(const l of lights)l.position.sub(bounds.min);
 return {parts,lights,size,mats:[...mats.values()],entry};
}
export function disposePanel(src){if(!src)return;const maps=new Set();for(const p of src.parts)p.g.dispose();for(const m of src.mats){for(const v of Object.values(m))if(v?.isTexture)maps.add(v);m.dispose()}for(const t of maps)t.dispose()}
export function disposeBuild(g){if(!g)return;const geos=new Set(),mats=new Set();g.traverse(o=>{if(o.isMesh){if(o.geometry.userData.wallOwned)geos.add(o.geometry);for(const m of [].concat(o.material))mats.add(m)}});geos.forEach(x=>x.dispose());mats.forEach(x=>x.dispose())}
function minus(r,h){let a=Math.max(r.x0,h.x0),b=Math.min(r.x1,h.x1),c=Math.max(r.y0,h.y0),d=Math.min(r.y1,h.y1);if(b-a<EPS||d-c<EPS)return [r];return [{x0:r.x0,x1:a,y0:r.y0,y1:r.y1},{x0:b,x1:r.x1,y0:r.y0,y1:r.y1},{x0:a,x1:b,y0:r.y0,y1:c},{x0:a,x1:b,y0:d,y1:r.y1}].filter(p=>p.x1-p.x0>EPS&&p.y1-p.y0>EPS)}
function polyclip(poly,axis,v,sign){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-v)*sign,db=(b[axis]-v)*sign;if(da>=-EPS)out.push(a);if((da>=-EPS)!==(db>=-EPS)){const t=clamp(da/(da-db),0,1);out.push(a.map((x,j)=>x+(b[j]-x)*t))}}return out;}
function cut(g,r){
 const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,idx=g.index,groups=g.groups.length?g.groups:[{start:0,count:idx?.count||pos.count,materialIndex:0}],out=[],norm=[],tex=[],result=new T.BufferGeometry();
 for(const group of groups){const start=out.length/3;for(let k=group.start;k<group.start+group.count;k+=3){let p=[];for(let i=0;i<3;i++){let j=idx?idx.getX(k+i):k+i;p.push([pos.getX(j),pos.getY(j),pos.getZ(j),n?n.getX(j):0,n?n.getY(j):0,n?n.getZ(j):1,uv?uv.getX(j):0,uv?uv.getY(j):0])}if(p.every(v=>v[0]<r.x0-EPS)||p.every(v=>v[0]>r.x1+EPS)||p.every(v=>v[1]<r.y0-EPS)||p.every(v=>v[1]>r.y1+EPS))continue;for(const [axis,v,sign] of [[0,r.x0,1],[0,r.x1,-1],[1,r.y0,1],[1,r.y1,-1]]){p=polyclip(p,axis,v,sign);if(p.length<3)break;}for(let i=1;i+1<p.length;i++){for(const v of [p[0],p[i],p[i+1]]){out.push(v[0],v[1],v[2]);let l=Math.hypot(v[3],v[4],v[5])||1;norm.push(v[3]/l,v[4]/l,v[5]/l);tex.push(v[6],v[7])}}}if(out.length/3>start)result.addGroup(start,out.length/3-start,group.materialIndex||0);}
 if(!out.length){result.dispose();return null}
 result.setAttribute('position',new T.Float32BufferAttribute(out,3));result.setAttribute('normal',new T.Float32BufferAttribute(norm,3));if(uv)result.setAttribute('uv',new T.Float32BufferAttribute(tex,2));if(!n)result.computeVertexNormals();result.userData.wallOwned=true;return result;
}
const isLED=m=>m.emissive&&m.emissive.getHex()!==0;
function ledColor(k){const t=clamp((k-2700)/3800,0,1);return new T.Color().setRGB(1,.58+.42*t,.27+.73*t)}
export function buildPanel(src,p){
 const {size,parts}=src,W=p.width,H=p.height,sx=p.patternX,sy=p.patternY,sz=p.depth, gap=p.gap||0;
 if(![W,H,sx,sy,sz,gap].every(Number.isFinite)||W<=0||H<=0||sx<=0||sy<=0||sz<=0||gap<0)throw Error('Неверные размеры');
 const tw=size.x*sx,th=size.y*sy,nx=Math.max(1,Math.ceil((W-EPS)/(tw+gap))),ny=Math.max(1,Math.ceil((H-EPS)/(th+gap))),tris=parts.reduce((s,p)=>s+(p.g.index?.count||p.g.attributes.position.count)/3,0);
 if(nx*ny>160||tris*nx*ny>2000000)throw Error('Слишком много геометрии для браузера. Увеличьте масштаб рисунка или разделите стену на участки.');
 const root=new T.Group();root.name='FORMA '+src.entry.title;root.userData={formaWallPanel:src.entry.id,parameters:{...p}};
 const mm=new Map(), tint=new T.Color(p.tint||'#ffffff'),led=ledColor(p.kelvin||3000);
 function mat(m){if(mm.has(m))return mm.get(m);let n=m.clone();if(isLED(n)){n.emissiveIntensity=m.emissiveIntensity*(p.led??1);if(p.kelvin)n.emissive.copy(led)}else if(n.color)n.color.multiply(tint);mm.set(m,n);return n}
 const regions=(p.holes||[]).reduce((a,h)=>a.flatMap(r=>minus(r,h)),[{x0:0,x1:W,y0:0,y1:H}]);
 for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){
 const x=ix*(tw+gap),y=iy*(th+gap),rects=regions.map(r=>({x0:Math.max(0,(r.x0-x)/sx),x1:Math.min(size.x,(r.x1-x)/sx),y0:Math.max(0,(r.y0-y)/sy),y1:Math.min(size.y,(r.y1-y)/sy)})).filter(r=>r.x1-r.x0>EPS&&r.y1-r.y0>EPS);
 if(!rects.length)continue;
 for(const r of rects)for(const part of parts){const b=part.g.boundingBox;if(b.max.x<r.x0||b.min.x>r.x1||b.max.y<r.y0||b.min.y>r.y1)continue;const full=b.min.x>=r.x0-EPS&&b.max.x<=r.x1+EPS&&b.min.y>=r.y0-EPS&&b.max.y<=r.y1+EPS;
 const g=full?part.g:cut(part.g,r);if(!g)continue;const m=new T.Mesh(g,Array.isArray(part.m)?part.m.map(mat):mat(part.m));m.name=part.name;m.position.set(x-W/2,y,0);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;root.add(m)}
 for(const l of src.lights){const lx=x+l.position.x*sx,ly=y+l.position.y*sy;if(!regions.some(r=>lx>=r.x0&&lx<=r.x1&&ly>=r.y0&&ly<=r.y1))continue;const q=l.clone();q.position.set(lx-W/2,ly,l.position.z*sz);q.intensity=l.intensity*(p.led??1);if(p.kelvin)q.color.copy(led);root.add(q)}
 }
 if(!root.children.some(o=>o.isMesh)){disposeBuild(root);throw Error('В выбранном участке нет геометрии')}
 return root;
}
