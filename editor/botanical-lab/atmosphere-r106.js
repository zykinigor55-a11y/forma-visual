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
 // Calibrated display sky: independent from HDR environment exposure; same sun vector.
 const n=256,data=new Uint8Array(n*n*4);
 function hash(x,y,k){x=((x%k)+k)%k;y=((y%k)+k)%k;const f=Math.sin(x*127.1+y*311.7+k*19.19)*43758.5453;return f-Math.floor(f)}
 function noise(u,v,k){const x=u*k,y=v*k,i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (hash(i,j,k)*(1-a)+hash(i+1,j,k)*a)*(1-b)+(hash(i,j+1,k)*(1-a)+hash(i+1,j+1,k)*a)*b}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,f=.55*noise(u,v,5)+.25*noise(u,v,11)+.13*noise(u,v,23)+.07*noise(u,v,47),k=(y*n+x)*4,q=Math.round(clamp((f-.40)*1.8,0,1)*255);data[k]=data[k+1]=data[k+2]=q;data[k+3]=255}
 const cloudTex=new T.DataTexture(data,n,n);cloudTex.wrapS=cloudTex.wrapT=T.RepeatWrapping;cloudTex.magFilter=T.LinearFilter;cloudTex.minFilter=T.LinearMipmapLinearFilter;cloudTex.generateMipmaps=true;cloudTex.needsUpdate=true;
 const blueU={sunDir:{value:new T.Vector3(0,1,0)},blueAmount:{value:.8},cloudAmount:{value:.32},cloudMap:{value:cloudTex}};
 const gl=renderer.getContext(),halfSupported=renderer.extensions.has('EXT_color_buffer_float');let opticalSamples=0;
 try{const a=gl.getInternalformatParameter(gl.RENDERBUFFER,halfSupported?gl.RGBA16F:gl.RGBA8,gl.SAMPLES),d=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES);opticalSamples=Array.from(a||[]).filter(n=>n>=2&&n<=4&&Array.from(d||[]).includes(n)).sort((a,b)=>a-b)[0]||0}catch(_){}
 const coverageSupported=opticalSamples>0&&!!gl.getContextAttributes()?.antialias;
 function setClouds(v){blueU.cloudAmount.value=clamp(v/100,0,1)}

 const blueMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:true,uniforms:blueU,vertexShader:'varying vec3 vDirection;void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 vDirection;uniform vec3 sunDir;uniform float blueAmount,cloudAmount;uniform sampler2D cloudMap;
 void main(){vec3 d=normalize(vDirection);float height=max(d.y,0.);float t=pow(smoothstep(0.,.82,height),.72);
 vec3 horizon=mix(vec3(.34,.49,.66),vec3(.26,.43,.65),blueAmount);
 vec3 zenith=mix(vec3(.055,.17,.37),vec3(.018,.095,.265),blueAmount);
 vec3 c=mix(horizon,zenith,t);\n vec2 cuv=d.xz/max(.12,height);cuv=vec2(cuv.x*.27+cuv.y*.12,cuv.y*.74-cuv.x*.26);float n=texture2D(cloudMap,cuv*.70).r;float wisps=texture2D(cloudMap,vec2(cuv.x*.51,cuv.y*2.4)+.17).r;float cloud=smoothstep(.31,.75,n*.63+wisps*.37)*smoothstep(.05,.25,height)*cloudAmount*.44;c=mix(c,vec3(.77,.83,.89),cloud);
 float mu=clamp(dot(d,normalize(sunDir)),0.,1.);float halo=pow(mu,18.)*.10+pow(mu,220.)*.38;
 float disc=smoothstep(cos(.0057),cos(.0038),mu);
 c+=vec3(1.,.90,.75)*(halo+disc*5.0);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const blueSky=new T.Mesh(new T.SphereGeometry(1,32,20),blueMat);blueSky.scale.setScalar(460);blueSky.frustumCulled=false;blueSky.renderOrder=-9;blueSky.visible=false;scene.add(blueSky);
 const pmrem=new T.PMREMGenerator(renderer);let env=null,envKey='',lastPreset=null;
 const uniforms={formaFogDensity:{value:.004},formaFogHeight:{value:.10},formaFogBase:{value:.2},formaDistanceHaze:{value:.0017}};
 const patched=new WeakSet();
 const grade={value:.55},skyGain={value:1},localLight={value:0};
 function setBlue(amount){blueU.blueAmount.value=clamp(amount/100,0,1)}
 function setContrast(amount){grade.value=clamp(amount/100,0,1)}
 function gradeShader(shader,isSky=false){shader.uniforms.formaGrade=grade;shader.uniforms.formaSkyGain=skyGain;shader.fragmentShader='uniform float formaGrade; uniform float formaSkyGain;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',(isSky?'gl_FragColor.rgb *= formaSkyGain;\n':'')+'#include <tonemapping_fragment>\n#ifdef TONE_MAPPING\n float formaL=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722)); float formaC=clamp(formaL,0.,1.); float formaT=formaC+formaGrade*1.25*(formaC-.40)*formaC*(1.-formaC); gl_FragColor.rgb*=mix(1.,max(.72,formaT/max(formaC,.0001)),step(.0001,formaC));\n#endif');}
 worldSky.material.onBeforeCompile=shader=>gradeShader(shader,true);worldSky.material.customProgramCacheKey=()=> 'forma-sky-r103';
 function patch(m){
  if(!m||patched.has(m)||!m.fog||m.isShaderMaterial)return;patched.add(m);
  const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=function(shader,r){prior.call(this,shader,r);Object.assign(shader.uniforms,uniforms);gradeShader(shader);if(m.isMeshStandardMaterial){shader.uniforms.formaLocalLight=localLight;shader.fragmentShader='uniform float formaLocalLight;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.directDiffuse*=1.+.20*formaLocalLight; reflectedLight.directSpecular*=1.+.24*formaLocalLight; reflectedLight.indirectDiffuse*=1.-.06*formaLocalLight; float formaDirect=dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722)); float formaShade=1.-smoothstep(.025,.22,formaDirect); reflectedLight.indirectDiffuse*=1.+.16*formaShade*formaLocalLight;');}
   shader.vertexShader=shader.vertexShader.replace('#include <fog_pars_vertex>','#include <fog_pars_vertex>\n#ifdef USE_FOG\n varying float vFormaWorldY;\n#endif').replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\n vec4 formaP=vec4(transformed,1.);\n #ifdef USE_BATCHING\n formaP=batchingMatrix*formaP;\n #endif\n #ifdef USE_INSTANCING\n formaP=instanceMatrix*formaP;\n #endif\n vFormaWorldY=(modelMatrix*formaP).y;\n#endif');
   shader.fragmentShader=shader.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n#ifdef USE_FOG\n varying float vFormaWorldY;uniform float formaFogDensity,formaFogHeight,formaFogBase,formaDistanceHaze;\n#endif').replace('#include <fog_fragment>','#ifdef USE_FOG\n float formaYA=max(-2.,cameraPosition.y-formaFogBase);float formaYB=max(-2.,vFormaWorldY-formaFogBase);float formaA=exp(-formaYA*formaFogHeight);float formaB=exp(-formaYB*formaFogHeight);float formaD=(formaYB-formaYA)*formaFogHeight;float formaAvg=abs(formaD)<.0001?formaA:(formaA-formaB)/formaD;float formaFog=1.-exp(-max(0.,vFogDepth-3.)*(formaDistanceHaze+formaFogDensity*max(0.,formaAvg))*mix(.42,1.,smoothstep(5.,36.,vFogDepth)));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(formaFog,0.,.94));\n#endif');
  };m.customProgramCacheKey=()=>key+'|forma-height-fog-r10';m.needsUpdate=true;
 }
 function patchScene(root){root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))patch(m)})}
 function setFog(p,amount){
  const dark=p.time==='night'||p.time==='blue-hour',mist=p.weather==='fog',cloudy=['overcast','snow','rain','after-rain'].includes(p.weather),v=amount/100;
  uniforms.formaFogDensity.value=v*(mist?.022:cloudy?.0048:.0027)*(dark?.70:1);
  uniforms.formaFogHeight.value=mist?.19:.115;uniforms.formaFogBase.value=.18;
  uniforms.formaDistanceHaze.value=v*(mist?.0033:cloudy?.0016:.0011);
 }
 function setSky(p,useHDR,amount,dayPro=true){
  lastPreset=p;setFog(p,amount);
  const dark=p.time==='night'||p.time==='blue-hour',cloudy=['overcast','snow','rain','after-rain','fog'].includes(p.weather);
  const clearDay=dayPro&&p.time==='day'&&p.weather==='sunny';worldSky.visible=!dark&&!clearDay;blueSky.visible=clearDay;gradientSky.visible=dark;localLight.value=clearDay?1:0;skyGain.value=clearDay?.53:cloudy?.92:p.time==='evening'?.84:.76;
  const u=worldSky.material.uniforms;
  u.turbidity.value=clearDay?1.9:cloudy?8:2.0+p.ambient.haze*.075;
  u.rayleigh.value=clearDay?2.6:cloudy?1.35:2.15;u.mieCoefficient.value=clearDay?.0025:cloudy?.016:.004;u.mieDirectionalG.value=.78;
  u.sunPosition.value.copy(sun.position).sub(sun.target.position).normalize();blueU.sunDir.value.copy(u.sunPosition.value);if(clearDay)scene.fog.color.set('#b5cbd9');
  const key=p.id+':'+useHDR+':'+clearDay;
  if(key===envKey)return;envKey=key;
  if(env){scene.environment=null;env.dispose();env=null}
  if(useHDR&&!dark){
   const envScene=new T.Scene(),s=new Sky();s.scale.setScalar(10);
   for(const k of ['turbidity','rayleigh','mieCoefficient','mieDirectionalG'])s.material.uniforms[k].value=u[k].value;
   s.material.uniforms.sunPosition.value.copy(u.sunPosition.value);envScene.add(s);
   const old=renderer.toneMappingExposure;try{renderer.toneMappingExposure=1;env=pmrem.fromScene(envScene,.055,.1,100);scene.environment=env.texture;scene.environmentIntensity=clearDay?.14:cloudy?.25:.21;}finally{renderer.toneMappingExposure=old;s.geometry.dispose();s.material.dispose()}
  }
 }
 function follow(){worldSky.position.copy(camera.position);blueSky.position.copy(camera.position);gradientSky.position.copy(camera.position)}
 // Contact shadows: tiny procedural alpha texture; shared geometry; no shadow-map draw for far foliage.
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(13,20,10,.66)');g.addColorStop(.32,'rgba(13,20,10,.48)');g.addColorStop(.74,'rgba(13,20,10,.12)');g.addColorStop(1,'rgba(13,20,10,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const contactTex=new T.CanvasTexture(c);contactTex.colorSpace=T.SRGBColorSpace;const contactGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),contactMat=new T.MeshBasicMaterial({map:contactTex,transparent:true,depthWrite:false,opacity:.47,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide});patch(contactMat);
 let contact=null;const dummy=new T.Object3D();
 function contacts(items,enabled){if(contact){scene.remove(contact);contact.dispose();contact=null}if(!items.length)return;contact=new T.InstancedMesh(contactGeo,contactMat,items.length);for(let i=0;i<items.length;i++){const p=items[i];dummy.position.set(p.x,.006,p.z);dummy.rotation.set(0,p.rot||0,0);dummy.scale.set(p.width,1,p.depth||p.width);dummy.updateMatrix();contact.setMatrixAt(i,dummy.matrix)}contact.instanceMatrix.needsUpdate=true;contact.computeBoundingSphere();contact.visible=enabled;contact.renderOrder=1;scene.add(contact)}
 function showContacts(on){if(contact)contact.visible=on;contactMat.opacity=lastPreset?.time==='night'?.25:.47}

 // One optical pass, with depth-aware solar occlusion and HDR highlight glow.
 let target=null,baseExposure=1,exposure=1;
 const postScene=new T.Scene(),postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const U={tColor:{value:null},tDepth:{value:null},sunUV:{value:new T.Vector2()},pixel:{value:new T.Vector2()},aspect:{value:1},radius:{value:.008},power:{value:0},disk:{value:1},bloom:{value:.36},flare:{value:.48},rays:{value:0},tint:{value:new T.Color('#fff0d9')}};
 const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:true,uniforms:U,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 vUv;uniform sampler2D tColor,tDepth;uniform vec2 sunUV,pixel;uniform float aspect,radius,power,disk,bloom,flare,rays;uniform vec3 tint;
 float skyAt(vec2 p){if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 0.;return step(.9999995,texture2D(tDepth,p).r);}
 float dist(vec2 a,vec2 b){vec2 d=a-b;return length(vec2(d.x*aspect,d.y));}
 vec3 bright(vec2 p){return max(texture2D(tColor,clamp(p,0.,1.)).rgb-vec3(1.05),vec3(0.));}
 void main(){vec3 c=texture2D(tColor,vUv).rgb;
 if(bloom>.001){vec2 p=pixel*3.5;c+=(bright(vUv+vec2(p.x,0.))+bright(vUv-vec2(p.x,0.))+bright(vUv+vec2(0.,p.y))+bright(vUv-vec2(0.,p.y)))*bloom*.20;}
 if(power>.001){float r=dist(vUv,sunUV),aa=max(pixel.y*1.4,.0004);vec2 k=vec2(radius/aspect,radius)*.65;float vis=(skyAt(sunUV)+skyAt(sunUV+vec2(k.x,0.))+skyAt(sunUV-vec2(k.x,0.))+skyAt(sunUV+vec2(0.,k.y))+skyAt(sunUV-vec2(0.,k.y)))*.20;
 c+=tint*(1.-smoothstep(radius-aa,radius+aa,r))*skyAt(vUv)*disk*power*7.;
 c+=tint*(exp(-r*r/max(radius*radius*22.,.00001))*.55+exp(-r*r/.013)*.14)*vis*bloom*power;
 if(flare>.001&&vis>.001){vec2 axis=vec2(.5)-sunUV;float g1=dist(vUv,sunUV+axis*1.48),g2=dist(vUv,sunUV+axis*2.06),g3=dist(vUv,sunUV+axis*.72);float ghosts=exp(-g1*g1/.0018)*.12+exp(-g2*g2/.006)*.07+exp(-g3*g3/.00035)*.16;float ring=exp(-pow((g2-.065)/.005,2.))*.026;c+=(vec3(1.,.86,.67)*ghosts+vec3(.72,.86,.88)*ring)*flare*vis*power;}
 if(rays>.001){float acc=0.;for(int i=0;i<12;i++){float t=(float(i)+.5)/12.;acc+=skyAt(mix(vUv,sunUV,t*.96))*(1.-t*.42);}c+=tint*acc/12.*exp(-r*r*5.)*rays*power*.24;}}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 mat.onBeforeCompile=shader=>gradeShader(shader);mat.customProgramCacheKey=()=> 'forma-optics-r103';
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;postScene.add(quad);
 const proj=new T.Vector3(),dir=new T.Vector3(),viewDir=new T.Vector3(),half=renderer.extensions.has('EXT_color_buffer_float');
 function exposureBase(v){baseExposure=v;exposure=v;renderer.toneMappingExposure=v}
 function draw(opts={}){
 follow();camera.updateMatrixWorld();camera.getWorldDirection(viewDir);dir.copy(sun.position).sub(sun.target.position).normalize();proj.copy(camera.position).addScaledVector(dir,100).project(camera);
 const near=(worldSky.visible||blueSky.visible)&&sun.intensity>.25&&dir.y>0&&viewDir.dot(dir)>.25&&Math.abs(proj.x)<1.65&&Math.abs(proj.y)<1.65;
 const inside=near&&Math.abs(proj.x)<.98&&Math.abs(proj.y)<.98,cloudy=lastPreset&&['overcast','snow','rain','after-rain'].includes(lastPreset.weather),power=near?(cloudy?.24:lastPreset?.weather==='fog'?.72:1):0;
 const goal=baseExposure*(opts.autoExposure&&inside?1-.10*power:1);exposure+=(goal-exposure)*.075;renderer.toneMappingExposure=exposure;
 const bloom=opts.bloom==='strong'?.85:opts.bloom==='subtle'?.36:0,flare=opts.flare==='cinematic'?1.15:opts.flare==='subtle'?.48:0,rays=opts.rays==='high'?.72:opts.rays==='low'?.32:0;
 if(!(near&&(opts.disk||bloom||flare||rays))&&!(half&&bloom&&opts.fullBloom)){renderer.render(scene,camera);return}
 const size=renderer.getDrawingBufferSize(new T.Vector2());if(!target||target.width!==size.x||target.height!==size.y){target?.dispose();target=new T.WebGLRenderTarget(size.x,size.y,{type:half?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false});target.depthTexture=new T.DepthTexture(size.x,size.y,T.UnsignedIntType);target.samples=coverageSupported?opticalSamples:0;}
 renderer.setRenderTarget(target);try{renderer.render(scene,camera)}finally{renderer.setRenderTarget(null)}
 U.tColor.value=target.texture;U.tDepth.value=target.depthTexture;U.sunUV.value.set(proj.x*.5+.5,proj.y*.5+.5);U.pixel.value.set(1/size.x,1/size.y);U.aspect.value=size.x/size.y;
 U.radius.value=Math.tan((dir.y<.24?.66:.48)*Math.PI/360)/(2*Math.tan(camera.fov*Math.PI/360));U.power.value=power;U.disk.value=opts.disk?1:0;U.bloom.value=bloom*(blueSky.visible?1.20:1);U.flare.value=flare;U.rays.value=rays;U.tint.value.copy(sun.color).lerp(new T.Color('#ffffff'),.35);renderer.render(postScene,postCamera);
 }

 return {patch,patchScene,setFog,setSky,contacts,showContacts,follow,draw,exposureBase,setContrast,setBlue,setClouds,coverageSupported,opticalSamples};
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
