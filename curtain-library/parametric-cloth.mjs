// FORMA external cloth adapter. Works with author-provided meshes, not generated substitutes.
// Input mesh must contain only fabric, in metres, Y-up. Hardware is selected separately.
export function parameterizeCloth(THREE,mesh,{topBand=.16,bottomBand=.20}={}){
 if(!mesh?.isMesh)throw Error('Select an isolated fabric mesh');
 mesh.updateWorldMatrix(true,false);
 const geo=mesh.geometry.clone();geo.applyMatrix4(mesh.matrixWorld);geo.computeBoundingBox();
 const b=geo.boundingBox.clone(),h=b.max.y-b.min.y,w=b.max.x-b.min.x;
 if(h<.1||w<.03)throw Error('Invalid cloth bounds');
 const top=Math.min(topBand,h*.22),bottom=Math.min(bottomBand,h*.22);
 const source=geo.attributes.position.array.slice(),uv=geo.attributes.uv?.array.slice();
 const out=new THREE.Mesh(geo,Array.isArray(mesh.material)?mesh.material.map(m=>m.clone()):mesh.material.clone());
 out.name=mesh.name+' - parametric cloth';out.castShadow=true;out.receiveShadow=true;
 const centerX=(b.min.x+b.max.x)/2,centerZ=(b.min.z+b.max.z)/2;
 // Estimate UV units per metre from predominantly vertical triangle edges.
 // Original author UVs remain unchanged in the protected bands except for translation
 // required to preserve the continuous repeat at the top after length changes.
 let slope=0;
 if(uv){
   const ratios=[],ix=geo.index?.array,limit=ix?.length||geo.attributes.position.count;
   for(let j=0;j+2<limit;j+=3){
     const ids=ix?[ix[j],ix[j+1],ix[j+2]]:[j,j+1,j+2];
     for(let k=0;k<3;k++){
       const a=ids[k],c=ids[(k+1)%3],dy=source[c*3+1]-source[a*3+1];
       const dx=source[c*3]-source[a*3],dz=source[c*3+2]-source[a*3+2],dv=uv[c*2+1]-uv[a*2+1],du=uv[c*2]-uv[a*2];
       if(Math.abs(dy)>.002&&Math.hypot(dx,dz)<Math.abs(dy)*.4&&Math.abs(du)<Math.abs(dv)*.4&&Math.abs(dv)>.0001)ratios.push(dv/dy);
     }
   }
   ratios.sort((a,b)=>a-b);if(ratios.length)slope=ratios[Math.floor(ratios.length/2)];
 }
 let state={height:h,width:w,floorGap:0,x:0,z:0,mirror:false};
 function update(next={}){
   state={...state,...next};const H=Number(state.height),W=Number(state.width),gap=Number(state.floorGap);
   if(!Number.isFinite(H)||!Number.isFinite(W)||!Number.isFinite(gap)||H<top+bottom+.10||H>6||W<.05||W>12||gap<-.005||gap>.3)throw Error('Invalid curtain dimensions');
   const pos=geo.attributes.position,sy=(H-top-bottom)/(h-top-bottom);
   const sx=W/w,sgn=state.mirror?-1:1;
   for(let i=0;i<pos.count;i++){
     const x=source[i*3],y=source[i*3+1]-b.min.y,z=source[i*3+2];
     const yy=y<=bottom?y:y>=h-top?H-(h-y):bottom+(y-bottom)*sy;
     pos.setXYZ(i,(x-centerX)*sx*sgn,yy+gap,z-centerZ);
     // A new physical repeating material should instead use a separately prepared
     // metric UV set if the author's atlas cannot be safely extended.
     if(uv&&state.repeatUV===true)geo.attributes.uv.setXY(i,uv[i*2],uv[i*2+1]+(yy-y)*slope);
   }
   if(uv){if(state.repeatUV!==true)geo.attributes.uv.array.set(uv);geo.attributes.uv.needsUpdate=true;}
   // Reflection reverses winding; use object-space negative scale rather than
   // a baked reflection in positions to keep renderer face orientation correct.
   if(state.mirror){for(let i=0;i<pos.count;i++)pos.setX(i,-pos.getX(i));out.scale.x=-1;}else out.scale.x=1;
   pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();out.position.set(Number(state.x)||0,0,Number(state.z)||0);return {...state};
 }
 update();
 return {mesh:out,sourceSize:{height:h,width:w,depth:b.max.z-b.min.z},protectedBands:{top,bottom},uvSlope:slope,update,get params(){return {...state}},dispose(){geo.dispose();for(const m of Array.isArray(out.material)?out.material:[out.material])m.dispose();out.removeFromParent();}};
}
export const SOURCES=Object.freeze({
 left:{title:'Curtains 3D Model - Window Drapes',author:'Tesnime Ben Salah',license:'CC BY',url:'https://sketchfab.com/3d-models/curtains-3d-model-window-drapes-9056923c75684d9285e94f110d2c8a88',requiresUserDownload:true},
 closed:{title:'Closed Linen Curtains',author:'tevy',license:'CC0 1.0',url:'https://tevy.dev/models/linen-curtains-closed',download:'https://tevy.dev/models/linen-curtains-closed/v1/lod0.glb'},
 sheer:{title:'Sheer curtain - Original Interior Furnishing',author:'Innerscene',license:'CC0 1.0',url:'https://www.innerscene.com/tools/library/3d-parts/sheer-curtain-original-interior-furnishing-48661116',download:'https://www.innerscene.com/api/library/sheer-curtain-original-interior-furnishing-48661116/download'}
});
