// FORMA R12.5: reuse approved source vegetation, never replace project objects.
// Shared 3D prototypes for trees and shrubs, eight real source views for boxwood.
import {volumeLOD} from './botanical-lab/understory-volume-r8.js?v=125';
import {litCard} from './botanical-lab/botanical-palette-r106.js?v=106';
export function nativeTier(d,h,kind,last,aerial){
 const shrub=kind==='shrubs',near=shrub?4.5:Math.max(12,h*1.2),mid=shrub?23:Math.max(40,h*3.6);
 return !aerial&&d<near*(last==='near'?1.12:.9)?'near':d<mid*(last==='middle'?1.1:.92)?'middle':'far';
}
export function nativeKey(o,kind,season){
 return JSON.stringify([o.catalogId,kind,season,o.variant||1,o[o.catalogId]||null]);
}
export function createNativeBatches(T){
 const overlay=new T.Group();overlay.name='FORMA R12.5 vegetation';overlay.userData.editorOnly=true;
 const cache=new Map(),batches=new Map(),failed=new Set(),lastTier=new WeakMap();
 const world=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4(),yawQ=new T.Quaternion(),up=new T.Vector3(0,1,0);
 let lastStamp='',lastHidden=[],nextReady=0,stats={middle:0,far:0,near:0};
 function reset(){overlay.removeFromParent();for(const b of batches.values())b.mesh.dispose();overlay.clear();batches.clear();for(const p of cache.values()){for(const q of [...(p.parts||[]),...(p.farParts||[])]){q.geometry.dispose();q.material.dispose();}for(const t of p.textures||[])t.dispose();if(p.cardGeometry)p.cardGeometry.dispose();for(const m of p.cardMats||[])m.dispose();}cache.clear();failed.clear();lastHidden=[];lastStamp='';nextReady=0;}
 function sourceOf(g){
  const copy=g.clone(true);copy.position.set(0,0,0);copy.quaternion.identity();copy.scale.set(1,1,1);copy.visible=true;
  const remove=[];copy.traverse(n=>{if(n!==copy&&(!n.visible||n.userData?.selectionProxy||n.userData?.selectionRing||n.userData?.editorOnly||n.name==='forma-tree-click-volume'))remove.push(n);});for(const n of remove)n.removeFromParent();copy.updateMatrixWorld(true);return copy;
 }
 function captures(renderer,source){
  const box=new T.Box3().setFromObject(source),s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());
  if(!(s.y>.01&&Math.max(s.x,s.z)>.01))throw Error('Empty boxwood source');
  const w=Math.max(s.x,s.z)*1.14,h=s.y*1.14,size=512,temp=new T.Scene(),copy=source.clone(true),mats=new Map(),textures=[];
  copy.position.sub(c);temp.add(copy);copy.updateMatrixWorld(true);
  copy.traverse(n=>{if(!n.isMesh)return;const convert=m=>{if(!mats.has(m))mats.set(m,new T.MeshBasicMaterial({map:m.map||null,color:m.color||0xffffff,vertexColors:!!m.vertexColors,alphaTest:m.alphaTest||0,side:m.side,opacity:m.opacity??1,transparent:!!m.transparent,toneMapped:false}));return mats.get(m)};n.material=Array.isArray(n.material)?n.material.map(convert):convert(n.material);});
  const rt=new T.WebGLRenderTarget(size,size,{format:T.RGBAFormat,depthBuffer:true});rt.texture.colorSpace=T.SRGBColorSpace;
  const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,100),dist=Math.max(8,s.length()*3);
  const old=renderer.getRenderTarget(),oldColor=renderer.getClearColor(new T.Color()),oldAlpha=renderer.getClearAlpha(),oldAuto=renderer.autoClear,shadow=renderer.shadowMap.enabled;
  const viewport=renderer.getViewport(new T.Vector4()),scissor=renderer.getScissor(new T.Vector4()),scissorTest=renderer.getScissorTest();
  try{renderer.shadowMap.enabled=false;renderer.autoClear=true;renderer.setRenderTarget(rt);renderer.setViewport(0,0,size,size);renderer.setScissorTest(false);renderer.setClearColor(0,0);
   for(let i=0;i<8;i++){const a=i*Math.PI/4;cam.position.set(Math.sin(a)*dist,0,Math.cos(a)*dist);cam.lookAt(0,0,0);renderer.clear();renderer.render(temp,cam);const bytes=new Uint8Array(size*size*4);renderer.readRenderTargetPixels(rt,0,0,size,size,bytes);const tex=new T.DataTexture(bytes,size,size,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;textures.push(tex);}
  }catch(e){textures.forEach(t=>t.dispose());throw e}finally{renderer.setRenderTarget(old);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);renderer.setClearColor(oldColor,oldAlpha);renderer.autoClear=oldAuto;renderer.shadowMap.enabled=shadow;rt.dispose();for(const m of mats.values())m.dispose();}
  return {textures,cardGeometry:new T.PlaneGeometry(w,h).translate(0,c.y,0),cardMats:textures.map(t=>litCard(T,t,true))};
 }
 function prototype(g,o,renderer){
  const source=sourceOf(g);let count=0;source.traverse(n=>{if(n.isMesh&&n.geometry?.attributes?.position)count++});if(!count)throw Error('Source still loading');
  const parts=volumeLOD(T,source,o.id);
  if(!parts.length)throw Error('No valid LOD geometry');
  let cards={};if(o.id==='boxwood')try{cards=captures(renderer,source)}catch(e){console.warn('Boxwood eight-view capture fallback to volume LOD',e);}
  let farParts=[];if(o.id!=='boxwood')try{farParts=volumeLOD(T,source,o.id,.28)}catch(e){console.warn('Far LOD fallback',o.id,e)}
  return {parts,farParts,...cards,h:o.height,d:o.diameter};
 }
 function batch(key,part,list,card=false){
  let b=batches.get(key);if(!b||b.mesh.instanceMatrix.count<list.length){if(b){overlay.remove(b.mesh);b.mesh.dispose();}const mesh=new T.InstancedMesh(part.geometry,part.material,Math.max(4,list.length));mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.userData.editorOnly=true;overlay.add(mesh);b={mesh};batches.set(key,b);}
  const m=b.mesh;m.count=list.length;m.visible=true;m.castShadow=!card;m.receiveShadow=true;
  for(let i=0;i<list.length;i++){const {g,o,p,yaw}=list[i];g.getWorldPosition(world);g.getWorldQuaternion(rot);g.getWorldScale(scale);scale.multiply(new T.Vector3(o.diameter/p.d,o.height/p.h,o.diameter/p.d));if(card)rot.copy(yawQ.setFromAxisAngle(up,yaw));matrix.compose(world,rot,scale);m.setMatrixAt(i,matrix);}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
 }
 function render(ctx,draw){
  const {scene,renderer,camera,groups,selected,revision,invalidate,season='summer',target}=ctx;
  const aerial=camera.position.y-(ctx.groundHeight||0)>20&&camera.position.y-(target?.y||0)>12;
  const stamp=[revision,selected,season,aerial,...camera.position.toArray().map(x=>Math.round(x*4)),groups.length].join('|');
  let pending=false,changed=false;
  if(stamp!==lastStamp||nextReady){
   stats={middle:0,far:0,near:0};const grouped=new Map(),hidden=[];let generated=false;
   for(const g of groups){const o=g.userData?.formaNativeR125;if(!o||!g.visible||!g.parent||g.userData.key===selected||(season==='summer'&&g.userData.formaLabR124))continue;
    g.getWorldPosition(world);const distance=world.distanceTo(camera.position),tier=nativeTier(distance,o.height,o.kind,lastTier.get(g),aerial);lastTier.set(g,tier);stats[tier]++;
    if(tier==='near')continue;const key=o.key;let p=cache.get(key);
    if(!p&&!failed.has(key)){if(generated){pending=true;continue;}let ready=false;g.traverse(n=>{if(n.isMesh&&n.geometry?.attributes?.position&&!n.userData?.selectionProxy&&!n.userData?.selectionRing)ready=true});if(!ready)continue;generated=true;try{p=prototype(g,o,renderer);cache.set(key,p);changed=true;}catch(e){failed.add(key);console.warn('FORMA native LOD fallback:',o.id,e);}}
    if(!p)continue;
    const dx=camera.position.x-world.x,dz=camera.position.z-world.z,yaw=Math.atan2(dx,dz),useCard=o.id==='boxwood'&&p.cardMats?.length&&!aerial;
    const angle=Math.atan2(2*(g.quaternion.w*g.quaternion.y+g.quaternion.x*g.quaternion.z),1-2*(g.quaternion.y*g.quaternion.y+g.quaternion.z*g.quaternion.z));
    const view=((Math.round((yaw-angle)/(Math.PI/4))%8)+8)%8;
    const k=key+'|'+(useCard?'card-'+view:tier==='far'&&p.farParts.length?'far-volume':'volume');
    if(!grouped.has(k))grouped.set(k,{list:[],p,card:useCard,view,far:tier==='far'&&p.farParts.length>0});grouped.get(k).list.push({g,o,p,yaw});hidden.push(g);
   }
   for(const b of batches.values()){b.mesh.visible=false;b.mesh.count=0;}
   for(const [key,{list,p,card,view,far}] of grouped){if(card)batch(key,{geometry:p.cardGeometry,material:p.cardMats[view]},list,true);else (far?p.farParts:p.parts).forEach((part,i)=>batch(key+':'+i,part,list));}
   lastHidden=hidden;lastStamp=stamp;nextReady=pending?1:0;changed=true;
  }
  window.FORMA_NATIVE_LOD_R125={...stats,batched:lastHidden.length,pending:!!nextReady};
  if(nextReady)invalidate();if(changed)renderer.shadowMap.needsUpdate=true;
  if(!lastHidden.length)return draw();
  const active=lastHidden.filter(g=>g.visible&&g.parent);scene.add(overlay);for(const g of active)g.visible=false;
  try{return draw()}finally{for(const g of active)g.visible=true;overlay.removeFromParent();}
 }
 return {render,reset};
}
