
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
let r60Placement={group:null,watts:null,kelvin:3000,brightness:100};
let r61LastTrack=null,r61ManualTrack=null;let r54Profile='25-in',r54Fixture='25-t34',r54Color='black',r54Show=false,r54Draft=null,r54Hover=null,r54Drag=null,r54AimPending=null;
function r54P(a){return R54_PROFILES.find(p=>p.id===a.profile)||R54_PROFILES[2]}
function r54F(a){return R54_FIXTURES.find(p=>p.id===a.model)||R54_FIXTURES[0]}
function r54Light(a){return a?.kind==='track54'||a?.kind==='light54'}
function r54Active(){return ['track54','light54','select54'].includes(tool)}
function r54Track(a){return S.arch.find(t=>t.kind==='track54'&&t.id===a.trackId)}
function r54Pose(a){let t=r54Track(a);if(!t)return {p:a.a,angle:a.rotation||0};return {p:lerp(t.a,t.b,clamp(a.t??.5,0,1)),angle:Math.atan2(t.b.z-t.a.z,t.b.x-t.a.x)}}
function r54Length(f){return ['line','lineTilt','optic','opticTilt'].includes(f.type)?f.w:Math.min(f.w,.12)}
function r54Fit(t,f,u,skip=null){let L=dist(t.a,t.b),half=r54Length(f)/2;if(u*L<half+.008||u*L>L-half-.008)return false;return !S.arch.some(a=>a.kind==='light54'&&a.trackId===t.id&&a.id!==skip&&Math.abs(a.t-u)*L<(r54Length(r54F(a))+2*half)/2+.015)}
function r54FindTrack(p,f,skip=null){let best=null,score=Math.max(.10,19/scale);for(let t of S.arch){if(t.kind!=='track54'||r54P(t).series!==f.series)continue;let q=project(p,t.a,t.b),d=dist(p,q.q);if(d<score){score=d;best={t,u:q.t,p:q.q,ok:r54Fit(t,f,q.t,skip)}}}return best}
function r54Snap(p,a=null){let q=gridSnap?{x:snap(p.x),z:snap(p.z)}:{...p};if(a&&ortho){if(Math.abs(q.x-a.x)>Math.abs(q.z-a.z))q.z=a.z;else q.x=a.x}let best=null,d=Math.max(.04,12/scale);for(let t of S.arch.filter(r=>r.kind==='track54'&&r.profile===r54Profile&&r.color===r54Color)){let candidates=[t.a,t.b,project(q,t.a,t.b).q];for(let v of candidates){if(a&&ortho&&Math.abs(v.x-a.x)>.001&&Math.abs(v.z-a.z)>.001)continue;if(dist(q,v)<d){d=dist(q,v);best=v}}}return best?{...best}:q}
function r54CanTrack(a,b,skip=null){if(dist(a,b)<.10)return false;return !S.arch.some(t=>{if(t.kind!=='track54'||t.id===skip)return false;let u=sub(b,a),v=sub(t.b,t.a);if(Math.abs(cross(u,v))>.00001||Math.abs(cross(u,sub(t.a,a)))>.00001)return false;let L=dist(a,b),p=dot(sub(t.a,a),u)/L,q=dot(sub(t.b,a),u)/L;return Math.min(L,Math.max(p,q))-Math.max(0,Math.min(p,q))>.005})}
function r54AddTrack(a,b){if(!r54CanTrack(a,b)){msg('Участок слишком короткий или совпадает с другим треком.');return false}let p=R54_PROFILES.find(v=>v.id===r54Profile);if(rooms.length&&!rooms.some(r=>inside(lerp(a,b,.5),r.poly))){msg('Трек должен находиться внутри помещения.');return false}checkpoint();let t={id:id(),kind:'track54',name:p.name,profile:p.id,a:{...a},b:{...b},width:p.w,height:p.h,color:r54Color};S.arch.push(t);r61LastTrack=t.id;refresh();return true}
function r54AddLight(p){let f=R54_FIXTURES.find(v=>v.id===r54Fixture),track=/^\d+$/.test(f.series),h=track?r54FindTrack(p,f):null;if(track&&r61ManualTrack&&h?.t.id!==r61ManualTrack){msg('Выбран другой трек. Нажмите на нужную шину.');return false}if(track&&(!h||!h.ok)){msg('Нужен свободный участок MAG'+f.series+'.');return false}let q=h?h.p:r54Snap(p);if(rooms.length&&!rooms.some(r=>inside(q,r.poly))){msg('Установите светильник внутри помещения.');return false}let a={id:id(),kind:'light54',name:f.name,model:f.id,a:{...q},b:{...q},width:f.w,length:f.d,height:f.h,suspension:f.series.startsWith('pend-')?(r60Placement.suspension??r67DefaultDrop(f)):undefined,color:r54Color,trackId:h?.t.id||null,t:h?.u??0,rotation:0,tilt:r54CanAim(f)?r60Placement.tilt??20:0,aim:r54CanAim(f)?r60Placement.aim??0:0,kelvin:r60Placement.kelvin,watts:r60Power(f,r60Placement.watts??f.power),lumen:r60Flux(f,r60Power(f,r60Placement.watts??f.power)),beam:r60Placement.beam??f.beam,brightness:r60Placement.brightness,enabled:true,lightGroup:r60Placement.group};checkpoint();S.arch.push(a);refresh();return true}
function r54RoomFit(a,b=a){if(!rooms.length)return true;return rooms.some(r=>{const n=Math.max(1,Math.ceil(dist(a,b)/.08));for(let i=0;i<=n;i++)if(!inside(lerp(a,b,i/n),r.poly))return false;return true})}
function r54Remove(a){if(!a||!S.arch.some(v=>v.id===a.id))return;const gone=new Set([a.id]);if(a.kind==='track54'){for(const v of S.arch)if(v.trackId===a.id)gone.add(v.id);if(gone.size>1&&!confirm('Удалить трек и '+(gone.size-1)+' установленных модулей?'))return;}checkpoint();S.arch=S.arch.filter(v=>!gone.has(v.id));for(const blocks of Object.values(S.electric||{})){if(!Array.isArray(blocks))continue;for(const block of blocks)for(const post of block.posts||[])if(Array.isArray(post.links))post.links=post.links.map(ids=>Array.isArray(ids)?ids.filter(id=>!gone.has(id)):[])}if(gone.has(r61LastTrack))r61LastTrack=null;if(gone.has(r61ManualTrack))r61ManualTrack=null;archSelected=null;refresh();msg('Удалено. Отменить — восстановить.');}
function r54Hit(p){const chosen=S.arch.find(a=>a.id===archSelected&&a.kind==='track54');if(chosen&&dist(p,project(p,chosen.a,chosen.b).q)<Math.max(.055,9/scale))return chosen;for(let a of [...S.arch].reverse())if(a.kind==='light54'&&dist(p,r54Pose(a).p)<Math.max(.09,12/scale,Math.min(a.width/2,.22)))return a;return S.arch.filter(a=>a.kind==='track54').find(a=>dist(p,project(p,a.a,a.b).q)<Math.max(.055,9/scale))||null}
function r54Begin(e,p){if(!r54Active()){if(tool!=='select'||!r54Show||!r54Hit(p))return false;choose('select54')}if(tool==='select54'&&r54AimPending&&archSelected===r54AimPending){r54Draft={id:e.pointerId,aim:true};try{cv.setPointerCapture(e.pointerId)}catch{}return true}r54AimPending=null;r54Hover=p;r54Draft={id:e.pointerId,p:{...p},x:e.clientX,y:e.clientY,prior:start?{...start}:null};if(tool==='track54'&&!start)start=r54Snap(p);if(tool==='select54'){let a=r54Hit(p);archSelected=a?.id||null;selected=null;openSelected=null;selectedRoom=null;if(a?.kind==='light54'||a?.kind==='track54')r54Drag={id:e.pointerId,a,orig:{...a.a},end:{...a.b},t:a.t,moved:false};refresh()}try{cv.setPointerCapture(e.pointerId)}catch{}draw();return true}
function r54Move(e){if(!r54Active())return false;r54Hover=point(e);if(r54Drag&&r54Draft?.id===e.pointerId){let d=r54Drag;if(Math.hypot(e.clientX-r54Draft.x,e.clientY-r54Draft.y)>5){if(d.a.kind==='track54'){let dx=r54Hover.x-r54Draft.p.x,dz=r54Hover.z-r54Draft.p.z;if(gridSnap){dx=snap(dx);dz=snap(dz)}const a={x:d.orig.x+dx,z:d.orig.z+dz},b={x:d.end.x+dx,z:d.end.z+dz};if(r54CanTrack(a,b,d.a.id)&&r54RoomFit(a,b)){if(!d.moved){checkpoint();d.moved=true}d.a.a=a;d.a.b=b;for(const f of S.arch.filter(v=>v.kind==='light54'&&v.trackId===d.a.id)){const p=lerp(a,b,clamp(f.t??.5,0,1));f.a={...p};f.b={...p}}}else msg('Трек должен оставаться в помещении и не накладываться на другой.');}else{let f=r54F(d.a),t=r54Track(d.a),hit=t?r54FindTrack(r54Hover,f,d.a.id):null,q=hit?.p||r54Snap(r54Hover);if((!t||hit?.ok)&&r54RoomFit(q)){if(!d.moved){checkpoint();d.moved=true}if(hit){d.a.trackId=hit.t.id;d.a.t=hit.u}d.a.a={...q};d.a.b={...q}}}}}draw();return true}
function r54End(e){if(!r54Active()||r54Draft?.id!==e.pointerId)return false;let d=r54Draft,p=point(e),g=r54Drag;r54Draft=null;r54Drag=null;if(d.aim){if(e.type!=='pointercancel')r54SetAim(p);r54AimPending=null;refresh();return true}if(e.type==='pointercancel'){if(g?.moved&&history.length)S=history.pop();start=d.prior;r54Hover=null;refresh();return true}if(tool==='track54'){let b=r54Snap(p,start);if((d.prior||Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)&&start&&r54AddTrack(start,b)){start=null;let t=S.arch.find(v=>v.id===r61LastTrack);choose('select54');archSelected=t?.id||null;refresh();if(t)r61Configure(t)}}else if(tool==='light54'){if(r54AddLight(p)){const a=S.arch[S.arch.length-1];choose('select54');archSelected=a?.id||null;refresh();msg('Светильник установлен. Перетащите его или добавьте ещё.')}}else if(g?.moved){refresh();msg(g.a.kind==='track54'?'Трек перемещён вместе с модулями.':'Светильник перемещён.')}else if(tool==='select54'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8){let a=S.arch.find(v=>v.id===archSelected);if(a?.kind==='track54'&&g){const f=[...S.arch].reverse().find(v=>v.kind==='light54'&&v.trackId===a.id&&dist(p,r54Pose(v).p)<Math.max(.09,12/scale,Math.min(v.width/2,.22)));if(f){archSelected=f.id;refresh();a=f;}}if(a)msg(a.kind==='track54'?'Трек выбран. Потяните его для перемещения.':'Светильник выбран. Потяните его для перемещения.');}r54Hover=null;draw();return true}
function r54Poly(a){if(a.kind==='track54')return stripPoly(a.a,a.b,r54P(a).w);let {p,angle}=r54Pose(a),f=r54F(a),u={x:Math.cos(angle),z:Math.sin(angle)},v={x:-u.z,z:u.x};return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>({x:p.x+i*u.x*f.w/2+j*v.x*f.d/2,z:p.z+i*u.z*f.w/2+j*v.z*f.d/2}))}
function r54Draw(a,preview=false,valid=true){if(!r54Show&&!r54Active()&&!preview)return;cx.save();let col=preview?(valid?'#438875':'#b84f42'):a.id===archSelected?'#b28c55':'#303538';if(a.kind==='track54'){segment(a.a,a.b,col,Math.max(3,r54P(a).w*scale));segment(a.a,a.b,a.color==='white'?'#d1ccc4':'#727979',.8);if(preview||a.id===archSelected)dimension(a.a,a.b,-17)}else{let {p,angle}=r54Pose(a),q=screen(p),f=r54F(a);cx.translate(q.x,q.y);cx.rotate(angle);cx.strokeStyle=col;cx.fillStyle=preview?'#fff1c9a0':'#f5e3af';cx.lineWidth=1.5;let w=Math.max(10,f.w*scale),h=Math.max(8,f.d*scale);cx.beginPath();if(f.series.startsWith('pend-')&&Math.abs(f.w-f.d)>.12||['line','lineTilt','optic','opticTilt','square','recessSquare','surfaceCube','surfaceDuo','surfacePanel','surfaceBar'].includes(f.type))cx.rect(-w/2,-h/2,w,h);else cx.arc(0,0,Math.max(5,w/2),0,Math.PI*2);cx.fill();cx.stroke();if(f.lenses>1){cx.fillStyle=col;for(let i=0;i<f.lenses;i++){cx.beginPath();cx.arc(-w/2+w*(i+.5)/f.lenses,0,Math.max(1,Math.min(2.2,w/f.lenses*.28)),0,Math.PI*2);cx.fill()}}else{cx.beginPath();cx.moveTo(-4,0);cx.lineTo(4,0);cx.moveTo(0,-4);cx.lineTo(0,4);cx.stroke()}}cx.restore();if(!preview&&a.kind==='light54'&&a.id===archSelected&&r54CanAim(r54F(a)))r54AimArrow(a)}
function r54Preview(){if(!r54Active()||!r54Hover)return;if(tool==='track54'&&start){let b=r54Snap(r54Hover,start);r54Draw({kind:'track54',a:start,b,profile:r54Profile,color:r54Color},true,r54CanTrack(start,b))}else if(tool==='light54'){let f=R54_FIXTURES.find(v=>v.id===r54Fixture),on=/^\d+$/.test(f.series),h=on?r54FindTrack(r54Hover,f):null,p=h?.p||r54Snap(r54Hover);r54Draw({kind:'light54',model:f.id,a:p,trackId:h?.t.id,t:h?.u,color:r54Color},true,!on||!!h?.ok)}}
function r54Fields(root,a){if(!a){let p=document.createElement('p');p.textContent=tool==='track54'?'Потяните от начала до конца шины. Откроется окно комплектации.':'Нажмите на шину для комплектации или на отдельный светильник для настройки.';root.append(p);if(tool==='light54'){let f=R54_FIXTURES.find(v=>v.id===r54Fixture);if(f)r60PlacementUI(root,f)}action(root,'Выбрать конструкцию',()=>r54Catalog(tool==='track54'?'tracks':'fixtures'));return}if(a.kind==='track54'){let p=r54P(a);root.append(Object.assign(document.createElement('p'),{textContent:p.name+' · '+Math.round(dist(a.a,a.b)*1000)+' мм · '+Math.round(p.w*1000)+' × '+Math.round(p.h*1000)+' мм'}));optionField(root,'Монтаж',p.mount,[['in','Встроенный'],['on','Накладной']],n=>{checkpoint();a.profile=p.series+'-'+n;let q=r54P(a);a.width=q.w;a.height=q.h;a.name=q.name});optionField(root,'Корпус',a.color,[['black','Чёрный'],['white','Белый']],n=>{checkpoint();a.color=n});let modules=S.arch.filter(v=>v.kind==='light54'&&v.trackId===a.id);root.append(Object.assign(document.createElement('p'),{textContent:modules.length+' светильников · '+modules.reduce((sum,v)=>sum+(v.watts??r54F(v).power),0)+' Вт'}));action(root,'Комплектация трека',()=>r61Configure(a));action(root,'Удалить трек и его модули',()=>r54Remove(a));return}let f=r54F(a);if(f.series.startsWith('pend-')){field(root,'Длина подвеса, мм',Math.round((a.suspension??r67DefaultDrop(f))*1000),25,100,2500,n=>a.suspension=n/1000);field(root,'Разворот корпуса, °',Math.round((a.rotation||0)*180/Math.PI),5,0,360,n=>a.rotation=n*Math.PI/180);root.append(Object.assign(document.createElement('p'),{textContent:'Низ светильника от пола: '+Math.round(Math.max(0,r54Height(a.a)-r67Drop(f,a,r54Height(a.a))-f.h)*1000)+' мм'}))}let rail=r54Track(a);if(rail)action(root,'Комплектация всего трека',()=>r61Configure(rail));root.append(Object.assign(document.createElement('p'),{textContent:f.name+' · параметрическая модель FORMA'}));r54Source(root,f);action(root,'Студия освещения · пучок',()=>r76LightStudio(f,a,v=>{checkpoint();Object.assign(a,v,{lumen:r60Flux(f,v.watts)});refresh()},a.color));field(root,'Мощность, Вт · макс. '+r60Max(f),r60Power(f,a.watts??f.power),1,1,r60Max(f),n=>{a.watts=n;a.lumen=r60Flux(f,n)});if(r54CanAim(f)){field(root,'Высота цели от пола, мм',Math.round((a.aimHeight??1)*1000),50,0,5000,n=>a.aimHeight=n/1000);action(root,'Направить свет на точку плана',()=>{r54AimPending=a.id;msg('Нажмите точку на плане; высота цели задана в настройках.')})}for(let [k,name,min,max,step] of [['kelvin','Температура, K',2400,6500,100],['beam','Угол света, °',10,120,1],['brightness','Яркость, %',0,100,5],['tilt','Наклон, °',0,80,1],['aim','Поворот, °',0,360,1]])field(root,name,a[k],step,min,max,n=>a[k]=n);optionField(root,'Свет',a.enabled!==false?'on':'off',[['on','Включён'],['off','Выключен']],n=>{checkpoint();a.enabled=n==='on'});optionField(root,'Корпус',a.color,[['black','Чёрный'],['white','Белый']],n=>{checkpoint();a.color=n});let peers=S.arch.filter(v=>v.kind==='light54'&&v.id!==a.id&&(a.lightGroup?v.lightGroup===a.lightGroup:a.trackId&&v.trackId===a.trackId&&v.model===a.model));if(peers.length)action(root,'Применить мощность и температуру к группе · '+(peers.length+1)+' шт.',()=>{checkpoint();for(let v of peers){let q=r54F(v);v.watts=r60Power(q,a.watts??f.power);v.lumen=r60Flux(q,v.watts);v.kelvin=r60Kelvin(a.kelvin);v.brightness=a.brightness}refresh()});action(root,'Удалить светильник',()=>r54Remove(a))}
function r54CardSVG(f,track=false){let body='#303334',light='#e1d5b5',s='';if(track){let w=f.w*650,h=f.h*650,y=f.mount==='in'?59-h:52;s='<path d="M15 55H145" stroke="#b9b4a9" stroke-width="10"/><path d="M25 '+y+'L120 '+(y-16)+'L135 '+(y-9)+'V'+(y+h-9)+'L40 '+(y+h+7)+'Z" fill="#444748"/><path d="M40 '+(y+h+7)+'L135 '+(y+h-9)+'" stroke="#202223" stroke-width="'+Math.max(4,w*.2)+'"/>'}else if(['line','lineTilt','optic','opticTilt'].includes(f.type)){s='<path d="M20 45L130 29L143 39V62L33 79L20 68Z" fill="'+body+'"/><path d="M33 73L137 56" stroke="'+light+'" stroke-width="'+(f.lenses>1?3:8)+'"/>';if(f.lenses>1)for(let i=0;i<f.lenses;i++)s+='<ellipse cx="'+(36+96*i/Math.max(1,f.lenses-1))+'" cy="'+(72-15*i/Math.max(1,f.lenses-1))+'" rx="3" ry="2.4" fill="#fff2d0"/>'}else if(f.type==='ball'){s='<rect x="66" y="12" width="28" height="8" rx="2" fill="'+body+'"/><path d="M80 20V48" stroke="'+body+'" stroke-width="3"/><circle cx="80" cy="68" r="23" fill="'+light+'" stroke="#93918b"/>'}else if(f.type.startsWith('recess')){s='<ellipse cx="80" cy="41" rx="35" ry="14" fill="#c0bbb1"/><path d="M45 41V65Q80 90 115 65V41" fill="'+body+'"/><ellipse cx="80" cy="65" rx="26" ry="11" fill="#17191a"/><ellipse cx="80" cy="65" rx="12" ry="5" fill="'+light+'"/>'}else{s='<rect x="58" y="12" width="44" height="9" rx="2" fill="'+body+'"/><path d="M80 21V38" stroke="'+body+'" stroke-width="7"/><path d="M61 38V80Q80 94 99 80V38" fill="'+body+'"/><ellipse cx="80" cy="38" rx="19" ry="7" fill="#4b4e4e"/><ellipse cx="80" cy="80" rx="17" ry="6" fill="#111314"/><ellipse cx="80" cy="80" rx="10" ry="3.5" fill="'+light+'"/>'}return '<svg viewBox="0 0 160 110" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="110" rx="5" fill="#e8e5df"/>'+s+'</svg>'}
function r54MountLabel(f,track=false){if(track)return f.mount==='in'?'Встроенный шинопровод':'Накладной шинопровод';if(/^\d+$/.test(f.series))return 'Трековый модуль · '+(f.series==='26'?'ORIENT 26':'MAG'+f.series);if(f.series==='on')return 'Накладной потолочный';if(f.series==='pend-small')return 'Малый подвес · модель FORMA';if(f.series==='pend-large')return 'Люстра · модель FORMA';return ['recess','recessSquare'].includes(f.type)?'Встроенный без рамки':'Встроенный с рамкой'}
function r54CardSpecs(f,track=false){if(f.series?.startsWith('pend-'))return Math.round(f.w*1000)+' мм · до '+r60Max(f)+' Вт';return track?Math.round(f.w*1000)+' × '+Math.round(f.h*1000)+' мм':'до '+r60Max(f)+' Вт · '+f.beam+'°'}
function r54Category(f){if(f.series.startsWith('pend-'))return f.series;return /^\d+$/.test(f.series)?'track':f.series==='on'?'on':['recess','recessSquare'].includes(f.type)?'trimless':'rim'}
function r54Catalog(mode='tracks',series='all'){let dlg=$('r54Dialog'),grid=$('r54Grid');$('r54Title').textContent=mode==='tracks'?'1 · ВЫБЕРИТЕ ШИНОПРОВОД':'ПОТОЛОЧНЫЕ СВЕТИЛЬНИКИ';$('r54Filter').hidden=mode==='tracks';for(let o of $('r54Filter').options)o.hidden=mode==='fixtures'&&(/^\d+$/.test(o.value)||o.value==='track')&&o.value!==series;$('r54Filter').value=series;let list=mode==='tracks'?R54_PROFILES:R54_FIXTURES.filter(v=>/^\d+$/.test(series)?v.series===series:!/^\d+$/.test(v.series)&&(series==='all'||v.series===series||r54Category(v)===series));grid.replaceChildren();if(!list.length)grid.append(Object.assign(document.createElement('p'),{textContent:'Для этой серии совместимые модели пока не добавлены.'}));for(let f of list){let b=document.createElement('button');b.type='button';b.className='r51Card';let p=document.createElement('div');p.className='r51CardPreview';let im=new Image();im.loading='lazy';im.decoding='async';im.alt=f.name+' · '+r54MountLabel(f,mode==='tracks');im.style.cssText='width:100%;height:100%;object-fit:contain;display:block;border-radius:5px';im.onerror=()=>{if(f.id.startsWith('pg-')&&!im.dataset.previous){im.dataset.previous='1';im.src='./assets/lighting-r73/'+encodeURIComponent(f.id)+'.webp';return}if(f.id.startsWith('p-')&&!im.dataset.previous){im.dataset.previous='1';im.src='./assets/lighting-r67/'+encodeURIComponent(f.id)+'.webp';return}p.innerHTML=r54CardSVG(f,mode==='tracks');p.append(Object.assign(document.createElement('small'),{textContent:'Схема · рендер недоступен'}))};im.src='./assets/'+(f.id.startsWith('pg-')?'lighting-r74':f.id.startsWith('p-')?'lighting-r69':f.id.startsWith('on-')?'lighting-r64':'lighting-r60')+'/'+encodeURIComponent(f.id)+'.webp';p.append(im);b.append(p,Object.assign(document.createElement('strong'),{textContent:f.name}),Object.assign(document.createElement('small'),{textContent:r54MountLabel(f,mode==='tracks')}),Object.assign(document.createElement('small'),{textContent:r54CardSpecs(f,mode==='tracks')}));b.onclick=()=>{r54Color=$('r54Color').value;dlg.close();r54Show=true;if(mode==='tracks'){r61ManualTrack=null;r54Profile=f.id;choose('track54');msg('Нарисуйте шину. После этого откроется комплектация.')}else{if(!/^\d+$/.test(f.series))r61ManualTrack=null;r54Fixture=f.id;r60Placement={group:'lights-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),watts:r60Max(f),kelvin:3000,brightness:100};choose('light54')}selected=null;openSelected=null;refresh()};grid.append(b)}$('r54Filter').onchange=()=>r54Catalog('fixtures',$('r54Filter').value);if(!dlg.open)dlg.showModal()}
function r54Guide(){let el=$('r54Guide');if(!el)return;let a=S.arch?.find(v=>v.id===archSelected&&r54Light(v));el.hidden=!r54Active();if(el.hidden)return;let selecting=tool==='select54';$('r54GuideText').textContent=selecting?(a?.kind==='track54'?'Трек выбран':a?'Светильник выбран':'Редактирование света'):tool==='track54'?'Трек · '+R54_PROFILES.find(v=>v.id===r54Profile).name:'Свет · '+R54_FIXTURES.find(v=>v.id===r54Fixture).name;const small=el.querySelector('small');if(small)small.textContent=selecting?(a?'Потяните выбранный объект по плану':'Нажмите на трек или светильник'):'Нарисуйте шину или разместите светильник';let bar=el.querySelector('[data-r54-editbar]');if(!bar){bar=document.createElement('div');bar.dataset.r54Editbar='1';bar.style.cssText='display:flex;flex-wrap:wrap;gap:4px;grid-column:1/-1';el.append(bar)}bar.replaceChildren();bar.hidden=!selecting;bar.style.display=selecting?'flex':'none';if(!selecting)return;const add=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bar.append(b)};if(a){if(a.kind==='track54')add('Комплектация',()=>r61Configure(a));else if(r54Track(a))add('Выбрать весь трек',()=>{archSelected=r54Track(a).id;refresh()});add('Удалить',()=>r54Remove(a));}add('＋ Трек',()=>r54Catalog('tracks'));add('＋ Свет',()=>{if(a?.kind==='track54')r61Configure(a);else if(a?.trackId&&r54Track(a))r61Configure(r54Track(a));else if(a?.kind==='light54'){r54Fixture=a.model;r54Color=a.color;choose('light54');closeMobile();}else r54Catalog('fixtures','all')});}
function r54Init(){let filter=$('r54Filter');for(let [value,label] of [['26','ORIENT 26'],['trimless','Встроенные без рамки'],['rim','Встроенные с рамкой'],['pend-small','Малые подвесные'],['pend-large','Люстры и крупные подвесные']])if(![...filter.options].some(o=>o.value===value))filter.add(new Option(label,value));let tabs=$('r29Tabs'),sections=$('r29Sections'),p=document.createElement('section'),b=document.createElement('button');p.className='r29Group';p.dataset.r29group='lighting';p.hidden=true;b.textContent='Свет';b.type='button';b.dataset.r29tab='lighting';b.onclick=()=>{for(let q of sections.children)q.hidden=q!==p;for(let q of tabs.children){q.classList.toggle('active',q===b);q.setAttribute('aria-pressed',String(q===b))}r54Show=true;choose('select54')};for(let [name,fn] of [['Трековая система',()=>r54Catalog('tracks')],['Встроенные светильники',()=>r54Catalog('fixtures','in')],['Накладные светильники',()=>r54Catalog('fixtures','on')],['Малые подвесные · 25',()=>r54Catalog('fixtures','pend-small')],['Люстры и крупные подвесные · 40',()=>r54Catalog('fixtures','pend-large')],['Студия освещения',()=>r76LightStudio(null)],['Редактировать свет',()=>{r54Show=true;choose('select54');msg('Нажмите на шину или светильник.')}],['Показать / скрыть слой света',()=>{r54Show=!r54Show;choose('select');draw()}]])action(p,name,fn);tabs.insertBefore(b,tabs.querySelector('[data-r29tab="levels"]'));sections.append(p)}
function r54Height(p){let r=rooms.find(v=>inside(p,v.poly));let ws=r?S.walls.filter(w=>r.poly.some(q=>dist(q,project(q,w.a,w.b).q)<w.thickness/2+.13)):[];return Math.min(...(ws.length?ws:S.walls.length?S.walls:[{height:defaults.height}]).map(w=>w.height))-.012}
function r54Holes(){return S.arch.filter(a=>a.kind==='track54'&&r54P(a).mount==='in'||a.kind==='light54'&&r54F(a).series==='in').map(a=>{if(a.kind==='track54')return stripPoly(a.a,a.b,r54P(a).w*.92);let f=r54F(a),r=f.w*.43;if(f.type==='recessSquare')return r54Poly(a).map(q=>lerp(a.a,q,.86));return Array.from({length:16},(_,i)=>({x:a.a.x+r*Math.cos(i*Math.PI/8),z:a.a.z+r*Math.sin(i*Math.PI/8)}))})}
/* R56: studio-quality procedural lighting geometry, meter units. */
// R66: separate real nominal flux from display-calibrated direct illumination.
// A soft angular profile is normalized before applying a preview-only gain.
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
 const dark=std(0x242629,.43,.52),white=std(0xe5e2dc,.48,.16),black=std(0x101214,.58,.13),edge=std(0x383b3d,.35,.64),copper=std(0xa27d45,.34,.83),rubber=std(0x17191a,.86,.01),silver=std(0x8d9294,.23,.88),optic=new T.MeshPhysicalMaterial({color:0xc4c6c2,roughness:.17,metalness:.08,clearcoat:.75,clearcoatRoughness:.12});
 const mat=a=>a.color==='white'?white:dark;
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
     else if(linearBody){rounded(g,0,-.013,0,Math.min(w*.82,1.05),.026,Math.max(.048,Math.min(.10,d*.8)),m,.003);rounded(g,0,-.027,0,Math.min(w*.79,1.02),.003,Math.max(.044,Math.min(.094,d*.75)),edge,.001)}
     else ceilingCup(0,0,Math.max(.034,Math.min(.065,w*.27)));
     anchors.forEach((v,i)=>{
       const top=central?[v.x*capR/Math.max(.001,Math.hypot(v.x,v.z))*0.66,-.029,v.z*capR/Math.max(.001,Math.hypot(v.x,v.z))*0.66]:linearBody?[v.x*.91,-.029,v.z*.80]:[0,-.029,0];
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
     if(shape==='ring'||shape==='rings'){torus(rad,t,-h*.35,m);torus(rad,t*.64,-h*.35-t*.63,em);if(shape==='rings'){torus(rad*.65,t,-h*.82,m);torus(rad*.65,t*.64,-h*.82-t*.63,em);for(let j=0;j<3;j++){let a=j*2*Math.PI/3;line3([Math.cos(a)*rad, -h*.35,Math.sin(a)*rad],[Math.cos(a)*rad*.65,-h*.82,Math.sin(a)*rad*.65],.0015,rubber)}}}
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
     if(shape==='ring'||shape==='rings'){for(let j=0;j<3;j++){let q=j*2*Math.PI/3;anchor(Math.cos(q)*rad,-h*.35+t*.87,Math.sin(q)*rad,.007)}}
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
   let h=Math.min(f.h,t?.h||.044),offset=t&&r54P(t).mount==='in'&&!tiltable?Math.max(0,h-.006):0;moving.position.y=offset;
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
  if(lum>0){const marker=new T.Object3D();marker.name='FORMA_SKETCH_EMITTER';marker.position.copy(emitter);const e=moving.userData.r75Emitters;if(e?.length){marker.position.set(0,0,0);for(const q of e)marker.position.add(new T.Vector3(...q));marker.position.divideScalar(e.length);}marker.userData.formaSketchEmitter={id:a.id,kelvin:a.kelvin||3000,color:co.getHex(),gain:Math.max(0,Math.min(1,(a.brightness??100)/100)),angle:(a.beam||f.beam||60)*Math.PI/360,length:linear?f.w:0,overflow:count>=r54PreviewLimit()};moving.add(marker);}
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

/* R55: batched placement, power controls, aiming, and catalog references.
   Catalog shapes are independent approximations; no third-party mesh or IES is embedded. */
const R54_SOURCE={'26-r35':'033621-1','26-r45':'046863','26-r45-12':'053725-1','26-r65':'037124-1','26-flat235':'033609-2','26-flat465':'033612-1','26-flat800':'060470-1'};
function r54Source(root,f){const k=R54_SOURCE[f.id];if(!k)return;const a=document.createElement('a');a.href='https://arlight.ru/catalog/product/'+k+'/';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Arlight · оригинал и 3D-файл';root.append(a)}
function r54CanAim(f){return ['tube','square','opticTilt','lineTilt','recessTilt','surfaceGimbal'].includes(f.type)}
function r54PreviewLimit(){return 24}
function r54SetAim(p){const a=S.arch.find(v=>v.id===r54AimPending&&v.kind==='light54');if(!a||!r54CanAim(r54F(a)))return;const pose=r54Pose(a),dx=p.x-pose.p.x,dz=p.z-pose.p.z,t=r54Track(a),h=r54Height(pose.p)-(t&&r54P(t).mount==='on'?r54P(t).h:0)-(r54F(a).h*.6),dy=h-(a.aimHeight??1);checkpoint();a.aim=((pose.angle-Math.atan2(dz,dx))*180/Math.PI+360)%360;a.tilt=clamp(Math.atan2(Math.hypot(dx,dz),Math.max(.01,dy))*180/Math.PI,0,80);a.aim=Math.round(a.aim);a.tilt=Math.round(a.tilt);msg('Направление света задано. Проверьте в 3D.')}
function r54AimArrow(a){const {p,angle}=r54Pose(a);let q=screen(p),d=angle-(a.aim||0)*Math.PI/180,l=18+(a.tilt||0)*.32,x=q.x+Math.cos(d)*l,y=q.y+Math.sin(d)*l;cx.save();cx.strokeStyle='#d6aa62';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(x,y);cx.lineTo(x-8*Math.cos(d-.55),y-8*Math.sin(d-.55));cx.moveTo(x,y);cx.lineTo(x-8*Math.cos(d+.55),y-8*Math.sin(d+.55));cx.stroke();cx.restore()}
function r54BatchSlots(L,length,n,occupied){
 const pad=length/2+.008,gap=.015;if(L<2*pad||n<1)return null;
 let forbidden=occupied.map(o=>[o.x-(o.length+length)/2-gap,o.x+(o.length+length)/2+gap]).sort((a,b)=>a[0]-b[0]),intervals=[],at=pad,end=L-pad;
 for(const [lo,hi] of forbidden){if(hi<at)continue;if(lo>end)break;if(lo>at)intervals.push([at,Math.min(lo,end)]);at=Math.max(at,hi)}if(at<=end)intervals.push([at,end]);
 const step=length+gap,caps=intervals.map(([a,b])=>Math.max(0,Math.floor((b-a+1e-9)/step)+1));
 if(caps.reduce((a,b)=>a+b,0)<n)return null;const take=caps.map(()=>0);
 for(let i=0;i<n;i++){let j=-1,best=-1;for(let k=0;k<caps.length;k++){if(take[k]>=caps[k])continue;let score=(intervals[k][1]-intervals[k][0]+step)/(take[k]+1);if(score>best){best=score;j=k}}if(j<0)return null;take[j]++}
 return intervals.flatMap(([a,b],i)=>{let m=take[i];if(!m)return [];if(m===1)return [(a+b)/2];const span=b-a,extra=Math.max(0,(span-(m-1)*step)/(m+1)),spacing=(span-2*extra)/(m-1);return Array.from({length:m},(_,k)=>a+extra+k*spacing)}).map(x=>x/L);
}
function r54BatchUI(root,t){
 let p=r54P(t),defs=R54_FIXTURES.filter(f=>f.series===p.series),existing=S.arch.filter(a=>a.kind==='light54'&&a.trackId===t.id);
 let info=document.createElement('p');info.textContent=existing.length+' шт. · '+existing.reduce((sum,a)=>sum+(a.watts??r54F(a).power),0)+' Вт номинально';root.append(info);if(!defs.length)return;
 const label=(txt,el)=>{let l=document.createElement('label');l.textContent=txt;root.append(l,el);return el};
 const num=(txt,v,min,max,step=1)=>{let el=document.createElement('input');el.type='number';el.value=v;el.min=min;el.max=max;el.step=step;return label(txt,el)};
 let sel=document.createElement('select');for(let f of defs)sel.add(new Option(f.name+' · '+f.power+' Вт',f.id));label('Модель светильника',sel);
 let count=num('Количество',5,1,40),power=num('Мощность одного, Вт',r60Max(defs[0]),1,r60Max(defs[0])),kelvin=num('Температура, K',3000,2400,6500,100),tilt=num('Наклон, °',35,0,80),aim=num('Поворот, °',0,0,360),beam=num('Угол пучка, °',defs[0].beam,10,120),bright=num('Яркость, %',100,0,100);
 const read=(el,integer=false)=>{const v=Number(el.value);if(el.value===''||!Number.isFinite(v)||v<Number(el.min)||v>Number(el.max)||(integer&&!Number.isInteger(v)))throw Error('Проверьте числовые параметры.');return v};
 const fNow=()=>defs.find(f=>f.id===sel.value)||defs[0];function config(){let f=fNow();return {watts:read(power),kelvin:read(kelvin),tilt:r54CanAim(f)?read(tilt):0,aim:r54CanAim(f)?read(aim):0,beam:read(beam),brightness:read(bright),enabled:true}}
 const totals=document.createElement('p');root.append(totals);function tally(){let f=fNow(),n=Number(count.value)||0,w=r60Power(f,power.value);totals.textContent=n+' × '+w+' Вт = '+n*w+' Вт · ≈ '+n*r60Flux(f,w)+' лм'}function modelChanged(){let f=fNow();power.max=r60Max(f);power.value=r60Max(f);beam.value=f.beam;tilt.disabled=aim.disabled=!r54CanAim(f);tally()}sel.onchange=modelChanged;count.oninput=power.oninput=tally;modelChanged();
 action(root,'Расставить равномерно',()=>{try{let f=fNow(),c=config(),n=read(count,true),L=dist(t.a,t.b),occupied=S.arch.filter(a=>a.kind==='light54'&&a.trackId===t.id).map(a=>({x:a.t*L,length:r54Length(r54F(a))})),slots=r54BatchSlots(L,r54Length(f),n,occupied);if(!slots){msg('Не хватает свободной длины трека. Уменьшите количество.');return}let lightGroup='batch-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),next=slots.map(u=>{let q=lerp(t.a,t.b,u);return {id:id(),kind:'light54',name:f.name,model:f.id,a:{...q},b:{...q},width:f.w,length:f.d,height:f.h,color:t.color,trackId:t.id,t:u,rotation:0,...c,lightGroup,lumen:r60Flux(f,c.watts)}});checkpoint();S.arch.push(...next);refresh();msg('Добавлено '+n+' светильников · '+(n*c.watts)+' Вт.')}catch(e){msg(e.message)}});
 if(existing.length)action(root,'Применить мощность, температуру и яркость ко всем на треке',()=>{try{let c=config();checkpoint();for(let a of existing){let f=r54F(a);let w=r60Power(f,c.watts);Object.assign(a,{watts:w,lumen:r60Flux(f,w),kelvin:c.kelvin,brightness:c.brightness})}refresh();msg('Настройки применены ко всем модулям.')}catch(e){msg(e.message)}});
}

function r60PlacementUI(root,f){
 const p=document.createElement('p');p.textContent='Настройки следующих светильников · '+f.name+(R60_VERIFIED[f.id]?' · номинал из каталога':' · расчётный номинал FORMA');root.append(p);
 action(root,'Студия освещения · пучок',()=>r76LightStudio(f,r60Placement,v=>{Object.assign(r60Placement,v);refresh()},r54Color));
 if(f.series.startsWith('pend-'))field(root,'Длина подвеса, мм',Math.round((r60Placement.suspension??r67DefaultDrop(f))*1000),25,100,2500,n=>r60Placement.suspension=n/1000);
 field(root,'Мощность одного, Вт · макс. '+r60Max(f),r60Power(f,r60Placement.watts??f.power),1,1,r60Max(f),n=>r60Placement.watts=n);
 field(root,'Температура, K',r60Placement.kelvin,100,2400,6500,n=>r60Placement.kelvin=n);
 field(root,'Яркость, %',r60Placement.brightness,5,0,100,n=>r60Placement.brightness=n);
 let a=S.arch.filter(v=>v.kind==='light54'&&r60Placement.group&&v.lightGroup===r60Placement.group);
 if(a.length){let w=r60Power(f,r60Placement.watts??f.power);root.append(Object.assign(document.createElement('p'),{textContent:'Группа '+a.length+' шт. · '+a.reduce((sum,v)=>sum+(v.watts??f.power),0)+' Вт'}));action(root,'Обновить всю группу · '+a.length+' шт.',()=>{checkpoint();for(let v of a){v.watts=w;v.lumen=r60Flux(f,w);v.kelvin=r60Placement.kelvin;v.brightness=r60Placement.brightness}refresh()})}
}

/* R61 one-step mixed track configuration. Draft is not written until Apply. */
function r61Layout(L,units,kind='even'){
 if(!units.length)return [];
 const edge=.008,gap=.015,occupied=units.reduce((v,u)=>v+r54Length(u.f),0),slack=L-2*edge-occupied-gap*(units.length-1);
 if(slack<-.0000001)return null;
 if(units.length===1)return [.5];
 let margin=kind==='groups'?slack*.18:slack/(units.length+1),remaining=slack-2*margin,weights=units.slice(1).map((u,i)=>kind==='groups'?(u.f.id===units[i].f.id?.12:1.4):1),total=weights.reduce((a,b)=>a+b,0),at=edge+margin;
 return units.map((u,i)=>{let len=r54Length(u.f),pos=(at+len/2)/L;at+=len+gap+(i<weights.length?remaining*weights[i]/total:0);return pos})
}
function r61Configure(t,onApplied=null){
 if(!t||!S.arch.some(v=>v.id===t.id))return;
 const p=r54P(t),defs=R54_FIXTURES.filter(f=>f.series===p.series),existing=S.arch.filter(a=>a.kind==='light54'&&a.trackId===t.id).sort((a,b)=>a.t-b.t),L=dist(t.a,t.b);
 let old=document.getElementById('r61Config');if(old){old.close();old.remove()}
 const el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
 const dlg=el('dialog',null,'r61Config');dlg.id='r61Config';document.body.append(dlg);
 if(!document.getElementById('r61Css')){let st=el('style');st.id='r61Css';st.textContent=`
 .r61Config{background:#222427;color:#eeeae2;border:1px solid #65605a;border-radius:15px;width:min(920px,calc(100vw - 24px));max-width:none;max-height:92dvh;padding:0;overflow:hidden;font:14px system-ui}.r61Config::backdrop{background:#0009}.r61Config *{box-sizing:border-box}.r61Config button,.r61Config input,.r61Config select{font:inherit;color:inherit}.r61Config button{border:1px solid #585854;background:#333537;border-radius:8px;min-height:42px;padding:8px 12px;cursor:pointer}.r61Config button:disabled{opacity:.35}.r61Config button.active,.r61Config .primary{background:#b59a73;color:#201e1b;border-color:#c4ad8a}.r61Config input[type=range]{width:100%;accent-color:#b59a73}.r61Config input[type=number],.r61Config select{background:#303234;border:1px solid #575753;border-radius:6px;min-height:38px;padding:6px;max-width:100%}.r61Head,.r61Foot{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #ffffff1c}.r61Foot{border-top:1px solid #ffffff1c;border-bottom:0;flex-wrap:wrap}.r61Head h2{font-size:19px;margin:0 0 3px}.r61Sub{color:#bdb9b0;font-size:12px}.r61Body{max-height:calc(92dvh - 148px);overflow:auto;padding:14px 18px}.r61Preview{background:#dfdcd5;border-radius:10px;overflow:hidden}.r61Preview svg{display:block;width:100%;height:auto;max-height:105px}.r61Row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0}.r61Row button{flex:1}.r61Grid{display:grid;grid-template-columns:1fr minmax(220px,.76fr);gap:16px}.r61Models{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:7px;align-content:start}.r61Model{background:#2e3032;border:1px solid #52524e;border-radius:9px;padding:7px;min-width:0;cursor:pointer}.r61Model.active{border-color:#c5a87d}.r61Model img,.r61Model .r61Fallback{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#e5e1da;border-radius:6px}.r61Model strong{display:block;font-size:11px;margin:5px 0}.r61Stepper{display:flex;align-items:center;justify-content:space-between;gap:5px}.r61Stepper button{min-height:40px;min-width:38px;padding:4px;font-size:18px}.r61Settings{background:#2b2d2f;border-radius:10px;padding:12px;min-width:0}.r61Settings h3{font-size:14px;margin:0 0 14px}.r61Field{display:grid;gap:5px;margin:11px 0}.r61Field label{display:flex;justify-content:space-between;gap:6px;font-size:12px;color:#c6c1b9}.r61Totals{font-weight:600}.r61Error{color:#f2bcab;font-size:12px;min-height:17px}.r61Config p{margin:8px 0}.r61Config h3{font-size:14px}.r61Config [hidden]{display:none!important}@media(max-width:650px){.r61Grid{grid-template-columns:1fr}.r61Models{grid-template-columns:repeat(3,minmax(0,1fr))}.r61Body{padding:10px;max-height:calc(92dvh - 165px)}.r61Head,.r61Foot{padding:10px}.r61Model{padding:5px}.r61Stepper button{min-width:32px}.r61Row button{font-size:12px}.r61Settings{padding:10px}}`;document.head.append(st)}
 let chosen=existing[0]?.model||defs[0]?.id,layout='even',reposition=false,settingsChanged=new Set(),globalK=3000,globalBright=100;
 let draft=defs.map(f=>{let matches=existing.filter(v=>v.model===f.id),a=matches[0];return {f,n:matches.length,watts:r60Power(f,a?.watts??r60Max(f)),kelvin:r60Kelvin(a?.kelvin??3000),beam:a?.beam??f.beam,tilt:r54CanAim(f)?a?.tilt??25:0,aim:a?.aim??0,brightness:a?.brightness??100}});
 const head=el('div',null,'r61Head'),ht=el('div');ht.append(el('h2','2 · Комплектация трека'),el('div',p.name+' · '+Math.round(L*1000)+' мм · '+(t.color==='white'?'белый':'чёрный'),'r61Sub'));let close=el('button','Закрыть');close.onclick=()=>dlg.close();const studioBtn=el('button','Студия освещения');studioBtn.onclick=()=>{const d=draft.find(v=>v.f.id===chosen);if(d)r76LightStudio(d.f,d,v=>{for(const k of ['watts','kelvin','beam','tilt','aim','brightness'])d[k]=v[k];settingsChanged.add(d.f.id);renderProps();update()},t.color)};const headActions=el('div');headActions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end';headActions.append(studioBtn,close);head.append(ht,headActions);
 const body=el('div',null,'r61Body'),preview=el('div',null,'r61Preview'),row=el('div',null,'r61Row'),grid=el('div',null,'r61Grid'),models=el('div',null,'r61Models'),props=el('div',null,'r61Settings'),foot=el('div',null,'r61Foot'),summary=el('div',null,'r61Totals'),err=el('div',null,'r61Error'),apply=el('button','Установить / сохранить','primary'),manual=el('button','Добавить вручную'),drawNext=el('button','Нарисовать ещё трек');
 const layoutBtns={};for(let [v,label] of [['even','Равномерно'],['groups','Группами']]){let b=el('button',label);b.onclick=()=>{layout=v;reposition=true;update()};row.append(b);layoutBtns[v]=b}if(!onApplied)if(!onApplied)row.append(manual);
 const cards=new Map();
 for(let d of draft){let c=el('div',null,'r61Model'),im=el('img');im.src='./assets/lighting-r60/'+d.f.id+'.webp';im.alt=d.f.name;im.onerror=()=>{let n=el('div',null,'r61Fallback');n.innerHTML=r54CardSVG(d.f);im.replaceWith(n)};c.append(im,el('strong',d.f.name),el('div','до '+r60Max(d.f)+' Вт','r61Sub'));let step=el('div',null,'r61Stepper'),minus=el('button','−'),num=el('strong',String(d.n)),plus=el('button','+');minus.onclick=e=>{e.stopPropagation();d.n=Math.max(0,d.n-1);chosen=d.f.id;renderProps();update()};plus.onclick=e=>{e.stopPropagation();if(draft.reduce((v,q)=>v+q.n,0)<40)d.n++;chosen=d.f.id;renderProps();update()};step.append(minus,num,plus);c.append(step);c.onclick=()=>{chosen=d.f.id;renderProps();update()};models.append(c);cards.set(d.f.id,{c,num,minus,plus})}
 const field=(root,name,v,min,max,step,fn,unit)=>{let w=el('div',null,'r61Field'),lab=el('label'),out=el('strong',v+' '+unit),input=el('input');lab.append(el('span',name),out);input.type='range';input.min=min;input.max=max;input.step=step;input.value=v;input.oninput=()=>{let n=Number(input.value);out.textContent=n+' '+unit;fn(n);update()};w.append(lab,input);root.append(w)};
 const renderProps=()=>{props.replaceChildren();let d=draft.find(v=>v.f.id===chosen);if(!d)return;props.append(el('h3',d.f.name+' · настройки группы'));const set=(k,v)=>{d[k]=v;settingsChanged.add(d.f.id)};field(props,'Мощность одного',d.watts,1,r60Max(d.f),1,n=>set('watts',n),'Вт');field(props,'Температура',d.kelvin,2400,6500,100,n=>set('kelvin',n),'К');field(props,'Яркость',d.brightness,0,100,5,n=>set('brightness',n),'%');field(props,'Угол света',d.beam,10,120,1,n=>set('beam',n),'°');if(r54CanAim(d.f)){field(props,'Наклон',d.tilt,0,80,1,n=>set('tilt',n),'°');field(props,'Поворот',d.aim,0,360,1,n=>set('aim',n),'°')}props.append(el('div',R60_VERIFIED[d.f.id]?'Номинал сверен с каталогом · расчётный свет':'Предварительный номинал FORMA','r61Sub'));props.append(el('h3','Общие настройки трека'));field(props,'Температура всех',globalK,2400,6500,100,n=>{globalK=n;for(let x of draft){x.kelvin=n;settingsChanged.add(x.f.id)};let x=props.querySelectorAll('input')[1];if(x){x.value=n;x.dispatchEvent(new Event('input'))}},'К');field(props,'Яркость всех',globalBright,0,100,5,n=>{globalBright=n;for(let x of draft){x.brightness=n;settingsChanged.add(x.f.id)};let x=props.querySelectorAll('input')[2];if(x){x.value=n;x.dispatchEvent(new Event('input'))}},'%')};
 function plan(){let units=draft.flatMap(d=>Array.from({length:d.n},()=>d));if(!reposition&&draft.every(d=>d.n===existing.filter(a=>a.model===d.f.id).length)){return {units:existing.map(a=>draft.find(d=>d.f.id===a.model)),slots:existing.map(a=>a.t)}}if(layout==='even'){let order=[];for(let i=0;order.length<units.length;i++)for(let d of draft)if(i<d.n)order.push(d);units=order}return {units,slots:r61Layout(L,units,layout)}}
 function update(){let {units,slots}=plan(),n=units.length,w=units.reduce((v,d)=>v+d.watts,0),lm=units.reduce((v,d)=>v+r60Flux(d.f,d.watts)*d.brightness/100,0);summary.textContent=n+' шт. · '+w+' Вт · ≈ '+Math.round(lm)+' лм';err.textContent=slots?'':'Светильники не помещаются. Уменьшите количество.';apply.disabled=!slots;for(let d of draft){let {c,num,minus,plus}=cards.get(d.f.id);c.classList.toggle('active',d.f.id===chosen);num.textContent=d.n;minus.disabled=d.n===0;plus.disabled=n>=40}for(let [v,b] of Object.entries(layoutBtns))b.classList.toggle('active',v===layout);preview.innerHTML='<svg viewBox="0 0 800 105" xmlns="http://www.w3.org/2000/svg"><rect x="25" y="21" width="750" height="11" rx="2" fill="#353738"/><text x="25" y="16" font-size="11" fill="#666">'+Math.round(L*1000)+' мм</text>'+ (slots||[]).map((u,i)=>{let d=units[i],x=25+750*u,wide=['line','lineTilt','optic','opticTilt'].includes(d.f.type),len=750*r54Length(d.f)/L,ang=r54CanAim(d.f)?-d.tilt:0;return wide?'<rect x="'+(x-len/2)+'" y="32" width="'+len+'" height="11" rx="2" fill="#292b2d"/><rect x="'+(x-len/2+2)+'" y="41" width="'+Math.max(1,len-4)+'" height="3" fill="#ffe9a5"/>':'<g transform="translate('+x+' 32)"><rect x="-5" width="10" height="6" fill="#292b2d"/><g transform="rotate('+ang+' 0 6)"><path d="M-4 28L-13 69H13L4 28Z" fill="#ffdf89" opacity=".32"/><rect x="-6" y="6" width="12" height="23" rx="2" fill="#303234"/><rect x="-4" y="27" width="8" height="2" fill="#fff1be"/></g></g>'}).join('')+'</svg>'}
 function commit(){let {units,slots}=plan();if(!slots)return false;let changedCount=draft.some(d=>d.n!==existing.filter(a=>a.model===d.f.id).length),positions=changedCount||reposition;let avail=new Map(defs.map(f=>[f.id,existing.filter(a=>a.model===f.id)]));let next=units.map((d,i)=>{let a=avail.get(d.f.id).shift(),f=d.f,u=positions||!a?slots[i]:a.t,q=lerp(t.a,t.b,u),base=a?{...a}:{id:id(),kind:'light54',name:f.name,model:f.id,width:f.w,length:f.d,height:f.h,color:t.color,trackId:t.id,rotation:0,lightGroup:'track-'+t.id+'-'+f.id,enabled:true};let config=!a||settingsChanged.has(f.id)?{watts:d.watts,lumen:r60Flux(f,d.watts),kelvin:d.kelvin,beam:d.beam,brightness:d.brightness,tilt:d.tilt,aim:d.aim}:{};return {...base,...config,a:{...q},b:{...q},t:u}});checkpoint();S.arch=S.arch.filter(a=>a.kind!=='light54'||a.trackId!==t.id).concat(next);archSelected=t.id;refresh();if(onApplied)onApplied(t);msg('Трек: '+next.length+' светильников.');return true}
 apply.onclick=()=>{if(commit())dlg.close()};manual.onclick=()=>{let d=draft.find(v=>v.f.id===chosen);if(!d||!commit())return;dlg.close();r61ManualTrack=t.id;r54Fixture=d.f.id;r54Color=t.color;r60Placement={group:'track-'+t.id+'-'+d.f.id,watts:d.watts,kelvin:d.kelvin,brightness:d.brightness,tilt:d.tilt,aim:d.aim,beam:d.beam};choose('light54');msg('Нажимайте на выбранную шину для добавления светильников.')};drawNext.onclick=()=>{if(!commit())return;dlg.close();r61ManualTrack=null;r54Profile=t.profile;r54Color=t.color;choose('track54')};
 grid.append(models,props);body.append(preview,row,el('h3','Совместимые светильники · '+defs.length),grid,err);if(onApplied)foot.append(summary,apply);else foot.append(summary,drawNext,apply);dlg.append(head,body,foot);dlg.addEventListener('close',()=>dlg.remove(),{once:true});renderProps();update();dlg.showModal()
}

/* R62: edit actual lights in 3D without reopening the room or rebuilding furniture. */
function r62LightEditor(T,group,c,cam,invalidate,canPick){
 let selectedId=null,targetMode=false,down=null,active=true,dirty=false,frame=0,changed=new Set(),scope='one',dragAim=null;const pointers=new Set();let multi=false;
 const viewport=c.parentElement,panel=document.createElement('section'),toggle=document.createElement('button');
 const st=document.createElement('style');st.textContent=`
 #r62LightToggle{position:absolute;top:10px;right:10px;z-index:7;background:#292b2de8;border:1px solid #b59a73;color:#eeeae2;min-height:43px;border-radius:9px}#r62LightToggle.active{background:#b59a73;color:#222}.r62LightPanel{position:absolute;top:60px;right:10px;width:min(270px,calc(100% - 20px));max-height:calc(100% - 72px);overflow:auto;z-index:8;background:#242629f2;border:1px solid #777065;border-radius:10px;padding:12px;color:#eeeae2;box-shadow:0 8px 26px #0005}.r62LightPanel[hidden]{display:none}.r62LightPanel h3{font-size:14px;margin:0 0 10px}.r62LightPanel label{display:flex;justify-content:space-between;font-size:12px;margin:8px 0 2px;gap:8px;color:#d0cbc2}.r62LightPanel input[type=range]{padding:0;width:100%;accent-color:#b59a73}.r62LightPanel button{width:100%;margin:6px 0;font-size:12px;min-height:40px}.r62LightPanel small{display:block;font-size:11px;line-height:1.4}.r62LightPanel .r62Status{font-size:12px;color:#d5b98b}.r62LightPanel .r62Close{width:auto;float:right;min-height:30px;margin:0;padding:4px 9px}
  .r62LightPanel .scopeSelect{width:100%;min-height:40px;margin:6px 0;background:#303338;color:inherit;border:1px solid #777065;border-radius:7px}.r62LightPanel .lightPrimary{background:#b59a73;color:#222}.r62LightPanel .lightMoveRow{display:grid;grid-template-columns:1fr 1fr;gap:6px}.r62LightPanel .lightMoveRow input{width:100%;min-width:0}
 @media(max-width:760px){.r62LightPanel{width:min(350px,calc(100% - 20px));padding:10px;top:auto;bottom:12px;max-height:62%;overscroll-behavior:contain}.r62LightPanel label{font-size:12px}.r62LightPanel input[type=range]{min-height:28px}}
 `;document.head.append(st);toggle.id='r62LightToggle';toggle.textContent='Настройка света';toggle.classList.add('active');panel.className='r62LightPanel';panel.hidden=true;viewport.append(toggle,panel);
 const ray=new T.Raycaster(),uv=new T.Vector2();
 const nodeFor=id=>group.children.find(n=>n.userData?.formaLightId===id);
 const disposeNode=n=>{const gs=new Set(),ms=new Set();n.traverse(o=>{if(o.isMesh){gs.add(o.geometry);[].concat(o.material).forEach(m=>ms.add(m))}if(o.isLight)o.shadow?.dispose?.()});gs.forEach(g=>g.dispose());const stillUsed=new Set();group.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>stillUsed.add(m))});ms.forEach(m=>{if(!stillUsed.has(m))m.dispose()})};
 function rebuild(id){let n=nodeFor(id);if(n){group.remove(n);disposeNode(n)}if(S.arch.some(a=>a.id===id))r54Three(T,group,id);group.updateMatrixWorld(true);invalidate()}
 function schedule(id,key){if(!id)return;if(key==='tilt'||key==='aim'){let a=S.arch.find(v=>v.id===id),n=nodeFor(id)?.children.find(v=>v.userData.formaMoving);if(a&&n){n.rotation.set(0,(a.aim||0)*Math.PI/180,(a.tilt||0)*Math.PI/180,'YZX');group.updateMatrixWorld(true);invalidate();return}}changed.add(id);if(!frame)frame=requestAnimationFrame(()=>{frame=0;for(let id of changed)rebuild(id);changed.clear()})}
 function rebuildTrack(t){let ids=new Set([t.id,...S.arch.filter(a=>a.trackId===t.id).map(a=>a.id)]);for(let n of [...group.children])if(n.userData?.formaLightId){let a=S.arch.find(v=>v.id===n.userData.formaLightId);if(!a||ids.has(a.id)){group.remove(n);disposeNode(n)}}for(let id of ids)r54Three(T,group,id);invalidate()}
 function get(){return S.arch.find(a=>a.id===selectedId)}
 function roomOf(a){const p=r54Pose(a).p;return p&&rooms.find(r=>inside(p,r.poly))}
 function scopeList(a){const all=S.arch.filter(v=>v.kind==='light54'),r=roomOf(a);if(scope==='all'&&a.trackId)return all.filter(v=>v.trackId===a.trackId);if(scope==='group'&&a.lightGroup)return all.filter(v=>v.lightGroup===a.lightGroup);if(scope==='room'&&r)return all.filter(v=>roomOf(v)?.key===r.key);return [a]}
 function moveFields(a){const p=r54Pose(a).p,t=r54Track(a),details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Переместить светильник';details.append(summary);panel.append(details);const row=document.createElement('div');row.className='lightMoveRow';details.append(row);function number(name,value){const label=document.createElement('label'),i=document.createElement('input');label.style.display='block';label.textContent=name;i.type='number';i.step='10';i.value=Math.round(value);label.append(i);row.append(label);return i}const x=number(t?'Вдоль трека, мм':'X, мм',t?dist(t.a,t.b)*(a.t??0)*1000:p.x*1000),z=t?null:number('Z, мм',p.z*1000),b=document.createElement('button');b.textContent='Применить положение';details.append(b);b.onclick=()=>{if(!x.value.trim()||z&&!z.value.trim())return;const xx=Number(x.value)/1000,zz=z?Number(z.value)/1000:0;if(!Number.isFinite(xx)||!Number.isFinite(zz))return;let q,u;if(t){const L=dist(t.a,t.b);u=xx/L;if(!r54Fit(t,r54F(a),u,a.id)){status('Недостаточно места на треке.');return}q=lerp(t.a,t.b,u)}else q={x:xx,z:zz};if(!r54RoomFit(q)){status('Светильник должен оставаться в помещении.');return}checkpoint();a.a={...q};a.b={...q};if(t)a.t=u;rebuild(a.id);refresh();show(a);status('Положение сохранено.')}}
 function mark(){if(!dirty){checkpoint();dirty=true}}
 function save(){if(dirty){dirty=false;refresh()}}
 function status(txt){let n=panel.querySelector('.r62Status');if(n)n.textContent=txt}
 function field(label,value,min,max,step,unit,fn){let l=document.createElement('label'),name=document.createElement('span'),out=document.createElement('strong'),i=document.createElement('input');name.textContent=label;out.textContent=value+' '+unit;l.append(name,out);i.type='range';i.min=min;i.max=max;i.step=step;i.value=value;i.oninput=()=>{mark();let v=Number(i.value);out.textContent=v+' '+unit;fn(v)};i.onchange=save;panel.append(l,i)}
 function button(txt,fn){let b=document.createElement('button');b.textContent=txt;b.onclick=fn;panel.append(b);return b}
 function show(a){save();selectedId=a?.id||null;targetMode=false;panel.hidden=!a;panel.replaceChildren();let x=button('×',()=>{save();selectedId=null;show(null)});x.className='r62Close';let h=document.createElement('h3');h.textContent=a?a.name:'Выберите светильник';panel.append(h);
 if(!a){let p=document.createElement('small');p.textContent='Нажмите на спот или шину в 3D. Перетаскивание по-прежнему вращает камеру.';panel.append(p);return}
 if(a.kind==='track54'){let p=document.createElement('small');p.textContent=r54P(a).name+' · '+S.arch.filter(v=>v.trackId===a.id).length+' светильников';panel.append(p);button('Комплектация трека',()=>r61Configure(a,rebuildTrack));let modules=S.arch.filter(v=>v.kind==='light54'&&v.trackId===a.id);if(modules.length){field('Температура всех',modules[0].kelvin??3000,2400,6500,100,'К',v=>{for(let q of modules){q.kelvin=v;schedule(q.id)}});field('Яркость всех',modules[0].brightness??100,0,100,5,'%',v=>{for(let q of modules){q.brightness=v;schedule(q.id)}});button('Выключить / включить весь трек',()=>{checkpoint();let on=modules.every(v=>v.enabled===false);for(let v of modules){v.enabled=on;schedule(v.id)}refresh()})}return}
 let f=r54F(a),rail=r54Track(a),r=roomOf(a);let scopes=[['one','Этот светильник'],...(rail?[['all','Весь трек']]:[]),...(a.lightGroup?[['group','Группа освещения']]:[]),...(r?[['room','Всё помещение']]:[])];if(!scopes.some(q=>q[0]===scope))scope='one';const sel=document.createElement('select');sel.className='scopeSelect';sel.setAttribute('aria-label','Область применения света');for(const [key,txt] of scopes)sel.add(new Option(txt,key));sel.value=scope;sel.onchange=()=>{scope=sel.value;show(a)};panel.append(sel);const count=document.createElement('small');count.textContent='Выбрано: '+scopeList(a).length+' светильников';panel.append(count);
 const apply=(key,value)=>{let list=['tilt','aim','suspension','rotation','color'].includes(key)?[a]:scopeList(a);for(let q of list){let f=r54F(q);if(['tilt','aim'].includes(key)&&!r54CanAim(f))continue;q[key]=key==='watts'?r60Power(f,value):value;if(key==='watts')q.lumen=r60Flux(f,q.watts);schedule(q.id,key)}};
 if(f.series.startsWith('pend-')){field('Длина подвеса',Math.round((a.suspension??r67DefaultDrop(f))*1000),100,2500,25,'мм',v=>apply('suspension',v/1000));field('Разворот корпуса',Math.round((a.rotation||0)*180/Math.PI),0,360,5,'°',v=>apply('rotation',v*Math.PI/180));}
 field('Мощность',r60Power(f,a.watts??f.power),1,r60Max(f),1,'Вт',v=>apply('watts',v));
 field('Температура',a.kelvin??3000,2400,6500,100,'К',v=>apply('kelvin',v));
 field('Яркость',a.brightness??100,0,100,1,'%',v=>apply('brightness',v));
 field('Угол света',a.beam??f.beam,10,120,1,'°',v=>apply('beam',v));
 if(r54CanAim(f)){field('Наклон',a.tilt??0,0,80,1,'°',v=>apply('tilt',v));field('Поворот',a.aim??0,0,360,1,'°',v=>apply('aim',v));let pad=document.createElement('button');pad.textContent='↔ Потяните для поворота и наклона ↕';pad.style.touchAction='none';pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);mark();dragAim={id:e.pointerId,x:e.clientX,y:e.clientY,tilt:a.tilt??0,aim:a.aim??0}};pad.onpointermove=e=>{if(dragAim?.id!==e.pointerId)return;let t=clamp(dragAim.tilt+(e.clientY-dragAim.y)*.65,0,80),y=(dragAim.aim+(e.clientX-dragAim.x)*1.2+720)%360;apply('tilt',Math.round(t));apply('aim',Math.round(y));pad.textContent='Наклон '+Math.round(t)+'° · поворот '+Math.round(y)+'°'};pad.onpointerup=pad.onpointercancel=()=>{if(dragAim){dragAim=null;save();show(a)}};panel.append(pad);button('Направить на объект / стену',()=>{save();targetMode=true;status('Теперь нажмите на точку стены, пола или мебели.')})}
 button('Студия освещения · пучок',()=>r76LightStudio(f,a,v=>{checkpoint();Object.assign(a,v,{lumen:r60Flux(f,v.watts)});rebuild(a.id);refresh();show(a)},a.color));
 const enabled=scopeList(a).some(q=>q.enabled!==false);button(enabled?'Выключить выбранный свет':'Включить выбранный свет',()=>{checkpoint();for(const q of scopeList(a)){q.enabled=!enabled;schedule(q.id)}refresh();show(a)}).classList.add('lightPrimary');
 moveFields(a);const color=document.createElement('select');color.className='scopeSelect';color.setAttribute('aria-label','Цвет корпуса');for(const [k,n] of [['black','Чёрный корпус'],['white','Белый корпус']])color.add(new Option(n,k));if(!['black','white'].includes(a.color))color.add(new Option('Текущий корпус',a.color||'original'));color.value=a.color||'original';color.onchange=()=>{checkpoint();a.color=color.value;rebuild(a.id);refresh();show(a)};panel.append(color);
 button('Схема электрики в плане',()=>{save();show(null);document.getElementById('floorTop')?.click()});
 let t=r54Track(a);if(t){button('Комплектация трека',()=>r61Configure(t,()=>{rebuildTrack(t);show(get())}))}
 let exp=document.getElementById('interiorExposure');if(exp){let l=document.createElement('label'),o=document.createElement('strong'),i=document.createElement('input');l.append(document.createTextNode('Экспозиция 3D'),o);i.type='range';i.min=exp.min;i.max=exp.max;i.step=exp.step;i.value=exp.value;o.textContent=i.value;i.oninput=()=>{exp.value=i.value;o.textContent=i.value;exp.dispatchEvent(new Event('input',{bubbles:true}));invalidate()};panel.append(l,i)}let p=document.createElement('small');p.className='r62Status';p.textContent='Изменения сохраняются в проекте.';panel.append(p)
 }
 function pick(e){pointers.delete(e.pointerId);if(multi){down=null;if(!pointers.size)multi=false;return}if(!active||!canPick()||!down||down.id!==e.pointerId)return;let travel=Math.max(down.travel||0,Math.hypot(e.clientX-down.x,e.clientY-down.y));down=null;if(travel>8||e.button!==0)return;let r=c.getBoundingClientRect();uv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);cam.updateMatrixWorld(true);group.updateMatrixWorld(true);ray.setFromCamera(uv,cam);
 const hits=ray.intersectObjects(group.children,true).filter(h=>{for(let n=h.object;n;n=n.parent)if(!n.visible)return false;return h.object.isMesh&&!h.object.userData.isHelper&&!/HELPER|SHADOW|FLARE|IES|LIGHT_PROXY/i.test(h.object.name||'')});function owner(o){for(let n=o;n&&n!==group;n=n.parent)if(n.userData?.formaLightId)return n.userData.formaLightId;return null}
 if(targetMode){let a=get(),n=nodeFor(selectedId),hit=hits.find(h=>!owner(h.object)&&h.object.visible);if(!a||!n||!hit)return;e.formaLightHandled=true;let moving=n.children.find(x=>x.userData.formaMoving),local=n.worldToLocal(hit.point.clone()).sub(moving?.position||new T.Vector3());if(local.y>=-.01){status('Выберите точку ниже светильника.');return}checkpoint();a.tilt=Math.round(clamp(Math.atan2(Math.hypot(local.x,local.z),-local.y)*180/Math.PI,0,80));a.aim=Math.round((Math.atan2(-local.z,local.x)*180/Math.PI+360)%360);targetMode=false;rebuild(a.id);refresh();show(a);status('Свет направлен на выбранную точку.');return}
 let hit=hits.find(h=>owner(h.object)||![].concat(h.object.material||[]).some(m=>m.transparent&&m.opacity<.65)),picked=hit?owner(hit.object):null;if(picked){e.formaLightHandled=true;if(picked!==selectedId)scope='one';show(S.arch.find(a=>a.id===picked))}else if(!panel.hidden)show(null)
 }
 const start=e=>{if(e.pointerType==='touch'){pointers.add(e.pointerId);if(pointers.size>1){multi=true;down=null;return}}if(active&&canPick()&&e.isPrimary&&e.button===0&&!multi)down={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0}},move=e=>{if(down?.id===e.pointerId)down.travel=Math.max(down.travel,Math.hypot(e.clientX-down.x,e.clientY-down.y))},cancel=e=>{pointers.delete(e.pointerId);if(!pointers.size)multi=false;if(down?.id===e.pointerId)down=null};c.addEventListener('pointerdown',start,true);c.addEventListener('pointermove',move,true);c.addEventListener('pointerup',pick,true);c.addEventListener('pointercancel',cancel,true);c.addEventListener('lostpointercapture',cancel,true);
 toggle.onclick=()=>{save();active=!active;toggle.classList.toggle('active',active);toggle.textContent=active?'Настройка света':'Настроить свет';panel.hidden=!active;if(active){let a=get();if(a)show(a);else{panel.hidden=false;panel.replaceChildren();let hint=document.createElement('p');hint.textContent='Нажмите на светильник или шинопровод в 3D.';panel.append(hint)}}else targetMode=false};
 return ()=>{save();if(frame)cancelAnimationFrame(frame);c.removeEventListener('pointerdown',start,true);c.removeEventListener('pointermove',move,true);c.removeEventListener('pointerup',pick,true);c.removeEventListener('pointercancel',cancel,true);c.removeEventListener('lostpointercapture',cancel,true);toggle.remove();panel.remove();st.remove()}
}


/* R76: isolated object and light studio, using the existing fixture geometry and lighting engine. */
function r76LightStudio(initial,values={},onApply=null,color='black'){
 const dlg=document.createElement('dialog');dlg.className='r76LightStudio';
 const make=(tag,txt)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e};
 const style=make('style');style.textContent='.r76LightStudio{width:min(1080px,96vw);max-width:96vw;max-height:94dvh;overflow:auto;background:#232528;color:#eeeae2;border:1px solid #77716a;border-radius:14px;padding:14px;font:14px system-ui}.r76LightStudio::backdrop{background:#000b}.r76LightStudio *{box-sizing:border-box}.r76LightStudio button,.r76LightStudio select{color:inherit;background:#36383b;border:1px solid #77716a;border-radius:8px;padding:10px;min-height:42px;font:inherit}.r76LightStudio button.primary{background:#b59a73;color:#201e1b}.r76StudioHead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.r76StudioGrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,260px);gap:12px;margin-top:12px}.r76StudioView{min-width:0;height:min(60dvh,510px);background:#17191c;border-radius:9px;overflow:hidden}.r76StudioView canvas{display:block;width:100%;height:100%;touch-action:none}.r76StudioPanel{min-width:0;overflow:auto;max-height:62dvh}.r76StudioPanel label{display:flex;justify-content:space-between;gap:6px;margin:10px 0 2px}.r76StudioPanel input{width:100%;accent-color:#b59a73}.r76StudioFoot{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px}.r76StudioNote{font-size:12px;color:#bdb9b0}@media(max-width:650px){.r76StudioGrid{grid-template-columns:1fr}.r76StudioView{height:40dvh}.r76StudioPanel{max-height:none}}';dlg.append(style);
 const head=make('div');head.className='r76StudioHead';const title=make('strong','FORMA · СТУДИЯ ОСВЕЩЕНИЯ'),close=make('button','Закрыть');close.onclick=()=>dlg.close();head.append(title,close);
 const grid=make('div');grid.className='r76StudioGrid';const view=make('div');view.className='r76StudioView';const status=make('p','Загрузка 3D…');view.append(status);const panel=make('div');panel.className='r76StudioPanel';grid.append(view,panel);
 const foot=make('div');foot.className='r76StudioFoot';const note=make('span','Предпросмотр света на стене и полу · расчётная модель, не сертифицированная IES-фотометрия.');note.className='r76StudioNote';foot.append(note);const apply=make('button','Применить настройки');apply.className='primary';if(onApply)foot.append(apply);
 dlg.append(head,grid,foot);document.body.append(dlg);
 let f=initial||R54_FIXTURES[0],v={},renderer,controls,scene,camera,fixture,ro,T,closed=false,frame=0,ambient,exposure=1;
 function defaultsFor(model,src={}){return {watts:r60Power(model,src.watts??r60Max(model)),kelvin:src.kelvin??3000,brightness:src.brightness??100,beam:src.beam??model.beam,tilt:r54CanAim(model)?src.tilt??0:0,aim:src.aim??0,suspension:src.suspension??r67DefaultDrop(model),enabled:src.enabled!==false}}
 v=defaultsFor(f,values);
 function disposeGroup(g){const gs=new Set(),ms=new Set();g?.traverse(o=>{if(o.isMesh){gs.add(o.geometry);[].concat(o.material).forEach(m=>ms.add(m))}if(o.isLight)o.shadow?.dispose?.()});gs.forEach(x=>x.dispose());ms.forEach(x=>x.dispose())}
 function draw(){if(!renderer||closed)return;renderer.render(scene,camera)}
 function rebuild(){if(!T||closed)return;if(fixture){scene.remove(fixture);disposeGroup(fixture)}fixture=new T.Group();const a={id:'r76-isolated-fixture',kind:'light54',model:f.id,a:{x:0,z:0},b:{x:0,z:0},rotation:0,color,...v,lumen:r60Flux(f,v.watts)};r54Three(T,fixture,null,{arch:[a],height:2.85});scene.add(fixture);draw()}
 function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;rebuild()})}
 function field(label,key,min,max,step,unit){const lab=make('label'),out=make('strong',v[key]+' '+unit),input=make('input');lab.append(make('span',label),out);input.type='range';input.min=min;input.max=max;input.step=step;input.value=v[key];input.oninput=()=>{v[key]=Number(input.value);out.textContent=v[key]+' '+unit;schedule()};panel.append(lab,input)}
 function fields(){panel.replaceChildren();if(!initial){const sel=make('select');sel.style.width='100%';for(const model of R54_FIXTURES)sel.add(new Option(model.name,model.id));sel.value=f.id;sel.onchange=()=>{f=R54_FIXTURES.find(x=>x.id===sel.value);v=defaultsFor(f);fields();schedule()};panel.append(sel)}else panel.append(make('strong',f.name));
 field('Мощность','watts',1,r60Max(f),1,'Вт');field('Температура','kelvin',2400,6500,100,'К');field('Яркость','brightness',0,100,5,'%');field('Угол пучка','beam',10,120,1,'°');if(r54CanAim(f)){field('Наклон','tilt',0,80,1,'°');field('Поворот','aim',0,360,1,'°')}if(f.series.startsWith('pend-'))field('Подвес','suspension',.1,2,.05,'м');
 const toggle=make('button',v.enabled?'Выключить свет':'Включить свет');toggle.style.cssText='width:100%;margin-top:10px';toggle.onclick=()=>{v.enabled=!v.enabled;toggle.textContent=v.enabled?'Выключить свет':'Включить свет';schedule()};panel.append(toggle);
 const env=make('button','Фоновый свет: выкл.');env.style.cssText='width:100%;margin-top:8px';let on=false;env.onclick=()=>{on=!on;if(ambient)ambient.intensity=on?.65:.035;env.textContent='Фоновый свет: '+(on?'вкл.':'выкл.');draw()};panel.append(env);
 const l=make('label','Экспозиция просмотра'),e=make('input');e.type='range';e.min=.4;e.max=3;e.step=.1;e.value=exposure;e.oninput=()=>{exposure=+e.value;if(renderer)renderer.toneMappingExposure=exposure;draw()};panel.append(l,e);
 }
 apply.onclick=()=>{onApply?.({...v},f);dlg.close()};fields();
 dlg.addEventListener('close',()=>{closed=true;if(frame)cancelAnimationFrame(frame);ro?.disconnect();controls?.dispose();disposeGroup(scene);renderer?.dispose();renderer?.forceContextLoss();dlg.remove()},{once:true});dlg.showModal();
 (async()=>{try{const modules=await Promise.all([import('https://esm.sh/three@0.180.0'),import('https://esm.sh/three@0.180.0/examples/jsm/controls/OrbitControls.js')]);if(closed)return;T=modules[0];renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=exposure;renderer.outputColorSpace=T.SRGBColorSpace;view.replaceChildren(renderer.domElement);scene=new T.Scene();scene.background=new T.Color(0x202124);camera=new T.PerspectiveCamera(43,1,.025,30);camera.position.set(4.7,3.3,5.4);controls=new modules[1].OrbitControls(camera,renderer.domElement);controls.target.set(0,1.4,0);controls.minDistance=.15;controls.maxDistance=12;controls.update();controls.addEventListener('change',draw);
 const roomMat=new T.MeshStandardMaterial({color:0xc9c4ba,roughness:.87,side:T.DoubleSide});const floor=new T.Mesh(new T.PlaneGeometry(6,6),roomMat);floor.rotation.x=-Math.PI/2;scene.add(floor);const wall=new T.Mesh(new T.PlaneGeometry(6,2.85),roomMat);wall.position.set(0,1.425,-3);scene.add(wall);const side=new T.Mesh(new T.PlaneGeometry(6,2.85),roomMat);side.rotation.y=Math.PI/2;side.position.set(-3,1.425,0);scene.add(side);ambient=new T.HemisphereLight(0xececf0,0x8d8070,.035);scene.add(ambient);
 const size=()=>{if(closed)return;let w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()};ro=new ResizeObserver(size);ro.observe(view);size();rebuild();
 }catch(err){if(!closed){view.replaceChildren(make('p','Не удалось открыть 3D: '+err.message))}}})();
}
