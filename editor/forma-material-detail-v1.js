/* Metre-scaled, cached micro height/roughness. No albedo/UV/geometry changes.
 * One extra filtered texture sample on architectural/mineral surfaces only. */
const textures=new WeakMap(),installed=new WeakSet();
const mod=(x,n)=>((x%n)+n)%n,fract=x=>x-Math.floor(x),smooth=x=>x*x*(3-2*x);
function noise(x,y,n){
 const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(fract(x)),fy=smooth(fract(y));
 const h=(a,b)=>fract(Math.sin(mod(a,n)*127.1+mod(b,n)*311.7+17.43)*43758.5453);
 const a=h(ix,iy)*(1-fx)+h(ix+1,iy)*fx,b=h(ix,iy+1)*(1-fx)+h(ix+1,iy+1)*fx;
 return a*(1-fy)+b*fy;
}
export function microSample(kind,u,v){
 const a=noise(u*8,v*8,8),b=noise(u*32,v*32,32),fine=noise(u*64,v*64,64);
 if(kind==='wood'||kind==='bark'){
  const fibre=Math.sin((u*36+(noise(u*4,v*4,4)-.5)*1.3+Math.sin(v*Math.PI*2)*.12)*Math.PI*2)*.5+.5;
  return [Math.max(0,Math.min(1,.45*fibre+.35*b+.2*fine)),.35+.28*a+.24*b];
 }
 return [Math.max(0,Math.min(1,.45*a+.35*b+.2*fine)),.35+.4*b+.15*fine];
}
export function surfaceDetailProfile(role,{portable=false}={}){
 if(role==='wood')return {kind:'wood',size:portable?128:256,scale:1.2,height:.00016,roughness:.10};
 if(role==='bark')return {kind:'bark',size:portable?128:256,scale:2,height:.00022,roughness:.07};
 if(role==='mineral'||role==='ground')return {kind:'mineral',size:portable?128:256,scale:4,height:.00012,roughness:.12};
 return null;
}
function microTexture(T,profile){
 let cache=textures.get(T);if(!cache){cache=new Map();textures.set(T,cache);}
 const key=profile.kind+':'+profile.size;if(cache.has(key))return cache.get(key);
 const n=profile.size,bytes=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const [h,r]=microSample(profile.kind,x/n,y/n),i=(y*n+x)*4;bytes[i]=Math.round(h*255);bytes[i+1]=Math.round(r*255);bytes[i+2]=0;bytes[i+3]=255;}
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat,T.UnsignedByteType);tex.name='forma-micro-'+key;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true;cache.set(key,tex);return tex;
}
export function installSurfaceDetail(T,node,material,role,{portable=false}={}){
 const p=surfaceDetailProfile(role,{portable});
 if(!p||!material?.isMeshStandardMaterial||installed.has(material)||node?.isBatchedMesh||material.transparent||material.userData?.formaSnow)return false;
 installed.add(material);
 const texture=microTexture(T,p),params={value:new T.Vector4(p.scale,p.height*((material.normalMap||material.bumpMap) ? .65 : 1),p.roughness*(material.roughnessMap ? .5 : 1),portable?16:24)};
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey?.()||'';
 material.onBeforeCompile=function(shader,renderer){
  prior?.call(this,shader,renderer);
  Object.assign(shader.uniforms,{formaMicroTex:{value:texture},formaMicroParams:params});
  if(shader.fragmentShader.includes('uniform sampler2D formaMicroTex;'))return;
  shader.vertexShader='varying vec3 vFormaMicroWorld;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 formaMicroP=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   formaMicroP=instanceMatrix*formaMicroP;
   #endif
   vFormaMicroWorld=(modelMatrix*formaMicroP).xyz;`);
  shader.fragmentShader='uniform sampler2D formaMicroTex; uniform vec4 formaMicroParams; varying vec3 vFormaMicroWorld;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   vec3 formaMicroCross=cross(dFdx(vFormaMicroWorld),dFdy(vFormaMicroWorld));
   vec3 formaMicroN=abs(formaMicroCross)/max(.000001,length(formaMicroCross));
   vec2 formaMicroUV=formaMicroN.y>max(formaMicroN.x,formaMicroN.z)?vFormaMicroWorld.xz:(formaMicroN.x>formaMicroN.z?vFormaMicroWorld.zy:vFormaMicroWorld.xy);
   vec2 formaMicroHR=texture2D(formaMicroTex,formaMicroUV*formaMicroParams.x).rg;
   float formaMicroFade=1.-smoothstep(3.,formaMicroParams.w,length(vViewPosition));
   roughnessFactor=clamp(roughnessFactor+(formaMicroHR.g-.62)*formaMicroParams.z*formaMicroFade,.045,1.);`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float formaMicroH=formaMicroHR.r*formaMicroParams.y*formaMicroFade;
   vec3 formaMicroDx=dFdx(-vViewPosition),formaMicroDy=dFdy(-vViewPosition);
   vec3 formaMicroR1=cross(formaMicroDy,normal),formaMicroR2=cross(normal,formaMicroDx);
   float formaMicroDet=dot(formaMicroDx,formaMicroR1);
   vec3 formaMicroGrad=dFdx(formaMicroH)*formaMicroR1+dFdy(formaMicroH)*formaMicroR2;
   if(abs(formaMicroDet)>.00000001)normal=normalize(abs(formaMicroDet)*normal-sign(formaMicroDet)*formaMicroGrad);`);
 };
 material.customProgramCacheKey=()=>key+'|forma-surface-micro-v2';material.needsUpdate=true;
 (material.userData??={}).formaSurfaceDetailV1={kind:p.kind,size:p.size};return true;
}
