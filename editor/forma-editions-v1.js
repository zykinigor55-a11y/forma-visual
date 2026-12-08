/* FORMA EDITIONS V2 | original procedural books and magazines, metres. */
(function(G){'use strict';
const presets=[
 ['upright','Книга стоя',1,180,245,30],
 ['row','Ряд книг на полке',5,175,245,29],
 ['stack','Стопка книг',4,215,285,32],
 ['magazines','Стопка журналов',5,215,285,5],
 ['open','Раскрытый журнал',1,210,280,5]
];
const palettes={neutral:['#b8ab96','#e3ded3','#777b77','#938473','#c4bcb0'],dark:['#343b3c','#4f5552','#393735','#66615b','#303237'],warm:['#b0a087','#7e5545','#d0bfa4','#776c58','#c2b1a3'],contrast:['#e4e0d9','#3a4143','#9e9a87','#767b6c','#b6a08b']};
const titles=['FORM & SPACE','STILL LIFE','OBJECTS','ARCHITECTURE','MATERIAL STUDIES','THE QUIET ROOM','VOLUME','LINES','MONOGRAPH','FIELD NOTES','ATELIER','ESSENTIALS'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function config(mode,raw={}){
 const p=presets.find(x=>x[0]===mode)||presets[0];
 const num=(k,f,a,b)=>Number.isFinite(Number(raw[k]))?clamp(Number(raw[k]),a,b):f;
 return {mode:p[0],count:p[0]==='upright'||p[0]==='open'?1:Math.round(num('count',p[2],1,12)),widthMm:num('widthMm',p[3],100,330),lengthMm:num('lengthMm',p[4],140,420),thicknessMm:num('thicknessMm',p[5],p[0]==='magazines'||p[0]==='open'?2:8,p[0]==='magazines'||p[0]==='open'?15:80),variation:num('variation',.24,0,.4),scatter:num('scatter',5,0,15),lean:num('lean',0,0,15),finish:['auto','gloss','satin','cloth'].includes(raw.finish)?raw.finish:'auto',palette:palettes[raw.palette]?raw.palette:'neutral',seed:Math.round(num('seed',1,1,9999))};
}
function items(c){
 const W=c.widthMm/1000,D=c.lengthMm/1000,T=c.thicknessMm/1000,standing=c.mode==='upright'||c.mode==='row',arr=[];let cursor=0;
 for(let i=0;i<c.count;i++){
  const variation=i?1+c.variation*.6*Math.sin(i*2.7+c.seed):1;
  const w=W*variation,d=D*(i?1+c.variation*.45*Math.cos(i*1.9+c.seed):1),t=T*(i?1+c.variation*.45*Math.sin(i*3.1+c.seed):1);
  const a=standing?(c.mode==='row'&&i===c.count-1?c.lean*Math.PI/180:0):i?Math.sin(i*2.3+c.seed)*c.scatter*Math.PI/180:0;
  let x=0,y=0,z=0,hx,hz,hy;
  if(standing){hx=(t*Math.cos(a)+d*Math.sin(a))/2;hy=(d*Math.cos(a)+t*Math.sin(a))/2;hz=w/2;x=cursor+hx;y=hy;cursor+=2*hx+.002;}
  else{hx=(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*d)/2;hz=(Math.abs(Math.sin(a))*w+Math.abs(Math.cos(a))*d)/2;hy=t/2;y=cursor+hy;cursor+=t;x=i?Math.sin(i*4.1+c.seed)*.008:0;z=i?Math.cos(i*3.2+c.seed)*.007:0;}
  arr.push({w,d,t,a,x,y,z,hx,hy,hz,i});
 }
 return arr;
}
function dimensions(c){
 if(c.mode==='open')return {width:c.widthMm/500+.002,length:c.lengthMm/1000+.001,height:c.thicknessMm/1000+.012};
 const a=items(c),minX=Math.min(...a.map(v=>v.x-v.hx)),maxX=Math.max(...a.map(v=>v.x+v.hx)),minZ=Math.min(...a.map(v=>v.z-v.hz)),maxZ=Math.max(...a.map(v=>v.z+v.hz));
 return {width:maxX-minX,length:maxZ-minZ,height:Math.max(...a.map(v=>v.y+v.hy)),centerX:(minX+maxX)/2,centerZ:(minZ+maxZ)/2};
}
function texture(T,c,i,kind,color,title){
 const cv=document.createElement('canvas'),spine=kind==='spine';cv.width=spine?1280:1024;cv.height=spine?256:1280;const g=cv.getContext('2d'),w=cv.width/2,h=cv.height/2;g.scale(2,2);
 g.fillStyle=color;g.fillRect(0,0,w,h);
 // Subtle paper/linen grain; seeded, no random network assets.
 let seed=(c.seed*97+i*7919+kind.length*137)>>>0;for(let j=0;j<8000;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let x=seed%w;seed=(Math.imul(seed,1664525)+1013904223)>>>0;let y=seed%h;g.fillStyle=j%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.055)';g.fillRect(x,y,1,1);}
 const ink=/^#(e|d|c|b)/i.test(color)?'#363632':'#ede7d9';g.fillStyle=ink;
 if(kind==='front'){
  g.font='bold 34px Georgia';g.fillText('FORMA',38,67);g.font='23px Arial';g.fillText('EDITION / '+String(i+1).padStart(2,'0'),39,104);
  g.strokeStyle=ink;g.lineWidth=2;const layout=(i+c.seed)%4;if(layout===1){g.fillStyle=ink;g.globalAlpha=.13;g.fillRect(39,155,w-78,260);g.globalAlpha=1;g.fillStyle=ink;}else if(layout===2){g.strokeRect(39,155,w-78,260);}else if(layout===3){g.beginPath();g.moveTo(40,285);g.lineTo(w-40,285);g.stroke();}
  g.save();g.beginPath();g.rect(40,156,w-80,258);g.clip();for(let j=0;j<(layout===0?8:14);j++){g.strokeStyle=ink;g.globalAlpha=layout===0?.12:.35;g.beginPath();if(layout===1)g.rect(55+j*9,175+j*6,Math.max(20,w-110-j*16),180-j*9);else if(layout===3){g.moveTo(40,170+j*12);g.lineTo(w-40,390-j*9);}else g.ellipse(w*.5+j*8,285,65+j*13,145-j*4,.5+i*.2,0,Math.PI*2);g.stroke();}g.restore();
  g.globalAlpha=1;g.font='bold 28px Georgia';g.fillText(title,38,472,w-76);g.font='18px Arial';g.fillText('DESIGN / INTERIORS / CULTURE',39,515,w-78);
 }else if(spine){g.font='bold 40px Georgia';g.textBaseline='middle';g.fillText(title+'   /   FORMA',24,h*.51,w-48);g.fillRect(12,12,2,h-24);g.fillRect(w-14,12,2,h-24);}
 else if(kind==='back'){g.font='16px Georgia';for(let j=0;j<8;j++)g.fillText('Studies in proportion, space and material.',35,120+j*24,w-70);g.fillRect(35,h-100,90,42);}
 else if(kind==='page'){g.fillStyle='#41413e';g.font='bold 24px Georgia';g.fillText(title,35,60,w-70);g.fillStyle='#88887e';g.fillRect(35,90,w-70,190);for(let col=0;col<2;col++)for(let row=0;row<20;row++){g.fillStyle='#64645b';g.globalAlpha=.45;g.fillRect(35+col*228,315+row*11,160-(row%7)*7,2);}g.globalAlpha=1;}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function pageEdge(T,c,i,thickness,magazine,bump=false){
 const cv=document.createElement('canvas');cv.width=512;cv.height=512;const g=cv.getContext('2d'),w=cv.width,h=cv.height;
 g.fillStyle=bump?'#a6a6a6':magazine?'#eae8e2':'#e5dfd0';g.fillRect(0,0,w,h);
 const n=Math.max(9,Math.min(380,Math.round(thickness/(magazine?.000095:.00012)))),step=h/n;
 for(let j=0;j<n;j++){
  const y=j*step+(Math.sin(j*4.21+i*2.7+c.seed)*.19)*step;
  const dark=j%13===0?.34:j%5===0?.23:.12;
  g.fillStyle=bump?'rgba(15,15,15,'+(dark+.15)+')':'rgba(80,72,61,'+dark+')';
  g.fillRect(0,y,w,Math.max(.45,step*.19));
  g.fillStyle=bump?'rgba(255,255,255,.32)':'rgba(255,255,255,.28)';
  g.fillRect(0,y+Math.max(.5,step*.23),w,Math.max(.35,step*.14));
  if(!bump&&magazine&&j%9===2){g.fillStyle='rgba(107,117,121,.15)';g.fillRect((j*71)%400,y,40+(j*13)%100,Math.max(.5,step*.16));}
 }
 const t=new T.CanvasTexture(cv);if(!bump)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
function finishOf(c){return c.finish!=='auto'?c.finish:(c.mode==='magazines'||c.mode==='open'?'gloss':'satin');}
function describe(raw={}){
 const c=config(raw.mode,raw),f=finishOf(c);
 return 'Existing printed edition: '+c.mode+', exactly '+c.count+' item(s), nominal cover '+c.widthMm+' x '+c.lengthMm+' mm, thickness '+c.thicknessMm+' mm, cover palette '+c.palette+', artwork seed '+c.seed+', finish '+f+'. Preserve the exact visible cover artwork, typography, spine, page count appearance, position, tilt, stack order and silhouettes. '+(f==='gloss'?'Gloss-laminated printed paper with physically plausible sharp elongated window and softbox reflections, not metallic or mirror-like.':f==='satin'?'Satin-coated printed hardcover with restrained soft grazing reflections.':'Matte cloth hardcover with subtle linen weave.')+' Show fine individually readable paper layers at exposed fore-edge, head and tail, thin dark inter-page gaps, pale natural paper, subtle microrelief and contact shadows. '+(c.mode==='open'?'Keep the existing open spread and printed layout, curved sheet near the gutter, coated paper highlights, no invented text. ':'')+' No extra books, no new lettering or change of cover colors.';
}
function build(T,raw){
 const c=config(raw.mode,raw),root=new T.Group();root.name='FORMA_EDITIONS_'+c.mode;const dims=dimensions(c);
 const magazine=c.mode==='magazines'||c.mode==='open',finish=finishOf(c),cloth=finish==='cloth';
 const material=(color,map=null,roughness=.8)=>new T.MeshStandardMaterial({color,map,roughness,metalness:0});
 const coverMat=(color,map=null)=>new T.MeshPhysicalMaterial({color,map,metalness:0,roughness:finish==='gloss'?.22:finish==='satin'?.39:.79,clearcoat:finish==='gloss'?.92:finish==='satin'?.45:0,clearcoatRoughness:finish==='gloss'?.13:.32,envMapIntensity:1.05});
 const edgeMat=(i,t)=>new T.MeshStandardMaterial({color:0xffffff,map:pageEdge(T,c,i,t,magazine),bumpMap:pageEdge(T,c,i,t,magazine,true),bumpScale:magazine?.000035:.000055,roughness:magazine?.63:.88,metalness:0});
 function mesh(parent,g,m,x=0,y=0,z=0,name=''){const o=new T.Mesh(g,m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
 function book(v){
  const g=new T.Group(),color=palettes[c.palette][(v.i+c.seed-1)%5],title=titles[(v.i+c.seed-1)%titles.length],w=v.w,d=v.d,t=v.t,cover=Math.min(magazine?.0005:.0022,t*.19),inset=magazine?.00045:.0017;
  const front=coverMat(0xffffff,texture(T,c,v.i,'front',color,title)),back=coverMat(0xffffff,texture(T,c,v.i,'back',color,title)),spine=coverMat(0xffffff,texture(T,c,v.i,'spine',color,title)),board=coverMat(color);
  const edge=edgeMat(v.i,t-2*cover),paper=material(0xe9e3d6,null,.85);
  mesh(g,new T.BoxGeometry(w-2*inset,t-2*cover,d-2*inset),[edge,edge,paper,paper,edge,edge],0,0,0,'PAGE_BLOCK');
  mesh(g,new T.BoxGeometry(w,cover,d),[board,board,front,board,board,board],0,t/2-cover/2,0,'FRONT_COVER');
  mesh(g,new T.BoxGeometry(w,cover,d),[board,board,board,back,board,board],0,-t/2+cover/2,0,'BACK_COVER');
  mesh(g,new T.BoxGeometry(cover,t,d),[board,spine,board,board,board,board],-w/2+cover/2,0,0,'PRINTED_SPINE');
  return g;
 }
 if(c.mode==='open'){
  const w=c.widthMm/1000,d=c.lengthMm/1000,t=c.thicknessMm/1000;
  const ink=new T.MeshPhysicalMaterial({color:0xffffff,map:texture(T,c,0,'page','#efeadc',titles[c.seed%titles.length]),roughness:.36,clearcoat:.4,clearcoatRoughness:.24,metalness:0}),cover=coverMat('#928779'),paper=material('#e9e3d6',null,.84),edge=edgeMat(0,t);
  for(const sign of [-1,1]){
   const g=new T.Group();g.position.set(sign*w/2,t/2+.006,0);g.rotation.z=-sign*Math.atan2(.010,w);root.add(g);
   mesh(g,new T.BoxGeometry(w,t,d),[edge,edge,paper,paper,edge,edge],0,0,0,'OPEN_PAGE_BLOCK');const sheet=new T.PlaneGeometry(w,d,24,2);sheet.rotateX(-Math.PI/2);const pos=sheet.attributes.position;for(let j=0;j<pos.count;j++){const u=(pos.getX(j)/w+.5);const fromGutter=sign===1?u:1-u;pos.setY(j,.0003+.0035*Math.sin(Math.PI*fromGutter)*Math.exp(-fromGutter*1.1));}pos.needsUpdate=true;sheet.computeVertexNormals();mesh(g,sheet,ink,0,t/2,0,'PRINTED_SPREAD');mesh(g,new T.BoxGeometry(w,.0006,d+.001),cover,0,-t/2,0,'MAGAZINE_COVER');
  }
 }else for(const v of items(c)){
  const g=book(v),p=new T.Group();root.add(p);
  if(c.mode==='upright'||c.mode==='row'){const orient=new T.Group();orient.rotation.y=Math.PI/2;g.rotation.x=-Math.PI/2;orient.add(g);p.add(orient);p.rotation.z=v.a;}else{p.add(g);p.rotation.y=v.a;}
  p.position.set(v.x-(dims.centerX||0),v.y,v.z-(dims.centerZ||0));
 }
 root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(root,true),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
 // Recenter actual bounds, keep the lowest physical surface on the support.
 for(const child of root.children)child.position.sub(new T.Vector3(center.x,box.min.y,center.z));
 root.userData.editionConfig=c;root.userData.editionDimensions={width:size.x,length:size.z,height:size.y};root.updateMatrixWorld(true);return root;
}
const entries=presets.map(([mode,name])=>({key:'forma-edition-'+mode,name,type:'books',placementMode:'surface',surfaceFootprint:'rect',mount:.75,edition:config(mode),...dimensions(config(mode))}));
G.FormaEditions=Object.freeze({entries,config,dimensions,build,describe,palettes:Object.keys(palettes)});
})(typeof window==='undefined'?globalThis:window);
