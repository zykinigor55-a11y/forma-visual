// FORMA Atmosphere R10. Isolated from the production editor.
// Analytic height fog, procedural HDR sky, contact proxies and optional depth-based sun shafts.
import {Sky} from 'three/addons/objects/Sky.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function fogIntegral(y0,y1,falloff,base){
 const a=Math.exp(-Math.max(-2,y0-base)*falloff),b=Math.exp(-Math.max(-2,y1-base)*falloff),d=(Math.max(-2,y1-base)-Math.max(-2,y0-base))*falloff;
 return Math.abs(d)<.0001?a:(a-b)/d;
}
export function makeAtmosphere(T,{scene,renderer,camera,sun,gradientSky}){
 const worldSky=new Sky();worldSky.scale.setScalar(460);worldSky.material.depthWrite=false;worldSky.frustumCulled=false;worldSky.renderOrder=-9;scene.add(worldSky);
 const pmrem=new T.PMREMGenerator(renderer);let env=null,envKey='',lastPreset=null;
 const uniforms={formaFogDensity:{value:.004},formaFogHeight:{value:.10},formaFogBase:{value:.2},formaDistanceHaze:{value:.0017}};
 const patched=new WeakSet();
 function patch(m){
  if(!m||patched.has(m)||!m.fog||m.isShaderMaterial)return;patched.add(m);
  const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=function(shader,r){prior.call(this,shader,r);Object.assign(shader.uniforms,uniforms);
   shader.vertexShader=shader.vertexShader.replace('#include <fog_pars_vertex>','#include <fog_pars_vertex>\n#ifdef USE_FOG\n varying float vFormaWorldY;\n#endif').replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\n vec4 formaP=vec4(transformed,1.);\n #ifdef USE_BATCHING\n formaP=batchingMatrix*formaP;\n #endif\n #ifdef USE_INSTANCING\n formaP=instanceMatrix*formaP;\n #endif\n vFormaWorldY=(modelMatrix*formaP).y;\n#endif');
   shader.fragmentShader=shader.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n#ifdef USE_FOG\n varying float vFormaWorldY;uniform float formaFogDensity,formaFogHeight,formaFogBase,formaDistanceHaze;\n#endif').replace('#include <fog_fragment>','#ifdef USE_FOG\n float formaYA=max(-2.,cameraPosition.y-formaFogBase);float formaYB=max(-2.,vFormaWorldY-formaFogBase);float formaA=exp(-formaYA*formaFogHeight);float formaB=exp(-formaYB*formaFogHeight);float formaD=(formaYB-formaYA)*formaFogHeight;float formaAvg=abs(formaD)<.0001?formaA:(formaA-formaB)/formaD;float formaFog=1.-exp(-max(0.,vFogDepth)*(formaDistanceHaze+formaFogDensity*max(0.,formaAvg)));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(formaFog,0.,.94));\n#endif');
  };m.customProgramCacheKey=()=>key+'|forma-height-fog-r10';m.needsUpdate=true;
 }
 function patchScene(root){root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))patch(m)})}
 function setFog(p,amount){
  const dark=p.time==='night'||p.time==='blue-hour',mist=p.weather==='fog',cloudy=['overcast','snow','rain','after-rain'].includes(p.weather),v=amount/100;
  uniforms.formaFogDensity.value=v*(mist?.034:cloudy?.010:.0055)*(dark?.70:1);
  uniforms.formaFogHeight.value=mist?.19:.115;uniforms.formaFogBase.value=.18;
  uniforms.formaDistanceHaze.value=v*(mist?.005:cloudy?.003:.0020);
 }
 function setSky(p,useHDR,amount){
  lastPreset=p;setFog(p,amount);
  const dark=p.time==='night'||p.time==='blue-hour',cloudy=['overcast','snow','rain','after-rain','fog'].includes(p.weather);
  worldSky.visible=!dark;gradientSky.visible=dark;
  const u=worldSky.material.uniforms;
  u.turbidity.value=cloudy?9:2.6+p.ambient.haze*.10;
  u.rayleigh.value=cloudy?1.35:2.15;u.mieCoefficient.value=cloudy?.016:.004;u.mieDirectionalG.value=.78;
  u.sunPosition.value.copy(sun.position).normalize();
  const key=p.id+':'+useHDR;
  if(key===envKey)return;envKey=key;
  if(env){scene.environment=null;env.dispose();env=null}
  if(useHDR&&!dark){
   const envScene=new T.Scene(),s=new Sky();s.scale.setScalar(10);
   for(const k of ['turbidity','rayleigh','mieCoefficient','mieDirectionalG'])s.material.uniforms[k].value=u[k].value;
   s.material.uniforms.sunPosition.value.copy(u.sunPosition.value);envScene.add(s);
   const old=renderer.toneMappingExposure;try{renderer.toneMappingExposure=1;env=pmrem.fromScene(envScene,.055,.1,100);scene.environment=env.texture;scene.environmentIntensity=cloudy?.27:.23;}finally{renderer.toneMappingExposure=old;s.geometry.dispose();s.material.dispose()}
  }
 }
 function follow(){worldSky.position.copy(camera.position);gradientSky.position.copy(camera.position)}
 // Contact shadows: tiny procedural alpha texture; shared geometry; no shadow-map draw for far foliage.
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(13,20,10,.66)');g.addColorStop(.32,'rgba(13,20,10,.48)');g.addColorStop(.74,'rgba(13,20,10,.12)');g.addColorStop(1,'rgba(13,20,10,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const contactTex=new T.CanvasTexture(c);contactTex.colorSpace=T.SRGBColorSpace;const contactGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),contactMat=new T.MeshBasicMaterial({map:contactTex,transparent:true,depthWrite:false,opacity:.47,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide});patch(contactMat);
 let contact=null;const dummy=new T.Object3D();
 function contacts(items,enabled){if(contact){scene.remove(contact);contact.dispose();contact=null}if(!items.length)return;contact=new T.InstancedMesh(contactGeo,contactMat,items.length);for(let i=0;i<items.length;i++){const p=items[i];dummy.position.set(p.x,.006,p.z);dummy.rotation.set(0,p.rot||0,0);dummy.scale.set(p.width,1,p.depth||p.width);dummy.updateMatrix();contact.setMatrixAt(i,dummy.matrix)}contact.instanceMatrix.needsUpdate=true;contact.computeBoundingSphere();contact.visible=enabled;contact.renderOrder=1;scene.add(contact)}
 function showContacts(on){if(contact)contact.visible=on;contactMat.opacity=lastPreset?.time==='night'?.25:.47}
 // Optional depth-aware radial scattering. This is screen-space, not volumetric ray marching.
 let target=null;
 const postScene=new T.Scene(),postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1),postMat=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:true,uniforms:{tColor:{value:null},tDepth:{value:null},sunUV:{value:new T.Vector2()},amount:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tColor,tDepth;uniform vec2 sunUV;uniform float amount;void main(){vec3 c=texture2D(tColor,vUv).rgb;vec2 delta=sunUV-vUv;float glow=0.;for(int i=0;i<12;i++){float t=(float(i)+.5)/12.;vec2 q=vUv+delta*t*.92;float z=texture2D(tDepth,clamp(q,0.,1.)).x;float sky=step(.999995,z);float disc=exp(-dot(q-sunUV,q-sunUV)*32.);glow+=sky*disc*(1.-t*.45);}float fade=exp(-dot(delta,delta)*3.5);c+=vec3(1.,.91,.74)*glow*(amount/12.)*fade;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const quad=new T.Mesh(new T.PlaneGeometry(2,2),postMat);quad.frustumCulled=false;postScene.add(quad);
 const proj=new T.Vector3(),dir=new T.Vector3(),viewDir=new T.Vector3();
 function draw(rays){
  follow();if(!rays||!worldSky.visible||sun.intensity<.3){renderer.render(scene,camera);return}
  camera.getWorldDirection(viewDir);dir.copy(sun.position).sub(sun.target.position).normalize();if(viewDir.dot(dir)<.45){renderer.render(scene,camera);return}
  proj.copy(camera.position).addScaledVector(dir,100).project(camera);if(Math.abs(proj.x)>1.35||Math.abs(proj.y)>1.35){renderer.render(scene,camera);return}
  const size=renderer.getDrawingBufferSize(new T.Vector2());if(!target||target.width!==size.x||target.height!==size.y){target?.dispose();target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,depthBuffer:true,stencilBuffer:false});target.depthTexture=new T.DepthTexture(size.x,size.y,T.UnsignedIntType);}
  renderer.setRenderTarget(target);try{renderer.render(scene,camera);}finally{renderer.setRenderTarget(null)}
  postMat.uniforms.tColor.value=target.texture;postMat.uniforms.tDepth.value=target.depthTexture;postMat.uniforms.sunUV.value.set(proj.x*.5+.5,proj.y*.5+.5);postMat.uniforms.amount.value=.28;renderer.render(postScene,postCamera);
 }
 return {patch,patchScene,setFog,setSky,contacts,showContacts,follow,draw};
}
export function qualityScale({mode,fps,current,moving,device=1}){
 const max=mode==='mobile'?Math.min(device,1.15):mode==='tablet'?Math.min(device,1.55):mode==='photo'?Math.min(device,2):Math.min(device,1.4);
 const min=Math.min(max,.68);
 if(mode==='photo')return max;
 if(fps<35)return clamp(current*.86,min,max);
 if(moving&&fps<47)return clamp(current*.94,min,max);
 if(!moving&&fps>54)return clamp(current+.08,min,max);
 return clamp(current,min,max);
}
