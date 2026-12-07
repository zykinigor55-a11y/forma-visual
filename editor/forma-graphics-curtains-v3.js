/* FORMA lab curtains: irregular drapery, woven photo maps, soft backlighting; no window edits. */
(function(){
'use strict';
function add(T,group,rs){
 const root=new T.Group();root.name='FORMA_LAB_CURTAINS';let count=0;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d'),im=c.createImageData(128,128);let seed=19;
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const weave=Math.sin(x*Math.PI/2)*Math.sin(y*Math.PI/2),v=128+weave*9+((seed>>>24)-128)*.08,i=(y*128+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}c.putImageData(im,0,0);
 const bump=new T.CanvasTexture(canvas);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(1,1);bump.anisotropy=4;
 const fabric=new T.MeshPhysicalMaterial({color:0xd4cabc,roughness:.92,metalness:0,sheen:.46,sheenColor:new T.Color(0xe5ded1),sheenRoughness:1,side:T.DoubleSide,bumpMap:bump,bumpScale:.00007,dithering:true});
 const voile=new T.MeshPhysicalMaterial({color:0xf2eee6,roughness:.94,metalness:0,side:T.DoubleSide,transparent:true,opacity:.35,depthWrite:false,emissive:0xece5d9,emissiveIntensity:.13,sheen:.12,sheenColor:new T.Color(0xffffff),dithering:true});
 const rail=new T.MeshStandardMaterial({color:0xe4e0d8,roughness:.6,metalness:.15});
 function fold(width,h,amp,waves,material,phase){
  const nx=Math.max(56,waves*16),ny=40,positions=[],uv=[],indices=[];
  for(let j=0;j<=ny;j++){const v=j/ny;for(let i=0;i<=nx;i++){const u=i/nx,theta=u*Math.PI*2*waves+phase+.48*Math.sin(u*11+phase)+.19*Math.sin(v*4+u*9),flare=.68+.30*v+.025*Math.sin(u*19)*v,wave=amp*(.76+.24*v)*(Math.sin(theta)+.19*Math.sin(theta*2+.7)+.13*Math.sin(u*17+v*2));positions.push((u-.5)*width*flare+.012*v*Math.sin(v*4+u*9),h*(1-v)+.016*v*v*Math.cos(theta)+.008*Math.sin(u*8)*v,wave+.009*Math.sin(v*5+u*9));uv.push(u*width/.27,(1-v)*h/.27)}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;indices.push(a,c,b,b,c,d)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();const mesh=new T.Mesh(geo,material);mesh.castShadow=!material.transparent;mesh.receiveShadow=true;return mesh
 }
 for(const r of rs){for(const o of r.windows||[]){const width=o.width, height=r.height-.085;if(width<.65||height<1.5)continue;const assembly=new T.Group();
 const sign=o.ux*o.nz-o.uz*o.nx; // positive basis orientation; local x along wall, local z toward room.
 const tx=o.nz,tz=-o.nx;assembly.position.set(o.x,0,o.z);assembly.rotation.y=Math.atan2(-tz,tx);
 let extension=.18;const inside=(x,z)=>{let hit=false;for(let i=0,j=r.poly.length-1;i<r.poly.length;j=i++){const a=r.poly[i],b=r.poly[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)hit=!hit}return hit};
 while(extension>.02&&[-1,1].some(k=>!inside(o.x+tx*k*(width/2+extension)+o.nx*.24,o.z+tz*k*(width/2+extension)+o.nz*.24)))extension-=.04;
 const reach=width/2+Math.max(0,extension),panel=Math.min(.66,Math.max(.34,width*.27)),h=height-.022;
 const track=new T.Mesh(new T.BoxGeometry(reach*2,.028,.105),rail);track.position.set(0,height+.026,.245);assembly.add(track);
 for(const side of [-1,1]){let drape=fold(panel,h,.058,4,fabric,side*.75);drape.position.set(side*(reach-panel*.5),.022,.27);assembly.add(drape);let inner=fold(panel*.85,h,.036,5,voile,side*.8);inner.position.set(side*(reach-panel*.93),.022,.14);assembly.add(inner)}
 assembly.userData.labCurtain=true;root.add(assembly);count++
 }}group.add(root);root.userData.count=count;root.userData.fabric=fabric;root.userData.voile=voile;return root
}
async function photos(T,root,active){
 if(!root)return false;
 const res=await fetch('https://api.polyhaven.com/files/rough_linen',{signal:AbortSignal.timeout(5000)});if(!res.ok)return false;
 const m=await res.json(),loader=new T.TextureLoader();
 const url=k=>m[k]?.['1k']?.jpg?.url||m[k]?.['1k']?.png?.url;
 if(!url('diff')||!url('nor_gl'))return false;
 const settled=await Promise.allSettled([loader.loadAsync(url('diff')),loader.loadAsync(url('nor_gl'))]);const textures=settled.filter(x=>x.status==='fulfilled').map(x=>x.value);
 if(textures.length!==2||!active()){textures.forEach(x=>x.dispose());return false}
 const [color,normal]=textures;
 // Keep existing soft linen tint; use measured luminance, not source color cast.
 try{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.drawImage(color.image,0,0,512,512);const im=g.getImageData(0,0,512,512),a=im.data;let avg=0;for(let i=0;i<a.length;i+=4)avg+=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];avg/=a.length/4;for(let i=0;i<a.length;i+=4){const v=Math.max(150,Math.min(255,229+(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]-avg)*.65));a[i]=a[i+1]=a[i+2]=v}g.putImageData(im,0,0);color.image=c}catch{}
 for(const t of textures){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true}color.colorSpace=T.SRGBColorSpace;normal.colorSpace=T.NoColorSpace;
 const f=root.userData.fabric;f.map=color;f.normalMap=normal;f.normalScale.set(.42,.42);f.bumpMap?.dispose();f.bumpMap=null;f.needsUpdate=true;
 const sheer=root.userData.voile;sheer.normalMap=normal;sheer.normalScale.set(.14,.14);sheer.needsUpdate=true;root.userData.photo=true;return true
}
window.FormaLabCurtains={add,photos};
})();