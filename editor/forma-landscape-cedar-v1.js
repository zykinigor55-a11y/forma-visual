export const cedarId='cedar-garden';
export function seedCedar(){
 const key='forma-landscape-masterplan-v1-'+cedarId;
 const old=localStorage.getItem(key);
 if(old){try{const d=JSON.parse(old);const blank=d?.site?.width===30&&d?.site?.height===40&&(!d.objects||!d.objects.length)&&(!d.buildings||!d.buildings.length)&&!d.house?.modelKey&&(!d.house||d.house.width===12&&d.house.height===8);if(!blank)return false;localStorage.setItem(key+':backup-empty-v1',old);}catch{localStorage.setItem(key+':backup-invalid-v1',old);}}

 const pt=([x,y])=>({x,y:44-y});
 const paths=[['entry',1.65,[[7,0],[7.6,4],[9,7.3],[11.2,10.4],[15.5,10.4],[19,12],[21.95,15.35]]],['side',1.5,[[21.95,15.35],[29.1,12.3],[35.2,13.5],[35.4,19.5],[33.86,21.75]]],['garden',1.25,[[35.4,19.5],[39.8,22.6],[40.5,27.5],[38.5,32.4],[33.5,35],[26.4,36.3],[18,34.4],[12.5,30.8],[10.4,24.2],[12,17.5],[15.5,10.4]]],['firewalk',1.05,[[40.3,27.3],[42,26.1]]]];
 const trees=[['pine',3.5,36.4,4.8],['pine',7.7,40.1,5],['pine',12.4,38.4,4.2],['pine',17,41.4,4],['pine',30.9,40.1,4.4],['pine',40.4,39.9,5],['pine',44.1,35.9,5],['pine',44.2,31.6,3.6],['spruce',3,29.8,3.6],['spruce',8,33.5,3.4],['spruce',45,40.8,4],['birch',7,25.7,4],['birch',5.3,22.1,3.6],['birch',41.7,16.1,3.8],['maple',9.2,18.1,4.4],['oak',34,38.3,5.4],['rowan',43.2,11.3,3],['apple',17,6.9,3.4],['apple',20.5,6.7,3],['rowan',32,7.4,3],['maple',44.1,6.9,4.4]];
 const heights={pine:15,spruce:12,birch:13,maple:9,oak:12,rowan:6,apple:4};
 const shrubs=[[13,15.5],[14,15.3],[15,15.5],[18.4,14.3],[19.4,14.4],[24.8,14.4],[25.7,14.3],[29.1,14.2],[31,15],[35,16],[36.6,17],[39,31.4],[37.7,33],[34.7,33.3],[15.3,32.6],[13.9,32.2],[11.2,14],[6,13.6]];
 const species=['hydrangea','juniper','hosta','fern','ornamental-grass','willow-nana'],sizes=[1.3,1.4,.85,.7,.8,1.2];
 const objects=[...paths.map(([id,width,points])=>({id,catalogId:'concrete-pavers',type:'pavers',width,points:points.map(pt)})),...trees.map(([catalogId,x,y,diameter],i)=>({id:'cedar-tree-'+i,catalogId,type:'trees',...pt([x,y]),diameter,height:heights[catalogId],variant:i%3+1,rotation:i*53%360})),...shrubs.map(([x,y],i)=>({id:'cedar-shrub-'+i,catalogId:species[i%6],type:'shrubs',...pt([x,y]),diameter:sizes[i%6],height:sizes[i%6]*.7,variant:i%3+1,rotation:i*37%360})),{id:'firepit-pad',catalogId:'gravel-natural',type:'fills',fillShape:'circle',points:Array.from({length:48},(_,i)=>pt([42+2.45*Math.cos(i*Math.PI/24),26.1+2.45*Math.sin(i*Math.PI/24)]))},{id:'firepit-ring',catalogId:'slate-chips',type:'fills',fillShape:'circle',points:Array.from({length:48},(_,i)=>pt([42+.73*Math.cos(i*Math.PI/24),26.1+.73*Math.sin(i*Math.PI/24)]))},...[[0,31,10,44],[36,34,48,44]].map(([x1,y1,x2,y2],i)=>({id:'forest-lawn-'+i,catalogId:'forest',type:'lawns',points:[[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(pt)}))];
 const doc={version:1,title:'Сосновая усадьба · CedarHouse V14',site:{width:48,height:44,orientation:0,boundary:null},house:{x:23.577,y:21.417,width:20.566,height:14.466,rotation:0,type:'house',roof:'gable',archStyle:'barn',roofColor:'#272b2c',entry:'south'},objects,buildings:[],style:'natural',lawn:{profile:'universal'},atmosphere:{time:'evening',season:'summer',weather:'sunny'}};
 localStorage.setItem(key,JSON.stringify(doc));localStorage.setItem('forma-landscape-3d-sun-v1-'+cedarId,JSON.stringify({time:'evening',settings:{azimuth:305,elevation:23,strength:1,softness:3.6}}));localStorage.setItem('forma-landscape-3d-extra-v1-'+cedarId,'[]');localStorage.setItem('forma-panorama-r198-'+cedarId,JSON.stringify({near:{type:'conifer',distance:150,height:18,rotation:0},far:{type:'hills',distance:700,height:90,rotation:0},haze:10,blur:2,season:'summer'}));return true;
}
export const cedarCameras=()=>[
 ['01','Главный фасад',26,1.8,23,23,1.65,32],
 ['02','Дом и терраса',45,7,24,22,1.65,32],
 ['03','Через сад',3,18,24,23,1.6,32],
 ['04','Двор и задний фасад',28,42,23,24,1.65,28],
 ['05','Общий с высоты',45,3.7,23,24,12,35]
].map(([id,name,x,y,tx,ty,height,lens])=>({id:'cedar-'+id,name,position:[x-24,height,22-y],target:[tx-24,3.2,22-ty],lens,aspect:'16:9',zoom:1}));
