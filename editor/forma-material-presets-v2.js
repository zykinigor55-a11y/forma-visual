/* FORMA material presets · wood dimensions in mm; architectural glass. */
(()=>{'use strict';
const woods=[
{id:'forma-wotan-v2',name:'Дуб Вотан · аналог',category:'Дерево',src:'./wood-collection/oak06/oak_04_albedo.webp',color:'#ffffff',textureLength:1800,textureWidth:225,autoFit:true,grain:'auto',roughness:.76,normal:.72,bump:.35,clearcoat:.09,clearcoatRoughness:.55,anisotropy:.2},
{id:'forma-halifax-v2',name:'Дуб Галифакс · аналог',category:'Дерево',src:'./wood-collection/oak06/oak_01_albedo.webp',color:'#ffffff',textureLength:1800,textureWidth:225,autoFit:true,grain:'auto',roughness:.70,normal:1.05,bump:.65,clearcoat:.1,clearcoatRoughness:.52,anisotropy:.22}];
woods[0].preview="./assets/material-previews/wood/oak-preview-14.webp";woods[0].alternatePreview="./assets/material-previews/wood/oak-preview-16.webp";woods[1].preview="./assets/material-previews/wood/oak-preview-07.webp";woods[1].alternatePreview="./assets/material-previews/wood/oak-preview-11.webp";
woods.push(...[{"id":"albedo-pack-forma-oak12-01","name":"Дуб белёный рустик","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-01.webp","preview":"./assets/material-previews/wood/oak-preview-12.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-02","name":"Дуб коньячный","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-02.webp","preview":"./assets/material-previews/wood/oak-preview-04.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-03","name":"Дуб золотой продольный","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-03.webp","preview":"./assets/material-previews/wood/oak-preview-10.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-04","name":"Дуб песочный рустик","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-04.webp","preview":"./assets/material-previews/wood/oak-preview-15.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-05","name":"Дуб медовый","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-05.webp","preview":"./assets/material-previews/wood/oak-preview-06.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-06","name":"Дуб натуральный светлый","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-06.webp","preview":"./assets/material-previews/wood/oak-preview-05.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-07","name":"Дуб сливочный","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-07.webp","preview":"./assets/material-previews/wood/oak-preview-09.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-08","name":"Дуб копчёный","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-08.webp","preview":"./assets/material-previews/wood/oak-preview-08.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-09","name":"Дуб натуральный золотистый","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-09.webp","preview":"./assets/material-previews/wood/oak-preview-01.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-10","name":"Дуб рустик тёплый","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-10.webp","preview":"./assets/material-previews/wood/oak-preview-03.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-11","name":"Дуб белый с трещинами","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-11.webp","preview":"./assets/material-previews/wood/oak-preview-13.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18},{"id":"albedo-pack-forma-oak12-12","name":"Дуб янтарный","category":"Дерево","src":"./assets/material-previews/wood/albedo/forma-oak12-12.webp","preview":"./assets/material-previews/wood/oak-preview-02.webp","color":"#ffffff","textureLength":1800,"textureWidth":1100,"autoFit":true,"grain":"auto","roughness":0.73,"normal":0.45,"bump":0.18,"clearcoat":0.08,"clearcoatRoughness":0.55,"anisotropy":0.18}]);
const glass=[
['clear','Прозрачное Float','#f7fffb',.025,1,.008,'clear'],
['lowiron','Осветлённое Optiwhite','#ffffff',.012,1,.008,'clear'],
['frost','Матовое сатин','#f2f5f1',.36,.92,.008,'frost'],
['sand','Пескоструйное','#e8edeb',.65,.85,.008,'sand'],
['smoke','Дымчатое графит','#a0a6aa',.035,.91,.008,'clear'],
['bronze','Бронзовое','#bca18a',.035,.91,.008,'clear'],
['fluted','Рифлёное вертикальное','#f1f8f5',.08,.96,.012,'flute'],
['reed','Мелкоребристое Reeded','#f3f8f4',.09,.95,.010,'reed'],
['hammer','Фактурное молотковое','#f0f6f3',.16,.95,.008,'hammer'],
['mirror','Зеркальное серебро','#eeeeee',.035,0,.006,'mirror']
].map(([id,name,color,roughness,transmission,thickness,pattern])=>({id:'forma-glass-'+id,name,category:'Стекло',color,roughness,transmission,thickness,ior:1.52,metalness:pattern==='mirror'?1:0,pattern,normal:pattern==='flute'||pattern==='reed'?1.1:pattern==='hammer'?.8:.2,bump:0,textureLength:1000,textureWidth:1000,autoFit:false,grain:'uv'}));
// Architectural metals: approximate sRGB conductor colours, not measured spectral data.
const metals=[
 ['chrome','Хром','#d5d9dd','smooth',1],
 ['stainless','Нержавеющая сталь','#b8bec4','fine',1],
 ['stainless-brushed','Нержавейка шлифованная','#b4b9be','brush',1],
 ['steel','Сталь натуральная','#8d959d','fine',1],
 ['black-steel','Сталь воронёная','#45494d','fine',.86],
 ['gunmetal','Оружейный графит','#646b74','brush',1],
 ['aluminum','Алюминий натуральный','#d5d8da','fine',1],
 ['aluminum-brushed','Алюминий шлифованный','#c9ccce','brush',1],
 ['anodized-silver','Алюминий анодированный серебро','#b8bdc2','fine',.88],
 ['anodized-black','Алюминий анодированный чёрный','#35393e','fine',.85],
 ['anodized-bronze','Алюминий анодированный бронза','#897967','brush',.88],
 ['nickel','Никель','#bdb9ae','fine',1],
 ['nickel-brushed','Никель шлифованный','#b1ada4','brush',1],
 ['brass','Латунь натуральная','#d4b36e','fine',1],
 ['brass-brushed','Латунь шлифованная','#c4a16a','brush',1],
 ['brass-antique','Латунь состаренная','#927747','patina',.78],
 ['champagne','Шампань','#c8b597','fine',1],
 ['gold','Золото','#e1b75f','smooth',1],
 ['rose-gold','Розовое золото','#d4a197','fine',1],
 ['copper','Медь натуральная','#c78e76','fine',1],
 ['copper-brushed','Медь шлифованная','#ba8069','brush',1],
 ['bronze','Бронза натуральная','#a38765','fine',1],
 ['bronze-dark','Бронза тёмная','#695341','patina',.78],
 ['titanium','Титан','#95999e','fine',1],
 ['zinc','Цинк','#aab4b6','zinc',.95]
].map(([key,name,color,pattern,metalness],i)=>({id:'forma-metal-'+key,name,category:'Металл',color,pattern,seed:701+i*173,metalness,finish:'semi',roughness:.34,anisotropy:pattern==='brush'?.48:pattern==='fine'?.12:0,normal:pattern==='brush'?.35:.18,bump:.05,ior:1.5,clearcoat:0,clearcoatRoughness:.3,transmission:0,thickness:0}));
function metalFinish(e,finish){const gloss=finish==='gloss',brush=e.pattern==='brush';return {finish:gloss?'gloss':'semi',roughness:gloss?.085:.34,normal:brush?(gloss?.18:.40):(gloss?.07:.22),anisotropy:brush?(gloss?.25:.58):e.pattern==='fine'?(gloss?.04:.16):0,bump:gloss?.015:.06}}
function metalMaps(e){
 const w=384,h=384,c=cv(w,h),g=c.getContext('2d'),lines=new Float32Array(h),surface=new Float32Array(w*h);let seed=e.seed||701;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<h;y++)lines[y]=random()-.5;
 const brushed=e.pattern==='brush',rough=e.pattern==='patina'||e.pattern==='zinc',smooth=e.pattern==='smooth';
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const micro=random()-.5,streak=lines[y]*(.85+.15*Math.cos(x/w*Math.PI*2)),cloud=Math.sin(x/w*Math.PI*6+Math.sin(y/h*Math.PI*4))*Math.cos(y/h*Math.PI*8);
 surface[y*w+x]=smooth?micro*.003:brushed?streak*.24+micro*.012:rough?cloud*.12+micro*.06:streak*.025+micro*.018;
 }
 const at=(x,y)=>surface[((y+h)%h)*w+(x+w)%w],cl=v=>Math.min(1,Math.max(0,v));const maps={};
 for(const key of ['normalMap','roughnessMap','bumpMap','heightMap','metalnessMap','specularIntensityMap']){
 const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(y*w+x)*4,v=at(x,y),dx=(at(x+1,y)-at(x-1,y))*1.4,dy=(at(x,y+1)-at(x,y-1))*1.4,n=Math.hypot(dx,dy,1);
 if(key==='normalMap'){d.data[p]=127.5-127.5*dx/n;d.data[p+1]=127.5+127.5*dy/n;d.data[p+2]=127.5+127.5/n;d.data[p+3]=255;continue}
 const q=key==='roughnessMap'?cl(.92+v*.28):key==='metalnessMap'?cl(1+(rough?Math.min(0,v)*.9:0)):key==='specularIntensityMap'?cl(.97+v*.15):cl(.5+v*1.5);
 d.data[p]=d.data[p+1]=d.data[p+2]=key==='specularIntensityMap'?255:255*q;d.data[p+3]=key==='specularIntensityMap'?255*q:255;
 }g.putImageData(d,0,0);maps[key]=c.toDataURL('image/png');
 }return maps;
}
// Textile collection: 22 fabrics + 8 leathers. Procedural PBR, neutral texture multiplied by tint.
const textiles=[
 ['boucle-ivory','Букле молочное','#e4ddd0','boucle',.87,.7,0],
 ['boucle-grey','Букле серое','#a9aaa4','boucle',.87,.7,0],
 ['boucle-taupe','Букле тауп','#9b8775','boucle',.88,.65,0],
 ['basket-natural','Рогожка натуральная','#b8aa95','basket',.83,.25,0],
 ['basket-graphite','Рогожка графит','#56585a','basket',.85,.24,0],
 ['basket-sand','Рогожка песочная','#d0bda0','basket',.84,.25,0],
 ['linen-natural','Лён натуральный','#c7b9a4','linen',.91,.22,.07],
 ['linen-white','Лён белый','#e7e4dc','linen',.91,.22,.10],
 ['linen-grey','Лён серый','#9a9b97','linen',.90,.22,.06],
 ['velvet-emerald','Бархат изумрудный','#344e45','velvet',.68,.9,0],
 ['velvet-blue','Бархат тёмно-синий','#3a485c','velvet',.68,.9,0],
 ['velvet-taupe','Бархат тауп','#928075','velvet',.70,.88,0],
 ['plush-cream','Плюш кремовый','#dfd3c1','plush',.86,.95,0],
 ['plush-graphite','Плюш графит','#5c5e60','plush',.85,.95,0],
 ['chenille','Шенилл бежевый','#b7a18b','chenille',.87,.60,0],
 ['wool','Шерсть мебельная','#a5a19b','wool',.92,.55,0],
 ['twill','Твил серо-бежевый','#aea394','twill',.82,.22,0],
 ['corduroy','Вельвет рубчик','#a19078','cord',.86,.72,0],
 ['blackout','Блэкаут графит','#56575b','blackout',.75,.20,0],
 ['satin','Сатин жемчужный','#ddd5c8','satin',.40,.30,.06],
 ['voile','Тюль вуаль белая','#f3f1eb','voile',.90,.16,.83],
 ['sheer-linen','Тюль льняная','#e1d8c9','sheer',.94,.24,.66],
 ['leather-smooth','Кожа гладкая чёрная','#363331','leather',.40,.0,0],
 ['leather-cognac','Кожа коньячная','#a16a43','leather',.45,.0,0],
 ['leather-grain','Кожа зернистая шоколад','#594137','pebble',.53,.0,0],
 ['leather-nappa','Кожа наппа кремовая','#d0bda5','nappa',.38,.0,0],
 ['leather-aged','Кожа состаренная коричневая','#80604b','aged',.57,.0,0],
 ['leather-nubuck','Нубук песочный','#b09a7e','nubuck',.88,.55,0],
 ['leather-suede','Замша оливковая','#777762','suede',.91,.65,0],
 ['leather-eco','Экокожа графит','#57595c','eco',.48,.0,0]
].map(([key,name,color,pattern,roughness,sheen,fabricPass],i)=>({id:'forma-textile-'+key,name,category:i<22?'Ткань':'Кожа',color,pattern,seed:1919+i*229,roughness,sheen,fabricPass,metalness:0,normal:pattern==='boucle'||pattern==='cord'?1.1:pattern==='pebble'?.85:.48,bump:pattern==='boucle'?.8:.22,ior:1.46,specularIntensity:1,clearcoat:pattern==='leather'||pattern==='nappa'||pattern==='eco'?.08:0,clearcoatRoughness:.46,anisotropy:pattern==='satin'?.42:pattern==='velvet'?.16:0,transmission:0,thickness:0,textureLength:300,textureWidth:300,autoFit:false,grain:'uv'}));
function textileMaps(e){
 const w=512,h=512,c=cv(w,h),g=c.getContext('2d'),surface=new Float32Array(w*h),albedo=new Float32Array(w*h),p=e.pattern;
 let seed=e.seed||1919;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const tau=Math.PI*2,cl=v=>Math.min(1,Math.max(0,v)),hash=(x,y)=>{let v=Math.imul(x+101,374761393)^Math.imul(y+113,668265263)^e.seed;v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295};
 const leather=e.category==='Кожа',soft=['velvet','plush','nubuck','suede'].includes(p),nx=p==='basket'?34:p==='voile'||p==='sheer'?60:p==='linen'?48:54,ny=p==='basket'?34:p==='linen'?58:nx;
 function cells(x,y,n){const X=x*n/w,Y=y*n/h,ix=Math.floor(X),iy=Math.floor(Y);let first=1e3,second=1e3;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const a=ix+dx,b=iy+dy,ax=(a+n)%n,by=(b+n)%n,fx=a+.15+.7*hash(ax,by),fy=b+.15+.7*hash(ax+57,by+13),q=(X-fx)**2+(Y-fy)**2;if(q<first){second=first;first=q}else if(q<second)second=q}return [Math.sqrt(first),Math.sqrt(second)-Math.sqrt(first)]}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=x/w,v=y/h,i=y*w+x,noise=random()-.5,cloud=Math.sin(tau*(u*3+Math.sin(v*tau*2)*.28))*Math.cos(tau*(v*4+u*2)),sx=u*nx,sy=v*ny,warp=Math.abs(Math.sin(Math.PI*sx)),weft=Math.abs(Math.sin(Math.PI*sy)),alt=(Math.floor(sx)+Math.floor(sy))%2,inter=alt?warp:weft;let H=0,A=0;
 if(p==='boucle'||p==='chenille'){const [d,edge]=cells(x,y,p==='boucle'?31:44);H=.22*Math.exp(-((d-.28)**2)*36)+noise*.05;A=H*.38+noise*.10-.10*(edge<.04)}
 else if(p==='cord'){const ribs=Math.pow(.5+.5*Math.cos(tau*u*18),.55);H=ribs*.24+noise*.05;A=.13*ribs+noise*.05}
 else if(soft){H=.045*Math.sin(tau*(v*75+.16*Math.sin(u*tau*21)))+noise*.055+cloud*.018;A=noise*.14+cloud*.055}
 else if(leather){const [d,edge]=cells(x,y,p==='pebble'?30:p==='nappa'?60:45);const valley=Math.exp(-edge*22);H=.12*(1-valley)+noise*.025;A=-.12*valley+noise*.045+(p==='aged'?cloud*.12:cloud*.02)}
 else if(p==='twill'){H=.10*inter+.065*Math.sin(tau*(u*26-v*26))+noise*.025;A=.09*H+noise*.07}
 else{const open=p==='voile'||p==='sheer';H=(p==='satin'?.055:p==='blackout'?.045:.16)*inter+noise*.025+(p==='linen'||p==='sheer'?cloud*.016:0);A=(open?.14:.10)*inter+noise*.07+(p==='linen'?cloud*.04:0)}
 surface[i]=H;albedo[i]=cl(.86+A);
 }
 const at=(x,y)=>surface[((y+h)%h)*w+(x+w)%w],maps={};
 for(const key of ['map','normalMap','roughnessMap','bumpMap','heightMap','aoMap','specularIntensityMap']){
 const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,o=i*4,v=at(x,y),near=(at(x-2,y)+at(x+2,y)+at(x,y-2)+at(x,y+2))*.25,dx=(at(x+1,y)-at(x-1,y))*2.5,dy=(at(x,y+1)-at(x,y-1))*2.5,n=Math.hypot(dx,dy,1);
 if(key==='normalMap'){d.data[o]=127.5-127.5*dx/n;d.data[o+1]=127.5+127.5*dy/n;d.data[o+2]=127.5+127.5/n;d.data[o+3]=255;continue}
 const q=key==='map'?albedo[i]:key==='roughnessMap'?cl(.94+(v-near)*.4):key==='aoMap'?cl(1+Math.min(0,v-near)*1.8):key==='specularIntensityMap'?cl(.92+(v-near)*.8):cl(.5+v*1.8);
 d.data[o]=d.data[o+1]=d.data[o+2]=key==='specularIntensityMap'?255:255*q;d.data[o+3]=key==='specularIntensityMap'?255*q:255;
 }g.putImageData(d,0,0);maps[key]=c.toDataURL(key==='map'?'image/webp':'image/png',.90)
 }return maps;
}
for(const e of glass)e.preview='./assets/material-previews/'+e.id+'.webp';
for(const e of metals)e.preview='./assets/material-previews/'+e.id+'.webp';
// Wall finishes: tinted dielectric paint, and physically scaled paintable wallpaper.
const wallColors=[['ivory','Молочный','#e8e4da'],['warmwhite','Тёплый белый','#f0ede5'],['greige','Грейдж','#b9b1a3'],['sand','Песочный','#c8b69c'],['taupe','Тауп','#a39588'],['olive','Мягкая олива','#777b60'],['sage','Шалфей','#a4aa92'],['graphite','Графит','#555957']];
const wallFinishes=[['deepmatte','Глубокоматовая',.94],['matte','Матовая',.78],['eggshell','Полуматовая',.56],['satin','Сатиновая',.36],['semigloss','Полуглянцевая',.23]];
const wallPaint=wallColors.flatMap(([key,name,color])=>wallFinishes.map(([finish,label,roughness])=>({id:'forma-wall-paint-'+key+'-'+finish,name:'Краска · '+name+' · '+label,category:'Краска',color,finish,wallPattern:'roller',roughness,metalness:0,ior:1.46,normal:.16,bump:.035,textureLength:80,textureWidth:80,grain:'uv',autoFit:true,specularIntensity:.9})));
const wallpaperPatterns=[['smooth','Гладкий флизелин',.025,.12,100],['fine','Мелкий рельеф',.11,.26,100],['linen','Льняная фактура',.17,.36,100],['glassweave','Стеклообои · рогожка',.22,.42,80]];
const wallpapers=wallpaperPatterns.flatMap(([pattern,name,bump,normal,size])=>wallFinishes.filter(f=>['matte','eggshell','satin'].includes(f[0])).map(([finish,label,roughness])=>({id:'forma-wallpaper-'+pattern+'-'+finish,name:'Обои под покраску · '+name+' · '+label,category:'Обои под покраску',color:'#e8e4da',finish,wallPattern:pattern,roughness,metalness:0,ior:1.46,normal,bump,textureLength:size,textureWidth:size,grain:'uv',autoFit:true,specularIntensity:.9})));
const wallMapCache=new Map();
function wallMaps(e){
 if(wallMapCache.has(e.wallPattern))return wallMapCache.get(e.wallPattern);
 const n=256,c=cv(n,n),g=c.getContext('2d'),a=new Float32Array(n*n),q=Math.PI*2;let seed=173;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)-.5;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*q,v=y/n*q,noise=rand(),f=Math.sin(u*19+Math.sin(v*13)*.4)*Math.cos(v*17+Math.sin(u*11)*.35);let h;
 if(e.wallPattern==='linen')h=.18*Math.cos(u*22)+.12*Math.cos(v*25)+.045*f+noise*.025;
 else if(e.wallPattern==='glassweave')h=.16*Math.cos(u*16)*(.5+.5*Math.cos(v*16))+.16*Math.cos(v*16)*(.5-.5*Math.cos(u*16))+.02*f+noise*.02;
 else if(e.wallPattern==='fine')h=.15*f+noise*.05;
 else h=(e.wallPattern==='smooth'?.035:.065)*f+noise*.025;
 a[y*n+x]=h}
 const at=(x,y)=>a[((y+n)%n)*n+(x+n)%n],maps={};
 for(const k of ['bumpMap','normalMap','roughnessMap']){const d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,h=at(x,y);if(k==='normalMap'){const dx=at(x+1,y)-at(x-1,y),dy=at(x,y+1)-at(x,y-1),l=Math.hypot(dx,dy,1);d.data[i]=127.5-127.5*dx/l;d.data[i+1]=127.5+127.5*dy/l;d.data[i+2]=127.5+127.5/l}else{const v=k==='bumpMap'?.5+h:.97+h*.08;d.data[i]=d.data[i+1]=d.data[i+2]=Math.round(255*Math.max(0,Math.min(1,v)))}d.data[i+3]=255}g.putImageData(d,0,0);maps[k]=c.toDataURL('image/png')}
 wallMapCache.set(e.wallPattern,maps);return maps;
}
const entries=[...woods,...glass,...metals,...textiles,...wallPaint,...wallpapers],cache=new Map();
function cv(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h})}
function img(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Текстура не загружена'));i.src=src})}
function thumb(e){if(e.preview)return e.preview;if(e.src)return e.src;const c=cv(240,144),g=c.getContext('2d');if(e.wallPattern){g.fillStyle=e.color;g.fillRect(0,0,240,144);const gr=g.createLinearGradient(0,0,240,144);gr.addColorStop(0,'#00000018');gr.addColorStop(.42,'#ffffff00');gr.addColorStop(.62,'rgba(255,255,255,'+((1-e.roughness)*.3)+')');gr.addColorStop(1,'#00000012');g.fillStyle=gr;g.fillRect(0,0,240,144);if(e.wallPattern!=='roller'&&e.wallPattern!=='smooth'){g.globalAlpha=.12;for(let i=0;i<240;i+=3){g.fillStyle=i%2?'#fff':'#333';g.fillRect(i,0,1,144)}g.globalAlpha=1}return c.toDataURL('image/png')}if(['Ткань','Кожа'].includes(e.category)){g.fillStyle=e.color;g.fillRect(0,0,240,144);return c.toDataURL('image/png')}if(e.category==='Металл'){const gr=g.createLinearGradient(0,0,240,144);gr.addColorStop(0,'#343a42');gr.addColorStop(.27,e.color);gr.addColorStop(.43,'#f6f4ef');gr.addColorStop(.52,e.color);gr.addColorStop(1,'#56585c');g.fillStyle=gr;g.fillRect(0,0,240,144);g.globalCompositeOperation='multiply';g.fillStyle=e.color;g.fillRect(0,0,240,144);return c.toDataURL('image/png')}const gradient=g.createLinearGradient(0,0,240,144);gradient.addColorStop(0,'#d4d8d6');gradient.addColorStop(.38,'#ffffff');gradient.addColorStop(1,'#879996');g.fillStyle=gradient;g.fillRect(0,0,240,144);g.globalAlpha=.6;g.fillStyle=e.color;g.fillRect(0,0,240,144);g.globalAlpha=1;g.strokeStyle='#ffffffaa';g.lineWidth=2;g.strokeRect(8,8,224,128);if(['flute','reed'].includes(e.pattern)){const n=e.pattern==='flute'?16:32;for(let i=0;i<n;i++){const x=i*240/n,gr=g.createLinearGradient(x,0,x+240/n,0);gr.addColorStop(0,'#ffffff66');gr.addColorStop(.4,'#ffffff88');gr.addColorStop(.8,'#465e6544');gr.addColorStop(1,'#ffffff44');g.fillStyle=gr;g.fillRect(x,0,240/n,144)}}else if(['frost','sand','hammer'].includes(e.pattern)){let seed=71;for(let i=0;i<3500;i++){seed=(seed*16807)%2147483647;const x=seed%240;seed=(seed*16807)%2147483647;const y=seed%144;g.fillStyle=i%2?'#ffffff35':'#61757122';g.fillRect(x,y,e.pattern==='hammer'?4:1,e.pattern==='hammer'?4:1)}}return c.toDataURL('image/png')}
function normalGlass(e){const c=cv(256,256),g=c.getContext('2d'),d=g.createImageData(256,256),n=e.pattern==='flute'?8:20;for(let y=0;y<256;y++)for(let x=0;x<256;x++){let dx=0,dy=0;if(e.pattern==='flute'||e.pattern==='reed'){dx=.9*Math.sin(x/256*Math.PI*2*n)}else if(e.pattern==='hammer'){dx=.22*Math.sin(x*.18+Math.sin(y*.15)*2);dy=.22*Math.sin(y*.21+Math.sin(x*.13)*2)}else if(e.pattern==='sand'||e.pattern==='frost'){dx=.10*Math.sin(x*12.9898+y*78.233);dy=.10*Math.cos(x*78.233+y*12.9898)}const l=Math.hypot(dx,dy,1),p=(y*256+x)*4;d.data[p]=127.5+127.5*dx/l;d.data[p+1]=127.5+127.5*dy/l;d.data[p+2]=127.5+127.5/l;d.data[p+3]=255}g.putImageData(d,0,0);return c.toDataURL('image/png')}
async function woodMaps(e){const im=await img(e.src),w=Math.min(2048,im.width),h=Math.round(im.height*w/im.width),c=cv(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);const map=c.toDataURL('image/png'),a=g.getImageData(0,0,w,h).data,l=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=(.2126*a[4*i]+.7152*a[4*i+1]+.0722*a[4*i+2])/255;const at=(x,y)=>l[((y+h)%h)*w+(x+w)%w],cl=v=>Math.max(0,Math.min(1,v));const maps={map};for(const k of ['normalMap','bumpMap','heightMap','roughnessMap','aoMap','specularIntensityMap','metalnessMap']){const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=at(x,y),near=(at(x-3,y)+at(x+3,y)+at(x,y-3)+at(x,y+3))*.25,detail=v-near,dx=(at(x+1,y)-at(x-1,y))*2.4,dy=(at(x,y+1)-at(x,y-1))*2.4,n=Math.hypot(dx,dy,1);if(k==='normalMap'){d.data[i]=127.5-127.5*dx/n;d.data[i+1]=127.5+127.5*dy/n;d.data[i+2]=127.5+127.5/n;d.data[i+3]=255;continue}let q=k==='bumpMap'?cl(.5+detail*2):k==='heightMap'?cl(.5+detail*2.8):k==='roughnessMap'?cl(.88-detail*.8):k==='aoMap'?cl(1+Math.min(0,detail)*1.5):k==='specularIntensityMap'?cl(.8+detail*.7):0;d.data[i]=d.data[i+1]=d.data[i+2]=k==='specularIntensityMap'?255:255*q;d.data[i+3]=k==='specularIntensityMap'?255*q:255}g.putImageData(d,0,0);maps[k]=c.toDataURL('image/png')}return maps}
async function record(id){const e=entries.find(x=>x.id===id);if(!e)throw Error('Материал не найден');if(!cache.has(id))cache.set(id,(async()=>{const maps=e.wallPattern?wallMaps(e):['Ткань','Кожа'].includes(e.category)?textileMaps(e):e.category==='Металл'?metalMaps(e):e.src?await woodMaps(e):['flute','reed','hammer','frost','sand'].includes(e.pattern)?{normalMap:normalGlass(e)}:{};return {...e,...(e.category==='Металл'?metalFinish(e,e.finish):{}),maps,published:true,repeatX:1,repeatY:1,rotation:0,specularIntensity:e.specularIntensity??1,metalness:e.metalness||0,ior:e.ior||1.48,clearcoat:e.clearcoat||0,clearcoatRoughness:e.clearcoatRoughness||.3}})().catch(err=>{cache.delete(id);throw err}));const r=await cache.get(id);return {...r,maps:{...r.maps}}}
// Approximate glass absorption in metres, plus the exposed cut edge tint for slab previews.
function glassOptics(e){
 const types={
 'forma-glass-clear':{edge:'#547e6e',absorption:'#c5e2d6',distance:.09,edgePass:.82},
 'forma-glass-lowiron':{edge:'#a5bcb5',absorption:'#f3fffb',distance:.45,edgePass:.95},
 'forma-glass-frost':{edge:'#779e8b',absorption:'#d4e5db',distance:.09,edgePass:.78},
 'forma-glass-sand':{edge:'#729483',absorption:'#cddfd5',distance:.08,edgePass:.72},
 'forma-glass-smoke':{edge:'#343b3e',absorption:'#939ca1',distance:.035,edgePass:.68},
 'forma-glass-bronze':{edge:'#63503d',absorption:'#c4a17e',distance:.04,edgePass:.72},
 'forma-glass-fluted':{edge:'#668b7c',absorption:'#c9e3d8',distance:.09,edgePass:.80},
 'forma-glass-reed':{edge:'#668b7c',absorption:'#cde4d9',distance:.09,edgePass:.80},
 'forma-glass-hammer':{edge:'#668b7c',absorption:'#cde4d9',distance:.09,edgePass:.80},
 'forma-glass-mirror':{edge:'#4d5d56',absorption:'#d6e2dc',distance:.09,edgePass:0}};
 return types[e.id]||{edge:'#709387',absorption:e.color||'#d4e9dd',distance:.12,edgePass:.85};
}
window.FormaMaterialPresets={entries,thumb,record,glassOptics,metalFinish};
})();