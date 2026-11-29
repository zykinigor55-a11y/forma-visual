
const clamp=(v,a,b,d)=>v==null||v===''||!Number.isFinite(Number(v))?d:Math.max(a,Math.min(b,Number(v)));
export function appleStageR314(age=18){age=clamp(age,3,65,18);const t=age<=18?(age-3)/15:(age-18)/47;return {age,height:age<=18?2.2+3.0*t:5.2+1.5*t,diameter:age<=18?1.6+4.0*t:5.6+2.7*t};}
export function appleSettingsR314(o={}){const p=o.apple||o;return {age:clamp(p.age,3,65,18),density:clamp(p.density,20,120,85),fruit:clamp(p.fruit,0,100,55),fruitSize:clamp(p.fruitSize,.045,.11,.075),blossom:clamp(p.blossom,0,100,65),fruitColor:['red','green','yellow'].includes(p.fruitColor)?p.fruitColor:'red'};}
export function createNaturalAppleR314(T,o,{season='summer',mobile=false}={}){
 const s=appleSettingsR314(o),stage=appleStageR314(s.age),h=Number(o.height)||stage.height,d=Number(o.diameter)||stage.diameter,g=new T.Group();
 let seed=314+(Number(o.variant)||1)*131+Math.round(s.age)*17;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0),woodV=[],woodUV=[],woodI=[],woodC=[],tips=[],shoots=[],spurs=[];
 const old=Math.max(0,Math.min(1,(s.age-3)/50)),rootR=.085+.20*old+.065*Math.min(1,s.age/18);
 function branch(points,r0,r1){const curve=new T.CatmullRomCurve3(points),length=curve.getLength(),segments=Math.max(3,Math.ceil(length*9)),sides=r0>.035?10:6,frames=curve.computeFrenetFrames(segments,false),start=woodV.length/3;
 for(let i=0;i<=segments;i++){const t=i/segments,p=curve.getPointAt(t),r=r1+(r0-r1)*Math.pow(1-t,1.15);for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2,w=r*(1+.12*Math.sin(a*5+t*4)+.06*Math.cos(a*3-t*7)),q=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*w).addScaledVector(frames.binormals[i],Math.sin(a)*w);woodV.push(q.x,q.y,q.z);woodUV.push(j/sides*Math.max(.2,r0*6.28/.17),t*length/.34);const sh=.83+.11*rand();woodC.push(sh,sh*.99,sh*.97);if(i&&j){const k=start+i*(sides+1)+j;woodI.push(k,k-1,k-sides-2,k,k-sides-2,k-sides-1);}}}
 return curve;}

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
  const main=branch([base,fork,elbow,e],rootR*(high?.27:.59-.25*i/mainN),.012);
  const sideN=5+Math.floor(rand()*3);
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
 const wood=new T.BufferGeometry();wood.setAttribute('position',new T.Float32BufferAttribute(woodV,3));wood.setAttribute('uv',new T.Float32BufferAttribute(woodUV,2));wood.setAttribute('color',new T.Float32BufferAttribute(woodC,3));wood.setIndex(woodI);wood.computeVertexNormals();
 // Procedural 2K longitudinal cracked bark, no network requests; separate roughness via bump.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=mobile?2048:4096;const ctx=canvas.getContext('2d'),w=canvas.width;ctx.fillStyle='#81766b';ctx.fillRect(0,0,w,w);for(let i=0;i<w*1.5;i++){const x=rand()*w,y=rand()*w,len=15+rand()*w*.21,shade=55+Math.floor(rand()*65);ctx.strokeStyle='rgba('+shade+','+(shade-8)+','+(shade-14)+',0.42)';ctx.lineWidth=.7+rand()*w*.003;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+(rand()-.5)*17,y+len*.3,x+(rand()-.5)*22,y+len*.7,x+(rand()-.5)*15,y+len);ctx.stroke();}for(let i=0;i<600;i++){ctx.fillStyle='rgba(144,139,111,'+(.05+rand()*.14)+')';ctx.fillRect(rand()*w,rand()*w,2+rand()*12,3+rand()*18);}
 for(let i=0;i<1800;i++){const x=rand()*w,y=rand()*w,l=w*(.004+rand()*.04);ctx.strokeStyle='rgba(43,37,32,0.67)';ctx.lineWidth=1+rand()*w*.0015;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+l*.13,y+l*.38);ctx.lineTo(x-l*.10,y+l*.68);ctx.lineTo(x+l*.09,y+l);ctx.stroke();ctx.strokeStyle='rgba(176,158,137,.35)';ctx.lineWidth=1+rand()*2;ctx.beginPath();ctx.moveTo(x+3,y);ctx.lineTo(x+l*.13+3,y+l*.38);ctx.lineTo(x-l*.10+3,y+l*.68);ctx.stroke();}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 const wm=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.025,roughness:.93,vertexColors:true});const trunkMesh=new T.Mesh(wood,wm);trunkMesh.name='apple-trunk-branches-r316';trunkMesh.castShadow=trunkMesh.receiveShadow=true;trunkMesh.userData.textures=[tex];g.add(trunkMesh);
 const dummy=new T.Object3D(),color=new T.Color();
 function inst(name,geo,mat,entries,shadow=true){if(!entries.length){geo.dispose();mat.dispose();return;}const mesh=new T.InstancedMesh(geo,mat,entries.length);entries.forEach((e,i)=>{dummy.position.copy(e.p);if(e.dir){dummy.quaternion.setFromUnitVectors(V(0,0,1),e.dir);dummy.rotateZ(e.roll||0);}else dummy.rotation.set(e.rx||0,e.ry||0,e.rz||0);dummy.scale.set(e.sx,e.sy,e.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(e.c));});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.name=name;g.add(mesh);}
 const leafV=[],leafI=[],leafC=[];for(let k=0;k<=10;k++){const t=k/10,blade=Math.max(0,(t-.12)/.88),wide=t<.12?.012:Math.pow(Math.sin(Math.PI*blade),.8)*.32*(1+(k%2?.07:-.045)),bend=.09*Math.sin(Math.PI*blade)+.10*t*t;leafV.push(-wide,bend*.63,t,0,bend+.012,t,wide,bend*.63,t);leafC.push(.83,.87,.77,1,1,.88,.86,.89,.79);if(k){const i=k*3;leafI.push(i-3,i,i-2,i-2,i,i+1,i-2,i+1,i-1,i-1,i+1,i+2);}}
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(leafV,3));lg.setAttribute('color',new T.Float32BufferAttribute(leafC,3));lg.setIndex(leafI);lg.computeVertexNormals();
 const leaves=[],fruits=[],fruitStems=[],petals=[],centers=[],buds=[],flowerStems=[];const palette=season==='autumn'?['#72763e','#9b9149','#a17e46','#6c713b','#b0a166']:season==='spring'?['#83964f','#718849','#95a35e']:['#49613a','#597044','#687d4c','#53663d','#798852'];
 const stemBetween=(arr,p,q,r,c)=>{const v=q.clone().sub(p),len=v.length();if(len>.0001)arr.push({p:p.clone().lerp(q,.5),dir:v.normalize(),sx:r,sy:r,sz:len,c});};
 let seedLeaf=9314+(Number(o.variant)||1)*131+Math.round(s.age)*17;const lr=()=>{seedLeaf=(Math.imul(seedLeaf,1664525)+1013904223)>>>0;return seedLeaf/4294967296;};
 if(season!=='winter'){const n=Math.round((mobile?9:15)*Math.max(1,s.density/85));for(const shoot of shoots){const fullness=Math.min(1,s.density/85)*(season==='spring'?.36:season==='autumn'?.72:1);for(let j=0;j<n;j++){const keep=lr(),t=.08+.88*j/(n-1),p=shoot.curve.getPointAt(t),ang=shoot.ang+j*2.399+(lr()-.5)*.52,len=.060+lr()*.062,tilt=(lr()-.40)*1.65,roll=(lr()-.5)*2.1,c=palette[Math.floor(lr()*palette.length)];if(keep>Math.min(1,fullness))continue;const dir=V(Math.cos(ang),tilt,Math.sin(ang)).normalize();leaves.push({p,dir,roll,sx:len,sy:len,sz:len,c});}}
 for(const spur of spurs){const chance=lr(),a=spur.ang;
 if((season==='summer'||season==='autumn')&&chance<s.fruit/100*.55){const count=lr()<.26?2:1;for(let j=0;j<count;j++){const size=s.fruitSize*(season==='summer'?.91:1.06)*(.82+.25*lr()),root=spur.p,top=root.clone().add(V(Math.cos(a+j*2)*.02,-.035-lr()*.02,Math.sin(a+j*2)*.02)),center=top.clone().add(V(0,-size*.43,0));stemBetween(fruitStems,root,top,.0018,'#67563c');const c=s.fruitColor==='green'?['#85934a','#a4a65c'][lr()<.5?0:1]:s.fruitColor==='yellow'?['#c4b05b','#c9a451'][lr()<.5?0:1]:['#a84937','#b96542','#9e4136'][Math.floor(lr()*3)];fruits.push({p:center,sx:size*.50,sy:size*.50,sz:size*.50,ry:lr()*6.28,c});}}
 if(season==='spring'&&chance<s.blossom/100){const count=4+Math.floor(lr()*3);for(let j=0;j<count;j++){const ang=a+j*2.399,root=spur.p,center=root.clone().add(V(Math.cos(ang)*(.022+j*.006),.018+lr()*.026,Math.sin(ang)*(.022+j*.006)));stemBetween(flowerStems,root,center,.0013,'#87935d');if(lr()<.19){buds.push({p:center,sx:.009,sy:.014,sz:.009,ry:ang,c:'#ce969e'});continue;}const tilt=V(Math.cos(ang)*.45,.85,Math.sin(ang)*.45).normalize();for(let k=0;k<5;k++){const theta=k*6.283/5+ang,off=V(Math.cos(theta)*.012,.002+Math.sin(theta)*.004,Math.sin(theta)*.012);petals.push({p:center.clone().add(off),sx:.013,sy:.0038,sz:.016,ry:-theta,rx:.18*Math.sin(theta),rz:.18*Math.cos(theta),c:k===0?'#efd9d8':'#f6f1e9'});}centers.push({p:center.clone().addScaledVector(tilt,.004),sx:.005,sy:.004,sz:.005,c:'#c4a25a'});}}}}
 const fruitGeo=new T.SphereGeometry(1,16,12),fp=fruitGeo.attributes.position,fc=[];for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),ang=Math.atan2(z,x),shape=1+.035*Math.cos(ang*5)*Math.pow(Math.abs(y),2),dent=.17*Math.pow(Math.abs(y),7);fp.setXYZ(i,x*shape*(1+.08*y),y*(.91-dent),z*shape*(1+.08*y));const tint=.83+.17*Math.sin(ang*.5+.7)**2;fc.push(tint, .84+.16*Math.max(0,y),.78+.19*Math.abs(y));}fruitGeo.setAttribute('color',new T.Float32BufferAttribute(fc,3));fruitGeo.computeVertexNormals();
 const stemGeo=()=>{const geo=new T.CylinderGeometry(1,1,1,5);geo.rotateX(Math.PI/2);return geo;};
 inst('apple-leaves-r316',lg,new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:.77,clearcoat:.08}),leaves);
 inst('apple-fruits-r316',fruitGeo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.42}),fruits);
 inst('apple-fruit-stems-r316',stemGeo(),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),fruitStems);
 inst('apple-blossom-r316',new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),petals,false);
 inst('apple-buds-r316',new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:0xffffff,roughness:.8}),buds,false);
 inst('apple-stamens-r316',new T.SphereGeometry(1,5,4),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),centers,false);
 inst('apple-flower-stems-r316',stemGeo(),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),flowerStems,false);
 g.userData={nativeAppleR314:true,physicalHeight:h,crownDiameter:d,appleAge:s.age,leafCount:leaves.length,fruitCount:fruits.length,blossomCount:centers.length,budCount:buds.length,shootCount:shoots.length,season,allLeavesAttached:true};return g;
}
export function appleInspectorR314(o){const p=appleSettingsR314(o),fields=[['age','Возраст, лет',3,65,1],['density','Густота листвы, %',20,120,5],['fruit','Количество яблок, %',0,100,5],['fruitSize','Диаметр плодов, м',.045,.11,.005],['blossom','Цветение, %',0,100,5]];return '<div class="roof-garland-editor"><strong>САДОВАЯ ЯБЛОНЯ</strong>'+fields.map(([k,l,min,max,step])=>'<label>'+l+' <output>'+p[k]+'</output><input type="range" data-apple="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'"></label>').join('')+'<label>Цвет плодов<select data-apple="fruitColor">'+[['red','Красные'],['green','Зелёные'],['yellow','Жёлтые']].map(([v,l])=>'<option value="'+v+'"'+(v===p.fruitColor?' selected':'')+'>'+l+'</option>').join('')+'</select></label></div>';}
