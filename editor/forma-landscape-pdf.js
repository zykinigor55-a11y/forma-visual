import {atelierPlant} from './forma-atelier-plan-r361.js?v=361';
/* Self-contained A4/A3 landscape project album. Measurements come ONLY from the 2D model.
 * Rasterized Cyrillic text ensures reliable browser PDF rendering without a remote font.
 */
import {normalizeProject,report,byId,areaFor,lineLength,rectBoundary,segmentLength,pavingSegments} from './forma-landscape-project-core.js?v=P38';
const WIDTH=595,HEIGHT=842,SCALE=3;
const fmt=x=>Number(x||0).toFixed(2);
const ink='#303a34',gold='#8c7860',muted='#6e756e',pale='#f4f2ed';
function text(c,s,x,y,size=10,color=ink,bold=false){
 c.font=(bold?'700 ':'400 ')+size+'px Arial,sans-serif';c.fillStyle=color;c.fillText(String(s??''),x,y);
}
function page(name,description,n){
 const cv=document.createElement('canvas');cv.width=WIDTH*SCALE;cv.height=HEIGHT*SCALE;
 const c=cv.getContext('2d',{alpha:false});c.scale(SCALE,SCALE);
 c.fillStyle='#ffffff';c.fillRect(0,0,WIDTH,HEIGHT);
 text(c,'F O R M A',38,43,20,ink,true);
 text(c,'L A N D S C A P E  /  S T U D I O',365,43,8,gold,true);
 c.fillStyle='#deddd8';c.fillRect(38,57,519,1);
 text(c,name,38,92,22,ink,true);c.font='9px Arial';c.fillStyle=muted;c.fillText(description,38,111,519);
 c.fillStyle='#deddd8';c.fillRect(38,791,519,1);
 text(c,'FORMA VISUAL  /  ЛАНДШАФТНАЯ АРХИТЕКТУРА',38,808,8,muted);
 text(c,'Лист '+n,515,808,8,muted);
 return {cv,c};
}
function warning(c,verified,y=752){
 c.fillStyle=pale;c.fillRect(38,y-17,519,29);
 text(c,verified?'Размеры подтверждены пользователем.':'Предварительные размеры · масштаб не подтверждён',47,y,10,verified?ink:'#9a6743',true);
}
async function picture(c,url,x,y,w,h){
 if(!url)return;
 const img=new Image();img.src=url;
 try{await new Promise((ok,fail)=>{if(img.complete&&img.naturalWidth)return ok();img.onload=ok;img.onerror=fail});}
 catch{return;}
 const ratio=Math.min(w/img.naturalWidth,h/img.naturalHeight);
 const dw=img.naturalWidth*ratio,dh=img.naturalHeight*ratio;
 c.fillStyle='#ecece8';c.fillRect(x,y,w,h);
 c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
function table(c,heads,rows,y=152){
 const widths=heads.map(h=>h[1]),total=widths.reduce((a,b)=>a+b,0);
 c.fillStyle=ink;c.fillRect(38,y,519,27);
 let x=38;heads.forEach((h,i)=>{text(c,h[0],x+8,y+18,8,'#ffffff',true);x+=519*widths[i]/total;});
 let yy=y+27;
 rows.slice(0,20).forEach((row,k)=>{
  c.fillStyle=k%2?pale:'#ffffff';c.fillRect(38,yy,519,27);
  let xx=38;row.forEach((v,i)=>{const width=519*widths[i]/total;
   const value=String(v??'');
   c.font='9px Arial';c.fillStyle=ink;
   const available=width-16;
   if(c.measureText(value).width>available&&value.includes(' ')){
    const words=value.split(' ');let split=1;
    while(split<words.length-1&&c.measureText(words.slice(0,split+1).join(' ')).width<=available)split++;
    c.fillText(words.slice(0,split).join(' '),xx+8,yy+11,available);
    c.fillText(words.slice(split).join(' '),xx+8,yy+22,available);
   }else c.fillText(value,xx+8,yy+18,available);
   xx+=width;
  });c.fillStyle='#e1dfd9';c.fillRect(38,yy+27,519,.5);yy+=27;
 });
}
function jpeg(c){
 const b64=c.toDataURL('image/jpeg',.95).split(',')[1],str=atob(b64),out=new Uint8Array(str.length);
 for(let i=0;i<str.length;i++)out[i]=str.charCodeAt(i);
 return out;
}
export const landscapePaperSize=(format='A4')=>format==='A3'?{width:842,height:1191}:{width:595,height:842};
function assemble(images,format='A4'){
 const {width:pageW,height:pageH}=landscapePaperSize(format);
 const encode=new TextEncoder(),parts=[],offset=[0];let length=0;
 const add=b=>{parts.push(b);length+=b.byteLength};
 const put=s=>add(encode.encode(s));
 const obj=(id,fn)=>{offset[id]=length;put(id+' 0 obj\n');fn();put('\nendobj\n')};
 put('%PDF-1.4\n%FOR\n');
 obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>put('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(5+3*i)+' 0 R').join(' ')+'] >>'));
 images.forEach((im,i)=>{
  const imageId=3+3*i,contentId=4+3*i,pageId=5+3*i;
  obj(imageId,()=>{put('<< /Type /XObject /Subtype /Image /Width '+(WIDTH*SCALE)+' /Height '+(HEIGHT*SCALE)+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+im.length+' >>\nstream\n');add(im);put('\nendstream')});
  const draw='q '+pageW+' 0 0 '+pageH+' 0 0 cm /I'+i+' Do Q\n';
  obj(contentId,()=>put('<< /Length '+encode.encode(draw).length+' >>\nstream\n'+draw+'endstream'));
  obj(pageId,()=>put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pageW+' '+pageH+'] /Resources << /XObject << /I'+i+' '+imageId+' 0 R >> >> /Contents '+contentId+' 0 R >>'));
 });
 const xref=length,count=3+images.length*3;
 put('xref\n0 '+count+'\n0000000000 65535 f \n');
 for(let i=1;i<count;i++)put(String(offset[i]).padStart(10,'0')+' 00000 n \n');
 put('trailer\n<< /Size '+count+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');
 return new Blob(parts,{type:'application/pdf'});
}

/* Measured drawing: source geometry, never generated from a render. */
const routeNamesP46={water:['Водопровод','#287bad'],sewer:['Канализация','#935c42'],drain:['Дренаж','#8e7c45'],storm:['Ливневая канализация','#497f82'],electric:['Электрокабель','#aa493d'],irrigation:['Автополив','#537f45'],gas:['Газопровод','#b69a34']};
function measuredPlan(c,d,entries,summary,format,mode='technical',extras=[],houseProjections=[]){
 const presentation=mode==='presentation',planting=mode==='planting',engineering=mode==='engineering';
 const W=519,H=500,boxX=38,boxY=132;
 const scale=Math.min((W-88)/d.site.width,(H-86)/d.site.height);
 const ox=boxX+(W-d.site.width*scale)/2,oy=boxY+(H-d.site.height*scale)/2;
 const X=x=>ox+x*scale,Y=y=>oy+y*scale;
 const boundary=d.site.boundary||rectBoundary(d.site.width,d.site.height);
 const palette={trees:['#a9b99b','#596e53'],shrubs:['#c5c9a9','#788567'],pavers:['#d9d5ca','#969084'],fills:['#d7c8b1','#a18f75'],lawns:['#dce5ce','#9aad86'],ponds:['#aecbd0','#718e92'],pools:['#a2c6cf','#668a95'],lights:['#e5d3a3','#96804f'],boulders:['#b5b4aa','#777971']};
 function trace(pts,close=true){if(!pts?.length)return;c.moveTo(X(pts[0].x),Y(pts[0].y));for(const p of pts.slice(1))c.lineTo(X(p.x),Y(p.y));if(close)c.closePath();}
 function poly(pts,fill,stroke,holes=[]){c.beginPath();trace(pts);for(const h of holes)trace(h);c.fillStyle=fill;c.fill('evenodd');c.strokeStyle=stroke;c.lineWidth=.65;c.stroke();}
 function line(x1,y1,x2,y2,col='#66716a',w=.55){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
 function dim(a,b,off,label){
  const ax=X(a.x),ay=Y(a.y),bx=X(b.x),by=Y(b.y),dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
  if(len<.1)return;const nx=-dy/len,ny=dx/len,x1=ax+nx*off,y1=ay+ny*off,x2=bx+nx*off,y2=by+ny*off;
  line(ax,ay,x1+nx*3*Math.sign(off),y1+ny*3*Math.sign(off),'#879087',.4);line(bx,by,x2+nx*3*Math.sign(off),y2+ny*3*Math.sign(off),'#879087',.4);line(x1,y1,x2,y2,'#414b45',.65);
  for(const [x,y] of [[x1,y1],[x2,y2]])line(x-2.4*(dx/len+nx),y-2.4*(dy/len+ny),x+2.4*(dx/len+nx),y+2.4*(dy/len+ny),'#414b45',.7);
  c.save();c.translate((x1+x2)/2,(y1+y2)/2);let ang=Math.atan2(dy,dx);if(ang>Math.PI/2)ang-=Math.PI;else if(ang< -Math.PI/2)ang+=Math.PI;c.rotate(ang);c.font='8px Arial';const tw=c.measureText(label).width;c.fillStyle='#fff';c.fillRect(-tw/2-3,-7,tw+6,12);c.fillStyle=ink;c.textAlign='center';c.fillText(label,0,2);c.restore();
 }
 const marks=[];
 function mark(x,y,label){if(Number.isFinite(x)&&Number.isFinite(y))marks.push({x,y,label:String(label)});}
 function corners(b){const ang=(b.rotation||0)*Math.PI/180,co=Math.cos(ang),si=Math.sin(ang);return [[-b.width/2,-b.height/2],[b.width/2,-b.height/2],[b.width/2,b.height/2],[-b.width/2,b.height/2]].map(([x,y])=>({x:b.x+x*co-y*si,y:b.y+x*si+y*co}));}
 c.save();c.beginPath();trace(boundary);c.clip();c.fillStyle='#f0f2e8';c.fillRect(boxX,boxY,W,H);
 const step=[1,2,5,10,20,50].find(v=>v*scale>=18)||100;
 if(!presentation){for(let x=0;x<=d.site.width;x+=step)line(X(x),Y(0),X(x),Y(d.site.height),'#dfe5d9',.25);
 for(let y=0;y<=d.site.height;y+=step)line(X(0),Y(y),X(d.site.width),Y(y),'#dfe5d9',.25);}
 for(const {item:o,entry:e,number:n} of entries){
  if(!['lawns','fills','pavers','ponds'].includes(e.group))continue;
  const [fill,stroke]=palette[e.group];
  if(e.group==='pavers'){for(const seg of pavingSegments(o)){const mat=byId(seg.catalogId);poly(seg.polygon,fill,stroke);if(presentation){c.save();c.beginPath();trace(seg.polygon);c.clip();const spacing=Math.max(3,scale*.6);for(let xx=boxX;xx<boxX+W;xx+=spacing)line(xx,boxY,xx,boxY+H,'#bdb8ac',.18);for(let yy=boxY;yy<boxY+H;yy+=spacing)line(boxX,yy,boxX+W,yy,'#bdb8ac',.18);c.restore();}}}
  else if(o.geometry==='strip'){c.beginPath();trace(o.points,false);c.strokeStyle=fill;c.lineWidth=o.width*scale;c.lineCap='round';c.lineJoin='round';c.stroke();}
  else poly(o.points,fill,stroke,o.holes||[]);
  const p=o.points[Math.floor(o.points.length/2)];if(p)mark(p.x,p.y,n);
 }
 for(const q of extras){if(q.polygon?.length>=3){poly(q.polygon,'#afc8c9','#729293');if(!presentation&&!planting&&q.anchor)mark(q.anchor.x,q.anchor.y,q.number);}else if(q.type==='fence'&&q.points?.length>=2){c.beginPath();trace(q.points,false);c.strokeStyle='#5e6259';c.lineWidth=1.1;c.stroke();if(!presentation&&!planting)mark(q.points[0].x,q.points[0].y,q.number);}}
 for(const {item:o,entry:e,number:n} of entries){
  if(!['trees','shrubs','boulders','lights','pools'].includes(e.group))continue;
  const [fill,stroke]=palette[e.group];const x=X(o.x),y=Y(o.y),r=Math.max(.6,(Number(o.diameter)||1)*scale/2);
  if(e.group==='pools'&&o.catalogId==='pool-fixed'){poly(corners({...o,width:o.diameter,height:o.width}),fill,stroke);}
  else if(e.group==='trees'||e.group==='shrubs'){atelierPlant(c,x,y,r,e,o,{shadow:presentation,print:true});}
  else{
   c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=.65;c.stroke();
   if(e.group==='lights'){line(x-2,y,x+2,y,stroke,1);line(x,y-2,x,y+2,stroke,1);}
  }
  if(!planting||['trees','shrubs'].includes(e.group))mark(o.x,o.y,n);
 }
 for(const q of extras){if(q.engineering){if(engineering&&q.anchor){const x=X(q.anchor.x),y=Y(q.anchor.y);c.save();c.strokeStyle='#547986';c.fillStyle='#e9f0f1';c.lineWidth=.85;const z=5.5;if(q.shape==='square'){c.fillRect(x-z,y-z,z*2,z*2);c.strokeRect(x-z,y-z,z*2,z*2);}else{c.beginPath();c.arc(x,y,z,0,Math.PI*2);c.fill();c.stroke();}c.textAlign='center';text(c,q.code||'И',x,y+2,6,'#355e6d',true);c.restore();mark(q.anchor.x,q.anchor.y,q.number);}continue;}if(!q.polygon&&!q.points&&q.anchor&&Number.isFinite(q.anchor.x)&&Number.isFinite(q.anchor.y)){const x=X(q.anchor.x),y=Y(q.anchor.y);c.fillStyle='#807d71';c.fillRect(x-1.4,y-1.4,2.8,2.8);if(!planting)mark(q.anchor.x,q.anchor.y,q.number);}}
 for(const [i,b] of [d.house,...d.buildings].entries()){
  const p=corners(b),projection=houseProjections[i];if(projection){c.save();c.translate(X(b.x),Y(b.y));c.rotate((b.rotation||0)*Math.PI/180);if(presentation){c.shadowColor='#59625326';c.shadowBlur=2;c.shadowOffsetX=2;c.shadowOffsetY=3;}c.drawImage(projection,-b.width*scale/2,-b.height*scale/2,b.width*scale,b.height*scale);c.restore();}else{if(presentation){c.save();c.translate(2.5,3.5);poly(p,'#59625324','#59625324');c.restore();}poly(p,'#d8d3c8','#535953');}if(!projection&&!b.modelKey&&b.roof!=='flat'){const mid=(a,z)=>({x:(a.x+z.x)/2,y:(a.y+z.y)/2});const a=mid(p[0],p[3]),z=mid(p[1],p[2]);line(X(a.x),Y(a.y),X(z.x),Y(z.y),'#88877d',.65);}if(!planting)mark(b.x,b.y,'B'+(i+1)+(b.modelKey&&!projection?'*':''));
 }
 if(engineering){for(const [i,o] of (d.utilityRoutes||[]).entries()){const color=routeNamesP46[o.type]?.[1]||'#52616a';c.save();c.beginPath();trace(o.points,false);c.strokeStyle=color;c.lineWidth=1.6;c.setLineDash([5,3]);c.stroke();c.restore();const p=o.points[Math.floor(o.points.length/2)];if(p)text(c,'Т'+(i+1),X(p.x)+3,Y(p.y)-4,8,color,true);}for(const o of d.elevationMarks||[]){const x=X(o.x),y=Y(o.y);line(x-3,y,x+3,y,'#765e40',.8);line(x,y-3,x,y+3,'#765e40',.8);text(c,(o.z>=0?'+':'')+fmt(o.z),x+4,y-4,8,'#765e40',true);}}
 c.restore();c.beginPath();trace(boundary);c.strokeStyle='#303d35';c.lineWidth=1.2;c.stroke();
 const areaSign=Math.sign(boundary.reduce((v,p,i)=>{const q=boundary[(i+1)%boundary.length];return v+p.x*q.y-q.x*p.y},0))||1;
 if(!presentation&&!planting&&!engineering){for(let i=0;i<boundary.length;i++){const a=boundary[i],b=boundary[(i+1)%boundary.length];if(segmentLength(a,b)*scale>=24)dim(a,b,-areaSign*15,fmt(segmentLength(a,b))+' м');}
 for(const b of [d.house,...d.buildings]){const p=corners(b);if(b.width*scale>34)dim(p[0],p[1],-8,fmt(b.width));if(b.height*scale>34)dim(p[1],p[2],-8,fmt(b.height));}}
 // Offset overlapping labels and link displaced labels to their true anchor.
 const used=[];
 for(const m of (presentation?[]:engineering?marks.filter(m=>extras.some(q=>q.engineering&&q.number===m.label)):planting?marks.filter(m=>entries.some(e=>String(e.number)===m.label&&['trees','shrubs'].includes(e.entry.group))):marks)){const ax=X(m.x),ay=Y(m.y),label=m.label;let x=ax,y=ay;const rr=label.length>2?9:7;
  const candidates=[...(engineering?[]:[[0,0]]),[0,-16],[16,0],[0,16],[-16,0],[16,-16],[16,16],[-16,16],[-16,-16]];
  const candidate=candidates.find(([dx,dy])=>ax+dx>boxX+8&&ax+dx<boxX+W-8&&ay+dy>boxY+8&&ay+dy<boxY+H-8&&!used.some(p=>Math.hypot(p.x-ax-dx,p.y-ay-dy)<p.r+rr+2));
  if(!candidate)continue;
  x+=candidate[0];y+=candidate[1];if(x!==ax||y!==ay)line(ax,ay,x,y,'#68716b',.45);used.push({x,y,r:rr});
  c.beginPath();c.arc(x,y,rr,0,Math.PI*2);c.fillStyle='#fff';c.fill();c.strokeStyle='#46584a';c.lineWidth=.6;c.stroke();c.save();c.textAlign='center';text(c,label,x,y+2.5,label.length>2?6.5:8,ink,true);c.restore();
 }
 const m=[1,2,5,10,20,50,100].filter(n=>n*scale<=105).pop()||1;
 const sx=38,sy=655;for(let i=0;i<4;i++){c.fillStyle=i%2?'#fff':'#34453b';c.fillRect(sx+i*m*scale/4,sy,m*scale/4,5);}c.strokeStyle='#34453b';c.lineWidth=.5;c.strokeRect(sx,sy,m*scale,5);text(c,'0',sx,sy-4,8);text(c,m+' м',sx+m*scale-9,sy-4,8);
 const physicalScale=Math.round(1000/(scale*(format==='A3'?842/595:1)*25.4/72));text(c,'М 1:'+physicalScale+' (прибл.) · печать 100%',sx,sy+18,8,muted);
 c.save();c.translate(535,650);c.rotate((d.north||0)*Math.PI/180);c.beginPath();c.moveTo(0,-15);c.lineTo(-5,5);c.lineTo(0,1);c.lineTo(5,5);c.closePath();c.fillStyle=ink;c.fill();c.restore();text(c,d.northVerified?'С':'С*',530,628,9,ink,true);
 const legend=[['trees','Деревья'],['shrubs','Кустарники'],['pavers','Мощение'],['fills','Отсыпка'],['lawns','Газон'],['ponds','Вода'],['lights','Свет'],['boulders','Камень']];
 for(let i=0;i<legend.length;i++){const [k,l]=legend[i],x=38+i%4*132,y=691+Math.floor(i/4)*18;c.fillStyle=palette[k][0];c.fillRect(x,y-8,11,10);c.strokeStyle=palette[k][1];c.strokeRect(x,y-8,11,10);text(c,l,x+16,y,9);}
 text(c,'Площадь '+fmt(summary.siteArea)+' м² · периметр '+fmt(summary.sitePerimeter)+' м',38,732,9,ink,true);
 text(c,(engineering?'Инженерные точки и трассы · проектное положение, не рабочая схема.':presentation?'Графическая концепция · размеры на следующем листе.':planting?'Номера посадок соответствуют ведомостям растений.':'B — строения; B* — условный контур; X — 3D-объекты. Размеры в ведомостях.')+' '+(d.northVerified?'':'С* — условный север.'),38,744,7,muted);
}

const chunks=(arr,n=19)=>arr.length?Array.from({length:Math.ceil(arr.length/n)},(_,i)=>arr.slice(i*n,(i+1)*n)):[];
const groups={
 trees:'Деревья',shrubs:'Кустарники',pavers:'Дорожки и мощение',fills:'Отсыпки и мульча',
 lawns:'Газоны',ponds:'Водоёмы',pools:'Бассейны',lights:'Светильники',boulders:'Камни'
};
const buildings={house:'Дом',bath:'Баня',garage:'Гараж',gazebo:'Беседка',outbuilding:'Хозпостройка',greenhouse:'Теплица',carport:'Навес'};
export async function buildLandscapeAlbum(project,planImage,aiImage=null,{format='A4',nightImage=null,extras=[],houseProjections=[]}={}){
 const d=normalizeProject(project),summary=report(d),images=[];
 const push=(name,sub)=>page(name,sub,images.length+1);
 const add=p=>{warning(p.c,d.verified,770);images.push(jpeg(p.cv));};
 const entries=d.objects.flatMap((item,index)=>{
  const entry=byId(item.catalogId);
  return entry?[{item,entry,number:index+1}]:[];
 });
 const sections=(name,sub,heads,rows)=>{
  for(const [index,group] of chunks(rows).entries()){
   const p=push(name+(index?' · '+(index+1):''),sub);
   table(p.c,heads,group);
   add(p);
  }
 };
 const cover=push('Ландшафтный проект','Генплан, размеры и спецификации участка');
 text(cover.c,d.title,38,167,24,ink,true);
 text(cover.c,'Площадь участка '+fmt(summary.siteArea)+' м²',38,200,14,gold,true);
 text(cover.c,'Габариты '+fmt(d.site.width)+' × '+fmt(d.site.height)+' м',38,224,12);
 text(cover.c,'Объектов '+d.objects.length+' · Строений '+(d.buildings.length+1),38,248,11);
 await picture(cover.c,planImage,38,270,519,433);add(cover);
 const concept=push('Презентационный генплан','Ландшафтная концепция · графическая подача');
 measuredPlan(concept.c,d,entries,summary,format,'presentation',extras,houseProjections);add(concept);
 const plan=push('Размерный генплан','Контуры, габариты и привязки · номера соответствуют ведомостям');
 measuredPlan(plan.c,d,entries,summary,format,'technical',extras,houseProjections);add(plan);
 if(entries.some(e=>['trees','shrubs'].includes(e.entry.group))){const planting=push('Посадочный план','Положение и размеры крон · номера посадок соответствуют ведомости');measuredPlan(planting.c,d,entries,summary,format,'planting',extras,houseProjections);add(planting);}
 const eng=extras.filter(q=>q.engineering);if(eng.length||d.utilityRoutes?.length||d.elevationMarks?.length){const p=push('Инженерный план','Размещение оборудования · проектные координаты');measuredPlan(p.c,d,entries,summary,format,'engineering',extras,houseProjections);add(p);sections('Ведомость инженерии','Справочные параметры. Технические решения требуют проверки специалистом.',[['№',45],['Оборудование',185],['X / Y, м',125],['Параметры',164]],eng.map(q=>[q.number,q.name,q.anchor?fmt(q.anchor.x)+' / '+fmt(q.anchor.y):'—',q.detail||'—']));}
 if(d.utilityRoutes?.length)sections('Инженерные трассы','Длина оси и проектная глубина; расчёты и уклоны требуют проверки.',[['№',45],['Сеть',210],['Длина, м',125],['Глубина, м',139]],d.utilityRoutes.map((o,i)=>['Т'+(i+1),routeNamesP46[o.type]?.[0]||o.type,fmt(lineLength(o.points)),o.depth==null?'Не задана':fmt(o.depth)]));
 if(d.elevationMarks?.length)sections('Высотные отметки','Ручные проектные отметки относительно нуля проекта.',[['№',45],['Подпись',175],['X / Y, м',160],['Отметка, м',139]],d.elevationMarks.map((o,i)=>[i+1,o.label||'Точка',fmt(o.x)+' / '+fmt(o.y),fmt(o.z)]));
 if(extras.some(q=>!q.engineering))sections('Дополнительные 3D-объекты','Координаты и исходные параметры; контуры воды и трассы ограждений схематичны', [['№',45],['Объект',185],['X / Y, м',125],['Параметры',164]],extras.filter(q=>!q.engineering).map(q=>[q.number,q.name,q.anchor?fmt(q.anchor.x)+' / '+fmt(q.anchor.y):'—',q.detail||'—']));
 const boundary=d.site.boundary||rectBoundary(d.site.width,d.site.height);
 sections('Границы участка','Вершины контура и длины сторон в метрах',
  [['Сторона',82],['Начало X / Y',160],['Конец X / Y',160],['Длина, м',105]],
  boundary.map((point,i)=>{
   const next=boundary[(i+1)%boundary.length];
   return [(i+1)+' → '+((i+1)%boundary.length+1),fmt(point.x)+' / '+fmt(point.y),fmt(next.x)+' / '+fmt(next.y),fmt(segmentLength(point,next))];
  }));
 sections('Строения','Габариты и координаты. Для импортированных моделей габарит кровли не равен пятну застройки.',
  [['Строение',145],['X / Y, м',136],['Ширина × глубина, м',151],['Поворот',80]],
  [d.house,...d.buildings].map((b,i)=>['B'+(i+1)+' · '+(buildings[b.type]||'Постройка'),fmt(b.x)+' / '+fmt(b.y),fmt(b.width)+' × '+fmt(b.height),fmt(b.rotation)+'°']));
 for(const [group,title] of Object.entries(groups)){
  const items=entries.filter(x=>x.entry.group===group);
  if(!items.length)continue;
  const counts=new Map();
  for(const {entry} of items){
   const count=counts.get(entry.id)||{entry,n:0};
   count.n++;counts.set(entry.id,count);
  }
  const plants=group==='trees'||group==='shrubs',areas=['pavers','fills','lawns','ponds'].includes(group);
  const total='Всего '+items.length+' шт. · позиций '+counts.size;
  const inventory=[...counts.values()].sort((a,b)=>a.entry.name.localeCompare(b.entry.name,'ru'));
  sections('Ведомость · '+title,total,
   [['Название по каталогу',215],[plants?'Ботаническое название':areas?'Площадь / длина':'',220],['Кол-во, шт.',77]],
   inventory.map(({entry,n})=>{
    const net=summary.areas[entry.id],length=summary.lengths[entry.id];
    return [entry.name,plants?(entry.latin||'—'):areas?[net==null?'':fmt(net)+' м²',length==null?'':fmt(length)+' м'].filter(Boolean).join(' / '):'',n];
   }));
  if(areas){
   sections(title+' · размеры','По каждому объекту. Площадь контура может включать пересечения.',
    [['№',38],['Материал / объект',223],['Длина / ширина, м',145],['Площадь, м²',100]],
    items.map(({item,entry,number})=>[number,entry.name,
     group==='pavers'||item.geometry==='strip'?fmt(lineLength(item.points))+' / '+fmt(item.width):'—',fmt(areaFor(d,item))]));
  }else{
   sections(title+' · размещение','Координаты и размеры каждого объекта по номеру на плане',
    [['№',38],['Название по каталогу',191],['X / Y, м',132],[plants?'Крона, м':'Диаметр, м',80],['Высота, м',78]],
    items.map(({item,entry,number})=>[number,entry.name,fmt(item.x)+' / '+fmt(item.y),
     item.diameter>0?fmt(item.diameter):'—',item.height>0?fmt(item.height):'—']));
  }
 }
 if(aiImage){
  const p=push('Вид сверху · летний день','Справочное изображение. Размеры указаны на генеральном плане.');
  await picture(p.c,aiImage,38,139,519,562);add(p);
 }
 if(nightImage){
  const p=push('Вид сверху · ночное освещение','Фотореалистичное представление размещённого освещения.');
  await picture(p.c,nightImage,38,139,519,562);add(p);
 }
 return assemble(images,format);
}

export function previewLandscapePlan(project,{format='A3',extras=[],mode='presentation',houseProjections=[]}={}){
 const d=normalizeProject(project),summary=report(d),entries=d.objects.flatMap((item,index)=>{const entry=byId(item.catalogId);return entry?[{item,entry,number:index+1}]:[]});
 const p=page(mode==='engineering'?'Инженерный план':mode==='technical'?'Размерный генплан':mode==='planting'?'Посадочный план':'Презентационный генплан',d.title,mode==='technical'?3:mode==='planting'?4:2);
 measuredPlan(p.c,d,entries,summary,format,mode,extras,houseProjections);warning(p.c,d.verified,770);return p.cv.toDataURL('image/png');
}
