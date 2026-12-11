// FORMA presentation board R1 — local graphics only, no AI requests.
export function installFormaBoard(api){
 const {T,renderer,scene,view,openDiorama,getDiorama,getSketch,getCamera,getTarget,getMaterials,getLighting}=api;
 const $=id=>document.getElementById(id);
 if($('formaBoardDialog'))return;
 const bg='#f4f2ee',ink='#30302c',muted='#706e66';
 let hero=null,plan=null,swatches=[],sheet=null,photo=null,busy=false,materialNote='';
 const dlg=document.createElement('dialog');dlg.id='formaBoardDialog';dlg.style.cssText='width:min(980px,96vw);max-width:96vw;max-height:94dvh;padding:14px;border:1px solid #ccc5b7;border-radius:14px;background:#f4f2ee;color:#30302c;box-sizing:border-box;overflow:auto';
 dlg.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><strong style="letter-spacing:.13em">FORMA · ПРЕЗЕНТАЦИЯ</strong><button data-close>× Закрыть</button></div><p style="font:13px system-ui;line-height:1.45">План из геометрии проекта, без AI. Диорама — исходный скетч или ваш готовый кадр Banana. 4096 × 4096.</p><div style="display:flex;flex-wrap:wrap;gap:7px;margin:10px 0"><button data-refresh>Обновить из 3D</button><button data-import>Загрузить диораму Banana</button><input data-file type="file" accept="image/png,image/jpeg,image/webp" hidden><button data-clear>Исходная диорама</button></div><canvas data-preview style="display:block;width:100%;height:auto;max-width:820px;margin:auto;background:#f4f2ee"></canvas><div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:12px"><button data-png>Скачать лист PNG · 4K</button><button data-jpg>Скачать лист JPG · 4K</button><button data-plan>Скачать план PNG</button></div><p data-status role="status" style="font:12px system-ui;line-height:1.45"></p>';
 document.body.append(dlg);const q=s=>dlg.querySelector(s),status=m=>q('[data-status]').textContent=m;
 for(const b of dlg.querySelectorAll('button'))b.style.cssText='background:#e7e1d6;color:#302d28;border:1px solid #c9c1b2;border-radius:7px;padding:10px 12px;min-height:44px;font:600 13px system-ui;cursor:pointer';
 q('[data-png]').style.background='#c4ab86';
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function drawContain(ctx,img,x,y,w,h){const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,k=Math.min(w/iw,h/ih);ctx.drawImage(img,x+(w-iw*k)/2,y+(h-ih*k)/2,iw*k,ih*k)}
 function drawCover(ctx,img,x,y,w,h,sx=0,sy=0,sw=img.naturalWidth||img.width,sh=img.naturalHeight||img.height){const k=Math.max(w/sw,h/sh),cw=w/k,ch=h/k;ctx.drawImage(img,sx+(sw-cw)/2,sy+(sh-ch)/2,cw,ch,x,y,w,h)}
 function saveCanvas(c,name,type='image/png'){if(!c)return;c.toBlob(b=>{if(!b){status('Не удалось создать файл.');return}const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)},type,.95)}
 function capture(cam,w,h){
  const sketch=getSketch();if(!sketch)throw Error('Скетч ещё не готов');
  const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio(),target=renderer.getRenderTarget(),vp=renderer.getViewport(new T.Vector4()),sc=renderer.getScissor(new T.Vector4()),st=renderer.getScissorTest(),auto=renderer.autoClear,back=scene.background;
  const c=canvas(w,h);
  try{renderer.setRenderTarget(null);renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.setScissorTest(false);renderer.autoClear=true;scene.background=new T.Color(bg);cam.updateMatrixWorld(true);sketch.render(cam);c.getContext('2d').drawImage(renderer.domElement,0,0,w,h)}
  finally{scene.background=back;renderer.autoClear=auto;renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false);renderer.setRenderTarget(target);renderer.setViewport(vp);renderer.setScissor(sc);renderer.setScissorTest(st)}
  return c
 }
 function bounds(d){
  scene.updateMatrixWorld(true);const b=new T.Box3();
  // Floor outline plus existing visible/cropped wall solids; no geometry substitution.
  if(d.base)b.expandByObject(d.base);
  for(const w of d.walls){for(const o of w.o.children){if(!o.isMesh||o.geometry?.type!=='ExtrudeGeometry'&& !d.geometry.has(o))continue;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.geometry.boundingBox)b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}}
  if(b.isEmpty())throw Error('Нет границ диорамы');return b
 }
 function localHero(d,b){
  const cam=getCamera().clone(),target=getTarget().clone(),dir=cam.position.clone().sub(target).normalize(),aspect=2240/1320;
  cam.aspect=aspect;cam.fov=32;cam.updateProjectionMatrix();const center=b.getCenter(new T.Vector3()),radius=b.getSize(new T.Vector3()).length()/2;
  const half=Math.min(cam.fov*Math.PI/360,Math.atan(Math.tan(cam.fov*Math.PI/360)*aspect));cam.position.copy(center).addScaledVector(dir,radius/Math.sin(half)*1.04);cam.lookAt(center);return capture(cam,2240,1320)
 }
 function planCapture(d,b){
  const saved=new Map(),hide=o=>{if(!o)return;if(!saved.has(o))saved.set(o,o.visible);o.visible=false},show=o=>{if(!saved.has(o))saved.set(o,o.visible);o.visible=true};
  try{
   // Reveal the original boundary walls for the plan, even if hidden from the hero view.
   for(const w of d.walls)show(w.o);
   const light=getLighting();if(light)hide(light);
   scene.traverse(o=>{if(!o.visible)return;if(o.userData?.romanShade||o.userData?.r38Lighting||/^(CURTAIN 006|Curtain 006|Балка ·|Подвес ·|Линейный подвес|FORMA_LIGHT_)/i.test(o.name||''))hide(o)});
   const c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()),w=Math.max(.1,s.x)+.8,h=Math.max(.1,s.z)+.8;
   const pixels=1750,ph=Math.round(pixels*h/w);
   const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,100);cam.up.set(0,0,-1);cam.position.set(c.x,35,c.z);cam.lookAt(c.x,0,c.z);cam.updateProjectionMatrix();
   const raw=capture(cam,pixels,ph),out=canvas(pixels,ph),g=out.getContext('2d',{willReadFrequently:true});g.drawImage(raw,0,0);
   // Subtle 2D edge definition from the actual projected geometry. No AI or color remapping.
   const im=g.getImageData(0,0,pixels,ph),a=im.data,orig=new Uint8ClampedArray(a),lum=i=>.2126*orig[i]+.7152*orig[i+1]+.0722*orig[i+2];
   for(let y=1;y<ph-1;y++)for(let x=1;x<pixels-1;x++){const i=(y*pixels+x)*4,edge=Math.max(Math.abs(lum(i-4)-lum(i+4)),Math.abs(lum(i-pixels*4)-lum(i+pixels*4)));if(edge>38){const k=1-Math.min(.12,(edge-38)/850);a[i]=orig[i]*k;a[i+1]=orig[i+1]*k;a[i+2]=orig[i+2]*k}}
   g.putImageData(im,0,0);return out
  }finally{for(const [o,v] of saved)o.visible=v}
 }
 function sample(mat,kind){
  const c=canvas(380,280),g=c.getContext('2d'),color='#'+mat.color.getHexString(T.SRGBColorSpace),im=mat.map?.image;
  g.fillStyle=color;g.fillRect(0,0,c.width,c.height);
  if(im&&(im.width||im.videoWidth)&&(im.height||im.videoHeight)){
   if(kind==='marble')drawCover(g,im,0,0,c.width,c.height,0,0,im.width/4,im.height/2);
   else drawCover(g,im,0,0,c.width,c.height);
   g.globalCompositeOperation='multiply';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over'
  }else if(kind==='paint'){
   const relief=mat.bumpMap?.image;if(relief?.width){g.globalAlpha=.045;g.drawImage(relief,0,0,c.width,c.height);g.globalAlpha=1}
  }else materialNote='Некоторые карты материалов ещё не загружены; для них показан цвет материала. Нажмите «Обновить из 3D» после загрузки.';
  return c
 }
 function compose(){
  if(!hero||!plan)return;
  sheet=canvas(4096,4096);const g=sheet.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,4096,4096);g.imageSmoothingQuality='high';
  const text=(s,x,y,sz=44,color=ink,weight=400)=>{g.fillStyle=color;g.font=weight+' '+sz+'px Arial, sans-serif';g.fillText(s,x,y)};
  const spaced=(s,x,y,sz,gap)=>{g.font='600 '+sz+'px Arial, sans-serif';g.fillStyle=ink;for(const c of s){g.fillText(c,x,y);x+=g.measureText(c).width+gap}};
  const line=(y)=>{g.strokeStyle='#c9c4ba';g.lineWidth=2;g.beginPath();g.moveTo(180,y);g.lineTo(3916,y);g.stroke()};
  spaced('FORMA',180,190,126,29);text('АРХИТЕКТУРНАЯ ЛАБОРАТОРИЯ',185,259,34,muted,500);
  g.textAlign='right';text('ДОМ 9950  /  01',3916,173,39,muted,500);text('Кухня-гостиная',3916,245,62,ink,500);g.textAlign='left';line(318);
  text('01   /   ПРОСТРАНСТВО',180,401,35,muted,500);
  drawContain(g,photo||hero,180,450,3736,1935);
  line(2425);text('02   /   ПЛАН СВЕРХУ',180,2505,35,muted,500);
  drawContain(g,plan,180,2550,2310,1330);
  text('03   /   ОСНОВНЫЕ МАТЕРИАЛЫ',2610,2505,35,muted,500);
  swatches.forEach((s,i)=>{const x=2610+(i%2)*675,y=2565+Math.floor(i/2)*635;drawCover(g,s.image,x,y,625,350);text(s.label,x,y+408,45,ink,500);text(s.sub,x,y+465,31,muted)});
  line(3915);text('ЧАСТНЫЙ ИНТЕРЬЕР    /    КОНЦЕПЦИЯ',180,4002,32,muted,500);g.textAlign='right';text('FORMA  /  9950',3916,4002,32,muted,500);g.textAlign='left';
  const preview=q('[data-preview]');preview.width=900;preview.height=900;preview.getContext('2d').drawImage(sheet,0,0,900,900)
 }
 async function refresh(){
  if(busy)return;busy=true;status('Подготавливаем точный план из модели…');
  for(const b of dlg.querySelectorAll('button:not([data-close])'))b.disabled=true;
  try{
   await new Promise(r=>requestAnimationFrame(r));if(!getDiorama())openDiorama();const d=getDiorama();if(!d||d.flight)throw Error('Откройте неподвижную диораму');
   const b=bounds(d);hero=localHero(d,b);plan=planCapture(d,b);materialNote='';
   const m=getMaterials();
   swatches=[{label:'Паркет',sub:'Дуб · английская ёлочка',image:sample(m.parquet,'wood')},{label:'Дерево',sub:'Дуб · мебель и откосы',image:sample(m.wood,'wood')},{label:'Стены',sub:'RAL 1013 · обои под покраску',image:sample(m.paint,'paint')},{label:'Керамогранит',sub:'FORMA Marble 01 · сатин',image:sample(m.marble,'marble')}];
   compose();status((photo?'Используется загруженная диорама. Проверьте её соответствие плану.':'Лист из исходного 3D готов. Можно заменить верхний кадр на результат Banana.')+(materialNote?' '+materialNote:'')+' План: бесплатно, без AI.');
  }catch(e){console.error('FORMA board',e);status('Не удалось собрать лист: '+e.message)}finally{busy=false;for(const b of dlg.querySelectorAll('button'))b.disabled=false}
 }
 function open(){if(!dlg.open)dlg.showModal();if(!sheet)void refresh()}
 async function usePhoto(src){try{const im=new Image();im.src=src;await im.decode();photo=im;if(!dlg.open)dlg.showModal();await refresh()}catch(e){status('Не удалось загрузить диораму: '+e.message)}}
 q('[data-close]').onclick=()=>dlg.close();q('[data-refresh]').onclick=()=>void refresh();q('[data-import]').onclick=()=>q('[data-file]').click();
 q('[data-file]').onchange=async()=>{const f=q('[data-file]').files?.[0];if(!f)return;const u=URL.createObjectURL(f);try{await usePhoto(u)}finally{URL.revokeObjectURL(u);q('[data-file]').value=''}};
 q('[data-clear]').onclick=()=>{photo=null;compose();status('Исходная диорама · без AI.')};
 q('[data-png]').onclick=()=>saveCanvas(sheet,'FORMA-9950-Presentation-4K.png');q('[data-jpg]').onclick=()=>saveCanvas(sheet,'FORMA-9950-Presentation-4K.jpg','image/jpeg');q('[data-plan]').onclick=()=>saveCanvas(plan,'FORMA-9950-Plan.png');
 return {open,usePhoto,refresh}
}
