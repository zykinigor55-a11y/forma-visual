import {fuseWood} from './forma-landscape-3d-wood-union.js';

const clamp=(v,a,b,d)=>v==null||v===''||!Number.isFinite(Number(v))?d:Math.max(a,Math.min(b,Number(v)));
export function appleStageR314(age=18){age=clamp(age,3,65,18);const t=age<=18?(age-3)/15:(age-18)/47;return {age,height:age<=18?2.2+3.0*t:5.2+1.5*t,diameter:age<=18?1.6+4.0*t:5.6+2.7*t};}
export function appleSettingsR314(o={}){const p=o.apple||o;return {age:clamp(p.age,3,65,18),density:clamp(p.density,20,120,85),fruit:clamp(p.fruit,0,100,55),fruitSize:clamp(p.fruitSize,.045,.11,.075),blossom:clamp(p.blossom,0,100,65),fruitColor:['red','green','yellow'].includes(p.fruitColor)?p.fruitColor:'red'};}
export function createNaturalAppleR314(T,o,{season='summer',mobile=false}={}){
 const s=appleSettingsR314(o),stage=appleStageR314(s.age),h=Number(o.height)||stage.height,d=Number(o.diameter)||stage.diameter,g=new T.Group();
 let seed=314+(Number(o.variant)||1)*131+Math.round(s.age)*17;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0),woodV=[],woodUV=[],woodI=[],woodC=[],tips=[],shoots=[],spurs=[],woodyPaths=[],coarseRanges=[];
 const old=Math.max(0,Math.min(1,(s.age-3)/50)),rootR=.067+.18*old+.055*Math.min(1,s.age/18);
 function branch(points,r0,r1){const curve=new T.CatmullRomCurve3(points),length=curve.getLength(),segments=Math.max(3,Math.ceil(length*(r0>.045?15:9))),sides=r0>.045?16:r0>.012?10:6,frames=curve.computeFrenetFrames(segments,false),start=woodV.length/3,indexStart=woodI.length,pts=[],rads=[];const phase=rand()*6.28;
 for(let i=0;i<=segments;i++){const t=i/segments,p=curve.getPointAt(t),r=r1+(r0-r1)*Math.pow(1-t,1.15);if(r0>.048){pts.push(p.clone());rads.push(r*(1+.035*Math.sin(t*9+phase)));}for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2,w=r*(1+.055*Math.sin(a*5+t*4+phase)+.045*Math.cos(a*3-t*7+phase)),q=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*w).addScaledVector(frames.binormals[i],Math.sin(a)*w);woodV.push(q.x,q.y,q.z);woodUV.push(phase*.13+j/sides*Math.max(.045,r0*6.28/1.8),phase*.17+t*length/1.8);const sh=.92+.035*Math.sin(a*3+t*6+phase);woodC.push(sh,sh,sh*.985);if(i&&j){const k=start+i*(sides+1)+j;woodI.push(k,k-1,k-sides-2,k,k-sides-2,k-sides-1);}}}
 if(pts.length){woodyPaths.push({points:pts,radii:rads,seed:phase/6.28});coarseRanges.push([indexStart,woodI.length]);}return curve;}

 // R316: orchard architecture, low scaffold forks, asymmetric open spreading crown.
 const trunk=[V(0,0,0),V(.018,.12,-.006),V(-.023,.24,.016),V(-.014,.36,.024),V(.019,.49,.013),V(.006,.64,-.020),V(-.022,.77,-.011)].map(p=>V(p.x*d,p.y*h,p.z*d));
 const tr=branch(trunk,rootR,.012);
 for(let i=0;i<5;i++){const ang=i*2.399+rand()*.32,from=trunk[0].clone().add(V(0,.17+rand()*.09,0)),end=V(Math.cos(ang)*rootR*(1.7+rand()*.7),.01,Math.sin(ang)*rootR*(1.7+rand()*.7));branch([from,from.clone().lerp(end,.52),end],rootR*.34,.012);}
 // Preserve a real crown diameter while permitting gaps and irregular lobes.
 function bound(p){p.y=Math.min(h*.995,Math.max(h*.27,p.y));const u=(p.y/h-.59)/.46,lim=d*.50*Math.sqrt(Math.max(.13,1-u*u))*(.96+.045*Math.sin(Math.atan2(p.z,p.x)*3.0));const r=Math.hypot(p.x,p.z);if(r>lim){p.x*=lim/r;p.z*=lim/r;}return p;}
 const mainN=s.age<9?5:s.age<24?7:9;
 for(let i=0;i<mainN;i++){
  const a=i*2.399+(rand()-.5)*.65,high=i>=mainN-2;
  const base=tr.getPointAt((high?.47:.20)+i/mainN*(high?.22:.25)+(rand()-.5)*.045);
  const rad=d*(high?.18+.10*rand():.30+.11*rand()),ey=h*(high?.83+.10*rand():.53+.15*rand());
  const e=bound(V(Math.cos(a)*rad,ey,Math.sin(a)*rad));
  const fork=base.clone().lerp(e,.24).add(V(0,h*.052,0));
  const elbow=base.clone().lerp(e,.65).add(V(Math.cos(a+.9)*d*.035,-h*.035,Math.sin(a+.9)*d*.035));
  const main=branch([base,fork,elbow,e],rootR*(high?.23:.47-.17*i/mainN),.012);
  const sideN=6+Math.floor(rand()*3);
  for(let j=0;j<sideN;j++){
   const t=.22+.73*j/sideN,b=main.getPointAt(t),side=j%2?1:-1,a2=a+side*(.55+rand()*1.12),len=d*(.10+.115*rand())*(1-.18*t);
   const q=bound(b.clone().add(V(Math.cos(a2)*len,h*(.08+.10*rand()),Math.sin(a2)*len)));
   const sec=branch([b,b.clone().lerp(q,.40).add(V(0,h*.021,0)),b.clone().lerp(q,.76).add(V(-.018,-h*.015,.025)),q],.035*(1-.43*t)*(.82+.3*rand()),.0048);
   const twigN=4+Math.floor(rand()*2);
   for(let k=0;k<twigN;k++){
    const u=.18+.76*k/twigN,p=sec.getPointAt(u),a3=a2+(k%2?1:-1)*(.50+rand()*1.38),l=d*(.055+.055*rand());
    const v=bound(p.clone().add(V(Math.cos(a3)*l,h*(.025+.065*rand()),Math.sin(a3)*l)));
    const twig=branch([p,p.clone().lerp(v,.55).add(V(.015,-.015,-.012)),v],.0085*(1-.3*u),.0016);
    for(let n=0;n<4;n++){
     const b=twig.getPointAt(.14+n*.25),ang=a3+(n%2?1:-1)*(.65+rand()*1.32),len=d*(.030+.028*rand());
     const e=bound(b.clone().add(V(Math.cos(ang)*len,h*(.005+.048*rand()),Math.sin(ang)*len)));
     if(e.distanceTo(b)<.018)continue;
     const shoot=branch([b,b.clone().lerp(e,.49).add(V(0,-.009,0)),e],.0028,.00065);
     shoots.push({curve:shoot,ang});
     if(n!==3)spurs.push({p:twig.getPointAt(.24+n*.27),ang});
    }
    tips.push(v);
   }
  }
  tips.push(e);
 }
 let fused=null;try{fused=fuseWood(T,woodyPaths,mobile?.045:.030);}catch(e){console.warn('Apple wood union fallback',e);}let woodIndices=woodI;if(fused){woodIndices=[];let r=0;for(let i=0;i<woodI.length;i++){while(r<coarseRanges.length&&i>=coarseRanges[r][1])r++;if(r<coarseRanges.length&&i>=coarseRanges[r][0])continue;woodIndices.push(woodI[i]);}}const wood=new T.BufferGeometry();wood.setAttribute('position',new T.Float32BufferAttribute(woodV,3));wood.setAttribute('uv',new T.Float32BufferAttribute(woodUV,2));wood.setAttribute('color',new T.Float32BufferAttribute(woodC,3));wood.setIndex(woodIndices);wood.computeVertexNormals();

 // R318: photographic seamless bark sample with neutral fallback.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d'),w=canvas.width;ctx.fillStyle='#81766a';ctx.fillRect(0,0,w,w);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;const img=new Image();img.onload=()=>{ctx.drawImage(img,0,0,w,w);tex.needsUpdate=true;};img.src='data:image/webp;base64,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';
 const wm=new T.MeshStandardMaterial({map:tex,roughness:.91,vertexColors:true});wm.onBeforeCompile=shader=>{
shader.vertexShader='varying vec3 vApplePos; varying vec3 vAppleNormal;\n'+shader.vertexShader;
shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvApplePos=position; vAppleNormal=normal;');
shader.fragmentShader='varying vec3 vApplePos; varying vec3 vAppleNormal;\n'+shader.fragmentShader;
shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
#ifdef USE_MAP
 vec3 aw=pow(abs(normalize(vAppleNormal)),vec3(4.0));aw/=max(0.0001,aw.x+aw.y+aw.z);
 vec3 p=vApplePos*3.2;
 vec4 barkX=texture2D(map,p.zy);
 vec4 barkY=texture2D(map,p.xz);
 vec4 barkZ=texture2D(map,p.xy);
 diffuseColor*=barkX*aw.x+barkY*aw.y+barkZ*aw.z;
#endif
`);
};wm.customProgramCacheKey=()=> 'apple-bark-triplanar-r318';const trunkMesh=new T.Mesh(wood,wm);trunkMesh.name='apple-trunk-branches-r318';trunkMesh.castShadow=trunkMesh.receiveShadow=true;trunkMesh.userData.textures=[tex];g.add(trunkMesh);if(fused){const m=new T.Mesh(fused,wm);m.name='apple-fused-scaffold-r318';m.castShadow=m.receiveShadow=true;g.add(m);}
 const dummy=new T.Object3D(),color=new T.Color();
 function inst(name,geo,mat,entries,shadow=true){if(!entries.length){geo.dispose();mat.dispose();return;}const mesh=new T.InstancedMesh(geo,mat,entries.length);entries.forEach((e,i)=>{dummy.position.copy(e.p);if(e.dir){dummy.quaternion.setFromUnitVectors(V(0,0,1),e.dir);dummy.rotateZ(e.roll||0);}else dummy.rotation.set(e.rx||0,e.ry||0,e.rz||0);dummy.scale.set(e.sx,e.sy,e.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(e.c));});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.name=name;g.add(mesh);}
 // Curved lamina: arch along midrib, cupped cross-section, drooping tip and subtle serration.
 const leafV=[],leafI=[],leafC=[],leafUV=[],rows=14,cols=4;
 for(let k=0;k<=rows;k++){const t=k/rows,blade=Math.max(0,(t-.11)/.89),wide=t<.11?.012:Math.max(.002,Math.pow(Math.sin(Math.PI*blade),.88)*.32*(1+(k%2?.045:-.035))),arch=.13*Math.sin(Math.PI*t)-.18*t*t;
 for(let j=0;j<=cols;j++){const q=j/cols*2-1,edge=Math.abs(q),y=arch+(.07*edge*edge+.025*q*Math.sin(t*5))*Math.sin(Math.PI*blade),xx=q*wide+.035*Math.sin(Math.PI*t);
 leafV.push(xx,y,t);leafUV.push(j/cols,t);const sh=1-.08*edge;leafC.push(sh,sh,sh*.96);
 if(k&&j){const i=k*(cols+1)+j;leafI.push(i-cols-2,i-1,i-cols-1,i-cols-1,i-1,i);}}}
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(leafV,3));lg.setAttribute('color',new T.Float32BufferAttribute(leafC,3));lg.setAttribute('uv',new T.Float32BufferAttribute(leafUV,2));lg.setIndex(leafI);lg.computeVertexNormals();
 const leaves=[],fruits=[],fruitStems=[],petals=[],centers=[],buds=[],flowerStems=[];const palette=season==='autumn'?['#72763e','#9b9149','#a17e46','#6c713b','#b0a166']:season==='spring'?['#83964f','#718849','#95a35e']:['#49613a','#597044','#687d4c','#53663d','#798852'];
 const stemBetween=(arr,p,q,r,c)=>{const v=q.clone().sub(p),len=v.length();if(len>.0001)arr.push({p:p.clone().lerp(q,.5),dir:v.normalize(),sx:r,sy:r,sz:len,c});};
 let seedLeaf=9314+(Number(o.variant)||1)*131+Math.round(s.age)*17;const lr=()=>{seedLeaf=(Math.imul(seedLeaf,1664525)+1013904223)>>>0;return seedLeaf/4294967296;};
 if(season!=='winter'){const n=Math.round((mobile?13:21)*Math.max(1,s.density/85));for(const shoot of shoots){const fullness=Math.min(1,s.density/85)*(season==='spring'?.36:season==='autumn'?.72:1);for(let j=0;j<n;j++){const keep=lr(),t=.08+.88*j/(n-1),p=shoot.curve.getPointAt(t),ang=shoot.ang+j*2.399+(lr()-.5)*.52,len=.055+lr()*.050,tilt=(lr()-.40)*1.65,roll=(lr()-.5)*2.1,c=palette[Math.floor(lr()*palette.length)];if(keep>Math.min(1,fullness))continue;const dir=V(Math.cos(ang),tilt,Math.sin(ang)).normalize();leaves.push({p,dir,roll,sx:len,sy:len*(.75+.5*Math.abs(Math.sin(ang))),sz:len,c});}}
 for(const spur of spurs){const chance=lr(),a=spur.ang;
 if((season==='summer'||season==='autumn')&&chance<s.fruit/100*.55){const count=lr()<.26?2:1;for(let j=0;j<count;j++){const size=s.fruitSize*(season==='summer'?.91:1.06)*(.82+.25*lr()),root=spur.p,top=root.clone().add(V(Math.cos(a+j*2)*.02,-.035-lr()*.02,Math.sin(a+j*2)*.02)),center=top.clone().add(V(0,-size*.43,0));stemBetween(fruitStems,root,top,.0018,'#67563c');const c=s.fruitColor==='green'?['#85934a','#a4a65c'][lr()<.5?0:1]:s.fruitColor==='yellow'?['#c4b05b','#c9a451'][lr()<.5?0:1]:['#a84937','#b96542','#9e4136'][Math.floor(lr()*3)];fruits.push({p:center,sx:size*.50,sy:size*.50,sz:size*.50,ry:lr()*6.28,c});}}
 if(season==='spring'&&chance<s.blossom/100){const count=4+Math.floor(lr()*3);for(let j=0;j<count;j++){const ang=a+j*2.399,root=spur.p,center=root.clone().add(V(Math.cos(ang)*(.022+j*.006),.018+lr()*.026,Math.sin(ang)*(.022+j*.006)));stemBetween(flowerStems,root,center,.0013,'#87935d');if(lr()<.19){buds.push({p:center,sx:.009,sy:.014,sz:.009,ry:ang,c:'#ce969e'});continue;}const tilt=V(Math.cos(ang)*.45,.85,Math.sin(ang)*.45).normalize();for(let k=0;k<5;k++){const theta=k*6.283/5+ang,off=V(Math.cos(theta)*.012,.002+Math.sin(theta)*.004,Math.sin(theta)*.012);petals.push({p:center.clone().add(off),sx:.013,sy:.0038,sz:.016,ry:-theta,rx:.18*Math.sin(theta),rz:.18*Math.cos(theta),c:k===0?'#efd9d8':'#f6f1e9'});}centers.push({p:center.clone().addScaledVector(tilt,.004),sx:.005,sy:.004,sz:.005,c:'#c4a25a'});}}}}
 const fruitGeo=new T.SphereGeometry(1,20,15),fp=fruitGeo.attributes.position,fc=[];for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),ang=Math.atan2(z,x),shape=1+.035*Math.cos(ang*5)*Math.pow(Math.abs(y),2),dent=.17*Math.pow(Math.abs(y),7);fp.setXYZ(i,x*shape*(1+.08*y),y*(.91-dent),z*shape*(1+.08*y));const tint=.83+.17*Math.sin(ang*.5+.7)**2;fc.push(tint, .84+.16*Math.max(0,y),.78+.19*Math.abs(y));}fruitGeo.setAttribute('color',new T.Float32BufferAttribute(fc,3));fruitGeo.computeVertexNormals();
 const stemGeo=()=>{const geo=new T.CylinderGeometry(1,1,1,5);geo.rotateX(Math.PI/2);return geo;};
 const lc=document.createElement('canvas');lc.width=128;lc.height=256;const lx=lc.getContext('2d');lx.fillStyle='#e3e3d5';lx.fillRect(0,0,128,256);const grad=lx.createLinearGradient(0,0,128,0);grad.addColorStop(0,'#aeb6a0');grad.addColorStop(.5,'#f0f1e1');grad.addColorStop(1,'#b6bca8');lx.fillStyle=grad;lx.fillRect(0,0,128,256);lx.strokeStyle='rgba(120,135,91,.7)';lx.lineWidth=1.5;lx.beginPath();lx.moveTo(64,0);lx.lineTo(64,256);lx.stroke();for(let j=1;j<10;j++){const y=j*24;lx.lineWidth=.75;lx.beginPath();lx.moveTo(4,y-18);lx.quadraticCurveTo(26,y+2,64,y+20);lx.quadraticCurveTo(99,y+2,124,y-18);lx.stroke();}const lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;const lm=new T.MeshPhysicalMaterial({map:lt,color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:.83,clearcoat:.02});inst('apple-leaves-r318',lg,lm,leaves);
 inst('apple-fruits-r318',fruitGeo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.62}),fruits);
 inst('apple-fruit-stems-r318',stemGeo(),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),fruitStems);
 inst('apple-blossom-r318',new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),petals,false);
 inst('apple-buds-r318',new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:0xffffff,roughness:.8}),buds,false);
 inst('apple-stamens-r318',new T.SphereGeometry(1,5,4),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),centers,false);
 inst('apple-flower-stems-r318',stemGeo(),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),flowerStems,false);
 g.userData={nativeAppleR314:true,physicalHeight:h,crownDiameter:d,appleAge:s.age,leafCount:leaves.length,fruitCount:fruits.length,blossomCount:centers.length,budCount:buds.length,shootCount:shoots.length,season,allLeavesAttached:true};return g;
}
export function appleInspectorR314(o){const p=appleSettingsR314(o),fields=[['age','Возраст, лет',3,65,1],['density','Густота листвы, %',20,120,5],['fruit','Количество яблок, %',0,100,5],['fruitSize','Диаметр плодов, м',.045,.11,.005],['blossom','Цветение, %',0,100,5]];return '<div class="roof-garland-editor"><strong>САДОВАЯ ЯБЛОНЯ</strong>'+fields.map(([k,l,min,max,step])=>'<label>'+l+' <output>'+p[k]+'</output><input type="range" data-apple="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"></label>').join('')+'<label>Цвет плодов<select data-apple="fruitColor">'+[['red','Красные'],['green','Зелёные'],['yellow','Жёлтые']].map(([v,l])=>'<option value="'+v+'"'+(v===p.fruitColor?' selected':'')+'>'+l+'</option>').join('')+'</select></label></div>';}
