/* FORMA material catalog: actual WebGL PBR thumbnails, one renderer, cached and lazy. */
(()=>{'use strict';
const base='https://esm.sh/three@0.180.0',cache=new Map(),pending=new Map();
let engine=null,chain=Promise.resolve(),releaseTimer;
const pause=()=>new Promise(resolve=>setTimeout(resolve,35));
async function init(){
 if(engine)return engine;
 const [T,{RoomEnvironment},{RoundedBoxGeometry}]=await Promise.all([import(base),import(base+'/examples/jsm/environments/RoomEnvironment.js'),import(base+'/examples/jsm/geometries/RoundedBoxGeometry.js')]);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
 renderer.setSize(matchMedia('(any-pointer:coarse)').matches?480:720,matchMedia('(any-pointer:coarse)').matches?320:480,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.transmissionResolutionScale=1;
 const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(room,.045);room.dispose();pmrem.dispose();
 // A separate contrast studio for glass: broad softboxes and a dark reflection field.
 const studio=new T.Scene();studio.background=new T.Color('#17191d');
 const panels=[];function panel(w,h,x,y,z,brightness){const g=new T.PlaneGeometry(w,h),m=new T.MeshBasicMaterial({color:new T.Color(brightness,brightness,brightness),side:T.DoubleSide,toneMapped:false}),p=new T.Mesh(g,m);p.position.set(x,y,z);p.lookAt(0,.75,0);studio.add(p);panels.push(g,m)}
 panel(1.1,4.8,2.5,2.2,3.8,4.1);panel(.55,4,-3.5,1.8,2.5,2.8);panel(4,1.5,0,4,1.2,3.3);panel(2,3,-1.5,1,-3.8,1.1);
 const glassPMREM=new T.PMREMGenerator(renderer),glassEnv=glassPMREM.fromScene(studio,.015);glassPMREM.dispose();panels.forEach(p=>p.dispose());
 engine={T,renderer,env,glassEnv,RoundedBoxGeometry};return engine;
}
function disposeEngine(){if(!engine)return;engine.env.dispose();engine.glassEnv.dispose();engine.renderer.dispose();engine.renderer.forceContextLoss();engine=null}
function texture(T,src,key){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new T.Texture(i);t.colorSpace=key==='map'?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;ok(t)};i.onerror=no;i.src=src})}
async function draw(id){
 const {T,renderer,env,glassEnv,RoundedBoxGeometry}=await init(),d=await window.FormaMaterialPresets.record(id),glass=d.category==='Стекло',metal=d.category==='Металл',cloth=d.category==='Ткань',leather=d.category==='Кожа';
 const scene=new T.Scene();scene.background=new T.Color('#191b1e');scene.environment=env.texture;scene.environmentIntensity=1.1;
 const camera=new T.PerspectiveCamera(32,1.5,.1,35);camera.position.set(2.45,1.83,4.55);camera.lookAt(0,.69,0);
 const resources=new Set();
 function add(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);scene.add(m);resources.add(geo);resources.add(mat);m.castShadow=true;m.receiveShadow=true;return m}
 function matte(c){return new T.MeshStandardMaterial({color:c,roughness:.83})}
 const floor=add(new T.PlaneGeometry(35,35),matte('#222428'),0,0,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
 // Close-up samples do not need a distracting display pedestal.
 const hemi=new T.HemisphereLight('#fafcff','#a99e89',.65);scene.add(hemi);
 const light=new T.DirectionalLight('#fff8ee',2.25);light.position.set(-3,4,3);light.castShadow=true;light.shadow.mapSize.set(512,512);light.shadow.camera.left=-2.5;light.shadow.camera.right=2.5;light.shadow.camera.top=2.5;light.shadow.camera.bottom=-2.5;light.shadow.bias=-.0004;scene.add(light);
 const fill=new T.DirectionalLight('#e3efff',.55);fill.position.set(2,2,-2);scene.add(fill);
 const m=new T.MeshPhysicalMaterial({color:d.color,roughness:d.roughness,metalness:d.metalness||0,ior:d.ior||1.52,transmission:d.transmission||0,thickness:d.thickness||0,clearcoat:d.clearcoat||0,clearcoatRoughness:d.clearcoatRoughness||.3,anisotropy:d.anisotropy||0,specularIntensity:d.specularIntensity??1,dithering:true});resources.add(m);
 try{
 for(const k of ['map','normalMap','roughnessMap','bumpMap','aoMap','specularIntensityMap','metalnessMap'])if(d.maps?.[k]&&k in m){const t=await texture(T,d.maps[k],k);m[k]=t;resources.add(t)}
 m.sheen=d.sheen||0;m.sheenColor.set(d.color);m.sheenRoughness=.92;m.normalScale.setScalar(d.normal??.8);m.bumpScale=(d.bump??0)/1000;
 if(glass){
 // Macro architectural glass sample, without distracting miniature props.
 scene.background.set('#1b1e22');scene.environment=glassEnv.texture;scene.environmentIntensity=1.0;
 camera.fov=33;camera.position.set(1.05,1.29,2.55);camera.lookAt(0,.76,0);camera.updateProjectionMatrix();
 renderer.toneMappingExposure=.91;hemi.intensity=.32;light.intensity=1.15;fill.intensity=.25;
 // Contrast pattern behind the sample demonstrates transmission and distortion.
 const wall=add(new T.PlaneGeometry(8,5),matte('#292e33'),0,1.7,-1.05);wall.castShadow=false;
 for(let i=0;i<6;i++){const p=add(new T.BoxGeometry(.17,2.3,.025),matte(i%2?'#42494f':'#7b8589'),-.95+i*.37,1.0,-.86);p.castShadow=false}
 const diagonal=add(new T.BoxGeometry(2.4,.12,.035),matte('#a1aaa9'),0,.63,-.69);diagonal.rotation.z=.45;diagonal.castShadow=false;
 const optics=window.FormaMaterialPresets.glassOptics(d);
 m.attenuationColor.set(optics.absorption);m.attenuationDistance=optics.distance;
 const thick=Math.max(.006,d.thickness||.008),displayThickness=Math.max(.026,thick*3.4);
 const edge=new T.MeshPhysicalMaterial({color:optics.edge,roughness:.11,ior:1.52,transmission:optics.edgePass*.66,thickness:Math.max(.025,thick*3),attenuationColor:optics.absorption,attenuationDistance:optics.distance,metalness:0,envMapIntensity:1});resources.add(edge);
 const sample=add(new T.BoxGeometry(1.65,1.36,displayThickness),m,0,.76,.10);
 sample.material=[edge,edge,edge,edge,m,m];sample.rotation.y=-.26;sample.rotation.z=-.075;sample.castShadow=false;sample.receiveShadow=false;
 }else if(cloth||leather){
 scene.background.set('#191b1e');floor.material.color.set('#242629');scene.environment=glassEnv.texture;scene.environmentIntensity=.72;
 camera.position.set(.58,1.31,2.48);camera.fov=32;camera.lookAt(0,.78,0);camera.updateProjectionMatrix();
 renderer.toneMappingExposure=.87;hemi.intensity=.42;light.color.set('#fffdf8');light.position.set(-2.6,2.3,2.1);light.intensity=2.4;fill.intensity=.55;
 if(cloth){
 const pass=d.fabricPass||0;m.side=T.DoubleSide;m.opacity=1-.78*pass;m.transparent=pass>.02;m.depthWrite=!m.transparent;
 if(pass>.1){const wall=add(new T.PlaneGeometry(6,4),matte('#464b4d'),0,1.5,-.65);wall.castShadow=false;for(let i=0;i<5;i++){const stripe=add(new T.BoxGeometry(.10,1.8,.02),matte('#858d8c'),-.85+i*.42,.90,-.58);stripe.castShadow=false}}
 const geo=new T.PlaneGeometry(1.86,1.43,96,72),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.095*Math.sin(x*11.3)+.035*Math.sin(x*22.6+y*1.3)+.07*(x*x));p.setY(i,y-.025*Math.cos(x*8)*(y+.7)/1.4)}geo.computeVertexNormals();geo.setAttribute('uv1',geo.attributes.uv.clone());
 const sample=add(geo,m,0,.8,.12);sample.rotation.y=-.10;sample.rotation.z=-.045;sample.castShadow=pass<.2;
 }else{
 const geo=new T.PlaneGeometry(1.87,1.40,80,60),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.17*(1-Math.min(1,(x/.96)**2))+.055*Math.sin(y*7+x*2))}geo.computeVertexNormals();geo.setAttribute('uv1',geo.attributes.uv.clone());m.side=T.DoubleSide;
 const sample=add(geo,m,0,.79,.07);sample.rotation.y=-.12;sample.rotation.z=-.045;
 }
 }else if(metal){
 // Large curved metallic coupon: highlight rolls over a bevel into the face.
 scene.background.set('#191b1e');floor.material.color.set('#242629');scene.environment=glassEnv.texture;scene.environmentIntensity=1.12;
 camera.position.set(1.03,1.45,2.58);camera.fov=33;camera.lookAt(0,.77,0);camera.updateProjectionMatrix();
 renderer.toneMappingExposure=.96;hemi.intensity=.26;light.intensity=1.35;fill.intensity=.35;
 const sample=add(new RoundedBoxGeometry(1.80,1.28,.20,5,.093),m,0,.78,.05);sample.rotation.y=-.25;sample.rotation.x=-.10;sample.rotation.z=-.055;
 }else{
 // Neutral daylight grazing along the grain; the colour texture remains unmodified.
 scene.background.set('#191b1e');floor.material.color.set('#242629');scene.environment=glassEnv.texture;scene.environmentIntensity=.62;
 camera.position.set(.96,1.42,2.55);camera.fov=32;camera.lookAt(0,.76,0);camera.updateProjectionMatrix();
 renderer.toneMappingExposure=.82;hemi.color.set('#f4f5f6');hemi.groundColor.set('#aaa8a2');hemi.intensity=.45;light.color.set('#ffffff');light.position.set(-3,2.1,1.8);light.intensity=2.0;fill.color.set('#f3f5f7');fill.intensity=.42;
 const sample=add(new RoundedBoxGeometry(1.77,1.25,.085,3,.025),m,0,.77,.04);sample.rotation.y=-.18;sample.rotation.x=-.075;sample.rotation.z=-.045;
 }
 renderer.render(scene,camera);return renderer.domElement.toDataURL('image/webp',.88);
 }finally{renderer.toneMappingExposure=1.03;for(const r of resources)r.dispose();light.shadow.map?.dispose();scene.clear()}
}
function preview(id){if(cache.has(id))return Promise.resolve(cache.get(id));if(pending.has(id))return pending.get(id);
 clearTimeout(releaseTimer);
 const job=chain.then(async()=>{await pause();const src=await draw(id);cache.set(id,src);return src});
 pending.set(id,job);chain=job.catch(()=>{}).then(()=>{pending.delete(id);if(!pending.size){clearTimeout(releaseTimer);releaseTimer=setTimeout(disposeEngine,1500)}});return job;
}
function attach(el,id,{background=false}={}){const load=()=>preview(id).then(src=>{if(!el.isConnected)return;if(background)el.style.backgroundImage='url("'+src+'")';else el.src=src;el.dataset.rendered='pbr'}).catch(()=>{});
 if(typeof IntersectionObserver==='undefined'){load();return}const io=new IntersectionObserver(items=>{if(items.some(x=>x.isIntersecting)){io.disconnect();load()}},{rootMargin:'160px'});io.observe(el);setTimeout(()=>{if(!el.isConnected)io.disconnect()},2000)
}
window.FormaMaterialCards={preview,attach};
})();