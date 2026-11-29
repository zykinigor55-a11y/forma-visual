// R299: local metric shore materials, independent of external texture services.
const cache=new WeakMap();
export function shoreMaterialR299(T,kind){
 let store=cache.get(T);if(!store){store=new Map();cache.set(T,store);}
 if(!store.has(kind)){
 const N=512,make=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c;},a=make(),b=make(),x=a.getContext('2d'),y=b.getContext('2d');
 let seed=299;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const colors={gravel:['#8c8980','#b1a99a','#777b78','#aaa9a1','#77746b'],rock:['#777b79','#93948e','#626866','#a3a49c'],sand:['#b5a68e','#c4b59a','#9e9079'],soil:['#796553','#917c64','#665649']},pal=colors[kind]||colors.gravel;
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
