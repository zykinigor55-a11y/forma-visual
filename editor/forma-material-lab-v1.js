export const MATERIAL_LAB_ID='forma-material-light-lab-v1';
export function createMaterialLab(fresh){
 const d=structuredClone(fresh);
 d.title='FORMA · Материалы и свет';d.site={width:32,height:28,orientation:0,boundary:null};
 d.house={...d.house,x:17,y:11,width:8,height:10,archStyle:'alpha',modelKey:null,roof:'gable',roofRise:6.3,roofColor:'#353b3d',rotation:0,garland:{enabled:false}};
 d.atmosphere={...d.atmosphere,time:'day',season:'summer',weather:'sunny'};
 d.lawn={profile:'universal',height:110,density:65,pressed:22,flowers:0,wheatHeight:50};
 d.buildings=[];
 d.objects=[
  {id:'lab-birch',catalogId:'birch',x:7,y:15,height:8,diameter:4.8,rotation:12,birch:{age:35}},
  {id:'lab-shrub',catalogId:'willow-nana',x:25,y:16,height:1,diameter:1.4,rotation:0},
  {id:'lab-paving',catalogId:'concrete-pavers',width:2.2,points:[{x:17,y:17},{x:17,y:26}],cornerRounds:[0,0]}
 ];
 return {project:d,extras:[{id:'lab-pond',type:'lake',x:5,y:22,rotation:0,points:[{x:2,y:19},{x:8,y:19},{x:8,y:25},{x:2,y:25}],basin:{level:-.08,depth:.45,bankHeight:.18,beachWidth:.6,influence:2,bank:'gravel',waves:12,speed:10,foam:0}}]};
}
