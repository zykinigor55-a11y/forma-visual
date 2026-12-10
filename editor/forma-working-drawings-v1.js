/* FORMA Working Drawings R1 — vector documentation from live project geometry. */
(function(G){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>Math.round(x*1000),num=x=>Number.isFinite(+x)?+x:0,dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z),area=p=>Math.abs(p.reduce((s,a,i)=>s+a.x*p[(i+1)%p.length].z-a.z*p[(i+1)%p.length].x,0))/2;
const center=p=>({x:p.reduce((s,a)=>s+a.x,0)/p.length,z:p.reduce((s,a)=>s+a.z,0)/p.length});
const poly=(p,fill='none',stroke='#555',w=8)=>'<polygon points="'+p.map(a=>n(a.x)+','+n(a.z)).join(' ')+'" fill="'+esc(fill)+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const line=(x,y,X,Y,c='#777',w=7,dash='')=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
const rect=(x,y,w,h,fill='#eee',stroke='#555',sw=8)=>w>0&&h>0?'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+esc(fill)+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>':'';
const txt=(x,y,s,size=105,anchor='middle',color='#333')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+color+'" font-family="Arial,sans-serif">'+esc(s)+'</text>';
const circle=(x,y,r,fill='#fff',stroke='#333')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="9"/>';
const svg=(b,s)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+b.join(' ')+'" role="img" aria-label="Чертёж FORMA">'+rect(b[0],b[1],b[2],b[3],'#fff','none',0)+s+'</svg>';
function dim(x,y,X,Y,label){let dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)||1,a=-dy/L*45,b=dx/L*45;return line(x,y,X,Y)+line(x-a,y-b,x+a,y+b)+line(X-a,Y-b,X+a,Y+b)+txt((x+X)/2+a*2,(y+Y)/2+b*2,label,95);}
function edges(room,walls){
 return room.poly.map((p,i)=>{const q=room.poly[(i+1)%room.poly.length],L=dist(p,q),ux=(q.x-p.x)/L,uz=(q.z-p.z)/L,mid={x:(p.x+q.x)/2,z:(p.z+q.z)/2};
 let match=null,best=Infinity;
 for(const w of walls){const l=dist(w.a,w.b);if(l<.001)continue;const dx=(w.b.x-w.a.x)/l,dz=(w.b.z-w.a.z)/l;if(Math.abs(ux*dz-uz*dx)>.015)continue;const t=(mid.x-w.a.x)*dx+(mid.z-w.a.z)*dz,side=(mid.x-w.a.x)*-dz+(mid.z-w.a.z)*dx,err=Math.abs(Math.abs(side)-w.thickness/2);if(t<-.08||t>l+.08||err>.035||err>=best)continue;best=err;match={w,side:side>=0?1:-1,dx,dz};}
 return {p,q,L,ux,uz,i,...match,letter:String.fromCharCode(65+i%26)+(i>=26?Math.floor(i/26)+1:'')};});
}
function elevation(ctx,r,e,colored){
 const W=n(e.L),H=n(e.w?.height||0),rows=[],notes=[],w=e.w;
 if(!w||H<=0)return {title:'Стена '+e.letter,svg:svg([0,0,5000,3000],txt(2500,1500,'Грань не сопоставлена со стеной')),rows:[],notes:['Нужно проверить контур помещения.']};
 const local=p=>(p.x-e.p.x)*e.ux+(p.z-e.p.z)*e.uz,wallAt=t=>local({x:w.a.x+e.dx*t,z:w.a.z+e.dz*t}),X=t=>n(t),Y=h=>H-n(h);
 let s=rect(0,0,W,H,colored?'#e7e1d6':'#fff','#333',12);
 const raw=w.tile?.[String(e.side)]||w.tile?.both;
 if(raw){try{for(const t of ctx.wallTiles(w,raw)){let a=wallAt(t.x0),b=wallAt(t.x1),lo=Math.max(0,Math.min(a,b)),hi=Math.min(e.L,Math.max(a,b));s+=rect(X(lo),Y(t.y1),X(hi-lo),n(t.y1-t.y0),colored?t.color:'#f4f4f4','#999',3);}rows.push(['Отделка',ctx.finish(raw).name,'По раскладке']);}catch(err){notes.push('Облицовка: '+err.message);}}
 for(const o of w.openings||[]){const a=wallAt(o.at-o.width/2),b=wallAt(o.at+o.width/2),lo=Math.max(0,Math.min(a,b)),hi=Math.min(e.L,Math.max(a,b)),h=num(o.height),sill=num(o.sill);if(hi<=lo)continue;
 const x=X(lo),y=Y(sill+h),ww=X(hi-lo),hh=n(h),isWin=o.kind==='window';s+=rect(x,y,ww,hh,isWin&&colored?'#dce8ed':'#fff','#333',12);if(isWin)s+=line(x+ww/2,y,x+ww/2,y+hh,'#888',8);s+=dim(x,H+170,x+ww,H+170,n(o.width));s+=txt(x+ww/2,y+120,(isWin?'Окно':'Проём')+' '+n(o.height),90);rows.push([isWin?'Окно':'Дверь / проём',n(o.width)+' × '+n(o.height)+' мм','Низ +'+n(sill)+' мм']);}
 // Orthographic envelope only; exact detailed mesh projection is not part of R1.
 const objects=ctx.objects(r).filter(o=>o.poly?.length&&o.height>0).map(o=>{const along=o.poly.map(local),depth=o.poly.map(p=>(p.x-e.p.x)*-e.uz+(p.z-e.p.z)*e.ux);return {...o,lo:Math.max(0,Math.min(...along)),hi:Math.min(e.L,Math.max(...along)),near:Math.min(...depth.map(Math.abs)),far:Math.max(...depth.map(Math.abs))};}).filter(o=>o.hi-o.lo>.015&&o.near<.22).sort((a,b)=>b.far-a.far);
 for(const o of objects){const y=Math.max(0,Y(o.bottom+o.height)),h=Math.min(H,Y(o.bottom))-y;if(h<=0)continue;s+=rect(X(o.lo),y,X(o.hi-o.lo),h,colored?o.color||'#c6b8a5':'#f4f4f4','#777',7);s+=txt(X((o.lo+o.hi)/2),y+Math.min(110,h/2),o.label,75);rows.push([o.label,n(o.hi-o.lo)+' × '+n(o.height)+' мм','Габаритная проекция']);}
 for(const a of ctx.electric.filter(a=>a.wall===w.id&&Number(a.side)===e.side)){const x=X(wallAt(a.at)),y=H-num(a.height),wid=a.orientation==='v'?83:83+71*(a.posts.length-1),hei=a.orientation==='v'?83+71*(a.posts.length-1):83;if(x<0||x>W)continue;s+=rect(x-wid/2,y-hei/2,wid,hei,colored?a.color||'#555':'#fff','#444',7)+line(x,y,x+160,y-120,'#777',5)+txt(x+170,y-130,'Э-'+a.index+' / +'+a.height,80,'start');rows.push(['Э-'+a.index,a.posts.map(p=>p.type).join(' + '),'Высота '+a.height+' мм']);}
 s+=dim(0,-180,W,-180,W)+dim(-220,0,-220,H,H)+txt(0,H+360,'±0.000 · чистый пол (отметки модели)',95,'start');
 return {title:'Развёртка '+e.letter,svg:svg([-430,-400,W+860,H+900],s),rows,notes:['Габариты мебели условные; не производственный чертёж.',...notes]};
}
function plan(ctx,r,mode,colored){
 const p=r.poly,x0=n(Math.min(...p.map(a=>a.x))),x1=n(Math.max(...p.map(a=>a.x))),z0=n(Math.min(...p.map(a=>a.z))),z1=n(Math.max(...p.map(a=>a.z))),rows=[],notes=[];let s=poly(p,'#f8f8f6','#333',14);
 if(mode==='floor'){
  const sets=ctx.floorSets(r);if(!sets.length)notes.push('Покрытие не назначено.');
  for(const f of sets){try{let used=0,cut=0;for(const b of f.boards){const sum=b.parts.reduce((v,p)=>v+area(p),0);used+=sum;if(sum<b.full*.995)cut++;for(const q of b.parts)s+=poly(q,colored?f.color:'#eee','#777',3);}rows.push([f.name,f.boards.length+' шт. / подрезка '+cut,used.toFixed(2)+' м² фактических деталей']);if(f.boards.length>=25000)notes.push('Достигнут лимит генератора раскладки; проверьте полноту.');}catch(e){notes.push(e.message);}}
 }else{
  for(const o of ctx.objects(r)){if(o.poly?.length)s+=poly(o.poly,'none','#c7c7c7',5);}
  if(mode==='ceiling'){const h=edges(r,ctx.walls).map(e=>e.w?.height).filter(Number.isFinite);s+=txt(n(r.center.x),n(r.center.z),h.length?'Высота стен: '+n(Math.min(...h))+'–'+n(Math.max(...h))+' мм':'Высота не задана',100);notes.push('Высота стен не равна автоматически чистовому потолку. Ниши и подвесные уровни R1 не разворачивает.');}
  const fixtures=ctx.fixtures,selected=fixtures.filter(a=>ctx.inside(a.p,r.poly));const tracks=ctx.tracks.filter(t=>ctx.inside(t.a,r.poly)||ctx.inside(t.b,r.poly)||ctx.inside(center([t.a,t.b]),r.poly));
  for(const t of tracks){s+=line(n(t.a.x),n(t.a.z),n(t.b.x),n(t.b.z),'#333',35);rows.push(['ТР-'+t.index,t.profile||'Трек',n(dist(t.a,t.b))+' мм']);}
  if(mode==='electric')for(const e of ctx.electric){if(!e.p||!edges(r,ctx.walls).some(w=>w.w?.id===e.wall&&w.side===Number(e.side)))continue;for(const post of e.posts)for(const ids of post.links||[])for(const id of ids){const l=fixtures.find(x=>x.id===id);if(l&&ctx.inside(l.p,r.poly))s+=line(n(e.p.x),n(e.p.z),n(l.p.x),n(l.p.z),'#438673',9,'55 35');}s+=rect(n(e.p.x)-40,n(e.p.z)-40,80,80,'#537e98','#333',6)+txt(n(e.p.x)+65,n(e.p.z)-55,'Э-'+e.index,85,'start');rows.push(['Э-'+e.index,e.posts.map(p=>p.type).join(' + '),'+'+e.height+' мм']);}
  for(const a of selected){const x=n(a.p.x),z=n(a.p.z);s+=circle(x,z,50,a.enabled===false?'#ddd':'#fff','#333')+txt(x+75,z-70,'С-'+a.index,85,'start');rows.push(['С-'+a.index,a.label,(a.lumen??'—')+' лм · '+(a.kelvin??'—')+' K · '+(a.brightness??100)+'%']);}
  if(mode==='electric')notes.push('Пунктир — логические связи клавиш, не кабельные трассы. Сечения, нагрузки и защита проверяются электриком.');
 }
 for(const e of edges(r,ctx.walls)){const m=center([e.p,e.q]);s+=line(n(e.p.x),n(e.p.z),n(e.q.x),n(e.q.z),'#333',18)+txt(n(m.x)-e.uz*115,n(m.z)+e.ux*115,e.letter,90);}
 s+=dim(x0,z0-180,x1,z0-180,x1-x0)+dim(x0-220,z0,x0-220,z1,z1-z0)+txt(x0,z1+320,'Площадь помещения '+r.area.toFixed(2)+' м²',100,'start');
 return {title:{floor:'Раскладка пола',ceiling:'План потолка',light:'План освещения',electric:'План электрики'}[mode],svg:svg([x0-430,z0-430,x1-x0+860,z1-z0+900],s),rows,notes};
}
const labels={walls:'Стены',floor:'Пол',ceiling:'Потолок',light:'Свет',electric:'Электрика'};
const table=rows=>rows.length?'<table><thead><tr><th>Позиция</th><th>Описание</th><th>Параметры</th></tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<p>Нет назначенных позиций.</p>';
const printCSS='body{font:13px Arial;color:#222;margin:0}section{break-after:page;padding:8mm}section:last-child{break-after:auto}svg{width:100%;height:125mm}table{border-collapse:collapse;width:100%;font-size:11px}td,th{border:1px solid #ccc;padding:4px;text-align:left}tr{break-inside:avoid}h2{font-size:17px}p{font-size:11px}@page{size:A3 landscape;margin:10mm}@media print{button{display:none}}';
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
G.FormaWorkingDrawings={open(api){
 let dlg=document.getElementById('formaDrawingsDialog');if(!dlg){dlg=document.createElement('dialog');dlg.id='formaDrawingsDialog';dlg.className='fd-dialog';document.body.append(dlg);}
 let mode='walls',wall=0,colored=true,roomId=api.selectedRoom(),ctx,room,current;
 dlg.innerHTML='<header class="fd-head"><strong>FORMA · Чертежи</strong><button data-close>← К плану</button></header><div class="fd-bar"><label>Этаж<select data-floor></select></label><label>Помещение<select data-room></select></label><label>Вид<select data-view><option value="color">Цветной</option><option value="tech">Технический</option></select></label></div><nav class="fd-tabs">'+Object.entries(labels).map(([v,n])=>'<button data-tab="'+v+'">'+n+'</button>').join('')+'</nav><nav class="fd-walls"></nav><div class="fd-layout"><main class="fd-paper"></main><aside class="fd-info"></aside></div><footer class="fd-actions"><button data-edit>Изменить в проекте</button><button data-svg>SVG</button><button data-print>Лист · PDF</button><button data-album>Альбом помещения</button></footer>';
 const $=s=>dlg.querySelector(s),floor=$('[data-floor]'),rooms=$('[data-room]'),paper=$('.fd-paper'),info=$('.fd-info'),wallbar=$('.fd-walls');
 function load(){ctx=api.context();floor.replaceChildren(...api.floors().map(f=>new Option(f.name,f.id)));floor.value=ctx.floorId;rooms.replaceChildren(...ctx.rooms.map((r,i)=>new Option(ctx.names[r.key]||'Помещение '+(i+1),r.key)));if(!ctx.rooms.some(r=>r.key===roomId))roomId=ctx.rooms[0]?.key;rooms.value=roomId||'';draw();}
 function draw(){room=ctx.rooms.find(r=>r.key===roomId);for(const b of dlg.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===mode));wallbar.replaceChildren();if(!room){current=null;paper.textContent='Сначала замкните контур помещения на плане.';info.textContent='';return;}const es=edges(room,ctx.walls);wall=Math.max(0,Math.min(wall,es.length-1));if(mode==='walls')for(const e of es){const b=document.createElement('button');b.textContent='Стена '+e.letter;b.setAttribute('aria-pressed',String(e.i===wall));b.onclick=()=>{wall=e.i;draw()};wallbar.append(b);}current=mode==='walls'?elevation(ctx,room,es[wall],colored):plan(ctx,room,mode,colored);paper.innerHTML=current.svg;info.innerHTML='<h3>'+esc(current.title)+'</h3>'+table(current.rows)+current.notes.map(s=>'<p class="fd-note">'+esc(s)+'</p>').join('')+'<p>Размеры в мм. Масштаб при печати подгоняется под лист.</p>';}
 function print(sheets){const w=window.open('','_blank');if(!w){alert('Разрешите всплывающие окна для печати.');return;}const name=ctx.names[room.key]||'Помещение';w.document.write('<!doctype html><meta charset="utf-8"><title>FORMA · '+esc(name)+'</title><style>'+printCSS+'</style><button onclick="window.print()">Печать / Сохранить PDF</button>'+sheets.map((v,i)=>'<section><h2>FORMA / '+esc(ctx.floorName)+' / '+esc(name)+' · '+esc(v.title)+'</h2>'+v.svg+table(v.rows)+v.notes.map(s=>'<p>'+esc(s)+'</p>').join('')+'<p>Лист '+(i+1)+' · Размеры в мм · Масштаб по листу · Требуется проверка перед монтажом</p></section>').join(''));w.document.close();}
 floor.onchange=()=>{api.switchFloor(floor.value);roomId=null;wall=0;load()};rooms.onchange=()=>{roomId=rooms.value;wall=0;draw()};$('[data-view]').onchange=e=>{colored=e.target.value==='color';draw()};for(const b of dlg.querySelectorAll('[data-tab]'))b.onclick=()=>{mode=b.dataset.tab;draw()};
 $('[data-close]').onclick=()=>dlg.close();$('[data-edit]').onclick=()=>{if(!room)return;dlg.close();api.edit(mode,room.key,mode==='walls'?edges(room,ctx.walls)[wall]?.w?.id:null);};$('[data-svg]').onclick=()=>{if(current)download('FORMA-'+mode+'.svg',current.svg,'image/svg+xml;charset=utf-8');};$('[data-print]').onclick=()=>{if(current)print([current]);};$('[data-album]').onclick=()=>{if(room)print([...edges(room,ctx.walls).map(e=>elevation(ctx,room,e,colored)),...['floor','ceiling','light','electric'].map(m=>plan(ctx,room,m,colored))]);};
 load();if(!dlg.open)dlg.showModal();
}};
})(globalThis);
