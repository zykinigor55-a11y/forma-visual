(() => {
  'use strict';

  const background = '#171715';
  const bronze = '#c6a785';
  const paper = '#f6eee1';
  const beat = 0.6;
  const mark = new Path2D('M24 80 78 46H222L201 66H85L51 93v126H24Z M51 116h101l-20 19H51Z M102 219 166 111h18l61 108h-32l-38-68-41 68Z');
  const unit = n => Math.max(0, Math.min(1, n));
  const ease = n => 1 - (1 - unit(n)) ** 3;
  const mix = (a, b, t) => a + (b - a) * t;
  const box = (x, y, w, h) => ({x, y, w, h});
  const durationFor = n => beat * (46 + Math.max(0, n - 6) * 4);
  const tagline = 'Архитектура. За пределами кадра.';

  function fill(c, color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }

  function clip(c, x, y, w, h) {
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
  }

  function line(c, x, y, x2, y2, alpha = 0.56) {
    c.save();
    c.globalAlpha *= alpha;
    c.strokeStyle = bronze;
    c.lineWidth = 1.15;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
    c.restore();
  }

  function text(c, value, x, y, size, max, options = {}) {
    if (!value) return;
    const {align = 'left', color = paper, serif = false, tracking = 0, reveal = 1} = options;
    c.save();
    c.globalAlpha *= ease(reveal * 1.8);
    const start = align === 'center' ? x - max / 2 : x;
    clip(c, start, y - size, max, size * 2);
    c.fillStyle = color;
    const family = serif ? 'Georgia, serif' : 'Arial, sans-serif';
    c.font = (serif ? '400 ' : '600 ') + size + 'px ' + family;
    const width = c.measureText(value).width + tracking * (value.length - 1);
    const fit = Math.min(1, max / width);
    c.translate(0, (1 - ease(reveal)) * size * 0.32);
    c.textAlign = align;
    c.textBaseline = 'middle';
    if ('letterSpacing' in c) c.letterSpacing = tracking * fit + 'px';
    c.font = (serif ? '400 ' : '600 ') + size * fit + 'px ' + family;
    c.fillText(value, x, y, max);
    c.restore();
  }

  function dimensions(image) {
    return [image.naturalWidth || image.width, image.naturalHeight || image.height];
  }

  function photo(c, image, {x,y,w,h}, settings = {}) {
    const {focusX = 0.5, focusY = 0.5, zoom = 1, reveal = 1, from = 'left', contain = false} = settings;
    if (!image || reveal <= 0 || w < 1 || h < 1) return;
    const [iw, ih] = dimensions(image);
    const scale = (contain ? Math.min : Math.max)(w / iw, h / ih) * zoom;
    const dw = scale * iw;
    const dh = scale * ih;
    const r = ease(reveal);
    c.save();
    if (from === 'bottom') clip(c, x, y + h * (1-r), w, h * r);
    else if (from === 'right') clip(c, x + w * (1-r), y, w * r, h);
    else if (from === 'top') clip(c, x, y, w, h * r);
    else clip(c, x, y, w * r, h);
    c.drawImage(image, x + (w - dw) * focusX, y + (h - dh) * focusY, dw, dh);
    c.restore();
  }

  function shadow(c, w, h) {
    const g = c.createLinearGradient(0, h * 0.43, 0, h);
    g.addColorStop(0, '#15141000');
    g.addColorStop(.59, '#15141018');
    g.addColorStop(1, '#151410e0');
    fill(c, g, 0, h * .43, w, h * .57);
  }

  function titleBlock(c, label, title, x, y, w, m, q) {
    line(c, x, y - m*.059, x + w*.29*ease(q), y - m*.059);
    text(c, label, x, y - m*.032, m*.019, w, {color:bronze, tracking:m*.0017, reveal:q});
    text(c, title, x, y + m*.035, m*.083, w, {serif:true, reveal:q-.10});
  }

  function logoCard(c, w, h, m, q, customer, showTitles) {
    const g = c.createRadialGradient(w / 2, h * .43, m*.03, w / 2, h * .43, m*.77);
    g.addColorStop(0, '#333027');
    g.addColorStop(1, background);
    fill(c, g, 0, 0, w, h);
    const cx = w / 2;
    const reveal = ease(q / .24);
    line(c, cx - m*.23*reveal, h*.71, cx + m*.23*reveal, h*.71, .35);
    if (customer) {
      const [iw, ih] = dimensions(customer);
      const width = m*.61;
      const height = width * ih / iw;
      c.save();
      clip(c, cx-width/2, h*.43-height/2, width*reveal, height);
      c.drawImage(customer, cx-width/2, h*.43-height/2, width, height);
      c.restore();
      if (showTitles) text(c,'дом-навек.рф',cx,h*.63,m*.033,w*.85,{align:'center',reveal:q*4-.32});
      return;
    }
    const size = m*.235;
    c.save();
    clip(c, cx-size/2, h*.355-size/2, size*reveal, size);
    c.translate(cx-size/2, h*.355-size/2);
    c.scale(size/264, size/264);
    c.fillStyle = bronze;
    c.fill(mark);
    c.restore();
    text(c,'FORMA',cx,h*.495,m*.078,w*.85,{align:'center',tracking:m*.01,reveal:q*4-.2});
    text(c,'АРХИТЕКТУРНАЯ ЛАБОРАТОРИЯ',cx,h*.585,m*.021,w*.87,{align:'center',color:bronze,tracking:m*.003,reveal:q*4-.39});
    text(c,tagline,cx,h*.775,m*.042,w*.89,{align:'center',serif:true,reveal:q*4-.61});
  }

  function editorialScene(c, shots, scene, q, w, h, m, options) {
    const portrait = h > w;
    const get = k => shots[scene.ids[k % scene.ids.length]];
    const brand = options.brandTitles ? 'ДОМ НА ВЕК' : '';
    const pad = m * .057;
    const gap = m * .008;
    const enter = ease(q * 3);
    const extra = scene.index >= 6;
    const specific = options.brandTitles && options.sample ? 'Из построенных домов' : '';
    const main = scene.kind === 'hero' ? get(0) : get(1);

    if (scene.kind === 'open') {
      if (portrait) {
        photo(c,get(0),box(pad,h*.075,w-2*pad,h*.64),{focusX:.57,reveal:.42+.58*enter});
        photo(c,get(1),box(w*.65,h*.60,w*.29,h*.17),{zoom:1.55,focusY:.30,reveal:q*3-.33,from:'bottom'});
        titleBlock(c,brand,options.title || (options.brandTitles ? 'Загородные дома' : ''),pad,h*.84,w-2*pad,m,q*2.7+.05);
      } else {
        photo(c,get(0),box(w*.42,h*.075,w*.535,h*.79),{focusX:.58,reveal:.34+.66*enter});
        photo(c,get(1),box(w*.83,h*.59,w*.14,h*.32),{zoom:1.38,focusY:.32,reveal:q*3-.25,from:'bottom'});
        titleBlock(c,brand,options.title || (options.brandTitles ? 'Загородные дома' : ''),pad,h*.53,w*.37,m,q*2.7+.06);
      }
    } else if (scene.kind === 'detail') {
      if (portrait) {
        photo(c,get(0),box(pad,h*.08,w*.43,h*.44),{focusX:.4,zoom:1.36});
        photo(c,get(1),box(w*.51,h*.08,w*.43,h*.44),{focusX:.57,zoom:1.12,from:'top',reveal:.65+.35*enter});
        photo(c,get(2),box(pad,h*.53,w-2*pad,h*.29),{focusY:.60,from:'bottom',reveal:q*4+.35});
      } else {
        photo(c,get(0),box(0,0,w*.53-gap,h),{focusX:.46,zoom:1.38});
        photo(c,get(1),box(w*.53,0,w*.47,h*.51-gap),{focusY:.40,from:'right',reveal:.74+.26*enter});
        photo(c,get(2),box(w*.53,h*.51,w*.47,h*.49),{focusY:.65,from:'bottom',reveal:q*3+.4});
      }
    } else if (scene.kind === 'grid') {
      const x = pad, y = portrait ? h*.11 : h*.09;
      const areaW = w - pad*2, areaH = portrait ? h*.68 : h*.76;
      const split = mix(.29,.64,enter);
      const cross = mix(.68,.46,enter);
      const cells = portrait
        ? [box(x,y,areaW,areaH*split-gap),box(x,y+areaH*split,areaW*cross-gap,areaH*(1-split)),box(x+areaW*cross,y+areaH*split,areaW*(1-cross),areaH*(1-split))]
        : [box(x,y,areaW*split-gap,areaH),box(x+areaW*split,y,areaW*(1-split),areaH*cross-gap),box(x+areaW*split,y+areaH*cross,areaW*(1-split),areaH*(1-cross))];
      cells.forEach((rect,i) => photo(c,get(i),rect,{zoom:i===2?1.27:1.02,focusY:i===2?.35:.51}));
      if (scene.ids.length >= 4) {
        const r = cells[2];
        const divide = portrait ? r.h*.43 : r.w*.54;
        const inset = portrait ? box(r.x,r.y+divide,r.w,r.h-divide) : box(r.x+divide,r.y,r.w-divide,r.h);
        fill(c,background,inset.x-gap/2,inset.y-gap/2,inset.w+gap/2,inset.h+gap/2);
        photo(c,get(3),inset,{zoom:1.23,focusY:.57});
      }
      if (!extra && specific) text(c,specific,pad,h*.9,m*.028,w*.85,{color:bronze,reveal:q*3});
    } else {
      const growing = scene.kind === 'merge';
      const edge = growing ? mix(portrait ? h*.37 : w*.38,0,enter) : 0;
      if (portrait) {
        photo(c,main,box(0,edge,w,h-edge),{focusX:.60,contain:false});
        if (edge > 1) photo(c,get(0),box(0,0,w,edge-gap),{zoom:1.30,focusY:.42});
      } else {
        photo(c,main,box(edge,0,w-edge,h),{focusY:.49});
        if (edge > 1) photo(c,get(0),box(0,0,edge-gap,h),{zoom:1.40,focusX:.65});
      }
      if (!growing && !extra && options.brandTitles) {
        shadow(c,w,h);
        titleBlock(c,brand,'Проект и строительство',pad,h*.84,w-2*pad,m,q*2.2);
      }
    }
  }

  function timeline(n) {
    const scenes = [
      {kind:'open', ids:[0,1], at:0},
      {kind:'detail', ids:[1,0,2], at:6},
      {kind:'grid', ids:[2,3,1,0], at:12},
      {kind:'merge', ids:[2,3], at:18},
      {kind:'grid', ids:[4,3,0,5], at:23},
      {kind:'hero', ids:[5], at:29}
    ];
    for (let i=6;i<n;i++) scenes.push({kind:i%2 ? 'grid' : 'merge',ids:[i-1,i,i-2],at:33+(i-6)*4});
    const extension = Math.max(0,n-6)*4;
    scenes.push({kind:'customer',at:34+extension},{kind:'forma',at:40+extension});
    return scenes.map((scene,index) => ({
      ...scene,index,
      ids:scene.ids?.map(i => i % n),
      start:scene.at*beat,
      end:(scenes[index+1]?.at ?? 46+extension)*beat
    }));
  }

  function wipe(c, orientation, progress, w, h) {
    const r = ease(progress);
    if (orientation === 1) clip(c, 0, 0, w, h*r);
    else if (orientation === 2) clip(c, w*(1-r), 0, w*r, h);
    else if (orientation === 3) {
      c.beginPath();
      c.moveTo(0,0);
      c.lineTo(w*r,0);
      c.lineTo(Math.max(0,w*(r-.11*(1-r))),h);
      c.lineTo(0,h);
      c.closePath();
      c.clip();
    } else clip(c, 0, 0, w*r, h);
  }


  // R15: a single motion system shared by preview and Full HD export.
  const smoothMotion=t=>{t=unit(t);return t*t*t*(t*(t*6-15)+10)};
  const editions=[
    ['fan','detail','orbit','grid','stack','hero'],
    ['orbit','stack','fan','merge','detail','hero'],
    ['stack','grid','orbit','fan','merge','hero'],
    ['fan','merge','stack','orbit','grid','hero'],
    ['orbit','detail','stack','grid','fan','hero']
  ];
  function motionTimeline(n,variant=0){
    const v=((Math.floor(Number(variant)||0)%editions.length)+editions.length)%editions.length;
    const at=[0,6,12,18,23,29], ids=[[0,1,2],[1,2,0],[2,3,1],[3,4,2],[4,5,0],[5]];
    const scenes=editions[v].map((kind,i)=>({kind,ids:ids[i].map(j=>j%n),at:at[i]}));
    for(let i=6;i<n;i++) scenes.push({kind:['orbit','stack','grid'][(i+v)%3],ids:[i,i-1,i-2],at:33+(i-6)*4});
    const extension=Math.max(0,n-6)*4;
    scenes.push({kind:'customer',at:34+extension},{kind:'forma',at:40+extension});
    return scenes.map((scene,index)=>({...scene,index,start:scene.at*beat,end:(scenes[index+1]?.at??46+extension)*beat}));
  }
  function motionBackdrop(c,w,h,m,q){
    const g=c.createRadialGradient(w*(.43+.12*q),h*.40,m*.03,w*.5,h*.48,Math.hypot(w,h)*.61);
    g.addColorStop(0,'#38352f');g.addColorStop(.58,'#242422');g.addColorStop(1,'#111312');
    fill(c,g,0,0,w,h);
    c.save();c.strokeStyle='#c6a78513';c.lineWidth=Math.max(.6,m*.00085);
    for(let i=0;i<5;i++){const y=h*(.68+i*.072);c.beginPath();c.moveTo(w*.055,y);c.lineTo(w*.945,y);c.stroke();}
    for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(w*.5+i*w*.044,h*.56);c.lineTo(w*.5+i*w*.28,h);c.stroke();}
    c.restore();
  }
  // Real perspective projection of flat photographic planes, using strips.
  function spatialCard(c,image,o,m){
    if(!image||o.alpha<=.005||o.w<2||o.h<2)return;
    const {x,y,w,h,yaw=0,pitch=0,roll=0,alpha=1,zoom=1}=o;
    const f=m*1.65,co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
    const project=(u,v)=>{
      const xx=u*w,yy=v*h,X=xx*co,Y=yy*cp-xx*si*sp,Z=xx*si*cp+yy*sp,p=f/Math.max(f*.42,f+Z);
      return [x+(X*cr-Y*sr)*p,y+(X*sr+Y*cr)*p];
    };
    const poly=[project(-.5,-.5),project(.5,-.5),project(.5,.5),project(-.5,.5)];
    c.save();c.globalAlpha*=alpha;c.beginPath();poly.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();
    c.shadowColor='#0009';c.shadowBlur=m*.026;c.shadowOffsetY=m*.018;c.fillStyle='#151616';c.fill();
    c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;c.clip();
    const [iw,ih]=dimensions(image),target=w/h,source=iw/ih;
    const sw=(source>target?ih*target:iw)/zoom,sh=(source>target?ih:iw/target)/zoom;
    const sx=(iw-sw)/2,sy=(ih-sh)/2,count=Math.max(12,Math.min(32,Math.ceil(w/35)));
    for(let i=0;i<count;i++){
      const u=i/count-.5,v=(i+1)/count-.5,a=project(u,-.5),b=project(v,-.5),d=project(u,.5);
      c.save();c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);
      const ex=i<count-1?.07:0;
      c.drawImage(image,sx+sw*i/count,sy,sw/count*(1+ex),sh,0,0,1+ex,1);c.restore();
    }
    const shade=c.createLinearGradient(x-w*.5,y,x+w*.5,y);
    shade.addColorStop(0,'rgba(0,0,0,'+(.055+Math.max(0,yaw)*.12)+')');
    shade.addColorStop(.52,'rgba(0,0,0,0)');
    shade.addColorStop(1,'rgba(0,0,0,'+(.055+Math.max(0,-yaw)*.12)+')');
    fill(c,shade,0,0,c.canvas.width,c.canvas.height);c.restore();
    c.save();c.globalAlpha*=alpha*.57;c.beginPath();poly.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.lineWidth=Math.max(.6,m*.0011);c.strokeStyle='#dfcfb4';c.stroke();c.restore();
  }
  // R16: restrained architectural editorial, no simulated carousel.
  // R19: preserve the entire source image in every regular motion plate.
  function fitted(image,r,zoom=1){
    const [iw,ih]=dimensions(image),scale=Math.min(r.w/iw,r.h/ih)*Math.min(1,Math.max(.92,zoom));
    const w=iw*scale,h=ih*scale;return box(r.x+(r.w-w)/2,r.y+(r.h-h)/2,w,h);
  }
  function wholePhoto(c,image,r,settings={}){
    if(!image||r.w<1||r.h<1)return;
    const requested=settings.zoom??1;const safeZoom=requested>1?Math.max(.92,1-(requested-1)*.65):requested;const b=fitted(image,r,safeZoom);c.drawImage(image,b.x,b.y,b.w,b.h);return b;
  }
  function motionScene(c,shots,scene,q,w,h,m,options){
    const p=h>w,e=smoothMotion(q),enter=smoothMotion(q*2.8),ids=[...new Set(scene.ids)],get=k=>shots[ids[k%ids.length]];
    const brand=options.brandTitles?'ДОМ НА ВЕК':'',title=options.title||(brand?'Загородная архитектура':'');
    const pad=m*.048,gap=m*.009,top=h*.075,bottom=h*.845;
    fill(c,'#161817',0,0,w,h);
    const kind=scene.kind;
    const panel=(image,r,zoom=1)=>{wholePhoto(c,image,r,{zoom,contain:false});};
    if(kind==='hero'||ids.length===1){
      const r=box(0,0,w,h);
      wholePhoto(c,get(0),r,{zoom:1.025+.035*e,focusX:.5,focusY:.52});
      if(title){shadow(c,w,h);text(c,title,w*.055,h*.87,m*.069,w*.89,{serif:true,reveal:q*3});}
      return;
    }
    if(kind==='fan'){
      // Hero plate and a narrow, moving detail plate.
      const a=p?box(pad,top,w-2*pad,h*.48):box(pad,top,w*.64-pad,h*.76);
      const b=p?box(pad,h*.57,w-2*pad,h*.22):box(w*.65,top,w*.35-pad,h*.76);
      panel(get(0),a,1.015+.025*e);
      panel(get(1),box(b.x,b.y,b.w,b.h),.94+.06*enter);
    }else if(kind==='orbit'){
      // Two plates travel in opposite directions, giving controlled parallax.
      const split=p?h*(.44+.09*e):w*(.43+.13*e);
      if(p){panel(get(0),box(0,0,w,split-gap),1.035+.035*e);panel(get(1),box(0,split,w,h*.84-split),1.10-.03*e);}
      else{panel(get(0),box(0,0,split-gap,h*.86),1.03+.04*e);panel(get(1),box(split,0,w-split,h*.86),1.10-.035*e);}
    }else if(kind==='stack'||kind==='grid'){
      // Architectural contact sheet; one plate expands as the others recede.
      const k=.48+.16*e, a=p?box(pad,top,w-2*pad,(bottom-top)*k-gap):box(pad,top,(w-2*pad)*k-gap,bottom-top);
      panel(get(0),a,1.025+.025*e);
      if(p){
        const y=top+(bottom-top)*k,hh=bottom-y,ww=(w-2*pad-gap)/2;
        panel(get(1),box(pad,y,ids.length>2?ww:w-2*pad,hh),1.06);
        if(ids.length>2)panel(get(2),box(pad+ww+gap,y,ww,hh),1.06);
      }else{
        const x=pad+(w-2*pad)*k,ww=w-pad-x,hh=(bottom-top-gap)/2;
        panel(get(1),box(x,top,ww,ids.length>2?hh:bottom-top),1.04);
        if(ids.length>2)panel(get(2),box(x,top+hh+gap,ww,hh),1.06);
      }
    }else if(kind==='detail'){
      // Wide view paired with a close detail, no artificial color changes.
      const a=p?box(pad,top,w-2*pad,h*.43):box(pad,top,w*.58-pad,h*.76);
      const b=p?box(w*.30,h*.53,w*.70-pad,h*.28):box(w*.59,top,w*.41-pad,h*.76);
      panel(get(0),a,1.015+.03*e);
      panel(get(1),b,1.18+.10*e);
    }else{
      // One large image gradually takes over from the adjacent detail.
      const split=p?h*(.29*(1-e)+.10):w*(.29*(1-e)+.10);
      if(p){panel(get(0),box(0,0,w,split-gap),1.07);panel(get(1),box(0,split,w,h*.86-split),1.015+.025*e);}
      else{panel(get(0),box(0,0,split-gap,h*.86),1.10);panel(get(1),box(split,0,w-split,h*.86),1.015+.025*e);}
    }
    const y=h*.925;
    if(brand)text(c,brand,pad,y,m*.022,w*.44,{color:'#c6b59b',tracking:m*.0015,reveal:1});
    if(title)text(c,title,w*.5,y,m*.035,w*.44,{align:'center',serif:true,reveal:q*3+.4});
    text(c,String(scene.index+1).padStart(2,'0'),w-pad-m*.018,y,m*.020,m*.05,{align:'center',color:'#c6b59b',reveal:1});
  }
 

  // R18 — project-specific, seeded motion direction; no fabricated specifications.
  const cleanSpec=v=>String(v??'').trim();
  function projectFacts(o={}){
    return [['ФАСАД',o.facade],['КРОВЛЯ',o.roof],['ОСТЕКЛЕНИЕ',o.windows],['ОТДЕЛКА',o.finish],['ОСОБЕННОСТИ',o.features]].map(([label,value])=>({label,value:cleanSpec(value)})).filter(a=>a.value);
  }
  function projectTimeline(n,o={}){
    let state=(Number(o.seed)>>>0)||92837;
    const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const variant=Math.max(0,Math.min(4,Number(o.variant)||0)),types=editions[variant];
    const shots=Array.from({length:n},(_,i)=>i), interior=new Set((o.interior||[]).filter(i=>i>=0&&i<n));
    const ext=shots.filter(i=>!interior.has(i));const first=ext[0]??0,last=ext.at(-1)??shots.at(-1);
    const deck=shuffle(ext.filter(i=>i!==first&&i!==last));
    let time=0;const scenes=[];
    function add(kind,seconds,ids=[],data={}){scenes.push({kind,start:time,end:time+seconds,index:scenes.length,ids,...data});time+=seconds;}
    add('opening',3.4,[first]);
    add('establish',4.4,[first],{direction:rnd()<.5?-1:1});
    if(cleanSpec(o.area))add('area',3.8,[ext[1]??first]);
    const metrics=(o.metrics||[]).filter(a=>cleanSpec(a.label)&&cleanSpec(a.value)&&Number.isFinite(Number(a.value))&&Number(a.value)>=0).slice(0,12);
    for(let i=0;i<metrics.length;i+=2)add('metrics',5.0,[shots[(i+1)%n]],{metrics:metrics.slice(i,i+2),layout:Math.floor(rnd()*3)});
    const pool=shuffle(types.filter(k=>k!=='hero'));
    for(let i=0;i<deck.length;i+=2){
      const ids=[deck[i],deck[i+1]??last,first].filter((x,j,a)=>a.indexOf(x)===j);
      add(pool[(i/2)%pool.length],3.7,ids);
    }
    const facts=projectFacts(o),annotations=(o.callouts||[]).filter(a=>o.showCallouts!==false&&a.index>=0&&a.index<n&&cleanSpec(a.label)&&Number.isFinite(a.x)&&Number.isFinite(a.y)).slice(0,10);
    if(o.showMaterials!==false&&facts.length){
      for(let i=0;i<facts.length;i+=2)add('materials',4.6,[ext[(i+1)%Math.max(1,ext.length)]??first],{facts:facts.slice(i,i+2)});
    }
    for(const a of annotations)add('annotation',a.kind==='macro'?5.0:4.7,[a.index],{annotation:a,layout:Math.floor(rnd()*2)});
    if(cleanSpec(o.description))add('statement',5.0,[last],{value:cleanSpec(o.description)});
    if(interior.size){const ii=[...interior];for(let i=0;i<ii.length;i+=3)add('interior',4.3,ii.slice(i,i+3));}
    add('closing',4.2,[last],{direction:rnd()<.5?-1:1});
    add('customer',3.1);add('forma',2.9);
    return scenes;
  }
  function wrapCopy(c,value,x,y,width,size,opts={}){
    if(!value)return;const {color=paper,align='left',maxLines=4,reveal=1}=opts;
    c.save();c.font='400 '+size+'px Arial';const words=String(value).split(/\s+/),lines=[];let current='';
    for(const word of words){let next=current?current+' '+word:word;if(c.measureText(next).width>width&&current){lines.push(current);current=word;}else current=next;}if(current)lines.push(current);
    const shown=lines.slice(0,maxLines);if(lines.length>maxLines)shown[shown.length-1]=shown.at(-1).replace(/[.,;:]$/,'')+'…';
    c.restore();shown.forEach((v,i)=>text(c,v,x,y+i*size*1.35,size,width,{color,align,reveal:reveal-i*.075}));
  }
  function projectScene(c,shots,scene,q,w,h,m,o){
    const p=h>w,e=smoothMotion(q),k=smoothMotion(q*2.7),pad=m*.055,brand=o.brandTitles?'ДОМ НА ВЕК':'',title=cleanSpec(o.title),image=shots[scene.ids[0]],rect=box(0,0,w,h);
    const photoArea=(r,im=image,zoom=1)=>wholePhoto(c,im,r,{zoom:Math.min(1,.95+.05*e)});
    const over=()=>{shadow(c,w,h);};
    const label=(v,x=pad,y=h*.12)=>text(c,v,x,y,m*.021,w-2*pad,{color:bronze,tracking:m*.002,reveal:q*4+.3});
    if(scene.kind==='opening'){
      photoArea(rect,image,1.04+.045*e);fill(c,'rgba(15,17,16,.47)',0,0,w,h);
      const cx=w*.5,cy=h*.50;line(c,cx-m*.16*k,cy-m*.13,cx+m*.16*k,cy-m*.13,.75);
      if(brand)text(c,brand,cx,cy-m*.095,m*.024,w*.88,{align:'center',color:bronze,tracking:m*.004,reveal:q*3});
      text(c,title||'Архитектурная презентация',cx,cy+m*.015,m*.105,w*.9,{align:'center',serif:true,reveal:q*2.6+.1});
      line(c,cx-m*.16*k,cy+m*.11,cx+m*.16*k,cy+m*.11,.55);
    }else if(scene.kind==='establish'||scene.kind==='closing'){
      wholePhoto(c,image,rect,{zoom:.95+.05*e});
      if(title||brand){over();if(brand)label(brand,pad,h*.78);text(c,title,pad,h*.87,m*.075,w-pad*2,{serif:true,reveal:q*3});}
    }else if(scene.kind==='area'){
      photoArea(rect,image,1.035+.035*e);fill(c,'rgba(15,17,16,.48)',0,0,w,h);
      const raw=cleanSpec(o.area).replace(',','.');const num=Number(raw),valid=Number.isFinite(num)&&num>0;
      const val=valid?(Number.isInteger(num)?String(Math.round(num*k)):String(Math.round(num*k*10)/10).replace('.',',')):cleanSpec(o.area);
      const x=p?w*.5:w*.13,y=h*.54;const opts={align:p?'center':'left',serif:true,reveal:q*3};
      text(c,'ПЛОЩАДЬ ДОМА',x,y-m*.15,m*.024,w*.82,{align:opts.align,color:bronze,tracking:m*.002,reveal:1});
      text(c,val+' м²',x,y,m*.16,p?w*.9:w*.75,opts);
      line(c,p?w*.2:x,y+m*.13,p?w*.8:x+m*.38*k,y+m*.13,.7);
    }else if(scene.kind==='metrics'){
      fill(c,'#171a19',0,0,w,h);
      const vertical=p, side=scene.layout===1&&!vertical;
      const r=vertical?box(pad,h*.055,w-2*pad,h*.43):box(side?w*.49:pad,pad,w*(scene.layout===2?.41:.46),h-2*pad);
      wholePhoto(c,image,r,{zoom:.95+.05*e});
      const x=vertical?pad:side?pad:w*(scene.layout===2?.49:.54), y=vertical?h*.54:h*.20, width=vertical?w-2*pad:w*(scene.layout===2?.46:.41);
      text(c,'АРХИТЕКТУРА В ЦИФРАХ',x,y,m*.022,width,{color:bronze,tracking:m*.0017,reveal:q*4});
      scene.metrics.forEach((f,i)=>{
        const raw=String(f.value),num=Number(raw),dec=Math.min(3,(raw.split('.')[1]||'').length);
        const t=smoothMotion((q-i*.12)*2.8),yy=y+m*.12+i*m*(vertical?.27:.31);
        const val=(num*t).toLocaleString('ru-RU',{minimumFractionDigits:dec,maximumFractionDigits:dec});
        line(c,x,yy-m*.042,x+width*t,yy-m*.042,.5);
        text(c,val+(f.unit?' '+f.unit:''),x,yy+m*.02,m*.108,width,{serif:true,reveal:q*3-i*.2});
        wrapCopy(c,f.label,x,yy+m*.115,width,m*.031,{maxLines:2,color:bronze,reveal:q*3-i*.2});
      });
    }else if(scene.kind==='materials'){
      fill(c,'#191b1a',0,0,w,h);
      const r=p?box(pad,pad,w-2*pad,h*.40):box(0,0,w*.56,h);
      photoArea(r,image,1.025+.035*e);
      const x=p?pad:w*.61, y=p?h*.51:h*.23, width=p?w-pad*2:w-x-pad;
      text(c,'МАТЕРИАЛЫ И РЕШЕНИЯ',x,y,m*.024,width,{color:bronze,tracking:m*.0018,reveal:q*3});
      scene.facts.forEach((f,i)=>{
        const yy=y+m*.10+i*m*.24;line(c,x,yy-m*.035,x+width*k,yy-m*.035,.4);
        text(c,f.label,x,yy,m*.021,width,{color:bronze,reveal:q*3-i*.25});
        wrapCopy(c,f.value,x,yy+m*.055,width,m*.052,{maxLines:2,reveal:q*3-i*.25});
      });
    }else if(scene.kind==='annotation'){
      fill(c,'#1c1e1d',0,0,w,h);
      const a=scene.annotation,macro=a.kind==='macro',dimension=a.kind==='dimension'&&Number.isFinite(a.x2)&&Number.isFinite(a.y2);
      const r=macro&&!p?box(pad,h*.07,w*.59,h*.69):box(pad,h*.06,w-pad*2,h*(p?.59:.70));
      const b=fitted(image,r),tx=b.x+unit(a.x)*b.w,ty=b.y+unit(a.y)*b.h,prog=smoothMotion(q*2.3);
      wholePhoto(c,image,r);
      c.save();c.strokeStyle='#e7cda7';c.lineWidth=Math.max(1,m*.0018);c.shadowColor='#111';c.shadowBlur=m*.004;
      function seg(x,y,X,Y,t=1){c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,t),mix(y,Y,t));c.stroke();}
      function dot(x,y){c.beginPath();c.arc(x,y,m*.0065,0,Math.PI*2);c.stroke();}
      if(dimension){
        const x2=b.x+unit(a.x2)*b.w,y2=b.y+unit(a.y2)*b.h,len=Math.hypot(x2-tx,y2-ty)||1,ux=(x2-tx)/len,uy=(y2-ty)/len,nx=-uy,ny=ux,tick=m*.018;
        seg(tx,ty,x2,y2,prog);dot(tx,ty);
        if(prog>.96){dot(x2,y2);seg(tx-nx*tick,ty-ny*tick,tx+nx*tick,ty+ny*tick);seg(x2-nx*tick,y2-ny*tick,x2+nx*tick,y2+ny*tick);}
      }else{
        dot(tx,ty);const ex=macro&&!p?w*.70:tx+(a.x>.5?-1:1)*m*.09,ey=macro&&!p?h*.36:h*.78;
        seg(tx,ty,ex,ey,Math.min(1,prog*1.35));
        if(prog>.74)seg(ex,ey,macro&&!p?w*.94:w*.5,ey,(prog-.74)/.26);
      }
      c.restore();
      if(macro){
        const [iw,ih]=dimensions(image),side=Math.min(iw,ih)*.25;
        const sx=Math.max(0,Math.min(iw-side,a.x*iw-side/2)),sy=Math.max(0,Math.min(ih-side,a.y*ih-side/2));
        const size=p?m*.23:m*.30,xx=p?w-pad-size:w*.69,yy=p?h*.72:h*.39;
        c.save();c.globalAlpha=smoothMotion(q*2-.25);c.drawImage(image,sx,sy,side,side,xx,yy,size,size);c.strokeStyle=bronze;c.lineWidth=m*.0012;c.strokeRect(xx,yy,size,size);c.restore();
      }
      const tw=macro&&p?w-pad*2-m*.25:w-2*pad;
      text(c,dimension?'РАЗМЕРЫ':macro?'ФАКТУРА / ДЕТАЛЬ':'АРХИТЕКТУРНАЯ ДЕТАЛЬ',pad,h*.83,m*.020,tw,{color:bronze,tracking:m*.0016,reveal:q*3-.4});
      wrapCopy(c,a.label,pad,h*.89,tw,m*.042,{maxLines:2,reveal:q*3-.55});
    }else if(scene.kind==='statement'){
      photoArea(rect,image,1.04+.035*e);fill(c,'rgba(15,17,16,.62)',0,0,w,h);
      line(c,pad,h*.32,pad+m*.23*k,h*.32,.8);
      wrapCopy(c,scene.value,pad,h*.43,w-pad*2,m*.047,{maxLines:p?7:4,reveal:q*2.5});
    }else if(scene.kind==='interior'){
      motionScene(c,shots,{...scene,kind:scene.ids.length>1?'grid':'hero'},q,w,h,m,{...o,title:'Интерьер',brandTitles:false});
    }else motionScene(c,shots,scene,q,w,h,m,o);
  }

  function create(canvas, images, options={}) {
    const context=canvas.getContext('2d',{alpha:false});
    context.imageSmoothingQuality='high';
    const scenes=projectTimeline(images.length,options);
    const duration=scenes.at(-1).end;
    const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
    const lc=layer.getContext('2d',{alpha:false});lc.imageSmoothingQuality='high';
    function sceneFrame(c,scene,time){
      const w=canvas.width,h=canvas.height,m=Math.min(w,h),q=unit((time-scene.start)/(scene.end-scene.start));
      fill(c,background,0,0,w,h);
      if(scene.kind==='customer')logoCard(c,w,h,m,q,options.logo,options.brandTitles);
      else if(scene.kind==='forma')logoCard(c,w,h,m,q);
      else projectScene(c,images,scene,q,w,h,m,options);
    }
    return {duration,cues:scenes.slice(1).map(scene=>scene.start),draw(time){
      const t=Math.min(Math.max(0,time),duration);
      let index=scenes.length-1;while(index>0&&scenes[index].start>t)index--;
      const scene=scenes[index],previous=scenes[index-1],local=t-scene.start,window=scene.kind==='forma'?.72:.62;
      if(previous&&local<window){
        sceneFrame(context,previous,previous.end);
        sceneFrame(lc,scene,t);
        context.save();context.globalAlpha=smoothMotion(local/window);
        const w=canvas.width,h=canvas.height;
        context.drawImage(layer,0,0,w,h);context.restore();
      }else sceneFrame(context,scene,t);
    }};
  }

  function createStudio(canvas, src) {
    const c=canvas.getContext('2d',{alpha:false});
    c.imageSmoothingQuality='high';
    const w=canvas.width, h=canvas.height, m=Math.min(w,h);
    const v=(x,y,bw,bh)=>box(x*w,y*h,bw*w,bh*h);
    const marks=[0,5,11,17,24,32,36.8,40];
    const services=[
      'Архитектурная визуализация','Дизайн интерьеров','Ландшафтные решения',
      'Интерактивные презентации','Архитектурные фильмы'
    ];
    const backgroundGrid=(t)=>{
      const x=w*.062, y=h*.075;
      line(c,x,y,x+w*.876*ease(t),y,.37);
      line(c,x,y,x,y+h*.85*ease(t),.37);
      line(c,x,h-y,w-x,h-y,.15*ease(t));
    };
    function frame(id,t) {
      const dt=t-marks[id], q=unit(dt/(marks[id+1]-marks[id]));
      fill(c,background,0,0,w,h);
      if (id===0) {
        backgroundGrid(dt*.7);
        const area=v(.095,.12,.8,.69);
        const k=ease((dt-.18)*.41);
        const lines=[
          [.10,.63,.89,.63],[.18,.43,.69,.43],[.38,.26,.88,.26],
          [.38,.26,.38,.43],[.88,.26,.88,.47],[.69,.43,.69,.65]
        ];
        for (const [i,[x,y,ex,ey]] of lines.entries()) {
          const p=ease((dt-.12*i)*.71);
          line(c,x*w,y*h,mix(x,ex,p)*w,mix(y,ey,p)*h,.31);
        }
        photo(c,src.house,area,{contain:true,reveal:k,from:'top'});
        titleBlock(c,'FORMA', 'SILENT TERRACE', w*.092,h*.81,w*.8,m,(dt-.90)/1.22);
      } else if (id===1) {
        const shift=ease((dt-1.6)/1.85);
        photo(c,src.model,v(.06,.06,.36,.88),{contain:true});
        photo(c,src.angle||src.photo,v(mix(.43,0,shift),mix(.19,0,shift),mix(.51,1,shift),mix(.64,1,shift)),{focusY:.55});
        if (dt<3.6) {
          line(c,w*.41,h*.08,w*.41,h*.92,.28);
          text(c,'Пространство',w*.45,h*.9,m*.042,w*.50,{serif:true,reveal:dt*1.7});
        }
      } else if (id===2) {
        const zoom=ease(q*1.45);
        const hero=v(.05,.085,mix(.51,.43,zoom),.8);
        photo(c,src.detail||src.photo,hero,{zoom:1.16,focusX:.56,focusY:.43});
        const split=mix(.575,.495,zoom);
        photo(c,src.oak,v(split,.085,.95-split,.23));
        photo(c,src.wall,v(split,.324,.95-split,.20),{from:'right',reveal:dt*1.0+.45});
        photo(c,src.detail||src.photo,v(split,.533,.95-split,.352),{zoom:1.75,focusX:.37,focusY:.54,from:'bottom',reveal:dt*.75+.41});
        text(c,'Дерево · бетон · стекло',w*.05,h*.934,m*.029,w*.9,{color:bronze,reveal:dt*.65});
      } else if (id===3) {
        const join=ease((dt-2.7)/1.4);
        const cut=mix(.30,0,join);
        photo(c,src.interior,v(cut,0,1-cut,1),{focusX:.48});
        if (cut>.003) {
          photo(c,src.detail||src.photo,v(0,0,cut-.008,.55),{zoom:1.19,focusX:.56,focusY:.50});
          photo(c,src.interior,v(0,.558,cut-.008,.442),{zoom:2.2,focusX:.84,focusY:.31});
        }
        shadow(c,w,h);
        text(c,'Концепция интерьера',w*.063,h*.9,m*.031,w*.8,{color:paper,reveal:dt*.72});
      } else if (id===4) {
        if (src.evening) {
          // Match the horizontal wing and roof edges across the two source renders.
          const align=ease(dt/.97);
          photo(c,src.photo,v(0,0,1,1),{zoom:1+.0775*align,focusX:.52,focusY:.77});
          c.save();
          wipe(c,1,(dt-2.7)/1.38,w,h);
          photo(c,src.evening,v(0,0,1,1));
          c.restore();
        } else {
          photo(c,src.photo,v(0,0,1,1));
          const cut=ease((dt-1.2)/.85)*(1-ease((dt-3.75)/1.00));
          if (cut>.003) {
            const edge=w*.37*cut;
            fill(c,background,0,0,edge+m*.004,h);
            photo(c,src.photo,box(0,0,edge,h),{zoom:1.55,focusX:.55,focusY:.77,from:'right',reveal:cut});
            line(c,edge,h*.06,edge,h*.94,.38*cut);
          }
          const dusk=ease((dt-.9)/4.1);
          c.save();
          c.globalCompositeOperation='multiply';
          fill(c,'rgba(76,92,122,'+dusk*.56+')',0,0,w,h);
          const shade=c.createLinearGradient(0,0,0,h);
          shade.addColorStop(0,'rgba(63,72,112,'+dusk*.33+')');
          shade.addColorStop(.58,'rgba(44,55,70,'+dusk*.07+')');
          shade.addColorStop(1,'rgba(34,37,48,'+dusk*.53+')');
          fill(c,shade,0,0,w,h);
          c.restore();
        }
      } else if (id===5) {
        const idx=Math.min(4,Math.floor(dt/.96));
        const active=[src.angle||src.photo,src.interior,src.model,src.model,src.evening||src.photo][idx];
        const from=unit((dt-idx*.96)*4.5);
        if (idx===3) {
          line(c,w*.323,h*.139,w*.323,h*.861,.52);
          photo(c,src.house,v(.055,.20,.25,.60),{contain:true});
          photo(c,active,v(.34,.114,.264,.772),{contain:true,from:'top',reveal:.40+from*.60});
        } else {
          photo(c,active,v(.055,.105,.55,.79),{contain:idx===2,focusX:idx===4?.65:.5,zoom:idx===4?1.25:1});
        }
        line(c,w*.64,h*.13,w*.64,h*.866,.53);
        text(c,services[idx],w*.68,h*.49,m*.068,w*.27,{serif:true,reveal:.42+from*.58});
      } else logoCard(c,w,h,m,q);
    }
    return {
      duration:40,
      cues:[5,11,17,24,28.2,32,32.96,33.92,34.88,35.84,36.8],
      draw(time) {
        const t=Math.max(0,Math.min(time,40));
        const id=Math.min(6,marks.findLastIndex(time=>time<=t));
        const local=t-marks[id];
        if (id>0&&local<.64) {
          frame(id-1,marks[id]);
          c.save();
          wipe(c,id%4,local/.64,w,h);
          frame(id,t);
          c.restore();
        } else frame(id,t);
      }
    };
  }

  function score(ctx, duration, cues, theme = 'dom') {
    const rate = ctx.sampleRate;
    const sound = ctx.createBuffer(2,Math.ceil(duration*rate),rate);
    const left = sound.getChannelData(0), right = sound.getChannelData(1);
    const tau = Math.PI*2;
    const seedNotes = theme === 'silent' ? [45,48,52,55] : [45,48,52,57];
    const hz = tone => 440 * 2 ** ((tone-69)/12);
    function voice(at,length,render,pan=0) {
      const start = Math.round(at*rate);
      const available = Math.min(Math.floor(length*rate),left.length-start);
      for (let i=0;i<available;i++) {
        const value = render(i/rate,i);
        left[start+i] += value*(1-pan*.45);
        right[start+i] += value*(1+pan*.45);
      }
    }
    const pulse=theme==='silent'?.625:beat;
    const beatCount=Math.ceil(duration/pulse);
    for (let i=0;i<beatCount;i++) {
      const at = i*pulse;
      const bar = Math.floor(i/4);
      const roots=theme==='silent'?[0,-3,2,-5]:[0,-5,-2,-7];
      const root=roots[bar%roots.length];
      if (i%4 === 0) {
        seedNotes.forEach((note,k)=>{
          const frequency = hz(note+root);
          voice(at,3.8,t=>.035*Math.min(1,t/.48)*Math.exp(-t*.72)*
            (Math.sin(tau*frequency*t)+.21*Math.sin(tau*frequency*2.007*t)),(k-1.5)*.24);
        });
      }
      if (i>1 && at < duration-3) {
        const frequency = hz(seedNotes[i%4]+root+12);
        voice(at,1.52,t=>.068*Math.min(1,t/.009)*Math.exp(-t*3.4)*
          (Math.sin(tau*frequency*t)+.32*Math.exp(-t*4)*Math.sin(tau*frequency*2.01*t)),i%2?.33:-.33);
        if (i%2 === 0) voice(at,.42,t=>.16*Math.min(1,t/.007)*Math.exp(-t*13)*Math.sin(tau*(44*t+4.3*(1-Math.exp(-t*22)))));
      }
    }
    for (const [k,at] of cues.entries()) {
      let state = 27+k*31;
      let low = 0;
      voice(at,.75,(t)=>{
        state = (Math.imul(state,1664525)+1013904223)|0;
        low += .24*(state/2147483648-low);
        return (low*.115+Math.sin(tau*61*t)*.095)*Math.min(1,t/.015)*Math.exp(-t*8);
      },k%2?.25:-.25);
    }
    for (let i=0;i<left.length;i++) {
      const t=i/rate, fade=Math.min(1,t/.17,(duration-t)/1.5);
      left[i]=Math.tanh(left[i]*2.05)*Math.max(0,fade);
      right[i]=Math.tanh(right[i]*2.05)*Math.max(0,fade);
    }
    return sound;
  }

  window.FormaMontage = {create,createStudio,durationFor:(n,o={})=>projectTimeline(Math.max(1,n),o).at(-1).end,score};
})();
