/* FORMA R66: actual screen-space GTAO from the beauty depth buffer.
 * Preserves alpha-tested foliage silhouettes; no override material pass.
 * The directional penumbra filter is a blocker-based approximation, not RT.
 */
import {createSunShaftPass,shaftVisibility} from './forma-sun-shafts-v1.js?v=1';
const pipelines=new WeakMap();
let GTAO=null,loading=false,unavailable=false;
const physicalShadowMaterials=new WeakSet();
const physicalSunShadow={texel:{value:0},depth:{value:0},angle:{value:0},samples:{value:8}};
export function updatePhysicalSunShadow(sun,{softness=2.8,enabled=true,portable=false}={}){
 const cam=sun?.shadow?.camera;if(!cam)return;
 physicalSunShadow.texel.value=enabled?Math.max(cam.right-cam.left,cam.top-cam.bottom)/Math.max(1,sun.shadow.mapSize.x):0;
 physicalSunShadow.depth.value=Math.max(.01,cam.far-cam.near);
 physicalSunShadow.samples.value=portable?4:8;
 // The clear-sky reference is the Sun's approximate 0.53-degree diameter.
 // User softness/cloud diffusion may enlarge the apparent source.
 physicalSunShadow.angle.value=.00465*(.7+Math.max(0,Math.min(7,softness)-1)*1.3);
}
export function bindPhysicalSunShadows(root){
 root?.traverse(node=>{
  if(!node.isMesh||!node.receiveShadow)return;
  for(const mat of Array.isArray(node.material)?node.material:[node.material]){
   if(!mat?.isMeshStandardMaterial||physicalShadowMaterials.has(mat))continue;
   physicalShadowMaterials.add(mat);
   const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey?.()||'';
   mat.onBeforeCompile=function(shader,renderer){prior?.call(this,shader,renderer);Object.assign(shader.uniforms,{formaSunShadowTexel:physicalSunShadow.texel,formaSunShadowDepth:physicalSunShadow.depth,formaSunShadowAngle:physicalSunShadow.angle,formaSunShadowSamples:physicalSunShadow.samples});};
   mat.customProgramCacheKey=()=>key+'|forma-physical-sun-v2';mat.needsUpdate=true;
  }
 });
}
export function installSoftPenumbra(T){
 const chunk=T.ShaderChunk.shadowmap_pars_fragment;
 if(!chunk||chunk.includes('formaBlockerCount'))return false;
 const start=chunk.indexOf('float getShadow('),needle='vec2 texelSize = vec2( 1.0 ) / shadowMapSize;';
 const at=chunk.indexOf(needle,start);if(start<0||at<0)return false;
 const pos=at+needle.length;
 const code=`
 #ifndef USE_REVERSEDEPTHBUF
 float formaBlockerSum=0.0;float formaBlockerCount=0.0;
 if(shadowRadius>1.5){
  for(int formaI=0;formaI<8;formaI++){
   if(formaSunShadowSamples>0.0&&float(formaI)>=formaSunShadowSamples)break;
   float angle=float(formaI)*2.39996323;
   vec2 off=vec2(cos(angle),sin(angle))*texelSize*(2.0+float(formaI)*0.75);
   float blocker=unpackRGBAToDepth(texture2D(shadowMap,clamp(shadowCoord.xy+off,vec2(0.0),vec2(1.0))));
   if(blocker<shadowCoord.z-0.00015){formaBlockerSum+=blocker;formaBlockerCount+=1.0;}
  }
  if(formaBlockerCount>0.0){
   float separation=max(0.0,shadowCoord.z-formaBlockerSum/formaBlockerCount);
   float spread=separation*170.0;
   if(formaFilteringSun&&formaSunShadowTexel>0.0){spread=separation*formaSunShadowDepth*formaSunShadowAngle/max(0.0001,formaSunShadowTexel);}
   shadowRadius=clamp(0.8+spread,0.8,shadowRadius*2.3);
  }
 }
 #endif
 `;
 T.ShaderChunk.shadowmap_pars_fragment='uniform float formaSunShadowTexel,formaSunShadowDepth,formaSunShadowAngle,formaSunShadowSamples;\nbool formaFilteringSun=false;\n'+chunk.slice(0,pos)+code+chunk.slice(pos);
 // Apply world-space solar filtering only to directional lights. Spotlights
 // retain their authored local-light filter and depth range.
 if(T.ShaderChunk.lights_fragment_begin)T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(/^([^\n]*getShadow\s*\(\s*directionalShadowMap[^\n]*;)$/gm,'formaFilteringSun=true;\n$1\nformaFilteringSun=false;');
 return true;
}
function makePipeline(T,renderer,scene,camera,w,h,mobile,mode,budget={}){
 const scale=budget.aoScale??(mobile?.35:.5);
 const target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:true,stencilBuffer:false});
 const lawn=!!scene.userData.formaLawnR86,sakura=!!scene.userData.formaSakuraR225;
 // Avoid multisampled depth resolves for alpha-tested vegetation in postFX.
 target.texture.colorSpace=T.LinearSRGBColorSpace;
 target.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 target.depthTexture.format=T.DepthFormat;
 // Create normal target first (r179 setGBuffer expects one); then use actual
 // scene depth for the AO normal reconstruction, preserving alpha cutouts.
 const aw=Math.max(1,Math.round(w*scale)),ah=Math.max(1,Math.round(h*scale));
 let ao=null,aoTarget=null,aoMat=null,aoScene=null,aoCamera=null;
 if(mode==='gtao'){
  ao=new GTAO(scene,camera,aw,ah);
  ao.setGBuffer(target.depthTexture);
  ao.updateGtaoMaterial({radius:sakura?.38:lawn?.22:.85,thickness:sakura?.14:lawn?.07:.28,distanceFallOff:1,scale:1.1,samples:16,screenSpaceRadius:false});
  ao.updatePdMaterial({radius:4,samples:12,rings:2});
  ao.output=GTAO.OUTPUT.Off;
 }else{
  // R236: depth-only hemisphere approximation, no normal override pass.
  aoTarget=new T.WebGLRenderTarget(aw,ah,{type:T.UnsignedByteType,depthBuffer:false});
  aoMat=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,defines:{AO_SAMPLES:budget.aoSamples??12},uniforms:{depth:{value:target.depthTexture},invProjection:{value:camera.projectionMatrixInverse.clone()},pixel:{value:new T.Vector2(1/w,1/h)},projectionScale:{value:camera.projectionMatrix.elements[5]},radius:{value:sakura?.42:lawn?.22:.65},winter:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
  varying vec2 vUv;uniform sampler2D depth;uniform mat4 invProjection;uniform vec2 pixel;uniform float projectionScale,radius,winter;
  vec3 at(vec2 uv){float z=texture2D(depth,uv).r;vec4 p=invProjection*vec4(uv*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
  void main(){float z=texture2D(depth,vUv).r;if(z>.99999){gl_FragColor=vec4(1.);return;}
   vec3 p=at(vUv),a=at(clamp(vUv+vec2(pixel.x,0.),0.,1.))-p,b=p-at(clamp(vUv-vec2(pixel.x,0.),0.,1.)),c=at(clamp(vUv+vec2(0.,pixel.y),0.,1.))-p,d=p-at(clamp(vUv-vec2(0.,pixel.y),0.,1.));
   vec3 n=cross(length(a)<length(b)?a:b,length(c)<length(d)?c:d);n/=max(length(n),.000001);if(dot(n,-p)<0.)n=-n;
   float occ=0.;float hits=0.;float screenRadius=clamp(radius*projectionScale*.5/max(.12,-p.z),pixel.y*2.,.13);
   for(int i=0;i<AO_SAMPLES;i++){float fi=float(i);float ang=fi*2.39996323;float rr=mix(sqrt((fi+.5)/float(AO_SAMPLES)),pow((fi+.5)/float(AO_SAMPLES),.82),winter);vec2 uv=vUv+vec2(cos(ang)*pixel.x/pixel.y,sin(ang))*screenRadius*rr;
    if(any(lessThan(uv,vec2(.001)))||any(greaterThan(uv,vec2(.999))))continue;
    if(texture2D(depth,uv).r>.99999)continue;vec3 v=at(uv)-p;float dist=length(v);if(dist<.012||dist>radius*1.5)continue;
    float closeWeight=mix(1.,1.+.6*(1.-smoothstep(.05,radius*.52,dist)),winter);occ+=max(0.,dot(n,v/dist)-.08)*(1.-smoothstep(radius*.2,radius*1.5,dist))*closeWeight;hits+=1.;
   }
   float visibility=clamp(1.-occ/max(4.,hits)*1.45,.48,1.);gl_FragColor=vec4(vec3(visibility),1.);
  }`});
  aoScene=new T.Scene();aoCamera=new T.Camera();const q=new T.Mesh(new T.PlaneGeometry(2,2),aoMat);q.frustumCulled=false;aoScene.add(q);
 }
 const ambient=ao?.gtaoMap||ao?.pdRenderTarget?.texture||aoTarget?.texture;
 if(!ambient)throw Error('AO output unavailable');
 const giScale=budget.portable?0:(budget.giScale??.5);
 const giTarget=new T.WebGLRenderTarget(Math.max(1,Math.round(w*giScale)),Math.max(1,Math.round(h*giScale)),{type:T.HalfFloatType,depthBuffer:false});
 const giMat=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,defines:{GI_SAMPLES:budget.giSamples??(mobile?6:10)},uniforms:{beauty:{value:target.texture},depth:{value:target.depthTexture},invProjection:{value:camera.projectionMatrixInverse.clone()},pixel:{value:new T.Vector2(1/w,1/h)}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 vUv;uniform sampler2D beauty,depth;uniform mat4 invProjection;uniform vec2 pixel;
 vec3 pos(vec2 uv,float z){vec4 p=invProjection*vec4(uv*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
 vec3 at(vec2 uv){return pos(uv,texture2D(depth,uv).r);}
 void main(){float z=texture2D(depth,vUv).r;if(z>.99999){gl_FragColor=vec4(0.);return;}vec3 p=pos(vUv,z);vec3 a=at(vUv+vec2(pixel.x,0.))-p,b=p-at(vUv-vec2(pixel.x,0.)),c=at(vUv+vec2(0.,pixel.y))-p,d=p-at(vUv-vec2(0.,pixel.y));vec3 n=normalize(cross(length(a)<length(b)?a:b,length(c)<length(d)?c:d));if(dot(n,-p)<0.)n=-n;
 vec3 bounce=vec3(0.);float total=0.;float rot=fract(sin(dot(floor(vUv/pixel*.5),vec2(12.9898,78.233)))*43758.5453)*6.28318;
 for(int i=0;i<GI_SAMPLES;i++){float fi=float(i),ang=rot+fi*2.39996;float radius=(.35+fi/float(GI_SAMPLES))*.085/max(1.,-p.z*.12);vec2 uv=vUv+vec2(cos(ang),sin(ang))*radius*vec2(pixel.x/pixel.y,1.);if(any(lessThan(uv,vec2(.002)))||any(greaterThan(uv,vec2(.998))))continue;float dz=texture2D(depth,uv).r;if(dz>.99999)continue;vec3 q=pos(uv,dz),v=q-p;float dist=length(v);if(dist<.04||dist>3.5)continue;float cosine=max(0.,dot(n,v/dist));float weight=cosine*exp(-dist*.65);vec3 light=min(texture2D(beauty,uv).rgb,vec3(1.6));bounce+=light*weight;total+=weight;}
 gl_FragColor=vec4(bounce/max(2.5,total),-p.z);}`});
 const giScene=new T.Scene(),giCamera=new T.Camera(),giQuad=new T.Mesh(new T.PlaneGeometry(2,2),giMat);giQuad.frustumCulled=false;giScene.add(giQuad);
 const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:true,uniforms:{sunShafts:{value:target.texture},sunShaftStrength:{value:0},sunShaftTint:{value:new T.Color(1,.94,.84)},beauty:{value:target.texture},ambient:{value:ambient},depth:{value:target.depthTexture},strength:{value:.52},detailSharp:{value:0},lowFogActive:{value:0},lowFogHeightMap:{value:target.texture},lowFogMask:{value:target.texture},lowFogSite:{value:new T.Vector2(1,1)},lowFogBounds:{value:new T.Vector2(0,1)},lowFogParams:{value:new T.Vector4(.8,0,.75,0)},lowFogTint:{value:new T.Color('#c1ced2')},winter:{value:0},lawnAA:{value:lawn?1:0},sakuraAA:{value:sakura?1:0},aoTexel:{value:new T.Vector2(1/aw,1/ah)},cameraNear:{value:camera.near},cameraFar:{value:camera.far},gi:{value:giTarget.texture},giStrength:{value:0},giEnabled:{value:0},inverseProjection:{value:camera.projectionMatrixInverse.clone()},cameraWorld:{value:camera.matrixWorld.clone()},fogColor:{value:new T.Color('#c4d3df')},fogDensity:{value:.002},fogStart:{value:20},pixel:{value:new T.Vector2(1/w,1/h)}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform sampler2D beauty,ambient,depth;uniform float strength,detailSharp,winter,cameraNear,cameraFar,giStrength,giEnabled,fogDensity,fogStart,lawnAA,sakuraAA;uniform vec2 aoTexel,pixel;uniform sampler2D gi;uniform mat4 inverseProjection,cameraWorld;uniform vec3 fogColor,lowFogTint;uniform sampler2D lowFogHeightMap,lowFogMask;uniform vec2 lowFogSite,lowFogBounds;uniform vec4 lowFogParams;uniform float lowFogActive;
 float lfHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float lfNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lfHash(i),lfHash(i+vec2(1,0)),f.x),mix(lfHash(i+vec2(0,1)),lfHash(i+1.),f.x),f.y);}
 float linearDepth(float z){return cameraNear*cameraFar/(cameraFar-z*(cameraFar-cameraNear));}
 void main(){vec4 c=texture2D(beauty,vUv);float z=texture2D(depth,vUv).r;
 float center=linearDepth(z),sum=0.,weights=0.;
 // Bilateral upsampling: preserve thin leaf silhouettes and avoid AO halos in sky.
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec2 uv=clamp(vUv+vec2(float(i),float(j))*aoTexel*.55,vec2(.0),vec2(1.));
  float d=linearDepth(texture2D(depth,uv).r);
  // R252: reject sky and cross-silhouette samples in winter; a distant
  // background must not transfer its ambient shadow onto a snowy branch.
  float dz=texture2D(depth,uv).r;
  float tolerance=mix(max(.07,center*.006),max(.035,center*.0035),winter);
  float w=exp(-abs(d-center)/tolerance)*exp(-.65*float(i*i+j*j));
  if(winter>.5&&z<.99999&&dz>.99999)w=0.;
  sum+=clamp(texture2D(ambient,uv).r,0.,1.)*w;weights+=w;
 }
 float occ=weights>.0001?sum/weights:1.;
 float weight=strength*(1.-smoothstep(.72,1.2,dot(c.rgb,vec3(.2126,.7152,.0722)))*mix(.55,.30,winter));if(lawnAA>.5){occ=max(occ,.65);weight*=1.-.50*smoothstep(2.,12.,center);}
 if(z<.99999){
 c.rgb*=mix(1.,occ,weight);
 if(giEnabled>.5){vec3 indirect=vec3(0.);float gw=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 u=clamp(vUv+vec2(float(i),float(j))*aoTexel*.65,vec2(.0),vec2(1.));vec4 g=texture2D(gi,u);float k=g.a>0.0?exp(-abs(g.a-center)/max(.12,center*.012)):0.0;indirect+=g.rgb*k;gw+=k;}
 c.rgb+=indirect/max(gw,.001)*giStrength*clamp(1.-dot(c.rgb,vec3(.2126,.7152,.0722))*.45,.25,1.);}
 vec4 vp=inverseProjection*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 world=(cameraWorld*vec4(vp.xyz/vp.w,1.)).xyz;
 float path=max(0.,length(vp.xyz/vp.w)-fogStart);
 float altitude=max(0.,(world.y+cameraWorld[3].y)*.5);
 float haze=1.-exp(-path*fogDensity*exp(-altitude/15.));
 c.rgb=mix(c.rgb,fogColor,clamp(haze,0.,.55));
 }
 // Small depth-aware edge filter, not a global blur.
 vec3 x1=texture2D(beauty,vUv+vec2(pixel.x,0.)).rgb,x2=texture2D(beauty,vUv-vec2(pixel.x,0.)).rgb,y1=texture2D(beauty,vUv+vec2(0.,pixel.y)).rgb,y2=texture2D(beauty,vUv-vec2(0.,pixel.y)).rgb;
 float ex=abs(dot(x1-x2,vec3(.2126,.7152,.0722))),ey=abs(dot(y1-y2,vec3(.2126,.7152,.0722)));
 vec3 raw=texture2D(beauty,vUv).rgb;vec2 e=ex>ey?vec2(0.,pixel.y):vec2(pixel.x,0.);float d1=linearDepth(texture2D(depth,clamp(vUv+e,0.,1.)).r),d2=linearDepth(texture2D(depth,clamp(vUv-e,0.,1.)).r);float g1=exp(-abs(d1-center)/max(.035,center*.003)),g2=exp(-abs(d2-center)/max(.035,center*.003));vec3 n1=ex>ey?y1:x1,n2=ex>ey?y2:x2;vec3 along=(raw+n1*g1+n2*g2)/(1.+g1+g2);
 float edgeAA=smoothstep(mix(.10,.045,max(lawnAA,sakuraAA*.75)),mix(.55,.25,max(lawnAA,sakuraAA*.75)),max(ex,ey));
 if(z<.99999)c.rgb=max(vec3(0.),c.rgb+(along-raw)*edgeAA*mix(.10,.19,max(lawnAA,sakuraAA*.78)));
 // R266: bounded subpixel coverage smoothing on isolated high-contrast details.
 vec3 lum=vec3(.2126,.7152,.0722);vec3 localMean=(x1+x2+y1+y2)*.25;
 float localRange=dot(max(max(x1,x2),max(y1,y2))-min(min(x1,x2),min(y1,y2)),lum);
 float subpixel=smoothstep(.045,.22,abs(dot(raw-localMean,lum)))*(1.-smoothstep(.28,.65,localRange));
 if(z<.99999)c.rgb=max(vec3(0.),c.rgb+(localMean-raw)*subpixel*mix(.21,.035,winter));
 // Contrast-adaptive bounded sharpening, avoid sky/foreground halos.
 vec3 crossMean=(x1+x2+y1+y2)*.25;
 // Reuse the already depth-gated edge sample in winter to avoid dark
 // outline halos along snow/foliage boundaries, without another pass.
 crossMean=mix(crossMean,along,winter);
 vec3 lowC=min(min(x1,x2),min(y1,y2)),highC=max(max(x1,x2),max(y1,y2));
 float contrast=dot(highC-lowC,vec3(.2126,.7152,.0722));
 float sharp=0.0; // R266: no digital sharpening, including winter.
 // No RGB clamp to unlit neighbor samples when sharpening is disabled.
 if(z<.99999&&sharp>0.)c.rgb=clamp(c.rgb+(texture2D(beauty,vUv).rgb-crossMean)*sharp,min(c.rgb,lowC),max(c.rgb,highC));
 if(lowFogActive>.5){vec4 v=inverseProjection*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 ro=cameraWorld[3].xyz;vec3 end=(cameraWorld*vec4(v.xyz/v.w,1.)).xyz;vec3 ray=end-ro;float rayLen=length(ray);vec3 rd=ray/max(.001,rayLen);vec3 inv=1./(sign(rd+vec3(.000001))*max(abs(rd),vec3(.00001)));vec3 boxMin=vec3(-lowFogSite.x*.5,lowFogBounds.x-.05,-lowFogSite.y*.5),boxMax=vec3(lowFogSite.x*.5,lowFogBounds.y+lowFogParams.x,lowFogSite.y*.5);vec3 a=(boxMin-ro)*inv,b=(boxMax-ro)*inv;vec3 lo=min(a,b),hi=max(a,b);float nearT=max(0.,max(lo.x,max(lo.y,lo.z))),farT=min(rayLen,min(hi.x,min(hi.y,hi.z)));if(farT>nearT){float stride=(farT-nearT)/16.;float sumFog=0.;for(int i=0;i<16;i++){vec3 pos=ro+rd*(nearT+(float(i)+.5)*stride);vec2 uv=pos.xz/lowFogSite+.5;vec2 enc=texture2D(lowFogHeightMap,uv).rg;float base=lowFogBounds.x+(enc.r*65280.+enc.g*255.)/65535.*max(.01,lowFogBounds.y-lowFogBounds.x);float h=(pos.y-base)/max(.1,lowFogParams.x);float vertical=smoothstep(-.08,.04,h)*exp(-max(0.,h)*mix(5.,2.8,lowFogParams.z))*(1.-smoothstep(.55,1.,h));vec2 q=pos.xz*.19-vec2(lowFogParams.w*.32,lowFogParams.w*.11);float n=lfNoise(q)*.72+lfNoise(q*2.3+h*.5)*.28;float edge=min(min(uv.x,1.-uv.x)*lowFogSite.x,min(uv.y,1.-uv.y)*lowFogSite.y);sumFog+=vertical*smoothstep(0.,min(5.,min(lowFogSite.x,lowFogSite.y)*.22),edge)*mix(.25,1.,smoothstep(.05,.9,n))*(1.-texture2D(lowFogMask,uv).r*.72)*stride;}c.rgb=mix(c.rgb,lowFogTint,1.-exp(-sumFog*lowFogParams.y*.42));}}
 if(sunShaftStrength>0.)c.rgb+=texture2D(sunShafts,vUv).r*sunShaftTint*sunShaftStrength;
 gl_FragColor=c;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 mat.fragmentShader='uniform sampler2D sunShafts; uniform float sunShaftStrength; uniform vec3 sunShaftTint;\n'+mat.fragmentShader;
 const quadScene=new T.Scene(),quadCamera=new T.Camera(),quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;quadScene.add(quad);
 return {target,ao,aoTarget,aoMat,aoScene,aoCamera,mat,quadScene,quadCamera,giTarget,giMat,giScene,giCamera,w,h,mobile,mode,aw,ah,failed:false};
}
// R238: bounded stationary-view temporal supersampling. Dynamic scenes keep spatial AA.
function makeTemporalR238(T,w,h){
 const target=()=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,stencilBuffer:false});
 const current=target(),history=[target(),target()];
 const uniforms={current:{value:current.texture},previous:{value:history[0].texture},blend:{value:0},pixel:{value:new T.Vector2(1/w,1/h)}};
 const vertexShader='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const material=new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,toneMapped:false,fragmentShader:`
 varying vec2 vUv;uniform sampler2D current,previous;uniform float blend;uniform vec2 pixel;
 void main(){vec3 c=texture2D(current,vUv).rgb,lo=c,hi=c;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 x=texture2D(current,clamp(vUv+vec2(float(i),float(j))*pixel,vec2(0.),vec2(1.))).rgb;lo=min(lo,x);hi=max(hi,x);}
 vec3 h=clamp(texture2D(previous,vUv).rgb,lo,hi);gl_FragColor=vec4(mix(c,h,blend),1.);
 }`});
 const output=new T.ShaderMaterial({uniforms:{source:{value:history[0].texture},pixel:{value:new T.Vector2(1/w,1/h)}},vertexShader,depthTest:false,depthWrite:false,toneMapped:true,fragmentShader:`varying vec2 vUv;uniform sampler2D source;uniform vec2 pixel;void main(){vec4 c=texture2D(source,vUv);vec3 a=texture2D(source,vUv+vec2(pixel.x,0.)).rgb,b=texture2D(source,vUv-vec2(pixel.x,0.)).rgb,d=texture2D(source,vUv+vec2(0.,pixel.y)).rgb,e=texture2D(source,vUv-vec2(0.,pixel.y)).rgb;vec3 lo=min(c.rgb,min(min(a,b),min(d,e))),hi=max(c.rgb,max(max(a,b),max(d,e)));float k=0.0;gl_FragColor=vec4(clamp(c.rgb+(c.rgb-(a+b+d+e)*.25)*k,lo,hi),c.a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const quadScene=new T.Scene(),cam=new T.Camera(),quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;quadScene.add(quad);
 return {current,history,material,output,quadScene,cam,quad,index:0,count:0,key:''};
}
export function renderPhotorealFrame(T,renderer,scene,camera,{enabled=true,force=false,onReady=()=>{},mode='auto',gi=false,temporal=false,detailSharp=false,temporalKey='',budget={},shafts=null,aoStrength=1}={}){
 scene.userData.formaSSGIR70=false;scene.userData.formaPostFXR236='pbr';scene.userData.formaTAAR238=0;
 if(!enabled||!camera?.isPerspectiveCamera||!renderer.extensions.has('EXT_color_buffer_float')){const p=pipelines.get(renderer);if(p?.temporal)p.temporal.count=0;renderer.render(scene,camera);return false;}
 const mobile=budget.compact??(typeof window!=='undefined'&&window.innerWidth<=850);
 const budgetKey=[mobile,budget.portable,budget.aoScale,budget.aoSamples,budget.giScale,budget.giSamples].join(':');
 const preferGTAO=mode==='gtao'||(mode==='auto'&&!mobile);
 if(preferGTAO&&!GTAO&&!loading&&!unavailable){loading=true;import('three/addons/postprocessing/GTAOPass.js').then(mod=>{GTAO=mod.GTAOPass;onReady();}).catch(e=>{unavailable=true;console.warn('FORMA GTAO unavailable; SSAO fallback',e);onReady();});}
 let selected=preferGTAO&&GTAO&&!unavailable?'gtao':'ssao';
 const sz=renderer.getDrawingBufferSize(new T.Vector2()),w=Math.max(1,Math.round(sz.x)),h=Math.max(1,Math.round(sz.y));
 let state=pipelines.get(renderer);
 if(state?.failed){renderer.render(scene,camera);return false;}
 // Rebuild on actual target size or tier change; never keep stale depth attachments.
 if(state&&(state.w!==w||state.h!==h||state.mode!==selected||state.budgetKey!==budgetKey)){releasePhotorealPipeline(renderer);state=null;}
 const oldTarget=renderer.getRenderTarget(),oldAuto=renderer.autoClear;
 let projection=null,hiddenGround=null;
 try{
  if(!state){state=makePipeline(T,renderer,scene,camera,w,h,mobile,selected,budget);state.budgetKey=budgetKey;pipelines.set(renderer,state);}
  const u=state.mat.uniforms;u.detailSharp.value=detailSharp?1:0;camera.updateMatrixWorld();const fogVolume=scene.formaGroundFogR268;u.lowFogActive.value=fogVolume?.active?1:0;if(fogVolume?.active){u.lowFogHeightMap.value=fogVolume.heightMap;u.lowFogMask.value=fogVolume.mask;u.lowFogSite.value.copy(fogVolume.site);u.lowFogBounds.value.set(fogVolume.minY,fogVolume.maxY);u.lowFogParams.value.set(fogVolume.height,fogVolume.density,fogVolume.softness,fogVolume.clock);u.lowFogTint.value.copy(fogVolume.tint);if(fogVolume.ground.visible){hiddenGround=fogVolume.ground;hiddenGround.visible=false;}}
  const useTAA=temporal&&!force&&w*h<2500000;
  let taa=state.temporal;
  if(useTAA){
   if(!taa)taa=state.temporal=makeTemporalR238(T,w,h);
   const key=temporalKey+'|'+camera.matrixWorld.elements.map(v=>v.toFixed(5)).join(',')+'|'+camera.projectionMatrix.elements.map(v=>v.toFixed(5)).join(',');
   if(taa.key!==key){taa.key=key;taa.count=0;}
   const jitter=[[-.25,-.1667],[.25,.1667],[-.375,.3889],[.125,-.3889]][taa.count%4];
   projection=camera.projectionMatrix.clone();camera.projectionMatrix.elements[8]+=2*jitter[0]/w;camera.projectionMatrix.elements[9]+=2*jitter[1]/h;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }else if(taa)taa.count=0;
  const winter=scene.userData.formaWinterLightingR250?1:0;u.winter.value=winter;if(state.aoMat){state.aoMat.uniforms.winter.value=winter;state.aoMat.uniforms.radius.value=winter?.75:scene.userData.formaSakuraR225?.42:scene.userData.formaLawnR86?.22:.65;}u.strength.value=winter?(mobile?.56:.59):scene.userData.formaLawnR86?(mobile?.30:.34):scene.userData.formaSakuraR225?(mobile?.40:.44):(mobile?.34:.41);
  u.strength.value*=aoStrength;
  u.cameraNear.value=camera.near;u.cameraFar.value=camera.far;
  renderer.setRenderTarget(state.target);renderer.autoClear=true;renderer.render(scene,camera);
  if(state.ao){
   if(state.winterAO!==winter){
    state.ao.updateGtaoMaterial({radius:winter?.75:scene.userData.formaSakuraR225?.38:scene.userData.formaLawnR86?.22:.85,thickness:winter?.18:scene.userData.formaSakuraR225?.14:scene.userData.formaLawnR86?.07:.28,distanceFallOff:1,scale:1.1,samples:16,screenSpaceRadius:false});
    state.winterAO=winter;
   }
   state.ao.camera=camera;state.ao.scene=scene;state.ao.render(renderer,null,state.target);
  }
  else{state.aoMat.uniforms.invProjection.value.copy(camera.projectionMatrixInverse);state.aoMat.uniforms.projectionScale.value=camera.projectionMatrix.elements[5];renderer.setRenderTarget(state.aoTarget);renderer.render(state.aoScene,state.aoCamera);}
  u.sunShaftStrength.value=0;
  if(shafts&&budget.shafts!==false){
   const sun=scene.getObjectByName('sun');
   if(sun){
    const direction=sun.position.clone().sub(sun.target.position).normalize(),forward=camera.getWorldDirection(new T.Vector3());
    const projected=camera.position.clone().addScaledVector(direction,Math.min(camera.far*.9,10000)).project(camera);
    const strength=shaftVisibility({...shafts,sunIntensity:sun.intensity,facing:direction.dot(forward),x:projected.x,y:projected.y});
    if(strength>0){
     if(!state.shafts)state.shafts=createSunShaftPass(T,w,h,{maxSide:budget.shaftWidth||192,portable:budget.portable!==false});
     state.shafts.render(renderer,state.target.depthTexture,new T.Vector2(projected.x*.5+.5,projected.y*.5+.5),performance.now(),temporalKey);
     u.sunShafts.value=state.shafts.texture;u.sunShaftTint.value.copy(sun.color);u.sunShaftStrength.value=strength;
    }
    scene.userData.formaSunShaftsV2={active:strength>0,strength,width:state.shafts?.size.width||0,height:state.shafts?.size.height||0};
   }
  }
  const doGI=gi&&selected==='gtao'&&!mobile;
  if(doGI){state.giMat.uniforms.invProjection.value.copy(camera.projectionMatrixInverse);renderer.setRenderTarget(state.giTarget);renderer.render(state.giScene,state.giCamera);}
  u.giEnabled.value=doGI?1:0;u.giStrength.value=doGI?(winter?.09:.16):0;
  u.inverseProjection.value.copy(camera.projectionMatrixInverse);u.cameraWorld.value.copy(camera.matrixWorld);
  const haze=scene.userData.formaAtmosphereR70||{};u.fogDensity.value=haze.density??0;u.fogStart.value=haze.start??22;if(scene.fog?.color)u.fogColor.value.copy(scene.fog.color);
  if(useTAA){
   renderer.setRenderTarget(taa.current);renderer.autoClear=true;renderer.render(state.quadScene,state.quadCamera);
   const dst=1-taa.index;taa.material.uniforms.previous.value=taa.history[taa.index].texture;taa.material.uniforms.blend.value=taa.count?Math.min(.55,taa.count/(taa.count+1)):0;
   taa.quad.material=taa.material;renderer.setRenderTarget(taa.history[dst]);renderer.render(taa.quadScene,taa.cam);
   taa.index=dst;taa.count=Math.min(4,taa.count+1);taa.output.uniforms.source.value=taa.history[dst].texture;
   taa.quad.material=taa.output;renderer.setRenderTarget(oldTarget);renderer.render(taa.quadScene,taa.cam);
   scene.userData.formaTAAR238=taa.count;if(taa.count<4)onReady();
  }else{renderer.setRenderTarget(oldTarget);renderer.autoClear=true;renderer.render(state.quadScene,state.quadCamera);}
  scene.userData.formaSSGIR70=doGI;scene.userData.formaPostFXR236=selected+(doGI?' + ssgi':'');
  return true;
 }catch(e){
  console.warn('FORMA R236 postFX fallback',e);releasePhotorealPipeline(renderer);
  if(selected==='gtao'){unavailable=true;onReady();}else pipelines.set(renderer,{failed:true});
  if(hiddenGround){hiddenGround.visible=true;hiddenGround=null;}if(projection){camera.projectionMatrix.copy(projection);camera.projectionMatrixInverse.copy(projection).invert();projection=null;}renderer.setRenderTarget(oldTarget);renderer.autoClear=oldAuto;renderer.render(scene,camera);return false;
 }finally{if(hiddenGround)hiddenGround.visible=true;if(projection){camera.projectionMatrix.copy(projection);camera.projectionMatrixInverse.copy(projection).invert();}renderer.setRenderTarget(oldTarget);renderer.autoClear=oldAuto;}
}
export function applyTurfVariation(mat){
 const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey?.()||'';
 mat.onBeforeCompile=function(shader,renderer){prior?.call(this,shader,renderer);
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFormaR66Turf;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFormaR66Turf=(modelMatrix*vec4(position,1.0)).xyz;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFormaR66Turf;').replace('#include <color_fragment>',`#include <color_fragment>
  vec2 pR66=vFormaR66Turf.xz;
  float mR66=sin(pR66.x*.48+sin(pR66.y*.27))*sin(pR66.y*.39+cos(pR66.x*.32));
  float nR66=sin(pR66.x*1.1+pR66.y*.83)*cos(pR66.y*1.37-pR66.x*.43);
  float lumR66=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lumR66),.13)*(.94+.14*mR66+.045*nR66);
 `);};
 mat.customProgramCacheKey=()=>key+'|forma-turf-r69';mat.needsUpdate=true;
}
export function createPreviewMeadow(T,grass,side){
 const length=1000,geometry=new T.PlaneGeometry(length,length);geometry.rotateX(-Math.PI/2);
 const uv=geometry.attributes.uv,ratio=length/side;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.5)*ratio+.5,(1-uv.getY(i)-.5)*ratio+.5);
 const mat=new T.MeshStandardMaterial({map:grass,color:'#dce0d1',roughness:.98,metalness:0,envMapIntensity:.20});applyTurfVariation(mat);
 const meadow=new T.Mesh(geometry,mat);meadow.name='forma-preview-horizon-meadow-r66';meadow.position.y=-.13;meadow.receiveShadow=true;meadow.castShadow=false;meadow.raycast=()=>{};return meadow;
}

/* Release optional postprocess targets before heavy GPU jobs or after loss. */
export function releasePhotorealPipeline(renderer){
 const p=pipelines.get(renderer);pipelines.delete(renderer);if(!p||p.failed)return;
 for(const r of [p.target,p.ao,p.aoTarget,p.aoMat,p.mat,p.giTarget,p.giMat]){try{r?.dispose();}catch{}}
 p.shafts?.dispose();
 if(p.temporal){const t=p.temporal;for(const x of [t.current,...t.history,t.material,t.output,t.quad.geometry])try{x.dispose()}catch{}}
 for(const scene of [p.quadScene,p.giScene,p.aoScene])scene?.traverse(n=>{if(n.isMesh)n.geometry?.dispose();});
}


