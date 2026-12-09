// FORMA House 9950 · R38.12 · presentation and local WebGL still export.
export const CAMERAS=[
 {id:'01',kind:'main',label:'Главный · глубина гостиной и кухни',p:[8.77,1.60,4.20],t:[3.70,1.60,1.80],fov:66},
 {id:'02',kind:'main',label:'ТВ-зона · камин и панно',p:[7.55,1.60,1.88],t:[7.78,1.60,5.43],fov:62},
 {id:'03',kind:'main',label:'Гостиная · диван и текстиль',p:[6.05,1.60,4.28],t:[7.82,1.60,1.46],fov:63},
 {id:'04',kind:'main',label:'Столовая · окна и кухня',p:[6.67,1.60,3.83],t:[4.95,1.60,1.85],fov:62},
 {id:'05',kind:'main',label:'Кухня · остров и материалы',p:[3.60,1.60,3.47],t:[1.78,1.60,1.67],fov:68},
 {id:'06',kind:'main',label:'Холл · взгляд в гостиную',p:[4.65,1.60,7.16],t:[5.82,1.60,2.60],fov:63},
 {id:'07',kind:'main',label:'Лестница и витрина · общий',p:[7.95,1.60,3.9],t:[3.50,1.60,4.30],fov:64},
 {id:'08',kind:'macro',label:'ТВ-тумба · камин и дуб',p:[6.65,1.10,4.02],t:[8.9,1.10,5.24],fov:46},
 {id:'09',kind:'macro',label:'Стол · букле и сервировка',p:[6.17,1.10,3.45],t:[5.10,1.10,2.15],fov:45},
 {id:'10',kind:'macro',label:'Остров · камень и стекло',p:[3.80,1.10,2.68],t:[2.725,1.10,1.8905],fov:47},
 {id:'P1',kind:'plan',label:'Полный план · 1 этаж',floor:1},
 {id:'P2',kind:'plan',label:'Полный план · 2 этаж',floor:2}
];
export const STILL={width:1024,height:576,mime:'image/png'};
export function captureStill(renderer,scene,camera,sun){
 // Copy the framebuffer synchronously before restoring the interactive viewport.
 // No external renderer, API key, AI transformation or transfer of scene data.
 const size=renderer.getSize({x:0,y:0,set(x,y){this.x=x;this.y=y;return this;}});
 const ratio=renderer.getPixelRatio(),previousTarget=renderer.getRenderTarget();
 const shot=camera.clone();shot.aspect=STILL.width/STILL.height;shot.updateProjectionMatrix();shot.updateMatrixWorld(true);
 const out=document.createElement('canvas');out.width=STILL.width;out.height=STILL.height;
 const ctx=out.getContext('2d',{alpha:false});if(!ctx)throw Error('Canvas 2D недоступен');
 try{
  renderer.setRenderTarget(null);renderer.setPixelRatio(1);renderer.setSize(STILL.width,STILL.height,false);
  if(sun?.shadow)sun.shadow.needsUpdate=true;
  renderer.render(scene,shot);ctx.drawImage(renderer.domElement,0,0,STILL.width,STILL.height);
 }finally{
  renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false);renderer.setRenderTarget(previousTarget);
  if(sun?.shadow)sun.shadow.needsUpdate=true;
 }
 return new Promise((resolve,reject)=>out.toBlob(b=>b?resolve(b):reject(Error('Не удалось создать PNG')),STILL.mime));
}
