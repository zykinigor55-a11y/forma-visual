// FORMA House 9950 · R38.12 · presentation and local WebGL still export.
export const CAMERAS=[
 {id:'01',kind:'main',label:'От входа · общий',p:[4.95,1.56,7.12],t:[5.05,1.40,1.85],fov:48},
 {id:'02',kind:'main',label:'ТВ-панно',p:[7.55,1.48,1.88],t:[7.78,1.35,5.43],fov:46},
 {id:'03',kind:'main',label:'Диван и окна',p:[6.05,1.53,4.28],t:[7.82,1.38,1.46],fov:48},
 {id:'04',kind:'main',label:'Столовая',p:[6.67,1.49,3.83],t:[5.10,1.36,2.15],fov:47},
 {id:'05',kind:'main',label:'Кухня и остров',p:[3.60,1.58,3.47],t:[1.78,1.43,1.67],fov:54},
 {id:'06',kind:'main',label:'Холл · зеркало и пуф',p:[4.65,1.53,7.16],t:[5.82,1.43,5.63],fov:52},
 {id:'07',kind:'main',label:'Диагональ кухни-гостиной',p:[8.77,1.60,4.20],t:[3.45,1.39,1.70],fov:49},
 {id:'08',kind:'macro',label:'ТВ-тумба · дерево и декор',p:[8.62,1.05,4.11],t:[7.98,.65,5.24],fov:37},
 {id:'09',kind:'macro',label:'Стол · стулья и сервировка',p:[6.17,1.18,3.45],t:[5.10,1.00,2.15],fov:40},
 {id:'10',kind:'macro',label:'Остров · стекло и материалы',p:[3.80,1.30,2.68],t:[2.725,.91,1.8905],fov:39}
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
