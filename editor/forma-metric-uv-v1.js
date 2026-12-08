/* FORMA METRIC UV V1. Object-local metres, independent of object dimensions.
   Use for generated rigid surfaces; preserve authored GLB UV and floor atlases. */
(function(G){'use strict';
function tile(id,map){if(/^forma_oak06_|^forma_wild_oak_/.test(id||''))return [1.6,.2];if(/^forma_v2_/.test(id||''))return [1.2,1.2];const im=map?.image,aspect=(im?.width||1)/(im?.height||1);return [1.2,1.2/Math.max(.15,aspect)];}
function axes(n,grain){const a=n.map(Math.abs),face=a.indexOf(Math.max(...a)),end=face===grain;const other=[0,1,2].filter(v=>v!==face);return {end,u:end?other[0]:grain,v:end?other[1]:other.find(v=>v!==grain)};}
function uvAt(p,n,grain,L,W,offset=[0,0,0],solid=false){const a=axes(n,grain),end=solid&&a.end;return [(p[a.u]+offset[a.u])/(end?.24:L),(p[a.v]+offset[a.v])/(end?.24:W),end?1:0];}
function geometry(T,source,opts={}){
 if(!source?.attributes?.position||!source.attributes.normal)return source;
 const grain=opts.grain??0,L=Math.max(.001,opts.length||1.6),W=Math.max(.001,opts.width||.2),offset=opts.offset||[0,0,0],scale=opts.scale||[1,1,1];
 const g=source.index?source.toNonIndexed():source.clone(),p=g.attributes.position,uv=new Float32Array(p.count*2),end=!!opts.solid;
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();
 const runs=[];let previous=-1;
 const physicalScale=new T.Vector3(...scale);const point=(v,k)=>v.fromBufferAttribute(p,k).multiply(physicalScale);
 for(let i=0;i+2<p.count;i+=3){point(a,i);point(b,i+1);point(c,i+2);n.crossVectors(ab.subVectors(b,a),ac.subVectors(c,a)).normalize();const normal=[n.x,n.y,n.z];let material=0;
  for(let k=0;k<3;k++){
   const v=[p.getX(i+k)*scale[0],p.getY(i+k)*scale[1],p.getZ(i+k)*scale[2]];
   let q=uvAt(v,normal,grain,L,W,offset,end);
   // Stable planar grain projection for orthogonal surfaces and bevels.
   // Preserve the actual longitudinal scale; choose a perpendicular axis.
   uv[(i+k)*2]=q[0];uv[(i+k)*2+1]=q[1];material=q[2];
  }
  if(end){if(previous===material)runs.at(-1).count+=3;else{runs.push({start:i,count:3,materialIndex:material});previous=material;}}
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 // AO and light maps with their own authored channel remain independent.
 // Metric PBR maps are explicitly assigned to channel 0 by resetMaps.
 if(end){g.clearGroups();for(const r of runs)g.addGroup(r.start,r.count,r.materialIndex);}
 g.userData={...g.userData,formaMetricUV:true,formaTileMetres:[L,W]};g.type=source.type;if(source.parameters)g.parameters={...source.parameters};return g;
}
function resetMaps(T,m){const seen=new Set();for(const k of ['map','normalMap','roughnessMap','bumpMap','aoMap','metalnessMap','specularIntensityMap','clearcoatRoughnessMap','displacementMap']){const t=m[k];if(!t||seen.has(t))continue;seen.add(t);t.channel=0;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(1,1);t.rotation=0;t.offset.set(0,0);t.center.set(0,0);t.anisotropy=Math.max(t.anisotropy||1,8);t.needsUpdate=true;}m.needsUpdate=true;}
function endMaterial(T,base){
 // Approximate solid end grain, sampled from the actual board's mean color.
 const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const ctx=cv.getContext('2d',{willReadFrequently:true});let rgb=[164,130,92];
 try{ctx.drawImage(base.map.image,0,0,1,1);rgb=Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3);}catch{}
 const im=ctx.createImageData(N,N),bump=document.createElement('canvas');bump.width=bump.height=N;const bc=bump.getContext('2d'),bi=bc.createImageData(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,rad=Math.hypot((u-.35)*.8,v+.24),wave=rad*39+.24*Math.sin(u*19+v*9)+.12*Math.sin(v*41);const ring=Math.pow(.5+.5*Math.cos(wave*6.283),9);const hash=Math.sin(x*127.1+y*311.7)*43758.5453,noise=hash-Math.floor(hash);const pores=noise>.97?.22:0,shade=.98-ring*.12-pores+(noise-.5)*.045;const i=(y*N+x)*4;for(let k=0;k<3;k++)im.data[i+k]=Math.max(0,Math.min(255,rgb[k]*shade));im.data[i+3]=255;const h=128-ring*24-pores*120;bi.data[i]=bi.data[i+1]=bi.data[i+2]=h;bi.data[i+3]=255;}
 ctx.putImageData(im,0,0);bc.putImageData(bi,0,0);
 const m=base.clone();m.map=new T.CanvasTexture(cv);m.map.colorSpace=T.SRGBColorSpace;m.bumpMap=new T.CanvasTexture(bump);m.bumpScale=.00018;m.normalMap=null;m.roughnessMap=null;m.clearcoatRoughnessMap=null;m.specularIntensityMap=null;m.aoMap=null;m.metalnessMap=null;m.displacementMap=null;m.clearcoatNormalMap=null;m.roughness=.64;m.clearcoat=.08;m.clearcoatRoughness=.48;m.userData={...base.userData,formaWoodFace:'end-grain',formaMetricUV:true,formaTileMetres:[.24,.24]};resetMaps(T,m);return m;
}
function woodMesh(T,mesh,{id,grain=0,solid=false,offset=[0,0,0],length,width}={}){
 if(!mesh.geometry||Array.isArray(mesh.material))return false;
 const m=mesh.material,[L,W]=tile(id||m.userData.woodId,m.map),old=mesh.geometry;mesh.updateWorldMatrix(true,false);const scale=mesh.getWorldScale(new T.Vector3()).toArray().map(Math.abs);
 mesh.geometry=geometry(T,old,{grain,length:length||L,width:width||W,solid,offset,scale});
 // Source geometry may be shared by other instances; never dispose it here.
 resetMaps(T,m);m.userData.formaMetricUV=true;m.userData.formaWoodFace=solid?'longitudinal':'veneer';m.userData.formaTileMetres=[length||L,width||W];if(solid)mesh.material=[m,endMaterial(T,m)];return true;
}
function fitMesh(T,mesh,{grain,offset=[0,0,0],solid=false}={}){
 const m=mesh.material;if(!m||Array.isArray(m)||!mesh.geometry)return false;
 const f=m.userData.formaTextureFit;if(!f?.autoFit)return false;
 mesh.updateWorldMatrix(true,false);const scale=mesh.getWorldScale(new T.Vector3()).toArray().map(Math.abs);
 const base=mesh.geometry;base.computeBoundingBox();const b=base.boundingBox,d=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map((v,i)=>v*scale[i]),a=[0,1,2].sort((i,j)=>d[j]-d[i]);
 const L=Math.max(.02,Number(f.textureLength)/1000||1),W=Math.max(.02,Number(f.textureWidth)/1000||1);
 const g=geometry(T,base,{grain:grain??(f.grain==='v'?a[1]:a[0]),length:L,width:W,offset,scale,solid});
 mesh.geometry=g;resetMaps(T,m);for(const t of new Set(['map','normalMap','roughnessMap','bumpMap','aoMap','metalnessMap','specularIntensityMap','clearcoatRoughnessMap','displacementMap'].map(k=>m[k]).filter(Boolean))){t.repeat.set(f.repeatX||1,f.repeatY||1);t.rotation=(f.rotation||0)*Math.PI/180;t.needsUpdate=true;}
 m.userData.formaMetricUV=true;m.userData.formaTileMetres=[L,W];if(f.category==='Дерево')m.userData.formaWoodFace=solid?'longitudinal':'veneer';
 if(solid&&f.category==='Дерево')mesh.material=[m,endMaterial(T,m)];return true;
}
// Geometry, not shader tricks: micro-bevel only on generated rigid objects.
function edgeRadius(w,h,d,requested=.0008){
 const dims=[w,h,d];if(dims.some(v=>!Number.isFinite(v)||v<=0))return 0;
 return Math.max(0,Math.min(requested,Math.min(...dims)*.12));
}
function bevelCylinder(T,source,requested=.0008){
 const p=source?.parameters;if(source?.type!=='CylinderGeometry'||!p||p.openEnded||p.radiusTop<=0||Math.abs(p.radiusTop-p.radiusBottom)>1e-8||Math.abs((p.thetaLength??2*Math.PI)-2*Math.PI)>1e-6)return source;
 const R=p.radiusTop,H=p.height/2,b=edgeRadius(R*2,p.height,R*2,requested);if(b<.00005)return source;
 const v=[[0,-H],[R-b,-H]];for(let i=1;i<=3;i++){const a=i*Math.PI/6;v.push([R-b+b*Math.sin(a),-H+b-b*Math.cos(a)]);}
 v.push([R,H-b]);for(let i=1;i<=3;i++){const a=i*Math.PI/6;v.push([R-b+b*Math.cos(a),H-b+b*Math.sin(a)]);}v.push([0,H]);
 const g=new T.LatheGeometry(v.map(([x,y])=>new T.Vector2(x,y)),Math.max(48,p.radialSegments||48),p.thetaStart||0,2*Math.PI);
 // Keep the original bounds and support metadata used by Surface Snap.
 g.type='CylinderGeometry';g.parameters={...p};g.userData={...source.userData,formaMicroBevelMetres:b};return g;
}
G.FormaMetricUV=Object.freeze({tile,axes,uvAt,geometry,woodMesh,resetMaps,endMaterial,fitMesh,edgeRadius,bevelCylinder});
})(typeof window==='undefined'?globalThis:window);
