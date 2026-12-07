/* Tileable procedural PBR generator. Runs locally, no remote AI. */
export const families={
 wood:{category:'Дерево',name:'Дуб натуральный',color:'#bd9d78',roughness:.72,anisotropy:.18,normal:.8,clearcoat:.08},
 stone:{category:'Камень',name:'Натуральный камень',color:'#c5bdb0',roughness:.48,normal:.65,clearcoat:.08},
 plaster:{category:'Штукатурка',name:'Минеральная штукатурка',color:'#d8d4c9',roughness:.91,normal:.7},
 metal:{category:'Металл',name:'Шлифованный металл',color:'#9c9c95',roughness:.35,metalness:1,anisotropy:.7,normal:.25},
 textile:{category:'Ткань',name:'Лён натуральный',color:'#c8bca7',roughness:.96,sheen:.65,normal:.7},
 glass:{category:'Стекло',name:'Стекло',color:'#ffffff',roughness:.06,normal:.15,ior:1.52,transmission:1,thickness:.008},
 paint:{category:'Краска',name:'Интерьерная краска',color:'#d2d0c9',roughness:.84,normal:.25},
 plastic:{category:'Пластик',name:'Матовый пластик',color:'#b0b0a8',roughness:.45,normal:.3},
 carpet:{category:'Ковры',name:'Ковёр',color:'#b5ab98',roughness:.97,normal:1,sheen:.6},
 rock:{category:'Скалы',name:'Рельефная скала',color:'#8a867f',roughness:.94,normal:1.3},
 leather:{category:'Кожа',name:'Натуральная кожа',color:'#8c664e',roughness:.58,normal:.7},
 tile:{category:'Плитка',name:'Керамическая плитка',color:'#c8bdb0',roughness:.45,normal:.6,clearcoat:.12}
};
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
export function interpret(prompt,previous={}){
 const p=prompt.toLowerCase().replace(/ё/g,'е'),has=r=>r.test(p);
 const rules=[
 ['carpet',/ковер|ковр|ковролин|циновк|шегги|carpet|rug/],
 ['rock',/скал|рваный камень|каменная стена|rock/],
 ['glass',/стекл|зеркал|триплекс|витраж|glass|mirror/],
 ['leather',/кож[аиуы]|кожан|экокож|дерматин|нубук|leather/],
 ['textile',/ткан|лен|льня|бархат|велюр|плюш|микрофибр|замш|шенилл|шенил|шерст|хлоп|рогож|портьер|штор|тюл|вуал|букле|шелк|атлас|гобелен|жаккард|флок|фетр|войлок|вискоз|полиэстер|текстил|канвас|деним|парусин|textile|fabric|velvet|linen|plush/],
 ['tile',/плит|керами|керамогранит|кафел|мозаик|терраццо|глазур|фарфор|фаянс|кирпич|клинкер|tile|ceramic|brick/],
 ['stone',/мрамор|камень|камен|травертин|гранит|сланец|оникс|кварц|базальт|песчаник|известняк|агат|доломит|малахит|лабрадорит|кориан|stone|marble|granite/],
 ['wood',/дерев|дуб|ясен|орех|листвен|клен|сосн|берез|бук(?:ов|\s|$)|тик|венге|палисандр|кедр|ольх|махагон|шпон|ламинат|паркет|фанер|мдф|дсп|пробк|бамбук|ротанг|wood|oak|walnut/],
 ['metal',/металл|латун|бронз|сталь|мед[ьи]|алюмин|титан|хром|никел|желез|чугун|цинк|серебр|золот|нержав|metal|steel|brass|chrome/],
 ['plastic',/пластик|акрил|поликарбонат|силикон|резин|каучук|пвх|полимер|линолеум|винил|эпоксид|смол|бакелит|тефлон|полипропилен|plastic|rubber/],
 ['plaster',/бетон|штукатур|цемент|гипс|микроцемент|известков|шпаклев|шпатлев|plaster|concrete/],
 ['paint',/краск|окрашенн|эмаль|paint/]
 ];
 const family=rules.find(([k,re])=>has(re))?.[0]||null;
 if(!family)return null;
 const f=families[family],v={family,color:f.color,grain:55,knots:family==='wood'?16:0,relief:35,variation:35,veins:35,patina:0,seed:Math.floor(Math.random()*2147483646)+1,roughness:f.roughness};
 if(has(/светл|бел[ыёеаяо]|белен|белён|молоч|white/))v.color=family==='wood'?'#d4c5ab':'#e4e1d9';
 if(has(/т[её]мн|копч[её]н|ч[её]рн|графит|dark/))v.color=family==='wood'?'#6e5140':'#4c4d4a';
 if(has(/орех/))v.color='#82624b';if(has(/вотан/))v.color='#b79466';if(has(/галифакс/))v.color='#a98963';
 if(has(/латун|золот/))v.color='#b5a06c';if(has(/бронз/))v.color='#94734f';if(has(/мед[ьи]/))v.color='#b57e66';if(has(/сер[ыоеая]|gray|grey/))v.color='#8d8e8d';if(has(/беж|песочн/))v.color='#bfb19b';if(has(/олив/))v.color='#69705a';if(has(/син[ийеюя]|индиго/))v.color='#405779';if(has(/бордо|бордов/))v.color='#713c42';if(has(/графит|антрацит/))v.color='#303337';else if(has(/черн/))v.color='#242527';
 const hex=p.match(/#[0-9a-f]{6}\b/i);if(hex)v.color=hex[0];
 if(has(/без суч|минимум суч|минимальн.*суч|мало суч/))v.knots=0;else if(has(/много суч|сучковат/))v.knots=72;
 if(has(/мелк|тонк|деликат/))v.grain=78;if(has(/крупн|груб/))v.grain=25;
 if(has(/сильн.*рельеф|глубок|груб|порист/))v.relief=75;if(has(/гладк|слаб.*рельеф/))v.relief=12;
 if(has(/матов/))v.roughness=.9;if(has(/полир|глянц|лак/))v.roughness=.22;if(has(/масл|сатин/))v.roughness=has(/матов/)? .82:.64;
 if(has(/патин|окисл|состар/))v.patina=55;if(has(/без прожил/))v.veins=0;else if(has(/прожил/))v.veins=75;
 if(has(/однород|спокой|нейтрал/))v.variation=15;else if(has(/неоднород|пестр|пёстр/))v.variation=65;
 if(family==='stone'){
  v.stoneType=has(/травертин/)?'travertine':has(/гранит/)?'granite':has(/сланец|базальт/)?'slate':has(/известняк/)?'limestone':has(/оникс/)?'onyx':'marble';
  if(has(/каррар|calacatta|калакат/))v.color='#e7e4dd';
  if(has(/эмперадор|empera/))v.color='#776455';
  if(has(/неро|nero/))v.color='#333335';
  if(v.stoneType==='travertine'){if(!has(/#[0-9a-f]{6}|темн|светл|бел|сер|беж/))v.color='#c6b49b';v.relief=has(/полир/)?12:54;v.roughness=has(/полир/)? .27:.79}
  if(v.stoneType==='granite'){v.grain=68;v.relief=has(/полир/)?10:42;v.roughness=has(/полир/)? .23:.75}
  if(v.stoneType==='slate'){v.relief=65;v.roughness=.88;v.grain=42}
  if(v.stoneType==='limestone'){v.relief=35;v.roughness=.85;v.veins=8}
  if(v.stoneType==='marble'||v.stoneType==='onyx'){v.relief=has(/матов/)?24:9;v.roughness=has(/матов/)? .66:.28}
 }
 if(family==='textile'){
  v.weave=has(/рогож|гобелен|жаккард/)?'basket':has(/плюш|шенилл/)?'plush':has(/бархат|велюр|замш/)?'velvet':has(/тюл|вуал/)?'sheer':has(/букле/)?'boucle':'linen';
  v.grain=v.weave==='basket'?38:v.weave==='sheer'?80:v.grain;
  v.relief=v.weave==='basket'?68:v.weave==='plush'?68:v.weave==='velvet'?22:v.weave==='sheer'?22:45;
  v.roughness=has(/глянц|шелк/)? .45:.88;
  v.fabricPass=v.weave==='sheer'?.68:has(/портьер|штор/)? .12:.03;
 }else if(family==='glass'){v.relief=has(/рифлен|рифл/)?70:0;v.roughness=has(/матов|мороз/)? .48:.06;v.glassPass=has(/зеркал/)?0:1}
 else if(family==='rock'){v.relief=90;v.grain=20}
 else if(family==='paint'){v.relief=12}
 return v;
}
function hash(x,y,seed){let n=Math.imul(x,374761393)^Math.imul(y,668265263)^seed;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function noise(u,v,nx,ny,seed){let x=u*nx,y=v*ny,ix=Math.floor(x),iy=Math.floor(y),a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);const h=(i,j)=>hash((i%nx+nx)%nx,(j%ny+ny)%ny,seed);return mix(mix(h(ix,iy),h(ix+1,iy),a),mix(h(ix,iy+1),h(ix+1,iy+1),a),b)}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function generate(cfg,size=512){
 const N=size,base=rgb(cfg.color),s=cfg.seed|0,g=clamp(cfg.grain/100),r=clamp(cfg.relief/100),vr=clamp(cfg.variation/100),kn=clamp(cfg.knots/100),ve=clamp(cfg.veins/100),pt=clamp(cfg.patina/100);
 const height=new Float32Array(N*N),rough=new Float32Array(N*N),ao=new Float32Array(N*N),albedo=new Uint8ClampedArray(N*N*4);
 const knots=Array.from({length:Math.round(kn*9)},(_,i)=>[hash(i,11,s),hash(i,15,s),.025+hash(i,22,s)*.025]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,i=y*N+x,k=i*4,low=noise(u,v,5,5,s),fine=noise(u,v,Math.round(35+g*80),Math.round(35+g*80),s+7),micro=hash(x,y,s+17)-.5;
  let h=.5,t=0,q=cfg.roughness,oc=1,pat=0;
  if(cfg.family==='wood'){
   let warp=noise(u,v,3,7,s+12)*.06+noise(u,v,7,15,s+45)*.013,core=0;
   for(const [a,b,z] of knots){let dx=Math.abs(u-a),dy=Math.abs(v-b);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);const d=Math.hypot(dx*.32,dy);const w=Math.exp(-((d/z)**2));warp+=w*z*.85;core=Math.max(core,w)}
   const freq=Math.round(30+g*90),wave=.5+.5*Math.sin(TAU*(v*freq+warp*freq)),fib=noise(u,v,6,Math.round(90+g*130),s+1),pores=noise(u,v,23,Math.round(100+g*150),s+4),pore=Math.pow(1-pores,8);
   h=.52+(.5-wave)*.06+(fib-.5)*.16-pore*.22-core*.1;t=(wave-.5)*.10+(fib-.5)*.17+(low-.5)*.18-pore*.13-core*.24;q+=pore*.16+(fib-.5)*.13;oc=1-pore*.16;
  }else if(cfg.family==='stone'){
   const kind=cfg.stoneType||'marble';
   if(kind==='travertine'){
    const layer=.65*Math.sin(TAU*(v*7+noise(u,v,3,9,s+8)*.6))+.35*Math.sin(TAU*(v*23+noise(u,v,5,11,s+29)*.45)), pores=noise(u,v,Math.round(45+g*60),Math.round(80+g*85),s+23), poreMask=noise(u,v,12,33,s+97), pit=Math.pow(clamp((.58-pores)*2.7),2.2)*(.4+.6*poreMask);
    h=.52+layer*.045+(fine-.5)*.075-pit*.65;t=layer*.085+(low-.5)*.19-pit*.38;q+=pit*.28;oc=1-pit*.64;
   }else if(kind==='granite'){
    const a=noise(u,v,Math.round(35+g*100),Math.round(35+g*100),s+24),b=noise(u,v,Math.round(55+g*100),Math.round(55+g*100),s+54);
    const fleck=a>.64?.42:a<.35?-.50:0;h=.5+fleck*.16+(b-.5)*.17;t=fleck*.66+(b-.5)*.22+(low-.5)*.10;q+=Math.abs(fleck)*.14;oc=1-Math.max(0,-fleck)*.15;
   }else if(kind==='slate'){
    const plane=noise(u,v,9,13,s+41),step=Math.floor(plane*7)/7,cleft=noise(u,v,25,35,s+87);
    h=.5+(step-.5)*.55+(cleft-.5)*.14;t=(step-.5)*.4+(fine-.5)*.12;q+=(cleft-.5)*.15;oc=.82+plane*.18;
   }else if(kind==='limestone'){
    const pit=Math.pow(1-fine,5);h=.5+(low-.5)*.12+(fine-.5)*.18-pit*.36;t=(low-.5)*.17+(fine-.5)*.08-pit*.16;q+=pit*.2;oc=1-pit*.38;
   }else{
    const warp=noise(u,v,3,4,s+8)*.85+noise(u,v,7,9,s+13)*.28+noise(u,v,17,19,s+99)*.065, phase=TAU*(u+v*2+warp),z=Math.abs(Math.sin(phase)),branch=Math.abs(Math.sin(phase*2+noise(u,v,5,7,s+91)*2.2)), mask=.25+.75*noise(u,v,4,6,s+31),vein=(Math.exp(-z*(18+12*fine))*.83+Math.exp(-branch*55)*.17*mask)*ve,cloud=Math.exp(-z*3.5)*ve;
    h=.5+(low-.5)*.045+(fine-.5)*.035-vein*.025;t=(low-.5)*.16+(fine-.5)*.045-vein*.60-cloud*.10;q+=vein*.10;oc=1-vein*.025;
   }
  }else if(cfg.family==='plaster'){
   const p=Math.pow(1-fine,6);h=.5+(low-.5)*.14+(fine-.5)*.26-p*.26;t=(low-.5)*.18+(fine-.5)*.08-p*.12;q+=p*.11;oc=1-p*.25;
  }else if(cfg.family==='metal'){
   const brush=noise(u,v,3,Math.round(65+g*160),s+11);pat=Math.max(0,(low-.35)*pt*1.8);h=.5+(brush-.5)*.12;t=(brush-.5)*.10+(low-.5)*.06-pat*.24;q+=pat*.38+(brush-.5)*.12;
   }else if(cfg.family==='textile'||cfg.family==='carpet'){
   const basket=cfg.weave==='basket',plush=cfg.weave==='plush',velvet=cfg.weave==='velvet',n=2*Math.round((basket?18+g*42:34+g*84)/2),ux=u*n,vy=v*n;
   const px=ux-Math.floor(ux),py=vy-Math.floor(vy),warp=Math.pow(Math.sin(Math.PI*px),.65),weft=Math.pow(Math.sin(Math.PI*py),.65);
   const parity=(Math.floor(ux/(basket?2:1))+Math.floor(vy/(basket?2:1)))%2;
   const yarn=parity?weft*(.76+.24*warp):warp*(.76+.24*weft),gap=Math.min(warp,weft),fiber=noise(u,v,n*3,n*5,s+52);
   if(plush){const pile=noise(u,v,48,70,s+81),nap=noise(u,v,22,65,s+89);h=.45+(pile-.5)*.25+(fiber-.5)*.16;t=(nap-.5)*.26+(pile-.5)*.10+(fiber-.5)*.10;oc=.9+pile*.1}
   else if(velvet){h=.5+(fine-.5)*.11;t=(low-.5)*.12+(fine-.5)*.06;oc=.98}
   else if(cfg.family==='carpet'){h=.4+fine*.36+fiber*.14;t=(fine-.5)*.20+(low-.5)*.14;oc=.8+fine*.2}
   else{h=.28+yarn*.48+fiber*.07;t=(yarn-.65)*.36+(fiber-.5)*.14+(low-.5)*.13;oc=.72+gap*.28}
   q+=.015+(fiber-.5)*.08;
  }else if(cfg.family==='rock'){const crag=noise(u,v,9,11,s+73),crack=Math.pow(1-Math.abs(2*crag-1),12);h=.45+(low-.5)*.46+(crag-.5)*.32-crack*.19;t=(low-.5)*.28+(crag-.5)*.20-crack*.16;oc=1-crack*.35}
  else if(cfg.family==='leather'){const grain=noise(u,v,75,92,s+3);h=.5+(grain-.5)*.26;t=(grain-.5)*.12+(low-.5)*.16;oc=.88+grain*.12}
  else if(cfg.family==='paint'||cfg.family==='plastic'){h=.5+(fine-.5)*.12;t=(fine-.5)*.035+(low-.5)*.025}
  else if(cfg.family==='glass'){h=.5+Math.sin(TAU*u*12)*.25;t=0}
  else{
   const gx=Math.min(u,1-u),gy=Math.min(v,1-v),joint=1-clamp(Math.min(gx,gy)/.013);h=.55-joint*.42+(fine-.5)*.07;t=(low-.5)*.13-joint*.20;q+=joint*.38;oc=1-joint*.3;
  }
  height[i]=clamp(.5+(h-.5)*r*1.8+micro*.008*r);rough[i]=clamp(.88+(q-cfg.roughness)*1.7,.35,1);ao[i]=clamp(1-(1-oc)*r);
  for(let c=0;c<3;c++)albedo[k+c]=clamp(base[c]*(1+t*(.35+vr*1.4))+micro*2,0,255)*(1-pat*.3)+(c===1?125:75)*pat*.3;
  albedo[k+3]=255;
 }
 const output={map:albedo},at=(x,y)=>height[((y+N)%N)*N+(x+N)%N];
 for(const k of ['normalMap','roughnessMap','bumpMap','heightMap','aoMap']){
  const a=new Uint8ClampedArray(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,j=i*4;if(k==='normalMap'){let strength=2.6*N/512,dx=(at(x+1,y)-at(x-1,y))*strength,dy=(at(x,y+1)-at(x,y-1))*strength,n=Math.hypot(dx,dy,1);a[j]=127.5-127.5*dx/n;a[j+1]=127.5+127.5*dy/n;a[j+2]=127.5+127.5/n}else{const v=k==='roughnessMap'?rough[i]:k==='heightMap'?height[i]:k==='bumpMap'?clamp(.5+(height[i]-.5)*.55+(height[i]-(at(x-2,y)+at(x+2,y)+at(x,y-2)+at(x,y+2))*.25)*1.5):ao[i];a[j]=a[j+1]=a[j+2]=v*255}a[j+3]=255}output[k]=a;
 }
 return output;
}

if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){self.onmessage=({data:{id,cfg,size}})=>{try{const maps=generate(cfg,size);self.postMessage({id,maps},Object.values(maps).map(a=>a.buffer))}catch(e){self.postMessage({id,error:String(e.message||e)})}}}
