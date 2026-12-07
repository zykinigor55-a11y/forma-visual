import {FABRICS,DRAPES,SHEERS,fabricMaps} from './fabrics-v9.mjs';
// FORMA CURTAINS V9 — isolated adapter, Three.js r160+.
// +Y up, room on negative Z; floor at Y=0, window centred at X=0.
// Fabric geometry is derived from the verified Blender Cloth mesh.
// Interactive deformation is an approximation, not live Cloth.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
export const DEFAULTS=Object.freeze({width:4.84,height:2.84,nicheWidth:.70,nicheDepth:.18,mount:'niche',drapeOpen:1,sheerOpen:0,blinds:false,blindType:'wood',blindTilt:0,blindRaise:0,led:false,ledTemperature:3000,ledIntensity:.65,lod:1,voileScatter:.48,voileOpacity:1,voileShadow:true,sheerSide:'left',system:'both',drapeFabric:'linen',sheerFabric:'voile',drapeColor:null,sheerColor:null,drapeLeftOpen:1,drapeRightOpen:1,fullness:1,sheerFullness:1,foldDepth:1,sheerFoldDepth:1,bottom:'pool',floorGap:.025,rodDrop:.22,sideOverlap:.16,blindWidth:.05});
export function normalize(p={}){
 const q={...DEFAULTS,...p};
 q.width=clamp(num(q.width,4.84),.65,8);q.height=clamp(num(q.height,2.84),2.1,4);
 q.nicheWidth=clamp(num(q.nicheWidth,.7),.65,.95);q.nicheDepth=clamp(num(q.nicheDepth,.18),.12,.30);
 q.mount=['rod','rail','niche'].includes(q.mount)?q.mount:'niche';q.lod=clamp(Math.round(num(q.lod,1)),0,2);
 for(const k of ['drapeOpen','sheerOpen','blindRaise','ledIntensity'])q[k]=clamp(num(q[k],DEFAULTS[k]),0,1);
 q.voileScatter=clamp(num(q.voileScatter,.48),0,1);q.voileOpacity=clamp(num(q.voileOpacity,1),.35,1.5);q.sheerSide=q.sheerSide==='right'?'right':'left';
 q.blindTilt=clamp(num(q.blindTilt,0),-85,85);q.ledTemperature=clamp(num(q.ledTemperature,3000),2700,4500);
 q.system=['both','sheer','bothBlinds','blinds'].includes(q.system)?q.system:'both';
 q.drapeFabric=DRAPES.includes(q.drapeFabric)?q.drapeFabric:'linen';q.sheerFabric=SHEERS.includes(q.sheerFabric)?q.sheerFabric:'voile';
 for(const k of ['drapeColor','sheerColor'])q[k]=typeof q[k]==='string'&&/^#[0-9a-f]{6}$/i.test(q[k])?q[k]:null;
 for(const k of ['drapeLeftOpen','drapeRightOpen'])q[k]=clamp(num(p[k]??p.drapeOpen,1),0,1);
 for(const k of ['fullness','sheerFullness','foldDepth','sheerFoldDepth'])q[k]=clamp(num(q[k],1),.65,1.35);
 q.bottom=['pool','touch','float'].includes(q.bottom)?q.bottom:'pool';
 q.floorGap=clamp(num(q.floorGap,.025),.005,.15);q.rodDrop=clamp(num(q.rodDrop,.22),.10,.45);
 q.sideOverlap=clamp(num(q.sideOverlap,.16),.05,.35);q.blindWidth=clamp(num(q.blindWidth,.05),.025,.065);
 q.blinds=q.system==='blinds'||q.system==='bothBlinds'||(q.system==='both'&&!!q.blinds);
 return q;
}
export function layout(p={}){
 const q=normalize(p), span=q.width+2*q.sideOverlap, back=.36, front=back-q.nicheWidth;
 const top=q.mount==='niche'?q.height+q.nicheDepth-.045:q.height-(q.mount==='rail'?.06:q.rodDrop);
 return {q,span,back,front,top,sheerZ:q.mount==='niche'?back-.15:.16,linenZ:q.mount==='niche'?front+.18:-.16,
  opening:q.mount==='niche'?{width:span+.12,depth:q.nicheWidth,height:q.nicheDepth,centerZ:(front+back)/2,ceilingY:q.height}:null};
}
export async function createCurtains(THREE,loader,baseUrl,params={},hooks={}){
 const root=new THREE.Group();root.name='FORMA Curtains V9';
 const hardware=new THREE.Group();hardware.name='Parametric hardware';root.add(hardware);
 const meshRoot=new THREE.Group();root.add(meshRoot);
 const source=await loader.loadAsync(baseUrl.replace(/\/$/,'')+'/curtains-lod'+normalize(params).lod+'.glb');
 const cloth=[],maps=new Map(),initialTextures=new Set();
 source.scene.traverse(o=>{if(o.isMesh)cloth.push(o)});
 if(cloth.length!==3)throw Error('Expected three simulated cloth panels');
 source.scene.updateMatrixWorld(true);
 for(const o of cloth){
  o.geometry=o.geometry.clone();o.geometry.applyMatrix4(o.matrixWorld);
  const originalMaterial=o.material;for(const k of ['map','normalMap','roughnessMap','metalnessMap','alphaMap'])if(originalMaterial[k])initialTextures.add(originalMaterial[k]);
  o.material=new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,metalness:0,roughness:.8,sheen:.4});originalMaterial.dispose();o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);
  meshRoot.add(o);o.geometry.computeBoundingBox();
  o.userData.basePos=o.geometry.attributes.position.array.slice();
  o.userData.baseUV=o.geometry.attributes.uv?.array.slice();
  o.userData.bounds=o.geometry.boundingBox.clone();
  o.userData.sheer=/sheer/i.test(o.name)||/voile/i.test(o.material.name);
  o.castShadow=true;o.receiveShadow=true;o.material.side=THREE.DoubleSide;
  if(o.userData.sheer){
   o.material.transparent=true;o.material.depthWrite=false;o.material.forceSinglePass=true;o.renderOrder=2;
   // View-space directional/point backlighting. No artificial camera-facing glow.
   // This is a thin-fabric diffuse transmission approximation, not volumetric GI.
   const strength={value:.48}, opacity={value:1};
   o.userData.scatter=strength;o.userData.voileOpacity=opacity;
   o.material.onBeforeCompile=shader=>{
    shader.uniforms.formaVoileScatter=strength;
    shader.uniforms.formaVoileOpacity=opacity;
    shader.fragmentShader='uniform float formaVoileScatter;\nuniform float formaVoileOpacity;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',
     'diffuseColor.a = clamp(diffuseColor.a * formaVoileOpacity, 0.0, 1.0);\n#include <alphatest_fragment>');
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
     'vec3 formaBacklight = vec3(0.0);',
     '#if NUM_DIR_LIGHTS > 0',
     'for (int i = 0; i < NUM_DIR_LIGHTS; i++) {',
     'float wrap = clamp((-dot(normal, directionalLights[i].direction) + 0.24) / 1.24, 0.0, 1.0);',
     'formaBacklight += directionalLights[i].color * wrap;',
     '}',
     '#endif',
     '#if NUM_POINT_LIGHTS > 0',
     'for (int i = 0; i < NUM_POINT_LIGHTS; i++) {',
     'vec3 lvec = pointLights[i].position + vViewPosition;',
     'float dist = length(lvec);',
     'float wrap = clamp((-dot(normal, normalize(lvec)) + 0.24) / 1.24, 0.0, 1.0);',
     'formaBacklight += pointLights[i].color * wrap * getDistanceAttenuation(dist, pointLights[i].distance, pointLights[i].decay);',
     '}',
     '#endif',
     'outgoingLight += diffuseColor.rgb * formaBacklight * formaVoileScatter * 0.318309886;',
     '#include <opaque_fragment>'
    ].join('\n'));
   };
   o.material.customProgramCacheKey=()=> 'forma-voile-v6';
   // Approximate partial shadow by coverage from the woven alpha texture.
   // Conventional shadow maps cannot encode exact fractional transmission.
   o.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:o.material.map,alphaTest:.48,side:THREE.DoubleSide});
   o.customDistanceMaterial=new THREE.MeshDistanceMaterial({map:o.material.map,alphaTest:.48,side:THREE.DoubleSide});
  }
 }
 function clear(){
  const geos=new Set(),mats=new Set();
  hardware.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material);});
  hardware.clear();for(const g of geos)g.dispose();for(const m of mats)m.dispose();
 }
 function mat(color,roughness=.6,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
 function cube(name,dim,pos,material){const m=new THREE.Mesh(new THREE.BoxGeometry(...dim),material);m.name=name;m.position.set(...pos);hardware.add(m);return m;}
 function kelvin(k){
  const t=k/100,r=t<=66?255:329.698727446*Math.pow(t-60,-.1332047592),
   g=t<=66?99.4708025861*Math.log(t)-161.1195681661:288.1221695283*Math.pow(t-60,-.0755148492),
   b=t>=66?255:t<=19?0:138.5177312231*Math.log(t-10)-305.044792731;
  return new THREE.Color().setRGB(clamp(r,0,255)/255,clamp(g,0,255)/255,clamp(b,0,255)/255,THREE.SRGBColorSpace);
 }
 let state=normalize(params),disposed=false,openingToken=null;
 function update(next={}){
  if(disposed)throw Error('Disposed');
  if(next.lod!==undefined&&normalize({...state,...next}).lod!==state.lod)throw Error('Load a new instance to change LOD');
  if(next.drapeOpen!==undefined){next={...next,drapeLeftOpen:next.drapeLeftOpen??next.drapeOpen,drapeRightOpen:next.drapeRightOpen??next.drapeOpen};}
  if(next.system!==undefined&&next.blinds===undefined)next={...next,blinds:next.system==='blinds'||next.system==='bothBlinds'};
  state=normalize({...state,...next});const {q,span,back,front,top,sheerZ,linenZ,opening}=layout(state);
  const openingKey=opening?JSON.stringify(opening):null;
  if(openingKey!==root.userData.openingKey){
   if(openingToken!==null){hooks.restoreCeilingOpening?.(openingToken);openingToken=null;}
   if(opening&&hooks.createCeilingOpening){openingToken=hooks.createCeilingOpening(opening);}
   root.userData.openingKey=openingKey;
  }
  clear();
  const white=mat(0xf1eee8),steel=mat(0x34312e,.42,.65);
  if(q.mount==='niche'){
   // Isolated trim preview, actual ceiling opening is the host application's responsibility.
   cube('Niche front fascia',[span+.12,.07,.05],[0,q.height+.01,front-.025],white);
   cube('Recess soffit',[span+.12,.04,q.nicheWidth],[0,q.height+q.nicheDepth+.02,(front+back)/2],white);
   for(const z of q.system==='blinds'?[sheerZ]:q.system==='sheer'?[sheerZ]:[sheerZ,linenZ])cube('Hidden rail',[span,.025,.027],[0,top+.024,z],steel);
   if(q.led){
    const color=kelvin(q.ledTemperature);
    const em=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:q.ledIntensity*3,roughness:.5});
    cube('Hidden LED diffuser',[span,.012,.018],[0,q.height+.04,front+.045],em);
    const light=new THREE.RectAreaLight(color,q.ledIntensity*7,span,.028);
    light.position.set(0,q.height+.045,front+.055);light.lookAt(0,1.2,linenZ);hardware.add(light);
   }
  }else{
   for(const z of q.system==='blinds'?[sheerZ]:q.system==='sheer'?[sheerZ]:[sheerZ,linenZ]){
    if(q.mount==='rail'){cube('Exposed ceiling rail',[span,.035,.035],[0,top+.04,z],white);continue;}
    const rod=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,span,12),steel);rod.rotation.z=Math.PI/2;rod.position.set(0,top+.045,z);hardware.add(rod);
    for(const x of [-span/2+.08,0,span/2-.08])cube('Wall rod bracket',[.035,.065,Math.max(.10,.46-z)],[x,top+.045,(.46+z)/2],steel);
   }
  }
  for(const o of cloth){
   const {basePos,baseUV,bounds,sheer}=o.userData;const pa=o.geometry.attributes.position;
   const left=!sheer&&(bounds.min.x+bounds.max.x<0);
   const open=left?q.drapeLeftOpen:q.drapeRightOpen;
   const id=sheer?q.sheerFabric:q.drapeFabric,profile=FABRICS[id];
   o.visible=q.system!=='blinds'&&(sheer||q.system!=='sheer');
   if(!maps.has(id))maps.set(id,fabricMaps(THREE,id,q.lod===0?1024:512));
   const mapsForFabric=maps.get(id);
   if(o.userData.fabric!==id){Object.assign(o.material,mapsForFabric);o.material.needsUpdate=true;o.userData.fabric=id;}
   o.material.color.set(sheer?(q.sheerColor||profile.color):(q.drapeColor||profile.color));
   o.material.roughness=1;o.material.sheen=profile.sheen;o.material.sheenColor.copy(o.material.color);
   o.material.sheenRoughness=profile.sheenRoughness;
   o.material.anisotropy=profile.anisotropy;o.material.anisotropyRotation=profile.anisoRotation;o.material.normalScale.setScalar(profile.normalStrength);o.material.needsUpdate=true;
   o.userData.fabricPhysics={...profile.physics};
   if(sheer){o.customDepthMaterial.map=mapsForFabric.map;o.customDistanceMaterial.map=mapsForFabric.map;o.customDepthMaterial.needsUpdate=true;o.customDistanceMaterial.needsUpdate=true;}
   const factor=clamp(profile.foldScale*(sheer?q.sheerFoldDepth:q.foldDepth)*(sheer?q.sheerFullness:q.fullness),.55,1.30);
   const extent=bounds.max.x-bounds.min.x;
   const installed=sheer?q.width*(1-.68*q.sheerOpen):(span/2)*(1-.52*open);
   const start=sheer?(q.sheerSide==='right'?q.width/2-installed:-q.width/2):left?-span/2:span/2-installed;
   const origZ=sheer?.21:-.16, targetZ=sheer?sheerZ:linenZ;
   const baseTop=bounds.max.y;
   // Keep the bottom 15 cm unscaled for the simulated floor break.
   for(let i=0;i<pa.count;i++){
    const x=basePos[i*3], y=basePos[i*3+1], z=basePos[i*3+2];
    let yy=y<=.15?y:.15+(y-.15)*(top-.15)/(baseTop-.15);
    const bottomWeight=Math.pow(clamp(1-y/.20,0,1),2);
    if(!sheer&&q.bottom==='touch')yy+=bottomWeight*Math.max(0,.004-bounds.min.y);
    if(q.bottom==='float')yy+=bottomWeight*Math.max(0,q.floorGap-bounds.min.y);
    const dz=(z-origZ)*factor*(sheer?1:(.60+.40*open));
    pa.setXYZ(i,start+(x-bounds.min.x)/extent*installed,yy,targetZ+dz);
   }
   pa.needsUpdate=true;
   if(baseUV){
    const uv=o.geometry.attributes.uv;
    // Physical UV scale for different window sizes; opening does not stretch yarn texture.
    for(let i=0;i<uv.count;i++)uv.setXY(i,baseUV[i*2]*(q.width/4.84),baseUV[i*2+1]*(top/2.975));
    uv.needsUpdate=true;
   }
   o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();
   if(o.userData.scatter){o.userData.scatter.value=q.voileScatter*(profile.transmission/.48);o.userData.voileOpacity.value=q.voileOpacity;o.castShadow=q.voileShadow;const cutoff=clamp(.48/q.voileOpacity,.1,.95);o.customDepthMaterial.alphaTest=cutoff;o.customDistanceMaterial.alphaTest=cutoff;}
   if(q.mount==='rod'&&o.visible){
    const z=targetZ,count=Math.max(3,Math.round(installed/.14));
    for(let i=0;i<count;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.023,.0035,6,12),steel);ring.rotation.y=Math.PI/2;ring.position.set(start+installed*(i+.5)/count,top+.04,z);hardware.add(ring);}
   }
  }
  if(q.blinds){
   const material=mat(q.blindType==='metal'?0xb4b6b5:q.blindType==='white'?0xf0efea:0x826348,.58,q.blindType==='metal'?.35:0);
   const h=Math.max(.15,top-.11), pitch=q.blindWidth+.002,count=Math.ceil(h/pitch),slats=new THREE.InstancedMesh(new THREE.BoxGeometry(q.width,.006,q.blindWidth),material,count),dummy=new THREE.Object3D();
   for(let i=0;i<count;i++){dummy.position.set(0,top-.1-i*pitch*(1-q.blindRaise*.94),back-.045);dummy.rotation.x=(q.blindTilt*(1-q.blindRaise))*Math.PI/180;dummy.updateMatrix();slats.setMatrixAt(i,dummy.matrix);}
   slats.name='Adjustable blind slats';slats.instanceMatrix.needsUpdate=true;slats.computeBoundingSphere();slats.castShadow=true;slats.receiveShadow=true;hardware.add(slats);cube('Blind head rail',[q.width,.055,.07],[0,top-.04,back-.045],material);
  }
  // Retain only active cloth maps plus two recently selected sets.
  const active=new Set([q.drapeFabric,q.sheerFabric]);
  for(const key of active){const m=maps.get(key);if(m){maps.delete(key);maps.set(key,m);}}
  for(const [key,m] of maps){if(maps.size<=4)break;if(!active.has(key)){for(const t of Object.values(m))t.dispose();maps.delete(key);}}
  return {...state};
 }
 update();
 return {root,update,get params(){return {...state}},get opening(){return layout(state).opening},dispose(){if(disposed)return;disposed=true;if(openingToken!==null)hooks.restoreCeilingOpening?.(openingToken);clear();const tex=new Set();for(const o of cloth){o.geometry.dispose();for(const k of ['map','normalMap','roughnessMap','metalnessMap','alphaMap'])if(o.material[k])tex.add(o.material[k]);o.customDepthMaterial?.dispose();o.customDistanceMaterial?.dispose();o.material.dispose();}for(const m of maps.values())for(const t of Object.values(m))tex.add(t);for(const t of initialTextures)tex.add(t);for(const t of tex)t.dispose();maps.clear();root.removeFromParent();}};
}
