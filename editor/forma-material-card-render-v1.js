/* FORMA material catalog: actual WebGL PBR thumbnails, one renderer, cached and lazy. */
(()=>{'use strict';
const base='https://esm.sh/three@0.180.0',cache=new Map(),pending=new Map();
let engine=null,chain=Promise.resolve(),releaseTimer;
const pause=()=>new Promise(resolve=>setTimeout(resolve,35));
async function init(){
 if(engine)return engine;
 const [T,{RoomEnvironment},{RoundedBoxGeometry}]=await Promise.all([import(base),import(base+'/examples/jsm/environments/RoomEnvironment.js'),import(base+'/examples/jsm/geometries/RoundedBoxGeometry.js')]);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
 renderer.setSize(matchMedia('(any-pointer:coarse)').matches?600:900,matchMedia('(any-pointer:coarse)').matches?400:600,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.transmissionResolutionScale=1;
 const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(room,.045);room.dispose();pmrem.dispose();
 // A separate contrast studio for glass: broad softboxes and a dark reflection field.
 const studio=new T.Scene();studio.background=new T.Color('#17191d');
 const panels=[];function panel(w,h,x,y,z,brightness){
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),d=ctx.createImageData(128,128);
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){const v=Math.max(0,Math.min(1,(1-Math.max(Math.abs(i/63.5-1),Math.abs(j/63.5-1)))*7));const q=(j*128+i)*4;d.data[q]=d.data[q+1]=d.data[q+2]=Math.round(255*Math.pow(v,.5));d.data[q+3]=255}ctx.putImageData(d,0,0);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const g=new T.PlaneGeometry(w,h),m=new T.MeshBasicMaterial({map:t,color:new T.Color(brightness,brightness,brightness),side:T.DoubleSide,toneMapped:false}),p=new T.Mesh(g,m);p.position.set(x,y,z);p.lookAt(0,.75,0);studio.add(p);panels.push(g,m,t)
 }
 panel(2.5,3.8,-2.4,2.4,2.8,3.4);panel(.45,3.7,2.8,1.8,2.7,4.6);panel(3.4,1.15,0,3.8,.4,2.8);panel(1,3,-1.2,1.6,-3.4,1.5);
 const glassPMREM=new T.PMREMGenerator(renderer),glassEnv=glassPMREM.fromScene(studio,.015);glassPMREM.dispose();panels.forEach(p=>p.dispose());
 engine={T,renderer,env,glassEnv,RoundedBoxGeometry};return engine;
}
function disposeEngine(){if(!engine)return;engine.env.dispose();engine.glassEnv.dispose();engine.renderer.dispose();engine.renderer.forceContextLoss();engine=null}
function texture(T,src,key){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new T.Texture(i);t.colorSpace=key==='map'?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;ok(t)};i.onerror=no;i.src=src})}
async function draw(id){
 const {T,renderer,env,glassEnv,RoundedBoxGeometry}=await init(),d=await window.FormaMaterialPresets.record(id),glass=d.category==='Стекло',metal=d.category==='Металл',cloth=d.category==='Ткань',leather=d.category==='Кожа';
 const scene=new T.Scene();scene.background=new T.Color('#191b1e');scene.environment=env.texture;scene.environmentIntensity=1.1;
 const camera=new T.OrthographicCamera(-1.14,1.14,.76,-.76,.1,35);camera.position.set(0,.76,4);camera.lookAt(0,.76,0);
 const resources=new Set();
 // Optical studio background, kept separate from material colours.
 const bg=document.createElement('canvas');bg.width=384;bg.height=256;const bx=bg.getContext('2d'),grad=bx.createRadialGradient(185,95,8,185,95,230);grad.addColorStop(0,'#3b3d40');grad.addColorStop(.55,'#303235');grad.addColorStop(1,'#25272a');bx.fillStyle=grad;bx.fillRect(0,0,384,256);const backdrop=new T.CanvasTexture(bg);backdrop.colorSpace=T.SRGBColorSpace;resources.add(backdrop);
 function softShadow(x,y,z,w,h,opacity=.35){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(0,0,0,.95)');r.addColorStop(.55,'rgba(0,0,0,.4)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);resources.add(t);const q=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,opacity,depthWrite:false}),x,.71,-.25);q.castShadow=false;q.receiveShadow=false;return q}
 function clothSample(leather){const geo=new T.PlaneGeometry(1.84,1.22,144,108),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),u=x/.92,v=y/.61;const warp=x+.10*Math.sin(y*3.1)+.035*Math.sin(y*8.4+x*2);let z;
 if(leather)z=.075*Math.exp(-((u+.22)**2*4+(v-.12)**2*.9))+.035*Math.sin(x*4.1+y*2.2)+.012*Math.sin(y*7.3-x*3.6);
 else{const amp=.075+.035*Math.sin(y*3.4+.8)+.027*Math.cos(x*4.2);z=amp*Math.sin(warp*9.1)+.027*Math.sin(warp*17.8+y*1.7)+.034*Math.cos(x*3.3-y*4.6)}
 p.setXYZ(i,x+.014*Math.sin(y*8.2+x*3.1),y-.021*Math.cos(x*7.1+y*2.2)*Math.pow(Math.abs(v),2),z)}
 geo.computeVertexNormals();geo.setAttribute('uv1',geo.attributes.uv.clone());return geo}

 function add(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);scene.add(m);resources.add(geo);resources.add(mat);m.castShadow=true;m.receiveShadow=true;return m}
 function matte(c){return new T.MeshStandardMaterial({color:c,roughness:.83})}
 const floor=add(new T.PlaneGeometry(35,35),matte('#222428'),0,0,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;floor.material.roughness=.94;floor.visible=false;
 // Close-up samples do not need a distracting display pedestal.
 const hemi=new T.HemisphereLight('#fafcff','#a99e89',.65);scene.add(hemi);
 const light=new T.DirectionalLight('#fff8ee',2.25);light.position.set(-3,4,3);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-2.5;light.shadow.camera.right=2.5;light.shadow.camera.top=2.5;light.shadow.camera.bottom=-2.5;light.shadow.bias=-.00025;light.shadow.normalBias=.006;light.shadow.radius=3;scene.add(light);
 const fill=new T.DirectionalLight('#f3f5f8',.55);fill.position.set(2,2,2);scene.add(fill);const rim=new T.DirectionalLight('#fffdf9',.9);rim.position.set(.3,2,-2.5);scene.add(rim);
 const m=new T.MeshPhysicalMaterial({color:d.color,roughness:d.roughness,metalness:d.metalness||0,ior:d.ior||1.52,transmission:d.transmission||0,thickness:d.thickness||0,clearcoat:d.clearcoat||0,clearcoatRoughness:d.clearcoatRoughness||.3,anisotropy:d.anisotropy||0,specularIntensity:d.specularIntensity??1,dithering:true});resources.add(m);
 try{
 for(const k of ['map','normalMap','roughnessMap','bumpMap','aoMap','specularIntensityMap','metalnessMap'])if(d.maps?.[k]&&k in m){const t=await texture(T,d.maps[k],k);t.anisotropy=8;m[k]=t;resources.add(t)}
 m.sheen=d.sheen||0;m.sheenColor.set(d.color);m.sheenRoughness=cloth?.83:1;m.normalScale.setScalar((d.normal??.8)*(cloth?.65:leather?.75:1));m.bumpScale=(d.bump??0)/1000;if(m.aoMap)m.aoMapIntensity=.65;
 if(glass){
 // Macro architectural glass sample, without distracting miniature props.
 scene.background=backdrop;scene.environment=glassEnv.texture;scene.environmentIntensity=1.0;
 camera.fov=34;camera.position.set(1.12,1.32,2.72);camera.lookAt(0,.75,0);camera.updateProjectionMatrix();
 renderer.toneMappingExposure=.91;hemi.intensity=.32;light.intensity=1.15;fill.intensity=.25;
 const optics=window.FormaMaterialPresets.glassOptics(d);
 m.attenuationColor.set(optics.absorption);m.attenuationDistance=optics.distance;
 const thick=Math.max(.006,d.thickness||.008),displayThickness=Math.max(.018,thick*2.2);
 const edge=new T.MeshPhysicalMaterial({color:optics.edge,roughness:.11,ior:1.52,transmission:optics.edgePass*.85,thickness:Math.max(.018,thick*2),attenuationColor:optics.absorption,attenuationDistance:optics.distance,metalness:0,envMapIntensity:1});resources.add(edge);
 const sample=add(new RoundedBoxGeometry(1.82,1.20,displayThickness,4,Math.min(.005,displayThickness*.24)),m,0,.76,.10);
 sample.material=[edge,edge,edge,edge,m,m];sample.rotation.set(.025,-.035,0);sample.castShadow=false;sample.receiveShadow=false;
 // A narrow polished face bevel makes transparent samples readable at thumbnail size.
 const border=new T.MeshPhysicalMaterial({color:optics.edge,metalness:.12,roughness:.17,ior:1.52,envMapIntensity:1.6,transparent:true,opacity:d.pattern==='mirror'?.92:.85});resources.add(border);
 const edgeWidth=.009,faceZ=.10+displayThickness/2+.001;
 for(const [x,y,w,h] of [[0,.76+.596,1.82,edgeWidth],[0,.76-.596,1.82,edgeWidth],[-.906,.76,edgeWidth,1.20],[.906,.76,edgeWidth,1.20]]){const strip=add(new T.BoxGeometry(w,h,.004),border,x,y,faceZ);strip.castShadow=false;strip.receiveShadow=false}
 if(d.pattern==='flute'||d.pattern==='reed'){m.normalScale.setScalar(1.65);m.roughness=Math.max(.11,m.roughness)}
 softShadow(0,.003,.12,2.05,1.34,.30);
 }else if(cloth||leather){
 scene.background=backdrop;floor.material.color.set('#242629');scene.environment=glassEnv.texture;scene.environmentIntensity=.74;
 camera.position.set(.58,1.31,2.48);camera.fov=32;camera.lookAt(0,.78,0);camera.updateProjectionMatrix();
 renderer.toneMappingExposure=.90;hemi.intensity=.35;light.color.set('#ffffff');light.position.set(-2.6,2.0,1.4);light.intensity=2.0;fill.intensity=.40;rim.intensity=.72;
 if(cloth){
 const pass=d.fabricPass||0;m.side=T.DoubleSide;m.opacity=1-.78*pass;m.transparent=pass>.02;m.depthWrite=!m.transparent;
 
 const geo=clothSample(false);const sample=add(geo,m,0,.77,.10);sample.rotation.set(0,0,0);sample.castShadow=pass<.2;
 }else{
 const geo=clothSample(true);m.side=T.DoubleSide;const sample=add(geo,m,0,.77,.07);sample.rotation.set(0,0,0);
 }softShadow(0,.003,.1,2.08,1.37,.32);
 }else if(metal){
 // Large curved metallic coupon: highlight rolls over a bevel into the face.
 scene.background=backdrop;floor.material.color.set('#242629');scene.environment=glassEnv.texture;scene.environmentIntensity=1.05;
 camera.position.set(1.03,1.45,2.58);camera.fov=33;camera.lookAt(0,.77,0);camera.updateProjectionMatrix();
 renderer.toneMappingExposure=.96;hemi.intensity=.26;light.intensity=1.35;fill.intensity=.35;
 const geo=new RoundedBoxGeometry(1.82,1.20,.09,12,.046),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)+.035*(1-Math.min(1,(x/.91)**2)))}geo.computeVertexNormals();const sample=add(geo,m,0,.68,.05);sample.rotation.set(.015,-.025,0);sample.position.y=.76;softShadow(0,.003,.1,2.06,1.36,.33);
 }else{
 // Neutral daylight grazing along the grain; the colour texture remains unmodified.
 scene.background=backdrop;floor.material.color.set('#242629');scene.environment=glassEnv.texture;scene.environmentIntensity=.66;
 camera.position.set(.96,1.42,2.55);camera.fov=32;camera.lookAt(0,.76,0);camera.updateProjectionMatrix();
 renderer.toneMappingExposure=.82;hemi.color.set('#f4f5f6');hemi.groundColor.set('#aaa8a2');hemi.intensity=.45;light.color.set('#ffffff');light.position.set(-3,2.1,1.8);light.intensity=2.0;fill.color.set('#f3f5f7');fill.intensity=.42;
 // Preserve the proportions of the source grain, not a stretched 8:1 plank.
 for(const k of ['map','normalMap','roughnessMap','bumpMap','aoMap','specularIntensityMap','metalnessMap'])if(m[k]){const t=m[k],aspect=t.image.width/t.image.height;t.repeat.set(Math.min(1,(1.77/1.25)/aspect),1);t.center.set(.5,.5);t.offset.set((1-t.repeat.x)*.5,0);t.center.set(0,0)}
 m.normalScale.multiplyScalar(.34);m.bumpScale*=.3;const sample=add(new RoundedBoxGeometry(1.82,1.20,.065,6,.044),m,0,.76,.04);sample.rotation.set(.012,-.018,0);softShadow(0,.003,.1,2.06,1.36,.35);
 }
 // Same orthographic framing in every material category; no horizon or perspective distortion.
 camera.position.set(0,.76,4);camera.lookAt(0,.76,0);camera.updateProjectionMatrix();renderer.render(scene,camera);return renderer.domElement.toDataURL('image/webp',.92);
 }finally{renderer.toneMappingExposure=1.03;for(const r of resources)r.dispose();light.shadow.map?.dispose();scene.clear()}
}
function preview(id){const photo=window.FormaMaterialPresets?.entries.find(e=>e.id===id)?.preview;if(photo)return Promise.resolve(photo);if(cache.has(id))return Promise.resolve(cache.get(id));if(pending.has(id))return pending.get(id);
 clearTimeout(releaseTimer);
 const job=chain.then(async()=>{await pause();const src=await draw(id);cache.set(id,src);return src});
 pending.set(id,job);chain=job.catch(()=>{}).then(()=>{pending.delete(id);if(!pending.size){clearTimeout(releaseTimer);releaseTimer=setTimeout(disposeEngine,1500)}});return job;
}
function attach(el,id,{background=false}={}){const load=()=>preview(id).then(src=>{if(!el.isConnected)return;if(background)el.style.backgroundImage='url("'+src+'")';else el.src=src;el.dataset.rendered='pbr'}).catch(()=>{});
 if(typeof IntersectionObserver==='undefined'){load();return}const io=new IntersectionObserver(items=>{if(items.some(x=>x.isIntersecting)){io.disconnect();load()}},{rootMargin:'160px'});io.observe(el);setTimeout(()=>{if(!el.isConnected)io.disconnect()},2000)
}
window.FormaMaterialCards={preview,attach};
})();