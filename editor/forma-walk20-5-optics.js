/* Local reflection projection and Type C IES spot photometry for the WebGL editor. */
(() => {
 function parallax(T,material,box){
  if(material.userData.walk16Parallax)return;
  material.userData.walk16Parallax=true;
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|walk16-local-probe';
  material.onBeforeCompile=(shader,renderer)=>{
   compile.call(material,shader,renderer);
   Object.assign(shader.uniforms,box);
   shader.vertexShader='varying vec3 walk16World;\n'+shader.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nwalk16World=(modelMatrix*vec4(transformed,1.)).xyz;');
   shader.fragmentShader='varying vec3 walk16World;\nuniform vec3 walk16BoxMin,walk16BoxMax,walk16Probe;\n'+shader.fragmentShader;
   const environment=T.ShaderChunk.envmap_physical_pars_fragment.replace(
    'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',`
    reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
    if(all(greaterThanEqual(walk16World,walk16BoxMin))&&all(lessThanEqual(walk16World,walk16BoxMax))){
     vec3 safeRay=mix(vec3(-1.),vec3(1.),step(0.,reflectVec))*max(abs(reflectVec),vec3(.0001));
     vec3 distanceToFace=(mix(walk16BoxMin,walk16BoxMax,step(0.,reflectVec))-walk16World)/safeRay;
     float distanceToRoom=min(distanceToFace.x,min(distanceToFace.y,distanceToFace.z));
     reflectVec=normalize(walk16World+reflectVec*distanceToRoom-walk16Probe);
    }`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',environment);
  };
  material.needsUpdate=true;
 }
 function windowSun(T,material,lens){
  if(material.userData.walk16Sun||!material.isMeshStandardMaterial)return;
  material.userData.walk16Sun=true;
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|walk2089-sun-'+lens.count;
  material.onBeforeCompile=(shader,renderer)=>{
   compile.call(material,shader,renderer);
   Object.assign(shader.uniforms,lens.uniforms);
   shader.vertexShader='varying vec3 walk16SunWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nwalk16SunWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
   shader.fragmentShader=`
    varying vec3 walk16SunWorld;
    uniform vec3 walk16SunDirection;
    uniform vec4 walk16WindowAxis[${lens.count}];
    uniform vec4 walk16WindowSize[${lens.count}];
    uniform float walk16Sheer;
    float walk16SunTransmission(){
     float transmission=0.;
     for(int i=0;i<${lens.count};i++){
      vec4 axis=walk16WindowAxis[i],size=walk16WindowSize[i];
      float denominator=dot(walk16SunDirection.xz,axis.zw);
      if(denominator>=-.0001)continue;
      float t=dot(axis.xy-walk16SunWorld.xz,axis.zw)/denominator;
      if(t<0.)continue;
      vec3 hit=walk16SunWorld+t*walk16SunDirection;
      float lateral=abs(dot(hit.xz-axis.xy,vec2(axis.w,-axis.z)));
      float edge=min(size.x-lateral,min(hit.y-size.y,size.z-hit.y));
      // Solar angular radius (about 0.27 degrees); aperture penumbra grows with travel distance.
      float feather=clamp(.003+max(0.,t)*.00465,.004,.035);
      // WALK 20.8.8: transmitted light is spread by voile, not just attenuated.
      float textile=size.w>=0.?clamp((1.-size.w)*2.5,0.,1.):clamp(walk16Sheer,0.,1.);
      float broad=clamp(.065+t*.085,.085,.38);
      float beam=smoothstep(-feather,feather,edge);
      float spread=smoothstep(-broad,broad,edge);
      // A narrow transmitted lobe plus a wide forward-scattering lobe.
      float aperture=mix(beam,mix(beam,spread,.82),textile);
      float cloth=smoothstep(size.x*.55,size.x*.73,lateral)*walk16Sheer;
      transmission=max(transmission,aperture*(size.w>=0.?mix(.96,clamp(size.w,0.,1.),.65):mix(.96,.60,cloth)));
     }
     return transmission;
    }
   `+shader.fragmentShader;
   const lighting=T.ShaderChunk.lights_fragment_begin.replace(
    'getDirectionalLightInfo( directionalLight, directLight );',
    'getDirectionalLightInfo( directionalLight, directLight );\n directLight.color *= walk16SunTransmission();');
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',lighting);
  };
  material.needsUpdate=true;
 }
 function parseIES(text){
  const tilt=/^TILT\s*=\s*([^\r\n]+)/im.exec(text);
  if(tilt?.[1].trim().toUpperCase()!=='NONE')throw Error('Поддерживаются профили Type C с TILT=NONE');
  const values=text.slice(tilt.index+tilt[0].length).trim().split(/[\s,]+/).map(Number);
  const [, , multiplier,nv,nh,type]=values;
  if(type!==1||![nv,nh].every(Number.isInteger)||nv<2||nh<1||nv*nh>60000||
     values.length<13+nv+nh+nv*nh||values.some(v=>!Number.isFinite(v)))throw Error('Некорректный файл IES Type C');
  const vertical=values.slice(13,13+nv),horizontal=values.slice(13+nv,13+nv+nh);
  const candela=values.slice(13+nv+nh,13+nv+nh+nv*nh).map(v=>Math.max(0,v*multiplier));
  const ordered=a=>a.every((v,i)=>v>=0&&(!i||v>a[i-1]));
  const max=Math.max(...candela),azimuth=horizontal[nh-1];
  if(!ordered(vertical)||!ordered(horizontal)||horizontal[0]!==0||!(max>0)||
      ![0,90,180,360].includes(azimuth)||vertical[nv-1]>180)throw Error('Неподдерживаемая симметрия IES');
  const sample=(theta,phi)=>{
   if(theta<vertical[0]||theta>vertical[nv-1])return 0;
   if(azimuth===0)phi=0;
   if(azimuth===90){phi%=180;if(phi>90)phi=180-phi}
   if(azimuth===180&&phi>180)phi=360-phi;
   const bracket=(a,value)=>{
    const hi=a.findIndex(v=>v>=value);
    if(hi<=0)return [Math.max(0,hi),Math.max(0,hi),0];
    return [hi-1,hi,(value-a[hi-1])/(a[hi]-a[hi-1])];
   };
   const [a,b,x]=bracket(vertical,theta),[c,d,y]=bracket(horizontal,phi);
   const lo=candela[c*nv+a]*(1-x)+candela[c*nv+b]*x;
   const hi=candela[d*nv+a]*(1-x)+candela[d*nv+b]*x;
   return (lo*(1-y)+hi*y)/max;
  };
  return {sample,angle:Math.min(85,vertical[nv-1])*Math.PI/180};
 }
 function iesMap(T,text){
  const {sample,angle}=parseIES(text),size=192,data=new Uint16Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=(2*(x+.5)/size-1),v=(2*(y+.5)/size-1);
   const theta=Math.atan(Math.hypot(u,v)*Math.tan(angle))*180/Math.PI;
   const phi=(Math.atan2(v,u)*180/Math.PI+360)%360;
   const i=4*(y*size+x),n=T.DataUtils.toHalfFloat(sample(theta,phi));
   data[i]=data[i+1]=data[i+2]=n;data[i+3]=15360;
  }
  const map=new T.DataTexture(data,size,size,T.RGBAFormat,T.HalfFloatType);
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  let omega=0;
  for(let theta=.5;theta<angle*180/Math.PI;theta++){
   let mean=0;
   for(let phi=0;phi<360;phi+=15)mean+=sample(theta,phi)/24;
   omega+=mean*Math.sin(theta*Math.PI/180)*2*Math.PI*Math.PI/180;
  }
  return {map,angle,sample,omega};
 }
 window.FormaWalk16Optics={parallax,iesMap,windowSun};
})();
