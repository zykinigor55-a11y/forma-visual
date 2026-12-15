import {normalizePlantLines} from './forma-plant-line-p56.js?v=56';
import {normalizeWillowGrowth} from './forma-landscape-willow-growth.js';
import {normalizeMapleGrowth} from './forma-landscape-maple-growth.js?v=R39';
import {normalizePineGrowth} from './forma-landscape-pine-growth.js';
import {WEATHER_EFFECT_DEFAULTS,normalizeWeatherEffects} from './forma-landscape-weather-effects.js?v=R244';
import {INTERIOR_NIGHT_DEFAULTS,normalizeNightInterior} from './forma-landscape-3d-night-interior.js?v=R273';
import {ROOF_GARLAND_DEFAULTS,normalizeRoofGarland} from './forma-landscape-roof-garlands.js?v=R273';
import {sprucePromptStage} from './forma-landscape-tree-photo-identity.js';
import {visibleSurfaceAreas} from './forma-landscape-area.js?v=plan-net-2';
import {housePresetIds} from './forma-landscape-3d-buildings.js?v=R273';
/* FORMA Landscape Project — real-world geometry is authoritative.
   Units are metres. AI is never trusted for measurements or object coordinates.
 */
export const GROUPS=Object.freeze([
 {id:'shrubs',name:'Кустарники и почвопокровные',qty:14,symbol:'◈'},
 {id:'trees',name:'Деревья',qty:17,symbol:'♧'},
 {id:'pavers',name:'Брусчатка',qty:6,symbol:'▤'},
 {id:'fills',name:'Отсыпки',qty:9,symbol:'░'},
 {id:'lights',name:'Светильники',qty:11,symbol:'☼'},
 {id:'lawns',name:'Газоны',qty:10,symbol:'≋'},
 {id:'ponds',name:'Водоёмы',qty:3,symbol:'≈'},
 {id:'pools',name:'Бассейны',qty:3,symbol:'▣'},
 {id:'boulders',name:'Валуны',qty:4,symbol:'⬡'}
]);
export const TREE_HEIGHT_M=Object.freeze({pine:14,spruce:12,birch:16,oak:17,maple:13,linden:14,willow:11,rowan:8,apple:5.2,'thuja-smaragd':3.3,sakura:7,ash:16,aspen:18,poplar:24,'ph-fir-sapling':3,'ph-pine-sapling':2.8,'ph-quiver-01':4.5,'ph-quiver-02':3.7});
export const SCENE_OPTIONS=Object.freeze({
 time:[['morning','Утро'],['day','День'],['evening','Закат'],['blue-hour','Синий час'],['night','Ночь']],
 season:[['spring','Весна'],['summer','Лето'],['autumn','Осень'],['winter','Зима']],
 weather:[['sunny','Солнечно'],['overcast','Пасмурно'],['after-rain','После дождя'],['rain','Дождь'],['fog','Туман'],['snow','Снег']]
});
export const CATALOG=Object.freeze([
 ...[
 ['willow-nana','Ива пурпурная «Nana»','#73866c',1.4,'Salix purpurea Nana'],
 ['juniper','Можжевельник казацкий «Tamariscifolia»','#647d6b',1.8,'Juniperus sabina Tamariscifolia'],
 ['hydrangea','Гортензия метельчатая','#96a773',1.6,'Hydrangea paniculata'],
 ['spirea','Спирея японская','#9caa6e',1.2,'Spiraea japonica'],
 ['barberry','Барбарис Тунберга','#874a4a',1.4,'Berberis thunbergii'],
 ['dogwood','Дёрен белый «Элегантиссима»','#849a79',2.91,'Cornus alba Elegantissima'],
 ['thuja-globe','Туя западная «Даника»','#3f6c55',1.02,'Thuja occidentalis Danica'],
 ['lavender','Лаванда узколистная','#8b88af',0.88,'Lavandula angustifolia'],
 ['boxwood','Самшит вечнозелёный','#587346',1.0,'Buxus sempervirens'],
 ['pennisetum','Пеннисетум «Хамельн» · пушистый декоративный злак','#a6a67b',0.87,'Pennisetum alopecuroides Hameln'],
 ['hosta','Хоста декоративная','#658e63',1.2,'Hosta plantaginea'],
 ['ornamental-grass','Декоративный злак · мискантус','#9b9e68',1.5,'Miscanthus sinensis'],
 ['fern','Папоротник 01 · Poly Haven','#54835c',0.62,'Fern 02 · clump a'],
 ['fern-02','Папоротник 02 · Poly Haven','#4a8458',1.00,'Fern 02 · clump b'],
 ['fern-03','Папоротник 03 · Poly Haven','#4e895d',0.88,'Fern 02 · clump c'],
 ['fern-04','Папоротник 04 · Poly Haven','#55885b',0.60,'Fern 02 · clump d'],
 ['periwinkle','Барвинок стелющийся · собственная 3D-модель','#6f997a',1.0,'Vinca minor'],
 ['wild-shrub','Кустарник природный · собственная 3D-модель','#779763',1.8,'Native mixed woodland shrub']
 ].map(([id,name,color,diameter,latin])=>({id,group:'shrubs',name,color,diameter,latin,shape:'shrub'})),
 ...[
 ['pine','Сосна обыкновенная','#6a8160',7,'Pinus sylvestris','pine'],
 ['spruce','Ель обыкновенная','#4b695a',5,'Picea abies','conifer'],
 ['birch','Берёза повислая','#b2c49b',9,'Betula pendula','birch'],
 ['oak','Дуб черешчатый','#64854d',10,'Quercus robur','broadleaf'],
 ['maple','Клён остролистный','#829b49',8,'Acer platanoides','broadleaf'],
 ['linden','Липа мелколистная','#93ae62',8,'Tilia cordata','broadleaf'],
 ['willow','Ива плакучая','#91a45e',9,'Salix babylonica','willow'],
 ['rowan','Рябина обыкновенная','#7a9c51',5,'Sorbus aucuparia','berries'],
 ['apple','Яблоня садовая','#77834d',5.6,'Malus domestica','round'],
 ['thuja-smaragd','Туя западная «Смарагд»','#52744d',1.25,'Thuja occidentalis Smaragd','conifer'],
 ['sakura','Сакура','#d4a8bf',5,'Prunus serrulata','flower'],
 ['ash','Ясень обыкновенный','#678e50',8,'Fraxinus excelsior','pinnate'],
 ['aspen','Осина европейская','#a4be76',6,'Populus tremula','aspen'],
 ['poplar','Тополь пирамидальный','#718360',4.8,'Populus nigra Italica','broadleaf'],
 ['ph-fir-sapling','Пихта молодая · Poly Haven','#4d7561',2.0,'Fir sapling (Poly Haven)','conifer'],
 ['ph-pine-sapling','Сосна молодая · Poly Haven','#677b60',1.8,'Pine sapling (Poly Haven)','pine'],
 ['ph-quiver-01','Колчанное дерево 01 · Poly Haven','#719179',2.5,'Aloidendron dichotomum','broadleaf'],
 ['ph-quiver-02','Колчанное дерево 02 · Poly Haven','#719179',2.1,'Aloidendron dichotomum','broadleaf']
 ].map(([id,name,color,diameter,latin,shape])=>({id,group:'trees',name,color,diameter,latin,shape})),
 ...[
 ['concrete-pavers','Крупноформатная плита','#b1ada2','slabs'],
 ['granite-setts','Колотая гранитная брусчатка','#8d8b85','setts'],
 ['clinker-herringbone','Клинкер · ёлочка','#a5745f','herringbone'],
 ['slate-pavers','Сланец натуральный','#575957','slate'],
 ['radial-setts','Брусчатка радиальная','#a59f93','radial'],
 ['grass-grid','Газонная решётка','#889582','grid']
 ].map(([id,name,color,texture])=>({id,group:'pavers',name,color,texture})),
 ...[
 ['marble-chips','Мраморная крошка','#dad4c3','marble'],
 ['granite-chips','Гранитная крошка','#8c8d8b','granite'],
 ['river-pebble','Речная галька','#b1a288','pebble'],
 ['slate-chips','Сланцевая отсыпка','#4d5358','slate'],
 ['pine-bark','Кора сосновая','#7b563d','bark'],
 ['sand-fine','Песок природный','#ceb896','sand'],
 ['gravel-natural','Гравий природный','#878580','gravel'],
 ['crushed-stone','Щебень мелкий','#a3a09a','crushed'],
 ['sandy-gravel','Песчано-гравийная смесь','#b9a589','sandy-gravel']
 ].map(([id,name,color,texture])=>({id,group:'fills',name,color,texture})),
 ...[
 ['bollard','Цилиндрический с ребристым стеклом · 07','#d9c3a0','bollard',.16,.83],
 ['ground','Встраиваемый круглый · IP67','#f2d4a2','ground',.28,.12],
 ['spot','Поворотный на стойке · 05','#ead0a3','spot',.18,1.11],
 ['low-post','Квадратный с матовым стеклом · 03','#e6c395','post',.205,1.20],
 ['deck-light','Террасный квадратный · IP67','#e5c390','deck',.095,.10],
 ['linear','Линейный в мощении · LED','#ffcf8f','linear',.037,.08],
 ['mushroom','Грибовидный · мягкий свет вниз','#e6cdaa','mushroom',.15,.38],
 ['square-bollard','Чёрный с тремя световыми поясами · 02','#d8c29f','square-bollard',.145,.82],
 ['garden-lantern','Открытая прямоугольная рама · 06','#f0d4a0','garden-lantern',.205,1.03],
 ['spike-spot','Прожектор с фасеточным отражателем · 01','#e9cda3','spike-spot',.13,.39],
 ['globe','Светильник-шар · опаловый','#f0d9b3','globe',.40,.40]
 ].map(([id,name,color,texture,diameter,height])=>({id,group:'lights',name,color,diameter,height,texture})),
 ...[
 ['formal','Коротко стриженный · партерный газон','#79a24e','formal'],
 ['universal','Универсальный газон · классический','#779853','universal'],
 ['shade','Теневыносливый газон · плотный','#4c7950','shade'],
 ['meadow','Луговой газон · разнотравье','#769b4b','meadow'],
 ['striped','Полосы от косилки','#87996d','striped'],
 ['forest','Лесной газон','#7b8d68','forest'],
 ['clover','Газон с клевером','#81996e','clover'],
 ['wheat','Поле сухих колосьев','#b9aa79','wheat'],
 ['dandelion','С жёлтыми одуванчиками','#8e9e73','dandelion'],
 ['dandelionPuff','С пушистыми одуванчиками','#8e9e73','dandelionPuff']
 ].map(([id,name,color,texture])=>({id,group:'lawns',name,color,texture})),
 ...[
 {id:'pool-fixed',group:'pools',name:'Стационарный бассейн',color:'#5a99ad',diameter:8,width:4,height:1.5},
 {id:'pool-frame',group:'pools',name:'Каркасный бассейн',color:'#678da9',diameter:4.5,height:1.2},
 {id:'pool-inflatable',group:'pools',name:'Надувной бассейн',color:'#6ba9ce',diameter:3.05,height:.76}
 ],
 ...[
 ['natural','Природный пруд','#406d66','natural'],
 ['formal-pond','Декоративный пруд','#3a6774','formal'],
 ['bio-pond','Биопруд с растениями','#4e7b6d','bio']
 ].map(([id,name,color,texture])=>({id,group:'ponds',name,color,texture})),
 ...[
 ['granite-boulder','Гранитный валун','#7b7c7b','granite',1.5],
 ['limestone-boulder','Известняковый валун','#c0b59d','limestone',1.6],
 ['slate-boulder','Слоистый сланец','#51595c','slate',1.7],
 ['sandstone-boulder','Песчаник тёплый','#ad9170','sandstone',1.8]
 ].map(([id,name,color,texture,diameter])=>({id,group:'boulders',name,color,texture,diameter,shape:'rock'}))
]);
export const byId=id=>CATALOG.find(x=>x.id===id)||null;
const finite=(x,min,max,fallback)=>Number.isFinite(Number(x))?Math.max(min,Math.min(max,Number(x))):fallback;
const round=(x,d=3)=>Math.round(x*10**d)/10**d;
const point=p=>({x:finite(p?.x,-5000,5000,0),y:finite(p?.y,-5000,5000,0)});
const maxObjects=500;
const safePhoto=x=>typeof x==='string'&&x.length<1200000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x)?x:null;
export const freshProject=()=>({version:1,title:'Ландшафтный проект',site:{width:30,height:40,orientation:0,boundary:null},house:{x:15,y:16,width:12,height:8,rotation:0,type:'house',roof:'gable',roofColor:'#393c3e',ridge:0,entry:'south',photo:null,garland:{...ROOF_GARLAND_DEFAULTS}},objects:[],buildings:[],underlay:null,underlayOpacity:.25,north:0,northVerified:false,verified:false,style:'natural',atmosphere:{time:'day',season:'summer',weather:'sunny',effects:{...WEATHER_EFFECT_DEFAULTS},interior:{...INTERIOR_NIGHT_DEFAULTS}}});
export function poolDimensions(o){
 const entry=byId(o.catalogId);if(entry?.group!=='pools')return null;
 const fixed=entry.id==='pool-fixed';
 return {diameter:finite(o.diameter,fixed?2:1,fixed?20:10,entry.diameter),height:finite(o.height,fixed?.6:.25,fixed?3:1.8,entry.height),...(fixed?{width:finite(o.width,1.5,10,entry.width)}:{})};
}
export function poolFootprint(o,margin=0){
 const d=poolDimensions(o);if(!d)return [];
 const a=(Number(o.rotation)||0)*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),x=Number(o.x),y=Number(o.y);
 const local=o.catalogId==='pool-fixed'?[[-d.diameter/2-margin,-d.width/2-margin],[d.diameter/2+margin,-d.width/2-margin],[d.diameter/2+margin,d.width/2+margin],[-d.diameter/2-margin,d.width/2+margin]]:Array.from({length:48},(_,i)=>{const t=i*Math.PI/24;return [(d.diameter/2+margin)*Math.cos(t),(d.diameter/2+margin)*Math.sin(t)]});
 return local.map(([u,v])=>({x:x+u*cs-v*sn,y:y+u*sn+v*cs}));
}
const LAWN_R90_IDS=['formal','universal','shade','meadow','striped','forest','clover','wheat','dandelion','dandelionPuff'];
export function normalizeLawnR90(raw){
 const v=raw&&typeof raw==='object'?raw:{};
 return {profile:LAWN_R90_IDS.includes(v.profile)?v.profile:'universal',height:finite(v.height,50,180,100),density:finite(v.density,45,160,100),pressed:finite(v.pressed,0,100,45),flowers:finite(v.flowers,0,100,75),wheatHeight:finite(v.wheatHeight,35,140,76)};
}
function normalizeExteriorR372(raw){
 if(!raw||typeof raw!=='object')return null;
 const out={finishes:{},parts:[]},kinds=['brick','plaster','wood','stone','tile','seam','sheet','shingle','ceramic','concrete','soffit','metal'],parts=['ridge','valley','edge','gutter','pipe','snow','vent','chimney','window'];
 for(const [key,v] of Object.entries(raw.finishes||{}).slice(0,500)){if(!/^\d{1,6}$/.test(key)||!kinds.includes(v?.kind))continue;out.finishes[key]={kind:v.kind,color:/^#[a-f0-9]{6}$/i.test(v.color)?v.color:'#666666',mortar:/^#[a-f0-9]{6}$/i.test(v.mortar)?v.mortar:'#a6a198',w:finite(v.w,.04,1.5,.25),h:finite(v.h,.025,2,.065),relief:finite(v.relief,0,.06,.006),roughness:finite(v.roughness,.1,1,.7)};}
 for(const v of (Array.isArray(raw.parts)?raw.parts:[]).slice(0,250)){if(!parts.includes(v?.kind)||!Array.isArray(v.position)||v.position.length!==3||!v.position.every(Number.isFinite)||!Array.isArray(v.quaternion)||v.quaternion.length!==4||!v.quaternion.every(Number.isFinite))continue;try{const s=JSON.stringify(v);if(s.length<16000)out.parts.push(JSON.parse(s));}catch{}}
 return out;
}
export function normalizeAlphaFinishR282(input){
 const c=input||{},valid=['natural','thermo','smoked','grey','graphite','black'];
 return {facade:valid.includes(c.facade)?c.facade:'graphite',lining:valid.includes(c.lining)?c.lining:'natural',deck:valid.includes(c.deck)?c.deck:'natural'};
}
export function normalizeProject(raw){
 const obj=raw&&typeof raw==='object'?raw:{},base=freshProject(),site=obj.site||{},house=obj.house||{};
 const width=finite(site.width,5,500,30),height=finite(site.height,5,500,40);
 const boundary=Array.isArray(site.boundary)&&site.boundary.length>=3&&site.boundary.length<=80?site.boundary.map(p=>({x:finite(p?.x,0,width,0),y:finite(p?.y,0,height,0)})):null;
 const r={version:1,title:String(obj.title||base.title).slice(0,75),site:{width,height,orientation:finite(site.orientation,-360,360,0),boundary},
 house:{x:finite(house.x,0,width,width/2),y:finite(house.y,0,height,height*.4),width:finite(house.width,2,60,12),height:finite(house.height,2,60,8),rotation:finite(house.rotation,-360,360,0),type:['house','bath','garage','carport','greenhouse','gazebo','outbuilding'].includes(house.type)?house.type:'house',
 roof:['gable','hip','flat'].includes(house.roof)?house.roof:'gable',archStyle:housePresetIds.includes(house.archStyle)?house.archStyle:'barn',modelKey:/^[a-z0-9-]{1,48}$/i.test(house.modelKey||'')?house.modelKey:null,roofRise:finite(house.roofRise,.4,8,1.4),roofColor:/^#[a-f0-9]{6}$/i.test(house.roofColor||'')?house.roofColor:'#393c3e',ridge:finite(house.ridge,0,360,0),entry:['north','south','east','west'].includes(house.entry)?house.entry:'south',photo:safePhoto(house.photo),garland:normalizeRoofGarland(house.garland),exterior:normalizeExteriorR372(house.exterior),alphaFinish:normalizeAlphaFinishR282(house.alphaFinish)},
 objects:[],buildings:[],plantLines:normalizePlantLines(obj.plantLines,{width,height},byId,TREE_HEIGHT_M),lawn:normalizeLawnR90(obj.lawn),underlay:safePhoto(obj.underlay),
 underlayOpacity:finite(obj.underlayOpacity,0,1,.25),north:finite(obj.north,0,360,0),northVerified:obj.northVerified===true,
 verified:obj.verified===true,style:['natural','modern','architectural'].includes(obj.style)?obj.style:'natural',
 atmosphere:{
  time:SCENE_OPTIONS.time.some(x=>x[0]===obj.atmosphere?.time)?obj.atmosphere.time:'day',
  season:SCENE_OPTIONS.season.some(x=>x[0]===obj.atmosphere?.season)?obj.atmosphere.season:'summer',
  weather:SCENE_OPTIONS.weather.some(x=>x[0]===obj.atmosphere?.weather)?obj.atmosphere.weather:'sunny',
  effects:normalizeWeatherEffects(obj.atmosphere?.effects||obj.atmosphere?.weatherEffects),
  interior:normalizeNightInterior(obj.atmosphere?.interior)
 }};
 for(const item of (Array.isArray(obj.objects)?obj.objects:[]).slice(0,Array.isArray(obj.objects)&&obj.objects.some(o=>/^wr-(tree|shrub)-\d+$/.test(o?.id||''))?2500:maxObjects)){
  const legacyNinebark=item.catalogId==='ninebark';
  const entry=byId(legacyNinebark?'pennisetum':item.catalogId);if(!entry)continue;
  const id=/^[a-z0-9-]{1,48}$/i.test(item.id||'')?item.id:'o-'+Math.random().toString(36).slice(2,10);
  if(entry.group==='pools'){r.objects.push({id,catalogId:entry.id,type:'pools',x:finite(item.x,0,width,width/2),y:finite(item.y,0,height,height/2),rotation:finite(item.rotation,-360,360,0),...poolDimensions({...item,catalogId:entry.id})});continue;}
  if(['pavers','fills','lawns','ponds'].includes(entry.group)){
   const points=(Array.isArray(item.points)?item.points:[]).slice(0,512).map(point);
   const strip=['fills','lawns'].includes(entry.group)&&item.geometry==='strip';
   const paintedPond=entry.group==='ponds'&&item.geometry==='paint';
   if(points.length<(entry.group==='pavers'||strip?2:3))continue;
   const holes=['fills','lawns','ponds'].includes(entry.group)&&Array.isArray(item.holes)
     ?item.holes.slice(0,128).filter(poly=>Array.isArray(poly)&&poly.length>=3&&poly.length<=180).map(poly=>poly.map(p=>({x:finite(p?.x,0,width,0),y:finite(p?.y,0,height,0)}))):[];
    r.objects.push({id,catalogId:entry.id,type:entry.group,points,width:finite(item.width,.4,10,1.2),...(entry.group==='pavers'?{cornerRounds:normalizeCornerRounds(item.cornerRounds,points.length),segments:normalizePavingSegments({...item,points,catalogId:entry.id})}:{}),...(strip?{geometry:'strip'}:paintedPond?{geometry:'paint'}:{}),...(!strip&&['fills','ponds'].includes(entry.group)&&((item.fillShape==='circle'&&points.length===48)||(['square','rectangle'].includes(item.fillShape)&&points.length===4))?{fillShape:item.fillShape}:{}),...(holes.length?{holes}:{}),...(entry.group==='lawns'&&item.autoFill===true?{autoFill:true}:{}),...(entry.group==='lawns'&&!item.autoFill&&item.lawnSettings&&typeof item.lawnSettings==='object'?{lawnSettings:normalizeLawnR90({...item.lawnSettings,profile:entry.id})}:{})});
  }else r.objects.push({id,catalogId:entry.id,type:entry.group,x:finite(item.x,0,width,width/2),y:finite(item.y,0,height,height/2),diameter:legacyNinebark?.87:finite(item.diameter,.1,30,entry.diameter||1),height:legacyNinebark?.76:finite(item.height,.15,40,entry.group==='trees'?(TREE_HEIGHT_M[entry.id]||12):.9),rotation:finite(item.rotation,-360,360,0),...(['trees','shrubs','boulders'].includes(entry.group)?{variant:finite(item.variant,1,entry.group==='boulders'?4:3,1)}:{}),
    ...(['trees','shrubs'].includes(entry.group)&&r.plantLines.some(l=>l.id===item.plantLineId)&&typeof item.plantSlot==='string'&&/^\d-\d{1,3}$/.test(item.plantSlot)?{plantLineId:item.plantLineId,plantSlot:item.plantSlot}:{}),
    ...(entry.group==='boulders'?{burial:finite(item.burial,0,.36,.12)}:{}),
    ...(entry.group==='lights'?{brightness:finite(item.brightness,0,2,1),kelvin:[2200,2700,3000,4000].includes(Number(item.kelvin))?Number(item.kelvin):2700,...(entry.id==='globe'?{variant:finite(item.variant,1,4,1)}:{})}:{}),
    ...(entry.id==='pine'?{pine:normalizePineGrowth(item.pine)}:{}),
    ...(entry.id==='ph-fir-sapling'?{fir:{age:[10,45,100].includes(Number(item.fir?.age))?Number(item.fir.age):(Number(item.height)<6?10:45)}}:{}),
    ...(entry.id==='birch'?{birch:{age:[10,35,75].includes(Number(item.birch?.age))?Number(item.birch.age):35}}:{}),
    ...(entry.id==='oak'?{oak:{age:[15,60,150].includes(Number(item.oak?.age))?Number(item.oak.age):(Number(item.height)>0&&Number(item.height)<12?15:Number(item.height)>21?150:60),moss:finite(item.oak?.moss,0,100,/^cedar-r(?:19-oak|20-frame)-/.test(id)?80:0)}}:{}),
    ...(entry.id==='sakura'?{sakura:{age:[10,35,75].includes(Number(item.sakura?.age))?Number(item.sakura.age):(Number(item.height)>0&&Number(item.height)<4?10:Number(item.height)>8?75:35)}}:{}),
    ...(entry.id==='thuja-smaragd'?{thuja:{age:finite(item.thuja?.age,3,60,15),density:finite(item.thuja?.density,35,125,100),irregularity:finite(item.thuja?.irregularity,0,100,38)}}:{}),
    ...(entry.id==='apple'?{apple:{age:finite(item.apple?.age,3,65,18),density:finite(item.apple?.density,20,120,85),fruit:finite(item.apple?.fruit,0,100,55),fruitSize:finite(item.apple?.fruitSize,.045,.11,.075),blossom:finite(item.apple?.blossom,0,100,65),fruitColor:['red','green','yellow'].includes(item.apple?.fruitColor)?item.apple.fruitColor:'red'}}:{}),
    ...(entry.id==='rowan'?{rowan:{age:[10,35,75].includes(Number(item.rowan?.age))?Number(item.rowan.age):(Number(item.height)>0&&Number(item.height)<5?10:Number(item.height)>9?75:35)}}:{}),
    ...(entry.id==='maple'?{maple:normalizeMapleGrowth(item.maple)}:{}),
    ...(entry.id==='willow'?{willow:normalizeWillowGrowth(item.willow)}:{}),
    ...(entry.id==='spruce'?{spruce:{
      type:sprucePromptStage(item),
      ...(Number.isFinite(Number(item.spruce?.age))&&Number(item.spruce.age)>=3&&Number(item.spruce.age)<=350
       ?{age:Math.round(Number(item.spruce.age))}:{})
    }}:{})});
 }
 for(const b of (Array.isArray(obj.buildings)?obj.buildings:[]).slice(0,24)){
  if(!b||typeof b!=='object')continue;
  r.buildings.push({id:/^[a-z0-9-]{1,48}$/i.test(b.id||'')?b.id:'b-'+Math.random().toString(36).slice(2,10),x:finite(b.x,0,width,width*.7),y:finite(b.y,0,height,height*.7),width:finite(b.width,2,60,6),height:finite(b.height,2,60,4),rotation:finite(b.rotation,-360,360,0),type:['bath','garage','carport','greenhouse','gazebo','outbuilding','house'].includes(b.type)?b.type:'bath',roof:['gable','hip','flat'].includes(b.roof)?b.roof:'gable',archStyle:housePresetIds.includes(b.archStyle)?b.archStyle:'scandi',modelKey:/^[a-z0-9-]{1,48}$/i.test(b.modelKey||'')?b.modelKey:null,roofRise:finite(b.roofRise,.4,8,1.2),roofColor:/^#[a-f0-9]{6}$/i.test(b.roofColor||'')?b.roofColor:'#454543',photo:safePhoto(b.photo),garland:normalizeRoofGarland(b.garland),exterior:normalizeExteriorR372(b.exterior),alphaFinish:normalizeAlphaFinishR282(b.alphaFinish)});
 }
 r.plantLines=r.plantLines.filter(l=>r.objects.some(o=>o.plantLineId===l.id));
 r.utilityRoutes=normalizeUtilityRoutes(obj.utilityRoutes,width,height);
 r.planDimensions=normalizePlanDimensions(obj.planDimensions,width,height);
 r.elevationMarks=normalizeElevationMarks(obj.elevationMarks,width,height);
 return r;
}
export function normalizeElevationMarks(raw,w,h){return (Array.isArray(raw)?raw:[]).slice(0,250).filter(o=>o&&Number.isFinite(Number(o.z))&&o.z!==null&&o.z!=='').map((o,i)=>({id:/^[a-z0-9-]{1,48}$/i.test(o.id||'')?o.id:'level-'+i,x:finite(o.x,0,w,0),y:finite(o.y,0,h,0),z:finite(o.z,-500,500,0),label:String(o.label||'').slice(0,60)}));}
export function normalizePlanDimensions(raw,w,h){return (Array.isArray(raw)?raw:[]).slice(0,200).filter(o=>o&&Array.isArray(o.points)&&o.points.length===2).map((o,i)=>({id:/^[a-z0-9-]{1,48}$/i.test(o.id||'')?o.id:'dim-'+i,...(Number.isInteger(o.setback?.side)&&o.setback.side>=0&&o.setback.side<80&&Number.isInteger(o.setback.wall)&&o.setback.wall>=0&&o.setback.wall<4?{setback:{side:o.setback.side,wall:o.setback.wall}}:{}),points:o.points.map(p=>({x:finite(p?.x,0,w,0),y:finite(p?.y,0,h,0),...(typeof p?.anchor==='string'&&/^(house|building:[a-z0-9-]{1,48}|object:[a-z0-9-]{1,48})$/i.test(p.anchor)?{anchor:p.anchor}:{})})),offset:finite(o.offset,-20,20,.6)}));}
export function normalizeUtilityRoutes(raw,w,h){const types=['water','sewer','drain','storm','electric','irrigation','gas'];return (Array.isArray(raw)?raw:[]).slice(0,120).filter(o=>o&&types.includes(o.type)&&Array.isArray(o.points)&&o.points.length>=2).map((o,i)=>({id:/^[a-z0-9-]{1,48}$/i.test(o.id||'')?o.id:'utility-'+i,type:o.type,depth:o.depth==null||o.depth===''?null:finite(o.depth,0,50,0),points:o.points.slice(0,110).map(p=>({x:finite(p?.x,0,w,0),y:finite(p?.y,0,h,0)}))}));}
// Each value is a local tangent trim in metres; end vertices are never rounded.
export function normalizeCornerRounds(raw,count){
 return Array.from({length:count},(_,i)=>i>0&&i<count-1?finite(Array.isArray(raw)?raw[i]:0,0,5,0):0);
}
export function roundedPavingCenterline(item){
 const p=item?.points||[],r=normalizeCornerRounds(item?.cornerRounds,p.length),out=[];
 const push=q=>{if(!out.length||Math.hypot(q.x-out.at(-1).x,q.y-out.at(-1).y)>1e-6)out.push({x:q.x,y:q.y})};
 if(!p.length)return out;push(p[0]);
 for(let i=1;i<p.length-1;i++){
  const a=p[i-1],b=p[i],c=p[i+1],la=Math.hypot(a.x-b.x,a.y-b.y),lb=Math.hypot(c.x-b.x,c.y-b.y);
  const d=Math.min(r[i],la*.45,lb*.45);
  if(d<.015||la<1e-5||lb<1e-5){push(b);continue}
  const ax=(a.x-b.x)/la,ay=(a.y-b.y)/la,bx=(c.x-b.x)/lb,by=(c.y-b.y)/lb;
  const cross=ax*by-ay*bx;
  if(Math.abs(cross)<.015){push(b);continue}
  const q={x:b.x+ax*d,y:b.y+ay*d},s={x:b.x+bx*d,y:b.y+by*d};
  const n=Math.max(6,Math.min(32,Math.ceil(d*9)));
  for(let k=0;k<=n;k++){const t=k/n,u=1-t;push({x:u*u*q.x+2*u*t*b.x+t*t*s.x,y:u*u*q.y+2*u*t*b.y+t*t*s.y})}
 }
 if(p.length>1)push(p.at(-1));return out;
}
// Shared 2D/3D ribbon. Ends use perpendicular cuts; joins use bounded mitres.
export function pavingRibbonRows(item,maxStep=Infinity){
 const src=roundedPavingCenterline(item),p=[];
 if(src.length<2)return [];
 p.push(src[0]);
 for(let i=1;i<src.length;i++){const a=src[i-1],b=src[i],n=Math.max(1,Math.min(2048,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/maxStep)));
  for(let j=1;j<=n;j++)p.push({x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n})}
 const half=finite(item.width,.4,10,1.2)/2;
 const dir=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;return {x:dx/l,y:dy/l}};
 return p.map((q,i)=>{
  const a=dir(p[Math.max(0,i-1)],p[i===0?1:i]),b=dir(p[i===p.length-1?i-1:i],p[Math.min(i+1,p.length-1)]);
  const na={x:-a.y,y:a.x},nb={x:-b.y,y:b.x};
  let nx=na.x+nb.x,ny=na.y+nb.y,len=Math.hypot(nx,ny);if(len<1e-6){nx=nb.x;ny=nb.y;len=1}
  nx/=len;ny/=len;const m=half/Math.max(.25,nx*nb.x+ny*nb.y);
  return {left:{x:q.x+nx*m,y:q.y+ny*m},right:{x:q.x-nx*m,y:q.y-ny*m}};
 });
}
export function pavingRibbonPolygon(item){
 const rows=pavingRibbonRows(item);return rows.map(r=>r.left).concat(rows.slice().reverse().map(r=>r.right));
}
export function normalizePavingSegments(item){
 const baseWidth=finite(item?.width,.4,10,1.2),baseId=byId(item?.catalogId)?.group==='pavers'?item.catalogId:'concrete-pavers';
 return Array.from({length:Math.max(0,(item?.points?.length||0)-1)},(_,i)=>{
  const raw=item.segments?.[i];return {width:finite(raw?.width,.4,10,baseWidth),catalogId:byId(raw?.catalogId)?.group==='pavers'?raw.catalogId:baseId,...(Number(raw?.rowModule)>0?{rowModule:finite(raw.rowModule,.05,2,.3)}:{})};
 });
}
// Partition the shared centerline at the midpoint of each rounded turn.
// Each side uses the same boundary direction, so unequal widths meet without a gap.
export function pavingSegments(item,maxStep=Infinity){
 const p=item?.points||[],rounds=normalizeCornerRounds(item?.cornerRounds,p.length),settings=normalizePavingSegments(item);
 if(p.length<2)return [];
 const corners=p.map((b,i)=>{
  if(i===0||i===p.length-1)return [b];
  const a=p[i-1],c=p[i+1],la=Math.hypot(a.x-b.x,a.y-b.y),lb=Math.hypot(c.x-b.x,c.y-b.y),d=Math.min(rounds[i],la*.45,lb*.45);
  if(d<.015||la<1e-6||lb<1e-6)return [b];
  const ax=(a.x-b.x)/la,ay=(a.y-b.y)/la,bx=(c.x-b.x)/lb,by=(c.y-b.y)/lb;
  if(Math.abs(ax*by-ay*bx)<.015)return [b];
  const q={x:b.x+ax*d,y:b.y+ay*d},s={x:b.x+bx*d,y:b.y+by*d};
  const n=2*Math.max(3,Math.min(16,Math.ceil(d*4.5)));
  return Array.from({length:n+1},(_,k)=>{const t=k/n,u=1-t;return {x:u*u*q.x+2*u*t*b.x+t*t*s.x,y:u*u*q.y+2*u*t*b.y+t*t*s.y}});
 });
 const center=[],spans=[];
 const push=q=>{if(!center.length||Math.hypot(q.x-center.at(-1).x,q.y-center.at(-1).y)>1e-7)center.push(q)};
 for(let i=0;i<p.length-1;i++){
  const a=corners[i],b=corners[i+1],src=a.slice(Math.floor(a.length/2)).concat(b.slice(0,Math.floor(b.length/2)+1));
  push(src[0]);const start=center.length-1;
  for(let j=1;j<src.length;j++){const u=src[j-1],v=src[j],n=Math.max(1,Math.min(2048,Math.ceil(Math.hypot(v.x-u.x,v.y-u.y)/maxStep)));for(let k=1;k<=n;k++)push({x:u.x+(v.x-u.x)*k/n,y:u.y+(v.y-u.y)*k/n});}
  spans.push([start,center.length-1]);
 }
 const dir=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;return {x:dx/l,y:dy/l}};
 const normals=center.map((q,i)=>{
  const a=dir(center[Math.max(0,i-1)],center[i===0?Math.min(1,center.length-1):i]),b=dir(center[i===center.length-1?Math.max(0,i-1):i],center[Math.min(i+1,center.length-1)]);
  let nx=-a.y-b.y,ny=a.x+b.x,l=Math.hypot(nx,ny);if(l<1e-6){nx=-b.y;ny=b.x;l=1}
  nx/=l;ny/=l;const m=1/Math.max(.25,-nx*b.y+ny*b.x);return {x:nx*m,y:ny*m};
 });
 return spans.map(([start,end],index)=>{
  const cfg=settings[index],half=cfg.width/2,rows=[];
  for(let j=start;j<=end;j++){const q=center[j],n=normals[j];rows.push({left:{x:q.x+n.x*half,y:q.y+n.y*half},right:{x:q.x-n.x*half,y:q.y-n.y*half}})}
  const polygon=rows.map(r=>r.left).concat(rows.slice().reverse().map(r=>r.right));
  let length=0;for(let j=start+1;j<=end;j++)length+=Math.hypot(center[j].x-center[j-1].x,center[j].y-center[j-1].y);
  return {...cfg,index,rows,polygon,length};
 }).filter(s=>s.rows.length>=2&&s.length>1e-6);
}
export const segmentLength=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
export const lineLength=pts=>pts.slice(1).reduce((s,p,i)=>s+segmentLength(pts[i],p),0);
export const polygonArea=pts=>pts.length<3?0:Math.abs(pts.reduce((s,p,i)=>s+p.x*pts[(i+1)%pts.length].y-pts[(i+1)%pts.length].x*p.y,0))/2;
export const areaFor=(doc,item)=>{
 const group=byId(item.catalogId)?.group;
 if(group==='pavers')return pavingSegments(item).reduce((n,s)=>n+polygonArea(s.polygon),0);
 if(['fills','lawns'].includes(group)&&item.geometry==='strip')return lineLength(item.points)*item.width;
 if(!['fills','lawns','ponds'].includes(group))return 0;
 const raw=Math.max(0,polygonArea(item.points)-(item.holes||[]).reduce((sum,shape)=>sum+polygonArea(shape),0));
 if(item.autoFill&&group==='lawns'){
  // Background lawn appears only where the site has no explicit covering
  // or building. Gross areas can overlap, so these quantities remain estimates.
  const other=(doc.objects||[]).filter(x=>x.id!==item.id&&['pavers','fills','lawns','ponds'].includes(byId(x.catalogId)?.group))
   .reduce((n,x)=>n+Math.max(0,x.type==='pavers'?areaFor(doc,x):(x.type==='fills'&&x.geometry==='strip')?lineLength(x.points)*x.width:polygonArea(x.points)-(x.holes||[]).reduce((h,v)=>h+polygonArea(v),0)),0);
  const building=(doc.house?.width||0)*(doc.house?.height||0)+(doc.buildings||[]).reduce((n,b)=>n+b.width*b.height,0);
  return Math.max(0,raw-other-building);
 }
 return raw;
};
export const perimeter=pts=>pts.length<2?0:lineLength(pts)+segmentLength(pts.at(-1),pts[0]);
export const rectBoundary=(width,height)=>[{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}];
export function measuredSurfaces(d){
 const objects=d.objects.flatMap(o=>o.type==='pavers'
  ? pavingSegments(o).map(s=>({...o,id:o.id+'-'+s.index,catalogId:s.catalogId,points:s.polygon,geometry:'paving-polygon'}))
  : [o]);
 return {...d,objects};
}
export function report(doc){
 const d=normalizeProject(doc),boundary=d.site.boundary||rectBoundary(d.site.width,d.site.height);
 const counts={},lengths={};
 for(const item of d.objects){
  const entry=byId(item.catalogId);if(!entry)continue;
  if(entry.group==='pavers'){for(const s of pavingSegments(item)){counts[s.catalogId]=(counts[s.catalogId]||0)+1;lengths[s.catalogId]=round((lengths[s.catalogId]||0)+s.length,2);}continue;}
  counts[item.catalogId]=(counts[item.catalogId]||0)+1;
  if(entry.group==='fills'&&item.geometry==='strip')
   lengths[item.catalogId]=round((lengths[item.catalogId]||0)+lineLength(item.points),2);
 }
 // Authoritative material quantities are based on the actual visible union,
 // clipped to the site and masked by other surfaces and building footprints.
 // This prevents the historical 14 m² sum for 11 m² of overlapping ponds.
 const visible=visibleSurfaceAreas(measuredSurfaces(d));
 const areas=Object.fromEntries(Object.entries(visible.areas).map(([id,m2])=>[id,round(m2,2)]));
 const approximate=visible.precision!=='polygon';
 return {siteArea:round(polygonArea(boundary),2),sitePerimeter:round(perimeter(boundary),2),
  buildingArea:round(d.house.width*d.house.height,2),auxBuildingArea:round(d.buildings.reduce((v,b)=>v+b.width*b.height,0),2),
  counts,areas,lengths,areaPrecision:visible.precision,
  sourcesVerified:d.verified,
  uncertainty:approximate
   ? 'Большой или сложный генплан: площадь пересекающихся поверхностей вычислена численным интегрированием. '+visible.reason
   : 'Площади покрытий и воды вычислены без двойного учёта пересечений по измеряемой геометрии. Скругления дорожек аппроксимированы многогранниками. Требуется проверка исходных размеров участка.'};
}
export const isInside=(p,polygon)=>{
 let inside=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  const a=polygon[i],b=polygon[j];
  if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))inside=!inside;
 }return inside;
};
export function coordinateSummary(doc){
 const d=normalizeProject(doc),r=report(d);
 return {version:1,units:'m',site:d.site,house:{...d.house,photo:undefined},buildings:d.buildings.map(b=>({...b,photo:undefined})),objects:d.objects.map(item=>({catalogId:item.catalogId,...item})),plantLines:d.plantLines,measured:{siteArea:r.siteArea,buildingArea:r.buildingArea,counts:r.counts,areas:r.areas,lengths:r.lengths,areaPrecision:r.areaPrecision},verified:d.verified,atmosphere:d.atmosphere};
}

// Project each path segment onto parcel directions. Clamp length, never its axes,
// so a segment reaching the plan border keeps its exact intended angle.
export function snapPathPoint(previous, target, mode, site){
 if(mode==='free')return {...target};
 const boundary=site.boundary;
 const edge=boundary?.length>1?{x:boundary[1].x-boundary[0].x,y:boundary[1].y-boundary[0].y}:{x:1,y:0};
 const base=Math.atan2(edge.y,edge.x),dx=target.x-previous.x,dy=target.y-previous.y;
 const step=mode==='diagonal'?Math.PI/4:Math.PI/2;
 const angle=base+Math.round((Math.atan2(dy,dx)-base)/step)*step;
 const ux=Math.cos(angle),uy=Math.sin(angle);
 let length=Math.max(0,dx*ux+dy*uy);
 for(const [v,u,max] of [[previous.x,ux,site.width],[previous.y,uy,site.height]]){
  if(Math.abs(u)>1e-10)length=Math.min(length,Math.max(0,((u>0?max:0)-v)/u));
 }
 return {x:previous.x+length*ux,y:previous.y+length*uy};
}
export function translatePoints(points,dx,dy,site){
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 dx=Math.max(-Math.min(...xs),Math.min(site.width-Math.max(...xs),dx));
 dy=Math.max(-Math.min(...ys),Math.min(site.height-Math.max(...ys),dy));
 return points.map(p=>({x:p.x+dx,y:p.y+dy}));
}
