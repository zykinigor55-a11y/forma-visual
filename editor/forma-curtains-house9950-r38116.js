import {buildHouseCurtains006 as baseCurtains} from './forma-curtains-bedroom-r3883.js?v=3883';
import {fabricMaps} from './forma-curtain006-fabrics.js?v=9-mime';
// R38.116: use the actual catalogue mesh rather than synthesizing regular sine folds.
let cornerSourcePromise=null;
export function mapCatalogueVertex(x,y,z,u,box,tile,tiles,length,height){
 const q=Math.max(0,Math.min(1,u)),physical=(x-box.min.x)/(box.max.x-box.min.x);
 // Preserve the model's real fold spacing but anchor both fabric edges exactly to the seam.
 const edgeBlend=Math.min(1,q/.10,(1-q)/.10);
 const along=Math.max(0,Math.min(1,q+(physical-q)*edgeBlend));
 const s=(tile+(tile%2?1-along:along))*length/tiles;
 return {s,y:.018+(height-.018)*(y-box.min.y)/(box.max.y-box.min.y),offset:(z-(box.min.z+box.max.z)/2)*.082/(box.max.z-box.min.z)};
}
export function bendCatalogSheer(T,source,path,height){
 const raw=source.geometry.clone();raw.applyMatrix4(source.matrixWorld);raw.computeBoundingBox();
 const b=raw.boundingBox,p=raw.attributes.position,uv=raw.attributes.uv,idx=raw.index;
 if(!p||!uv||!idx||p.count<100) {raw.dispose();throw Error('Curtain 006 original mesh is incomplete');}
 const length=path.getLength(),tiles=Math.max(1,Math.round(length/(b.max.x-b.min.x))),P=[],U=[],I=[];
 // Mirror adjoining originals at their true fabric edges. Each pair shares the same shaped edge at the join.
 for(let tile=0;tile<tiles;tile++){
  const base=P.length/3,reverse=tile%2!==0;
  for(let i=0;i<p.count;i++){
   const v=mapCatalogueVertex(p.getX(i),p.getY(i),p.getZ(i),uv.getX(i),b,tile,tiles,length,height);
   const u=v.s/length,center=path.getPoint(u),a=path.getPoint(Math.max(0,u-.0001)),z=path.getPoint(Math.min(1,u+.0001)),dx=z.x-a.x,dz=z.z-a.z,n=Math.hypot(dx,dz)||1;
   P.push(center.x-dz/n*v.offset,v.y,center.z+dx/n*v.offset);
   U.push((v.s+v.offset*.65)/.05,v.y/.05);
  }
  for(let i=0;i<idx.count;i+=3){const a=base+idx.getX(i),b=base+idx.getX(i+1),c=base+idx.getX(i+2);I.push(a,reverse?c:b,reverse?b:c);}
 }
 raw.dispose();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();g.userData={source:'curtain006-light.glb / sheer',panels:tiles};return g;
}
export function buildHouseCurtains006(T,parent,niches,options={}){
 const back=niches.find(n=>n.cornerRole==='back'),right=niches.find(n=>n.cornerRole==='right');
 if(!back||!right)return baseCurtains(T,parent,niches,options);
 const root=new T.Group();root.name='FORMA · непрерывный Г-образный тюль';parent.add(root);
 const rest=baseCurtains(T,root,niches.filter(n=>!n.cornerRole),options);let disposed=false;
 const t=back.sheerTrack,xx=back.rect[1]-t,zz=back.rect[2]+t,R=.10;
 const path=new T.CurvePath();path.add(new T.LineCurve3(new T.Vector3(back.rect[0]+.03,0,zz),new T.Vector3(xx-R,0,zz)));
 path.add(new T.QuadraticBezierCurve3(new T.Vector3(xx-R,0,zz),new T.Vector3(xx,0,zz),new T.Vector3(xx,0,zz+R)));
 path.add(new T.LineCurve3(new T.Vector3(xx,0,zz+R),new T.Vector3(xx,0,right.rect[3]-.03)));
 const length=path.getLength(),height=Math.min(back.top,right.top)-.014,rows=28,cols=Math.ceil(length/.018),P=[],UV=[],I=[];
 for(let j=0;j<=rows;j++){const v=j/rows,y=.018+(height-.018)*v;for(let i=0;i<=cols;i++){
  const u=i/cols,s=u*length,p=path.getPoint(u),a=path.getPoint(Math.max(0,u-.0001)),b=path.getPoint(Math.min(1,u+.0001)),dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1;
  const phase=s/.105*2*Math.PI+.17*Math.sin(s*3.1)+.14*Math.sin(v*4+s*2);
  const amplitude=(.042+.009*Math.sin(s*2.7))*(.82+.18*Math.sin(v*Math.PI/2));
  const wave=amplitude*(Math.sin(phase)+.12*Math.sin(2*phase+.3));
  P.push(p.x-dz/n*wave,y+.003*(1-v)*Math.cos(phase),p.z+dx/n*wave);UV.push(s*2.1/.05,y/.05);
  if(i<cols&&j<rows){const k=j*(cols+1)+i;I.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1);}
 }}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(UV,2));geo.setIndex(I);geo.computeVertexNormals();
 const maps=fabricMaps(T,'denseVoile',256),material=new T.MeshPhysicalMaterial({color:0xf6f3ed,map:maps.map,normalMap:maps.normalMap,normalScale:new T.Vector2(.08,.08),roughness:.98,sheen:.12,sheenColor:new T.Color(0xffffff),side:T.DoubleSide,transparent:true,opacity:.74,depthWrite:false,forceSinglePass:true,dithering:true,emissive:0xeee7db,emissiveIntensity:.035});
 material.userData.formaSheerOriginal=true;material.userData.nichePower={value:options.light?1:0};
 const cloth=new T.Mesh(geo,material);cloth.name='Тюль · единое полотно с угловым поворотом · до пола';cloth.userData.curtain=true;cloth.castShadow=false;cloth.receiveShadow=false;root.add(cloth);
 const lightPath=new T.CurvePath();for(const c of path.curves){const a=c.clone();for(const k of ['v0','v1','v2'])if(a[k])a[k].y=height+.008;lightPath.add(a);}
 const ledMat=new T.MeshStandardMaterial({color:0xffe6c6,emissive:0xffd0a0,emissiveIntensity:1.6});const led=new T.Mesh(new T.TubeGeometry(lightPath,64,.003,6,false),ledMat);led.name='Ниша · непрерывная подсветка углового тюля';led.userData.curtain=true;root.add(led);
 const setMode=v=>{rest.userData.setMode(v);cloth.visible=v!=='open';};
 const setLight=v=>{rest.userData.setLight(v);led.visible=!!v;material.emissiveIntensity=v?.13:.035;material.userData.nichePower.value=v?1:0;};
 root.userData={setMode,setLight,catalogSheerStatus:'loading original CURTAIN 006',dispose(){disposed=true;rest.userData.dispose();cloth.geometry.dispose();material.dispose();led.geometry.dispose();ledMat.dispose();Object.values(maps).forEach(m=>m.dispose());root.removeFromParent();}};
 // Existing lightweight drape is a temporary fallback only, replaced when the exact original model loads.
 if(!cornerSourcePromise)cornerSourcePromise=options.loader.loadAsync('./assets/curtain006-light.glb?v=1').catch(e=>{cornerSourcePromise=null;throw e;});
 cornerSourcePromise.then(gltf=>{if(disposed)return;gltf.scene.updateMatrixWorld(true);let original=null;gltf.scene.traverse(o=>{if(o.isMesh&&o.name==='sheer')original=o;});if(!original)throw Error('Catalogue sheer not found');const replacement=bendCatalogSheer(T,original,path,height);cloth.geometry.dispose();cloth.geometry=replacement;cloth.userData.modelId='CURTAIN006-sheer';root.userData.catalogSheerStatus='ready · CURTAIN 006 · '+replacement.userData.panels+' joined panels';options.changed?.();}).catch(e=>{if(disposed)return;root.userData.catalogSheerStatus='fallback · '+String(e.message||e);console.warn('Original corner sheer unavailable:',e);});
 setMode(options.mode||'onlySheer');setLight(options.light);options.changed?.();return root;
}
