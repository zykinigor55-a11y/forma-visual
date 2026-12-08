/* FORMA BOTANICAL V4: independent procedural geometry, metres, Y up. */
export const VASES=[
 ['clear','Цилиндр · прозрачное стекло',.135,.29,'glass',[[.064,0],[.067,.01],[.067,.28],[.066,.29]]],
 ['smoke','Дымчатый ребристый',.17,.30,'smoke',[[.07,0],[.085,.045],[.082,.23],[.066,.30]],24],
 ['ivory','Органическая керамика',.20,.31,'ivory',[[.065,0],[.10,.08],[.095,.16],[.057,.24],[.039,.31]]],
 ['stone','Травертин · колонна',.15,.28,'stone',[[.075,0],[.075,.28]]],
 ['black','Графит · амфора',.22,.34,'black',[[.064,0],[.11,.12],[.095,.23],[.045,.29],[.045,.34]]],
 ['bottle','Стекло · бутылка',.17,.34,'glass',[[.072,0],[.085,.035],[.083,.19],[.036,.27],[.028,.34]]],
 ['sand','Песочная ребристая',.21,.27,'sand',[[.08,0],[.105,.075],[.09,.22],[.055,.27]],36],
 ['bowl','Икебана · чаша',.26,.105,'black',[[.075,0],[.10,.025],[.13,.09],[.13,.105]]],
 ['white','Белый скульптурный',.18,.38,'ivory',[[.06,0],[.09,.1],[.055,.22],[.075,.32],[.052,.38]]],
 ['amber','Янтарное стекло',.19,.25,'amber',[[.07,0],[.095,.06],[.09,.17],[.065,.25]]]
];
export const POTS=[
 ['concrete','Архитектурный бетон',.37,.39,'stone',[[.16,0],[.185,.39]]],
 ['graphite','Графит · округлое',.43,.39,'black',[[.14,0],[.205,.07],[.215,.20],[.18,.39]]],
 ['ribbed','Рельефная керамика',.38,.36,'sand',[[.15,0],[.19,.08],[.19,.36]],48],
 ['taper','Белое коническое',.34,.34,'ivory',[[.115,0],[.17,.34]]],
 ['low','Низкое каменное',.47,.25,'stone',[[.16,0],[.235,.06],[.235,.25]]]
];
export const DRY_EXTRA=[["pampasWhite","Пампас · белый"],["pampasBlack","Пампас · чёрный"],["pampasMono","Пампас · чёрно-белый"],["lagurus","Лагурус · зайчьи хвостики"],["eucalyptus","Эвкалипт · стабилизированный"],["dryMix","Сухоцветы · бежевый микс"],["dryTerracotta","Сухоцветы · терракота"],["blackReeds","Чёрные декоративные ветви"]];
export const PALETTES=[['auto','Исходный цвет'],['natural','Натуральный бежевый'],['white','Молочно-белый'],['black','Чёрный'],['mono','Чёрно-белый'],['olive','Серо-оливковый'],['terracotta','Терракотовый']];
export const FLOWERS=[['empty','Без наполнения'],['tulip','Белые тюльпаны'],['calla','Каллы и эвкалипт'],['hydrangea','Гортензии'],['peony','Пионы'],['pampas','Пампасная трава'],['lunaria','Лунария'],['olive','Оливковые ветви'],['branches','Скульптурные ветви'],['cotton','Хлопок'],['ikebana','Икебана'],...DRY_EXTRA];
export const PLANTS=[['empty','Без растения'],['strelitzia','Стрелиция Николая'],['ficus','Фикус лирата'],['oliveTree','Оливковое дерево'],['monstera','Монстера'],['zz','Замиокулькас'],['pampas','Высокий пампас · натуральный'],...DRY_EXTRA.filter(x=>['pampasWhite','pampasBlack','pampasMono','eucalyptus','dryMix','dryTerracotta','blackReeds'].includes(x[0]))];
const PI=Math.PI,TAU=PI*2;
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export function createBotanical(T,opts={}){
 const type=opts.type==='pot'?'pot':'vase',defs=type==='pot'?POTS:VASES,d=defs.find(x=>x[0]===opts.vessel)||defs[0];
 const fill=opts.fill??(type==='pot'?'strelitzia':'tulip'),density=Math.max(.45,Math.min(1.6,+opts.density||1)),scale=Math.max(.55,Math.min(1.65,+opts.plantScale||1)),lod=opts.lod==='low',R=rng((+opts.seed||17)>>>0);
 const dryFill=['pampas','pampasWhite','pampasBlack','pampasMono','lagurus','lunaria','eucalyptus','dryMix','dryTerracotta','blackReeds','branches','cotton','olive'].includes(fill);
 const palette=opts.palette&&opts.palette!=='auto'?opts.palette:({pampasWhite:'white',pampasBlack:'black',pampasMono:'mono',blackReeds:'black',dryTerracotta:'terracotta',eucalyptus:'olive',olive:'olive'}[fill]||'natural');
 const spreadFactor=Math.max(.65,Math.min(1.45,+opts.spread||1));
 const root=new T.Group(),vessel=new T.Group(),botany=new T.Group();root.name='FORMA_BOTANICAL';vessel.name='VESSEL';botany.name='BOTANICAL';root.add(vessel,botany);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),range=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
 const mat=(color,roughness=.7,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
 const greens=[0x354829,0x42552f,0x52663a,0x304226,0x5d7041].map(c=>new T.MeshPhysicalMaterial({color:c,roughness:.48,clearcoat:.10,clearcoatRoughness:.5,side:T.DoubleSide}));
 const silver=[0x819078,0x71816c,0x9ca48b].map(c=>mat(c,.76,{side:T.DoubleSide}));
 const stemMat=mat(0x68744c,.76),veinMat=mat(0x8c9864,.75),wood=mat(0x6e5540,.91),wood2=mat(0x8a6e53,.88),dry=mat(0xb7a180,.86),dryLight=mat(0xd0bea1,.88,{side:T.DoubleSide}),dryDark=mat(0x927c60,.91);
 const petals=[0xf1eee2,0xe8e5d7,0xf5f0e5,0xe6ded0].map(c=>mat(c,.57,{side:T.DoubleSide})),pink=[0xe9d2cf,0xd9b7b3,0xf1dfd7].map(c=>mat(c,.61,{side:T.DoubleSide})),centerMat=mat(0xc8b36c,.8),dark=mat(0x46382b,.97),red=mat(0xa34b41,.56,{side:T.DoubleSide});
 // Thin foliage: additional transmitted diffuse lighting, using the existing shadowed direct-light colour.
 function thinLeaf(m,strength=.28){
  m.userData.formaThinLeaf=true;m.userData.formaLeafTransmission=strength;
  const previous=m.onBeforeCompile;
  m.onBeforeCompile=function(shader,renderer){previous?.call(this,shader,renderer);
   const chunk=T.ShaderChunk.lights_fragment_begin;
   if(!chunk||!shader.fragmentShader.includes('#include <lights_fragment_begin>'))return;
   const pattern=/RE_Direct\s*\(\s*directLight\s*,/g;
   if(!pattern.test(chunk))return;pattern.lastIndex=0;
   const patched=chunk.replace(pattern,`reflectedLight.directDiffuse += diffuseColor.rgb * directLight.color * (${strength.toFixed(3)} * max(0.0, -dot(geometryNormal, directLight.direction))) * 0.318309886;\nRE_Direct( directLight,`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',patched);
  };
  m.customProgramCacheKey=()=> 'forma-leaf-v3-'+strength.toFixed(3);return m;
 }
 greens.forEach(m=>thinLeaf(m,.32));silver.forEach(m=>thinLeaf(m,.22));petals.forEach(m=>thinLeaf(m,.24));pink.forEach(m=>thinLeaf(m,.22));
 const sphere=new T.SphereGeometry(1,lod?7:12,lod?5:8);
 function mesh(parent,g,m){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 function ell(parent,p,s,m){const o=mesh(parent,sphere,m);o.position.copy(p);o.scale.set(...s);return o}
 function tube(parent,ps,r,m,segments=12){const c=new T.CatmullRomCurve3(ps);return mesh(parent,new T.TubeGeometry(c,lod?Math.max(4,segments>>1):segments,r,lod?5:7,false),m)}
 // Curved, cupped, tapered leaf/petal surface with an actual shaped silhouette.
 function blade(parent,base,dir,len,w,m,opt={}){
  const axis=dir.clone().normalize(),normal=(opt.normal||V(0,1,0)).clone();
  let right=new T.Vector3().crossVectors(axis,normal);if(right.lengthSq()<.001)right.crossVectors(axis,V(1,0,0));right.normalize();const up=new T.Vector3().crossVectors(right,axis).normalize();
  const N=opt.split?(lod?48:76):(lod?24:40),M=lod?12:20,pos=[],uv=[],idx=[],spine=[],cols=[];
  const leaf=!!m.userData.formaThinLeaf,phase=R()*TAU,notches=[[],[]],mon=opt.split==='monstera';
  if(opt.split)for(let side=0;side<2;side++){
   const count=mon?Math.floor(range(4,7)):Math.floor(range(1,4));
   for(let j=0;j<count;j++)notches[side].push({t:.19+(j+.35+R()*.30)/count*.64,span:range(.018,.035),depth:mon?range(.58,.87):range(.26,.64)});
  }
  function widthAt(t,sign){
   const outline=Math.pow(Math.sin(PI*t),opt.shape||.73)*(1+(opt.lobes||0)*Math.cos(TAU*2.7*t));
   let cut=0;for(const n of notches[sign>0?1:0]){const x=Math.abs(t-n.t)/n.span;if(x<1)cut=Math.max(cut,n.depth*Math.pow(Math.cos(x*PI*.5),2));}
   return Math.max(0,outline*(1-cut)*(1+.035*Math.sin(t*TAU*5+phase+sign)));
  }
  function point(t,u){const shape=widthAt(t,u),edge=w*.5*shape*u;return base.clone().addScaledVector(axis,len*t).addScaledVector(up,len*((opt.arch??.16)*Math.sin(PI*t)-(leaf?.10:0)*t*t)).addScaledVector(right,edge).addScaledVector(up,w*(opt.cup??.12)*u*u*shape+len*(opt.wave||0)*Math.sin(t*PI*5+phase)*Math.abs(u));}
  for(let i=0;i<=N;i++){const t=i/N;spine.push(point(t,0));for(let j=0;j<=M;j++){const u=2*j/M-1,q=point(t,u);pos.push(...q.toArray());uv.push(j/M,t);
   if(leaf){const au=Math.abs(u),mid=Math.exp(-au*au*150),v=Math.abs(Math.sin((t-.18*au)*PI*11)),v2=Math.exp(-v*v*60)*.11;const variation=.94+.055*Math.sin(t*26+u*7+phase)+.028*Math.cos(t*91+u*23);cols.push(variation+mid*.19+v2,variation+mid*.14+v2,variation-mid*.12-v2*.35);}
  }}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(leaf){g.setAttribute('color',new T.Float32BufferAttribute(cols,3));m.vertexColors=true;}g.setIndex(idx);g.computeVertexNormals();mesh(parent,g,m);
  if(opt.veins){tube(parent,spine.filter((_,i)=>i%Math.max(1,Math.floor(N/6))===0),Math.max(.00035,w*.005),veinMat,9);if(w>.08){for(let k=1;k<=(lod?5:8);k++){const t=k/(lod?7:10);for(const sign of [-1,1])tube(parent,[point(t,0),point(t+.035,sign*.40),point(Math.min(.97,t+.085),sign*.80)],Math.max(.00015,w*.0017),veinMat,5);}}}
 }
 const [,label,width,h,finish,profile,ribs]=d,wall=type==='pot'?.009:(['glass','smoke','amber'].includes(finish)?.003:.006),radius=profile.at(-1)[0],inner=Math.max(.008,radius-wall);
 const raw=profile.map(([x,y])=>new T.Vector2(x,y));
 const samples=[];for(let i=0;i<raw.length-1;i++){const a=raw[i],b=raw[i+1];for(let j=0;j<8;j++){const t=j/8,s=t*t*(3-2*t);samples.push(new T.Vector2(a.x+(b.x-a.x)*s,a.y+(b.y-a.y)*t));}}samples.push(raw.at(-1));
 const loop=[new T.Vector2(0,0),...samples,...samples.slice().reverse().map(p=>new T.Vector2(Math.max(.004,p.x-wall),Math.max(wall,p.y))),new T.Vector2(0,wall)];
 let vm;const glass=['glass','smoke','amber'].includes(finish);
 if(glass)vm=new T.MeshPhysicalMaterial({color:finish==='smoke'?0xa9a29a:finish==='amber'?0xc39256:0xffffff,roughness:.08,transmission:1,thickness:wall*2,ior:1.48,metalness:0,side:T.DoubleSide});
 else vm=mat({ivory:0xd9d3c7,stone:0xb6a48b,black:0x333333,sand:0xb4a38c}[finish],finish==='black'?.57:.83);
 const vg=new T.LatheGeometry(loop,lod?96:160);
 if(ribs){const p=vg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),f=1+.022*Math.cos(ribs*a);p.setXYZ(i,x*f,p.getY(i),z*f)}p.needsUpdate=true;vg.computeVertexNormals();}
 if(!glass){const p=vg.attributes.position,col=[];const base=new T.Color(vm.color);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let n=finish==='stone'?1+.065*Math.sin(y*135+x*16)+.035*Math.sin(x*193+z*109+y*57):1+.012*Math.sin(x*170+y*220+z*180);col.push(base.r*n,base.g*n,base.b*n)}vg.setAttribute('color',new T.Float32BufferAttribute(col,3));vm.color.set(0xffffff);vm.vertexColors=true;}
 mesh(vessel,vg,vm);

 // V2: botanical surfaces in geometry and colour, independent of lighting.
 const barkMat=mat(0xffffff,.91,{vertexColors:true});
 const leafMat=thinLeaf(new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:.48,metalness:0,clearcoat:.13,clearcoatRoughness:.44,side:T.DoubleSide}),.28);
 function taperBark(points,r0,r1,steps=32){
  const curve=new T.CatmullRomCurve3(points),N=lod?Math.max(12,steps>>1):steps,M=lod?12:22;
  const frames=curve.computeFrenetFrames(N,false),pos=[],cols=[],uv=[],idx=[];
  const base=new T.Color(0x75634e),light=new T.Color(0x9a8871),darkB=new T.Color(0x504638);
  const phase=R()*TAU;
  for(let i=0;i<=N;i++){const t=i/N,c=curve.getPointAt(t),r=r1+(r0-r1)*Math.pow(1-t,1.08);for(let j=0;j<=M;j++){
    const a=TAU*j/M,groove=Math.sin(a*7+Math.sin(t*7+phase)*1.3),grain=Math.sin(a*13+t*21+phase),flare=1+.22*Math.exp(-t*14);
    const rr=r*flare*(1+.075*groove+.038*grain+.024*Math.sin(t*83+a*3));
    const q=c.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr);pos.push(...q.toArray());uv.push(j/M,t);
    const c0=base.clone().lerp(groove<0?darkB:light,Math.abs(groove)*.29+Math.abs(grain)*.12);c0.multiplyScalar(.93+.07*Math.sin(t*29+a*4));cols.push(c0.r,c0.g,c0.b);
  }}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(botany,g,barkMat);
  return curve;
 }
 function ficusLeaf(base,dir,len,w,normal,maturity){
  const axis=dir.clone().normalize(),right=new T.Vector3().crossVectors(axis,normal).normalize(),up=new T.Vector3().crossVectors(right,axis).normalize();
  const N=lod?24:42,M=lod?12:20,positions=[],colors=[],uv=[],idx=[],spine=[];
  const phase=R()*TAU,asym=range(-.10,.10),droop=range(.10,.28);
  const shade=new T.Color(maturity<.25?0x667b3b:pick([0x354c25,0x40582b,0x465b2c,0x52663a,0x3f5129]));
  const vein=new T.Color(0x89945b),edgeColor=new T.Color(0x53623a);
  // Broad rounded distal lobes, narrow fiddle waist and rounded basal shoulders.
  const contour=[[0,0],[.055,.23],[.16,.60],[.30,.76],[.43,.56],[.54,.59],[.67,.88],[.78,1],[.89,.81],[.96,.43],[1,0]];
  function outline(t){for(let k=1;k<contour.length;k++){if(t<=contour[k][0]){const a=contour[k-1],b=contour[k],q=(t-a[0])/(b[0]-a[0]),f=q*q*(3-2*q);return a[1]+(b[1]-a[1])*f}}return 0}
  function point(t,u){const shape=outline(t),edge=w*.5*shape*u*(1+asym*u+.045*Math.sin(t*TAU*5+phase)*Math.abs(u));return base.clone().addScaledVector(axis,len*t).addScaledVector(right,edge+len*.025*Math.sin(t*PI)*Math.sin(phase)).addScaledVector(up,len*(.11*Math.sin(t*PI)-droop*t*t)+w*.12*u*u*shape+w*.034*Math.sin(t*TAU*4+phase)*Math.pow(Math.abs(u),2));}
  for(let i=0;i<=N;i++){const t=i/N;spine.push(point(t,0));for(let j=0;j<=M;j++){
   const u=2*j/M-1,q=point(t,u),abs=Math.abs(u),stripe=Math.abs(Math.sin((t-.18*abs)*PI*9.5+phase*.06));
   const c=shade.clone().multiplyScalar(.91+.10*Math.sin(t*16+u*5+phase)+.055*Math.cos(t*67+u*29));const mid=Math.exp(-abs*abs*170),sideVein=Math.exp(-stripe*stripe*75)*Math.sin(PI*t)*.25;
   c.lerp(vein,Math.min(.70,mid*.63+sideVein));if(abs>.91)c.lerp(edgeColor,(abs-.91)*2);positions.push(...q.toArray());colors.push(c.r,c.g,c.b);uv.push(j/M,t);
  }}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(botany,g,leafMat);
  tube(botany,spine.filter((_,i)=>i%Math.max(1,Math.floor(N/8))===0),Math.max(.0005,w*.006),veinMat,12);
  if(!lod)for(let k=1;k<8;k++){const t=.09+k*.105;for(const sign of [-1,1])tube(botany,[point(t,0),point(t+.035,sign*.40),point(Math.min(.97,t+.11),sign*.88)],w*.0016,veinMat,6)}
 }
 function buildFicus(){
  const H=1.36*scale,lean=range(-.035,.035),main=[V(0,-.013,0),V(.018,H*.22,-.013),V(-.034,H*.47,.019),V(lean,H*.74,-.028),V(.026,H*.97,.013)];
  const trunk=taperBark(main,.020*scale,.0038*scale,52);
  // Root flare and naturally connected forks rather than straight floating twigs.
  for(let k=0;k<4;k++){const a=k*TAU/4+range(-.3,.3);taperBark([V(Math.cos(a)*.045,-.008,Math.sin(a)*.045),V(Math.cos(a)*.023,.014,Math.sin(a)*.023),trunk.getPointAt(.08)],.0055*scale,.0025*scale,12)}
  const arms=Math.max(5,Math.round(7*density));
  for(let i=0;i<arms;i++){
   const t=.39+.46*(i+.4)/arms,a=i*2.399+range(-.4,.4),rad=V(Math.cos(a),0,Math.sin(a)),b=trunk.getPointAt(t);
   const length=H*range(.19,.31)*(1-.24*i/arms),rise=H*range(.13,.25),tip=b.clone().addScaledVector(rad,length).add(V(0,rise,0));
   const c=taperBark([b,b.clone().addScaledVector(rad,length*.31).add(V(0,rise*.23,0)),tip.clone().addScaledVector(rad,-length*.12).add(V(0,-rise*.28,0)),tip],.0068*scale*(1-.35*i/arms),.0014*scale,26);
   const count=Math.max(3,Math.round(range(4,6)*density));
   for(let j=0;j<count;j++){
    const u=.29+.68*(j+.45)/count,q=c.getPointAt(u),ang=a+(j%2?1:-1)*range(.70,1.25)+range(-.25,.25);
    const dd=V(Math.cos(ang),range(-.27,.53),Math.sin(ang)).normalize(),pet=q.clone().addScaledVector(dd,range(.026,.057)*scale).add(V(0,.012*scale,0));
    tube(botany,[q,q.clone().lerp(pet,.5),pet],.0021*scale,stemMat,7);
    const len=range(.21,.35)*scale*(1-.17*i/arms),w=len*range(.48,.63),normal=V(range(-.34,.34),1,range(-.34,.34));ficusLeaf(pet,dd,len,w,normal,1-u);
   }
  }
  for(let i=0;i<5;i++){const t=.71+i*.06,q=trunk.getPointAt(t),a=i*2.399,dd=V(Math.cos(a)*.8,range(.26,.64),Math.sin(a)*.8).normalize(),p=q.clone().addScaledVector(dd,.032*scale);tube(botany,[q,q.clone().lerp(p,.5),p],.0018*scale,stemMat,7);ficusLeaf(p,dd,range(.17,.24)*scale,.105*scale,V(0,1,.12),.1+i*.1)}
 }

 const surfaceY=type==='pot'?h-.027:h*.56;
 if(type==='pot'){const soil=mesh(vessel,new T.CylinderGeometry(inner*.98,inner*.96,.018,64),dark);soil.position.y=surfaceY-.009;for(let i=0;i<(lod?48:120);i++){let a=R()*TAU,r=Math.sqrt(R())*inner*.94;ell(vessel,V(Math.cos(a)*r,surfaceY+range(-.002,.003),Math.sin(a)*r),[range(.002,.006),range(.001,.003),range(.002,.006)],pick([dark,dryDark,wood]));}}
 else if(glass&&fill!=='empty'&&!dryFill&&opts.water!==false){let k=samples.reduce((a,b)=>Math.abs(a.y-surfaceY)<Math.abs(b.y-surfaceY)?a:b);const water=mesh(vessel,new T.CylinderGeometry(Math.max(.005,k.x-wall-.001),Math.max(.005,k.x-wall-.001),.003,64),new T.MeshPhysicalMaterial({color:0xe5f0e9,transmission:1,roughness:.04,ior:1.333,thickness:.015}));water.position.y=surfaceY;}
 function flowerStem(i,n,len,spread,material=stemMat){const a=i*2.399+range(-.3,.3),r=Math.sqrt((i+.5)/n),b=V(Math.cos(a)*inner*.39*r,0,Math.sin(a)*inner*.39*r),neck=V(Math.cos(a)*inner*.62*r,h-surfaceY,Math.sin(a)*inner*.62*r),end=V(Math.cos(a)*spread*r,len,Math.sin(a)*spread*r);tube(botany,[b,neck,neck.clone().lerp(end,.52).add(V(range(-.02,.02),0,range(-.02,.02))),end],range(.0014,.0026),material);return {end,a,neck,b}}
 function bloom(p,kind,a){if(kind==='tulip'||kind==='calla'){
  const calla=kind==='calla',count=calla?1:6;
  for(let j=0;j<count;j++){
   const theta=a+j*TAU/count+(calla?0:range(-.10,.10)),N=lod?18:30,M=lod?12:20,ps=[],uv=[],ix=[],length=(calla?.092:.069)*range(.9,1.1),radius=(calla?.032:.029)*range(.92,1.09);
   for(let i=0;i<=N;i++){const t=i/N,shape=Math.pow(Math.sin(PI*t),.55);for(let k=0;k<=M;k++){const u=k/M*2-1,angle=theta+u*(calla?2.45:.66)*shape,rr=radius*(.21+.79*Math.sin(t*PI*.77))*(1-.12*u*u)+radius*.11*Math.sin(t*PI*3)*u*u;
    const y=length*t+(calla?length*.16*u*Math.sin(PI*t):length*.045*Math.cos(u*PI)*shape);
    const q=p.clone().add(V(Math.cos(angle)*rr,y,Math.sin(angle)*rr));ps.push(...q.toArray());uv.push(k/M,t);
   }}
   for(let i=0;i<N;i++)for(let k=0;k<M;k++){const a=i*(M+1)+k,b=a+M+1;ix.push(a,b,a+1,b,b+1,a+1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
   // Dedicated material: petal geometry already contains its own shape and UV.
   const m=pick(petals).clone();m.vertexColors=false;m.userData.formaThinLeaf=false;thinLeaf(m,.24);mesh(botany,g,m);
  }
  ell(botany,p.clone().add(V(0,calla?.036:.024,0)),calla?[.006,.032,.006]:[.005,.014,.005],centerMat);
 } else if(kind==='peony'){for(let layer=0;layer<4;layer++){const n=8+layer*3;for(let j=0;j<n;j++){let t=TAU*j/n+layer*.73;blade(botany,p.clone().add(V(0,layer*.005,0)),V(Math.cos(t),.27+layer*.33,Math.sin(t)),.065-layer*.009,.036-layer*.003,pick(layer%2?pink:petals),{arch:.14,cup:.28,wave:.035,shape:.5});}}ell(botany,p.clone().add(V(0,.025,0)),[.011,.012,.011],centerMat);}
 else if(kind==='hydrangea'){for(let k=0;k<(lod?24:46);k++){let t=k*2.399,y=(k+.5)/(lod?24:46),r=.064*Math.sqrt(1-y*y),q=p.clone().add(V(Math.cos(t)*r,.015+.06*y,Math.sin(t)*r));for(let j=0;j<4;j++){let b=j*PI/2+t;blade(botany,q,V(Math.cos(b),.4,Math.sin(b)),.018,.015,pick(petals),{arch:.12,cup:.2,shape:.6});}ell(botany,q,[.002,.003,.002],centerMat);}}
 else if(kind==='cotton'){for(let j=0;j<4;j++){let t=TAU*j/4;ell(botany,p.clone().add(V(.013*Math.cos(t),.008,.013*Math.sin(t))),[.018,.022,.017],pick(petals));blade(botany,p,V(Math.cos(t),-.3,Math.sin(t)),.025,.009,wood2,{cup:.1});}}
 else if(kind==='ikebana'){blade(botany,p,V(.3,.9,.2),.10,.075,red,{arch:.20,cup:.23,shape:.48});tube(botany,[p,p.clone().add(V(.01,.06,.015))],.006,centerMat,6);}
 }

 // R4 preserved flora: curved plume axes and thousands of fine tapered 3D fibres, not flat cards.
 function buildDry(){
  const paletteMap={natural:[0xc3ac87,0xe2ceb0,0x927c61,0xb7a180],white:[0xeee9df,0xe3dbcd,0xbcb2a2,0xf5efe4],black:[0x252526,0x3e3a37,0x57524c,0x302e2c],mono:[0x282728,0xf0e9d9,0x77706a,0xd3c5af],olive:[0x75806b,0xb2b59d,0xc3ae87,0x676f5f],terracotta:[0x9b624b,0xc18a6c,0xd0a38b,0x7d5240]};
  const colors=paletteMap[palette]||paletteMap.natural,dm=colors.map(c=>mat(c,.90,{side:T.DoubleSide})),st=mat(palette==='black'?0x3a3430:0x9b8569,.92),pod=thinLeaf(mat(palette==='black'?0x373432:palette==='terracotta'?0xc58c71:0xe9dfc8,.68,{side:T.DoubleSide}),.20);
  const heightMul=(type==='pot'?2.9:1)*scale,wide=(type==='pot'?1.9:1)*scale*spreadFactor;
  function fibres(base,axis,length,width,material,count,compact=false){
   const dir=axis.clone().normalize(),right=new T.Vector3().crossVectors(dir,V(0,0,1));if(right.lengthSq()<.01)right.crossVectors(dir,V(1,0,0));right.normalize();const side=new T.Vector3().crossVectors(dir,right).normalize(),pos=[],uv=[],ix=[];
   const centre=t=>base.clone().addScaledVector(dir,length*t).addScaledVector(right,length*.12*t*t);
   tube(botany,[centre(0),centre(.5),centre(1)],compact?.0008:.0012,st,14);
   for(let j=0;j<count;j++){
    const t=(j+.5)/count,theta=j*2.399+range(-.3,.3),rad=right.clone().multiplyScalar(Math.cos(theta)).addScaledVector(side,Math.sin(theta)),cross=new T.Vector3().crossVectors(dir,rad).normalize(),env=Math.pow(Math.sin(PI*t),compact?.55:.82),L=width*env*range(.55,1.16),b=centre(t),tip=b.clone().addScaledVector(rad,L).addScaledVector(dir,length*(compact?.12:.22)*range(.55,1)),mid=b.clone().lerp(tip,.54).addScaledVector(rad,L*.19),w=range(.00025,.00072)*(type==='pot'?1.4:1);
    // two intersecting tapering ribbons per fibre, with a curved midsection and pointed tip.
    for(const n of [cross,rad]){let k=pos.length/3;for(const q of [b.clone().addScaledVector(n,-w*.22),b.clone().addScaledVector(n,w*.22),mid.clone().addScaledVector(n,-w),mid.clone().addScaledVector(n,w),tip])pos.push(...q.toArray());uv.push(0,0,1,0,0,.5,1,.5,.5,1);ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();mesh(botany,g,material);
  }
  const kinds={pampas:['plume'],pampasWhite:['plume'],pampasBlack:['plume'],pampasMono:['plume','lagurus'],lagurus:['lagurus'],lunaria:['lunaria'],eucalyptus:['eucalyptus'],olive:['olive'],branches:['branch'],blackReeds:['branch','reed'],cotton:['cotton'],dryMix:['plume','lagurus','eucalyptus','wheat','lunaria'],dryTerracotta:['plume','lagurus','wheat','branch']};
  const kindsHere=kinds[fill]||['plume'],n=Math.max(3,Math.round((fill==='lagurus'?15:fill==='dryMix'||fill==='dryTerracotta'?13:fill==='eucalyptus'?9:8)*density));
  for(let i=0;i<n;i++){
   const kind=kindsHere[i%kindsHere.length],a=i*2.399+range(-.25,.25),r=Math.sqrt((i+.5)/n),rad=V(Math.cos(a),0,Math.sin(a)),b=rad.clone().multiplyScalar(inner*.28*r);b.y=type==='vase'?-surfaceY+.015:0;
   const neck=rad.clone().multiplyScalar(inner*.52*r);neck.y=h-surfaceY+.006;
   const len=range(.17,.33)*heightMul,tip=rad.clone().multiplyScalar(range(.07,.17)*wide*r);tip.y=neck.y+len;
   const curve=new T.CatmullRomCurve3([b,neck,neck.clone().lerp(tip,.52).addScaledVector(rad,-.018*wide),tip]);tube(botany,curve.getPoints(8),range(.0011,.0022)*(type==='pot'?1.5:1),st,18);
   const axis=tip.clone().sub(curve.getPoint(.83)).normalize(),m=dm[i%dm.length];
   if(kind==='plume'){fibres(tip,axis,range(.15,.24)*heightMul,range(.025,.047)*wide,m,lod?220:560);}
   if(kind==='lagurus'){fibres(tip,axis,range(.042,.065)*Math.sqrt(heightMul),range(.012,.020)*Math.sqrt(wide),m,lod?160:350,true);}
   if(kind==='wheat'||kind==='reed'){const L=.11*heightMul;for(let j=0;j<12;j++){const q=tip.clone().addScaledVector(axis,L*j/12),t=j*2.399;const d=V(Math.cos(t)*.5,.75,Math.sin(t)*.5);blade(botany,q,d,.032*Math.sqrt(heightMul),.007*Math.sqrt(wide),m,{arch:.08,cup:.18,shape:.5});}}
   if(['lunaria','eucalyptus','olive','branch','cotton'].includes(kind))for(let j=0;j<(kind==='eucalyptus'?9:6);j++){
    const t=a+j*2.399,from=curve.getPoint(.45+j/(kind==='eucalyptus'?17:12)),dd=V(Math.cos(t),range(.35,.8),Math.sin(t)).normalize(),q=from.clone().addScaledVector(dd,range(.045,.095)*wide);
    tube(botany,[from,from.clone().lerp(q,.5).add(V(0,-.006,0)),q],.0009*(type==='pot'?1.4:1),st,8);
    if(kind==='lunaria'){const L=range(.034,.056)*Math.sqrt(wide);blade(botany,q,dd,L,L*.78,pod,{shape:.42,arch:.035,cup:.025,normal:V(Math.cos(t),.1,Math.sin(t))});}
    if(kind==='eucalyptus'){const leaf=palette==='olive'?pick(silver):m;blade(botany,q,dd,range(.045,.070)*Math.sqrt(wide),range(.032,.050)*Math.sqrt(wide),leaf,{shape:.46,arch:.05,cup:.045,normal:V(Math.cos(t),.6,Math.sin(t))});}
    if(kind==='olive')for(let k=0;k<4;k++)blade(botany,from.clone().lerp(q,(k+1)/4),V(Math.cos(t+k*2.4),.45,Math.sin(t+k*2.4)),.056*Math.sqrt(wide),.012*Math.sqrt(wide),pick(silver),{arch:.08});
    if(kind==='branch')for(let k=0;k<2;k++){const d=V(Math.cos(t+k*2),.8,Math.sin(t+k*2)).normalize();tube(botany,[q,q.clone().addScaledVector(d,.04*wide),q.clone().addScaledVector(d,.10*wide)],.0007,st,8);}
    if(kind==='cotton'&&j%2===0)bloom(q,'cotton',t);
   }
  }
 }
 if(dryFill)buildDry();

 if(type==='vase'&&fill!=='empty'&&!dryFill){
 const dryType=['pampas','lunaria','branches','cotton','olive'].includes(fill);const n=Math.max(2,Math.round((({tulip:9,calla:7,hydrangea:5,peony:7,pampas:8,lunaria:7,olive:7,branches:5,cotton:6,ikebana:3})[fill]||6)*density));
 for(let i=0;i<n;i++){const len=(h-surfaceY)+range(.15,.32)*scale*(dryType?1.5:1),spread=range(.08,.15)*scale*(fill==='branches'?1.5:1),{end,a,neck}=flowerStem(i,n,len,spread,dryType?dry:stemMat);
 if(['tulip','calla','hydrangea','peony','cotton','ikebana'].includes(fill)){bloom(end,fill,a);if(!dryType)for(let k=0;k<2;k++){const b=neck.clone().lerp(end,.22+k*.32),t=a+k*2.1;blade(botany,b,V(Math.cos(t)*.65,.85,Math.sin(t)*.65),fill==='tulip'?.17:.11,fill==='tulip'?.038:.054,pick(greens),{arch:.17,veins:true});}if(fill==='calla')for(let k=0;k<4;k++){const b=neck.clone().lerp(end,.2+k*.13);blade(botany,b,V(Math.cos(a+k*2),.4,Math.sin(a+k*2)),.045,.035,pick(silver),{shape:.52});}}
 if(fill==='pampas'){for(let k=0;k<(lod?24:70);k++){let t=k*2.399,f=k/(lod?24:70),b=end.clone().add(V(0,f*.18*scale,0)),l=.06*(1-f*.72)*scale,tip=b.clone().add(V(Math.cos(t)*l,l*.8,Math.sin(t)*l));tube(botany,[b,b.clone().lerp(tip,.5),tip],.00065,dryLight,5);for(let j=1;j<=3;j++){const q=b.clone().lerp(tip,j/4);ell(botany,q,[.0022,.008,.0022],pick([dry,dryLight]));}}}
 if(['lunaria','olive','branches','cotton'].includes(fill)){for(let k=0;k<5;k++){let t=a+k*2.4,b=neck.clone().lerp(end,.35+k*.13),tip=b.clone().add(V(Math.cos(t)*.075*scale,.055*scale,Math.sin(t)*.075*scale));tube(botany,[b,b.clone().lerp(tip,.5).add(V(0,.012,0)),tip],.0012,dry,7);if(fill==='lunaria')blade(botany,tip,V(Math.cos(t)*.4,.85,Math.sin(t)*.4),.047,.031,dryLight,{shape:.48,arch:.03,normal:V(Math.cos(t),0,Math.sin(t))});if(fill==='olive')for(let j=0;j<4;j++)blade(botany,b.clone().lerp(tip,j/4),V(Math.cos(t+j*2),.35,Math.sin(t+j*2)),.056,.012,pick(silver),{arch:.07});if(fill==='branches')tube(botany,[tip,tip.clone().add(V(Math.cos(t)*.04,.07,Math.sin(t)*.04))],.0008,dryDark,5);if(fill==='cotton'&&k%2===0)bloom(tip,'cotton',t);}}
 }}
 if(type==='pot'&&fill==='ficus'){buildFicus();}
 if(type==='pot'&&fill!=='empty'&&fill!=='ficus'&&!dryFill){
 const n=Math.max(4,Math.round(({strelitzia:11,ficus:16,oliveTree:22,monstera:9,zz:11}[fill]||10)*density));const H=({strelitzia:1.47,ficus:1.35,oliveTree:1.60,monstera:.72,zz:.60}[fill]||1)*scale;
 const trunk=fill==='ficus'||fill==='oliveTree';if(trunk){taperBark([V(),V(.025,H*.25,0),V(-.035,H*.49,.025),V(.018,H*.85,-.02)],.031*scale,.005*scale,44);if(fill==='oliveTree')for(let k=0;k<6;k++){let a=k*TAU/6;tube(botany,[V(Math.cos(a)*.018,0,Math.sin(a)*.018),V(Math.cos(a)*.023,H*.16,Math.sin(a)*.023),V(Math.cos(a)*.013,H*.35,Math.sin(a)*.013)],.0035,wood2,12);}}
 for(let i=0;i<n;i++){const a=i*2.399+range(-.35,.35),dir=V(Math.cos(a),0,Math.sin(a)),r=range(.035,.095),base=dir.clone().multiplyScalar(r),t=(i+.5)/n;
 if(trunk){let y=H*(.39+.48*t),b=V(0,y,0),tip=b.clone().addScaledVector(dir,H*range(.13,.25)*(1-.35*t)).add(V(0,H*range(.07,.17),0));tube(botany,[b,b.clone().lerp(tip,.5).add(V(0,-.025,0)),tip],fill==='oliveTree'?.004:.006,wood2,10);const count=fill==='oliveTree'?(lod?8:17):3;for(let j=0;j<count;j++){let u=(j+1)/count,q=b.clone().lerp(tip,u),k=a+j*2.399,dd=V(Math.cos(k),range(.12,.6),Math.sin(k));if(fill==='oliveTree')blade(botany,q,dd,.075*scale,.017*scale,pick(silver),{arch:.07});else blade(botany,q,dd,.25*scale,.14*scale,pick(greens),{lobes:.17,wave:.018,cup:.07,veins:true});}}
 else if(fill==='zz'){let tip=base.clone().addScaledVector(dir,.12*scale).add(V(0,H*range(.58,1),0));tube(botany,[base,base.clone().lerp(tip,.45),tip],.006,stemMat,14);for(let j=1;j<=6;j++)for(const side of [-1,1]){let q=base.clone().lerp(tip,j/7),k=a+side*1.1;blade(botany,q,V(Math.cos(k),.6,Math.sin(k)),range(.08,.12)*scale,.045*scale,pick(greens),{arch:.09,cup:.15,veins:true});}}
 else{let y=H*range(.43,.88),tip=base.clone().addScaledVector(dir,H*range(.13,.34)).add(V(0,y,0)),len=(fill==='strelitzia'?range(.49,.74):range(.34,.51))*scale; tube(botany,[base,base.clone().lerp(tip,.5).add(V(0,.03,0)),tip],fill==='strelitzia'?.007:.005,stemMat,18);blade(botany,tip,V(Math.cos(a)*.62,fill==='strelitzia'?.83:.35,Math.sin(a)*.62),len,len*(fill==='strelitzia'?.44:.82),pick(greens),{arch:.16,cup:.10,wave:.018,split:fill==='monstera'?(i%4===0?false:'monstera'):(fill==='strelitzia'&&i%3===0?'strelitzia':false),veins:true,shape:fill==='monstera'?.48:.73});}
 }}
 if(!dryFill){botany.scale.x=spreadFactor;botany.scale.z=spreadFactor;}botany.position.y=surfaceY;
 root.userData={type,vessel:d[0],fill,density,plantScale:scale,seed:+opts.seed||17,palette:opts.palette||'auto',spread:spreadFactor,width,height:h,label};
 return root;
}
