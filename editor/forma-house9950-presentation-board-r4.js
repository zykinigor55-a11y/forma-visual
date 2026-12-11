// FORMA presentation board R4 — local graphics only, no AI requests.
export function installFormaBoard(api){
 const {T,renderer,scene,view,openDiorama,getDiorama,getSketch,getCamera,getTarget,getMaterials,getLighting,getRects,fitCamera,getElectric}=api;
 const $=id=>document.getElementById(id);
 if($('formaBoardDialog'))return;
 const bg='#f4f2ee',ink='#30302c',muted='#706e66';
 let hero=null,plan=null,swatches=[],sheet=null,photo=null,busy=false,materialNote='',planAngle=0;
 const dlg=document.createElement('dialog');dlg.id='formaBoardDialog';dlg.style.cssText='width:min(980px,96vw);max-width:96vw;max-height:94dvh;padding:14px;border:1px solid #ccc5b7;border-radius:14px;background:#f4f2ee;color:#30302c;box-sizing:border-box;overflow:auto';
 dlg.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><strong style="letter-spacing:.13em">FORMA · ПРЕЗЕНТАЦИЯ</strong><button data-close>× Закрыть</button></div><p style="font:13px system-ui;line-height:1.45">План из геометрии проекта, без AI. Диорама — исходный скетч или ваш готовый кадр Banana. 4096 × 4096.</p><div style="display:flex;flex-wrap:wrap;gap:7px;margin:10px 0"><button data-refresh>Обновить из 3D</button><button data-import>Загрузить диораму Banana</button><input data-file type="file" accept="image/png,image/jpeg,image/webp" hidden><button data-clear>Исходная диорама</button><button data-left>↶ План 90°</button><button data-right>↷ План 90°</button><button data-align>Исходный план</button></div><canvas data-preview style="display:block;width:100%;height:auto;max-width:820px;margin:auto;background:#f4f2ee"></canvas><div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:12px"><button data-png>Скачать лист PNG · 4K</button><button data-jpg>Скачать лист JPG · 4K</button><button data-plan>Скачать план PNG</button></div><p data-status role="status" style="font:12px system-ui;line-height:1.45"></p>';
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
  const cam=fitCamera('16:9');return capture(cam,2240,1260)
 }
 // Use original wall coordinates rather than the clipped 3D display.
 function wallFootprints(d){
  const rs=getRects(),tol=.035,wall=d.walls.map(e=>{
   const w=e.o.userData.dioWall;if(!w)return null;
   const c=Math.cos(w.ang),s=Math.sin(w.ang),pt=(u,v)=>[w.x+c*u+s*v,w.z-s*u+c*v];
   const p=[pt(0,0),pt(w.len,0),pt(w.len,w.d),pt(0,w.d)];
   return {w,pt,a:[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))],h:Math.abs(c)>.8};
  }).filter(Boolean),out=[];
  for(const a of wall){
   const axis=a.h?0:2,cross=a.h?2:0,segments=[];
   for(const r of rs){
    if(a.a[cross]>r[cross+1]+tol||a.a[cross+1]<r[cross]-tol)continue;
    let lo=r[axis],hi=r[axis+1];
    // Snap longitudinal endpoints to actual perpendicular wall edges only.
    for(const n of wall){if(n.h===a.h)continue;
     if(n.a[cross]>a.a[cross+1]+tol||n.a[cross+1]<a.a[cross]-tol)continue;
     if(lo>=n.a[axis]-tol&&lo<=n.a[axis+1]+tol)lo=Math.min(lo,n.a[axis]);
     if(hi>=n.a[axis]-tol&&hi<=n.a[axis+1]+tol)hi=Math.max(hi,n.a[axis+1]);
    }
    lo=Math.max(lo,a.a[axis]);hi=Math.min(hi,a.a[axis+1]);if(hi-lo>.002)segments.push([lo,hi])
   }
   segments.sort((x,y)=>x[0]-y[0]);const merged=[];
   for(const z of segments){const last=merged[merged.length-1];if(last&&z[0]<=last[1]+.0001)last[1]=Math.max(last[1],z[1]);else merged.push(z)}
   for(const [lo,hi] of merged){
    const rect=a.a.slice();rect[axis]=lo;rect[axis+1]=hi;const openings=[];
    for(const op of a.w.openings||[]){
     const p0=a.pt(op.x-op.w/2,0),p1=a.pt(op.x+op.w/2,a.w.d),k=a.h?0:1,l=Math.max(lo,Math.min(p0[k],p1[k])),h=Math.min(hi,Math.max(p0[k],p1[k]));
     if(h-l>.002){const box=rect.slice();box[axis]=l;box[axis+1]=h;openings.push({box,kind:op.kind==='door'?'door':'window',axis})}
    }
    out.push({rect,openings})
   }
  }
  return out
 }
 function polygon(ctx,points){ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath()}
 function hull(points){
  const p=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),l=[],u=[];
  for(const v of p){while(l.length>1&&cross(l[l.length-2],l[l.length-1],v)<=0)l.pop();l.push(v)}
  for(const v of p.slice().reverse()){while(u.length>1&&cross(u[u.length-2],u[u.length-1],v)<=0)u.pop();u.push(v)}
  return l.slice(0,-1).concat(u.slice(0,-1))
 }
 // A depth-only pass distinguishes elevated geometry without altering material hue.
 function elevatedEdges(cam,w,h,g){
  const rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false}),depth=new T.MeshDepthMaterial({depthPacking:T.BasicDepthPacking});
  depth.toneMapped=false;depth.side=T.DoubleSide;
  const camera=cam.clone();camera.near=24;camera.far=35.5;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const old=renderer.getRenderTarget(),vp=renderer.getViewport(new T.Vector4()),sc=renderer.getScissor(new T.Vector4()),st=renderer.getScissorTest(),auto=renderer.autoClear,shadow=renderer.shadowMap.enabled,override=scene.overrideMaterial,bg=scene.background,clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),callbacks=[],hidden=[];
  const data=new Uint8Array(w*h*4);
  try{
   scene.traverseVisible(o=>{if(!o.isMesh)return;if(o.isReflector||o.type==='Reflector'){callbacks.push([o,o.onBeforeRender]);o.onBeforeRender=()=>{}}if([].concat(o.material||[]).every(m=>m.transparent&&m.opacity<.35)){hidden.push(o);o.visible=false}});
   scene.overrideMaterial=depth;scene.background=null;renderer.shadowMap.enabled=false;renderer.autoClear=true;renderer.setClearColor(0,1);renderer.setRenderTarget(rt);renderer.setViewport(0,0,w,h);renderer.setScissorTest(false);renderer.clear();renderer.render(scene,camera);renderer.readRenderTargetPixels(rt,0,0,w,h,data);
   const img=g.getImageData(0,0,w,h),a=img.data,offsets=[[-1,0],[1,0],[0,-1],[0,1],[-2,0],[2,0],[0,-2],[0,2]],val=(x,y)=>data[((h-1-y)*w+x)*4];
   for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
    const c=val(x,y);if(!c)continue;let high=0,low=0;
    for(const [dx,dy] of offsets){const n=val(x+dx,y+dy);if(!n)continue;high=Math.max(high,n-c);low=Math.max(low,c-n)}
    const k=low>=2?.80:high>=2?.91:1;if(k===1)continue;const j=(y*w+x)*4;a[j]*=k;a[j+1]*=k;a[j+2]*=k;
   }g.putImageData(img,0,0);
  }finally{scene.overrideMaterial=override;scene.background=bg;renderer.shadowMap.enabled=shadow;renderer.autoClear=auto;renderer.setRenderTarget(old);renderer.setViewport(vp);renderer.setScissor(sc);renderer.setScissorTest(st);renderer.setClearColor(clear,alpha);for(const [o,fn] of callbacks)o.onBeforeRender=fn;for(const o of hidden)o.visible=true;depth.dispose();rt.dispose()}
 }
 function planCapture(d,b){
  const saved=new Map(),hide=o=>{if(!o)return;if(!saved.has(o))saved.set(o,o.visible);o.visible=false};
  const swaps=[],tints=new Map();
  try{
   const walls=wallFootprints(d);if(!walls.length)throw Error('Не найдены исходные контуры стен');
   for(const w of d.walls)hide(w.o);
   const light=getLighting();if(light)hide(light);hide(getElectric());
   scene.traverse(o=>{if(!o.visible)return;if(o.userData?.romanShade||o.userData?.r38Lighting||/^(CURTAIN 006|Curtain 006|Балка ·|Подвес ·|Линейный подвес|FORMA_LIGHT_)/i.test(o.name||''))hide(o)});
   const floorMat=getMaterials().parquet;
   scene.traverseVisible(o=>{if(!o.isMesh||!o.material)return;const m=o.material;if(m!==floorMat&&(!Array.isArray(m)||!m.includes(floorMat)))return;
    if(!tints.has(floorMat)){const q=floorMat.clone();q.color.lerp(new T.Color(0xffffff),.055);tints.set(floorMat,q)}
    swaps.push([o,m]);o.material=Array.isArray(m)?m.map(a=>a===floorMat?tints.get(a):a):tints.get(floorMat)
   });
   const dir=new T.Vector3(0,0,-1);dir.applyAxisAngle(new T.Vector3(0,1,0),planAngle*Math.PI/180);
   const up=dir.clone().negate(),right=new T.Vector3().crossVectors(up,new T.Vector3(0,1,0));
   const corners=r=>[[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]];
   const pts=[...getRects().flatMap(corners),...walls.flatMap(w=>corners(w.rect))];
   const u=pts.map(([x,z])=>x*right.x+z*right.z),v=pts.map(([x,z])=>x*up.x+z*up.z);
   const minU=Math.min(...u),maxU=Math.max(...u),minV=Math.min(...v),maxV=Math.max(...v),w=maxU-minU+.55,h=maxV-minV+.55;
   const c=right.clone().multiplyScalar((minU+maxU)/2).addScaledVector(up,(minV+maxV)/2);
   const pixels=1900,ph=Math.max(1,Math.round(pixels*h/w));
   const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,100);cam.up.copy(up);cam.position.set(c.x,35,c.z);cam.lookAt(c.x,0,c.z);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   const project=(x,z)=>{const p=new T.Vector3(x,0,z).project(cam);return [(p.x+1)*pixels/2,(1-p.y)*ph/2]};
   const rectPoints=r=>corners(r).map(([x,z])=>project(x,z));
   const raw=capture(cam,pixels,ph),out=canvas(pixels,ph),g=out.getContext('2d');g.drawImage(raw,0,0);elevatedEdges(cam,pixels,ph,g);
   // Exact tabletop silhouette, with a soft shadow outside its perimeter.
   scene.traverseVisible(o=>{
    if(!o.isMesh||!/^Столешница · шпон/.test(o.name||''))return;
    const pos=o.geometry.attributes.position,points=[],v=new T.Vector3();
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);points.push(project(v.x,v.z))}
    const shape=hull(points);if(shape.length<3)return;
    const layer=canvas(pixels,ph),l=layer.getContext('2d');polygon(l,shape);l.fillStyle='rgba(50,39,29,.28)';l.shadowColor='rgba(45,34,25,.45)';l.shadowBlur=10;l.shadowOffsetY=4;l.fill();
    l.shadowBlur=0;l.shadowOffsetY=0;l.shadowColor='transparent';l.globalCompositeOperation='destination-out';polygon(l,shape);l.fillStyle='#000';l.fill();g.drawImage(layer,0,0);
    g.save();polygon(g,shape);g.strokeStyle='rgba(61,45,33,.65)';g.lineWidth=2.2;g.stroke();g.restore();
   });
   // Same wall widths, united fill without seams at joints.
   const wallMask=canvas(pixels,ph),wg=wallMask.getContext('2d');wg.fillStyle='#d5d0c5';
   for(const wall of walls){polygon(wg,rectPoints(wall.rect));wg.fill()}
   g.save();g.shadowColor='rgba(46,39,32,.20)';g.shadowBlur=5;g.shadowOffsetY=1;g.drawImage(wallMask,0,0);g.restore();
   for(const wall of walls)for(const op of wall.openings){
    polygon(g,rectPoints(op.box));g.fillStyle=op.kind==='door'?'#f0ece4':'#e6e9e5';g.fill();
    const r=op.box,axis=op.axis,p0=axis===0?[r[0],(r[2]+r[3])/2]:[(r[0]+r[1])/2,r[2]],p1=axis===0?[r[1],(r[2]+r[3])/2]:[(r[0]+r[1])/2,r[3]];
    g.beginPath();g.moveTo(...project(...p0));g.lineTo(...project(...p1));g.strokeStyle=op.kind==='door'?'#9a9080':'#a0aaa8';g.lineWidth=1.6;g.stroke()
   }
   return out
  }finally{for(const [o,m] of swaps)o.material=m;for(const m of tints.values())m.dispose();for(const [o,v] of saved)o.visible=v}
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
   compose();status((photo?'Используется загруженная диорама. Проверьте её соответствие плану.':'Лист из исходного 3D готов. Можно заменить верхний кадр на результат Banana.')+(materialNote?' '+materialNote:'')+' План: бесплатно, без AI. План по прямым осям; поворот только на 90°.');
  }catch(e){console.error('FORMA board',e);status('Не удалось собрать лист: '+e.message)}finally{busy=false;for(const b of dlg.querySelectorAll('button'))b.disabled=false}
 }
 function open(){if(!dlg.open)dlg.showModal();if(!sheet)void refresh()}
 async function usePhoto(src){try{const im=new Image();im.src=src;await im.decode();photo=im;if(!dlg.open)dlg.showModal();await refresh()}catch(e){status('Не удалось загрузить диораму: '+e.message)}}
 q('[data-close]').onclick=()=>dlg.close();q('[data-refresh]').onclick=()=>void refresh();q('[data-import]').onclick=()=>q('[data-file]').click();
 q('[data-file]').onchange=async()=>{const f=q('[data-file]').files?.[0];if(!f)return;const u=URL.createObjectURL(f);try{await usePhoto(u)}finally{URL.revokeObjectURL(u);q('[data-file]').value=''}};
 q('[data-clear]').onclick=()=>{photo=null;compose();status('Исходная диорама · без AI.')};
 function rotate(n){planAngle=n===0?0:planAngle+n;void refresh()}
 q('[data-left]').onclick=()=>rotate(-90);q('[data-right]').onclick=()=>rotate(90);q('[data-align]').onclick=()=>rotate(0);
 q('[data-png]').onclick=()=>saveCanvas(sheet,'FORMA-9950-Presentation-4K.png');q('[data-jpg]').onclick=()=>saveCanvas(sheet,'FORMA-9950-Presentation-4K.jpg','image/jpeg');q('[data-plan]').onclick=()=>saveCanvas(plan,'FORMA-9950-Plan.png');
 return {open,usePhoto,refresh}
}
