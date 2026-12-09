// R38.7: palette sampled from approved generated rug. Separate wool fiber and height maps.
const palette='c3b19b c0ac95 bca78e b9a48a b9a38a bda890 c7b5a0 cfbfac c2b09b b3a18b aa9984 a4947f cab8a1 c1ad95 c2ae96 c8b59f c5b29b ccbaa5 d3c2af c4b39f b6a48f b5a490 b5a590 b4a38f cdbaa4 cab8a2 cbb9a4 cebda8 d5c5b2 d5c5b3 d4c4b2 bbaa96 b4a38f b8a691 b9a791 c0ae99 ccb9a3 d5c4b1 d2c1ad d5c5b2 cfbeab cbbaa5 c7b5a0 b4a089 ae9880 b19b82 b7a28a bdaa94 b1a08a b4a38e baa893 beaa93 c3b09a c2af98 bfaa92 bda78e c1ad95 c9b7a2 cbbaa6 cab9a6 ab9b86 a79681 a2917c a4927b af9d86 beaa93 c6b39c d1c0ac d4c4b2 d4c5b3 d1c1ae c9b8a4 aa9985 ae9d87 b6a58f bba994 c0ae99 cdbca8 d4c4b1 d2c2af cebeaa cab9a6 c4b29f c2b09c ac9b85 bdad99 cab9a6 cdbca9 d1c1ae d4c4b2 cebdaa c5b39e c2af9a baa892 b9a691 b8a691'.split(' ');
let cache={};
function maps(T,mobile){
 const key=mobile?'m':'d';if(cache[key])return cache[key];
 let seed=91817;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const w=mobile?1024:2048,h=Math.round(w*1.6/2.3),col=canvas(w,h),c=col.getContext('2d'),sm=canvas(12,8),sc=sm.getContext('2d');palette.forEach((v,i)=>{sc.fillStyle='#'+v;sc.fillRect(i%12,Math.floor(i/12),1,1)});c.imageSmoothingQuality='high';c.drawImage(sm,0,0,w,h);
 const b=canvas(256,256),bc=b.getContext('2d'),f=canvas(256,256),fc=f.getContext('2d');bc.fillStyle='#777';bc.fillRect(0,0,256,256);
 for(let i=0;i<24000;i++){let x=rand()*256,y=rand()*256,a=rand()*6.283,l=1+rand()*3,v=90+Math.floor(rand()*150);for(const q of [bc,fc]){q.strokeStyle=q===bc?'rgb('+v+','+v+','+v+')':v>165?'rgba(255,249,233,.17)':'rgba(80,63,46,.13)';q.lineWidth=.6+rand();q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+Math.cos(a+.9)*l,y+Math.sin(a+.9)*l,x+Math.cos(a)*l*1.7,y+Math.sin(a)*l*1.7);q.stroke();}}
 c.fillStyle=c.createPattern(f,'repeat');c.fillRect(0,0,w,h);
 const mk=(can,srgb=false)=>{const t=new T.CanvasTexture(can);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t};
 const bump=mk(b);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(12,8.35);
 const d=canvas(128,96),dc=d.getContext('2d'),im=dc.createImageData(128,96);
 for(let y=0;y<96;y++)for(let x=0;x<128;x++){let i=(y*128+x)*4,v=Math.round(104+24*Math.sin(x*.31)*Math.cos(y*.25)+17*Math.sin(x*1.11+y*.6)+20*(rand()-.5));im.data.set([v,v,v,255],i)}dc.putImageData(im,0,0);
 return cache[key]={color:mk(col,true),bump,disp:mk(d)};
}
export function installRug(T,root,RoundedBoxGeometry,mobile=false){
 root.getObjectByName('Ковёр · шерсть 3040 × 2760')?.removeFromParent();
 const w=2.3,d=1.6,g=new T.Group();g.name='FORMA AQUARELLE · 1600 × 2300';g.position.set(7.76,0,3.12);root.add(g);let tx=maps(T,mobile);
 const edge=new T.MeshStandardMaterial({color:0xc2b19d,roughness:.96,bumpMap:tx.bump,bumpScale:.0018});
 const base=new T.Mesh(new RoundedBoxGeometry(w,.012,d,3,.004),edge);base.position.y=.006;base.receiveShadow=true;g.add(base);
 const top=new T.Mesh(new T.PlaneGeometry(w-.006,d-.006,mobile?56:112,mobile?40:80),new T.MeshPhysicalMaterial({color:0xffffff,map:tx.color,bumpMap:tx.bump,bumpScale:.0026,displacementMap:tx.disp,displacementScale:.004,displacementBias:-.0016,roughness:.95,metalness:0,sheen:.65,sheenColor:new T.Color(0xece3d6),sheenRoughness:.85}));top.rotation.x=-Math.PI/2;top.position.y=.0125;top.receiveShadow=true;g.add(top);
 g.userData={modelId:'forma-aquarelle',widthMm:2300,depthMm:1600,pileMm:12,bumpMm:2.6,displacementMm:4,source:'reference color sampling + procedural wool'};return g;
}
// Archive-derived dimensional rebuild, not original GLB.
export function installRound(T,root,RoundedBoxGeometry){
 root.getObjectByName('Подвес · столовая')?.removeFromParent();const g=new T.Group();g.name='Подвес · столовая';g.position.set(5.1,2.74,2.15);root.add(g);
 const bronze=new T.MeshStandardMaterial({color:new T.Color().setRGB(.615686,.47451,.301961),metalness:.88,roughness:.32}),wire=new T.MeshStandardMaterial({color:0x756553,metalness:.55,roughness:.5}),opal=new T.MeshStandardMaterial({color:0xece6da,roughness:.65,emissive:0xffe6ca,emissiveIntensity:0});
 function mesh(geo,mat,x=0,y=0,z=0){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o}
 function rod(a,b,r){const v=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(v),c=v.clone().add(q).multiplyScalar(.5);const o=mesh(new T.CylinderGeometry(r,r,dir.length(),12),wire,c.x,c.y,c.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());}
 const canopy=mesh(new RoundedBoxGeometry(.274,.047,.061,3,.002),bronze,.032,-.0235,-.013);canopy.rotation.y=.49;
 const y=-.681;mesh(new T.LatheGeometry([[.1985,y-.04],[.2,y-.039],[.2,y+.039],[.1985,y+.04],[.1975,y+.038],[.1975,y-.039],[.1985,y-.04]].map(p=>new T.Vector2(...p)),96),bronze);
 mesh(new T.CylinderGeometry(.1975,.1975,.001,96),opal,0,-.668,0);
 for(const sign of [-1,1]){const x=sign*.126,z=-sign*.067;rod([x,-.043,z],[x,-.641,z],.0013);mesh(new T.CylinderGeometry(.003,.003,.012,16),bronze,x,-.637,z);}
 const curve=new T.CatmullRomCurve3([[.13,-.045,-.07],[.15,-.20,-.088],[.12,-.39,-.07],[.14,-.65,-.08]].map(p=>new T.Vector3(...p)));mesh(new T.TubeGeometry(curve,48,.002,8,false),wire);
 const l=new T.PointLight(0xffddb4,0,2.3,2);l.position.y=-.73;g.add(l);g.userData.setHeight=h=>g.position.y=h;g.userData.modelId='FORMA-ROUND-D400-H80-BRONZE-rebuilt';return g;
}
