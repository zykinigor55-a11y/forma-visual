
/* FORMA lighting R54: independent, catalog-inspired parametric geometry.
   All fixture dimensions/photometry are visualization defaults, not certified manufacturer data.
   Independent visualization geometry; original manufacturer files are not distributed. */
const R54_PROFILES=[
 ['15','in',19,13.5,50],['15','on',19,13.5,19],
 ['25','in',32,47,65],['25','on',27,50,27],
 ['40','in',44,73,74],['40','on',44,73,44],
 ['26','in',26,53,46],['26','on',26,52,26]
].map(([series,mount,w,h,flange])=>({id:series+'-'+mount,series,mount,w:w/1000,h:h/1000,flange:flange/1000,name:(series==='26'?'ORIENT 26':'MAG'+series)+' · '+(mount==='in'?'Встроенный':'Накладной')}));
const R54_FIXTURES=[
 ['25-t30','MAG25 TUBE30','25','tube',30,103,30,5,38,1],
 ['25-t34','MAG25 TUBE34','25','tube',34,110,34,7,36,1],
 ['25-t55','MAG25 TUBE55','25','tube',55,145,55,15,36,1],
 ['25-opt','MAG25 OPTIC','25','optic',462,44,22,24,38,12],
 ['25-opt-rs','MAG25 OPTIC-RS','25','opticTilt',230,65,22,12,38,6],
 ['25-opt-sq','MAG25 OPTIC-SQ','25','square',65,111,65,8,50,1],
 ['25-line','MAG25 LINE','25','line',601,44,22,24,110,1],
 ['25-line-rs','MAG25 LINE-RS','25','lineTilt',300,60,22,12,110,1],
 ['25-puck','MAG25 PUCK80','25','puck',80,65,80,10,90,1],
 ['25-ball','MAG25 S-BALL','25','ball',100,450,100,6,100,1],
 ['25-pend','MAG25 S-TUBE34','25','pend',34,450,34,7,36,1],
 ['15-t40','MAG15 TUBE40','15','tube',40,100,40,7,36,1],
 ['15-line','MAG15 LINE','15','line',300,15,15,8,110,1],
 ['15-opt-rs','MAG15 OPTIC-RS','15','opticTilt',150,35,15,6,38,4],
 ['15-ball','MAG15 N-BALL','15','ball',60,75,60,5,100,1],
 ['26-r35','ORIENT SPOT R35','26','tube',35,110,35,6,24,1],
 ['26-r45','ORIENT SPOT R45','26','tube',45,125,45,9,24,1],
 ['26-r45-12','ORIENT SPOT R45 12W','26','tube',45,125,45,12,50,1],
 ['26-r65','ORIENT SPOT R65','26','tube',65,155,65,20,24,1],
 ['26-flat235','ORIENT FLAT L235','26','line',235,42,22,8,100,1],
 ['26-flat465','ORIENT FLAT L465','26','line',465,42,22,16,100,1],
 ['26-flat800','ORIENT FLAT L800','26','line',800,42,22,27,100,1],
 ['40-spot','FORMA 40 SPOT','40','tube',55,145,55,15,36,1],
 ['40-line','FORMA 40 LINE','40','line',400,48,35,20,100,1],
 ['40-optic','FORMA 40 OPTIC','40','optic',280,48,35,15,36,7],
 ['40-optic-rs','FORMA 40 OPTIC-RS','40','opticTilt',200,65,35,12,36,5],
 ['rf061','ART-RF-061','in','recess',75,80,75,8,36,1],
 ['rf211','ART-RF-211','in','recessSquare',100,90,100,10,36,1],
 ['rf-dot','ART-RF-DOT','in','recess',45,55,45,4,24,1],
 ['rf035','ART-RF-035','in','recess',55,65,55,6,36,1],
 ['r035','ART-R-035','in','recessRim',65,70,65,6,36,1],
 ['rf150','ART-RF-150','in','recessTilt',90,90,90,10,36,1],
 ['rs90','ART-RS90','in','recessTilt',90,120,90,12,36,1],
 ['t55n','ART-TUBE55 N','on','tube',55,140,55,12,36,1],
 ['t74n','ART-TUBE74 N','on','tube',74,180,74,18,36,1],
 ['t90n','ART-TUBE90 N','on','tube',90,265,90,25,24,1],
 ['on-mini','FORMA MINI · цилиндр','on','surfaceCylinder',42,65,42,6,36,1],
 ['on-cube','FORMA CUBE · квадрат','on','surfaceCube',85,85,85,12,36,1],
 ['on-double','FORMA DUO · две линзы','on','surfaceDuo',180,65,85,18,36,2],
 ['on-triple','FORMA TRIO · три линзы','on','surfaceDuo',255,65,85,24,36,3],
 ['on-disc','FORMA DISC · плоский круг','on','surfaceDisc',140,35,140,15,100,1],
 ['on-panel','FORMA PANEL · квадратный','on','surfacePanel',160,32,160,18,110,1],
 ['on-bar','FORMA LINE · накладной','on','surfaceBar',600,38,55,24,110,1],
 ['on-gimbal','FORMA GIMBAL · поворотный','on','surfaceGimbal',95,95,95,12,36,1],
 ['on-cone','FORMA CONE · конический','on','surfaceCone',100,110,100,15,45,1],
 ['on-opal','FORMA OPAL · полусфера','on','surfaceOpal',180,85,180,15,120,1],
 ['p-pipe','FORMA · PIPE','pend-small','pendant-pipe',30,600,30,9,36,1],
 ['p-spicy','FORMA · SPICY','pend-small','pendant-rib',70,180,70,13,36,1],
 ['p-jedi','FORMA · JEDI','pend-small','pendant-rod',18,420,18,6,100,1],
 ['p-stiria','FORMA · STIRIA','pend-small','pendant-taper',57,400,57,5,45,1],
 ['p-artemis','FORMA · ARTEMIS','pend-small','pendant-tube',60,160,60,15,36,1],
 ['p-ampirius','FORMA · AMPIRIUS','pend-small','pendant-bead',120,331,120,3,120,1],
 ['p-emisfero','FORMA · EMISFERO','pend-small','pendant-dome',200,125,200,16,85,1],
 ['p-campana','FORMA · CAMPANA','pend-small','pendant-bell',300,225,300,9,90,1],
 ['p-silka-mini','FORMA · SILKA MINI','pend-small','pendant-silk',300,240,300,7,120,1],
 ['p-umbra-v','FORMA · UMBRA V','pend-small','pendant-vertical',90,650,90,10,120,1],
 ['p-silka','FORMA · SILKA','pend-large','pendant-silk',600,420,600,12,120,1],
 ['p-kotaro','FORMA · KOTARO','pend-large','pendant-felt',450,220,450,12,36,1],
 ['p-seta','FORMA · SETA','pend-large','pendant-oval',420,280,300,9,120,1],
 ['p-fiore','FORMA · FIORE','pend-large','pendant-petal',400,190,400,13,110,1],
 ['p-elizeo','FORMA · ELIZEO','pend-large','pendant-modules',1000,150,95,16,60,1],
 ['p-legacy','FORMA · LEGACY','pend-large','pendant-modules4',835,135,75,24,55,1],
 ['p-blade','FORMA · BLADE','pend-large','pendant-blade',1000,80,80,30,110,1],
 ['p-congo-can','FORMA · CONGO CAN','pend-large','pendant-ring',600,45,600,36,120,1],
 ['p-congo-mult','FORMA · CONGO MULT','pend-large','pendant-rings',800,160,800,42,120,1],
 ['p-alume','FORMA · ALUME','pend-large','pendant-reflect',500,420,500,20,120,1],
 ['p-caramela','FORMA · CARAMELA','pend-large','pendant-candy',720,250,300,12,120,1],
 ['p-makoto','FORMA · MAKOTO','pend-large','pendant-saucer',750,160,750,14,100,1],
 ['p-elegant','FORMA · ELEGANT','pend-large','pendant-drum',500,240,500,37,110,1],
 ['p-resto','FORMA · RESTO','pend-large','pendant-disc',800,90,800,88,120,1],
 ['p-steri','FORMA · STERI ADEOLL','pend-large','pendant-cascade',500,1100,500,30,120,1],
 ['p-ampirius-grand','FORMA · AMPIRIUS GRAND','pend-large','pendant-beads',180,881,180,10,120,1],
 ['p-saber','FORMA · SABER','pend-large','pendant-saber',1000,230,220,42,120,1],
 ['p-tropic','FORMA · TROPIC','pend-large','pendant-loop',1200,650,650,70,120,1],
 ['p-diamond','FORMA · DIAMOND','pend-large','pendant-diamond',850,100,850,40,120,1],
 ['p-circle','FORMA · CIRCLE','pend-large','pendant-ring',1000,35,1000,55,120,1],
 ['p-tor-pill','FORMA · TOR PILL','pend-large','pendant-tor',600,85,600,50,120,1],
 ['p-quadrat','FORMA · QUADRAT','pend-large','pendant-quad',785,55,785,110,120,1],
 ['p-triangle','FORMA · TRIANGLE','pend-large','pendant-triangle',950,55,820,85,120,1],
 ['p-lineair-cell','FORMA · LINEAIR CELL','pend-large','pendant-cell',1200,60,60,40,100,1],
 ['p-lineair-flat','FORMA · LINEAIR FLAT','pend-large','pendant-flat',1200,35,94,40,120,1],
["pg-s-sphere","FORMA GLASS · GLOBE","pend-small","pendant-glass-sphere",180,180,180,8,120,1],
["pg-s-smoke","FORMA GLASS · SMOKE","pend-small","pendant-glass-sphere-smoke",220,220,220,10,120,1],
["pg-s-amber","FORMA GLASS · AMBER DROP","pend-small","pendant-glass-drop-amber",160,280,160,8,120,1],
["pg-s-ribbed","FORMA GLASS · RIBBED","pend-small","pendant-glass-flute",140,260,140,8,120,1],
["pg-s-opal","FORMA GLASS · MILK","pend-small","pendant-glass-opal",200,200,200,9,120,1],
["pg-s-cone","FORMA GLASS · CONE GLASS","pend-small","pendant-glass-cone",230,190,230,9,120,1],
["pg-s-cylinder","FORMA GLASS · CRYSTAL TUBE","pend-small","pendant-glass-tube",90,330,90,7,120,1],
["pg-s-dome","FORMA GLASS · BELL GLASS","pend-small","pendant-glass-bell",250,190,250,10,120,1],
["pg-s-cognac","FORMA GLASS · COGNAC","pend-small","pendant-glass-bell-amber",240,240,240,9,120,1],
["pg-s-olive","FORMA GLASS · OLIVE","pend-small","pendant-glass-oval-smoke",145,270,145,8,120,1],
["pg-s-disc","FORMA GLASS · HALO GLASS","pend-small","pendant-glass-disc",280,110,280,10,120,1],
["pg-s-flask","FORMA GLASS · FLASK","pend-small","pendant-glass-flask",135,290,135,8,120,1],
["pg-s-petal","FORMA GLASS · PETAL","pend-small","pendant-glass-petal",230,240,230,9,120,1],
["pg-s-bubble","FORMA GLASS · DOUBLE BUBBLE","pend-small","pendant-glass-double",175,310,175,10,120,1],
["pg-s-ice","FORMA GLASS · ICE","pend-small","pendant-glass-ice",150,240,150,9,120,1],
["pg-l-cascade","FORMA GLASS · RAIN 9","pend-large","pendant-glass-cascade",680,1150,680,45,120,1],
["pg-l-ring","FORMA GLASS · ORBIT 8","pend-large","pendant-glass-ring",850,280,850,40,120,1],
["pg-l-line","FORMA GLASS · LINE 5","pend-large","pendant-glass-line",1200,300,220,35,120,1],
["pg-l-branch","FORMA GLASS · BRANCH 7","pend-large","pendant-glass-branch",1150,420,650,42,120,1],
["pg-l-cluster","FORMA GLASS · CLOUD 7","pend-large","pendant-glass-cluster",700,520,700,42,120,1],
["pg-l-spiral","FORMA GLASS · HELIX 12","pend-large","pendant-glass-spiral",650,1300,650,60,120,1],
["pg-l-tier","FORMA GLASS · TIARA 12","pend-large","pendant-glass-tier",900,460,900,60,120,1],
["pg-l-smokering","FORMA GLASS · SMOKE ORBIT","pend-large","pendant-glass-ring-smoke",900,290,900,40,120,1],
["pg-l-amberline","FORMA GLASS · AMBER LINE","pend-large","pendant-glass-line-amber",1150,380,240,35,120,1],
["pg-l-opalbranch","FORMA GLASS · MILK BRANCH","pend-large","pendant-glass-branch-opal",1050,450,650,42,120,1],
["pg-l-ribbedring","FORMA GLASS · CRYSTAL CROWN","pend-large","pendant-glass-ring-flute",800,330,800,48,120,1],
["pg-l-bellline","FORMA GLASS · BELL LINE","pend-large","pendant-glass-line-bell",1050,310,260,35,120,1],
["pg-l-disc","FORMA GLASS · SATURN","pend-large","pendant-glass-disc-ring",780,220,780,36,120,1],
["pg-l-waterfall","FORMA GLASS · WATERFALL 15","pend-large","pendant-glass-waterfall",1000,1300,500,75,120,1],
["pg-l-petals","FORMA GLASS · PETAL CLOUD","pend-large","pendant-glass-cluster-petal",820,550,820,48,120,1]
].map(([id,name,series,type,w,h,d,power,beam,lenses])=>({id,name,series,type,w:w/1000,h:h/1000,d:d/1000,power,beam,lenses}));
const R60_VERIFIED={'26-r35':{w:[6],lm:92.5,k:[2700,3000,4000,6500]},'26-r45':{w:[9],lm:820/9,k:[2700,3000,4000]},'26-r45-12':{w:[12],lm:1005/12,k:[2700,3000,4000]},'26-r65':{w:[20],lm:92,k:[2700,3000,4000]},'26-flat235':{w:[8],lm:82,k:[2700,3000,4000]},'26-flat465':{w:[16],lm:82,k:[2700,3000,4000,6500]},'t55n':{w:[7,10],lm:80,k:[2400,2700,3000,3500,4000,5000]}};
function r60Watts(f){return R60_VERIFIED[f.id]?.w||[f.power]}
function r60Max(f){return Math.max(...r60Watts(f))}
function r60Flux(f,w){return Math.round(w*(R60_VERIFIED[f.id]?.lm||75))}
function r60Power(f,w){return clamp(Number(w)||f.power,1,r60Max(f))}
function r60Kelvin(k){return clamp(Number(k)||3000,2400,6500)}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
function project(p,a,b){const x=b.x-a.x,z=b.z-a.z,t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1),0,1);return {q:lerp(a,b,t),t};}
let S={arch:[]};
function r54P(a){return R54_PROFILES.find(p=>p.id===a.profile)||R54_PROFILES[2]}
function r54F(a){return R54_FIXTURES.find(p=>p.id===a.model)||R54_FIXTURES[0]}
function r54Track(a){return S.arch.find(t=>t.kind==='track54'&&t.id===a.trackId)}
function r54Pose(a){let t=r54Track(a);if(!t)return {p:a.a,angle:a.rotation||0};return {p:lerp(t.a,t.b,a.t??.5),angle:Math.atan2(t.b.z-t.a.z,t.b.x-t.a.x)}}
function r54CanAim(f){return ['tube','square','opticTilt','lineTilt','recessTilt','surfaceGimbal'].includes(f.type)}
function r54PreviewLimit(){return 32}
const P=(x,z)=>({x,z});
export const R38_ZONES={entry:'Вход · MAG25',hall:'Холл · MAG25',terrace:'К террасе · MAG25',tv:'ТВ · MAG25',kitchen:'Кухня · MAG25',entrySpots:'Вход · споты',hallSpots:'Холл · споты',mirror:'Зеркало · Eurosvet (вкл/выкл)',island:'Подвес острова',dining:'Подвес столовой',living:'Люстра гостиной',floor:'Торшер',curtain:'Ниши штор',panel:'Подсветка ТВ-панно',console:'Подсветка ТВ-тумбы',stairs:'Ступени',rail:'Перила · LED-вставки',stairMain:'Лестница · основной',bathMain:'Санузел · основной',bathMirror:'Санузел · зеркало',kitchenWork:'Кухня · рабочая подсветка',kitchenGlass:'Кухня · витрины',outside:'Терраса · наружный свет'};
export const R38_SCENES={"day":{"kitchenWork":90,"kitchenGlass":100,"stairs":95,"panel":55,"console":30,"curtain":15,"mirror":35,"entry":8,"hall":8,"terrace":8,"tv":12,"kitchen":12,"island":18,"dining":25,"living":12,"stairMain":15,"rail":90},"cook":{"kitchenWork":100,"kitchenGlass":85,"kitchen":100,"island":80,"hall":55,"terrace":35,"mirror":100,"stairs":75,"rail":80},"evening":{"kitchenWork":90,"kitchenGlass":100,"stairMain":45,"outside":45,"entry":28,"hall":42,"terrace":35,"tv":32,"kitchen":45,"island":55,"dining":60,"living":55,"hallSpots":25,"mirror":85,"floor":45,"curtain":35,"panel":65,"console":48,"stairs":100,"rail":100},"guests":{"kitchenWork":85,"kitchenGlass":90,"stairMain":75,"outside":75,"entry":70,"hall":75,"terrace":65,"tv":50,"kitchen":75,"island":80,"dining":80,"living":80,"entrySpots":65,"hallSpots":65,"mirror":100,"floor":70,"curtain":60,"panel":65,"console":65,"stairs":80,"rail":90},"cinema":{"tv":12,"hall":10,"living":5,"curtain":15,"panel":20,"console":10,"stairs":15,"rail":15},"night":{"entry":12,"hall":12,"terrace":8,"stairs":15,"console":10,"rail":15}};
function layout(){
 const arch=[];
 const rail=(id,zone,x1,z1,x2,z2)=>{arch.push({id,zone,kind:'track54',profile:'25-in',a:P(x1,z1),b:P(x2,z2),color:'black',h:.047});return id};
 function fixture(id,zone,model,x,z,extra={}){arch.push({id,zone,kind:'light54',model,a:P(x,z),color:'black',kelvin:3000,lumen:300,brightness:100,enabled:true,...extra});}
 function on(id,zone,model,trackId,t,extra={}){fixture(id,zone,model,0,0,{trackId,t,...extra});}
 // Bedroom, same recessed MAG25 architecture and optics as public rooms.
 // Bedroom: four original recessed ART-RF-DOT fixtures, no track or track aperture.
 for(const [i,x,z] of [[0,7.08,6.55],[1,8.82,6.55],[2,7.08,8.38],[3,8.82,8.38]])fixture('brspot'+i,'bedMain','rf-dot',x,z,{color:'white',lumen:310});
 // Bathroom: original recessed RF-DOT geometry, wet-zone protection to be verified for procurement.
 for(const [i,x] of [.975,2.10,3.30].entries())fixture('bathspot'+i,'bathMain','rf-dot',x,6.83,{color:'white',kelvin:3000,lumen:310});
 // Original FORMA GLASS RIBBED from the shared parametric catalog, not proxy geometry.
 fixture('brRibbedL','bedLeft','pg-s-ribbed',6.85,5.942,{color:'bronze',kelvin:2700,suspension:1.42,lumen:420});
 fixture('brRibbedR','bedRight','pg-s-ribbed',9.15,5.942,{color:'bronze',kelvin:2700,suspension:1.42,lumen:420});
 rail('entry','entry',4.90,7.77,4.90,9.12);
 rail('hall','hall',4.90,5.25,4.90,7.45);
 rail('terrace','terrace',4.65,.92,4.65,4.45);
 rail('tv','tv',4.65,4.45,9.08,4.45);
 on('e1','entry','25-opt','entry',.55,{lumen:340});
 on('h1','hall','25-opt','hall',.34,{lumen:340});
 on('h2','hall','25-opt','hall',.77,{lumen:340});
 on('t1','terrace','25-opt','terrace',.23,{lumen:340});
 on('t2','terrace','25-opt','terrace',.80,{lumen:340});
 for(const [i,t] of [.38,.64,.87].entries())on('tv'+i,'tv','25-opt-rs','tv',t,{lumen:220,tilt:24,aim:270});
 const sq=[[1.725,.8905,3.725,.8905],[3.725,.8905,3.725,2.8905],[3.725,2.8905,1.725,2.8905],[1.725,2.8905,1.725,.8905]];
 for(const [i,q] of sq.entries()){const id=rail('k'+i,'kitchen',...q);on('kc'+i,'kitchen','25-opt',id,.27,{lumen:230});on('kd'+i,'kitchen','25-opt',id,.69,{lumen:340});}
 for(const [i,z,x,zz] of [[0,8.45,4.38,8.45],[1,8.45,5.15,8.45],[2,5.50,4.38,5.50],[3,5.50,5.42,5.50],[4,7.10,4.38,7.10],[5,7.10,5.42,7.10]])fixture('s'+i,i<2?'entrySpots':'hallSpots','rf-dot',x,zz,{color:'white',lumen:280});
 fixture('islandPendant','island','p-lineair-flat',2.725,1.8905,{color:'bronze',suspension:.94,lumen:750});
 fixture('livingPendant','living','p-congo-mult',7.72,2.06,{color:'bronze',suspension:.48,lumen:850});
 return arch;
}
const sizeOverrides={'25-t34':{h:.068},'25-opt':{w:.230,h:.044,lenses:6},'rf-dot':{w:.068,d:.068,h:.055,type:'recessRim'},'p-lineair-flat':{w:1.2,d:.028,h:.025},'p-congo-mult':{w:1.2,d:.6,h:.12}};
for(const [id,p] of Object.entries(sizeOverrides)){const f=R54_FIXTURES.find(x=>x.id===id);if(f)Object.assign(f,p);}
export function lightingHoles(){return layout().filter(a=>a.kind==='track54'||a.model==='rf-dot').map(a=>{if(a.kind==='track54'){const h=.0145;return [Math.min(a.a.x,a.b.x)-h,Math.max(a.a.x,a.b.x)+h,Math.min(a.a.z,a.b.z)-h,Math.max(a.a.z,a.b.z)+h]}const r=.027;return [a.a.x-r,a.a.x+r,a.a.z-r,a.a.z+r]})}
export function buildHouseLighting(T,parent,height,mobile=false){
 const arch=layout();S.arch=arch;
 const root=new T.Group();root.name='FORMA R38 · утверждённые группы освещения';parent.add(root);
 r54Three(T,root,null,{arch,height});
 const groups={};const matOwners=new WeakSet();let mobileCount=0;
 for(const a of arch){if(a.kind!=='light54')continue;const n=root.getObjectByName('FORMA_LIGHT_'+a.id);if(!n)continue;const z=groups[a.zone]||(groups[a.zone]={lights:[],materials:[]});n.userData.r38Zone=a.zone;
  n.traverse(o=>{if(o.isLight){const keep=!mobile||!['h2','t2','tv2','kc1','kd1','kc3','kd3'].includes(a.id);z.lights.push({o,intensity:o.intensity,keep});o.castShadow=false;}if(o.isMesh){o.castShadow=false;for(const m of [].concat(o.material||[])){if(m?.emissiveIntensity>0&&!matOwners.has(m)){matOwners.add(m);z.materials.push({m,intensity:m.emissiveIntensity});}}}});
 }
 function apply(values){for(const [id,z] of Object.entries(groups)){const n=clamp(Number(values[id])||0,0,100)/100;for(const {o,intensity,keep} of z.lights){o.intensity=intensity*n;o.visible=!!(n&&keep)}for(const {m,intensity} of z.materials)m.emissiveIntensity=intensity*n;}}
 function spec(){return arch.map(a=>a.kind==='track54'?{id:a.id,zone:a.zone,model:'MAG25 встроенный',lengthMm:Math.round(dist(a.a,a.b)*1000),fromMm:[Math.round(a.a.x*1000),Math.round(a.a.z*1000)],toMm:[Math.round(a.b.x*1000),Math.round(a.b.z*1000)]}:{id:a.id,zone:a.zone,model:r54F(a).name,positionMm:[Math.round(r54Pose(a).p.x*1000),Math.round(r54Pose(a).p.z*1000)],kelvin:a.kelvin,previewLumens:a.lumen});}
 apply({});return {root,apply,spec};
}
function r67DefaultDrop(f){return f.series==='pend-large'?.55:.65}
function r67Drop(f,a,H){return clamp(Number(a.suspension??r67DefaultDrop(f)),.10,Math.max(.10,H-f.h-.35))}
function r66Photometry(f,beam,flux){
 const diffuse=(f.type.startsWith('pendant-')&&f.beam>=85)||['surfaceDisc','surfacePanel','surfaceBar','surfaceOpal','line','lineTilt','puck','ball'].includes(f.type);
 const penumbra=diffuse?1:.99,innerRatio=1-penumbra;
 const half=clamp((Number(beam)||f.beam)*Math.PI/360,.087,Math.PI/3);
 let lo=half,hi=Math.min(Math.PI*.499,half*3.1);
 for(let k=0;k<28;k++){let mid=(lo+hi)/2;if((Math.cos(mid)+Math.cos(mid*innerRatio))/2>Math.cos(half))lo=mid;else hi=mid}
 const outer=(lo+hi)/2,ci=Math.cos(outer*innerRatio),coEdge=Math.cos(outer);
 let integral=0;
 for(let k=0;k<96;k++){let u=coEdge+(1-coEdge)*(k+.5)/96,x=clamp((u-coEdge)/(ci-coEdge),0,1);integral+=x*x*(3-2*x)}
 const omega=2*Math.PI*(1-coEdge)*integral/96;
 // Keep the nominal flux unchanged. These gains calibrate only the realtime display.
 const gain=diffuse?.26:.32;
 return {diffuse,penumbra,outer,omega,gain,cd:flux/Math.max(.001,omega)*gain,point:flux/(4*Math.PI)*gain}
}
// R70: approximate transmitted radiance of diffusing shades without expensive transparency,
// postprocessing or extra dynamic lights. Vertex colors preserve the soft luminance gradient in GLB.
function r70ShadeMaterial(T,f,kind,co,lum){
 const area=kind==='fabric'?Math.max(.018,Math.PI*f.w*f.h*.74):Math.max(.012,Math.PI*f.w*f.d*.60);
 const radiance=lum>0?Math.min(3.2,Math.max(.13,1.35*Math.pow(lum/Math.max(.025,area)/3500,.54))):0;
 const base=kind==='fabric'?0xe9dfca:kind==='seam'?0xc5b99f:0xe9e5db;
 const mat=new T.MeshStandardMaterial({color:base,roughness:kind==='fabric'||kind==='seam'?.96:.44,metalness:0,side:T.DoubleSide,emissive:co,emissiveIntensity:radiance*(kind==='seam'?.56:kind==='fabric'?.88:1),vertexColors:kind==='fabric'});
 mat.userData.formaShade=kind;mat.userData.formaShadeRadiance=radiance;
 return mat;
}
function r70ShadeGradient(T,geo){
 const p=geo.attributes.position,arr=new Float32Array(p.count*3);let lo=Infinity,hi=-Infinity;
 for(let i=0;i<p.count;i++){lo=Math.min(lo,p.getY(i));hi=Math.max(hi,p.getY(i))}
 for(let i=0;i<p.count;i++){let t=(p.getY(i)-lo)/Math.max(.001,hi-lo),v=.79+.21*Math.exp(-Math.pow((t-.48)/.34,2));arr[i*3]=v;arr[i*3+1]=v;arr[i*3+2]=v;}
 geo.setAttribute('color',new T.BufferAttribute(arr,3));
}
function r54Three(T,group,onlyId=null,studio=null){
 const arch=studio?.arch||S.arch, height=studio?()=>studio.height:r54Height;
 let count=onlyId?Math.max(0,arch.filter(v=>v.kind==='light54'&&v.enabled!==false&&(v.lumen||0)>0&&(v.brightness??100)>0).findIndex(v=>v.id===onlyId)):0;
 const std=(color,roughness=.5,metalness=.2)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const dark=std(0x242629,.43,.52),white=std(0xe5e2dc,.48,.16),black=std(0x101214,.58,.13),edge=std(0x383b3d,.35,.64),copper=std(0xa58560,.40,.82),rubber=std(0x17191a,.86,.01),silver=std(0x8d9294,.23,.88),optic=new T.MeshPhysicalMaterial({color:0xc4c6c2,roughness:.17,metalness:.08,clearcoat:.75,clearcoatRoughness:.12});
 const mat=a=>a.color==='white'?white:a.color==='bronze'?copper:dark;
 function mesh(g,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
 function box(g,x,y,z,w,h,d,m){if(Math.min(w,h,d)<=0)return;return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
 // Rounded metal extrusions with flat faces and small manufactured edge radii.
 function rounded(g,x,y,z,w,h,d,m,r=.001){if(Math.min(w,h,d)<=0)return;r=Math.min(r,w*.24,h*.24,d*.24);if(r<.00015)return box(g,x,y,z,w,h,d,m);
  const a=w/2-r,b=h/2-r,q=new T.Shape();q.moveTo(-a,-b);q.lineTo(a,-b);q.lineTo(a,b);q.lineTo(-a,b);q.closePath();
  const geo=new T.ExtrudeGeometry(q,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1,curveSegments:1});geo.translate(0,0,-(d-2*r)/2);return mesh(g,geo,m,x,y,z)}
 function lathe(g,x,y,z,points,m,n=24){return mesh(g,new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),n),m,x,y,z)}
 function cyl(g,x,y,z,r,h,m,r2=r,n=24){if(r<=0||h<=0)return;return mesh(g,new T.CylinderGeometry(r2,r,h,n),m,x,y,z)}
 function shell(g,x,y,z,ro,ri,h,m,b=.001){b=Math.min(b,(ro-ri)*.35,h*.22);return lathe(g,x,y,z,[[ri,-h/2],[ro-b,-h/2],[ro,-h/2+b],[ro,h/2-b],[ro-b,h/2],[ri,h/2],[ri,-h/2]],m)}
 function disk(g,x,y,z,r,h,m){return lathe(g,x,y,z,[[0,-h/2],[r*.94,-h/2],[r,-h*.24],[r,h*.24],[r*.94,h/2],[0,h/2]],m)}
 function lens(g,x,y,z,r,em){let h=Math.min(.009,r*.45);shell(g,x,y+h*.65,z,r,r*.81,h*1.7,black,.0005);const lensMat=em.emissiveIntensity>0?em:optic;lathe(g,x,y,z,[[0,-h*.18],[r*.40,-h*.14],[r*.69,0],[r*.78,h*.32],[r*.78,h*.55],[0,h*.55]],lensMat,24);disk(g,x,y+h*.72,z,r*.57,Math.max(.0008,h*.18),em)}
 function tint(k){k=clamp(k,2200,6500)/100;let R=k<=66?255:329.698727446*Math.pow(k-60,-.1332047592),G=k<=66?99.4708025861*Math.log(k)-161.1195681661:288.1221695283*Math.pow(k-60,-.0755148492),B=k>=66?255:k<=19?0:138.5177312231*Math.log(k-10)-305.044792731;return new T.Color().setRGB(clamp(R/255,0,1),clamp(G/255,0,1),clamp(B/255,0,1),T.SRGBColorSpace)}
 for(let a of arch.filter(v=>v.kind==='track54'&&(!onlyId||v.id===onlyId))){
  let p=r54P(a),L=dist(a.a,a.b);if(L<.01)continue;
  let g=new T.Group(),m=mat(a),mid=lerp(a.a,a.b,.5),base=p.mount==='in'?0:-p.h,t=Math.min(.002,p.w*.12);
  g.position.set(mid.x,height(mid),mid.z);g.rotation.y=-Math.atan2(a.b.z-a.a.z,a.b.x-a.a.x);g.name='FORMA_TRACK_'+a.id;g.userData.formaLightId=a.id;
  rounded(g,0,base+p.h-t/2,0,L,t,p.w,m,.00045);
  rounded(g,0,base+p.h-.004,0,L,.003,p.w-2*t,rubber,.00035);
  for(let side of [-1,1]){
   let z=side*(p.w/2-t/2);
   rounded(g,0,base+p.h/2,z,L,p.h,t,m,.0005);
   rounded(g,0,base+.0015,side*(p.w/2-.0025),L,.003,.005,m,.00045);
   box(g,0,base+p.h*.52,side*(p.w/2-t-.001),L,.003,.002,rubber);
   box(g,0,base+p.h-.006,side*p.w*.22,L,.0018,.0022,copper);
   if(p.mount==='in'&&p.flange>p.w)rounded(g,0,base+.006,side*(p.w+p.flange)/4,L,.002,(p.flange-p.w)/2,m,.00035);
  }
  for(let side of [-1,1]){
   let end=side<0?a.a:a.b,connected=arch.some(v=>v.kind==='track54'&&v!==a&&v.profile===a.profile&&dist(end,project(end,v.a,v.b).q)<.004);
   if(!connected)rounded(g,side*(L/2-.0014),base+p.h/2,0,.0028,p.h,p.w,m,.0005);
  }
  group.add(g);
 }
 for(let a of arch.filter(v=>v.kind==='light54'&&(!onlyId||v.id===onlyId))){
  let f=r54F(a),t=r54Track(a);if(a.trackId&&!t)continue;
  let {p,angle}=r54Pose(a),g=new T.Group(),m=mat(a),y=height(p)-(t&&r54P(t).mount==='on'?r54P(t).h:0),lum=Math.max(0,a.lumen||0)*(a.brightness??100)/100*(a.enabled===false?0:1),co=tint(a.kelvin||3000),em=new T.MeshStandardMaterial({color:lum?co:0xd8d9d4,emissive:co,emissiveIntensity:lum?.38+.45*Math.min(1,lum/1200):0,roughness:.32,metalness:.02});
  g.position.set(p.x,y,p.z);g.rotation.y=-angle;g.name='FORMA_LIGHT_'+a.id;g.userData.formaLightId=a.id;
  let moving=new T.Group();moving.userData.formaMoving=true;g.add(moving);let emitter=new T.Vector3(0,-f.h,0),linear=['line','lineTilt','optic','opticTilt'].includes(f.type),recess=f.type.startsWith('recess'),tiltable=r54CanAim(f),trackLike=t||/^\d+$/.test(f.series);
  if(trackLike){let width=Math.min((t?r54P(t).w:R54_PROFILES.find(q=>q.series===f.series)?.w||.027)-.004,f.d),l=linear?f.w:Math.min(.065,Math.max(.035,f.w));
   rounded(g,0,.004,0,l,.012,width,m,.0009);box(g,0,.011,0,l*.83,.002,width*.84,rubber);for(let sign of [-1,1])box(g,sign*l*.29,.0125,0,.004,.0012,width*.58,copper);
  }
  if(f.type.startsWith('pendant-')){
   const shape=f.type.slice(8),w=f.w,d=f.d,h=f.h,r=w/2,drop=r67Drop(f,a,y);
   const fabric=r70ShadeMaterial(T,f,'fabric',co,lum);
   const weave=r70ShadeMaterial(T,f,'seam',co,lum);
   const felt=new T.MeshStandardMaterial({color:a.color==='white'?0xd5c8ae:0x57534c,roughness:1,side:T.DoubleSide});
   const brass=a.color==='white'?white:copper;
   // R68: each cable ends at a real body attachment, not at a generic plane.
   const anchors=[],linearBody=['modules','modules4','blade','cell','flat','saber'].includes(shape)||shape.startsWith('glass-line'),ringBody=['ring','rings','diamond','quad','triangle'].includes(shape);
   const steel=new T.MeshStandardMaterial({color:0x9b9b99,metalness:.78,roughness:.36});
   const opal=r70ShadeMaterial(T,f,'opal',co,lum);
   function anchor(x,yy,z,cap=.007){anchors.push({x,y:yy,z,cap})}
   function ceilingCup(x,z,rad=.045){disk(g,x,-.002,z,rad*.96,.004,m);shell(g,x,-.015,z,rad,rad-.0015,.026,m,.0011);disk(g,x,-.027,z,rad-.0015,.003,m)}
   function join(parent,A,B,rr,material,tag){let av=new T.Vector3(...A),bv=new T.Vector3(...B),v=bv.clone().sub(av);if(v.length()<.0001)return;let p=av.clone().add(bv).multiplyScalar(.5),o=mesh(parent,new T.CylinderGeometry(rr,rr,v.length(),12),material,p.x,p.y,p.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());if(tag)o.userData.r68Part=tag;return o}
   function mountHardware(){
     const N=anchors.length;let central=!linearBody&&N>1,capR=Math.min(.18,Math.max(.05,Math.min(w,d)*.16));
     if(central)ceilingCup(0,0,capR);
     else if(linearBody){rounded(g,0,-.008,0,Math.min(w*.74,.90),.016,Math.max(.026,Math.min(.10,d*.8)),m,.003);rounded(g,0,-.017,0,Math.min(w*.71,.87),.003,Math.max(.023,Math.min(.094,d*.75)),edge,.001)}
     else ceilingCup(0,0,Math.max(.034,Math.min(.065,w*.27)));
     anchors.forEach((v,i)=>{
       const top=central?[v.x*capR/Math.max(.001,Math.hypot(v.x,v.z))*0.66,-.029,v.z*capR/Math.max(.001,Math.hypot(v.x,v.z))*0.66]:linearBody?[v.x*.91,-.019,v.z*.80]:[0,-.029,0];
       const B=[v.x,-drop+v.y,v.z],A=[top[0],top[1]-.010,top[2]],vec=new T.Vector3(...A).sub(new T.Vector3(...B)).normalize();
       const C=[B[0]+vec.x*.020,B[1]+vec.y*.020,B[2]+vec.z*.020],D=[B[0]+vec.x*.004,B[1]+vec.y*.004,B[2]+vec.z*.004];
       // Visible ferrule and threaded strain relief overlap the actual body by 2 mm.
       const foot=mesh(moving,new T.CylinderGeometry(v.cap,v.cap*1.10,.006,24),m,v.x,v.y-.001,v.z);foot.userData.r68Part='body-anchor';
       join(g,[top[0],top[1]+.003,top[2]],A,.0055,steel,'ceiling-gripper');
       join(g,B,C,Math.max(.003,v.cap*.48),steel,'body-gripper');
       join(g,A,C,N===1?.0021:.00125,N===1?rubber:steel,'suspension');
       if(i===0&&N>1){let e=[A[0]+.009,A[1]+.003,A[2]],b=[B[0],B[1],B[2]],curve=new T.CatmullRomCurve3([new T.Vector3(...e),new T.Vector3((e[0]+b[0])/2+.012,(e[1]+b[1])/2,(e[2]+b[2])/2),new T.Vector3(...b)]);let cable=mesh(g,new T.TubeGeometry(curve,24,.0018,8,false),rubber);cable.userData.r68Part='power-cable';join(g,[e[0],e[1]+.006,e[2]],e,.004,rubber)}
     });
     g.userData.r68Anchors=anchors.map(v=>({...v}));g.userData.r68Drop=drop;
   }
   moving.position.y=-drop;
   function profile(points,material=m){let o=lathe(moving,0,0,0,[...points].reverse(),material,48);o.scale.z=d/w;if(material===fabric)r70ShadeGradient(T,o.geometry);return o}
   function line3(A,B,r,material){let av=new T.Vector3(...A),bv=new T.Vector3(...B),v=bv.clone().sub(av),p=av.clone().add(bv).multiplyScalar(.5),o=mesh(moving,new T.CylinderGeometry(r,r,v.length(),12),material,p.x,p.y,p.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
   function tubePath(points,r,material){let c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));mesh(moving,new T.TubeGeometry(c,Math.min(96,points.length*10),r,10,false),material)}
   function torus(rad,t,y,material){let o=mesh(moving,new T.TorusGeometry(rad,t,12,64),material,0,y,0);o.rotation.x=Math.PI/2;return o}
   function head(x,y,z,rr,hh,material=m){shell(moving,x,y-hh/2,z,rr,rr*.85,hh,material,.0012);disk(moving,x,y-.003,z,rr*.85,.005,material);lens(moving,x,y-hh+.005,z,rr*.73,em)}
   if(shape.startsWith('glass-')){
     // R71 original FORMA glass collection: low-cost blended glass, visible inner emitters,
     // closed double-wall shade rims and individually mounted stems; no screen-space refraction.
     const type=shape.slice(6),large=f.series==='pend-large',parts=type.split('-'),variant=parts[1]||'',base=parts[0];
     // Individually authored silhouette control points (normalized radius, height).
     // These are design studies, not measurements from unavailable reference photographs.
     const P={
       sphere:[[.20,0],[.38,.035],[.66,.10],[.88,.22],[.98,.39],[1,.50],[.96,.68],[.79,.83],[.49,.95],[.10,1]],
       smoke:[[.24,0],[.48,.06],[.77,.16],[.94,.30],[1,.48],[.94,.68],[.76,.86],[.48,.95],[.18,1]],
       drop:[[.13,0],[.17,.09],[.30,.26],[.53,.43],[.78,.60],[.99,.76],[.90,.89],[.62,.97],[.12,1]],
       flute:[[.70,0],[.87,.025],[1,.06],[1,.93],[.94,.98],[.85,1]],
       opal:[[.18,0],[.40,.035],[.72,.13],[.93,.29],[1,.48],[.92,.72],[.64,.89],[.28,.97],[.08,1]],
       cone:[[.24,0],[.30,.07],[.46,.32],[.68,.64],[.92,.94],[1,1]],
       tube:[[.66,0],[.90,.022],[1,.065],[1,.93],[.98,.98],[.91,1]],
       bell:[[.25,0],[.30,.12],[.38,.31],[.52,.56],[.74,.81],[.91,.94],[1,1]],
       cognac:[[.29,0],[.40,.07],[.53,.22],[.65,.43],[.77,.65],[.90,.88],[1,1]],
       oval:[[.18,0],[.50,.075],[.78,.20],[.97,.41],[1,.53],[.89,.75],[.56,.91],[.15,1]],
       disc:[[.19,0],[.48,.04],[.82,.15],[.98,.34],[1,.50],[.94,.68],[.67,.88],[.17,1]],
       flask:[[.27,0],[.27,.28],[.35,.34],[.71,.42],[.94,.57],[1,.71],[.82,.90],[.24,1]],
       petal:[[.18,0],[.38,.12],[.72,.28],[.96,.46],[1,.60],[.83,.77],[.57,.91],[.26,1]],
       double:[[.19,0],[.65,.08],[.82,.21],[.58,.38],[.35,.47],[.70,.57],[1,.71],[.88,.87],[.23,1]],
       ice:[[.65,0],[.88,.09],[.98,.23],[.88,.39],[1,.58],[.90,.78],[.72,.95],[.55,1]]
     };
     const profileKey=f.id==='pg-s-smoke'?'smoke':f.id==='pg-s-cognac'?'cognac':base;
     function radiusAt(key,t){const a=P[key]||P.sphere;if(t<=0)return a[0][0];if(t>=1)return a[a.length-1][0];let i=Math.max(0,a.findIndex((v,i)=>i>0&&v[1]>=t)-1),A=a[i],B=a[i+1],span=Math.max(.0001,B[1]-A[1]),q=(t-A[1])/span,d=(B[0]-A[0])/span;const slope=(u,v)=>u*v<=0?0:2*u*v/(u+v);let prev=i>0?(A[0]-a[i-1][0])/(A[1]-a[i-1][1]):d,next=i+2<a.length?(a[i+2][0]-B[0])/(a[i+2][1]-B[1]):d,m0=slope(prev,d)*span,m1=slope(d,next)*span,q2=q*q,q3=q2*q;return (2*q3-3*q2+1)*A[0]+(q3-2*q2+q)*m0+(-2*q3+3*q2)*B[0]+(q3-q2)*m1}
     function glassSurface(pts,x,y,z,mat,kind,style){
       const high=a.glassQuality==='physical'||(a.glassQuality==null&&typeof matchMedia==='function'&&!matchMedia('(pointer:coarse)').matches),radial=kind==='ice'?16:style==='flute'?(high?96:64):(high?64:32),wall=style==='ice'?.004:style==='flute'?.0032:.0025,inner=pts.map(([rr,yy])=>[Math.max(.001,rr-wall),yy]).reverse(),closed=[...pts,...inner,pts[0]],pos=[],idx=[];
       for(let j=0;j<closed.length;j++){let [r0,yy]=closed[j],t=Math.abs(yy)/Math.max(.001,Math.abs(pts[pts.length-1][1]));for(let k=0;k<=radial;k++){let th=k*2*Math.PI/radial,amp=kind==='petal'?.14*Math.sin(Math.PI*t)*Math.cos(6*th):style==='flute'?.048*Math.cos(16*th):kind==='ice'?.09*Math.cos(6*th+t*1.1):0;let rr=r0*(1+amp);pos.push(rr*Math.cos(th),yy,rr*Math.sin(th))}}
       for(let j=0;j<closed.length-1;j++)for(let k=0;k<radial;k++){let a=j*(radial+1)+k,b=a+radial+1;idx.push(a,a+1,b,b,a+1,b+1)}
       const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();const normals=geo.attributes.normal;for(let j=0;j<closed.length;j++){let i=j*(radial+1),k=i+radial,n=new T.Vector3(normals.getX(i)+normals.getX(k),normals.getY(i)+normals.getY(k),normals.getZ(i)+normals.getZ(k)).normalize();normals.setXYZ(i,n.x,n.y,n.z);normals.setXYZ(k,n.x,n.y,n.z)}
       return mesh(moving,geo,mat,x,y,z);
     }
     function glassMat(style){
       const physical=a.glassQuality==='physical'||(a.glassQuality==null&&typeof matchMedia==='function'&&!matchMedia('(pointer:coarse)').matches);
       const presets={
         clear:{color:0xffffff,roughness:.035,transmission:.985,thickness:.005,attenuationColor:0xf9fcff,attenuationDistance:.75,opacity:.11},
         smoke:{color:0x53575a,roughness:.055,transmission:.96,thickness:.009,attenuationColor:0x41494f,attenuationDistance:.026,opacity:.37},
         amber:{color:0xbb7937,roughness:.045,transmission:.97,thickness:.007,attenuationColor:0xb36a24,attenuationDistance:.032,opacity:.31},
         flute:{color:0xffffff,roughness:.095,transmission:.97,thickness:.008,attenuationColor:0xf1f6f7,attenuationDistance:.45,opacity:.19},
         ice:{color:0xf3f8fa,roughness:.11,transmission:.97,thickness:.012,attenuationColor:0xe9f3f6,attenuationDistance:.40,opacity:.23}
       };
       if(style==='opal'){
         let gm=r70ShadeMaterial(T,f,'opal',co,lum);gm.emissiveIntensity=Math.min(.70,gm.emissiveIntensity*.75);
         gm.roughness=.43;gm.color.setHex(0xf0ede5);gm.userData.formaGlass='opal';return gm;
       }
       const p=presets[style]||presets.clear;
       const gm=new T.MeshPhysicalMaterial({
         color:physical?0xffffff:p.color,metalness:0,roughness:p.roughness,ior:1.50,
         transmission:physical?p.transmission:0,thickness:physical?p.thickness:0,
         attenuationColor:new T.Color(p.attenuationColor),attenuationDistance:p.attenuationDistance,
         transparent:!physical,opacity:physical?1:p.opacity,depthWrite:physical,side:T.FrontSide,
         clearcoat:physical?0:.92,clearcoatRoughness:.035,envMapIntensity:physical?1.35:2.1
       });
       gm.userData.formaGlass=style||'clear';gm.userData.formaGlassQuality=physical?'physical':'fast';
       // R75: directional reflection of broad windows / narrow softboxes on the curved surface.
       // No additional render pass in fast mode: specular highlights move with camera and normals.
       if(!physical){
         gm.onBeforeCompile=shader=>{
           shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
             vec3 formaN=normalize(normal);
             vec3 formaV=normalize(vViewPosition);
             float formaF=pow(1.0-clamp(abs(dot(formaN,formaV)),0.0,1.0),4.0);
             vec3 formaR=inverseTransformDirection(reflect(-formaV,formaN),viewMatrix);
             float formaAz=atan(formaR.z,formaR.x);
             float formaStripA=exp(-pow(abs(sin(0.5*(formaAz-0.65)))*12.0,2.0))*smoothstep(-0.88,-0.48,formaR.y)*(1.0-smoothstep(0.65,0.93,formaR.y));
             float formaStripB=exp(-pow(abs(sin(0.5*(formaAz-2.7)))*19.0,2.0))*smoothstep(-0.72,-0.30,formaR.y)*(1.0-smoothstep(0.63,0.90,formaR.y));
             float formaWindow=clamp(formaStripA+0.65*formaStripB,0.0,1.0);
             float formaReflect=clamp(0.10+0.40*formaF+0.78*formaWindow,0.0,0.95);
             outgoingLight=mix(outgoingLight*0.68+diffuseColor.rgb*0.32,vec3(2.5,2.44,2.34),formaWindow*0.85+formaF*0.10);
             diffuseColor.a=clamp(diffuseColor.a*0.82+formaReflect*0.62,0.05,0.92);
             #include <opaque_fragment>`);
         };
         gm.customProgramCacheKey=()=> 'forma-glass-reflection-r75';
       }
       return gm;
     }
     function shade(x,y,z,ww,hh,kind,style){
       const R=ww/2,mat=glassMat(style),rim=style==='opal'?opal:steel,pts=[];
       const key=large?(kind==='tube'&&style==='flute'?'flute':kind):profileKey;
       const detail=mat.userData.formaGlassQuality==='fast'?32:56;for(let j=0;j<=detail;j++){let t=j/detail;pts.push([R*radiusAt(key,t),-hh*t])}
       let glass=glassSurface(pts,x,y,z,mat,kind,style);glass.renderOrder=mat.transparent?3:0;glass.castShadow=style==='opal';glass.userData.formaGlassShade=true;
       const topR=Math.max(.008,pts[0][0]*.91);
       disk(moving,x,y-.004,z,topR,.008,brass);
       cyl(moving,x,y+.006,z,Math.max(.004,Math.min(.011,topR*.42)),.016,brass);
       // Visible luminous core, independent of the photometric light gain.
       // Locate it in the wider part of each shade rather than behind the narrow top neck.
       const tube=kind==='tube'||kind==='ice'||style==='flute',centerT=tube?.47:key==='drop'?.64:key==='flask'?.58:key==='cone'||key==='bell'||key==='cognac'?.53:key==='double'?.70:.47;
       const bulbR=Math.max(.003,Math.min(R*.24,.022,R*radiusAt(key,centerT)*.50)),bulbH=Math.min(hh*.24,.068);
       const powerFraction=Math.max(0,Math.min(1,lum/Math.max(1,r60Flux(f,r60Max(f)))));
       const luminous=lum>0?Math.min(8.5,2.2+5.4*Math.sqrt(powerFraction)):0;
       const bulbColor=co.clone().lerp(new T.Color(0xffffff),.22);
       const bulbMat=new T.MeshStandardMaterial({color:0xe9e5d8,roughness:.34,metalness:0,emissive:bulbColor,emissiveIntensity:luminous});
       bulbMat.userData.formaShade='inner-diffuser';bulbMat.userData.formaBulb=true;
       const bulbY=y-hh*centerT,topY=tube?y-hh*.16:bulbY+Math.max(bulbR,bulbH/2),socketR=Math.max(.003,Math.min(.012,bulbR*.63,R*radiusAt(key,.03)*.74));
       cyl(moving,x,(y+topY)/2,z,Math.min(.003,socketR*.5),Math.max(.004,y-topY),brass);
       cyl(moving,x,topY+.004,z,socketR,.009,brass);
       if(tube){let bar=cyl(moving,x,bulbY,z,Math.max(.003,R*.095),hh*.60,bulbMat);bar.userData.formaInternalDiffuser=true;bar.userData.formaBulb=true;disk(moving,x,bulbY-hh*.30,z,Math.max(.004,R*.105),.003,brass)}
       else{let bulb=mesh(moving,new T.SphereGeometry(bulbR,28,18),bulbMat,x,bulbY,z);bulb.scale.y=Math.max(1,bulbH/(2*bulbR));bulb.userData.formaBulb=true;}
       (moving.userData.r75Emitters??=[]).push([x,bulbY,z]);
       const last=pts[pts.length-1][0];if(['cone','bell','tube','ice','flute'].includes(kind))shell(moving,x,y-hh+.0015,z,last,Math.max(.001,last-.0025),.003,mat,.0006);
     }
     if(!large){
       const kind=base==='flute'?'tube':base,style=base==='opal'?'opal':base==='flute'?'flute':base==='ice'?'ice':variant||'clear';
       shade(0,0,0,w,h,kind,style);anchor(0,.014,0,.006);
       if(f.id==='pg-s-flask'){let rr=w/2*radiusAt('flask',.28);shell(moving,0,-h*.28,0,rr+.0015,rr-.0008,.006,brass,.0006);}
     }else{
       const railStyle=variant==='opal'?'opal':variant==='amber'?'amber':variant==='smoke'?'smoke':variant==='flute'?'flute':'clear',kind=variant==='bell'?'bell':variant==='petal'?'petal':variant==='flute'?'tube':base==='disc'?'disc':'sphere';
       if(base==='line'){
         const barW=w*.94,barD=Math.min(.045,d*.22);rounded(moving,0,-.015,0,barW,.030,barD,m,.004);
         for(let j=0;j<5;j++){let x=w*((j+.5)/5-.5)*.88,yy=-.035-(base==='line'&&variant==='amber'?[.04,.23,.08,.23,.04][j]:variant==='bell'?.10:.03)*h,ww=Math.min(w/5*.85,d*.85)*(variant==='amber'?[.83,1,.91,1,.83][j]:1),hh=Math.min(h*.70,ww*(variant==='amber'?1.48:variant==='bell'?.85:1.04));cyl(moving,x,(yy-.03)/2,0,.0045,Math.abs(yy+.03)+.004,brass);shade(x,yy,0,ww,hh,variant==='amber'?(j%2?'oval':'drop'):kind,railStyle)}
         for(let x of [-w*.34,w*.34])anchor(x,0,0,.008);
       }else if(['ring','tier','disc'].includes(base)){
         const R=w*.37,n=base==='tier'?8:base==='disc'?6:8;
         torus(R,.012,-.018,m);
         for(let j=0;j<n;j++){let q=j*2*Math.PI/n,x=Math.cos(q)*R,z=Math.sin(q)*R*d/w,ww=Math.min(w*.23,2*Math.PI*R/n*.81),hh=Math.min(h*.67,ww*1.32);cyl(moving,x,-.035,z,.0045,.035,brass);shade(x,-.052,z,ww,base==='disc'?hh*.55:variant==='flute'?hh*1.18:hh,kind,railStyle)}
         if(base==='tier'){let rr=R*.54;torus(rr,.010,-h*.46,m);for(let j=0;j<4;j++){let q=j*Math.PI/2,x=Math.cos(q)*rr,z=Math.sin(q)*rr;line3([Math.cos(q)*R,-.018,Math.sin(q)*R],[x,-h*.46,z],.005,brass);shade(x,-h*.48,z,w*.15,h*.44,'sphere','opal')}}
         for(let j=0;j<3;j++){let q=j*2*Math.PI/3;anchor(Math.cos(q)*R,-.006,Math.sin(q)*R,.007)}
       }else if(base==='branch'){
         let spine=[[-w*.42,-.017,0],[-w*.21,-.035,d*.035],[0,-.022,0],[w*.21,-.035,-d*.035],[w*.42,-.017,0]];tubePath(spine,.009,brass);
         const branchLayout=[[-.42,-.19,.24],[-.27,.28,.34],[-.14,-.27,.51],[0,.15,.38],[.14,.28,.52],[.29,-.25,.31],[.43,.17,.22]];
         for(let j=0;j<7;j++){let [xx,zz,tt]=branchLayout[j],x=w*xx,z=d*zz,yy=-h*tt,ww=Math.min(w*.16,d*.27)*(j%3===0?1:.87);tubePath([[x*.62,-.024,0],[x*.87,-h*tt*.32,z*.55],[x,yy+.023,z],[x,yy+.010,z]],.0048,brass);shade(x,yy,z,ww,Math.min(h*.44,ww*(variant==='opal'?1:.93)),kind,railStyle)}
         rounded(moving,-w*.29,-.012,0,.025,.025,.025,brass,.003);rounded(moving,w*.29,-.012,0,.025,.025,.025,brass,.003);
         for(let x of [-w*.29,w*.29])anchor(x,-.003,0,.009);
       }else{
         const n=base==='waterfall'?15:base==='spiral'?12:base==='cascade'?9:7,R=w*.37,plateH=.025;
         if(base==='waterfall')rounded(moving,0,-plateH/2,0,w*.89,plateH,d*.89,m,.012);else disk(moving,0,-plateH/2,0,w*.43,plateH,m);
         for(let j=0;j<n;j++){let q=base==='spiral'?j*2*Math.PI/6:j*2.399963,rr=base==='spiral'?R*.86:R*(j===0?.12:.35+.65*Math.sqrt(j/(n-1))),x=base==='waterfall'?w*((j%5)-2)*.15:Math.cos(q)*rr,z=base==='waterfall'?d*(Math.floor(j/5)-1)*.25:Math.sin(q)*rr*d/w,t=base==='spiral'?j/(n-1):base==='cluster'?[.16,.52,.30,.70,.42,.18,.60][j]:base==='waterfall'?(.13+.72*(j%5)/4+.10*Math.floor(j/5)):((j*7)%n)/(n-1),ww=Math.min(w*.23,base==='waterfall'?.12:.19)*(base==='cluster'?[1.15,.85,1,.77,1.08,.91,.95][j]:1),hh=Math.min(h*.30,ww*(base==='waterfall'?1.75:1.12)),yy=-.055-t*Math.max(.04,h-hh-.075);cyl(moving,x,-.034,z,.006,.010,steel);cyl(moving,x,(yy-.035)/2,z,.0018,Math.abs(yy+.035),rubber);shade(x,yy,z,ww,hh,base==='waterfall'?'drop':base==='spiral'?'oval':kind,railStyle)}
         if(base==='waterfall'){for(let x of [-w*.29,w*.29])for(let z of [-d*.26,d*.26])anchor(x,0,z,.009)}
         else{for(let j=0;j<3;j++){let q=j*2*Math.PI/3;anchor(Math.cos(q)*R*.77,0,Math.sin(q)*R*.77*d/w,.008)}}
       }
     }
   }else if(['pipe','tube','rib','rod','taper'].includes(shape)){
     if(shape==='taper'){profile([[r*.35,0],[r*.55,-h*.15],[r,-h],[r*.81,-h],[r*.28,-.005],[r*.35,0]]);lens(moving,0,-h+.006,0,r*.76,em)}
     else if(shape==='rod'){cyl(moving,0,-h/2,0,r,h*.92,em);disk(moving,0,-.015,0,r,.03,m);disk(moving,0,-h+.012,0,r,.024,m)}
     else{head(0,0,0,r,h,shape==='rib'?brass:m);if(shape==='rib')for(let j=0;j<28;j++){let t=j*Math.PI/14;cyl(moving,Math.cos(t)*r*.98,-h/2,Math.sin(t)*r*.98,r*.05,h*.86,brass)}}
   }else if(['dome','bell','felt','silk','oval','candy','saucer','petal','reflect','drum','disc','tor'].includes(shape)){
     if(shape==='disc'||shape==='tor'){profile([[0,0],[r*.90,0],[r,-h*.18],[r,-h*.85],[r*.9,-h],[0,-h]],m);disk(moving,0,-.002,0,r*.87,.004,m);disk(moving,0,-h-.002,0,r*.92,.006,em)}
     else if(shape==='drum'){shell(moving,0,-h/2,0,r,r*.97,h,m,.002);disk(moving,0,-h+.008,0,r*.95,.008,em);disk(moving,0,-.005,0,r*.92,.01,m)}
     else if(shape==='silk'||shape==='oval'||shape==='candy'){const pts=[];for(let j=0;j<=32;j++){let t=j/32,k=Math.sin(Math.PI*t);pts.push([r*Math.max(.075,Math.pow(k,.78)*(1+.045*Math.cos(t*10*Math.PI))),-h*t])}profile(pts,fabric);const inner=pts.map(([rr,yy])=>[Math.max(.001,rr-.0018),yy]).reverse();profile(inner,fabric);for(let j=0;j<24;j++){let th=j*Math.PI/12,ps=pts.map(([rr,yy])=>[(rr+.0004)*Math.cos(th),yy,(rr+.0004)*Math.sin(th)*d/w]);tubePath(ps,.00065,weave)}shell(moving,0,-.006,0,r*.079,r*.063,.012,m,.001);shell(moving,0,-h+.006,0,r*.079,r*.063,.012,m,.001);disk(moving,0,-h+.011,0,r*.064,.004,opal);cyl(moving,0,-h*.27,0,.004,h*.54,m);mesh(moving,new T.SphereGeometry(Math.min(.035,r*.22),20,12),opal,0,-h*.52,0)}
     else {let top=shape==='bell'?.26:shape==='felt'?.20:shape==='reflect'?.10:.14,bulge=shape==='dome'?.68:shape==='petal'?.60:shape==='saucer'?.88:.43;profile([[r*top,0],[r*(top+.12),-h*.1],[r*bulge,-h*.28],[r*.89,-h*.65],[r,-h*.96],[r*.98,-h],[r*.94,-h*.97],[r*.85,-h*.65],[r*(bulge-.03),-h*.28],[r*top,-.01],[r*top,0]],shape==='felt'?felt:shape==='reflect'?brass:m);if(shape==='petal')for(let j=0;j<6;j++){let t=j*Math.PI/3;let o=mesh(moving,new T.SphereGeometry(r*.39,16,10),m,Math.cos(t)*r*.53,-h*.46,Math.sin(t)*r*.53);o.scale.y=.25}shell(moving,0,-h*.965,0,r*.985,r*.965,.008,shape==='felt'?felt:brass,.001);disk(moving,0,-h*.89,0,r*.48,.009,opal);cyl(moving,0,-h*.28,0,.005,h*.56,m);disk(moving,0,-h*.58,0,r*.17,.018,brass)}
   }else if(['ring','rings','diamond','quad','triangle'].includes(shape)){
     let rad=r*.94,t=Math.min(.025,h*.23);
     if(shape==='ring'||shape==='rings'){if(f.id==='p-congo-mult'){for(const sign of [-1,1]){const points=Array.from({length:97},(_,i)=>{const a=i/96*2*Math.PI,x=Math.cos(a)*.56,z=Math.sin(a)*.21,ang=sign*.23;return [x*Math.cos(ang)-z*Math.sin(ang),-h*(sign<0?.29:.68),x*Math.sin(ang)+z*Math.cos(ang)]});tubePath(points,.009,m);tubePath(points.map(([x,y,z])=>[x,y-.007,z]),.005,em)}}else{torus(rad,t,-h*.35,m);torus(rad,t*.64,-h*.35-t*.63,em);if(shape==='rings'){torus(rad*.65,t,-h*.82,m);torus(rad*.65,t*.64,-h*.82-t*.63,em);}}}
     else{let n=shape==='triangle'?3:shape==='quad'?4:8,pts=Array.from({length:n},(_,i)=>{let a=(i+.5)*2*Math.PI/n;return [rad*Math.cos(a),-h*.44,rad*Math.sin(a)*d/w]});for(let i=0;i<n;i++){let A=pts[i],B=pts[(i+1)%n];line3(A,B,t,m);line3([A[0],A[1]-t*.8,A[2]],[B[0],B[1]-t*.8,B[2]],t*.6,em)}}
   }else if(['modules','modules4','blade','cell','flat','saber'].includes(shape)){
     let n=shape==='modules'?3:shape==='modules4'?4:shape==='cell'?12:0;
     rounded(moving,0,-h*.18,0,w,Math.min(h*.35,.045),d,m,.002);
     if(n&&shape!=='cell')for(let j=0;j<n;j++)head(w*((j+.5)/n-.5),-h*.22,0,Math.min(d*.39,.036),h*.74);
     else if(n)for(let j=0;j<n;j++)lens(moving,w*((j+.5)/n-.5),-h*.38,0,Math.min(d*.35,.019),em);
     else if(shape==='saber'){tubePath([[-w*.49,-h*.62,0],[-w*.22,-h*.24,d*.25],[w*.22,-h*.85,-d*.25],[w*.49,-h*.42,0]],.012,em);tubePath([[-w*.49,-h*.38,0],[-w*.20,-h*.75,-d*.25],[w*.20,-h*.22,d*.25],[w*.49,-h*.58,0]],.01,em)}
     else{rounded(moving,0,-h*.57,0,w*.99,h*.72,d*.98,m,.003);rounded(moving,0,-h*.94,0,w*.96,.005,d*.84,em,.002)}
   }else if(shape==='bead'||shape==='beads'||shape==='cascade'||shape==='vertical'){
     let n=shape==='bead'?2:shape==='beads'?5:shape==='cascade'?6:2;
     for(let j=0;j<n;j++){let t=(j+.5)/n,x=shape==='cascade'?Math.sin(j*2.4)*r*.58:0,z=shape==='cascade'?Math.cos(j*2.4)*r*.58:0,yy=-h*t,rr=Math.min(r*.48,h/n*.29);line3([x,0,z],[x,yy,z],.002,brass);let o=mesh(moving,new T.SphereGeometry(rr,32,20),j%2?brass:opal,x,yy,z);o.scale.y=shape==='vertical'?2.8:1.35;let extent=rr*o.scale.y;cyl(moving,x,yy+extent,z,Math.max(.003,rr*.20),.014,brass);cyl(moving,x,yy-extent,z,Math.max(.003,rr*.16),.009,brass)}
   }else if(shape==='loop'){let pts=[];for(let j=0;j<=48;j++){let t=j/48*2*Math.PI;pts.push([w*.46*Math.cos(t),-h*(.50+.34*Math.sin(t*2)),d*.46*Math.sin(t)])}tubePath(pts,.009,opal);}
   if(shape.startsWith('glass-')){ /* glass anchors already attached to the real carrier */ }
   else if(ringBody){
     let rad=r*.94,t=Math.min(.025,h*.23);
     if(shape==='ring'||shape==='rings'){if(f.id==='p-congo-mult'){for(const sign of [-1,1])for(const x of [-.40,.40]){const ang=sign*.23,z=.21*Math.sqrt(1-(x/.56)**2);anchor(x*Math.cos(ang)-z*Math.sin(ang),-h*(sign<0?.29:.68)+.009,x*Math.sin(ang)+z*Math.cos(ang),.005)}}else for(let j=0;j<3;j++){let q=j*2*Math.PI/3;anchor(Math.cos(q)*rad,-h*.35+t*.87,Math.sin(q)*rad,.007)}}
     else{let n=shape==='triangle'?3:shape==='quad'?4:8,ids=n===8?[0,2,4,6]:Array.from({length:n},(_,i)=>i);for(let j of ids){let q=(j+.5)*2*Math.PI/n;anchor(rad*Math.cos(q),-h*.44+t*.85,rad*Math.sin(q)*d/w,.007)}}
   }else if(linearBody){let yy=-h*.18+Math.min(h*.35,.045)/2;for(let x of [-w*.34,w*.34])anchor(x,yy,0,.008)}
   else if(shape==='loop'){for(let j=0;j<3;j++){let t=j*2*Math.PI/3;anchor(w*.46*Math.cos(t),-h*(.50+.34*Math.sin(t*2))+.008,d*.46*Math.sin(t),.007)}}
   else if(shape==='cascade'){let n=6,plateR=r*.72;disk(moving,0,-.007,0,plateR,.014,m);for(let j=0;j<n;j++){let x=Math.sin(j*2.4)*r*.58,z=Math.cos(j*2.4)*r*.58;cyl(moving,x,-.013,z,.005,.014,steel)}anchor(0,0,0,.012)}
   else if(shape==='disc'||shape==='tor'){for(let j=0;j<3;j++){let q=j*2*Math.PI/3;anchor(Math.cos(q)*r*.57,0,Math.sin(q)*r*.57,.008)}}
   else {let capR=Math.min(.023,Math.max(.006,r*.16));disk(moving,0,-.002,0,capR,.012,m);cyl(moving,0,.007,0,capR*.47,.012,brass);anchor(0,.013,0,capR*.54)}
   mountHardware();
   emitter.set(0,-h-.012,0);
  }else if(f.type.startsWith('surface')){
   const w=f.w,d=f.d,h=f.h,r=w/2,wall=.002;
   function cylinderHead(parent,x,z,rr,hh){
     shell(parent,x,-hh/2,z,rr,rr-wall,hh,m,.0014);
     disk(parent,x,-.003,z,rr-wall,.006,m);
     shell(parent,x,-hh+.009,z,rr-wall,rr*.70,.018,black,.0008);
     lathe(parent,x,-hh+.014,z,[[rr*.69,-.005],[rr*.56,.006],[rr*.46,.013]],silver,24);
     lens(parent,x,-hh+.009,z,rr*.65,em);
   }
   if(f.type==='surfaceCylinder'){
     disk(g,0,-.003,0,r*.94,.006,m);cylinderHead(moving,0,0,r,h);emitter.set(0,-h-.004,0);
   }else if(f.type==='surfaceCube'||f.type==='surfaceDuo'){
     rounded(g,0,-.004,0,w*.97,.008,d*.97,m,.0015);
     for(let sign of [-1,1]){rounded(moving,sign*(w/2-wall/2),-h/2,0,wall,h,d,m,.0005);rounded(moving,0,-h/2,sign*(d/2-wall/2),w-2*wall,h,wall,m,.0005)}
     rounded(moving,0,-.004,0,w-2*wall,.008,d-2*wall,m,.001);
     rounded(moving,0,-h+.008,0,w-2*wall,.012,d-2*wall,black,.001);
     for(let j=0;j<f.lenses;j++){let x=w*((j+.5)/f.lenses-.5);lens(moving,x,-h+.002,0,Math.min(d*.36,w/f.lenses*.36),em)}
     emitter.set(0,-h-.003,0);
   }else if(f.type==='surfaceDisc'){
     disk(g,0,-.004,0,r*.90,.008,m);shell(moving,0,-h/2,0,r,r*.90,h,m,.002);
     disk(moving,0,-h+.004,0,r*.91,.007,em);emitter.set(0,-h-.002,0);
   }else if(f.type==='surfacePanel'||f.type==='surfaceBar'){
     rounded(moving,0,-h/2,0,w,h,d,m,.002);
     rounded(moving,0,-h-.0005,0,w-.008,.003,d-.008,black,.001);
     rounded(moving,0,-h-.002,0,w-.014,.004,d-.014,em,.001);
     emitter.set(0,-h-.005,0);
   }else if(f.type==='surfaceGimbal'){
     shell(g,0,-.018,0,r,r*.82,.036,m,.0012);
     moving.position.y=-.027;
     for(let sign of [-1,1]){let pin=cyl(g,0,-.027,sign*r*.81,.005,.012,edge);pin.rotation.x=Math.PI/2}
     cylinderHead(moving,0,0,r*.72,h-.03);emitter.set(0,-h+.026,0);
   }else if(f.type==='surfaceCone'){
     disk(g,0,-.006,0,r*.57,.012,m);
     lathe(moving,0,0,0,[[r*.50,-.012],[r*.55,-.014],[r*.97,-h+.004],[r,-h],[r*.84,-h],[r*.79,-h+.009],[r*.43,-.018],[r*.50,-.012]],m,32);
     shell(moving,0,-h+.009,0,r*.84,r*.72,.017,black,.001);
     lens(moving,0,-h+.008,0,r*.67,em);emitter.set(0,-h-.003,0);
   }else if(f.type==='surfaceOpal'){
     disk(g,0,-.008,0,r*.98,.016,m);
     let pts=[];for(let j=0;j<=16;j++){let a=j*Math.PI/32;pts.push([r*.94*Math.cos(a),-.013-(h-.013)*Math.sin(a)])}
     lathe(moving,0,0,0,[...pts].reverse(),r70ShadeMaterial(T,f,'opal',co,lum),32);emitter.set(0,-h-.003,0);
   }
  }else if(linear){
   let h=Math.min(f.h,t?.h||.044),offset=t&&r54P(t).mount==='in'&&!tiltable?0:0;moving.position.y=offset;
   if(tiltable){moving.position.y=-.011;for(let sign of [-1,1]){let pin=cyl(g,0,-.009,sign*(f.d/2+.001),.004,.004,edge);pin.rotation.x=Math.PI/2}}
   const w=f.w,d=f.d,wall=Math.min(.002,d*.10),rim=.002;
   rounded(moving,0,-rim/2,0,w,rim,d,m,.0006);
   for(let sign of [-1,1]){rounded(moving,0,-h/2,sign*(d/2-wall/2),w,h,wall,m,.00055);rounded(moving,sign*(w/2-wall/2),-h/2,0,wall,h,d-2*wall,m,.0005)}
   if(f.lenses>1){rounded(moving,0,-h+.005,0,w-2*wall,.007,d-2*wall,black,.0007);for(let k=0;k<f.lenses;k++){let x=-w/2+w*(k+.5)/f.lenses,r=Math.min(d*.39,w/f.lenses*.36);lens(moving,x,-h+.003,0,r,em)}}
   else{rounded(moving,0,-h+.003,0,w-2*wall,.003,d-2*wall,rubber,.0005);rounded(moving,0,-h+.0015,0,w-2*wall-.001,.0025,d-2*wall-.001,em,.0006)}
   emitter.set(0,-h-.003,0);
  }else if(f.type==='ball'){
   let rad=f.w/2,drop=Math.max(rad+.013,f.h-rad);cyl(g,0,-.006,0,Math.min(rad*.32,.014),.012,m);cyl(g,0,-drop/2,0,.0024,drop,m);cyl(g,0,-drop+rad*.83,0,rad*.25,.011,m);
   let globe=r70ShadeMaterial(T,f,'opal',co,lum);mesh(moving,new T.SphereGeometry(rad,32,20),globe,0,-drop,0);emitter.set(0,-drop-rad,0);
  }else if(recess){
   let r=f.w/2,lip=f.type==='recessRim'?r*.76:r*.88;
   if(f.type==='recessSquare'){let rim=f.w*.065;for(let side of [-1,1]){box(g,side*(r-rim),.022,0,.005,.04,f.d-2*rim,black);box(g,0,.022,side*(r-rim),f.w-2*rim,.04,.005,black)}}
   else{if(f.type!=='recess')shell(g,0,.001,0,r,lip,.004,m,.0006);shell(g,0,.022,0,lip,lip*.83,.039,black);shell(g,0,.005,0,lip*.84,lip*.75,.007,edge)}
   if(tiltable){moving.position.y=.013;shell(moving,0,.008,0,lip*.73,lip*.61,.019,m);lens(moving,0,-.003,0,lip*.60,em);emitter.set(0,-.005,0)}
   else{lens(moving,0,.009,0,lip*.69,em);emitter.set(0,-.005,0)}
  }else if(f.type==='square'){
   let h=Math.max(.035,f.h-.03),w=f.w,d=f.d;rounded(g,0,-.012,0,.018,.026,.018,m,.001);moving.position.y=-.024;rounded(moving,0,-h/2,0,w,h,d,m,.0016);rounded(moving,0,-h-.0005,0,w*.90,.003,d*.90,black,.0007);lens(moving,0,-h-.002,0,w*.35,em);emitter.set(0,-h-.005,0);
  }else{
   let r=f.w/2,h=f.type==='puck'?.036:f.type==='pend'?.13:Math.max(.045,f.h-.035),drop=f.type==='pend'?Math.max(.05,f.h-h):f.type==='puck'?.024:.025;
   disk(g,0,-.006,0,trackLike?Math.min(.012,r*.72):r*.87,.011,m);disk(g,0,-.012,0,Math.min(r*.62,.011),.003,edge);
   cyl(g,0,-drop/2,0,f.type==='pend'?.0025:Math.min(.008,r*.4),drop,m);moving.position.y=-drop;
   if(tiltable){let pin=cyl(g,0,-drop,0,Math.min(.008,r*.44),Math.min(.02,r*1.2),edge);pin.rotation.x=Math.PI/2;for(let side of [-1,1]){let cap=cyl(g,0,-drop,side*Math.min(.010,r*.6),.0035,.0015,black);cap.rotation.x=Math.PI/2}}
   const wall=Math.min(.002,r*.12),b=Math.min(.0014,r*.08);
   shell(moving,0,-h/2,0,r,r-wall,h,m,b);
   disk(moving,0,-.003,0,r-wall,.005,m);
   shell(moving,0,-h+.006,0,r-wall,r*.73,.012,black,.0007);
   shell(moving,0,-h+.002,0,r*.95,r*.77,.004,m,.00055);
   // Set-back faceted optical chamber and a convex lens, not a flat luminous cap.
   lathe(moving,0,-h+.010,0,[[r*.65,-.006],[r*.56,0],[r*.48,.007],[r*.52,.009]],silver,24);
   lens(moving,0,-h+.006,0,r*.65,em);
   // Visible front optic for the shallow mini housing, inside the existing aperture.
   if(a.model==='on-mini'){const front=disk(moving,0,-h+.0015,0,r*.49,.0012,em);if(front){front.castShadow=false;front.userData.formaEmitterFace=true;}em.userData.formaEmitterFace=true;}
   emitter.set(0,-h-.003,0);
  }
  if(tiltable)moving.rotation.set(0,(a.aim||0)*Math.PI/180,(a.tilt||0)*Math.PI/180,'YZX');
  if(lum>0&&count<r54PreviewLimit()){
   const phot=r66Photometry(f,a.beam||f.beam,lum);
   let light;
   if(f.type.startsWith('pendant-')){
     let shape=f.type.slice(8),omni=shape.startsWith('glass-')||['silk','oval','candy','rod','bead','beads','cascade','vertical','saber','loop'].includes(shape),updown=['quad','triangle','cell','flat','reflect'].includes(shape);
     if(omni){const glass=shape.startsWith('glass-'),sources=moving.userData.r75Emitters,lightColor=glass&&a.previewWhiteBalance?co.clone().lerp(new T.Color(0xffffff),.26):co;light=new T.PointLight(lightColor,phot.point*(glass&&a.previewWhiteBalance?.78:1),0,2);if(sources?.length){let sum=new T.Vector3();for(const p of sources)sum.add(new T.Vector3(...p));light.position.copy(sum.divideScalar(sources.length))}else light.position.set(0,-f.h*.50,0);moving.add(light)}
     else{light=new T.SpotLight(co,phot.cd*(updown?.68:1),0,phot.outer,phot.penumbra,2);light.position.copy(emitter);let target=new T.Object3D();target.position.copy(emitter).add(new T.Vector3(0,-3,0));moving.add(light,target);light.target=target;
       if(updown&&count+1<r54PreviewLimit()){let up=new T.SpotLight(co,phot.cd*.32,0,Math.min(Math.PI*.48,phot.outer),1,2),target=new T.Object3D();up.position.set(0,.01,0);target.position.set(0,2,0);moving.add(up,target);up.target=target;count++}}
   }else if(f.type==='ball'){light=new T.PointLight(co,phot.point,0,2);light.position.set(0,emitter.y+f.w/2,0);moving.add(light)}
   else{light=new T.SpotLight(co,phot.cd,0,phot.outer,phot.penumbra,2);light.position.copy(emitter);let target=new T.Object3D();target.position.copy(emitter).add(new T.Vector3(0,-3,0));moving.add(light,target);light.target=target}
   light.userData.formaNominalBeam=a.beam||f.beam;light.userData.formaNominalFlux=lum;light.userData.formaPreviewGain=phot.gain;light.userData.formaPhotometry=phot.diffuse?'R66-diffuse':'R66-soft-spot';count++
  }
  group.add(g);
 }
}

