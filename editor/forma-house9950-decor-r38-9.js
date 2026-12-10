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
 function candle(p,x,y,z,r,h,m){let g=group(p,x,y,z,'FORMA · свеча в рифлёном стакане');const a=[[0,0],[r-.003,0],[r,.003],[r,h-.002],[r-.002,h],[r-.004,h],[r-.004,.007],[0,.007]].map(q=>new T.Vector2(...q));const g0=new T.LatheGeometry(a,mobile?40:72),pos=g0.attributes.position;for(let i=0;i<pos.count;i++){const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i),rr=Math.hypot(X,Z);if(rr>r-.002&&Y>.002&&Y<h-.002){const f=1+.022*Math.cos(Math.atan2(Z,X)*32);pos.setXYZ(i,X*f,Y,Z*f)}}g0.computeVertexNormals();mesh(g,g0,m);mesh(g,new T.CylinderGeometry(r-.0042,r-.0042,.008,48),cream,0,h-.015,0,'Воск');mesh(g,new T.CylinderGeometry(.0007,.001,.008,8),wick,0,h-.007,0,'Фитиль');return g}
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
 if(tv){const old=tv.getObjectByName('Декор · ТВ тумба');if(old)for(const o of [...old.children])if(/ваза|vase|зелень|растение/i.test(o.name))o.removeFromParent();botanical(tv,1.05,.501,.20,'ivory','olive',.80,77);botanical(tv,.58,.501,.20,'black','branches',.48,76);candle(tv,.75,.501,.18,.027,.063,sand);}
 const shelf=styling?.getObjectByName('Узкий стеллаж · 420 × 180');if(shelf){
  shelf.name='Стеллаж · бронзовый каркас и дуб';for(const o of [...shelf.children])if(/Зелень ·|Керамическая ваза/.test(o.name))o.removeFromParent();botanical(shelf,-.07,.233,.09,'ivory','empty',.46,13);botanical(shelf,0,1.073,.08,'sand','dryMix',.45,58);botanical(shelf,0,1.913,.09,'white','empty',.30,61);for(const o of shelf.children){if(o.isMesh&&o.material?.metalness>.5){o.material=o.material.clone();o.material.color.setHex(0xa58560);o.material.roughness=.40;}}
  for(const y of [.22,.64,1.06,1.48,1.90])for(const x of [-.19,.19])box(shelf,bronze,x,y-.028,.09,.024,.012,.028,.002,'Узел крепления полки');
 }
 if(!parent.getObjectByName('Консоль · олива и дуб')){const g=group(root,4.267,0,5.63,'Консоль · олива и дуб');g.rotation.y=Math.PI/2;
  for(const x of [-.385,.385])for(const z of [-.098,.098])box(g,bronze,x,.21,z,.018,.42,.018,.002,'Бронзовая опора');
  box(g,oak,0,.56,0,.86,.27,.25,.005,'Дубовый корпус');
  for(const x of [-.211,.211])box(g,olive,x,.56,.132,.413,.23,.015,.003,'Оливковый фасад');
  box(g,oak,0,.707,0,.88,.025,.27,.004,'Дубовая столешница');
  botanical(g,-.24,.720,0,'ivory','empty',.62,13);botanical(g,.23,.720,0,'sand','dryMix',.47,47);candle(g,.02,.720,.035,.03,.067,sand);
 }
 // Existing catalogue ribbed ceramic pot; compact olive tree is a provisional substitute until bonsai asset is located.
 const pot=createBotanical(T,{type:'pot',vessel:'ribbed',fill:'oliveTree',plantScale:.55,density:.80,seed:83,lod:mobile?'low':'high',water:false,palette:'auto'});pot.name='FORMA · рифлёное кашпо · компактное оливковое дерево (временно вместо бонсая)';pot.position.set(9.03,0,.88);pot.scale.setScalar(.85);root.add(pot);
 changed();return root;
}