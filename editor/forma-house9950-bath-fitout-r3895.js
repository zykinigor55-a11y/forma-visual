// R38.95 bathroom fitout. Original room coordinates; catalog-inspired preliminary geometry.
export function buildBathFitout(T,parent,{RoundedBoxGeometry,oak,portable=false,changed=()=>{}}){
 const g=new T.Group();g.name='Санузел · сантехника, отделка и бра';parent.add(g);
 const X=.475,Z=7.555,H=2.965,F=6.145;
 const bronze=new T.MeshStandardMaterial({color:0x9a805c,metalness:.78,roughness:.36});
 const ceramic=new T.MeshPhysicalMaterial({color:0xf4f3ef,roughness:.19,clearcoat:.32});
 const glass=new T.MeshPhysicalMaterial({color:0xe4f0ef,roughness:.085,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
 const grout=new T.MeshStandardMaterial({color:0xbdb2a0,roughness:.94});
 const stone=new T.MeshStandardMaterial({color:0xd9cebd,roughness:.84});
 const floorMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.91});
 const wood=oak.clone();wood.name='Копчёный дуб · панель и ниши';wood.color.setHex(0x795b43);wood.map=null;wood.bumpMap=null;wood.roughness=.68;
 const woodCV=document.createElement('canvas');woodCV.width=256;woodCV.height=512;const wcx=woodCV.getContext('2d'),wi=wcx.createImageData(256,512);for(let y=0;y<512;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,v=8*Math.sin(x*.31+Math.sin(y*.009)*.65)+3*Math.sin(x*1.1+Math.sin(y*.021)*.8)+2*Math.sin(x*3.1+y*.02);wi.data[i]=113+v*.65;wi.data[i+1]=82+v*.55;wi.data[i+2]=59+v*.5;wi.data[i+3]=255;}wcx.putImageData(wi,0,0);wood.map=new T.CanvasTexture(woodCV);wood.map.colorSpace=T.SRGBColorSpace;wood.color.setHex(0xffffff);
 const led=new T.MeshStandardMaterial({color:0xffe6c6,emissive:0xffce95,emissiveIntensity:0});
 function mesh(p,n,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;p.add(o);return o;}
 function box(p,n,x,y,z,w,h,d,m,r=0){return mesh(p,n,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d),m,x,y,z);}
 function pipe(p,n,pts,r,m=bronze){return mesh(p,n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),32,r,12,false),m,0,0,0);}
 // Separate physical tile units with natural multi-scale stone structure and consistent metric grain.
 const hash=(x,y,k)=>{const a=Math.sin(x*127.1+y*311.7+k*74.73)*43758.5453;return a-Math.floor(a);};
 function noise(x,y,k){const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,f=u*u*(3-2*u),h=v*v*(3-2*v);return (hash(ix,iy,k)*(1-f)+hash(ix+1,iy,k)*f)*(1-h)+(hash(ix,iy+1,k)*(1-f)+hash(ix+1,iy+1,k)*f)*h;}
 function stoneTexture(k,floor=false){
  const cv=document.createElement('canvas');cv.width=portable?512:1024;cv.height=portable?256:512;const c=cv.getContext('2d'),w=cv.width,h=cv.height,im=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h,i=(y*w+x)*4;const warp=noise(u*5,v*5,k+10)*.10+noise(u*12,v*4,k+12)*.025;const l=v+warp;const strata=noise(u*1.8,l*48,k)*12+noise(u*4,l*125,k+5)*4+noise(u*11,l*12,k+6)*9;const fine=hash(x,y,k)*2.8;const pit=noise(u*280,v*140,k+30);const pore=pit>.83?-5*(pit-.83)/.17:0;const shade=strata-12+fine+pore;const base=floor?[200,192,179]:[220,210,195];for(let ch=0;ch<3;ch++)im.data[i+ch]=Math.max(0,Math.min(255,base[ch]+shade));im.data[i+3]=255;}
  c.putImageData(im,0,0);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
 const walls=[],floors=[];for(let i=0;i<4;i++){const m=stone.clone();m.color.setHex(0xffffff);m.map=stoneTexture(i+10);m.name='Травертин · вариация '+i;walls.push(m);const f=floorMat.clone();f.map=stoneTexture(i+50,true);f.name='Матовый керамогранит · вариация '+i;floors.push(f);}
 // Load local CC0 PBR pack if installed. Keep subdued fallback, never request remote images in browser.
 const loader=new T.TextureLoader();loader.load('./bath-materials/Travertine009_1K-JPG_Color.jpg',t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;for(const [i,m] of [...walls,...floors].entries()){const map=t.clone();map.repeat.set(i<4?1:.5,.5);map.offset.set((i%2)*.5,((i>>1)%2)*.5);map.needsUpdate=true;m.map=map;m.color.setHex(i<4?0xffffff:0xe5ded3);m.needsUpdate=true;}g.userData.stoneSource='ambientCG Travertine009 CC0';changed();},undefined,()=>{g.userData.stoneSource='procedural fallback';});
 const seam=new T.MeshStandardMaterial({color:0xa99c8b,roughness:1});const floorSeam=new T.MeshStandardMaterial({color:0x9f9484,roughness:1});
 function panel(n,x,y,z,w,h,d,m=walls[0]){const o=box(g,n,x,y,z,w,h,d,m);if(n.startsWith('Боковая')||n.startsWith('Подложка швов боковой'))o.userData.bathSide=x<1?'west':'east';return o;}
 g.userData.setCutaway=(camera,all)=>{for(const o of g.children){if(o.userData.bathSide)o.visible=all||(o.userData.bathSide==='west'?camera.x>X:camera.x<3.99);}};
 function tileWall(x0,x1,y0,y1,z){
  panel('Подложка затирки стены',(x0+x1)/2,(y0+y1)/2,z+.006,x1-x0,y1-y0,.009,seam);
  let row=0;for(let y=y0;y<y1-.004;y+=.602,row++){let col=0;for(let x=x0;x<x1-.004;x+=1.197,col++){const w=Math.min(1.197,x1-x),h=Math.min(.602,y1-y);panel('Травертин 1195×600 · шов 2 мм',x+w/2,y+h/2,z,w-.003,h-.003,.010,walls[(row+col*3)%4]);}}
 }
 function sideTiles(x,z0,z1,y0,y1){panel('Подложка швов боковой стены',x,(y0+y1)/2,(z0+z1)/2,.006,y1-y0,z1-z0,seam);for(let y=y0,row=0;y<y1-.004;y+=.602,row++)for(let z=z0,col=0;z<z1-.004;z+=1.197,col++){const h=Math.min(.602,y1-y),d=Math.min(1.197,z1-z);panel('Боковая облицовка 1195×600',x,(y+h/2),z+d/2,.012,h-.003,d-.003,walls[(row+col*3)%4]);}}
 // Wall finish: surround the two architectural inserts rather than covering niche apertures.
 const commonFace=Z-.15;
 // Common lining plane, no protruding WC column. Oak insert and tile are flush.
 for(const [l,r] of [[1.475,1.71],[2.49,3.99]]){panel('Общая фальшстена',(l+r)/2,H/2,(commonFace+Z)/2,r-l,H,Z-commonFace-.012,seam);tileWall(l,r,0,H,commonFace+.005);}
 sideTiles(X+.008,F,commonFace,0,H);
 sideTiles(3.99-.008,6.955,commonFace,0,H);sideTiles(3.99-.008,6.155,6.955,2.1,H);
 const showerX=.975,face=commonFace;
 for(const [x0,x1,y0,y1] of [[X,1.475,0,1.10],[X,1.475,1.41,H],[X,.64,1.10,1.41],[1.29,1.475,1.10,1.41]]){panel('Основание фальшстены душевой',(x0+x1)/2,(y0+y1)/2,(face+Z)/2+.003,x1-x0,y1-y0,Z-face-.012,seam);tileWall(x0,x1,y0,y1,face+.004);}
 panel('Душевая · ниша · каменный задник',.965,1.255,Z-.012,.65,.31,.012,walls[2]);
 panel('Душевая · нижняя полка',.965,1.106,face+.045,.65,.012,.09,walls[2]);
 panel('Душевая · верхняя грань',.965,1.404,face+.045,.65,.012,.09,walls[2]);
 for(const x of [.646,1.284])panel('Душевая · боковой откос',x,1.255,face+.045,.012,.31,.09,walls[2]);
 panel('Душевая · LED профиль',.965,1.389,face+.025,.59,.006,.012,led);
 // Bath flooring is exclusive to this room. Finished elevation remains exactly y=0.
 panel('Сплошная подложка затирки', (X+3.99)/2,-.003,(F+Z)/2,3.99-X,.004,Z-F,floorSeam);
 for(let z=F,row=0;z<commonFace-.004;z+=.602,row++)for(let x=X,col=0;x<3.99-.004;x+=.602,col++){const w=Math.min(.602,3.99-x),d=Math.min(.602,commonFace-z);panel('Пол · керамогранит 600×600 · шов 2 мм',x+w/2,-.001,z+d/2,w-.003,.002,d-.003,floors[(row+col*3)%4]);}
 // Walk-in shower: fixed glass across 450 mm, 550 mm access at end; check splash control before construction.
 const shower=new T.Group();shower.name='Душевая · Sancos Etna · концепт';g.add(shower);
 const glassFront=Z-.80;const sideDepth=face-glassFront;
 box(shower,'Боковой экран · прозрачное стекло 8 мм',1.47,1.05,(face+glassFront)/2,.008,2.1,sideDepth,glass);
 box(shower,'Тонкий стеновой профиль',1.47,1.05,face-.009,.018,2.1,.018,bronze);
 box(shower,'Тонкое основание экрана',1.47,.012,(face+glassFront)/2,.014,.024,sideDepth,bronze);
 pipe(shower,'Стабилизатор стекла',[[1.47,2.08,glassFront+.02],[.49,2.08,glassFront+.02]],.006);
 box(shower,'Линейный трап · тёмный паз',.975,.001,face-.055,.76,.004,.055,grout,.001);
 box(shower,'Вставка линейного трапа · камень',.975,.003,face-.055,.744,.004,.039,walls[2],.001);
 const sZ=face-.012;
 box(shower,'Панель скрытого смесителя',.975,1.03,sZ,.145,.09,.015,bronze,.008);
 for(const x of [.939,1.011]){const k=mesh(shower,'Рукоятка',new T.CylinderGeometry(.026,.026,.032,48),bronze,x,1.03,sZ-.025);k.rotation.x=Math.PI/2;box(shower,'Рычаг управления',x,1.067,sZ-.048,.012,.065,.012,bronze,.003);}
 pipe(shower,'Кронштейн тропического душа',[[.975,2.27,sZ],[.975,2.27,sZ-.31]],.012);
 const head=mesh(shower,'Верхний душ Ø250',new T.CylinderGeometry(.125,.125,.014,48),bronze,.975,2.255,sZ-.31);
 const holes=new T.InstancedMesh(new T.CylinderGeometry(.0018,.0018,.002,8),grout,61);const matrix=new T.Matrix4();for(let i=0;i<61;i++){const a=i*2.399963,rr=.112*Math.sqrt(i/60);matrix.makeTranslation(.975+rr*Math.cos(a),2.247,sZ-.31+rr*Math.sin(a));holes.setMatrixAt(i,matrix);}shower.add(holes);
 box(shower,'Крепление ручной лейки',1.325,1.37,sZ-.012,.042,.055,.028,bronze,.008);pipe(shower,'Ручная лейка',[[1.325,1.25,sZ-.04],[1.325,1.43,sZ-.04],[1.30,1.49,sZ-.07]],.013);const hand=mesh(shower,'Головка ручной лейки',new RoundedBoxGeometry(.049,.088,.021,3,.009),bronze,1.30,1.48,sZ-.071);hand.rotation.x=-.24;box(shower,'Вставка форсунок ручной лейки',1.30,1.48,sZ-.084,.034,.065,.005,grout,.004);
 pipe(shower,'Шланг',[[1.325,1.25,sZ-.04],[1.325,.75,sZ-.06],[1.22,.55,sZ-.11],[1.12,.74,sZ-.04],[1.12,.98,sZ-.02]],.006);
 // Concealed installation and dual flush plate. Keep service access via plate.
 const wc=new T.Group();wc.name='Инсталляция Sigma и унитаз из WC Collection V4';g.add(wc);
 // Full-height installation composition, oak panel above with recessed oak interior.
 const wcW=.78,wcFace=Z-.15,wcL=2.10-wcW/2,wcR=2.10+wcW/2;
 box(wc,'Инсталляция · несущая облицовка',2.10,.61,Z-.075,wcW,1.22,.15,seam);
 for(let y=0,j=0;y<1.22-.004;y+=.602,j++){const h=Math.min(.602,1.22-y);box(wc,'Инсталляция · травертин',2.10,y+h/2,wcFace+.005,wcW-.003,h-.003,.010,walls[j%4]);}
 const nLo=1.22,nHi=1.57,nW=.75,backZ=Z-.022;
 for(const xx of [wcL+.009,wcR-.009])box(wc,'Боковина дубовой архитектурной вставки',xx,(1.22+H)/2,(wcFace+Z)/2,.018,H-1.22,Z-wcFace,wood);
 box(wc,'Перемычка над инсталляцией',2.10,1.22+.009,(wcFace+Z)/2,wcW,.018,Z-wcFace,wood);
 box(wc,'Вертикальная вставка · копчёный дуб',2.10,(nHi+H)/2,wcFace+.010,wcW,H-nHi,.020,wood);
 for(const xx of [wcL+(wcW-nW)/4,wcR-(wcW-nW)/4])box(wc,'Дубовая рама ниши',xx,(nLo+nHi)/2,wcFace+.008,(wcW-nW)/2,nHi-nLo,.020,wood);
 box(wc,'Дубовый задник ниши',2.10,(nLo+nHi)/2,backZ,nW,nHi-nLo,.018,wood);
 for(const y of [nLo+.009,nHi-.009])box(wc,'Дубовая полка',2.10,y,(backZ+wcFace)/2,nW,.018,backZ-wcFace,wood);
 for(const xx of [2.10-nW/2+.009,2.10+nW/2-.009])box(wc,'Дубовый боковой откос',xx,(nLo+nHi)/2,(backZ+wcFace)/2,.018,nHi-nLo,backZ-wcFace,wood);
 box(wc,'Скрытый LED профиль дубовой ниши',2.10,nHi-.012,wcFace+.085,nW-.055,.003,.010,led);
 const wcNicheLight=new T.PointLight(0xffcd94,0,.7,2);wcNicheLight.position.set(2.10,nHi-.04,wcFace+.04);wc.add(wcNicheLight);
 const decorMat=new T.MeshStandardMaterial({color:0xd9d3c7,roughness:.85});mesh(wc,'Керамический стакан',new T.CylinderGeometry(.032,.026,.10,24),decorMat,2.30,nLo+.068,wcFace+.065);
 const vase=new T.MeshStandardMaterial({color:0x625448,roughness:.88});mesh(wc,'Декоративная вазочка',new T.LatheGeometry([[0,0],[.037,0],[.049,.045],[.033,.105],[.023,.135],[.019,.135]].map(p=>new T.Vector2(...p)),32),vase,1.92,nLo+.018,wcFace+.065);
 for(let i=0;i<5;i++)pipe(wc,'Сухоцвет',[[1.92,nLo+.12,wcFace+.065],[1.92+(i-2)*.018,nLo+.22+(i%2)*.022,wcFace+.065+(i-2)*.007]],.0018,vase);
 box(wc,'Клавиша Sigma 20 · бронза',2.10,1.04,Z-.158,.246,.164,.012,bronze,.003);
 for(const [x,r] of [[2.048,.043],[2.158,.032]]){const b=mesh(wc,'Кнопка двойного смыва',new T.CylinderGeometry(r,r,.009,48),bronze,x,1.04,Z-.170);b.rotation.x=Math.PI/2;}
 // Keep library model exact; no silent substitution when the data file is absent.
 const bowl=new T.Group();bowl.name='WC Collection V4 · Geberit iCon Square';wc.add(bowl);
 const marker=box(bowl,'Монтажный габарит · ожидает файл WC V4',2.10,.275,Z-.15-.27,.365,.35,.54,ceramic,.075);
 marker.material=new T.MeshStandardMaterial({color:0xe7e6e1,roughness:.6,transparent:true,opacity:.34,wireframe:true});
 const loadWC=async()=>{try{const response=await fetch('./forma-wc-v4-models.json?v=4');if(!response.ok)throw Error('WC V4 '+response.status);const data=await response.json();const m=data.find(q=>q.name==='Geberit iCon Square');if(!m)throw Error('Нет iCon Square');marker.removeFromParent();marker.geometry.dispose();marker.material.dispose();const mod=new T.Group();mod.name='Geberit iCon Square · исходные полигоны V4';mod.position.set(2.10,.10,Z-.15-m.size[1]/2);mod.rotation.y=0; /* WC V4 mounting face at positive Z. */for(const [i,p] of m.parts.entries()){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.v.flat(),3));geo.setAttribute('normal',new T.Float32BufferAttribute(p.n.flat(),3));geo.setIndex(p.f.flat());const mat=ceramic.clone();mat.color.set(p.c);mesh(mod,['Чаша','Сиденье','Крышка'][i],geo,mat,0,0,0);}bowl.add(mod);g.userData.wcLoaded=true;changed();}catch(e){g.userData.wcLoaded=false;console.warn('WC Collection V4 not loaded',e);}};
 loadWC();
 // Narrow opal sconces beside mirror; approximate design, not exact manufacturer model.
 const opal=new T.MeshPhysicalMaterial({color:0xfff5df,roughness:.32,emissive:0xffdb9f,emissiveIntensity:0});
 const lamps=[];
 for(const x of [2.83,3.77]){const y=1.62,z=commonFace-.12;const s=new T.Group();s.name='Бра · опаловое стекло и бронза';g.add(s);box(s,'Монтажная планка',x,y,commonFace-.021,.042,.16,.025,bronze,.005);pipe(s,'Кронштейн',[[x,y,commonFace-.035],[x,y,z]],.012);mesh(s,'Опаловый цилиндр',new T.CylinderGeometry(.027,.027,.29,32),opal,x,y,z);for(const h of [-.151,.151])mesh(s,'Бронзовый торец',new T.CylinderGeometry(.029,.029,.012,32),bronze,x,y+h,z);const l=new T.PointLight(0xffe1b5,0,2,2);l.position.set(x,y,z-.045);s.add(l);lamps.push(l);}
 const nicheLight=new T.PointLight(0xffcc88,0,.8,2);nicheLight.position.set(.965,1.36,face-.04);g.add(nicheLight);
 g.userData.syncOak=()=>{wood.bumpMap=null;wood.normalMap=null;wood.roughnessMap=null;wood.specularIntensityMap=null;wood.color.setHex(0xffffff);wood.needsUpdate=true;};g.userData.syncOak();
 g.userData.setLight=(v)=>{led.emissiveIntensity=1.5*v;opal.emissiveIntensity=.9*v;for(const l of lamps)l.intensity=2.5*v;nicheLight.intensity=.55*v;wcNicheLight.intensity=.24*v;};
 g.userData.catalog={tile:'Kerama Marazzi Про Травертин KM6012G0591R · визуальная аппроксимация',floor:'VitrA CityStone · проектная раскладка',shower:'Sancos Etna SC9042BB · габаритная реконструкция',wc:'Geberit iCon Square · WC V4',flush:'115.882.BR.1',sconces:'Astro Roma · визуальный ориентир'};
 return g;
}
