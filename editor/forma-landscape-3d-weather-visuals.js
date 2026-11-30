/* FORMA: lightweight WebGL weather preview, never modifying saved object positions.
 * Exact authored % lives in doc.atmosphere.effects; photographic Nano Banana
 * receives exact values separately. This preview is a fast visual approximation.
 */
import {normalizeWeatherEffects,weatherEffectsVisible} from './forma-landscape-weather-effects.js?v=R244';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const randSeed=(seed)=>{let x=seed>>>0;return ()=>((x=(x*1664525+1013904223)>>>0)/4294967296)};
function hashString(v){let h=2166136261>>>0;for(const c of String(v)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
// R242: deterministic smooth multiscale snow cover, no sparkle.
function snowNoise(x,z){
 const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz;
 const u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
 const h=(a,b)=>{let n=Math.imul(a+1337,374761393)+Math.imul(b+7919,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
 return (h(ix,iz)*(1-u)+h(ix+1,iz)*u)*(1-v)+(h(ix,iz+1)*(1-u)+h(ix+1,iz+1)*u)*v;
}
function snowField(x,z){return .62*snowNoise(x*.65,z*.65)+.26*snowNoise(x*2.1+12,z*2.1)+.12*snowNoise(x*6.4,z*6.4+23);}
function snowMask(x,z,p){if(p>=.999)return 1;if(p<=0)return 0;return clamp((p-snowField(x,z)+.07)/.14,0,1);}
// R248: distance to the actual paving boundary, including flat end caps.
// Only the outer edges of a ribbon are used; internal cross-sections are not boundaries.
function pathDistanceR244(paths){
 const cell=2,grid=new Map(),pad=1.4;
 const bin=(points,kind)=>{const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minZ=Math.min(...points.map(p=>p.z)),maxZ=Math.max(...points.map(p=>p.z));const item={points,kind};for(let ix=Math.floor((minX-pad)/cell);ix<=Math.floor((maxX+pad)/cell);ix++)for(let iz=Math.floor((minZ-pad)/cell);iz<=Math.floor((maxZ+pad)/cell);iz++){const k=ix+':'+iz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(item);}};
 for(const rows of paths||[]){if(rows.length<2)continue;const edge=rows.map((r,i)=>{if(Number.isFinite(r.lx)&&Number.isFinite(r.rx))return [{x:r.lx,z:r.lz},{x:r.rx,z:r.rz}];const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;return [{x:r.x-dz/l*r.w,z:r.z+dx/l*r.w},{x:r.x+dz/l*r.w,z:r.z-dx/l*r.w}];});
 for(let i=1;i<edge.length;i++){const a=edge[i-1],b=edge[i];bin([a[0],a[1],b[1],b[0]],'face');bin([a[0],b[0]],'edge');bin([a[1],b[1]],'edge');}bin(edge[0],'edge');bin(edge[edge.length-1],'edge');}
 const seg=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/Math.max(1e-10,dx*dx+dz*dz),0,1);return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);};
 return (x,z)=>{let d=Infinity,inside=false;for(const item of grid.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[]){const p=item.points;if(item.kind==='edge'){d=Math.min(d,seg(x,z,p[0],p[1]));continue;}let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)hit=!hit;}inside=inside||hit;}return inside?-d:d;};
}
function smoothR248(x){x=clamp(x,0,1);return x*x*(3-2*x);}
function clearMaskR244(d,clear){return 1-clear*(1-smoothR248((d+.22)/.14));}
function snowAtlas(T,coverage,side,distance,clear,waterMask=()=>1){
 const size=side<=55?768:512,el=document.createElement('canvas');el.width=el.height=size;const ctx=el.getContext('2d');if(!ctx)return null;
 const img=ctx.createImageData(size,size),p=coverage/100;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const wx=(x/(size-1)-.5)*side,wz=(.5-y/(size-1))*side;const mask=snowMask(wx,wz,p)*clearMaskR244(distance(wx,wz),clear)*waterMask(wx,wz);const v=Math.round(220+22*snowNoise(wx*3.2,wz*3.2)+9*snowNoise(wx*13.7,wz*13.7));const i=(y*size+x)*4;img.data[i]=v;img.data[i+1]=v+2;img.data[i+2]=v+3;img.data[i+3]=Math.round(mask*255);}
 ctx.putImageData(img,0,0);const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function snowMicroR242(T,side){
 const size=128,data=new Uint8Array(size*size*4);
 // Seamless matte granular height; no specular noise or animated glints.
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const a=x/size*Math.PI*2,b=y/size*Math.PI*2;let n=0;for(let k=1;k<=6;k++){const f=k*2+1;n+=Math.sin(a*f+b*(k+2)+k*1.73)*Math.cos(b*f-a*(k+1)+k*.7)/(k+1);}const v=Math.round(clamp(128+40*n,0,255));data.set([v,v,v,255],(y*size+x)*4);}
 const t=new T.DataTexture(data,size,size,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(side/.85,side/.85);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
export function addSnowToPlant(T,group,plant,atmosphere){
 const {snow}=weatherEffectsVisible(atmosphere);
 const controls=normalizeWeatherEffects(atmosphere?.effects);
 const strength=controls.snowTrees;
 const species=String(plant?.catalogId||plant?.type||'');
 const conifer=/pine|spruce|fir|thuja|juniper|cypress|cedar|hemlock/i.test(species);
 if(!snow||strength<3||!conifer||!group||!T.InstancedMesh)return null;
 const count=Math.min(92,Math.round(strength*.82));
 if(!count)return null;
 const h=clamp(Number(plant.height)||7,1,40),width=clamp(Number(plant.diameter||plant.width)||3,.4,15);
 const rnd=randSeed(hashString(plant.id||species));
 const m=new T.MeshStandardMaterial({color:'#DCE5E8',roughness:.94,metalness:0,
  transparent:true,opacity:clamp(.40+strength*.005,0,.90),depthWrite:false});
 const g=new T.SphereGeometry(1,6,4),snowMesh=new T.InstancedMesh(g,m,count),dummy=new T.Object3D();
 for(let i=0;i<count;i++){
  const t=(species.includes('pine')?.48:.15)+rnd()*(species.includes('pine')?.46:.78);
  const radius=(width*.50)*(1-t*.82)*(species.includes('pine')?1.28:1);
  const angle=rnd()*Math.PI*2,rad=radius*(.50+rnd()*.52),length=width*(.025+rnd()*.028);
  dummy.position.set(Math.cos(angle)*rad,h*t+.012,Math.sin(angle)*rad);
  dummy.scale.set(length,.012+rnd()*.027,length*(.49+rnd()*.34));
  dummy.rotation.set(0,rnd()*Math.PI*2,0);dummy.updateMatrix();
  snowMesh.setMatrixAt(i,dummy.matrix);
 }
 snowMesh.instanceMatrix.needsUpdate=true;
 snowMesh.castShadow=false;snowMesh.receiveShadow=true;
 snowMesh.userData.formaWeatherPreview=true;
 group.add(snowMesh);return snowMesh;
}
function addSnowGround(T,root,terrainMesh,effects,paths,options={}){
 const intensity=effects.snowGround;if(intensity<=0||!terrainMesh)return;
 const geom=terrainMesh.geometry.clone(),positions=geom.getAttribute('position');geom.computeBoundingBox();
 const side=Math.max(1,geom.boundingBox.max.x-geom.boundingBox.min.x,geom.boundingBox.max.z-geom.boundingBox.min.z);
 const distance=pathDistanceR244(paths),clear=effects.pathClear/100;const map=snowAtlas(T,intensity,side,distance,clear,options.waterSnowMask);if(!map){geom.dispose();return;}const micro=snowMicroR242(T,side);
 const depth=effects.snowDepth/100,relief=effects.snowRelief/100,drifts=effects.snowDrifts/100,p=intensity/100;
 for(let i=0;i<positions.count;i++){const x=positions.getX(i),z=positions.getZ(i),mask=snowMask(x,z,p)*(options.waterSnowMask?.(x,z)??1);
  const swell=Math.pow(snowNoise(x*.29+13,z*.29),2.4),rough=snowNoise(x*1.45,z*1.45+17)-.5;
  const d=distance(x,z),cleared=clearMaskR244(d,clear);const natural=Math.max(0,depth*(.76+.56*relief*rough)+drifts*depth*1.2*swell);const transition=smoothR248((d+.16)/.40);const edgeHeight=.085+(natural-.085)*transition;const bank=Number.isFinite(d)?Math.exp(-Math.pow((d-.37)/.34,2))*smoothR248((d+.05)/.22):0;const layer=.003+Math.max(0,natural*(1-clear)+clear*edgeHeight)*mask*cleared+bank*clear*(effects.pathBanks/100)*(effects.pathBankHeight/100)*(.76+.30*snowNoise(x*1.2,z*1.2))*p;
  positions.setY(i,positions.getY(i)+layer);
 }
 positions.needsUpdate=true;geom.computeVertexNormals();geom.computeBoundingBox();geom.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({map,bumpMap:micro,bumpScale:.008+.028*relief,roughness:1,metalness:0,color:'#ffffff',envMapIntensity:.32,alphaTest:.5,transparent:false,depthWrite:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide});
 const seaPlanes=(options.seaSnowPlanes||[]).slice(0,8);if(seaPlanes.length){mat.onBeforeCompile=sh=>{sh.uniforms.snowCoast310={value:seaPlanes.map(p=>new T.Vector4(p.nx,p.nz,p.offset,p.margin))};sh.vertexShader='varying vec2 snowXZ310;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsnowXZ310=position.xz;');sh.fragmentShader='varying vec2 snowXZ310; uniform vec4 snowCoast310['+seaPlanes.length+'];\n'+sh.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nfor(int i=0;i<'+seaPlanes.length+';i++){vec4 p=snowCoast310[i];if(dot(snowXZ310,p.xy)+p.z>=-p.w)discard;}');};mat.customProgramCacheKey=()=> 'snow-coast-clip-r310-'+seaPlanes.length;}
 // Reuse plot-aligned contact AO; no extra fullscreen pass or texture allocation.
 const contact=terrainMesh.material?.aoMap;if(contact){mat.aoMap=contact;mat.aoMapIntensity=.72;}
 const mesh=new T.Mesh(geom,mat);mesh.name='forma-settled-ground-snow-r242';mesh.receiveShadow=true;mesh.castShadow=false;mesh.raycast=()=>{};
 mesh.userData.formaWeatherPreview=true;mesh.userData.textures=[map,micro];root.add(mesh);
}
function addPathDustR244(T,root,effects){
 if(effects.snowGround<=0||effects.pathDust<=0||effects.pathClear<=0)return;
 const targets=[];root.traverse(n=>{if(n.isMesh&&n.userData.formaPavingR244&&n.visible)targets.push(n);});
 for(const n of targets){const geo=n.geometry.clone(),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.009);p.needsUpdate=true;geo.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({color:'#e4e9ec',roughness:1,metalness:0,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const dust=effects.pathDust/100*effects.snowGround/100;mat.onBeforeCompile=sh=>{sh.uniforms.dustR244={value:dust};sh.vertexShader='varying vec3 pathP244;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npathP244=position;');sh.fragmentShader='varying vec3 pathP244; uniform float dustR244;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float grain=.5+.24*sin(pathP244.x*14.1+sin(pathP244.z*9.3))*cos(pathP244.z*13.7)+.18*sin(pathP244.x*31.1+pathP244.z*23.4);
 if(dustR244<.999&&grain>dustR244+.075)discard;`);};mat.customProgramCacheKey=()=> 'forma-dust-r244';
 const cover=new T.Mesh(geo,mat);cover.name='forma-path-dust-r244';cover.receiveShadow=true;cover.raycast=()=>{};cover.userData.formaWeatherPreview=true;n.add(cover);
 }
}
function addSnowfall(T,root,site,intensity){
 if(intensity<2)return;
 const rnd=randSeed(81923),count=Math.min(600,Math.round(intensity*5.3));
 const points=[],w=site.width||30,h=site.height||40;
 for(let i=0;i<count;i++){
  points.push((rnd()-.5)*w,.3+rnd()*17,(rnd()-.5)*h);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d');const g=ctx.createRadialGradient(32,32,1,32,32,29);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.36,'rgba(255,255,255,.9)');g.addColorStop(.72,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const sprite=new T.CanvasTexture(canvas);
 const sizes=new Float32Array(count);for(let i=0;i<count;i++)sizes[i]=.45+rnd()*.85;geometry.setAttribute('formaFlakeSize',new T.BufferAttribute(sizes,1));
 const material=new T.PointsMaterial({color:'#F2F5F7',map:sprite,size:.037+intensity*.00036,transparent:true,opacity:Math.min(.78,.38+intensity*.004),alphaTest:.025,depthWrite:false,sizeAttenuation:true});
 material.onBeforeCompile=shader=>{shader.vertexShader='attribute float formaFlakeSize;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size * formaFlakeSize;');};material.customProgramCacheKey=()=> 'forma-soft-flakes-r244';
 const mesh=new T.Points(geometry,material);
 mesh.userData.formaWeatherPreview=true;mesh.userData.textures=[sprite];mesh.userData.livePrecipitationR217={kind:'snow',initial:Float32Array.from(points),width:w,depth:h};mesh.frustumCulled=false;
 root.add(mesh);
}
function addRain(T,root,site,precipitation){
 if(precipitation<2)return;
 const n=Math.min(500,Math.max(25,Math.round(precipitation*4.5)));
 const rnd=randSeed(91389),verts=[],w=site.width||30,h=site.height||40;
 for(let i=0;i<n;i++){
  const x=(rnd()-.5)*w,z=(rnd()-.5)*h,y=1.5+rnd()*15;
  const l=.08+.21*precipitation/100+rnd()*.22;
  verts.push(x,y,z,x-.044*l,y-l,z+.026*l);
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 const mat=new T.LineBasicMaterial({color:'#BECED9',transparent:true,
  opacity:.045+.18*precipitation/100,depthWrite:false});
 mat.onBeforeCompile=shader=>{shader.vertexShader='varying float formaRainDepth;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nformaRainDepth=-mvPosition.z;');shader.fragmentShader='varying float formaRainDepth;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=smoothstep(.20,1.7,formaRainDepth)*(1.-smoothstep(13.,35.,formaRainDepth));\n#include <opaque_fragment>');};
 mat.customProgramCacheKey=()=> 'forma-rain-depth-r270';
 const mesh=new T.LineSegments(geom,mat);
 mesh.userData.formaWeatherPreview=true;mesh.userData.livePrecipitationR217={kind:'rain',initial:Float32Array.from(verts),width:w,depth:h};mesh.frustumCulled=false;
 root.add(mesh);
}
function addPuddles(T,root,site,groundAt,intensity,paths=[],options={}){
 if(intensity<2)return;
 const rnd=randSeed(372091),w=site.width||30,h=site.height||40,zones=[];
 const amount=intensity/100;
 const mat=new T.ShaderMaterial({uniforms:{reflection:{value:null},reflectionMatrix:{value:new T.Matrix4()},ready:{value:0},skyTint:{value:new T.Color('#64707a')},clock:{value:0},rain:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:true,
 vertexShader:`varying vec2 vPuddleUv; varying vec3 vPuddleWorld; varying vec4 vReflection;
 uniform mat4 reflectionMatrix;
 void main(){vPuddleUv=uv;vec4 world=modelMatrix*vec4(position,1.);vPuddleWorld=world.xyz;vReflection=reflectionMatrix*world;gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`varying vec2 vPuddleUv;varying vec3 vPuddleWorld;varying vec4 vReflection;
 uniform sampler2D reflection;uniform vec3 skyTint;uniform float ready,clock,rain;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){
 float edge=1.-smoothstep(.76,1.,length(vPuddleUv*2.-1.));if(edge<.01)discard;
 vec3 V=normalize(cameraPosition-vPuddleWorld);
 float fres=.035+.965*pow(1.-clamp(V.y,0.,1.),4.);
 vec2 p=vPuddleWorld.xz*3.;vec2 cell=floor(p);vec2 q=fract(p)-vec2(.2+.6*hash(cell),.2+.6*hash(cell+19.));
 float r=length(q),phase=fract(clock*.85+hash(cell+7.));
 float ring=sin((r-phase*.7)*55.)*exp(-pow((r-phase*.7)*12.,2.))*(1.-phase)*rain;
 vec2 uv=vReflection.xy/max(.0001,vReflection.w)*.5+.5;
 uv+=normalize(q+vec2(.0001))*ring*.0022;
 float valid=ready*step(.001,vReflection.w)*step(.002,uv.x)*step(.002,uv.y)*step(uv.x,.998)*step(uv.y,.998);
 vec3 reflected=skyTint*.65;
 if(valid>.5)reflected=texture2D(reflection,clamp(uv,.002,.998)).rgb;
 vec3 bottom=vec3(.025,.029,.024);
 vec3 color=mix(bottom,reflected,clamp(.31+fres*.65,.0,.96));
 color+=vec3(.006)*abs(ring);
 gl_FragColor=vec4(color,edge*.90);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 mat.userData.formaPlanarR273=true;
 // Each path pool has its own asymmetric silhouette; lawn pools keep R369.
 const outlineR370=(a,shape)=>shape?1+shape.amp*Math.sin(a*2+shape.phase)+.11*Math.sin(a*3+shape.phase*.71)+.055*Math.cos(a*5-shape.phase)+.035*Math.sin(a*7+shape.phase*1.3):1+.12*Math.sin(a*3+1.7)+.07*Math.sin(a*7+2.5);
 const make=(x,z,rx,rz,angle,base,grass,shape=null)=>{
  const c=Math.cos(angle),s=Math.sin(angle),pts=[0,0,0],uv=[.5,.5],idx=[],height=base(x,z)+(grass?.010:.005);
  for(let i=0;i<=32;i++){const a=i/32*Math.PI*2,r=outlineR370(a,shape),u=Math.cos(a)*rx*r,v=Math.sin(a)*rz*r,dx=u*c-v*s,dz=u*s+v*c;pts.push(dx,Math.max(grass?-.010:-.004,base(x+dx,z+dz)-height+(grass?.006:.002)),dz);uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));if(i<32)idx.push(0,i+2,i+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);mesh.position.set(x,height,z);mesh.userData.formaWeatherPreview=true;mesh.userData.formaPuddleR272=true;mesh.userData.formaPathPuddleR368=!grass;mesh.raycast=()=>{};mesh.renderOrder=4;root.add(mesh);
  if(grass)zones.push({x,z,rx:rx*.68,rz:rz*.68}); // leave living blades at shallow pool margins
 };
 // R370: sparse, deterministic but non-periodic shallow pools on existing wet paving.
 // Use a separate random stream: the lawn pool layout is unchanged.
 let made=0;const pathCenters=[],pathRnd=randSeed(918371);
 const containsQuad=(x,z,a,b)=>{
  const v=[[a.lx,a.lz],[a.rx,a.rz],[b.rx,b.rz],[b.lx,b.lz]];
  if(v.some(p=>p.some(q=>!Number.isFinite(q))))return false;
  let inside=false;for(let i=0,j=3;i<4;j=i++){const p=v[i],q=v[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])inside=!inside;}
  return inside;
 };
 for(const rows of paths){
  if(rows.length<2)continue;
  const segments=[];let length=0,area=0;
  for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i],d=Math.hypot(b.x-a.x,b.z-a.z);if(d<.001)continue;segments.push({a,b,d,start:length});length+=d;area+=d*(a.w+b.w);}
  if(length<.45||!segments.length)continue;
  const count=Math.min(3,Math.max(1,Math.floor(length/2.8)),Math.max(1,Math.ceil(amount*3)));
  const areaBudget=area*(.025+.065*amount);let used=0,placed=0;
  const inside=(x,z)=>segments.some(s=>containsQuad(x,z,s.a,s.b));
  for(let attempt=0;attempt<count*28&&placed<count;attempt++){
   // Random arc length, not equally spaced rows; stable across camera movement.
   const distance=length*(.07+.86*pathRnd()),seg=segments.find(s=>distance<=s.start+s.d)||segments[segments.length-1];
   const t=(distance-seg.start)/seg.d,{a,b}=seg,dx=(b.x-a.x)/seg.d,dz=(b.z-a.z)/seg.d,w=a.w+(b.w-a.w)*t;
   if(w<.18)continue;
   const style=pathRnd(),rx=Math.min(length*.20,.19+pathRnd()*(.30+amount*.54)),rz=Math.min(w*.37,style<.38?rx*(.20+.18*pathRnd()):rx*(.43+.37*pathRnd()));
   if(rx<.09||rz<.035)continue;
   const angle=Math.atan2(dz,dx)+(pathRnd()-.5)*.70,side=(pathRnd()<.5?-1:1)*w*(.18+pathRnd()*.36);
   const x=a.x+(b.x-a.x)*t-dz*side,z=a.z+(b.z-a.z)*t+dx*side;
   const shape={phase:pathRnd()*Math.PI*2,amp:.06+pathRnd()*.14},estimate=Math.PI*rx*rz*1.2;
   if(used+estimate>areaBudget||pathCenters.some(p=>Math.hypot(p.x-x,p.z-z)<p.len+rx+.42))continue;
   if(!inside(x,z))continue;
   const cy=groundAt(x,z),cs=Math.cos(angle),sn=Math.sin(angle);let valid=true;
   for(let j=0;j<48;j++){const theta=j/48*Math.PI*2,r=outlineR370(theta,shape)*1.04,u=Math.cos(theta)*rx*r,v=Math.sin(theta)*rz*r,px=x+u*cs-v*sn,pz=z+u*sn+v*cs;if(!inside(px,pz)||Math.abs(groundAt(px,pz)-cy)>.035){valid=false;break;}}
   if(!valid)continue;
   make(x,z,rx,rz,angle,(px,pz)=>groundAt(px,pz)+(options.pathSurfaceOffset??.075),false,shape);
   pathCenters.push({x,z,len:rx});used+=estimate;placed++;made++;
  }
 }
 // Lawn: reject houses, other paving and water; reserve a gap in the grass.
 const maxGrass=Math.max(3,Math.round(5+amount*13)),allowed=options.lawnAllowed||(()=>true),base=options.lawnHeight||groundAt;
 for(let k=0,tries=0;k<maxGrass&&tries<maxGrass*35;tries++){
  const x=(rnd()-.5)*w*.82,z=(rnd()-.5)*h*.82,rx=.30+rnd()*(.35+amount*.38),rz=.20+rnd()*(.30+amount*.22);
  if(zones.some(p=>Math.hypot(p.x-x,p.z-z)<Math.max(rx,rz)+Math.max(p.rx,p.rz)+.35))continue;
  if(![0,1,2,3,4,5,6,7].every(i=>allowed(x+Math.cos(i*Math.PI/4)*rx*1.15,z+Math.sin(i*Math.PI/4)*rz*1.15)))continue;
  if(!allowed(x,z)||Math.abs(base(x-rx,z)-base(x+rx,z))>.09||Math.abs(base(x,z-rz)-base(x,z+rz))>.09)continue;
  make(x,z,rx,rz,0,base,true);k++;
 }
 root.userData.formaPuddleZonesR272=zones;
 if(!made&&!zones.length)mat.dispose();
}
export function addWeatherSceneVisuals(T,root,terrainMesh,doc,terrainAt,paths=[],options={}){
 if(!root||!doc)return;
 const state=doc.atmosphere||{},effects=normalizeWeatherEffects(state.effects);
 const {snow,rain}=weatherEffectsVisible(state);
 if(snow){
  addSnowGround(T,root,terrainMesh,effects,paths,options);
  addPathDustR244(T,root,effects);
  addSnowfall(T,root,doc.site,effects.snowfall);
 }
 if(rain){
  if(state.weather==='rain')addRain(T,root,doc.site,effects.rainIntensity);
  addPuddles(T,root,doc.site,terrainAt,effects.puddles,paths,options);
 }
}
export function applyWetMaterialResponse(root,atmosphere){
 if(!root)return;
 const effects=normalizeWeatherEffects(atmosphere?.effects),
  {rain}=weatherEffectsVisible(atmosphere);
 const strength=rain?effects.surfaceWetness/100:0;
 const materials=new Set(),metal=new Set(),paving=new Set();
 root.traverse?.(object=>{
  if(!object.isMesh||object.userData?.formaWeatherPreview)return;
  const tag=String(object.userData?.architecturePart||'');
  // All real roof/front/terrace constructions and weatherable path/fill
  // assets, but NEVER interiors, glazing, or natural leaves.
  if(!object.userData?.ground&&!object.userData?.formaWeatherableSurface&&
    !(/^alpha-/.test(tag)&&!/interior|glass|pane|gasket|warm-luminaire/.test(tag)))return;
  for(const m of (Array.isArray(object.material)?object.material:[object.material]))
   if(m&&Number.isFinite(m.roughness)){materials.add(m);if(object.userData?.formaPavingR244)paving.add(m);if(/roof|standing-seam|flashing|ridge/.test(tag)||m.metalness>.42)metal.add(m);}
 });
 for(const m of materials){
  if(!m.userData)m.userData={};
  if(m.userData.formaDryRoughness===undefined)m.userData.formaDryRoughness=m.roughness;
  // No fake mirror-like roof: even at 100%, retain material roughness.
  const roofMetal=metal.has(m),path=paving.has(m);m.roughness=clamp(m.userData.formaDryRoughness*(1-strength*(roofMetal?.20:path?.72:.66)),roofMetal?Math.min(m.userData.formaDryRoughness,.30):.15,1);
  if(m.userData.formaDryEnvR270===undefined)m.userData.formaDryEnvR270=m.envMapIntensity??1;
  m.envMapIntensity=m.userData.formaDryEnvR270*(1+strength*(roofMetal?.10:path?2.05:.38));
  if(m.color){if(!m.userData.formaDryColorR269)m.userData.formaDryColorR269=m.color.clone();m.color.copy(m.userData.formaDryColorR269).multiplyScalar(1-strength*(path?.30:.12));}
  if(path){
   // Spatially varying thin water film on the existing paving mesh, not a new overlay.
   if(!m.userData.formaWetFilmR271){
    const wet={value:0},prior=m.onBeforeCompile,key=m.customProgramCacheKey?.()||'';
    m.userData.formaWetFilmR271=wet;
    m.onBeforeCompile=function(shader,renderer){prior?.call(this,shader,renderer);shader.uniforms.formaWetFilm=wet;
     shader.vertexShader='varying vec3 formaWetWorld;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nformaWetWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
     shader.fragmentShader='varying vec3 formaWetWorld; uniform float formaWetFilm;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat wetPattern=.5+.21*sin(formaWetWorld.x*2.1+sin(formaWetWorld.z*3.2))+.16*cos(formaWetWorld.z*4.1+formaWetWorld.x*1.3)+.08*sin(formaWetWorld.x*19.7+formaWetWorld.z*13.1);roughnessFactor=mix(roughnessFactor,mix(.095,.34,clamp(wetPattern,0.,1.)),formaWetFilm);');
    };m.customProgramCacheKey=()=>key+'|wet-film-r295';
   }
   m.userData.formaWetFilmR271.value=strength;
  }
  m.needsUpdate=true;
 }
}
export function applyWetLawnR271(root,atmosphere){
 if(!root)return;const wet=weatherEffectsVisible(atmosphere).rain?normalizeWeatherEffects(atmosphere?.effects).surfaceWetness/100:0;
 const seen=new Set();root.traverse(n=>{if(!n.isMesh)return;for(const m of Array.isArray(n.material)?n.material:[n.material]){
  if(!m?.isMeshStandardMaterial||seen.has(m))continue;seen.add(m);m.userData=m.userData||{};
  const u=m.userData,base=u.formaDryGrassR271||(u.formaDryGrassR271={color:m.color.clone(),rough:m.roughness,env:m.envMapIntensity??1,coat:m.clearcoat,coatRough:m.clearcoatRoughness});
  m.color.copy(base.color).multiplyScalar(1-wet*.15);m.roughness=Math.max(.22,base.rough*(1-wet*.56));m.envMapIntensity=base.env*(1+wet*1.65);
  if(m.isMeshPhysicalMaterial){m.clearcoat=Math.max(base.coat||0,wet*.32);m.clearcoatRoughness=wet>0?.24:base.coatRough;}
 }});
}

/** Time-based precipitation, no geometry rebuild while recording. */
export function tickPrecipitationR217(root,seconds,wind,groundAt){
 if(!root)return false;
 let active=false;
 const wrap=(v,n)=>((v+n/2)%n+n)%n-n/2;
 for(const mesh of root.children){
  const p=mesh.userData.livePrecipitationR217;if(!p||!mesh.visible)continue;
  const a=mesh.geometry.attributes.position.array,base=p.initial,rain=p.kind==='rain',stride=rain?6:3;
  const w=Math.max(1,p.width),d=Math.max(1,p.depth),strength=Math.max(0,Math.min(1,wind/100));
  for(let i=0;i<a.length;i+=stride){
   const seed=i*.173,fall=rain?7.5+1.8*Math.sin(seed):.48+.32*(.5+.5*Math.sin(seed));
   const dx=seconds*strength*(rain?3.4:1.3),dz=seconds*strength*(rain?1.15:.45);
   const x=wrap(base[i]+dx+(rain?0:.24*Math.sin(seconds*.8+seed)),w);
   const z=wrap(base[i+2]+dz+(rain?0:.18*Math.cos(seconds*.6+seed)),d);
   const y=groundAt(x,z)+.15+(((base[i+1]-seconds*fall)%17)+17)%17;
   a[i]=x;a[i+1]=y;a[i+2]=z;
   if(rain){const l=Math.max(.08,base[i+1]-base[i+4]);a[i+3]=x-l*strength*.43;a[i+4]=y-l;a[i+5]=z-l*strength*.15;}
  }
  mesh.geometry.attributes.position.needsUpdate=true;active=true;
 }
 return active;
}


// One shared planar reflection, projected in world space. Flat/near-flat
// puddles share a representative plane; uneven terrain is an approximation.
const planarR273=new WeakMap();
export function releasePuddleReflectionR273(renderer){const p=planarR273.get(renderer);if(p){p.target?.dispose();planarR273.delete(renderer);}}
export function updatePuddleReflectionR273(T,renderer,scene,root,camera,{mobile=false,low=false,force=false,raining=false,hide=[],revision=0}={}){
 if(!root||!camera?.isPerspectiveCamera)return;
 const puddles=root.children.filter(n=>n.visible&&n.userData?.formaPuddleR272&&n.material?.userData?.formaPlanarR273);
 if(!puddles.length){releasePuddleReflectionR273(renderer);return;}
 const now=performance.now(),mats=new Set(puddles.map(n=>n.material)),uniforms=[...mats].map(m=>m.uniforms);
 for(const u of uniforms){u.clock.value=now*.001;u.rain.value=raining?1:0;if(scene.fog?.color)u.skyTint.value.copy(scene.fog.color);}
 let p=planarR273.get(renderer);
 const size=force&&!low?512:low?160:mobile?256:512,aspect=Math.max(.3,Math.min(3,camera.aspect));
 const width=Math.max(64,Math.round(size*Math.min(1,aspect))),height=Math.max(64,Math.round(size/Math.max(1,aspect)));
 if(!p||p.width!==width||p.height!==height){
  releasePuddleReflectionR273(renderer);
  p={width,height,target:new T.WebGLRenderTarget(width,height,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,stencilBuffer:false}),cam:new T.PerspectiveCamera(),matrix:new T.Matrix4(),last:-Infinity,cost:0,valid:false,revision:null,key:''};
  p.target.texture.colorSpace=T.LinearSRGBColorSpace;planarR273.set(renderer,p);
 }
 const apply=()=>{for(const u of uniforms){u.reflection.value=p.target.texture;u.reflectionMatrix.value.copy(p.matrix);u.ready.value=p.valid?1:0;}};
 apply();
 camera.updateMatrixWorld(true);
 const key=camera.matrixWorld.elements.map(v=>v.toFixed(3)).join(',')+'|'+camera.projectionMatrix.elements.map(v=>v.toFixed(4)).join(',');
 const interval=Math.max(low?800:mobile?280:120,p.cost*(mobile?5:3));
 if(!force&&p.valid&&((now-p.last<interval)||(key===p.key&&p.revision===revision&&now-p.last<(raining?1400:4500))))return;
 const pathPools=puddles.filter(n=>n.userData.formaPathPuddleR368);const candidates=pathPools.length?pathPools:puddles;const nearest=[...candidates].sort((a,b)=>a.position.distanceToSquared(camera.position)-b.position.distanceToSquared(camera.position)).slice(0,5);const heights=nearest.map(n=>n.position.y).sort((a,b)=>a-b),level=heights[Math.floor(heights.length/2)];
 const c=p.cam,eye=camera.getWorldPosition(new T.Vector3()),direction=camera.getWorldDirection(new T.Vector3());
 if(eye.y<level+.06){for(const u of uniforms)u.ready.value=0;return;}
 const normal=new T.Vector3(0,1,0),rotation=new T.Matrix4().extractRotation(camera.matrixWorld),up=new T.Vector3(0,1,0).applyMatrix4(rotation).reflect(normal);
 c.position.copy(eye);c.position.y=2*level-eye.y;c.up.copy(up);c.lookAt(c.position.clone().add(direction.reflect(normal)));c.near=camera.near;c.far=camera.far;c.projectionMatrix.copy(camera.projectionMatrix);c.updateMatrixWorld(true);
 // Oblique near plane, following the standard planar-mirror projection.
 const clip=new T.Plane(new T.Vector3(0,1,0),-level).applyMatrix4(c.matrixWorldInverse),v=new T.Vector4(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant),e=c.projectionMatrix.elements;
 const q=new T.Vector4((Math.sign(v.x)+e[8])/e[0],(Math.sign(v.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
 const dot=v.dot(q);if(Math.abs(dot)<.00001)return;v.multiplyScalar(2/dot);e[2]=v.x;e[6]=v.y;e[10]=v.z+1-.002;e[14]=v.w;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
 const oldTarget=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel(),oldTone=renderer.toneMapping,oldAuto=renderer.autoClear,shadowAuto=renderer.shadowMap.autoUpdate,shadowDirty=renderer.shadowMap.needsUpdate;
 const hidden=[];const conceal=n=>{if(n?.visible){hidden.push(n);n.visible=false;}};
 for(const n of root.children)if(n.userData?.formaWeatherPreview||n.userData?.editorOnly||n.name==='forma-parcel-outline')conceal(n);
 for(const n of hide)conceal(n);
 const begin=performance.now();p.last=now;
 try{
  renderer.toneMapping=T.NoToneMapping;renderer.autoClear=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
  renderer.setRenderTarget(p.target);renderer.clear();renderer.render(scene,c);
  p.matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);p.valid=!renderer.getContext().isContextLost();p.key=key;p.revision=revision;
 }catch(e){p.valid=false;console.warn('Planar puddle pass unavailable',e);}
 finally{for(const n of hidden)n.visible=true;renderer.toneMapping=oldTone;renderer.autoClear=oldAuto;renderer.shadowMap.autoUpdate=shadowAuto;renderer.shadowMap.needsUpdate=shadowDirty;renderer.setRenderTarget(oldTarget,face,mip);p.cost=performance.now()-begin;}
 apply();
}
