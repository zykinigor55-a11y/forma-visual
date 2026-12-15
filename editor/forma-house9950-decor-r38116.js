// R38.116 · house-specific console resized parametrically, decor unchanged.
// FORMA R38: existing catalog assets, fitted to the actual house surfaces.
import {createBotanical} from './forma-botanical-models-v4.js?v=4';
export function applyHouseDecor(T,parent,{oak,styling,coffee,tv,loader,mobile,RoundedBoxGeometry,changed=()=>{}}){
 const root=new T.Group();root.name='FORMA R38 · декор для макро';parent.add(root);
 const std=(color,roughness=.6,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const bronze=std(0xa58560,.40,.82),olive=std(0x74795b,.52),cream=std(0xe4dcd0,.56),sand=std(0xc3b39c,.65),wick=std(0x282320,.9),dark=std(0x4d483e,.8);
 const geo=(w,h,d,r=.003)=>new RoundedBoxGeometry(w,h,d,mobile?2:3,Math.min(r,w/3,h/3,d/3));
 function mesh(p,g,m,x=0,y=0,z=0,name=''){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.name=name;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 function group(p,x,y,z,name){let g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g}
 function box(p,m,x,y,z,w,h,d,r=.003,name=''){return mesh(p,geo(w,h,d,r),m,x,y,z,name)}
 function surfaceY(p,x,z,fallback){if(!p)return fallback;p.updateWorldMatrix(true,true);const ray=new T.Raycaster(new T.Vector3(x,1.15,z),new T.Vector3(0,-1,0));const h=ray.intersectObject(p,true).find(h=>Math.abs(h.point.y-fallback)<.09);return h?h.point.y+.001:fallback}
 function botanical(p,x,y,z,vessel,fill,scale=1,seed=17){const g=createBotanical(T,{type:'vase',vessel,fill,density:.8,seed,lod:mobile?'low':'high',water:false,palette:'natural'});g.name='FORMA · '+vessel+' · '+fill;g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g);return g}
 // Real glass vessel, wax column, wick and small luminous flame; sprite halo avoids expensive extra light objects.
 const glassCandle=new T.MeshPhysicalMaterial({color:0xe9d5bd,roughness:.13,transmission:mobile?0:.85,transparent:true,opacity:mobile?.30:1,depthWrite:false,side:T.DoubleSide,thickness:.003,ior:1.48});
 const flameOuter=new T.MeshBasicMaterial({color:0xffac42,toneMapped:false}),flameInner=new T.MeshBasicMaterial({color:0xfff0bd,toneMapped:false});
 const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=64;const hc=haloCanvas.getContext('2d'),hg=hc.createRadialGradient(32,32,1,32,32,32);hg.addColorStop(0,'rgba(255,195,102,.6)');hg.addColorStop(.24,'rgba(255,161,65,.27)');hg.addColorStop(1,'rgba(255,132,34,0)');hc.fillStyle=hg;hc.fillRect(0,0,64,64);const haloMap=new T.CanvasTexture(haloCanvas);haloMap.colorSpace=T.SRGBColorSpace;
 function candle(p,x,y,z,r,h,m){
  const g=group(p,x,y,z,'FORMA · горящая свеча в стеклянном стакане');
  const a=[[0,0],[r-.003,0],[r,.003],[r,h-.002],[r-.002,h],[r-.004,h],[r-.004,.007],[0,.007]].map(q=>new T.Vector2(...q));
  const g0=new T.LatheGeometry(a,mobile?40:72),pos=g0.attributes.position;for(let i=0;i<pos.count;i++){const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i),rr=Math.hypot(X,Z);if(rr>r-.002&&Y>.002&&Y<h-.002){const f=1+.022*Math.cos(Math.atan2(Z,X)*32);pos.setXYZ(i,X*f,Y,Z*f)}}g0.computeVertexNormals();
  const vessel=mesh(g,g0,glassCandle,0,0,0,'Рифлёное стекло');vessel.castShadow=false;vessel.renderOrder=2;
  const waxH=h-.018;mesh(g,new T.CylinderGeometry(r-.0042,r-.0042,waxH-.008,40),m,0,(waxH+.008)/2,0,'Восковая заливка');mesh(g,new T.CylinderGeometry(.0007,.001,.010,8),wick,0,waxH+.004,0,'Фитиль');
  const f=mesh(g,new T.LatheGeometry([[0,0],[.004,.003],[.005,.009],[.0035,.016],[.001,.023],[0,.028]].map(q=>new T.Vector2(...q)),20),flameOuter,0,waxH+.009,0,'Пламя');f.castShadow=false;f.receiveShadow=false;
  const inner=mesh(g,new T.LatheGeometry([[0,0],[.0024,.003],[.0028,.009],[.001,.014],[0,.017]].map(q=>new T.Vector2(...q)),16),flameInner,0,waxH+.010,.001,'Светлое ядро пламени');inner.castShadow=false;inner.receiveShadow=false;
  const halo=new T.Sprite(new T.SpriteMaterial({map:haloMap,transparent:true,depthWrite:false,toneMapped:false,opacity:.75}));halo.position.set(0,waxH+.024,0);halo.scale.set(.12,.12,1);halo.renderOrder=4;g.add(halo);
  g.userData.candleFlame=f;g.userData.candleHalo=halo;return g;
 }
 function oakPanel(p,x,y,z,w,h,d,vertical,name){
  const o=box(p,oak,x,y,z,w,h,d,.0018,name),P=o.geometry.attributes.position,N=o.geometry.attributes.normal,U=o.geometry.attributes.uv;
  for(let i=0;i<U.count;i++){const X=P.getX(i)+x,Y=P.getY(i)+y,Z=P.getZ(i)+z,nx=Math.abs(N.getX(i)),ny=Math.abs(N.getY(i));if(vertical)U.setXY(i,ny>.5?Z/2.4+.5:Y/2.4+.5,(nx>.5?Z:X)/.30+.5);else U.setXY(i,nx>.5?Z/2.4+.5:X/2.4+.5,(ny>.5?Z:Y)/.30+.5);}U.needsUpdate=true;return o;
 }
 function glb(p,name,id,x,y,z){const url='./assets/glass-r03/'+id+(mobile?'-lod':'')+'.glb';const holder=group(p,x,y,z,name);loader.loadAsync(url).then(({scene:g})=>{if(!parent.parent||!holder.parent)return;g.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3());g.position.sub(new T.Vector3(c.x,b.min.y,c.z));g.traverse(o=>{if(!o.isMesh)return;o.castShadow=false;o.receiveShadow=false;if(mobile){const fix=m=>{if(!m||!m.isMeshPhysicalMaterial||!(m.transmission>0))return m;return new T.MeshPhysicalMaterial({color:m.color,roughness:.10,metalness:0,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide,clearcoat:1});};o.material=Array.isArray(o.material)?o.material.map(fix):fix(o.material);}});holder.add(g);changed();}).catch(e=>{holder.userData.loadError=String(e);console.warn(name,e);});return holder}
 // Replace placeholder foliage with the shared botanical catalogue, using its original geometries.
 const dining=parent.getObjectByName('Столовая · COSMO Roden и Oleandro'),serving=dining?.getObjectByName('Сервировка обеденного стола');
 if(serving){for(const o of [...serving.children])if(/Зелень ·|^Бокал$/.test(o.name))o.removeFromParent();botanical(serving,0,0,.025,'white','eucalyptus',.62,38);for(const x of [-.40,.40])for(const z of [-.24,.24])glb(serving,'FORMA GLASS · Aeria 01','01',x,0,z);}
 const kitchenDecor=styling?.getObjectByName('Кухонный декор');if(kitchenDecor){for(const o of [...kitchenDecor.children])if(o.name==='Зелень · керамическое кашпо')o.removeFromParent();botanical(kitchenDecor,.26,0,.02,'sand','olive',.53,64);}
 // Place on real island worktop; keep the bowl separate from glass and vase.
 const island=parent.getObjectByName('Modern Gold · независимый остров');
 const islandAt=(x,z)=>surfaceY(island,x,z,.90);
 botanical(root,3.15,islandAt(3.15,1.77),1.77,'sand','dryMix',.72,29);
 glb(root,'FORMA GLASS · Aeria 01','01',2.24,islandAt(2.24,1.66),1.66);
 glb(root,'FORMA GLASS · Aeria 01','01',2.40,islandAt(2.40,1.68),1.68);
 glb(root,'FORMA GLASS · Diamant 19','19',2.22,islandAt(2.22,2.06),2.06);
 glb(root,'FORMA GLASS · Prism 15','15',2.42,islandAt(2.42,2.06),2.06);
 glb(root,'FORMA GLASS · Metro 18','18',2.58,islandAt(2.58,1.66),1.66);
 glb(root,'FORMA GLASS · Ligne 05','05',2.58,islandAt(2.58,2.06),2.06);
 // Keep the existing bowl, detail fruit skins, stems and bottom/top dimples.
 const fruit=styling?.getObjectByName('Чаша с грушами на острове');
 if(fruit){fruit.name='FORMA · керамическая миска с яблоками';fruit.position.set(2.80,islandAt(2.80,1.98),1.98);
  for(const o of [...fruit.children])if(o.name!=='Керамическая чаша')o.removeFromParent();else {o.material=o.material.clone();o.material.color.setHex(0xc1b29d);o.material.roughness=.62;}
  for(let i=0;i<5;i++){const a=i*2.399,r=i===4?0:.062,apple=group(fruit,Math.cos(a)*r,.061+(i===4?.045:0),Math.sin(a)*r,'Яблоко · кожица и плодоножка');const pts=[[0,-.029],[.014,-.033],[.029,-.024],[.038,-.007],[.039,.012],[.035,.025],[.025,.034],[.013,.032],[.004,.025],[0,.024]].map(q=>new T.Vector2(...q));const g=new T.LatheGeometry(pts,mobile?32:64),p=g.attributes.position,col=[];const base=new T.Color(i%3===0?0xa9a15b:i%3===1?0x87964e:0xb5a25c),red=new T.Color(0x9d6943);for(let n=0;n<p.count;n++){let x=p.getX(n),y=p.getY(n),z=p.getZ(n),ang=Math.atan2(z,x),rr=Math.hypot(x,z),f=1+.024*Math.cos(ang*5)*(Math.abs(y)/.035);p.setXYZ(n,x*f,y,z*f);const c=base.clone().lerp(red,Math.max(0,Math.sin(ang*1.7+i)*.22+.09)).multiplyScalar(1+.045*Math.sin(n*2.39));col.push(c.r,c.g,c.b);}g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:0});mesh(apple,g,skin);const stem=mesh(apple,new T.CylinderGeometry(.0018,.0023,.016,10),dark,0,.033,0,'Плодоножка');stem.rotation.z=.2;apple.rotation.set(.16*Math.sin(i),i*1.1,.12*Math.cos(i));}
 }
 // Preserve cutting-board placement and upgrade the existing geometry/UVs.
 const kt=styling?.getObjectByName('Кухонный декор');if(kt){for(const o of kt.children){if(!o.isMesh||o.name!=='Разделочная доска')continue;const p=o.geometry.parameters;if(!p?.width)continue;const g=geo(p.width,p.height,p.depth,.005),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<U.count;i++){const nx=Math.abs(N.getX(i)),ny=Math.abs(N.getY(i)),nz=Math.abs(N.getZ(i));U.setXY(i,P.getY(i)/.6+.5,(nx>nz?P.getZ(i):P.getX(i))/.28+.5);}U.needsUpdate=true;o.geometry.dispose();o.geometry=g;o.name='Разделочная доска · фаски и продольное волокно';}}
 const pair=coffee?.group?.children||[];
 if(pair[0]){candle(pair[0],.25,.371,-.16,.028,.08,sand);candle(pair[0],.32,.371,-.10,.022,.051,cream);}
 if(pair[1]){botanical(pair[1],.13,.301,.10,'stone','empty',.45,51);}
 // Reuse the catalog vase generator on the existing TV console and shelving.
 if(tv){const old=tv.getObjectByName('Декор · ТВ тумба');if(old)for(const o of [...old.children])if(/ваза|vase|зелень|растение/i.test(o.name))o.removeFromParent();botanical(tv,1.22,.501,.21,'sand','olive',.90,77);botanical(tv,.94,.501,.20,'smoke','empty',.68,76);botanical(tv,.66,.501,.23,'stone','empty',.54,72);for(const [x,z,r,h] of [[-.66,.20,.039,.115],[-.55,.27,.030,.078],[-.44,.15,.035,.095],[.14,.20,.035,.10],[.26,.27,.028,.065]])candle(tv,x,.501,z,r,h,cream);}
 const shelf=styling?.getObjectByName('Узкий стеллаж · 420 × 180');if(shelf){
  shelf.name='Стеллаж · бронзовый каркас и дуб';for(const o of [...shelf.children])if(/Зелень ·|Керамическая ваза/.test(o.name))o.removeFromParent();botanical(shelf,-.07,.233,.09,'ivory','empty',.46,13);botanical(shelf,0,1.073,.08,'sand','dryMix',.45,58);botanical(shelf,0,1.913,.09,'white','empty',.30,61);for(const o of shelf.children){if(o.isMesh&&o.material?.metalness>.5){o.material=o.material.clone();o.material.color.setHex(0xa58560);o.material.roughness=.40;}}
  for(const y of [.22,.64,1.06,1.48,1.90])for(const x of [-.19,.19])box(shelf,bronze,x,y-.028,.09,.024,.012,.028,.002,'Узел крепления полки');
 }
 if(!parent.getObjectByName('Консоль · олива и дуб')){const g=group(root,4.267,0,5.52,'Консоль · олива и дуб');g.rotation.y=Math.PI/2;
  // Assembled carcass, two separate push-open fronts with 4 mm reveals, recessed back and braced bronze frame.
  const W=.80,D=.27,B=.42,H=.30,t=.020;
  for(const x of [-.36,.36])for(const z of [-.108,.108])box(g,bronze,x,.210,z,.018,.42,.018,.002,'Бронзовая опора');
  for(const z of [-.108,.108])box(g,bronze,0,.410,z,.738,.018,.018,.002,'Верхняя поперечина каркаса');
  for(const x of [-.36,.36])box(g,bronze,x,.410,0,.018,.018,.216,.002,'Боковая связь каркаса');
  oakPanel(g,0,B+t/2,0,W,t,D,false,'Нижняя дубовая плита');
  oakPanel(g,0,B+H-t/2,0,W,t,D,false,'Дубовая столешница');
  for(const x of [-1,1])oakPanel(g,x*(W-t)/2,B+H/2,0,t,H-2*t,D,true,'Дубовая боковина');
  oakPanel(g,0,B+H/2,-D/2+.011,W-2*t,H-2*t,.018,false,'Задняя стенка');
  oakPanel(g,0,B+H/2,0,.018,H-2*t,D-.045,true,'Внутренняя перегородка');
  const gap=.004,fw=(W-2*t-3*gap)/2;
  for(const x of [-1,1]){const q=group(g,x*(fw+gap)/2,B+H/2,0,'Ящик Push-to-open');box(q,olive,0,0,D/2+.001,fw,H-2*t-2*gap,.019,.002,'Оливковый фасад · зазор 4 мм');oakPanel(q,0,-.099,0,fw-.02,.012,D-.058,false,'Дно ящика');for(const sign of [-1,1])oakPanel(q,sign*(fw-.032)/2,-.015,0,.012,.16,D-.058,true,'Боковина ящика');oakPanel(q,0,-.015,-.10,fw-.035,.16,.012,false,'Задняя стенка ящика');}
  botanical(g,-.24,.721,0,'ivory','olive',.63,13);botanical(g,.25,.721,0,'sand','dryMix',.47,47);candle(g,-.025,.721,.045,.032,.082,cream);candle(g,.075,.721,.035,.027,.060,sand);
 }
 // Existing catalogue ribbed ceramic pot with full leafy ficus, on the opposite end of the dining table.
 const pot=createBotanical(T,{type:'pot',vessel:'ribbed',fill:'ficus',plantScale:.76,density:1.55,seed:83,lod:mobile?'low':'high',water:false,palette:'auto'});pot.name='FORMA · рифлёное кашпо · пышный фикус лирата';pot.position.set(6.10,0,.93);pot.scale.setScalar(.90);root.add(pot);
 changed();return root;
}