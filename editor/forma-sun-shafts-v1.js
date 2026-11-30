/* Restrained screen-space solar scattering. Uses the alpha-tested beauty depth,
 * not billboard beams, bloom or a second scene render. It is an approximation
 * of atmospheric scattering and does not replace geometric shadows. */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function shaftVisibility({enabled=true,amount=18,elevation=0,weather='sunny',sunIntensity=0,facing=0,x=0,y=0,foliage=false,moving=false}={}){
 if(!enabled||moving||!foliage||amount<=0||elevation<=3||!['sunny','after-rain'].includes(weather)||sunIntensity<.35||facing<=.15||Math.abs(x)>1.12||Math.abs(y)>1.12)return 0;
 const edge=clamp((1.12-Math.max(Math.abs(x),Math.abs(y)))/.25,0,1);
 return clamp(amount,0,40)/100*.16*clamp(sunIntensity/3,0,1)*edge;
}
export function shaftBufferSize(width,height,maxSide=192){
 const scale=Math.min(1,maxSide/Math.max(1,width,height));
 return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
export function createSunShaftPass(T,width,height,{maxSide=192,portable=true}={}){
 const size=shaftBufferSize(width,height,maxSide),target=new T.WebGLRenderTarget(size.width,size.height,{type:T.UnsignedByteType,depthBuffer:false,stencilBuffer:false});
 const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,
  defines:{SHAFT_SAMPLES:portable?8:12},
  uniforms:{depth:{value:null},light:{value:new T.Vector2()},pixel:{value:new T.Vector2(1/Math.max(1,width),1/Math.max(1,height))}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUv;uniform sampler2D depth;uniform vec2 light,pixel;
  float skyAt(vec2 p){if(any(lessThan(p,vec2(0.)))||any(greaterThan(p,vec2(1.))))return 0.;return step(.99997,texture2D(depth,p).r);}
  void main(){
   vec2 delta=light-vUv;float dist=length(delta);float sum=0.,weights=0.,low=1.,high=0.;
   for(int i=0;i<SHAFT_SAMPLES;i++){
    float t=(float(i)+.5)/float(SHAFT_SAMPLES);vec2 p=vUv+delta*t*.96;
    float visible=skyAt(p),w=1.-t*.45;sum+=visible*w;weights+=w;low=min(low,visible);high=max(high,visible);
   }
   // Both an unobstructed sky and a completely blocked source yield zero beams.
   // A mixture of real depth occluders and sky gaps is required.
   float sunVisible=0.;
   for(int j=0;j<4;j++){float a=float(j)*1.5707963;sunVisible+=skyAt(light+vec2(cos(a),sin(a))*pixel*2.);}
   sunVisible*=.25;
   float shaft=sum/max(1.,weights)*(high-low)*sunVisible;
   shaft*=exp(-dist*2.4)*smoothstep(.005,.045,dist);
   shaft*=mix(.30,1.,skyAt(vUv));
   float border=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));
   shaft*=smoothstep(0.,.025,border);
   gl_FragColor=vec4(vec3(clamp(shaft,0.,1.)),1.);
  }`});
 const scene=new T.Scene(),camera=new T.Camera(),quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;scene.add(quad);
 let last=-Infinity,signature='';
 return {texture:target.texture,size,
  render(renderer,depth,light,now,revision){
   const key=light.x.toFixed(4)+':'+light.y.toFixed(4)+':'+revision;
   if(now-last<(portable?150:90)&&key===signature)return;
   const previous=renderer.getRenderTarget();material.uniforms.depth.value=depth;material.uniforms.light.value.copy(light);
   try{renderer.setRenderTarget(target);renderer.render(scene,camera);last=now;signature=key;}finally{renderer.setRenderTarget(previous);}
  },
  dispose(){target.dispose();material.dispose();quad.geometry.dispose();}
 };
}
