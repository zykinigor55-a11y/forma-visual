// FORMA WAVE R1. Low-cost, physically shaped fabric surfaces; no cloth simulation at runtime.
export function buildHouseCurtains(T,parent,niches,options={}){
 const root=new T.Group();root.name='FORMA WAVE · лён Taupe и молочный тюль';parent.add(root);
 const phone=!!options.phone,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const weave=document.createElement('canvas');weave.width=weave.height=128;
 const ctx=weave.getContext('2d'),im=ctx.createImageData(128,128);let seed=21;
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const a=Math.cos(x*Math.PI/2),b=Math.cos(y*Math.PI/2),v=Math.round(128+8*a+6*b+5*a*b+(seed/4294967296-.5)*8),i=(y*128+x)*4;im.data.set([v,v,v,255],i)}
 ctx.putImageData(im,0,0);const bump=new T.CanvasTexture(weave);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.anisotropy=phone?2:4;
 const fabric=new T.MeshPhysicalMaterial({color:0xb7aa98,roughness:.96,metalness:0,sheen:phone?.1:.34,sheenColor:new T.Color(0xd0c3b2),sheenRoughness:.96,side:T.DoubleSide,bumpMap:bump,bumpScale:.00012,vertexColors:true});
 // Stable alpha-hash rather than multilayer blended transmission, inexpensive on mobile.
 const voile=new T.MeshStandardMaterial({color:0xf0ebe2,roughness:1,metalness:0,side:T.DoubleSide,transparent:false,alphaHash:true,opacity:.67,bumpMap:bump,bumpScale:.000045,vertexColors:true,emissive:0xd9e1eb,emissiveIntensity:.09});
 const railMat=new T.MeshStandardMaterial({color:0xe6e1d6,roughness:.65});
 const ledMat=new T.MeshStandardMaterial({color:0xffe6c6,emissive:0xffc48b,emissiveIntensity:1.6});
 let lightGroups=[],panels=[],windowCount=0;
 function cloth(width,h,amp,waves,mat,phase,side){
  let nx=Math.max(32,Math.ceil(waves*(phone?12:20))),ny=phone?16:30,P=[],U=[],C=[],I=[];
  for(let j=0;j<=ny;j++){const v=j/ny;let xx=[],zz=[],arc=[0];
   for(let i=0;i<=nx;i++){let u=i/nx,theta=u*Math.PI*2*waves+phase+.14*Math.sin(u*12+phase)+.10*Math.sin(v*4+u*7),fl=.96+.04*Math.sin(v*Math.PI/2),x=(u-.5)*width*fl+.006*Math.sin(v*4+u*9)*v,z=amp*(.90+.10*v)*(Math.cos(theta)+.16*Math.sin(2*theta+.6))+.005*Math.sin(v*4+u*10);xx.push(x);zz.push(z);if(i)arc.push(arc[i-1]+Math.hypot(x-xx[i-1],z-zz[i-1]));
    let y=h*(1-v)+.004*v*v*Math.cos(theta)+.003*v*Math.sin(u*11);P.push(x,y,z);
    U.push(arc[i]/.035,y/.035);let t=.88+.12*(Math.cos(theta)*.5+.5);if(mat===voile)t=.94+.06*(Math.cos(theta)*.5+.5);C.push(t,t,t);
   }
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;I.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();let mesh=new T.Mesh(g,mat);mesh.castShadow=false;mesh.receiveShadow=mat!==voile;mesh.userData.curtain=true;return mesh;
 }
 function rail(g,w,y,z,m,h=.016,d=.022){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(0,y,z);g.add(o);return o}
 for(const n of niches||[]){const r=n.rect;if(!r||!Number.isFinite(n.top))continue;const lr=n.side==='left'||n.side==='right',length=lr?r[3]-r[2]:r[1]-r[0],w=length-.09,h=n.top-.025-.012;if(w<.5||h<1)continue;
 const g=new T.Group();g.name='Шторы · '+n.window;g.position.set(n.side==='right'?r[1]:n.side==='left'?r[0]:(r[0]+r[1])/2,0,n.side==='back'?r[2]:n.side==='front'?r[3]:(r[2]+r[3])/2);g.rotation.y=n.side==='right'?-Math.PI/2:n.side==='left'?Math.PI/2:n.side==='front'?Math.PI:0;root.add(g);windowCount++;
 const sheerZ=n.sheerTrack,outerZ=n.outerTrack;
 let sheer=cloth(w,h,.021,Math.max(7,Math.round(w/.14)),voile,.65,0);sheer.position.set(0,.012,sheerZ);sheer.name='Молочный тюль · закрыт';g.add(sheer);
 const closed=[],open=[];
 for(let side of [-1,1]){let pw=w/2+.006,a=cloth(pw,h,.033,Math.max(4,Math.round(pw/.145)),fabric,side*.3,side);a.position.set(side*(w/4-.003),.012,outerZ);a.name='Портьера Taupe · закрыта';g.add(a);closed.push(a);
 let ow=Math.min(.40,w*.19),b=cloth(ow,h,.033,Math.max(3,Math.round(ow/.09)),fabric,side*.3,side);b.position.set(side*(w/2-ow/2),.012,outerZ);b.name='Портьера Taupe · собрана';g.add(b);open.push(b)}
 const light=new T.Group();light.name='Ниша · свет 2700К';g.add(light);rail(light,w,n.top+.004,outerZ+.050,ledMat,.006,.010);lightGroups.push(light);
 // One shared low-resolution soft wash texture per assembly; no additional light sources.
 const wash=document.createElement('canvas');wash.width=16;wash.height=128;let cx=wash.getContext('2d'),gr=cx.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,209,155,.34)');gr.addColorStop(.24,'rgba(255,211,162,.15)');gr.addColorStop(1,'rgba(255,220,184,0)');cx.fillStyle=gr;cx.fillRect(0,0,16,128);let tx=new T.CanvasTexture(wash);tx.colorSpace=T.SRGBColorSpace;let mm=new T.MeshBasicMaterial({map:tx,transparent:true,opacity:.65,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 // Only a subtle warm sheen on the upper fabric, no opaque planar glow in front of the folds.
 let overlay=cloth(w,Math.min(.85,h),.034,Math.max(4,Math.round(w/.145)),mm,.65,0);overlay.position.set(0,n.top-.025-Math.min(.85,h),outerZ+.004);overlay.visible=false;light.add(overlay);
 panels.push({closed,open,sheer});
 }
 function setMode(mode){for(const p of panels){p.sheer.visible=mode!=='open';p.closed.forEach(o=>o.visible=mode==='closed');p.open.forEach(o=>o.visible=mode!=='closed'&&mode!=='onlySheer')}}
 function setLight(on){lightGroups.forEach(g=>g.visible=!!on);fabric.emissive.setHex(on?0x9a7750:0);fabric.emissiveIntensity=on?.055:0;voile.emissive.setHex(on?0xe4d1ba:0xd9e1eb);voile.emissiveIntensity=on?.13:.09}
 setMode(options.mode||'sheer');setLight(!!options.light);root.userData={windowCount,setMode,setLight,dispose(){const mats=new Set(),tex=new Set();root.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material)}});for(const m of mats){for(const k of ['map','bumpMap'])if(m[k])tex.add(m[k]);m.dispose()}tex.forEach(t=>t.dispose());root.removeFromParent()}};
 return root;
}
