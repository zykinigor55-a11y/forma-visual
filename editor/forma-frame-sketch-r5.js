// FORMA Smart Frame R5: local, editable 3D schematic; no paid calls here.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rad=v=>v*Math.PI/180;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const decode=async url=>{const im=new Image();im.src=url;await im.decode();return im};
const cube=(x,y,z,w,h,d)=>{const v=[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y+h,z-d/2],[x-w/2,y+h,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y+h,z+d/2],[x-w/2,y+h,z+d/2]];return [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]].map(a=>a.map(i=>v[i]))};
const human=(x=0,y=0,z=0,s=1,seated=false)=>[...cube(x,y+(seated?.23:.42)*s,z,.26*s,.42*s,.18*s),...cube(x,y+(seated?.65:.84)*s,z,.19*s,.22*s,.19*s),...[-1,1].flatMap(a=>[...cube(x+a*.1*s,y,z+(seated?.14:0)*s,.11*s,(seated?.22:.44)*s,(seated?.38:.13)*s),...cube(x+a*.19*s,y+(seated?.25:.4)*s,z,.1*s,.32*s,.13*s)])];
const animal=(x=0,y=0,z=0,s=1)=>[...cube(x,y+.22*s,z,.26*s,.25*s,.58*s),...cube(x,y+.4*s,z+.29*s,.22*s,.22*s,.2*s),...[-1,1].flatMap(a=>[-1,1].flatMap(b=>cube(x+a*.09*s,y,z+b*.2*s,.07*s,.24*s,.08*s)))];
export function inferSketch(text){return /лодк|катер|boat|рыбак/i.test(text)?'boat':/машин|авто|джип|car|трактор/i.test(text)?'car':/собак|кошк|кролик|заяц|animal/i.test(text)?'animal':/дерев|ёлк|сосн|куст|tree/i.test(text)?'tree':/кресл|стул|диван|стол|chair/i.test(text)?'chair':/человек|мужчин|женщин|ребён|девуш|люд|person/i.test(text)?'person':'box'}
export function geometry(kind,text=''){
 if(kind==='boat'){const rim=[[-.28,.25,-.49],[.28,.25,-.49],[.34,.25,.23],[0,.31,.59],[-.34,.25,.23]],bottom=rim.map(([x,y,z])=>[x*.73,0,z*.8]);const faces=[...rim.map((p,i)=>[p,rim[(i+1)%5],bottom[(i+1)%5],bottom[i]]),bottom,...cube(0,.15,-.13,.53,.04,.12),...cube(0,.15,.17,.53,.04,.12)];if(/мотор|катер|motor/i.test(text))faces.push(...cube(0,.03,-.57,.14,.36,.15));if(/рыбак|человек|мужчин|женщин|дед|person/i.test(text))faces.push(...human(0,.18,-.12,.5,true));if(/кролик|заяц|собак|кошк/i.test(text)){const n=clamp(Number(text.match(/(\d+)\s*(?:кролик|зай|собак|кош)/i)?.[1])||1,1,8);for(let i=0;i<n;i++)faces.push(...animal((i%2-.5)*.24,.19,.04+Math.floor(i/2)*.11,.19))}return faces}
 if(kind==='person')return human();
 if(kind==='animal')return animal();
 if(kind==='car')return [...cube(0,.12,0,.47,.23,1.1),...cube(0,.35,-.05,.39,.2,.55),...[-.24,.24].flatMap(x=>[-.35,.35].flatMap(z=>cube(x,.02,z,.12,.19,.2)))];
 if(kind==='tree')return [...cube(0,0,0,.09,.75,.09),...[[.3,.4],[.48,.32],[.66,.23]].flatMap(([y,w])=>[[[-w,y,-w],[w,y,-w],[0,y+.42,0]],[[w,y,-w],[w,y,w],[0,y+.42,0]],[[w,y,w],[-w,y,w],[0,y+.42,0]],[[-w,y,w],[-w,y,-w],[0,y+.42,0]]])];
 if(kind==='chair')return [...cube(0,.35,0,.55,.09,.5),...cube(0,.4,-.23,.55,.55,.08),...[-.22,.22].flatMap(x=>[-.2,.2].flatMap(z=>cube(x,0,z,.05,.35,.05)))];
 return cube(0,0,0,.7,.7,.7);
}
export function attachSketch({dialog,wrap,img,notes,getRect,getMode,locked,report}){
 const c=canvas(1,1);c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;touch-action:none';wrap.append(c);
 const panel=document.createElement('section');panel.style.cssText='display:grid;gap:7px;margin:8px 0;padding:9px;border:1px solid #625e51;border-radius:9px';
 panel.innerHTML='<button type="button" data-create>✦ Создать схему по тексту</button><div data-tools hidden><label>Заготовка <select data-kind><option value="boat">Лодка</option><option value="person">Человек</option><option value="car">Автомобиль</option><option value="animal">Животное</option><option value="tree">Дерево</option><option value="chair">Мебель</option><option value="box">Свободная форма</option></select></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label>Размер <input data-scale type="range" min="15" max="200" value="65"></label><label>Разворот, ° <input data-yaw type="range" min="0" max="360" value="45"></label><label>Наклон <input data-pitch type="range" min="0" max="65" value="18"></label><label>Поворот кадра <input data-roll type="range" min="-45" max="45" value="0"></label><label>Глубина / размер <input data-depth type="range" min="25" max="150" value="100"></label><label>Высота <input data-lift type="range" min="-30" max="30" value="0"></label></div><div style="display:flex;flex-wrap:wrap;gap:4px"><button type="button" data-face="0">Нос / лицо к камере</button><button type="button" data-face="90">Боком</button><button type="button" data-face="180">От камеры</button><button type="button" data-face="270">Другой бок</button><button type="button" data-frame>Изменить рамку</button><button type="button" data-draw>Рисовать контур</button><button type="button" data-clear>Очистить контур</button><button type="button" data-off>Убрать схему</button></div><small>Перетащите схему пальцем. Масштаб пока визуальный, не метрический. Для неизвестных объектов выберите свободную форму или нарисуйте контур.</small></div>';
 notes.after(panel);const q=s=>panel.querySelector(s),tools=q('[data-tools]');let active=false,drawing=false,editFrame=false,anchor={x:.5,y:.5},strokes=[],drag=null,initialWidth=.2;
 const value=k=>Number(q('[data-'+k+']').value);
 const modeOK=()=>['add','replace','edit'].includes(getMode());
 const config=()=>({kind:q('[data-kind]').value,yaw:value('yaw'),pitch:value('pitch'),roll:value('roll'),scale:value('scale'),depth:value('depth'),lift:value('lift'),anchor:{...anchor},baseWidth:initialWidth});
 function draw(ctx,w,h,guide=true){if(!active||!modeOK())return;const r=getRect(),s=config(),yaw=rad(s.yaw),pitch=rad(s.pitch),roll=rad(s.roll),k=initialWidth*w*s.scale/65*s.depth/100;
  const project=([x,y,z])=>{const xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=z*Math.cos(yaw)-x*Math.sin(yaw),yy=-y*Math.cos(pitch)+zz*Math.sin(pitch),depth=zz*Math.cos(pitch)+y*Math.sin(pitch),pers=1/Math.max(.7,1-depth*.15);return [anchor.x*w+(xx*Math.cos(roll)-yy*Math.sin(roll))*k*pers,anchor.y*h-s.lift*h/100+(xx*Math.sin(roll)+yy*Math.cos(roll))*k*pers,depth]};
  ctx.save();ctx.beginPath();ctx.rect(r.x*w,r.y*h,r.w*w,r.h*h);ctx.clip();ctx.lineJoin='round';ctx.lineWidth=Math.max(1.5,w*.0025);
  const faces=(s.kind==='box'&&strokes.length?[]:geometry(s.kind,notes.value)).map((face,i)=>({p:face.map(project),i})).sort((a,b)=>a.p.reduce((v,p)=>v+p[2],0)/a.p.length-b.p.reduce((v,p)=>v+p[2],0)/b.p.length);
  for(const {p,i} of faces){ctx.beginPath();p.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=guide?['#c4bcb0','#9eaaa9','#7f8987'][i%3]:['#d7c6a9cc','#a4b9b8cc','#9aaba9cc'][i%3];ctx.fill();ctx.strokeStyle=guide?'#454e51':'#e9d8b8';ctx.stroke()}
  ctx.strokeStyle=guide?'#555c60':'#efd2a5';ctx.lineWidth=Math.max(2,w*.004);for(const line of strokes){if(!line.length)continue;ctx.beginPath();line.forEach((p,i)=>i?ctx.lineTo(p.x*w,p.y*h):ctx.moveTo(p.x*w,p.y*h));ctx.stroke()}
  ctx.restore();
 }
 function refresh(){panel.hidden=!modeOK();tools.hidden=!active;const enabled=active&&modeOK();c.style.pointerEvents=enabled&&!editFrame?'auto':'none';c.style.display=enabled?'block':'none';if(!enabled)return;const w=Math.max(1,Math.round(wrap.clientWidth* Math.min(devicePixelRatio||1,2))),h=Math.max(1,Math.round(wrap.clientHeight*Math.min(devicePixelRatio||1,2)));if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;const ctx=c.getContext('2d');ctx.clearRect(0,0,w,h);draw(ctx,w,h,false)}
 const point=e=>{const b=c.getBoundingClientRect();return {x:clamp((e.clientX-b.left)/b.width,0,1),y:clamp((e.clientY-b.top)/b.height,0,1)}};
 q('[data-create]').onclick=()=>{const r=getRect();active=true;drawing=false;editFrame=false;q('[data-frame]').textContent='Изменить рамку';anchor={x:r.x+r.w*.5,y:r.y+r.h*.65};initialWidth=Math.min(r.w*.6,r.h*img.naturalHeight/img.naturalWidth*.75);q('[data-kind]').value=inferSketch(notes.value);strokes=[];refresh();report(q('[data-kind]').value==='box'?'Свободная форма: уточните контур пальцем.':'Схема готова. Настройте размер, курс и положение.')};
 panel.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',refresh));panel.querySelectorAll('[data-face]').forEach(b=>b.onclick=()=>{q('[data-yaw]').value=b.dataset.face;refresh()});
 q('[data-frame]').onclick=()=>{editFrame=!editFrame;drawing=false;q('[data-draw]').textContent='Рисовать контур';q('[data-frame]').textContent=editFrame?'Перемещать объект':'Изменить рамку';refresh()};
 q('[data-draw]').onclick=()=>{editFrame=false;q('[data-frame]').textContent='Изменить рамку';drawing=!drawing;refresh();q('[data-draw]').textContent=drawing?'Закончить рисование':'Рисовать контур';c.style.cursor=drawing?'crosshair':'move'};
 q('[data-clear]').onclick=()=>{strokes=[];refresh()};q('[data-off]').onclick=()=>{active=false;drawing=false;refresh()};
 c.onpointerdown=e=>{if(locked()||!active||e.button!==0)return;e.preventDefault();e.stopPropagation();const p=point(e);drag={id:e.pointerId,p,old:{...anchor}};if(drawing){strokes.push([p]);drag.line=strokes.at(-1)}c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;e.stopPropagation();const p=point(e),r=getRect();if(drag.line){drag.line.push({x:clamp(p.x,r.x,r.x+r.w),y:clamp(p.y,r.y,r.y+r.h)})}else{anchor={x:clamp(drag.old.x+p.x-drag.p.x,r.x,r.x+r.w),y:clamp(drag.old.y+p.y-drag.p.y,r.y,r.y+r.h)}}refresh()};
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(drag?.id===e.pointerId){e.stopPropagation();drag=null}};
 const resize=new ResizeObserver(refresh);resize.observe(wrap);dialog.addEventListener('close',()=>resize.disconnect(),{once:true});
 refresh();return {refresh,snapshot(){if(!active||!modeOK())return null;const limit=Math.min(1,3072/Math.max(img.naturalWidth,img.naturalHeight)),out=canvas(Math.round(img.naturalWidth*limit),Math.round(img.naturalHeight*limit)),g=out.getContext('2d');g.drawImage(img,0,0,out.width,out.height);draw(g,out.width,out.height,true);return {guide:out.toDataURL('image/png'),config:config(),freehand:strokes.length>0}}};
}
// Full-image context, padded to a supported ratio; original region is mapped back by existing composite().
export async function fullFramePatch(base,rect,sketch){
 const im=await decode(base),source=sketch?.guide?await decode(sketch.guide):im,W=im.naturalWidth,H=im.naturalHeight;
 const x=clamp(Math.floor(rect.x*W),0,W-1),y=clamp(Math.floor(rect.y*H),0,H-1),w=clamp(Math.round(rect.w*W),1,W-x),h=clamp(Math.round(rect.h*H),1,H-y);
 const ratios=['1:1','4:3','3:4','16:9','9:16','3:2','2:3','4:5'];const ratio=s=>{const [a,b]=s.split(':').map(Number);return a/b};const aspect=ratios.sort((a,b)=>Math.abs(Math.log(ratio(a)/(W/H)))-Math.abs(Math.log(ratio(b)/(W/H))))[0];
 const [aw,ah]=aspect.split(':').map(Number),scale=Math.ceil(Math.max(W/aw,H/ah)),patchW=aw*scale,patchH=ah*scale,px=Math.floor((patchW-W)/2),py=Math.floor((patchH-H)/2);
 const shrink=Math.min(1,3072/Math.max(patchW,patchH)),out=canvas(Math.round(patchW*shrink),Math.round(patchH*shrink)),g=out.getContext('2d');
 g.scale(out.width/patchW,out.height/patchH);g.fillStyle='#777777';g.fillRect(0,0,patchW,patchH);g.drawImage(source,px,py,W,H);
 const bounds=[(x+px)/patchW,(y+py)/patchH,(x+w+px)/patchW,(y+h+py)/patchH].map(v=>Math.round(v*100000)/100000);
 return {url:out.toDataURL('image/png'),x,y,w,h,width:W,height:H,patchW,patchH,padX:x+px,padY:y+py,aspect,bounds};
}
