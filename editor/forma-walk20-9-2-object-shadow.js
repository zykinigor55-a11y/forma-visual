/* WALK 20.9.2 — independent furniture occlusion for the scattered solar component.
   Cached depth-only projection. No geometry changes, no per-frame additional pass. */
(()=>{'use strict';
function create(T,renderer,group,lens,light,portable){
 if(!lens)return null;
 const size=portable?512:1024,uniforms=lens.uniforms,depth=new T.DepthTexture(size,size,T.UnsignedIntType);
 depth.minFilter=depth.magFilter=T.NearestFilter;depth.generateMipmaps=false;
 const target=new T.WebGLRenderTarget(size,size,{depthBuffer:true,stencilBuffer:false,depthTexture:depth,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const occluders=new T.Scene(),material=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthWrite:true,depthTest:true,toneMapped:false}),matrix=new T.Matrix4();
 Object.assign(uniforms,{walk2092ObjectDepth:{value:depth},walk2092ObjectMatrix:{value:matrix},walk2092ObjectReady:{value:0},walk2092ObjectTexel:{value:1/size},walk2092ObjectBias:{value:.0004},walk2092ObjectSpan:{value:10}});
 const entries=[];const decor=group.getObjectByName('FORMA_WALK09_DECOR');
 group.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry?.attributes?.position||!o.castShadow||o.userData.labSurfaceSide)return;
  let marked=false;
  for(let p=o;p&&p!==group;p=p.parent){if(p===decor||p.userData.walk2092Furniture)marked=true;if(p===group.userData.labCurtains)return;}
  if(!marked||[].concat(o.material).some(m=>!m||m.transparent||m.opacity<.95||m.transmission>.1))return;
  const proxy=new T.Mesh(o.geometry,material);proxy.matrixAutoUpdate=false;proxy.frustumCulled=true;occluders.add(proxy);entries.push({o,proxy});
 });
 let last='',disposed=false;
 const clear=new T.Color(),viewport=new T.Vector4(),scissor=new T.Vector4();
 function update(active){
  if(disposed)return false;
  if(!active||!entries.length){uniforms.walk2092ObjectReady.value=0;return false}
  light.updateMatrixWorld(true);light.target.updateMatrixWorld(true);light.shadow.updateMatrices(light);
  const cam=light.shadow.camera;cam.updateMatrixWorld(true);
  group.updateMatrixWorld(true);
  const key=[...cam.matrixWorld.elements,...cam.projectionMatrix.elements].map(x=>x.toFixed(5)).join(',')+'|'+entries.map(({o})=>{let v=true;for(let p=o;p&&p!==group;p=p.parent)if(!p.visible)v=false;return (v?'1':'0')+o.matrixWorld.elements.map(x=>x.toFixed(4)).join(',')}).join('|');
  if(key===last&&uniforms.walk2092ObjectReady.value===1)return false;
  for(const {o,proxy} of entries){let visible=true;for(let p=o;p&&p!==group;p=p.parent)if(!p.visible)visible=false;proxy.visible=visible;proxy.matrix.copy(o.matrixWorld);proxy.matrixWorldNeedsUpdate=true}
  const oldTarget=renderer.getRenderTarget(),oldAlpha=renderer.getClearAlpha(),oldAuto=renderer.autoClear,oldShadow=renderer.shadowMap.autoUpdate,oldScissorTest=renderer.getScissorTest();
  renderer.getClearColor(clear);renderer.getViewport(viewport);renderer.getScissor(scissor);
  try{
   renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;renderer.setRenderTarget(target);renderer.setScissorTest(false);renderer.setClearColor(0xffffff,1);renderer.clear(true,true,false);renderer.render(occluders,cam);
   matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);uniforms.walk2092ObjectBias.value=.012/Math.max(1,cam.far-cam.near);uniforms.walk2092ObjectSpan.value=cam.right-cam.left;uniforms.walk2092ObjectReady.value=1;last=key;return true;
  }catch(e){uniforms.walk2092ObjectReady.value=0;console.warn('FORMA furniture shadow fallback',e);return false}
  finally{renderer.setRenderTarget(oldTarget);renderer.setClearColor(clear,oldAlpha);renderer.autoClear=oldAuto;renderer.shadowMap.autoUpdate=oldShadow;renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(oldScissorTest)}
 }
 return {update,count:entries.length,dispose(){disposed=true;uniforms.walk2092ObjectReady.value=0;target.dispose();material.dispose();occluders.clear()}};
}
window.FormaWalk2092ObjectShadow={create};
})();