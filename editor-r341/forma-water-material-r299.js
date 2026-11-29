// R299: local metric shore materials, independent of external texture services.
const cache=new WeakMap();
export function shoreMaterialR299(T,kind){
 let store=cache.get(T);if(!store){store=new Map();cache.set(T,store);}
 if(!store.has(kind)){
 const N=512,make=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c;},a=make(),b=make(),x=a.getContext('2d'),y=b.getContext('2d');
 let seed=299;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const colors={gravel:['#8c8980','#b1a99a','#777b78','#aaa9a1','#77746b'],rock:['#777b79','#93948e','#626866','#a3a49c'],sand:['#b5a68e','#c4b59a','#9e9079'],soil:['#796553','#917c64','#665649'],grass:['#5f6944','#7b8051','#4e593a']},pal=colors[kind]||colors.gravel;
 x.fillStyle=pal[0];x.fillRect(0,0,N,N);y.fillStyle='#666666';y.fillRect(0,0,N,N);
 const coarse=kind==='gravel'||kind==='rock';
 for(let i=0;i<(coarse?4400:18000);i++){
 const px=rand()*N,py=rand()*N,rx=coarse?(kind==='rock'?5:2)+rand()*(kind==='rock'?19:8):.4+rand()*1.6,ry=rx*(.45+rand()*.5),angle=rand()*Math.PI;
 const color=pal[Math.floor(rand()*pal.length)];
 for(const dx of [-N,0,N])for(const dy of [-N,0,N]){
 if(px+dx+rx<0||px+dx-rx>N||py+dy+rx<0||py+dy-rx>N)continue;
 x.save();x.translate(px+dx,py+dy);x.rotate(angle);x.beginPath();x.ellipse(0,0,rx,ry,0,0,Math.PI*2);x.fillStyle=color;x.fill();if(coarse){x.strokeStyle='#514d453f';x.lineWidth=.7;x.stroke();}x.restore();
 y.save();y.translate(px+dx,py+dy);y.rotate(angle);y.scale(1,ry/rx);const g=y.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'#dedede');g.addColorStop(.7,'#aaaaaa');g.addColorStop(1,'#777777');y.fillStyle=g;y.fillRect(-rx,-rx,rx*2,rx*2);y.restore();
 }}
 const tex=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t;};store.set(kind,{map:tex(a,true),bumpMap:tex(b,false)});
 }
 return new T.MeshStandardMaterial({...store.get(kind),roughness:.89,bumpScale:kind==='gravel'?.023:kind==='rock'?.035:.005,side:T.DoubleSide,envMapIntensity:.45,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}
export function waterOpticsR299(mat,{kind='river',strength=35,depth=2}={}){
 const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey?.()||'';
 mat.roughness=kind==='sea'?.23:.18;mat.clearcoat=.72;mat.clearcoatRoughness=.14;mat.envMapIntensity=1.25;mat.opacity=kind==='sea'?.88:.79;
 mat.onBeforeCompile=function(shader,renderer){
 previous?.call(this,shader,renderer);
 shader.uniforms.formaWaterStrength={value:Math.max(0,Math.min(1,strength/100))};
 shader.uniforms.formaWaterDepth={value:Math.max(.1,depth)};
 shader.vertexShader='varying vec3 formaWaterWorld;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nformaWaterWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
 shader.fragmentShader='varying vec3 formaWaterWorld; uniform float formaWaterStrength,formaWaterDepth;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat wr=sin(formaWaterWorld.x*7.1+formaWaterWorld.z*3.7)*sin(formaWaterWorld.z*9.4-formaWaterWorld.x*2.9); roughnessFactor=clamp(roughnessFactor+wr*.055*formaWaterStrength,.08,.48);');
 };
 mat.customProgramCacheKey=()=>key+'|water-optics-r299';return mat;
}

export function shoreStonesR301(T,g,kind,points,terrainAt,accept){
 if(!['gravel','rock'].includes(kind)||!points.length)return;
 const rock=kind==='rock',limit=Math.min(points.length,rock?750:1800);
 const geo=new T.IcosahedronGeometry(1,rock?0:1),mat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.78,flatShading:rock});
 const mesh=new T.InstancedMesh(geo,mat,limit),dummy=new T.Object3D(),color=new T.Color();
 let seed=301;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 let n=0;
 for(let i=0;i<points.length&&n<limit;i++){
 const p=points[i];if(!accept(p.x,p.z))continue;
 const size=rock?.11+rand()*.23:.025+rand()*.065;
 dummy.position.set(p.x,terrainAt(p.x,p.z)+.023+size*.18,p.z);
 dummy.scale.set(size*(.8+rand()*.65),size*(.4+rand()*.35),size*(.65+rand()*.55));
 dummy.rotation.set(rand()*.35,rand()*6.283,rand()*.35);dummy.updateMatrix();
 mesh.setMatrixAt(n,dummy.matrix);color.set(['#817c72','#a39b8d','#787e7c','#b3ab9e','#696963'][Math.floor(rand()*5)]);mesh.setColorAt(n,color);n++;
 }
 mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.receiveShadow=true;mesh.name='forma-shore-stones-r301';g.add(mesh);
}

const clamp304=(v,a,b,d)=>v==null||v===''||!Number.isFinite(Number(v))?d:Math.max(a,Math.min(b,Number(v)));
export const SHORE_TYPES_R304=['grass','sand','gravel','rock','soil','cliff','mixed','sand-rock','sand-gravel','rock-grass'];
export function shoreSettingsR304(p,bank='sand'){
 const rocky=['gravel','rock','cliff','mixed','sand-rock','sand-gravel','rock-grass'].includes(bank);
 return {shorePaint:Array.isArray(p.shorePaint)?p.shorePaint.filter(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&['sand','gravel','rock','soil','grass'].includes(v.kind)).slice(-240).map(v=>({x:v.x,y:v.y,radius:clamp304(v.radius,.5,6,2),kind:v.kind})):[],stoneDensity:clamp304(p.stoneDensity,0,100,rocky?65:0),stoneSize:clamp304(p.stoneSize,.03,2,bank==='gravel'||bank==='sand-gravel'?.12:bank==='cliff'?.85:.42),stoneVariation:clamp304(p.stoneVariation,0,100,65),stoneType:['rounded','angular','boulder','mixed'].includes(p.stoneType)?p.stoneType:bank==='gravel'||bank==='sand-gravel'?'rounded':'mixed',wetness:clamp304(p.wetness,0,100,65),shoreGrass:clamp304(p.shoreGrass,0,100,bank==='grass'?75:bank==='rock-grass'?45:bank==='mixed'?18:0),grassHeight:clamp304(p.grassHeight,.04,1,.25),erosion:clamp304(p.erosion,0,100,18),shoreSlope:clamp304(p.shoreSlope,0,100,45),surfWidth:clamp304(p.surfWidth,.5,20,5),surfTrace:clamp304(p.surfTrace,0,100,65),shoreWidth:clamp304(p.shoreWidth,.5,20,2)};
}
export function shoreBaseR304(bank){return ({cliff:'rock',mixed:'gravel','sand-rock':'sand','sand-gravel':'sand','rock-grass':'rock'})[bank]||bank;}
export function shoreDescriptionR304(r){return ' Shore surface '+r.bank+'; stone coverage '+r.stoneDensity+'% (0 = no automatic stones), median stone diameter '+r.stoneSize+' m, size variability '+r.stoneVariation+'%, shape '+r.stoneType+'; wet edge intensity '+r.wetness+'%; shore grass coverage '+r.shoreGrass+'%, grass height '+r.grassHeight+' m; erosion '+r.erosion+'%; slope '+r.shoreSlope+'%; surf band '+r.surfWidth+' m; residual wet/foam trace '+r.surfTrace+'%. Match visible distribution in the 3D reference; no invented boulders or plants.'+(r.shorePaint?.length?' Local shoreline brush patches (project meters, material and radius): '+JSON.stringify(r.shorePaint.slice(-80))+'. Preserve those local patches.':'');}
export function shoreScatterR304(T,g,r,points,terrainAt,accept,pos){
 if(!points.length||(!r.stoneDensity&&!r.shoreGrass&&!r.shorePaint?.length))return;
 let seed=304;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const dummy=new T.Object3D(),color=new T.Color(),stoneCount=Math.min(points.length,1800),grassCount=Math.min(points.length*3,2200);
 const riverStones=r.flow!==undefined,stoneGeo=new T.IcosahedronGeometry(1,riverStones?(r.stoneType==='angular'?1:2):(r.stoneType==='rounded'?1:0));const sp=stoneGeo.attributes.position;for(let i=0;riverStones&&i<sp.count;i++){const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i),f=1+.10*Math.sin(x*6.3+y*4.1)*Math.cos(z*5.9-y*2.7)+.055*Math.sin(x*13.1+z*9.7);sp.setXYZ(i,x*f,y*f,z*f);}sp.needsUpdate=true;stoneGeo.computeVertexNormals();const stones=new T.InstancedMesh(stoneGeo,new T.MeshStandardMaterial({color:'#ffffff',roughness:.83,flatShading:riverStones?r.stoneType==='angular':r.stoneType!=='rounded'}),stoneCount);
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-.026,0,0,.026,0,0,.012,.7,.05,0,1,.12,-.012,.7,.05],3));blade.setIndex([0,1,2,0,2,4,4,2,3]);blade.computeVertexNormals();
 const grasses=new T.InstancedMesh(blade,new T.MeshStandardMaterial({color:'#ffffff',roughness:.96,side:T.DoubleSide}),grassCount);
 let n=0,m=0;const stride=Math.max(1,Math.ceil(points.length/3500));
 for(let i=0;i<points.length;i+=stride){const p=points[i];const pick=rand(),veg=rand(),sizeNoise=rand(),turn=rand(),ratio=rand(),shade=rand();if(!accept(p.x,p.z))continue;
 const edge=Math.max(0,Math.min(1,p.t??.5)),wet=(1-edge)*r.wetness/100,origin=pos?pos(0,0):{x:0,z:0},local=shorePaintAtR305(r,p.x-origin.x,p.z-origin.z),cfg=local?{...r,...shoreSettingsR304({},local)}:r;
 const river=r.flow!==undefined,cluster=river?.70+.48*(.5+.5*Math.sin(p.x*1.47+p.z*.77)*Math.cos(p.z*1.3-p.x*.39)):1;if(n<stoneCount&&pick<Math.min(1,cfg.stoneDensity/100*cluster)){
 const size=Math.max(.012,cfg.stoneSize*.5*Math.exp((sizeNoise-.5)*(river?3.3:2.4)*cfg.stoneVariation/100)*(river?(.55+.60*edge)*(sizeNoise>.96?1.65:1):1)),round=cfg.stoneType==='rounded'||(cfg.stoneType==='mixed'&&ratio<.4),boulder=cfg.stoneType==='boulder';
 dummy.position.set(p.x,terrainAt(p.x,p.z)+size*(river?(.04+.12*ratio):.25)+(river?.012:.025),p.z);dummy.rotation.set((ratio-.5)*.6,turn*Math.PI*2,(shade-.5)*.55);dummy.scale.set(size*(.85+ratio*.45),size*(boulder?.85:river?(round?.45+.17*ratio:.43):(round?.65:.48)),size*(.65+shade*.6));dummy.updateMatrix();stones.setMatrixAt(n,dummy.matrix);color.set(['#817c72','#a39b8d','#787e7c','#b3ab9e','#696963'][Math.floor(shade*5)]).multiplyScalar(1-wet*(river?.48:.32));stones.setColorAt(n++,color);}
 if(m<grassCount&&edge>.24&&veg<cfg.shoreGrass/100*edge){for(let k=0;k<3&&m<grassCount;k++){const h=cfg.grassHeight*(.7+ratio*.7);dummy.position.set(p.x+(k-1)*.06,terrainAt(p.x,p.z)+.025,p.z+(k%2)*.08);dummy.rotation.set(0,turn*6.28+k*2.1,0);dummy.scale.set(.6+h,h,.8);dummy.updateMatrix();grasses.setMatrixAt(m,dummy.matrix);color.set(['#7c8155','#65724a','#8d8e60','#535e3e'][Math.floor(shade*4)]);grasses.setColorAt(m++,color);}}
 }
 for(const [mesh,count,name] of [[stones,n,'forma-shore-stones-r304'],[grasses,m,'forma-shore-grass-r304']]){mesh.count=count;if(count){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.receiveShadow=true;mesh.name=name;g.add(mesh);}else{mesh.geometry.dispose();mesh.material.dispose();}}
}
export function shoreTintR304(T,geo,r,columns){const colors=[];for(let i=0;i<geo.attributes.position.count;i++){const t=(i%columns)/Math.max(1,columns-1),wet=Math.exp(-t*5)*r.wetness/100*r.surfTrace/100;colors.push(1-wet*.36,1-wet*.34,1-wet*.30);}geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));}

export function shorePaintAtR305(r,x,y){const p=r.shorePaint||[];for(let i=p.length-1;i>=0;i--){const v=p[i];if((v.x-x)**2+(v.y-y)**2<=v.radius*v.radius)return v.kind;}return null;}
export function shorePaintMeshR305(T,mesh,r,pos){
 if(!r.shorePaint?.length||!mesh.geometry.index)return;
 const geo=mesh.geometry,attr=geo.attributes.position,origin=pos(0,0),ix=geo.index.array,types=[null,'sand','gravel','rock','soil','grass'],groups=types.map(()=>[]);
 const material=mesh.material,materials=[material,...types.slice(1).map(k=>{const m=shoreMaterialR299(T,k);m.vertexColors=material.vertexColors;m.color.copy(material.color);return m;})];
 for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],x=(attr.getX(a)+attr.getX(b)+attr.getX(c))/3-origin.x,y=(attr.getZ(a)+attr.getZ(b)+attr.getZ(c))/3-origin.z,k=shorePaintAtR305(r,x,y);groups[Math.max(0,types.indexOf(k))].push(a,b,c);}
 geo.clearGroups();const order=[];for(let i=0;i<groups.length;i++){const n=groups[i].length;if(n){geo.addGroup(order.length,n,i);for(const j of groups[i])order.push(j);}}geo.setIndex(order);mesh.material=materials;
}
