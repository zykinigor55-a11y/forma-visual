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

// R6: compositional local parser, not a general language model.
const labels={boat:'Лодка',person:'Человек',car:'Автомобиль',animal:'Животное',bear:'Медведь',tree:'Дерево',chair:'Мебель',box:'Свободная форма',ai:'AI-геометрия'};
const words={один:1,одна:1,одно:1,одну:1,два:2,две:2,двое:2,три:3,трое:3,четыре:4,четверо:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10};
export function parseSketchScene(text){
 const t=String(text||'').toLowerCase().replace(/ё/g,'е');
 const pattern=/(?:(\d{1,2}|один|одна|одно|одну|два|две|двое|три|трое|четыре|четверо|пять|шесть|семь|восемь|девять|десять)\s+(?:[\p{L}-]+(?:ая|ые|ых|ой|ий|их|ую|ое)\s+){0,2})?(женщин[\p{L}]*|девуш[\p{L}]*|мужчин[\p{L}]*|человек[\p{L}]*|люди|людей|ребен[\p{L}]*|дет[ией]+|рыбак[\p{L}]*|дед[\p{L}]*|медвед[\p{L}]*|собак[\p{L}]*|пес|кош[\p{L}]*|кролик[\p{L}]*|заяц|зайц[\p{L}]*|лодк[\p{L}]*|катер[\p{L}]*|машин[\p{L}]*|автомобил[\p{L}]*|джип[\p{L}]*|трактор[\p{L}]*|дерев[\p{L}]*|елк[\p{L}]*|сосн[\p{L}]*|куст[\p{L}]*|кресл[\p{L}]*|стул[\p{L}]*|диван[\p{L}]*|стол[\p{L}]*|boat|person|people|bear|car|dog|cat|tree|chair)(?![\p{L}])/giu;
 const matches=[...t.matchAll(pattern)],out=[],notices=[];
 const swim=/плава|плыв|купают|купается|в воде|swim/.test(t),hat=/ушанк|шапк|hat/.test(t);
 for(const m of matches){
  const n=Number(m[1])||words[m[1]]||1,term=m[2];
  const kind=/медвед|bear/.test(term)?'bear':inferSketch(term.replace(/елк/,'ёлк'));
  const k=/рыбак|дед|people|людей|люди|дет[ией]|ребен/.test(term)?'person':kind==='box'&&/dog|cat/.test(term)?'animal':kind;
  const label=/женщин|девуш/.test(term)?'Женщина':/рыбак/.test(term)?'Рыбак':/собак|dog|пес/.test(term)?'Собака':/кролик/.test(term)?'Кролик':labels[k]||term;
  if(n>24||out.length+n>24)notices.push('Показано не более 24 отдельных объектов.');
  for(let i=0;i<Math.min(n,24-out.length);i++)out.push({kind:k,label,pose:k==='person'&&swim?'swim':k==='person'&&/сидит|сидят|seated/.test(t)?'sit':'stand',hat:k==='person'&&hat,term});
 }
 // Preserve the established boat scene preset, with an explicit occupant relationship.
 const boats=out.filter(o=>o.kind==='boat'),occupants=out.filter(o=>['person','animal'].includes(o.kind));
 if(boats.length===1&&occupants.length&&/в лодк|в катер|на лодк|in (?:a |the )?boat|рыбак/.test(t)){
  boats[0].occupants=occupants.map(o=>({...o,pose:'sit'}));boats[0].motor=/мотор|катер/.test(t);
  for(let i=out.length-1;i>=0;i--)if(occupants.includes(out[i]))out.splice(i,1);
 }
 if(!out.length){out.push({kind:'box',label:'Свободная форма',pose:'stand',hat:false});notices.push('Нет подходящей заготовки. Нарисуйте контур или добавьте объект вручную.')}
 else notices.push('Локальные заготовки: проверьте список объектов; неизвестные предметы можно добавить вручную.');
 return {objects:out,notices:[...new Set(notices)]};
}
// R7: model-generated, validated primitive geometry. No executable model output.
function primitiveR7(p){
 const [x,y,z]=p.p,[w,h,d]=p.s,[rx,ry,rz]=p.r.map(rad),shape=p.t;
 let faces=[];
 if(shape==='box')faces=cube(0,-h/2,0,w,h,d);
 else if(shape==='ellipsoid'){
  const rows=6,n=12,P=(a,b)=>[Math.cos(a)*Math.cos(b)*w/2,Math.sin(a)*h/2,Math.cos(a)*Math.sin(b)*d/2];
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){const a=-Math.PI/2+i*Math.PI/rows,b=-Math.PI/2+(i+1)*Math.PI/rows,u=j*2*Math.PI/n,v=(j+1)*2*Math.PI/n;faces.push([P(a,u),P(a,v),P(b,v),P(b,u)])}
 }else if(shape==='torus'){
  const n=16,m=6,minor=.22;const P=(a,b)=>[(1-minor+minor*Math.cos(b))*Math.cos(a)*w/2,Math.sin(b)*h/2,(1-minor+minor*Math.cos(b))*Math.sin(a)*d/2];
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,u=j*2*Math.PI/m,v=(j+1)*2*Math.PI/m;faces.push([P(a,u),P(b,u),P(b,v),P(a,v)])}
 }else{
  const n=12,top=[],bottom=[],t=shape==='cone'?0:shape==='frustum'?.65:1;
  for(let j=0;j<n;j++){const a=j*2*Math.PI/n;bottom.push([Math.cos(a)*w/2,-h/2,Math.sin(a)*d/2]);top.push([Math.cos(a)*w/2*t,h/2,Math.sin(a)*d/2*t])}
  faces=[bottom,top,...bottom.map((v,i)=>[v,bottom[(i+1)%n],top[(i+1)%n],top[i]])]
 }
 return faces.map(face=>face.map(([a,b,c])=>{let v=b*Math.cos(rx)-c*Math.sin(rx),u=b*Math.sin(rx)+c*Math.cos(rx);b=v;c=u;v=a*Math.cos(ry)+c*Math.sin(ry);u=-a*Math.sin(ry)+c*Math.cos(ry);a=v;c=u;v=a*Math.cos(rz)-b*Math.sin(rz);u=a*Math.sin(rz)+b*Math.cos(rz);return [v+x,u+y,c+z]}));
}
const validR7=o=>o&&typeof o.label==='string'&&Array.isArray(o.parts)&&o.parts.length>0&&o.parts.length<=48&&Array.isArray(o.anchor)&&o.anchor.length===2&&o.anchor.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&Number.isFinite(o.yaw)&&o.parts.every(p=>['box','ellipsoid','cylinder','cone','frustum','torus'].includes(p.t)&&['p','s','r'].every(k=>Array.isArray(p[k])&&p[k].length===3&&p[k].every(Number.isFinite))&&p.p.every(x=>Math.abs(x)<=4)&&p.s.every(x=>x>=.005&&x<=4)&&p.r.every(x=>Math.abs(x)<=360));

function figureR6(o){
 if(o.kind==='ai'&&o.parts?.length)return o.parts.flatMap(primitiveR7);
 if(o.kind==='person'){
  if(o.pose==='swim')return [...cube(0,-.045,0,.26,.17,.22),...cube(0,.075,.015,.19,.23,.19),...[-1,1].flatMap(a=>cube(a*.19,-.015,.015,.23,.075,.12)),...(o.hat?[...cube(0,.285,.015,.21,.085,.22),...[-1,1].flatMap(a=>cube(a*.105,.16,.015,.055,.16,.16))]:[])];
  const f=human(0,0,0,1,o.pose==='sit');if(o.hat){const y=o.pose==='sit'?.84:1.04;f.push(...cube(0,y,0,.21,.09,.22),...[-1,1].flatMap(a=>cube(a*.105,y-.13,0,.055,.16,.16)))}return f;
 }
 if(o.kind==='bear')return [...cube(0,.25,0,.48,.42,.78),...cube(0,.44,.43,.32,.32,.34),...cube(0,.43,.63,.24,.15,.13),...[-1,1].flatMap(a=>[...cube(a*.12,.72,.44,.10,.10,.10),...[-.26,.27].flatMap(z=>cube(a*.16,0,z,.16,.38,.16))])];
 if(o.kind==='boat'&&o.occupants?.length){const f=geometry('boat',o.motor?'мотор':'');for(let i=0;i<o.occupants.length;i++){const a=o.occupants[i],x=(i%2-.5)*.24,z=-.21+Math.floor(i/2)*.18,sc=a.kind==='person'?.43:.22;for(const face of figureR6(a))f.push(face.map(([u,v,w])=>[u*sc+x,v*sc+.17,w*sc+z]));}return f}
 return geometry(o.kind,'');
}

export function attachSketch({dialog,wrap,img,notes,getRect,getMode,locked,report}){
 const c=canvas(1,1);c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;touch-action:none';wrap.append(c);
 const panel=document.createElement('section');panel.style.cssText='display:grid;gap:7px;margin:8px 0;padding:9px;border:1px solid #625e51;border-radius:9px';
 panel.innerHTML='<button type="button" data-create>Создать локальную схему · бесплатно</button><button type="button" data-mini>✦ AI-схема · GPT-5.4 mini</button><small data-mini-status role="status"></small><div data-tools hidden><small data-summary></small><label>Объект <select data-object></select></label><div style="display:flex;flex-wrap:wrap;gap:5px"><button type="button" data-duplicate>＋ Копия</button><button type="button" data-new>＋ Объект</button><button type="button" data-delete>Удалить объект</button></div><label>Заготовка <select data-kind>'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label>Поза <select data-pose><option value="stand">Стоит / обычная</option><option value="sit">Сидит</option><option value="swim">Плывёт / по плечи в воде</option></select></label><label><input type="checkbox" data-hat> Шапка / ушанка</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label>Размер <input data-scale type="range" min="15" max="200" value="65"></label><label>Разворот, ° <input data-yaw type="range" min="0" max="360" value="45"></label><label>Наклон <input data-pitch type="range" min="0" max="65" value="18"></label><label>Поворот кадра <input data-roll type="range" min="-45" max="45" value="0"></label><label>Глубина / размер <input data-depth type="range" min="25" max="150" value="100"></label><label>Высота <input data-lift type="range" min="-30" max="30" value="0"></label></div><div style="display:flex;flex-wrap:wrap;gap:4px"><button type="button" data-face="0">Нос / лицо к камере</button><button type="button" data-face="90">Боком</button><button type="button" data-face="180">От камеры</button><button type="button" data-face="270">Другой бок</button><button type="button" data-frame>Изменить рамку</button><button type="button" data-draw>Рисовать контур</button><button type="button" data-clear>Очистить контур</button><button type="button" data-off>Убрать схему</button></div><small>Выберите любой объект касанием или в списке. Перемещайте и поворачивайте отдельно. Масштаб визуальный.</small></div>';
 notes.after(panel);const q=s=>panel.querySelector(s),tools=q('[data-tools]');let active=false,drawing=false,editFrame=false,objects=[],selected=0,strokes=[],drag=null,createdText='',miniBusy=false;
 const fields=['scale','yaw','pitch','roll','depth','lift'],modeOK=()=>['add','replace','edit'].includes(getMode()),current=()=>objects[selected];
 function item(o,anchor,baseWidth){return {...o,anchor:{...anchor},baseWidth,scale:65,yaw:o.pose==='swim'?0:45,pitch:18,roll:0,depth:100,lift:0}}
 function sync(){const o=current();q('[data-object]').replaceChildren();objects.forEach((v,i)=>{const a=document.createElement('option');a.value=i;a.textContent=(i+1)+'. '+v.label+(v.occupants?.length?' + '+v.occupants.length+' пасс.':'');q('[data-object]').append(a)});q('[data-object]').value=selected;q('[data-summary]').textContent='Объектов: '+objects.length+' · '+objects.map(o=>o.label).join(', ');if(!o)return;q('[data-kind]').value=o.kind;q('[data-pose]').disabled=o.kind==='ai';q('[data-hat]').disabled=o.kind==='ai';q('[data-pose]').value=o.pose||'stand';q('[data-hat]').checked=!!o.hat;for(const k of fields)q('[data-'+k+']').value=o[k]}
 function draw(ctx,w,h,guide=true){if(!active||!modeOK())return;const r=getRect();
  ctx.save();ctx.beginPath();ctx.rect(r.x*w,r.y*h,r.w*w,r.h*h);ctx.clip();ctx.lineJoin='round';ctx.lineWidth=Math.max(1.5,w*.0025);
  for(const s of [...objects].sort((a,b)=>a.anchor.y-b.anchor.y)){const yaw=rad(s.yaw),pitch=rad(s.pitch),roll=rad(s.roll),k=s.baseWidth*w*s.scale/65*s.depth/100;
   const project=([x,y,z])=>{const xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=z*Math.cos(yaw)-x*Math.sin(yaw),yy=-y*Math.cos(pitch)+zz*Math.sin(pitch),depth=zz*Math.cos(pitch)+y*Math.sin(pitch),pers=1/Math.max(.7,1-depth*.15);return [s.anchor.x*w+(xx*Math.cos(roll)-yy*Math.sin(roll))*k*pers,s.anchor.y*h-s.lift*h/100+(xx*Math.sin(roll)+yy*Math.cos(roll))*k*pers,depth]};
   const faces=(s.kind==='box'&&strokes.length?[]:figureR6(s)).map((face,i)=>({p:face.map(project),i})).sort((a,b)=>a.p.reduce((v,p)=>v+p[2],0)/a.p.length-b.p.reduce((v,p)=>v+p[2],0)/b.p.length);
   for(const {p,i} of faces){ctx.beginPath();p.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=guide?['#c4bcb0','#9eaaa9','#7f8987'][i%3]:['#d7c6a9cc','#a4b9b8cc','#9aaba9cc'][i%3];ctx.fill();ctx.strokeStyle=guide?'#454e51':s===current()?'#ffe2a1':'#c3d6d1';ctx.stroke()}
   if(!guide){ctx.font=Math.max(10,w*.025)+'px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(String(objects.indexOf(s)+1),s.anchor.x*w,s.anchor.y*h+Math.max(12,w*.025));}
  }
  ctx.strokeStyle=guide?'#555c60':'#efd2a5';ctx.lineWidth=Math.max(2,w*.004);for(const line of strokes){if(!line.length)continue;ctx.beginPath();line.forEach((p,i)=>i?ctx.lineTo(p.x*w,p.y*h):ctx.moveTo(p.x*w,p.y*h));ctx.stroke()}ctx.restore();
 }
 function refresh(){panel.hidden=!modeOK();tools.hidden=!active;const enabled=active&&modeOK();c.style.pointerEvents=enabled&&!editFrame?'auto':'none';c.style.display=enabled?'block':'none';if(!enabled)return;const w=Math.max(1,Math.round(wrap.clientWidth*Math.min(devicePixelRatio||1,2))),h=Math.max(1,Math.round(wrap.clientHeight*Math.min(devicePixelRatio||1,2)));if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;const ctx=c.getContext('2d');ctx.clearRect(0,0,w,h);draw(ctx,w,h,false)}
 const point=e=>{const b=c.getBoundingClientRect();return {x:clamp((e.clientX-b.left)/b.width,0,1),y:clamp((e.clientY-b.top)/b.height,0,1)}};
 q('[data-create]').onclick=()=>{const r=getRect(),result=parseSketchScene(notes.value);createdText=notes.value;active=true;drawing=false;editFrame=false;q('[data-frame]').textContent='Изменить рамку';const n=result.objects.length,cols=Math.min(n,5),rows=Math.ceil(n/cols),bw=Math.min(r.w*.78/cols,r.h*img.naturalHeight/img.naturalWidth*.62/rows);
 objects=result.objects.map((o,i)=>item(o,{x:r.x+r.w*(.12+.76*((i%cols+.5)/cols)),y:r.y+r.h*(.50+.33*((Math.floor(i/cols)+.5)/rows))},bw*(o.kind==='bear'?1.25:1)));selected=0;strokes=[];sync();refresh();report('Схема: '+objects.length+' объектов. '+result.notices.join(' '))};
 q('[data-mini]').onclick=async()=>{
  if(locked()||miniBusy)return;const prompt=notes.value.trim(),r=getRect(),status=q('[data-mini-status]');
  if(!prompt||prompt.length>1800){status.textContent='Введите описание до 1800 символов.';return}
  const cacheKey='forma-mini-r7:'+prompt;let scene=null;
  try{scene=JSON.parse(localStorage.getItem(cacheKey)||'null')}catch{}
  if(!scene){
   if(!confirm('Создать AI-схему GPT-5.4 mini? Один платный текстовый запрос, без Banana.'))return;
   const token=localStorage.getItem('forma-render-device-token-r300')||'';
   if(!token){status.textContent='Сначала введите существующий пароль FORMA.';return}
   miniBusy=true;q('[data-mini]').disabled=true;q('[data-create]').disabled=true;status.textContent='Mini строит геометрию…';
   try{const response=await fetch('/api/sketch/r7',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({prompt,requestId:crypto.randomUUID()})});const data=await response.json();if(!response.ok)throw Error(data.error||'HTTP '+response.status);scene=data.scene;if(!scene||!Array.isArray(scene.objects)||scene.objects.length<1||scene.objects.length>24||!scene.objects.every(validR7)||scene.objects.reduce((n,o)=>n+o.parts.length,0)>240)throw Error('Неверная геометрия от модели.');try{localStorage.setItem(cacheKey,JSON.stringify(scene))}catch{}status.textContent='Готово · '+(data.usage?.total_tokens??'—')+' токенов';}
   catch(e){status.textContent='AI-схема: '+e.message+' Не повторяйте автоматически.';return}
   finally{miniBusy=false;q('[data-mini]').disabled=false;q('[data-create]').disabled=false;}
  }else status.textContent='Из локальной библиотеки · бесплатно';
  if(!Array.isArray(scene.objects)||scene.objects.length>24||!scene.objects.every(validR7))return;
  if(!dialog.isConnected||notes.value.trim()!==prompt||!modeOK()||locked()){status.textContent='Схема сохранена. Откройте её повторно с тем же текстом.';return}
  const rr=getRect(),width=Math.min(rr.w*.8,rr.h*img.naturalHeight/img.naturalWidth*.8);
  objects=scene.objects.map(o=>{const a=item({kind:'ai',label:o.label.slice(0,80),parts:o.parts,pose:'stand'}, {x:rr.x+rr.w*clamp(o.anchor[0],.05,.95),y:rr.y+rr.h*clamp(o.anchor[1],.05,.95)},width);a.yaw=((o.yaw%360)+360)%360;return a});
  createdText=notes.value;selected=0;strokes=[];active=true;drawing=false;editFrame=false;sync();refresh();report('AI-схема · '+objects.length+' объектов. Можно редактировать каждый отдельно.');
 };
 q('[data-object]').onchange=()=>{selected=Number(q('[data-object]').value);sync();refresh()};
 q('[data-kind]').onchange=()=>{const o=current();const k=q('[data-kind]').value;if(k==='ai'&&!o.parts){q('[data-kind]').value=o.kind;return}o.kind=k;o.label=labels[o.kind];delete o.occupants;sync();refresh()};
 q('[data-pose]').onchange=()=>{current().pose=q('[data-pose]').value;refresh()};q('[data-hat]').onchange=()=>{current().hat=q('[data-hat]').checked;refresh()};
 for(const k of fields)q('[data-'+k+']').oninput=()=>{current()[k]=Number(q('[data-'+k+']').value);refresh()};
 panel.querySelectorAll('[data-face]').forEach(b=>b.onclick=()=>{current().yaw=Number(b.dataset.face);sync();refresh()});
 function add(o){if(objects.length>=24){report('До 24 объектов на схеме.');return}const r=getRect();o.anchor.x=clamp(o.anchor.x+.035,r.x,r.x+r.w);objects.push(o);selected=objects.length-1;sync();refresh()}
 q('[data-duplicate]').onclick=()=>add(JSON.parse(JSON.stringify(current())));
 q('[data-new]').onclick=()=>{const r=getRect();add(item({kind:'box',label:labels.box,pose:'stand'}, {x:r.x+r.w*.5,y:r.y+r.h*.65},Math.min(r.w*.25,r.h*img.naturalHeight/img.naturalWidth*.3)))};
 q('[data-delete]').onclick=()=>{objects.splice(selected,1);selected=Math.max(0,selected-1);if(!objects.length)active=false;sync();refresh()};
 q('[data-frame]').onclick=()=>{editFrame=!editFrame;drawing=false;q('[data-draw]').textContent='Рисовать контур';q('[data-frame]').textContent=editFrame?'Перемещать объект':'Изменить рамку';refresh()};
 q('[data-draw]').onclick=()=>{editFrame=false;q('[data-frame]').textContent='Изменить рамку';drawing=!drawing;refresh();q('[data-draw]').textContent=drawing?'Закончить рисование':'Рисовать контур';c.style.cursor=drawing?'crosshair':'move'};
 q('[data-clear]').onclick=()=>{strokes=[];refresh()};q('[data-off]').onclick=()=>{active=false;drawing=false;refresh()};
 c.onpointerdown=e=>{if(locked()||!active||e.button!==0)return;e.preventDefault();e.stopPropagation();const p=point(e);if(!drawing){let best=Infinity;objects.forEach((o,i)=>{const d=Math.hypot((o.anchor.x-p.x)*img.naturalWidth,(o.anchor.y-p.y-.035)*img.naturalHeight);if(d<best){best=d;selected=i}});sync()}drag={id:e.pointerId,p,old:{...current().anchor},object:current()};if(drawing){strokes.push([p]);drag.line=strokes.at(-1)}c.setPointerCapture(e.pointerId);refresh()};
 c.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;e.stopPropagation();const p=point(e),r=getRect();if(drag.line){drag.line.push({x:clamp(p.x,r.x,r.x+r.w),y:clamp(p.y,r.y,r.y+r.h)})}else{drag.object.anchor={x:clamp(drag.old.x+p.x-drag.p.x,r.x,r.x+r.w),y:clamp(drag.old.y+p.y-drag.p.y,r.y,r.y+r.h)}}refresh()};
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(drag?.id===e.pointerId){e.stopPropagation();drag=null}};
 const resize=new ResizeObserver(refresh);resize.observe(wrap);dialog.addEventListener('close',()=>resize.disconnect(),{once:true});
 refresh();return {refresh,snapshot(){if(!active||!modeOK())return null;if(notes.value!==createdText)throw Error('Текст изменился. Обновите композицию перед генерацией.');const limit=Math.min(1,3072/Math.max(img.naturalWidth,img.naturalHeight)),out=canvas(Math.round(img.naturalWidth*limit),Math.round(img.naturalHeight*limit)),g=out.getContext('2d');g.drawImage(img,0,0,out.width,out.height);draw(g,out.width,out.height,true);return {guide:out.toDataURL('image/png'),config:{objects:JSON.parse(JSON.stringify(objects)),count:objects.length},freehand:strokes.length>0}}};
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
