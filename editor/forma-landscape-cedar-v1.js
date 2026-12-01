export const cedarId='cedar-garden';
const solar={azimuth:315,elevation:42,strength:1.35,softness:3.8};
const ambient={globalFill:94,clouds:55,cloudDensity:56,cloudScale:105,cloudHeight:110,cloudThickness:78,cloudTransmission:78,cloudDetail:75,haze:22,nightGlow:75,ripples:30};
const atmosphere={time:'day',season:'summer',weather:'overcast'};
export const cedarCameras=()=>[
 ['01','Главный фасад · дубы по краям',22.1,.8,23.6,22.8,1.65,28],
 ['02','Дом и терраса · три четверти',45.6,5,23.6,22.8,1.65,32],
 ['03','Сад · через берёзы',4.2,10.5,23.6,22.8,1.6,28],
 ['04','Задний фасад · лес',29.5,43.5,23.6,23.5,1.65,28],
 ['05','Общий вид с высоты',46.5,1.5,24,24,14,27]
].map(([id,name,x,y,tx,ty,height,lens])=>({id:'cedar-'+id,name,position:[x-24,height,22-y],target:[tx-24,3.4,22-ty],lens,aspect:'16:9',zoom:1}));
function seedCedarR4(){
 const key='forma-landscape-masterplan-v1-'+cedarId,revision=key+':design-r4';
 let prior=null;const raw=localStorage.getItem(key);
 if(raw)try{prior=JSON.parse(raw)}catch{}
 if(prior&&localStorage.getItem(revision)==='1')return false;
 const pt=([x,y])=>({x,y:44-y});
 const paths=[
 ['entry',1.8,[[21.95,0],[21.95,15.35]]],
 ['front-link',1.65,[[10.5,12],[36.8,12]]],
 ['west-walk',1.4,[[10.5,12],[10.5,33.5]]],
 ['east-walk',1.5,[[36.8,12],[36.8,33.5]]],
 ['side-entry',1.55,[[36.8,21.75],[33.86,21.75]]],
 ['rear-link',1.4,[[10.5,33.5],[36.8,33.5]]],
 ['firewalk',1.35,[[36.8,28.5],[39.6,28.5]]]
 ];
 const plants=[];
 function add(spec,coords,h,d){coords.forEach((p,i)=>plants.push({id:'cedar-'+spec+'-'+i,catalogId:spec,type:['juniper','willow-nana'].includes(spec)?'shrubs':'trees',...pt(p),height:h*(1+(i%3-1)*.08),diameter:d*(1+(i%3-1)*.06),variant:i%3+1,rotation:i*47%360,...(spec==='thuja-smaragd'?{thuja:{age:12,density:100,irregularity:30}}:{}),...(spec==='birch'?{birch:{age:35}}:{}),...(spec==='oak'?{oak:{age:60}}:{})}));}
 add('pine',[[3.7,36],[8,40],[13,38.5],[17.8,41],[23.4,39.5],[29.5,41],[35,38.5],[40.5,41],[45,37],[44,32],[4.1,29.7],[3.8,22.8]],15,4.7);
 add('birch',[[5.5,16.5],[7.2,20.7],[5.8,25.2],[15.5,36.7],[19.8,36.2],[25.7,35.8],[31.1,36.2],[42.7,18.1],[44.5,22.1],[43,7.2]],12,3.6);
 add('oak',[[19.1,7.2],[25.9,7.2]],15,7.1);
 add('thuja-smaragd',[[2.2,3],[2.2,5.6],[2.2,8.2],[2.2,10.8],[46,3],[46,5.6],[46,8.2],[46,10.8]],2.8,1.15);
 add('juniper',[[18,2.3],[18,4.4],[18,9.3],[25.9,2.3],[25.9,4.4],[25.9,9.4],[13,14],[15,14],[17,14],[26.5,14],[28.5,14],[30.5,14],[12.8,18],[12.8,20.2],[12.8,24],[34.9,16],[34.9,18.3],[34.9,25.2],[34.9,27.3],[13.2,31.3],[15.3,31.3],[32.7,31.3],[34.7,31.3],[40,31.8]],.45,1.65);
 add('willow-nana',[[16.1,2.8],[16.1,5.6],[16.1,8.4],[28.8,2.8],[28.8,5.6],[28.8,8.4],[11.9,9.5],[14.4,9.5],[30.8,9.5],[33.3,9.5],[35.5,9.5],[7.9,14.5],[7.9,18],[7.9,26.5],[39.1,15.2],[39.1,19.8],[39.1,24],[14,35.1],[32.8,35.1],[39.5,34.2]],.82,1.35);
 const lights=[[20.6,2],[23.3,2],[20.6,6],[23.3,6],[20.6,10],[23.3,10],[16,10.85],[28,10.85],[11.6,16],[11.6,23],[11.6,30],[35.65,16],[35.65,23],[35.65,30],[18,34.6],[28,34.6],[39.2,27.35]];
 const objects=[...paths.map(([id,width,points])=>({id,catalogId:'concrete-pavers',type:'pavers',width,points:points.map(pt)})),...plants,...lights.map((p,i)=>({id:'cedar-light-'+i,catalogId:'bollard',type:'lights',...pt(p),height:.83,diameter:.16,rotation:0,brightness:.85,kelvin:2700})),{id:'firepit-pad',catalogId:'gravel-natural',type:'fills',fillShape:'circle',points:Array.from({length:48},(_,i)=>pt([42+2.45*Math.cos(i*Math.PI/24),28.5+2.45*Math.sin(i*Math.PI/24)]))},{id:'firepit-ring',catalogId:'slate-chips',type:'fills',fillShape:'circle',points:Array.from({length:48},(_,i)=>pt([42+.73*Math.cos(i*Math.PI/24),28.5+.73*Math.sin(i*Math.PI/24)]))},...[[0,35,10,44],[36,35,48,44]].map(([x1,y1,x2,y2],i)=>({id:'forest-lawn-'+i,catalogId:'forest',type:'lawns',points:[[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(pt)}))];
 const house={x:23.577,y:21.417,width:20.566,height:14.466,rotation:0,type:'house',roof:'gable',archStyle:'barn',roofColor:'#272b2c',entry:'south'};
 const doc={version:1,title:'Сосновая усадьба · CedarHouse V14',site:{width:48,height:44,orientation:0,boundary:null},house:prior?.house?.modelKey?{...house,...prior.house}:house,objects,buildings:prior?.buildings||[],style:'architectural',lawn:{profile:'universal'},atmosphere:{...prior?.atmosphere,...atmosphere}};
 if(raw)localStorage.setItem(key+':backup-before-r4',raw);
 const cameraKey=key+':media-v1';let saved=[];try{saved=JSON.parse(localStorage.getItem(cameraKey)||'[]')||[]}catch{}if(!Array.isArray(saved))saved=[];
 if(saved.length)localStorage.setItem(cameraKey+':backup-before-r4',JSON.stringify(saved));
 const cameras=cedarCameras().map(c=>({...c,atmosphere:doc.atmosphere,solar,ambient}));
 localStorage.setItem(cameraKey,JSON.stringify([...cameras,...saved.filter(c=>!/^cedar-0[1-5]$/.test(c.id||''))]));
 localStorage.setItem(key,JSON.stringify(doc));
 localStorage.setItem('forma-landscape-3d-sun-v1-'+cedarId,JSON.stringify({time:'day',settings:solar}));
 localStorage.setItem('forma-landscape-3d-sun-v1-'+cedarId+'-sakura-light-r257','1');
 localStorage.setItem('forma-landscape-3d-atmosphere-v1-'+cedarId,JSON.stringify(ambient));
 if(!localStorage.getItem('forma-landscape-3d-extra-v1-'+cedarId))localStorage.setItem('forma-landscape-3d-extra-v1-'+cedarId,'[]');
 localStorage.setItem('forma-panorama-r198-'+cedarId,JSON.stringify({near:{type:'conifer',distance:150,height:18,rotation:0},far:{type:'hills',distance:700,height:90,rotation:0},haze:10,blur:2,season:'summer'}));
 localStorage.setItem(revision,'1');return true;
}

/* R7: preserve saved house and scene; add original species at perimeter. */
export function seedCedar(){
 const seeded=seedCedarR4();
 const key='forma-landscape-masterplan-v1-'+cedarId,rev=key+':forest-r7';
 if(localStorage.getItem(rev)==='1')return seeded;
 const raw=localStorage.getItem(key);if(!raw)return seeded;
 let doc;try{doc=JSON.parse(raw)}catch{return seeded}
 if(!Array.isArray(doc.objects)||!doc.objects.some(o=>o.id==='cedar-pine-0')||doc.site?.width!==48||doc.site?.height!==44)return seeded;
 const additions=[
 ['pine',2.1,40.6,16,4.4],['pine',10.7,43,14.5,4.2],
 ['pine',20.5,43,17,5],['pine',32.4,43,16,4.5],
 ['pine',46.4,41.5,17,4.7],['pine',2.8,18.1,14,4],
 ['pine',46.2,26.7,15.5,4.5],['pine',40.9,12.7,13,3.8],
 ['pine',3.1,33.1,14,4.4],['pine',45.7,12,15,4],
 ['birch',11.9,35.8,11.5,3.3],['birch',37.8,36.5,12.5,3.7]
 ];
 const used=new Set(doc.objects.map(o=>o.id)),trees=doc.objects.filter(o=>o.type==='trees');
 for(const [i,[catalogId,x,fromFront,height,diameter]] of additions.entries()){
  const id='cedar-forest-r7-'+i,y=44-fromFront;
  if(used.has(id)||trees.some(o=>Math.hypot(o.x-x,o.y-y)<1.6))continue;
  const tree={id,catalogId,type:'trees',x,y,height,diameter,variant:i%3+1,rotation:(i*137+31)%360,...(catalogId==='birch'?{birch:{age:35}}:{})};
  doc.objects.push(tree);trees.push(tree);
 }
 for(const [id,oldX,newX] of [['cedar-oak-0',19.1,18.6],['cedar-oak-1',25.9,26.4]]){
  const o=doc.objects.find(p=>p.id===id);if(o&&Math.abs(o.x-oldX)<.01&&Math.abs(o.y-36.8)<.01)o.x=newX;
 }
 const panoramaKey='forma-panorama-r198-'+cedarId;
 let pano;try{pano=JSON.parse(localStorage.getItem(panoramaKey)||'null')}catch{}
 const next={...pano,near:{...pano?.near,type:'mixed',distance:65,height:23,rotation:pano?.near?.rotation||0},far:pano?.far||{type:'hills',distance:700,height:90,rotation:0},haze:10,blur:2,season:'summer'};
 localStorage.setItem(key+':backup-before-forest-r7',raw);
 localStorage.setItem(key,JSON.stringify(doc));
 localStorage.setItem(panoramaKey,JSON.stringify(next));
 localStorage.setItem(rev,'1');return true;
}

export const cedarForestId='cedar-forest-r15';
const forestSolar={azimuth:235,elevation:37,strength:1.6,softness:2.5};
const forestAmbient={...ambient,globalFill:62,clouds:25,cloudDensity:25,haze:14};
export function cedarForestCameras(doc){
 const w=doc.site.width,h=doc.site.height,cx=doc.house.x,cf=h-doc.house.y;
 const pos=[Math.max(2,cx-14),Math.max(1,cf-20)],target=[cx,cf];
 return [{id:'cedar-forest-hero',name:'01 · Лесная рамка / главный кадр',position:[pos[0]-w/2,1.65,h/2-pos[1]],target:[target[0]-w/2,3.5,h/2-target[1]],lens:29,aspect:'16:9',zoom:1}];
}
export function seedCedarForest(){
 const key='forma-landscape-masterplan-v1-'+cedarForestId;
 if(localStorage.getItem(key))return true;
 const source=localStorage.getItem('forma-landscape-masterplan-v1-'+cedarId);
 if(!source)return false;
 let doc;try{doc=JSON.parse(source)}catch{return false}
 if(!doc?.house||!doc.site||!Array.isArray(doc.objects))return false;
 const W=doc.site.width,H=doc.site.height,cx=doc.house.x,cf=H-doc.house.y,front=cf-doc.house.height/2;
 const pt=(x,f)=>({x,y:H-f}),objects=[];
 const cam=cedarForestCameras(doc)[0],px=cam.position[0]+W/2,pf=H/2-cam.position[2];
 const vx=cx-px,vf=cf-pf,len=Math.hypot(vx,vf),fx=vx/len,ff=vf/len,rx=ff,rf=-fx;
 function tree(id,species,x,f,height,diameter,variant=1){
  if(x<.5||x>W-.5||f<.5||f>H-.5)return;
  objects.push({id:'forest-r15-'+id,catalogId:species,type:['juniper','willow-nana'].includes(species)?'shrubs':'trees',...pt(x,f),height,diameter,rotation:variant*79%360,variant});
 }
 // A mature trunk at each edge, not in front of the building.
 for(const [i,sign] of [-1,1].entries()){
  const d=5.7,side=sign*3.5;
  tree('frame-'+i,'pine',px+fx*d+rx*side,pf+ff*d+rf*side,24,9.0,i+1);
  const d2=9.4,s2=sign*6.7;
  tree('canopy-'+i,'spruce',px+fx*d2+rx*s2,pf+ff*d2+rf*s2,19,7.2,i+1);
 }
 // Use approved species; irregular perimeter planting without covering facade.
 const oldTrees=doc.objects.filter(o=>['pine','birch','spruce'].includes(o.catalogId)&&((H-o.y)>cf+doc.house.height/2+1||Math.abs(o.x-cx)>doc.house.width/2+2));
 for(const o of oldTrees)objects.push({...o,id:'forest-r15-'+o.id});
 for(const [i,[dx,df,sp,ht,dm]] of [[-16,3,'pine',17,5],[-15,9,'spruce',15,4.9],[16,4,'pine',18,5],[15,10,'spruce',16,5.2],[-13,16,'spruce',18,6],[1,18,'pine',18,5.4],[12,16,'pine',17,5.5]].entries())tree('depth-'+i,sp,cx+dx,cf+df,ht,dm,i%3+1);
 for(const [i,[dx,df,sp,ht,dm]] of [[-8,-.8,'juniper',.58,2.8],[-5.8,-1.1,'juniper',.75,2.5],[-3.5,-1.8,'willow-nana',1.1,2.0],[3.7,-1.1,'willow-nana',1.15,2.1],[6,-1.4,'juniper',.62,2.5],[8,-1.1,'juniper',.55,2.8],[-11,1,'juniper',.6,2.7],[11,1,'willow-nana',1,1.9]].entries())tree('border-'+i,sp,cx+dx,front+df,ht,dm,i%3+1);
 for(const [i,sign] of [-1,1].entries())for(let j=0;j<3;j++){
  const d=7+j*1.5,side=sign*(4.4+j*.5);
  tree('foreground-'+i+'-'+j,'juniper',px+fx*d+rx*side,pf+ff*d+rf*side,.5,2.1,(j+i)%3+1);
 }
 // Individual slabs, grass joints. Straight sightline then subtle bend to entry.
 const start=[px+fx*2,pf+ff*2],mid=[cx-4,front-3.5],end=[cx-1.6,front-.25];
 let seq=0;
 for(const [a,b] of [[start,mid],[mid,end]]){
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
  for(let t=.32;t<L-.15;t+=.88){
   const u=dx/L,v=dy/L,x=a[0]+u*t,y=a[1]+v*t;
   objects.push({id:'forest-r15-slab-'+seq++,catalogId:'concrete-pavers',type:'pavers',width:1.48,points:[pt(x-u*.32,y-v*.32),pt(x+u*.32,y+v*.32)]});
  }
 }
 doc={...doc,title:'Сосновая усадьба · Лесная рамка',style:'natural',objects,plantLines:[],buildings:[],atmosphere:{...doc.atmosphere,time:'day',season:'summer',weather:'sunny'}};
 localStorage.setItem(key,JSON.stringify(doc));
 localStorage.setItem(key+':media-v1',JSON.stringify(cedarForestCameras(doc).map(c=>({...c,atmosphere:doc.atmosphere,solar:forestSolar,ambient:forestAmbient}))));
 localStorage.setItem('forma-landscape-3d-sun-v1-'+cedarForestId,JSON.stringify({time:'day',settings:forestSolar}));
 localStorage.setItem('forma-landscape-3d-sun-v1-'+cedarForestId+'-sakura-light-r257','1');
 localStorage.setItem('forma-landscape-3d-atmosphere-v1-'+cedarForestId,JSON.stringify(forestAmbient));
 localStorage.setItem('forma-panorama-r198-'+cedarForestId,JSON.stringify({near:{type:'mixed',distance:55,height:23,rotation:0},far:{type:'hills',distance:700,height:90,rotation:0},haze:10,blur:2,season:'summer'}));
 localStorage.setItem(key+':nature-r8',JSON.stringify({enabled:true,type:'mixed',density:95,distance:4,transition:90,preview:true}));
 return true;
}

/* R16 editorial shot list. Only camera storage is migrated, never scene geometry. */
export function cedarEditorialCamerasR16(doc){
 const w=doc.site.width,h=doc.site.height,cx=doc.house.x,cf=h-doc.house.y,hw=doc.house.width/2,hd=doc.house.height/2;
 const front=cf-hd, left=cx-hw,right=cx+hw;
 const clamp=(v,max)=>Math.min(max-.6,Math.max(.6,v));
 const pos=(x,f,y)=>[clamp(x,w)-w/2,y,h/2-clamp(f,h)];
 const aim=(x,f,y)=>[x-w/2,y,h/2-f];
 const base={...doc.atmosphere?.effects};
 const make=(id,name,x,f,y,tx,tf,ty,lens,season='summer',weather='sunny',time='day',az=310,el=37)=>{
  const winter=season==='winter',wet=weather==='after-rain',blue=time==='blue-hour';
  const effects={...base,...(winter?{snowTrees:76,snowShrubs:86,snowRoofs:94,snowObjects:80,snowGround:100,snowDepth:26,snowRelief:70,snowDrifts:65,pathClear:95,pathDust:15,pathBanks:75,pathBankHeight:18,snowfall:0,winterHaze:25}:{}),...(wet?{rainIntensity:0,surfaceWetness:92,puddles:38,rainMist:16}:{})};
  return {id:'cedar-editorial-'+id,name,position:pos(x,f,y),target:aim(tx,tf,ty),lens,aspect:'16:9',zoom:1,
   atmosphere:{...doc.atmosphere,time,season,weather,effects,interior:{...doc.atmosphere?.interior,lightsEnabled:blue,autoWeather:false,visibility:'partial',brightness:blue?180:65,temperature:'warm',windowGlow:blue?78:45}},
   solar:{azimuth:az,elevation:el,strength:blue?1:weather==='sunny'?1.45:.85,softness:weather==='sunny'?2.8:4.7},
   ambient:{...forestAmbient,globalFill:blue?60:weather==='sunny'?70:85,clouds:weather==='sunny'?25:82,cloudDensity:weather==='sunny'?22:80,haze:winter?23:wet?18:12}};
 };
 const hero=cedarForestCameras(doc)[0];
 const hx=hero.position[0]+w/2,hf=h/2-hero.position[2];
 return [
 make('01','01 · Главный фасад / обложка',cx+2.5,front-18,1.65,cx,cf-2,3.5,25),
 make('02','02 · Три четверти / терраса',right+10,front-14,1.72,cx,cf-1,3.6,28,'summer','sunny','day',55,36),
 make('03','03 · Лесная рамка / глубина',hx,hf,1.65,cx,cf,3.5,29),
 make('04','04 · Сад / боковой фасад',right+11,cf+6,1.7,cx,cf,3.2,30,'summer','sunny','day',70,34),
 make('05','05 · Дрон / лесная усадьба',left-9,front-13,14,cx,cf,1.5,24),
 make('06','06 · Крупно / вход и столбы',cx-3,front-7,1.55,cx-1.2,front+.5,2.5,45),
 make('07','07 · Крупно / рубленый угол',left-4,front-5.8,1.68,left+.6,front+.9,2.3,48,'summer','sunny','day',300,35),
 make('08','08 · Синий час / тёплые окна',hx,hf,1.65,cx,cf,3.5,29,'summer','overcast','blue-hour',285,-6),
 make('09','09 · Зима / главный фасад',cx+2.5,front-18,1.65,cx,cf-2,3.5,25,'winter','overcast','day',315,24),
 make('10','10 · Зима / лес и объём',right+10,front-14,1.72,cx,cf-1,3.6,28,'winter','sunny','day',55,23),
 make('11','11 · Осень / холодный день после дождя',hx+1.6,hf+1.2,1.65,cx,cf,3.4,28,'autumn','after-rain','day',310,26)
 ];
}
export function installCedarEditorialR16(doc){
 const key='forma-landscape-masterplan-v1-'+cedarForestId+':media-v1',rev=key+':editorial-r16';
 if(localStorage.getItem(rev)==='1')return false;
 const old=localStorage.getItem(key);
 if(old)localStorage.setItem(key+':backup-before-editorial-r16',old);
 localStorage.setItem(key,JSON.stringify(cedarEditorialCamerasR16(doc)));
 localStorage.setItem(rev,'1');return true;
}
