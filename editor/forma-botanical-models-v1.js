/* FORMA BOTANICAL V1: independent procedural geometry, metres, Y up. */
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
export const FLOWERS=[['empty','Без наполнения'],['tulip','Белые тюльпаны'],['calla','Каллы и эвкалипт'],['hydrangea','Гортензии'],['peony','Пионы'],['pampas','Пампасная трава'],['lunaria','Лунария'],['olive','Оливковые ветви'],['branches','Скульптурные ветви'],['cotton','Хлопок'],['ikebana','Икебана']];
export const PLANTS=[['empty','Без растения'],['strelitzia','Стрелиция Николая'],['ficus','Фикус лирата'],['oliveTree','Оливковое дерево'],['monstera','Монстера'],['zz','Замиокулькас']];
const PI=Math.PI,TAU=PI*2;
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export function createBotanical(T,opts={}){
 const type=opts.type==='pot'?'pot':'vase',defs=type==='pot'?POTS:VASES,d=defs.find(x=>x[0]===opts.vessel)||defs[0];
 const fill=opts.fill??(type==='pot'?'strelitzia':'tulip'),density=Math.max(.45,Math.min(1.6,+opts.density||1)),scale=Math.max(.55,Math.min(1.65,+opts.plantScale||1)),lod=opts.lod==='low',R=rng((+opts.seed||17)>>>0);
 const root=new T.Group(),vessel=new T.Group(),botany=new T.Group();root.name='FORMA_BOTANICAL';vessel.name='VESSEL';botany.name='BOTANICAL';root.add(vessel,botany);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),range=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
 const mat=(color,roughness=.7,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
 const greens=[0x495a37,0x596a43,0x657747,0x3e5034,0x74805a].map(c=>mat(c,.51,{side:T.DoubleSide}));
 const silver=[0x819078,0x71816c,0x9ca48b].map(c=>mat(c,.76,{side:T.DoubleSide}));
 const stemMat=mat(0x68744c,.76),veinMat=mat(0x8c9864,.75),wood=mat(0x6e5540,.91),wood2=mat(0x8a6e53,.88),dry=mat(0xb7a180,.86),dryLight=mat(0xd0bea1,.88,{side:T.DoubleSide}),dryDark=mat(0x927c60,.91);
 const petals=[0xf1eee2,0xe8e5d7,0xf5f0e5,0xe6ded0].map(c=>mat(c,.57,{side:T.DoubleSide})),pink=[0xe9d2cf,0xd9b7b3,0xf1dfd7].map(c=>mat(c,.61,{side:T.DoubleSide})),centerMat=mat(0xc8b36c,.8),dark=mat(0x46382b,.97),red=mat(0xa34b41,.56,{side:T.DoubleSide});
 const sphere=new T.SphereGeometry(1,lod?7:12,lod?5:8);
 function mesh(parent,g,m){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 function ell(parent,p,s,m){const o=mesh(parent,sphere,m);o.position.copy(p);o.scale.set(...s);return o}
 function tube(parent,ps,r,m,segments=12){const c=new T.CatmullRomCurve3(ps);return mesh(parent,new T.TubeGeometry(c,lod?Math.max(4,segments>>1):segments,r,lod?5:7,false),m)}
 // Curved, cupped, tapered leaf/petal surface with an actual shaped silhouette.
 function blade(parent,base,dir,len,w,m,opt={}){
  const axis=dir.clone().normalize(),normal=(opt.normal||V(0,1,0)).clone();
  let right=new T.Vector3().crossVectors(axis,normal);if(right.lengthSq()<.001)right.crossVectors(axis,V(1,0,0));right.normalize();const up=new T.Vector3().crossVectors(right,axis).normalize();
  const N=lod?10:22,M=lod?5:10,pos=[],uv=[],idx=[],spine=[];
  for(let i=0;i<=N;i++){const t=i/N,shape=Math.pow(Math.sin(PI*t),opt.shape||.73)*(1+(opt.lobes||0)*Math.cos(TAU*2.7*t));const c=base.clone().addScaledVector(axis,len*t).addScaledVector(up,len*(opt.arch??.16)*Math.sin(PI*t));spine.push(c.clone());for(let j=0;j<=M;j++){const u=2*j/M-1,edge=w*.5*shape*u;const q=c.clone().addScaledVector(right,edge).addScaledVector(up,w*(opt.cup??.12)*u*u*shape+len*(opt.wave||0)*Math.sin(t*PI*5)*Math.abs(u));pos.push(...q.toArray());uv.push(j/M,t);}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const t=(i+.5)/N,u=(j+.5)/M*2-1; if(opt.split&&Math.abs(u)>.19&&t>.18&&t<.88&&((Math.floor(t*13)+(u>0?1:0))%3===0)&&Math.abs(u)>.26+.18*Math.sin(t*14))continue;const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(parent,g,m);
  if(opt.veins){tube(parent,spine.filter((_,i)=>i%Math.max(1,Math.floor(N/6))===0),Math.max(.00045,w*.009),veinMat,9);if(!lod&&w>.08){for(let k=1;k<=5;k++){const t=k/7,c=spine[Math.round(t*N)],extent=w*.37*Math.sin(PI*t);for(const sign of [-1,1])tube(parent,[c,c.clone().addScaledVector(axis,len*.075).addScaledVector(right,sign*extent*.48),c.clone().addScaledVector(axis,len*.15).addScaledVector(right,sign*extent)],Math.max(.00022,w*.003),veinMat,5);}}}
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
 const surfaceY=type==='pot'?h-.027:h*.56;
 if(type==='pot'){const soil=mesh(vessel,new T.CylinderGeometry(inner*.98,inner*.96,.018,64),dark);soil.position.y=surfaceY-.009;for(let i=0;i<(lod?48:120);i++){let a=R()*TAU,r=Math.sqrt(R())*inner*.94;ell(vessel,V(Math.cos(a)*r,surfaceY+range(-.002,.003),Math.sin(a)*r),[range(.002,.006),range(.001,.003),range(.002,.006)],pick([dark,dryDark,wood]));}}
 else if(glass&&fill!=='empty'&&!['pampas','lunaria','branches','cotton'].includes(fill)){let k=samples.reduce((a,b)=>Math.abs(a.y-surfaceY)<Math.abs(b.y-surfaceY)?a:b);const water=mesh(vessel,new T.CylinderGeometry(Math.max(.005,k.x-wall-.001),Math.max(.005,k.x-wall-.001),.003,64),new T.MeshPhysicalMaterial({color:0xe5f0e9,transmission:1,roughness:.04,ior:1.333,thickness:.015}));water.position.y=surfaceY;}
 function flowerStem(i,n,len,spread,material=stemMat){const a=i*2.399+range(-.3,.3),r=Math.sqrt((i+.5)/n),b=V(Math.cos(a)*inner*.39*r,0,Math.sin(a)*inner*.39*r),neck=V(Math.cos(a)*inner*.62*r,h-surfaceY,Math.sin(a)*inner*.62*r),end=V(Math.cos(a)*spread*r,len,Math.sin(a)*spread*r);tube(botany,[b,neck,neck.clone().lerp(end,.52).add(V(range(-.02,.02),0,range(-.02,.02))),end],range(.0014,.0026),material);return {end,a,neck,b}}
 function bloom(p,kind,a){if(kind==='tulip'||kind==='calla'){const n=kind==='calla'?4:6;for(let j=0;j<n;j++){let t=a+TAU*j/n;blade(botany,p,V(Math.cos(t)*.43,1,Math.sin(t)*.43),kind==='calla'?.085:.061,kind==='calla'?.047:.038,pick(petals),{arch:.15,cup:.31,shape:.65,normal:V(Math.cos(t),0,Math.sin(t))});}ell(botany,p.clone().add(V(0,.026,0)),[.006,.018,.006],centerMat);}
 else if(kind==='peony'){for(let layer=0;layer<4;layer++){const n=8+layer*3;for(let j=0;j<n;j++){let t=TAU*j/n+layer*.73;blade(botany,p.clone().add(V(0,layer*.005,0)),V(Math.cos(t),.27+layer*.33,Math.sin(t)),.065-layer*.009,.036-layer*.003,pick(layer%2?pink:petals),{arch:.14,cup:.28,wave:.035,shape:.5});}}ell(botany,p.clone().add(V(0,.025,0)),[.011,.012,.011],centerMat);}
 else if(kind==='hydrangea'){for(let k=0;k<(lod?24:46);k++){let t=k*2.399,y=(k+.5)/(lod?24:46),r=.064*Math.sqrt(1-y*y),q=p.clone().add(V(Math.cos(t)*r,.015+.06*y,Math.sin(t)*r));for(let j=0;j<4;j++){let b=j*PI/2+t;blade(botany,q,V(Math.cos(b),.4,Math.sin(b)),.018,.015,pick(petals),{arch:.12,cup:.2,shape:.6});}ell(botany,q,[.002,.003,.002],centerMat);}}
 else if(kind==='cotton'){for(let j=0;j<4;j++){let t=TAU*j/4;ell(botany,p.clone().add(V(.013*Math.cos(t),.008,.013*Math.sin(t))),[.018,.022,.017],pick(petals));blade(botany,p,V(Math.cos(t),-.3,Math.sin(t)),.025,.009,wood2,{cup:.1});}}
 else if(kind==='ikebana'){blade(botany,p,V(.3,.9,.2),.10,.075,red,{arch:.20,cup:.23,shape:.48});tube(botany,[p,p.clone().add(V(.01,.06,.015))],.006,centerMat,6);}
 }
 if(type==='vase'&&fill!=='empty'){
 const dryType=['pampas','lunaria','branches','cotton','olive'].includes(fill);const n=Math.max(2,Math.round((({tulip:9,calla:7,hydrangea:5,peony:7,pampas:8,lunaria:7,olive:7,branches:5,cotton:6,ikebana:3})[fill]||6)*density));
 for(let i=0;i<n;i++){const len=(h-surfaceY)+range(.15,.32)*scale*(dryType?1.5:1),spread=range(.08,.15)*scale*(fill==='branches'?1.5:1),{end,a,neck}=flowerStem(i,n,len,spread,dryType?dry:stemMat);
 if(['tulip','calla','hydrangea','peony','cotton','ikebana'].includes(fill)){bloom(end,fill,a);if(!dryType)for(let k=0;k<2;k++){const b=neck.clone().lerp(end,.22+k*.32),t=a+k*2.1;blade(botany,b,V(Math.cos(t)*.65,.85,Math.sin(t)*.65),fill==='tulip'?.17:.11,fill==='tulip'?.038:.054,pick(greens),{arch:.17,veins:true});}if(fill==='calla')for(let k=0;k<4;k++){const b=neck.clone().lerp(end,.2+k*.13);blade(botany,b,V(Math.cos(a+k*2),.4,Math.sin(a+k*2)),.045,.035,pick(silver),{shape:.52});}}
 if(fill==='pampas'){for(let k=0;k<(lod?24:70);k++){let t=k*2.399,f=k/(lod?24:70),b=end.clone().add(V(0,f*.18*scale,0)),l=.06*(1-f*.72)*scale,tip=b.clone().add(V(Math.cos(t)*l,l*.8,Math.sin(t)*l));tube(botany,[b,b.clone().lerp(tip,.5),tip],.00065,dryLight,5);for(let j=1;j<=3;j++){const q=b.clone().lerp(tip,j/4);ell(botany,q,[.0022,.008,.0022],pick([dry,dryLight]));}}}
 if(['lunaria','olive','branches','cotton'].includes(fill)){for(let k=0;k<5;k++){let t=a+k*2.4,b=neck.clone().lerp(end,.35+k*.13),tip=b.clone().add(V(Math.cos(t)*.075*scale,.055*scale,Math.sin(t)*.075*scale));tube(botany,[b,b.clone().lerp(tip,.5).add(V(0,.012,0)),tip],.0012,dry,7);if(fill==='lunaria')blade(botany,tip,V(Math.cos(t)*.4,.85,Math.sin(t)*.4),.047,.031,dryLight,{shape:.48,arch:.03,normal:V(Math.cos(t),0,Math.sin(t))});if(fill==='olive')for(let j=0;j<4;j++)blade(botany,b.clone().lerp(tip,j/4),V(Math.cos(t+j*2),.35,Math.sin(t+j*2)),.056,.012,pick(silver),{arch:.07});if(fill==='branches')tube(botany,[tip,tip.clone().add(V(Math.cos(t)*.04,.07,Math.sin(t)*.04))],.0008,dryDark,5);if(fill==='cotton'&&k%2===0)bloom(tip,'cotton',t);}}
 }}
 if(type==='pot'&&fill!=='empty'){
 const n=Math.max(4,Math.round(({strelitzia:11,ficus:16,oliveTree:22,monstera:9,zz:11}[fill]||10)*density));const H=({strelitzia:1.47,ficus:1.35,oliveTree:1.60,monstera:.72,zz:.60}[fill]||1)*scale;
 const trunk=fill==='ficus'||fill==='oliveTree';if(trunk){tube(botany,[V(),V(.025,H*.25,0),V(-.035,H*.49,.025),V(.018,H*.85,-.02)],fill==='oliveTree'?.025:.017,wood,24);if(fill==='oliveTree')for(let k=0;k<6;k++){let a=k*TAU/6;tube(botany,[V(Math.cos(a)*.018,0,Math.sin(a)*.018),V(Math.cos(a)*.023,H*.16,Math.sin(a)*.023),V(Math.cos(a)*.013,H*.35,Math.sin(a)*.013)],.0035,wood2,12);}}
 for(let i=0;i<n;i++){const a=i*2.399+range(-.35,.35),dir=V(Math.cos(a),0,Math.sin(a)),r=range(.035,.095),base=dir.clone().multiplyScalar(r),t=(i+.5)/n;
 if(trunk){let y=H*(.39+.48*t),b=V(0,y,0),tip=b.clone().addScaledVector(dir,H*range(.13,.25)*(1-.35*t)).add(V(0,H*range(.07,.17),0));tube(botany,[b,b.clone().lerp(tip,.5).add(V(0,-.025,0)),tip],fill==='oliveTree'?.004:.006,wood2,10);const count=fill==='oliveTree'?(lod?8:17):3;for(let j=0;j<count;j++){let u=(j+1)/count,q=b.clone().lerp(tip,u),k=a+j*2.399,dd=V(Math.cos(k),range(.12,.6),Math.sin(k));if(fill==='oliveTree')blade(botany,q,dd,.075*scale,.017*scale,pick(silver),{arch:.07});else blade(botany,q,dd,.25*scale,.14*scale,pick(greens),{lobes:.17,wave:.018,cup:.07,veins:true});}}
 else if(fill==='zz'){let tip=base.clone().addScaledVector(dir,.12*scale).add(V(0,H*range(.58,1),0));tube(botany,[base,base.clone().lerp(tip,.45),tip],.006,stemMat,14);for(let j=1;j<=6;j++)for(const side of [-1,1]){let q=base.clone().lerp(tip,j/7),k=a+side*1.1;blade(botany,q,V(Math.cos(k),.6,Math.sin(k)),range(.08,.12)*scale,.045*scale,pick(greens),{arch:.09,cup:.15,veins:true});}}
 else{let y=H*range(.43,.88),tip=base.clone().addScaledVector(dir,H*range(.13,.34)).add(V(0,y,0)),len=(fill==='strelitzia'?range(.38,.60):range(.29,.42))*scale; tube(botany,[base,base.clone().lerp(tip,.5).add(V(0,.03,0)),tip],fill==='strelitzia'?.007:.005,stemMat,18);blade(botany,tip,V(Math.cos(a)*.62,fill==='strelitzia'?.83:.35,Math.sin(a)*.62),len,len*(fill==='strelitzia'?.38:.77),pick(greens),{arch:.16,cup:.10,wave:.018,split:fill==='monstera'||(fill==='strelitzia'&&i%3===0),veins:true,shape:fill==='monstera'?.48:.73});}
 }}
 botany.position.y=surfaceY;
 root.userData={type,vessel:d[0],fill,density,plantScale:scale,seed:+opts.seed||17,width,height:h,label};
 return root;
}
