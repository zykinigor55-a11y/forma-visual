/* FORMA Working Sketch R1. Scene-local, reversible, no geometry changes.
   Beam glyphs are schematic, not volumetric photometry. */
(function(G){
'use strict';
G.FormaWorkingSketch={create(T,renderer,scene,opts={}){
 const cache=new WeakMap(),owned=new Set(),fill=new T.Group(),helper=new T.Group(),pool=[],geo=new T.PlaneGeometry(1,1);
 fill.name='FORMA_SKETCH_FILL';helper.name='FORMA_SKETCH_GLYPHS';
 const ambient=new T.AmbientLight(0xffffff,1.58),key=new T.DirectionalLight(0xffffff,.48);key.position.set(-3,7,5);fill.add(ambient,key,key.target);
 const mirror=new T.MeshBasicMaterial({color:0xb8b8b8,toneMapped:false}),tv=new T.MeshBasicMaterial({color:0x151719,toneMapped:false});owned.add(mirror);owned.add(tv);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),up=new T.Vector3(0,1,0),down=up.clone().negate(),basis=new T.Matrix4();
 function convert(m,night){
  if(!m?.color||m.isShaderMaterial||m.isRawShaderMaterial)return m;
  const glass=Number(m.transmission)>0,unlit=m.isMeshBasicMaterial||m.transparent||glass;
  let c=cache.get(m);if(!c||c.userData.unlit!==unlit){if(c){c.dispose();owned.delete(c);}c=unlit?new T.MeshBasicMaterial():new T.MeshLambertMaterial();c.userData.unlit=unlit;cache.set(m,c);owned.add(c);}
  const props={map:m.map||null,alphaMap:m.alphaMap||null,vertexColors:!!m.vertexColors,side:m.side,transparent:!!m.transparent||glass,alphaTest:m.alphaTest||0,depthWrite:glass?false:m.depthWrite,depthTest:m.depthTest,colorWrite:m.colorWrite,visible:m.visible,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits,blending:m.blending,toneMapped:false};
  for(const [k,v] of Object.entries(props))if(c[k]!==v){c[k]=v;c.needsUpdate=true;}
  c.color.copy(m.color);c.opacity=glass?Math.min(m.opacity,.26):m.opacity;
  if(c.emissive){c.emissive.copy(m.emissive||new T.Color(0));c.emissiveIntensity=Math.min(.85,Math.max(0,Number(m.emissiveIntensity)||0)*.35);}
  return c;
 }
 function makeGlyph(){
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,toneMapped:false,uniforms:{gain:{value:0},tint:{value:new T.Color()},start:{value:.1},mode:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float gain;uniform vec3 tint;uniform float start;uniform float mode;void main(){float t=1.-v.y;float w=mix(start,.98,t);float a=(1.-smoothstep(.20,1.,abs(v.x*2.-1.)/max(.001,w)))*(1.-smoothstep(.25,1.,t))*smoothstep(0.,.035,t);if(mode>1.5){a=1.-smoothstep(0.,1.,length((v-.5)*2.));}else if(mode>.5){a=(1.-smoothstep(.06,1.,abs(v.x*2.-1.)))*smoothstep(0.,.10,t)*(1.-smoothstep(.90,1.,t));}gl_FragColor=vec4(tint,a*gain);}'});
  const q=new T.Mesh(geo,m);q.renderOrder=2;q.frustumCulled=false;helper.add(q);pool.push(q);return q;
 }
 let count=0;
 function glyph(p,u,n,w,h,gain,start,mode,tint){if(gain<=.001)return;const side=u.clone().cross(n);if(side.lengthSq()<1e-8)return;side.normalize();const normal=side.clone().cross(u).normalize();const q=pool[count]||makeGlyph();count++;q.position.copy(p);q.quaternion.setFromRotationMatrix(basis.makeBasis(side,u,normal));q.scale.set(w,h,1);q.material.uniforms.gain.value=gain;q.material.uniforms.start.value=start;q.material.uniforms.mode.value=mode;q.material.uniforms.tint.value.copy(tint);q.visible=true;}
 function fixture(o){
  let owner=null,floor=false,linear=false;
  for(let p=o;p&&p!==scene;p=p.parent){
   if(p.userData?.formaFloorLamp||p.userData?.walk2071Floor||p.userData?.formaFloorLampIntensity!==undefined)floor=true;
   if(p.userData?.formaLightId||p.name?.startsWith('FORMA_LIGHT_'))owner=p;
   if(p.userData?.curtain006LED||p.userData?.stairLED||p.userData?.artWallLED||p.userData?.linearLED)linear=true;
  }
  if(o.userData?.walk206Room||o.userData?.walk206Slot!==undefined)return null;
  if(owner?.userData.feOff===true)return null;
  if(!owner&&!floor&&!linear&&o.userData?.formaNominalFlux===undefined)return null;
  const a=owner&&opts.fixtureState?.(owner.userData.formaLightId);
  if(a&&(a.lightOn===false||a.enabled===false||a.power===0||a.lampState==='off'))return null;
  return {owner,floor,linear,a};
 }
 function render(camera,{night=false,power=1}={}){
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);count=0;
  const lightStates=[],swaps=[],sources=[],markers=[],stepStrips=[],pCam=camera.getWorldPosition(new T.Vector3()),view=camera.getWorldDirection(new T.Vector3());
  const env=scene.environment,shadow=renderer.shadowMap.enabled,auto=renderer.shadowMap.autoUpdate,needs=renderer.shadowMap.needsUpdate,tone=renderer.toneMapping,exposure=renderer.toneMappingExposure;
  try{
   scene.traverse(o=>{
    if(o.userData?.formaSketchEmitter?.overflow||o.userData?.formaSketchStep){for(let p=o;p&&p!==scene;p=p.parent)if(!p.visible)return;if(o.userData.formaSketchStep)stepStrips.push(o);else markers.push(o);}
    if(!o.isLight)return;lightStates.push([o,o.visible,o.intensity,o.distance]);
    if(!(o.isSpotLight||o.isPointLight||o.isRectAreaLight))return;
    for(let p=o.parent;p&&p!==scene;p=p.parent)if(!p.visible)return;
    const f=fixture(o);if(!f)return;
    const base=Number(o.userData.labBaseIntensity??o.userData.formaFloorLampIntensity??o.intensity)||0;
    // In daylight the old renderer suppresses standard fixture lights; sketch shows them at a gentle preset.
    // Explicitly off fixtures and floor lamps remain off.
    const active=o.visible&&o.intensity>0,dayPreview=!night&&!active&&!f.floor&&!f.linear&&!!f.owner&&base>0;
    if(!active&&!dayPreview)return;
    const declared=f.a?.brightness??f.a?.dimmer??f.a?.lightDimmer??f.a?.powerPercent;
    const relative=declared!=null?clamp(Number(declared)/100,0,1)*(night?1:.75):f.floor?clamp(o.intensity/(base||1),0,1):active?clamp(o.intensity/(base||o.intensity||1),.01,1):.55;
    const gain=clamp(relative*power,0,1);if(gain<=0)return;
    const p=o.getWorldPosition(new T.Vector3()),direction=o.isSpotLight?o.target.getWorldPosition(new T.Vector3()).sub(p).normalize():o.isRectAreaLight?new T.Vector3(0,0,-1).transformDirection(o.matrixWorld):down.clone();
    if(direction.lengthSq()<.5)return;
    sources.push({o,f,p,direction,gain,base});
   });
   for(const [o] of lightStates)o.visible=false;
   scene.traverseVisible(o=>{
    if(!o.isMesh||!o.material)return;
    const original=o.material;
    if(o.isReflector||o.type==='Reflector'){swaps.push([o,original,o.onBeforeRender]);o.onBeforeRender=()=>{};o.material=o.userData.tvScreen?tv:mirror;return;}
    if(o.userData.tvScreen||o.name==='Screen glass'){swaps.push([o,original,null]);o.material=tv;return;}
    const source=opts.originalMaterial?.(o)||original;
    const next=Array.isArray(source)?source.map(m=>convert(m,night)):convert(source,night);
    if(next!==original){swaps.push([o,original,null]);o.material=next;}
   });
   const tint=new T.Color();
   for(const {o,f,p,direction:dir,gain} of sources){
    tint.copy(o.color||new T.Color(0xffddb4)).lerp(new T.Color(0xffe1b5),.30);
    let toward=camera.isOrthographicCamera?view.clone().negate():pCam.clone().sub(p).normalize(),u=dir.clone().negate();if(u.clone().cross(toward).lengthSq()<1e-6)toward.set(0,0,1).applyQuaternion(camera.quaternion);
    const len=f.floor?1.12:f.linear?.42:.88,rad=f.floor?.57:f.linear?.38:Math.min(.66,Math.max(.22,Math.tan(Math.min(.67,o.angle||.48))*len*1.35));
    if(o.isRectAreaLight&&o.height>o.width*2){glyph(p.clone().addScaledVector(dir,.05),up,dir,.23,o.height+.15,(night?.9:.75)*gain,.9,1,tint);}
    else if(f.linear&&o.isRectAreaLight&&o.width>o.height*2){const along=new T.Vector3(1,0,0).transformDirection(o.matrixWorld);glyph(p.clone().addScaledVector(dir,.06),along,dir,.18,o.width+.10,.70*gain,.9,1,tint);}
    else glyph(p.clone().addScaledVector(dir,len*.5+.012),u,toward,rad*2,len,(night?.90:.70)*Math.pow(gain,.75),f.floor?.36:f.linear?.80:o.isPointLight?.55:.10,0,tint);
    if(f.floor&&dir.y<-.4)glyph(new T.Vector3(p.x,.032,p.z),new T.Vector3(0,0,1),up,1.15,1.15,(night?.28:.15)*gain,.9,2,tint);
   }
   for(const o of markers){const e=o.userData.formaSketchEmitter,a=opts.fixtureState?.(e.id);let off=false;for(let p=o;p&&p!==scene;p=p.parent)if(p.userData?.feOff===true){off=true;break;}if(off||a?.enabled===false)continue;const gain=clamp((a?.brightness??e.gain*100)/100*power,0,1),p=o.getWorldPosition(new T.Vector3()),d=down.clone().transformDirection(o.matrixWorld),u=d.clone().negate(),toward=pCam.clone().sub(p).normalize();if(u.clone().cross(toward).lengthSq()<1e-6)toward.set(0,0,1).applyQuaternion(camera.quaternion);const len=.88,rad=Math.min(.66,Math.max(.22,Math.tan(Math.min(.67,e.angle))*len*1.35));tint.setHex(e.color).lerp(new T.Color(0xffe1b5),.30);glyph(p.addScaledVector(d,len*.5+.012),u,toward,Math.max(rad*2,e.length||0),len,(night?.9:.7)*Math.pow(gain,.75),e.length?.8:.1,0,tint);}
   for(const o of stepStrips){const e=o.userData.formaSketchStep,p=o.getWorldPosition(new T.Vector3()),normal=new T.Vector3(-1,0,0).transformDirection(o.matrixWorld),gain=clamp(e.gain*power,0,1);tint.copy(o.material.emissive||new T.Color(0xffce90));glyph(p.addScaledVector(normal,.025).addScaledVector(up,-.07),up,normal,e.width,.14,(night?.93:.76)*Math.pow(gain,.65),.92,0,tint);}
   for(let i=count;i<pool.length;i++)pool[i].visible=false;
   // Only a few inexpensive real lights; all active fixture glyphs remain visible.
   sources.sort((a,b)=>a.p.distanceToSquared(pCam)-b.p.distanceToSquared(pCam));
   for(const {o,gain,base} of sources.slice(0,opts.mobile?5:9)){if(!o.isSpotLight&&!o.isPointLight)continue;o.intensity=Math.min(o.isSpotLight?1.8:.65,Math.sqrt(Math.max(0,base))* .15)*gain;o.distance=o.distance>0?Math.min(o.distance,2.4):2.4;o.visible=true;}
   ambient.intensity=night?1.02:1.58;key.intensity=night?.27:.48;scene.add(fill,helper);scene.environment=null;renderer.shadowMap.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;renderer.render(scene,camera);
  }finally{
   fill.removeFromParent();helper.removeFromParent();for(let i=swaps.length-1;i>=0;i--){const [o,m,cb]=swaps[i];o.material=m;if(cb)o.onBeforeRender=cb;}for(const [o,v,i,d] of lightStates){o.visible=v;o.intensity=i;if(d!==undefined)o.distance=d;}scene.environment=env;renderer.shadowMap.enabled=shadow;renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=needs;renderer.toneMapping=tone;renderer.toneMappingExposure=exposure;
  }
 }
 return {render,dispose(){fill.removeFromParent();helper.removeFromParent();for(const m of owned)m.dispose();for(const q of pool)q.material.dispose();geo.dispose();}};
}};
})(globalThis);
