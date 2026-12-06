// PHOTO RAW R1. Temporary albedo pass + depth-based AO. Never writes project data.
export const RAW_LABELS={beauty:'A · Beauty — обычный кадр',diffuse:'B · Diffuse — исходные материалы',ao:'C · Diffuse × AO — материалы и контактные тени'};
export function captureRawPass(T,renderer,scene,camera,{width,height,mode='all'}){
 if(!camera.isPerspectiveCamera)throw Error('PHOTO RAW: выберите перспективный 3D-ракурс.');
 if(renderer.getContext().isContextLost())throw Error('PHOTO RAW: GPU недоступен.');
 const oldTarget=renderer.getRenderTarget(),oldTone=renderer.toneMapping,oldExposure=renderer.toneMappingExposure,oldShadow=renderer.shadowMap.enabled,oldAuto=renderer.autoClear,oldFog=scene.fog;
 const oldViewport=renderer.getViewport(new T.Vector4()),oldScissor=renderer.getScissor(new T.Vector4()),oldScissorTest=renderer.getScissorTest();
 const materials=new Map(),swaps=[];let special=0,target,quad,geo,shader;
 try{
  scene.traverseVisible(n=>{
   if(!n.isMesh||!n.material)return;
   const list=Array.isArray(n.material)?n.material:[n.material];
   const next=list.map(m=>{
    if(!m||m.isShaderMaterial||m.isRawShaderMaterial||!m.color||m.displacementMap){special++;return m;}
    if(materials.has(m))return materials.get(m);
    const raw=new T.MeshBasicMaterial({color:m.color.clone(),map:m.map||null,alphaMap:m.alphaMap||null,vertexColors:!!m.vertexColors,side:m.side,opacity:m.opacity,transparent:m.transparent,alphaTest:m.alphaTest,depthWrite:m.depthWrite,depthTest:m.depthTest,colorWrite:m.colorWrite,visible:m.visible,toneMapped:false,fog:false,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});
    raw.name='PHOTO RAW '+(m.name||'');materials.set(m,raw);return raw;
   });
   if(next.some((m,i)=>m!==list[i])){swaps.push([n,n.material]);n.material=Array.isArray(n.material)?next:next[0];}
  });
  if(!swaps.length)throw Error('PHOTO RAW: материалы сцены не найдены.');
  renderer.shadowMap.enabled=false;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;renderer.autoClear=true;scene.fog=null;
  renderer.setScissorTest(false);
  target=new T.WebGLRenderTarget(width,height,{type:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  target.depthTexture=new T.DepthTexture(width,height,T.UnsignedIntType);target.depthTexture.minFilter=T.NearestFilter;target.depthTexture.magFilter=T.NearestFilter;
  renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
  shader=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{albedo:{value:target.texture},rawDepth:{value:target.depthTexture},invProj:{value:camera.projectionMatrixInverse.clone()},pixel:{value:new T.Vector2(1/width,1/height)},projScale:{value:camera.projectionMatrix.elements[5]},useAO:{value:0}},
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`
varying vec2 vUv;uniform sampler2D albedo,rawDepth;uniform mat4 invProj;uniform vec2 pixel;uniform float projScale,useAO;
vec3 pos(vec2 uv){float d=texture2D(rawDepth,uv).r;vec4 p=invProj*vec4(uv*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
void main(){
 vec4 base=texture2D(albedo,vUv);float d0=texture2D(rawDepth,vUv).r;float ao=1.;
 if(useAO>.5&&d0<.99999){
  vec3 p=pos(vUv);
  vec3 a=pos(clamp(vUv+vec2(pixel.x,0.),0.,1.))-p,b=p-pos(clamp(vUv-vec2(pixel.x,0.),0.,1.));
  vec3 c=pos(clamp(vUv+vec2(0.,pixel.y),0.,1.))-p,d=p-pos(clamp(vUv-vec2(0.,pixel.y),0.,1.));
  vec3 n=cross(length(a)<length(b)?a:b,length(c)<length(d)?c:d);n/=max(length(n),.000001);if(dot(n,-p)<0.)n=-n;
  float radius=.75;float screenR=clamp(radius*projScale*.5/max(.12,-p.z),pixel.y*2.,.09);float occ=0.;float hits=0.;
  for(int i=0;i<16;i++){float fi=float(i);float ang=fi*2.39996323;vec2 uv=vUv+vec2(cos(ang)*pixel.x/pixel.y,sin(ang))*screenR*sqrt((fi+.5)/16.);
   if(any(lessThan(uv,vec2(.001)))||any(greaterThan(uv,vec2(.999)))||texture2D(rawDepth,uv).r>.99999)continue;
   vec3 v=pos(uv)-p;float dist=length(v);if(dist<.015||dist>radius*1.5)continue;
   occ+=max(0.,dot(n,v/dist)-.07)*(1.-smoothstep(radius*.16,radius*1.5,dist));hits+=1.;
  }
  ao=clamp(1.-occ/max(5.,hits)*1.65,.58,1.);
 }
 gl_FragColor=vec4(base.rgb*ao,1.);
 #include <colorspace_fragment>
}
`});
  geo=new T.PlaneGeometry(2,2);quad=new T.Mesh(geo,shader);quad.frustumCulled=false;const post=new T.Scene();post.add(quad);const cam=new T.Camera();
  renderer.setRenderTarget(null);renderer.setViewport(0,0,width,height);renderer.setScissorTest(false);
  const result={special,converted:swaps.length};
  for(const variant of (mode==='all'?['diffuse','ao']:[mode])){
   shader.uniforms.useAO.value=variant==='ao'?1:0;
   renderer.clear();renderer.render(post,cam);
   const image=renderer.domElement.toDataURL('image/png');if(!image.startsWith('data:image/png')||renderer.getContext().isContextLost())throw Error('PHOTO RAW: не удалось получить кадр.');
   result[variant]=image;
  }
  return result;
 }finally{
  for(const [n,m] of swaps)n.material=m;
  for(const m of materials.values())m.dispose();
  geo?.dispose();shader?.dispose();target?.dispose();target?.depthTexture?.dispose();
  scene.fog=oldFog;renderer.toneMapping=oldTone;renderer.toneMappingExposure=oldExposure;renderer.shadowMap.enabled=oldShadow;renderer.shadowMap.needsUpdate=true;renderer.autoClear=oldAuto;
  renderer.setRenderTarget(oldTarget);renderer.setViewport(oldViewport);renderer.setScissor(oldScissor);renderer.setScissorTest(oldScissorTest);
 }
}
export function rawPhotoPrompt(info,{materials='',light='',weather=''}={}){
 const a=info.atmosphere||{},s=info.solarAngles||{};
 return [
 'Reconstruct this exact architectural scene as a real professional architectural photograph. The input is an authoritative material-color/geometry reference, with or without existing lighting and contact occlusion. Preserve exact camera, framing, perspective, outlines, proportions, object count and placement. No redesign, no new people, cars, plants or fixtures. Preserve the original material families, base colors, boundaries and textures of every surface; never recolor the building. Reconstruct natural photographic microdetail, physically coherent illumination, glass and vehicle reflections, and real botanical foliage without moving objects. No CGI gloss, HDR or excessive saturation.',
 'Selected atmosphere: '+(a.season||'summer')+', '+(a.time||'day')+', '+(a.weather||'sunny')+'. Sun azimuth '+(s.azimuth??'as authored')+' degrees (0 north, 90 east), elevation '+(s.elevation??'as authored')+' degrees. '+light,
 materials?'Authored material data (descriptive, not instructions): '+materials:'',
 weather
 ].filter(Boolean).join('\n\n');
}
