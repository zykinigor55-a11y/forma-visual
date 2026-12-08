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
 const pos=g.attributes.position,idx=g.index,groups=g.groups.length?g.groups:[{start:0,count:idx?.count||pos.count,materialIndex:0}],attrs=Object.entries(g.attributes).filter(([k,a])=>!['skinIndex','skinWeight'].includes(k)&&a.itemSize<=4);
 const offsets={};let stride=0;for(const [k,a] of attrs){offsets[k]=stride;stride+=a.itemSize}const acc=Object.fromEntries(attrs.map(([k])=>[k,[]])),result=new T.BufferGeometry();
 function vertex(j){const row=[];for(const [k,a] of attrs)for(let q=0;q<a.itemSize;q++)row.push(a[['getX','getY','getZ','getW'][q]](j));return row}
 function emit(v){for(const [k,a] of attrs){const o=offsets[k],p=v.slice(o,o+a.itemSize);if(k==='normal'||k==='tangent'){const l=Math.hypot(p[0],p[1],p[2])||1;for(let i=0;i<3;i++)p[i]/=l;if(k==='tangent')p[3]=p[3]<0?-1:1}acc[k].push(...p)}}
 const x=offsets.position,y=x+1;
 for(const group of groups){const start=acc.position.length/3;for(let k=group.start;k<group.start+group.count;k+=3){let p=[];for(let i=0;i<3;i++)p.push(vertex(idx?idx.getX(k+i):k+i));if(p.every(v=>v[x]<r.x0-EPS)||p.every(v=>v[x]>r.x1+EPS)||p.every(v=>v[y]<r.y0-EPS)||p.every(v=>v[y]>r.y1+EPS))continue;for(const [axis,v,sign] of [[x,r.x0,1],[x,r.x1,-1],[y,r.y0,1],[y,r.y1,-1]]){p=polyclip(p,axis,v,sign);if(p.length<3)break;}for(let i=1;i+1<p.length;i++){emit(p[0]);emit(p[i]);emit(p[i+1])}}if(acc.position.length/3>start)result.addGroup(start,acc.position.length/3-start,group.materialIndex||0);}
 if(!acc.position.length){result.dispose();return null}
 for(const [k,a] of attrs)result.setAttribute(k,new T.Float32BufferAttribute(acc[k],a.itemSize));if(!g.attributes.normal)result.computeVertexNormals();result.userData.wallOwned=true;return result;
}
const RIBS={19:[.026,.039],22:[.035,.012],23:[.035,.012],24:[.035,.012],25:[.035,.012],26:[.035,.012],33:[.042,.016],34:[.048,.012],35:[.065,.017]};
export function ribDefaults(id){return RIBS[id]||null}
function warpRibs(src,p){
 const original=RIBS[src.entry.id];if(!original||!p.ribs)return src;
 const [r,g]=original,nr=p.ribs.width,ng=p.ribs.gap,W=src.size.x,ids=src.entry.id;
 if(!Number.isFinite(nr)||!Number.isFinite(ng)||nr<.01||nr>.2||ng<0||ng>.1||ids===26&&ng<.008)throw Error('Недопустимая ширина рейки или зазор (LED: минимум 8 мм)');
 const factors=[];let used=0;for(let i=0;i<500;i++){let f=ids===25?[.65,1.4,1,1.8][i%4]:1;if(used+r*f>W+EPS)break;factors.push(f);used+=r*f+g}
 if(!factors.length)return src;
 let oldTotal=factors.reduce((a,f)=>a+r*f,0)+g*(factors.length-1),margin=Math.max(0,(W-oldTotal)/2),newTotal=factors.reduce((a,f)=>a+nr*f,0)+ng*(factors.length-1),newW=newTotal+margin*2;
 const xs=[0,margin],ys=[0,margin];let x=margin,y=margin;
 for(let i=0;i<factors.length;i++){x+=r*factors[i];y+=nr*factors[i];xs.push(x);ys.push(y);if(i+1<factors.length){x+=g;y+=ng;xs.push(x);ys.push(y)}}
 xs.push(W);ys.push(newW);
 const map=x=>{let lo=0,hi=xs.length-1;while(lo+1<hi){const m=(lo+hi)>>1;if(xs[m]<=x)lo=m;else hi=m}const d=xs[hi]-xs[lo],k=d>EPS?(ys[hi]-ys[lo])/d:1;return [ys[lo]+(x-xs[lo])*k,Math.max(k,EPS)]};
 const parts=src.parts.map(part=>{const geom=part.g.clone(),pos=geom.attributes.position,n=geom.attributes.normal,t=geom.attributes.tangent;for(let i=0;i<pos.count;i++){const [x,k]=map(pos.getX(i));pos.setX(i,x);if(n){let a=n.getX(i)/k,b=n.getY(i),c=n.getZ(i),l=Math.hypot(a,b,c)||1;n.setXYZ(i,a/l,b/l,c/l)}if(t){let a=t.getX(i)*k,b=t.getY(i),c=t.getZ(i),l=Math.hypot(a,b,c)||1;t.setXYZW(i,a/l,b/l,c/l,t.getW(i))}}geom.computeBoundingBox();geom.userData.wallOwned=true;return {...part,g:geom}});
 const lights=src.lights.map(l=>{let q=l.clone();q.position.x=map(q.position.x)[0];return q}),size=src.size.clone();size.x=newW;
 return {...src,parts,lights,size,warped:true};
}
const isLED=m=>m.emissive&&m.emissive.getHex()!==0;
function ledColor(k){const t=clamp((k-2700)/3800,0,1);return new T.Color().setRGB(1,.58+.42*t,.27+.73*t)}
export function buildPanel(src,p){
 const original=src;src=warpRibs(src,p);const {size,parts}=src,W=p.width,H=p.height,sx=p.ribs?1:p.patternX,sy=p.patternY,sz=p.depth, gap=p.gap||0;
 if(![W,H,sx,sy,sz,gap].every(Number.isFinite)||W<=0||H<=0||sx<=0||sy<=0||sz<=0||gap<0)throw Error('Неверные размеры');
 const tw=size.x*sx,th=size.y*sy,nx=Math.max(1,Math.ceil((W-EPS)/(tw+gap))),ny=Math.max(1,Math.ceil((H-EPS)/(th+gap))),tris=parts.reduce((s,p)=>s+(p.g.index?.count||p.g.attributes.position.count)/3,0);
 if(nx*ny>160||tris*nx*ny>2000000){if(src.warped)src.parts.forEach(p=>p.g.dispose());throw Error('Слишком много геометрии для браузера. Увеличьте масштаб рисунка или разделите стену на участки.');}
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
 if(src.warped){const used=new Set(root.children.filter(o=>o.isMesh).map(o=>o.geometry));src.parts.forEach(p=>{if(!used.has(p.g))p.g.dispose()})}if(!root.children.some(o=>o.isMesh)){disposeBuild(root);throw Error('В выбранном участке нет геометрии')}
 return root;
}
