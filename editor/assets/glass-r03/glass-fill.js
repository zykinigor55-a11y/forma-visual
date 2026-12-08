// FORMA GLASS • runtime fill control. Compatible with Three.js GLTFLoader.
// Usage: const item = await loadGlass(THREE, loader, entry, baseURL); scene.add(item.root);
//        item.setFill('red');  item.setFill('whiskyIce');  item.setFill('empty');
export const GLASS_FILLS = Object.freeze({
  empty: { label: 'Пустой', liquid: false },
  water: { label: 'Вода', tint: [0.98,0.99,1], ior: 1.333, distance: 0.40 },
  waterIce: { label: 'Вода со льдом', tint: [0.98,0.99,1], ior: 1.333, distance: 0.40, ice: true },
  white: { label: 'Белое вино', tint: [0.97,0.91,0.64], ior: 1.335, distance: 0.055 },
  red: { label: 'Красное вино', tint: [0.60,0.075,0.15], ior: 1.345, distance: 0.028 },
  rose: { label: 'Розовое вино', tint: [0.91,0.39,0.45], ior: 1.338, distance: 0.040 },
  champagne: { label: 'Шампанское', tint: [0.98,0.91,0.62], ior: 1.337, distance: 0.05, bubbles: true },
  whisky: { label: 'Виски', tint: [0.84,0.48,0.13], ior: 1.36, distance: 0.04 },
  whiskyIce: { label: 'Виски со льдом', tint: [0.84,0.48,0.13], ior: 1.36, distance: 0.04, ice: true },
  cocktail: { label: 'Коктейль', tint: [0.91,0.54,0.24], ior: 1.345, distance: 0.045 },
});

export const GLASS_TINTS = Object.freeze({original:null,clear:[.98,.99,1],graphite:[.40,.45,.49],amber:[.85,.56,.25],olive:[.54,.65,.25],emerald:[.12,.60,.39],cobalt:[.16,.33,.79]});
export const GARNISH = ['none','lemon','lime','orange','mint','rosemary','olive','straw'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// R03.2: preserve original dielectric glass and its environment reflections.
// Three r180 builds the refraction texture from the opaque render list.
// Contents must participate in that pass; alphaHash gives partial coverage
// without putting the mesh in the transparent/transmissive render list.
function contentLayer(THREE,m,opacity){
 m.transmission=0;m.transparent=false;m.opacity=opacity;m.alphaHash=opacity<.999;
 m.depthWrite=true;m.depthTest=true;m.side=THREE.FrontSide;m.metalness=0;
 m.needsUpdate=true;
}
const drinkAppearance={
 water:[0xc6dce1,.18],waterIce:[0xc6dce1,.18],
 white:[0xb5a271,.94],red:[0x68132a,1],rose:[0xa83c52,.96],
 champagne:[0xc3a04e,.88],whisky:[0x995019,1],whiskyIce:[0x995019,.97],cocktail:[0xb85517,.97]
};
export async function loadGlass(THREE,loader,entry,baseURL='./',opts={}) {
 const [base,extras]=await Promise.all([loader.loadAsync(baseURL+(opts.lod?entry.lodModel:entry.model)),loader.loadAsync(baseURL+entry.extras)]);
 const root=new THREE.Group();root.name='FORMA_GLASS_'+entry.id;root.add(base.scene,extras.scene);
 const liquid=root.getObjectByName('Liquid'),sourceIce=root.getObjectByName('Ice'),sourceBubbles=root.getObjectByName('Bubbles');
 if(!liquid||!sourceIce||!sourceBubbles)throw Error('Missing fill meshes: '+entry.id);
 liquid.material=liquid.material.clone();contentLayer(THREE,liquid.material,1);liquid.renderOrder=0;liquid.castShadow=false;liquid.receiveShadow=false;
 sourceIce.visible=false;sourceBubbles.visible=false;root.traverse(o=>{if(o.name==='IceInclusions')o.visible=false;});
 const glass=[];root.traverse(o=>{if(o.isMesh&&/^Glass/.test(o.name)){
 o.material=o.material.clone();const m=o.material;
 glass.push([m,m.attenuationColor.clone(),m.attenuationDistance,m.color.clone()]);
 // Keep the approved GLB transmission, volume, IOR and original roughness.
 m.transparent=false;m.opacity=1;m.alphaHash=false;m.depthWrite=true;m.envMapIntensity=1.15;
 m.needsUpdate=true;
 o.renderOrder=0;o.castShadow=false;o.receiveShadow=false;
 }});
 const state={fill:entry.defaultFill,level:entry.liquidLevel,ice:0,tint:'original',garnish:'none',iceSize:'standard'};
 const decoration=new THREE.Group(),iceGroup=new THREE.Group(),bubbleGroup=new THREE.Group();decoration.name='DrinkGarnish';iceGroup.name='DrinkIceCubes';bubbleGroup.name='ChampagneBubbles';root.add(decoration,iceGroup,bubbleGroup);
 const profile=entry.interiorProfile, floor=entry.floorM, rim=entry.rimM;
 function radius(y){if(y<=profile[0][0])return profile[0][1];for(let i=1;i<profile.length;i++){const [h,r]=profile[i], [h0,r0]=profile[i-1];if(y<=h)return r0+(r-r0)*(y-h0)/(h-h0);}return profile.at(-1)[1];}
 function volumeAt(level){const top=floor+(rim-floor)*clamp(level,0,.97);let ml=0;let y0=floor,r0=radius(floor);for(const [y1] of [...profile,[top]]){const y=Math.min(y1,top);if(y<=y0)continue;const r=radius(y);ml+=Math.PI*(y-y0)*(r*r+r*r0+r0*r0)/3*1e6;y0=y;r0=r;if(y>=top)break;}return ml;}
 function surface(){return floor+(rim-floor)*clamp(state.level,.025,.97);}
 function disposeGroup(group){for(const c of [...group.children]){group.remove(c);c.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});}}
 function updateLiquid(){const cfg=GLASS_FILLS[state.fill],top=surface(),bot=floor+.00035;liquid.visible=cfg.liquid!==false&&state.level>0;
 if(!liquid.visible)return;const m=liquid.material,[color,opacity]=drinkAppearance[state.fill]||drinkAppearance.water;
 m.color.setHex(color);contentLayer(THREE,m,opacity);m.ior=cfg.ior;m.roughness=.065;
 m.clearcoat=.32;m.clearcoatRoughness=.035;m.envMapIntensity=.60;
 m.emissive.setHex(0x000000);m.emissiveIntensity=0;
 const pts=[new THREE.Vector2(0,bot)];const n=Math.max(6,Math.ceil((top-bot)/.0025));for(let i=0;i<=n;i++){const y=bot+(Math.max(bot+.00015,top)-bot)*i/n;pts.push(new THREE.Vector2(Math.max(.0005,radius(y)-.00012),y));}const r=Math.max(.0005,radius(top)-.00012);pts.push(new THREE.Vector2(r*.994,top+.00022),new THREE.Vector2(r*.98,top+.00010),new THREE.Vector2(r*.94,top-.00008),new THREE.Vector2(0,top-.00008));const next=new THREE.LatheGeometry(pts,opts.lod?32:64);liquid.geometry.dispose();liquid.geometry=next;}
 // Non-overlapping irregular cubes. Fit conservative bounding sphere to inside profile.
 function updateIce(){disposeGroup(iceGroup);const n=state.ice;if(!n)return;const top=state.fill==='empty'||state.level===0?floor+(rim-floor)*.20:surface();const h=rim-floor;const mid=clamp(top,floor+h*.22,rim-h*.22);const r=Math.min(radius(mid),radius(Math.max(floor,mid-h*.20)),radius(Math.min(rim,mid+h*.20)));const maxSize={small:.012,standard:.025,large:.034}[state.iceSize]||.025;const packing=n===1?0.98:1/(.92+.92/Math.sin(Math.PI/n));const size=Math.min(maxSize,r*packing,h*.24);if(size<.001)return;
 const iceMat=new THREE.MeshPhysicalMaterial({color:0xaebec5,roughness:.045,transmission:0,transparent:false,alphaHash:true,opacity:.94,depthWrite:true,ior:1.309,envMapIntensity:1.2,clearcoat:1,clearcoatRoughness:.025});
 for(let i=0;i<n;i++){const geo=new THREE.BoxGeometry(size,size*.91,size*.95,4,4,4);const pos=geo.attributes.position;const half=[size*.5,size*.455,size*.475],rad=size*.10;for(let j=0;j<pos.count;j++){let v=new THREE.Vector3().fromBufferAttribute(pos,j);let c=new THREE.Vector3(clamp(v.x,-half[0]+rad,half[0]-rad),clamp(v.y,-half[1]+rad,half[1]-rad),clamp(v.z,-half[2]+rad,half[2]-rad));const delta=v.clone().sub(c).normalize();v=c.addScaledVector(delta,rad);const w=Math.sin(v.x/size*21+v.y/size*13+v.z/size*17+i*3);v.multiplyScalar(1+w*.018);pos.setXYZ(j,v.x,v.y,v.z);}geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,iceMat.clone());mesh.name='IceCube_'+(i+1);mesh.userData.iceSizeMm=Math.round(size*1000);mesh.renderOrder=0;const a=i*Math.PI*2/n+.43;const offset=n===1?0:size*.92/Math.sin(Math.PI/n);mesh.position.set(Math.cos(a)*offset,clamp(mid+size*.06*(i%2),floor+size*.8,rim-size*.83),Math.sin(a)*offset);mesh.rotation.set(.13*Math.sin(i+1),.6*i,.14*Math.cos(i+1));iceGroup.add(mesh);
 // Air inclusions inside ice, separate geometry.
 const num=1;const incl=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshPhysicalMaterial({color:0xe0edf3,roughness:.18,transparent:false,opacity:1,depthWrite:true,ior:1.001}),num);const obj=new THREE.Object3D();for(let j=0;j<num;j++){obj.position.set(size*.13*Math.sin(j*3+i),size*.20*Math.cos(j*2+i),size*.16*Math.sin(j*4+i));obj.scale.set(size*.007,size*.014,size*.007);obj.updateMatrix();incl.setMatrixAt(j,obj.matrix);}incl.renderOrder=0;mesh.add(incl);}
 iceMat.dispose();}
 function updateBubbles(){disposeGroup(bubbleGroup);if(state.fill!=='champagne'||state.level<=0)return;const top=surface();if(top-floor<.003)return;const n=opts.lod?12:30;const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshPhysicalMaterial({color:0xf9eac5,transparent:false,opacity:1,depthWrite:true,ior:1.001,roughness:.12}),n);const dummy=new THREE.Object3D();for(let i=0;i<n;i++){const stream=i%3,step=Math.floor(i/3),u=(step+.5+.16*stream)/Math.ceil(n/3),y=floor+.001+(top-floor-.002)*u,r=radius(y)*(.14+.13*stream),a=stream*2.399+.07*Math.sin(step*1.7);dummy.position.set(r*Math.cos(a),y,r*Math.sin(a));dummy.scale.setScalar(.00013+.00012*u);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}m.name='ChampagneFineBubbles';m.renderOrder=0;bubbleGroup.add(m);}
 function updateGarnish(){disposeGroup(decoration);const kind=state.garnish;if(kind==='none')return;const r=radius(rim),size=Math.min(.024,r*.68);const solid=(geo,color)=>new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.68}));const g=new THREE.Group();decoration.add(g);
 if(['lemon','lime','orange'].includes(kind)){const colors={lemon:[0xe2bc31,0xf5df85],lime:[0x638d32,0xc0d17a],orange:[0xd57829,0xf0af60]}[kind];const a=solid(new THREE.CylinderGeometry(size,size,size*.16,40),colors[0]);const b=solid(new THREE.CylinderGeometry(size*.84,size*.84,size*.17,40),colors[1]);g.add(a,b);for(let i=0;i<9;i++){const line=solid(new THREE.BoxGeometry(size*.78,size*.025,size*.025),0xf3e7ad);line.position.set(Math.cos(i*2*Math.PI/9)*size*.38,size*.091,Math.sin(i*2*Math.PI/9)*size*.38);line.rotation.y=-i*2*Math.PI/9;g.add(line);}g.rotation.x=Math.PI/2-.15;g.position.set(r*.95,rim+size*.27,0);}
 else if(kind==='mint'||kind==='rosemary'){const len=Math.min(.085,(rim-floor)*.75+.015);const stem=solid(new THREE.CylinderGeometry(.00045,.0007,len,6),0x6a7042);g.add(stem);for(let i=0;i<(kind==='mint'?8:18);i++){const leaf=solid(new THREE.SphereGeometry(1,8,5),kind==='mint'?0x3e7137:0x496847);leaf.scale.set(kind==='mint'?.005:.0015,.00065,kind==='mint'?.009:.008);leaf.rotation.z=(i%2?1:-1)*.55;leaf.position.set((i%2?1:-1)*(kind==='mint'?.005:.003),-len*.4+i*len/(kind==='mint'?9:20),0);g.add(leaf);}g.position.set(r*.33,rim-len*.21,0);g.rotation.z=-.20;}
 else if(kind==='olive'){const a=solid(new THREE.SphereGeometry(size*.38,14,10),0x7d803b);a.scale.y=1.35;g.add(a);const stick=solid(new THREE.CylinderGeometry(.00045,.00045,size*2.5,6),0xb89969);stick.rotation.z=1.2;g.add(stick);g.position.set(r*.20,rim-.004,0);}
 else {const len=Math.min(.23,rim-floor+.07);const straw=solid(new THREE.CylinderGeometry(.002,.002,len,12,1,true),0xd3c5a6);g.add(straw);g.position.set(r*.22,floor+len*.5+.002,0);}}
 function sync(){updateLiquid();updateIce();updateBubbles();updateGarnish();root.userData.glassSettings={...state};root.userData.fill=state.fill;}
 function setFill(key){if(!GLASS_FILLS[key])throw Error('Unknown fill '+key);state.fill=key;state.ice=GLASS_FILLS[key].ice?2:0;if(key!=='empty'&&state.level===0)state.level=entry.liquidLevel;sync();return root;}
 function setLevel(v){state.level=clamp(Number(v)||0,0,.97);updateLiquid();updateIce();updateBubbles();root.userData.glassSettings={...state};return root;}
 function setVolumeMl(v){const goal=clamp(Number(v)||0,0,volumeAt(.97));let l=0,h=.97;for(let i=0;i<22;i++){let m=(l+h)*.5;if(volumeAt(m)<goal)l=m;else h=m;}return setLevel(goal===0?0:(l+h)*.5);}
 function setIce(v){state.ice=clamp(Math.round(Number(v)||0),0,5);updateIce();root.userData.glassSettings={...state};return root;}
 function setIceSize(key){if(!['small','standard','large'].includes(key))throw Error('Unknown ice size');state.iceSize=key;updateIce();root.userData.glassSettings={...state};return root;}
 function setTint(key){if(!(key in GLASS_TINTS))throw Error('Unknown tint');state.tint=key;for(const [m,c,d,original] of glass){const tint=GLASS_TINTS[key];m.color.copy(original);if(tint){m.attenuationColor.setRGB(...tint);m.attenuationDistance=key==='clear'?1.5:.025;}else{m.attenuationColor.copy(c);m.attenuationDistance=d;}m.needsUpdate=true;}root.userData.glassSettings={...state};return root;}
 function setGarnish(key){if(!GARNISH.includes(key))throw Error('Unknown garnish');state.garnish=key;updateGarnish();root.userData.glassSettings={...state};return root;}
 function restore(s){setFill(s.fill??entry.defaultFill);setLevel(s.level??entry.liquidLevel);setIce(s.ice??state.ice);setIceSize(s.iceSize??'standard');setTint(s.tint??'original');setGarnish(s.garnish??'none');return root;}
 root.userData.catalogId=entry.id;root.userData.glassName=entry.name;root.userData.glassProfile={category:entry.category,widthMm:Math.round(entry.widthM*1000),heightMm:Math.round(entry.heightM*1000),wallMm:Math.round(entry.wallM*1000*10)/10,detail:({'01':'smooth thin curved white wine bowl and fine stem','02':'smooth large rounded red wine bowl and fine stem','03':'tall narrow smooth champagne flute and thin stem','04':'wide Burgundy bowl, narrow rim, thin stem','05':'24 vertical fluted ribs, thick clear heel','06':'18 radiating cuts on stemmed bowl','07':'wide diamond-cut crystal coupe','08':'smooth wine bowl with frosted stem','09':'wide smooth coupe with thick smoky disc base','10':'smooth curved smoky tumbler','11':'32 vertical flutes, short thick cylindrical stem','12':'straight-sided wine bowl and cylindrical stem','13':'24 vertical flutes in emerald glass','14':'12 facets and stepped cobalt base','15':'8 vertical prismatic facets, thick heel','16':'smooth amber-tinted coupe','17':'thin smooth wide cocktail coupe','18':'tall straight smooth highball','19':'deep diagonal diamond-cut crystal pattern','20':'four-sided softened square-cut tumbler'})[entry.id]||'preserve exact source mesh silhouette and surface relief'};root.userData.formaGlassOptics='R03.6';root.userData.capacityMl=entry.capacityMl;root.userData.liquidFloorM=floor;root.userData.liquidRimM=rim;root.userData.anchor='bottom-center';setFill(entry.defaultFill);setTint('original');
 return {root,setFill,setLevel,setVolumeMl,setIce,setIceSize,setTint,setGarnish,restore,getVolumeMl:()=>state.fill==='empty'?0:Math.round(volumeAt(state.level)),getFill:()=>state.fill,getSettings:()=>({...state}),options:GLASS_FILLS};
}
