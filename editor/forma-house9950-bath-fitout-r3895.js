// R38.95 bathroom fitout. Original room coordinates; catalog-inspired preliminary geometry.
export function buildBathFitout(T,parent,{RoundedBoxGeometry,oak,portable=false,changed=()=>{}}){
 const g=new T.Group();g.name='Санузел · сантехника, отделка и бра';parent.add(g);
 const X=.475,Z=7.555,H=2.965,F=6.145;
 const bronze=new T.MeshStandardMaterial({color:0x9a805c,metalness:.78,roughness:.36});
 const ceramic=new T.MeshPhysicalMaterial({color:0xf4f3ef,roughness:.19,clearcoat:.32});
 const glass=new T.MeshPhysicalMaterial({color:0xe4f0ef,roughness:.085,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
 const grout=new T.MeshStandardMaterial({color:0xbdb2a0,roughness:.94});
 const stone=new T.MeshStandardMaterial({color:0xd9cebd,roughness:.84});
 const floorMat=new T.MeshStandardMaterial({color:0xc9bdab,roughness:.91});
 const led=new T.MeshStandardMaterial({color:0xffe6c6,emissive:0xffce95,emissiveIntensity:0});
 function mesh(p,n,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;p.add(o);return o;}
 function box(p,n,x,y,z,w,h,d,m,r=0){return mesh(p,n,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d),m,x,y,z);}
 function pipe(p,n,pts,r,m=bronze){return mesh(p,n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),32,r,12,false),m,0,0,0);}
 // Procedural restrained travertine study, not manufacturer's scanned texture.
 const cv=document.createElement('canvas');cv.width=512;cv.height=1024;const ctx=cv.getContext('2d');const im=ctx.createImageData(512,1024);for(let y=0;y<1024;y++)for(let x=0;x<512;x++){const q=(y*512+x)*4,v=4*Math.sin(y*.066+Math.sin(x*.006)*.65)+2.5*Math.sin(y*.22+x*.009)+1.2*Math.sin(x*12.23+y*7.9);im.data[q]=Math.max(0,218+v);im.data[q+1]=Math.max(0,207+v);im.data[q+2]=Math.max(0,190+v);im.data[q+3]=255;}ctx.putImageData(im,0,0);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;stone.map=tex;stone.color.setHex(0xffffff);
 function panel(n,x,y,z,w,h,d,m=stone){return box(g,n,x,y,z,w,h,d,m);}
 function tileWall(x0,x1,z,normal=1){for(let x=x0;x<x1-.002;x+=1.195)for(let y=0;y<H-.002;y+=.60){const w=Math.min(1.195,x1-x),h=Math.min(.60,H-y);panel('Травертин · облицовка 1195×600',x+w/2,y+h/2,z,w-.002,h-.002,.009);}}
 // Main finished wall, niche built into a local false wall, without cutting structural masonry.
 tileWall(1.475,3.99,Z-.006);
 const showerX=.975,face=Z-.10;
 for(const [x0,x1,y0,y1] of [[X,1.475,0,1.10],[X,1.475,1.41,H],[X,.64,1.10,1.41],[1.29,1.475,1.10,1.41]])panel('Душевая · облицовка вокруг ниши',(x0+x1)/2,(y0+y1)/2,face+.047,x1-x0-.002,y1-y0-.002,.094);
 panel('Ниша · задник',.965,1.255,Z-.008,.65,.31,.012);
 panel('Ниша · нижняя полка',.965,1.106,face+.045,.65,.012,.09);
 panel('Ниша · скрытая LED',.965,1.395,face+.025,.59,.007,.012,led);
 for(let z=F;z<Z-.002;z+=.6)for(let x=X;x<3.99-.002;x+=.6){const w=Math.min(.6,3.99-x),d=Math.min(.6,Z-z);panel('Пол · керамогранит 600×600',x+w/2,.006,z+d/2,w-.002,.012,d-.002,floorMat);}
 // Walk-in shower: fixed glass across 450 mm, 550 mm access at end; check splash control before construction.
 const shower=new T.Group();shower.name='Душевая 1000×800 · Sancos Etna · концепт';g.add(shower);
 box(shower,'Стекло 8 мм',.700,1.05,Z-.80,.45,2.1,.008,glass);
 box(shower,'Нижний профиль',.700,.015,Z-.80,.45,.025,.018,bronze);
 box(shower,'Вертикальный профиль',X+.012,1.05,Z-.80,.018,2.1,.018,bronze);
 pipe(shower,'Стабилизатор стекла',[[.925,2.08,Z-.80],[.925,2.08,Z-.10]],.007);
 box(shower,'Линейный трап',.975,.014,Z-.135,.76,.008,.065,bronze);
 for(let i=0;i<22;i++)box(shower,'Щель трапа',.615+i*.034,.019,Z-.135,.018,.002,.045,grout);
 const sZ=face-.012;
 box(shower,'Панель скрытого смесителя',.975,1.03,sZ,.145,.09,.015,bronze,.008);
 for(const x of [.939,1.011]){const k=mesh(shower,'Рукоятка',new T.CylinderGeometry(.026,.026,.032,32),bronze,x,1.03,sZ-.025);k.rotation.x=Math.PI/2;}
 pipe(shower,'Кронштейн тропического душа',[[.975,2.27,sZ],[.975,2.27,sZ-.31]],.012);
 const head=mesh(shower,'Верхний душ Ø250',new T.CylinderGeometry(.125,.125,.014,48),bronze,.975,2.255,sZ-.31);
 const holes=new T.InstancedMesh(new T.CylinderGeometry(.0018,.0018,.002,8),grout,61);const matrix=new T.Matrix4();for(let i=0;i<61;i++){const a=i*2.399963,rr=.112*Math.sqrt(i/60);matrix.makeTranslation(.975+rr*Math.cos(a),2.247,sZ-.31+rr*Math.sin(a));holes.setMatrixAt(i,matrix);}shower.add(holes);
 pipe(shower,'Ручная лейка',[[1.325,1.25,sZ-.04],[1.325,1.43,sZ-.04],[1.30,1.49,sZ-.07]],.011);
 pipe(shower,'Шланг',[[1.325,1.25,sZ-.04],[1.325,.75,sZ-.06],[1.22,.55,sZ-.11],[1.12,.74,sZ-.04],[1.12,.98,sZ-.02]],.006);
 // Concealed installation and dual flush plate. Keep service access via plate.
 const wc=new T.Group();wc.name='Инсталляция Sigma и унитаз из WC Collection V4';g.add(wc);
 box(wc,'Фальшстена инсталляции',2.10,.61,Z-.075,.60,1.22,.15,stone);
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
 for(const x of [2.83,3.77]){const y=1.62,z=Z-.12;const s=new T.Group();s.name='Бра · опаловое стекло и бронза';g.add(s);box(s,'Монтажная планка',x,y,Z-.021,.042,.16,.025,bronze,.005);pipe(s,'Кронштейн',[[x,y,Z-.035],[x,y,z]],.012);mesh(s,'Опаловый цилиндр',new T.CylinderGeometry(.027,.027,.29,32),opal,x,y,z);for(const h of [-.151,.151])mesh(s,'Бронзовый торец',new T.CylinderGeometry(.029,.029,.012,32),bronze,x,y+h,z);const l=new T.PointLight(0xffe1b5,0,2,2);l.position.set(x,y,z-.045);s.add(l);lamps.push(l);}
 const nicheLight=new T.PointLight(0xffcc88,0,.8,2);nicheLight.position.set(.965,1.36,face-.04);g.add(nicheLight);
 g.userData.setLight=(v)=>{led.emissiveIntensity=1.5*v;opal.emissiveIntensity=.9*v;for(const l of lamps)l.intensity=2.5*v;nicheLight.intensity=.55*v;};
 g.userData.catalog={tile:'Kerama Marazzi Про Травертин KM6012G0591R · визуальная аппроксимация',floor:'VitrA CityStone · проектная раскладка',shower:'Sancos Etna SC9042BB · габаритная реконструкция',wc:'Geberit iCon Square · WC V4',flush:'115.882.BR.1',sconces:'Astro Roma · визуальный ориентир'};
 return g;
}
