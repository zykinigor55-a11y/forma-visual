/* WebGL material refinements for the interior comparison page. */
(() => {
 const applyShader=(material,suffix,apply)=>{
  const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer);
   apply(shader);
  };
  material.customProgramCacheKey=()=>key+'|'+suffix;
  material.needsUpdate=true;
 };

 function filteredWindowSun(T,material,lens){
  if(material.userData.walk16Sun||!material.isMeshStandardMaterial)return;
  window.FormaWalk16Optics.windowSun(T,material,lens);
  applyShader(material,'full-width-voile',shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('float walk16SunTransmission(){',`
    float curtainRandom(vec2 p){
     return fract(sin(dot(p,vec2(31.73,87.51)))*43758.5453);
    }
    float curtainNoise(vec2 p){
     vec2 q=floor(p),f=fract(p);
     f=f*f*(3.-2.*f);
     return mix(mix(curtainRandom(q),curtainRandom(q+vec2(1.,0.)),f.x),
                mix(curtainRandom(q+vec2(0.,1.)),curtainRandom(q+vec2(1.,1.)),f.x),f.y);
    }
    float walk16SunTransmission(){
   `).replace(
    'float cloth=smoothstep(size.x*.55,size.x*.73,lateral)*walk16Sheer;',
    `float across=dot(hit.xz-axis.xy,vec2(axis.w,-axis.z));
     float wave=across*34.+sin(across*12.)*.82+sin(hit.y*2.3+across*5.)*.32;
     float contrast=exp(-max(0.,t)*.25);
     float folds=.53+.29*cos(wave)*contrast;
     vec2 shade=vec2(across,hit.y);
     float leaves=smoothstep(.14,.87,curtainNoise(shade*4.7)*.75+curtainNoise(shade*9.)*.25);
     float cloth=walk16Sheer*(1.-(folds*mix(.67,1.,leaves)));`
   ).replace('mix(.96,.60,cloth)','mix(.94,.22,cloth)');
  });
 }
 function curtains(T,root,rooms){
  if(!root?.userData.voile)return null;
  const windows=rooms.flatMap(room=>room.windows).slice(0,16);
  if(!windows.length)return null;
  const sky={value:0},sun={value:new T.Vector4()};
  const uniforms={
   textileSky:sky,textileSun:sun,
   textileOpenings:{value:windows.map(w=>new T.Vector4(w.x,w.z,w.nx,w.nz))},
   textileSize:{value:windows.map(w=>new T.Vector3(w.width*.5,w.sill,w.sill+w.height))}
  };
  function textile(material,sheer){
   material.sheen=sheer?.24:.47;
   material.sheenRoughness=sheer?.9:.78;
   if(sheer){
    material.opacity=.34;
    material.emissiveIntensity=0;
    material.forceSinglePass=true;
   }
   applyShader(material,'textile-'+windows.length+'-'+Number(sheer),shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec3 textileWorld;\nvarying vec2 textileUV;\n'+shader.vertexShader.replace(
     '#include <project_vertex>','#include <project_vertex>\ntextileWorld=(modelMatrix*vec4(transformed,1.)).xyz;\ntextileUV=uv;');
    shader.fragmentShader=`
     varying vec3 textileWorld;
     varying vec2 textileUV;
     uniform float textileSky;
     uniform vec4 textileSun;
     uniform vec4 textileOpenings[${windows.length}];
     uniform vec3 textileSize[${windows.length}];
     float textileAperture(out vec3 toGlass){
      float aperture=0.;
      toGlass=vec3(0.,0.,1.);
      for(int i=0;i<${windows.length};i++){
       vec4 w=textileOpenings[i];
       vec3 size=textileSize[i];
       vec2 d=textileWorld.xz-w.xy;
       float depth=dot(d,w.zw),lat=abs(dot(d,vec2(w.w,-w.z)));
       if(depth<-.06||depth>.75||lat>size.x+.55)continue;
       float horizontal=1.-smoothstep(size.x-.10,size.x+.42,lat);
       float vertical=smoothstep(size.y-.34,size.y+.12,textileWorld.y)*
                      (1.-smoothstep(size.z-.12,size.z+.30,textileWorld.y));
       float response=horizontal*vertical/(1.+max(0.,depth)*1.6);
       if(response>aperture){aperture=response;toGlass=vec3(-w.z,0.,-w.w);}
      }
      return aperture;
     }
    `+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',`
     #include <alphamap_fragment>
     vec2 thread=textileUV*98.;
     vec2 filterWidth=max(fwidth(thread),vec2(.001));
     vec2 yarn=cos(thread*6.28318)*(1.-smoothstep(vec2(.16),vec2(.65),filterWidth));
     ${sheer?'diffuseColor.a*=1.+.105*yarn.x+.105*yarn.y;':'diffuseColor.rgb*=1.+.095*yarn.x+.070*yarn.y;'}
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     vec3 openingDirection;
     float coverage=textileAperture(openingDirection);
     vec3 clothNormal=inverseTransformDirection(normal,viewMatrix);
     float foldFace=.28+.72*sqrt(abs(dot(clothNormal,openingDirection)));
     float sunFace=max(0.,dot(openingDirection,textileSun.xyz));
     float scatter=coverage*foldFace*(textileSky+textileSun.w*sunFace*.10);
     totalEmissiveRadiance+=diffuseColor.rgb*scatter*${sheer?'1.0':'.19'};
     ${sheer?`float face=abs(dot(normal,normalize(vViewPosition)));
     diffuseColor.a*=mix(1.20,.88,sqrt(face));`:''}
    `);
   });
  }
  textile(root.userData.fabric,false);
  textile(root.userData.voile,true);
  return {update(power,cloudy,night,solar,intensity){
   sky.value=night?0:power*(cloudy?.94:1.36);
   sun.value.set(...solar,intensity);
  }};
 }

 function railLights(T,root){
  const lights=[];
  for(const assembly of root?.children||[]){
   if(!assembly.userData.labCurtain)continue;
   const track=assembly.children.find(child=>child.geometry?.type==='BoxGeometry');
   if(!track)continue;
   const light=new T.RectAreaLight(0xffe3c5,10,track.geometry.parameters.width*.97,.14);
   light.position.copy(track.position).add(new T.Vector3(0,-.105,.14));
   light.rotation.x=-Math.PI*.47;
   light.visible=false;
   assembly.add(light);
   lights.push(light);
  }
  return lights;
 }

 function parquet(T,Reflector,renderer,scene,floors){
  if(!renderer.extensions.has('EXT_color_buffer_float'))return null;
  const mirror=new Reflector(new T.PlaneGeometry(1,1),{
   textureWidth:384,textureHeight:384,clipBias:.0012,multisample:0
  });
  mirror.rotation.x=-Math.PI/2;
  mirror.updateMatrixWorld();
  const target=mirror.getRenderTarget();
  target.texture.minFilter=T.LinearMipmapLinearFilter;
  target.texture.generateMipmaps=true;
  const uniforms={parquetReflection:{value:target.texture},parquetMatrix:{value:new T.Matrix4()},
   parquetValid:{value:0},parquetSize:{value:new T.Vector2(384,384)}};
  const attached=new WeakSet(),inverse=new T.Matrix4();
  let valid=false,disabled=false,captures=0,lastCost=0;
  function attach(material){
   if(attached.has(material)||!material.isMeshStandardMaterial)return;
   attached.add(material);
   applyShader(material,'parquet-planar-'+Number(!!material.userData.oak06Reflection),shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='uniform mat4 parquetMatrix;\nvarying vec4 parquetUV;\n'+shader.vertexShader.replace(
     '#include <project_vertex>','#include <project_vertex>\nparquetUV=parquetMatrix*modelMatrix*vec4(transformed,1.);');
    shader.fragmentShader='uniform sampler2D parquetReflection;\nuniform float parquetValid;\nuniform vec2 parquetSize;\nvarying vec4 parquetUV;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`
     #include <aomap_fragment>
     if(parquetValid>0.&&parquetUV.w>.001){
      vec2 uv=parquetUV.xy/parquetUV.w;
      vec2 edge=min(uv,1.-uv);
      float weight=smoothstep(.0,.07,min(edge.x,edge.y));
      if(weight>.0){
       float r=clamp(roughnessFactor,.18,.82);
       float blur=${material.userData.oak06Reflection?'.35+4.6*r':'.25+6.0*r'};
       vec2 radius=vec2(2.1,1.15)/parquetSize;
       vec3 radiance=textureLod(parquetReflection,uv,blur).rgb*.5;
       radiance+=textureLod(parquetReflection,uv+radius,blur).rgb*.25;
       radiance+=textureLod(parquetReflection,uv-radius,blur).rgb*.25;
       float nv=max(0.,dot(normal,normalize(vViewPosition)));
       float inv=1.-nv;
       float fresnel=.042+.62*inv*inv*inv*inv*inv;
       ${material.userData.oak06Reflection?'fresnel*=mix(1.32,.66,smoothstep(.22,.72,r));':''}
       reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,radiance*fresnel,weight*.84);
       #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect*=1.-weight*.63;
       #endif
      }
     }
    `);
   });
  }
  function prepare(camera,active,roomKey){
   uniforms.parquetValid.value=0;
   if(!active||disabled||camera.position.y<.07){valid=false;return}
   // Keep during the main render only. Cubemaps and shadow passes keep the original material response.
   const floor=floors.find(o=>o.userData.labRoomKey===roomKey);
   if(!floor)return;
   const started=performance.now(),current=renderer.getRenderTarget(),xr=renderer.xr.enabled,shadow=renderer.shadowMap.autoUpdate;
   const visibility=floors.map(o=>o.visible);
   const prior=uniforms.parquetMatrix.value.clone();
   try{
    floor.updateWorldMatrix(true,false);
    const p=floor.geometry.attributes.position;
    if(!p?.count)return;
    mirror.position.y=Number.isFinite(floor.userData.oak06BoardTop)?floor.userData.oak06BoardTop-.0005:new T.Vector3().fromBufferAttribute(p,0).applyMatrix4(floor.matrixWorld).y-.004;
    mirror.updateMatrixWorld();
    camera.updateMatrixWorld();
    for(const o of floors)o.visible=false;
    mirror.onBeforeRender(renderer,scene,camera);
    uniforms.parquetMatrix.value.copy(mirror.material.uniforms.textureMatrix.value).multiply(inverse.copy(mirror.matrixWorld).invert());
    uniforms.parquetValid.value=1;
    valid=true;captures++;
   }catch(error){
    disabled=true;valid=false;uniforms.parquetMatrix.value.copy(prior);
    console.warn('Parquet reflection fallback',error);
   }finally{
    floors.forEach((o,i)=>{o.visible=visibility[i]});
    renderer.setRenderTarget(current);
    renderer.xr.enabled=xr;renderer.shadowMap.autoUpdate=shadow;
    lastCost=performance.now()-started;
   }
  }
  function reset(){uniforms.parquetValid.value=0}
  function dispose(){mirror.dispose();mirror.geometry.dispose()}
  return {attach,prepare,reset,dispose,stats:()=>({valid,captures,lastCost})};
 }

 window.FormaWalk16Materials={filteredWindowSun,curtains,railLights,parquet};
})();
