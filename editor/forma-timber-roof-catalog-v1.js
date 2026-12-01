/* Architectural roof catalog: schematic axonometric previews, separate from engineering geometry. */
(()=>{'use strict';
const types=[
['gable','Двускатная','Два ската, два фронтона.',true],
['hip','Вальмовая','Четыре ската и продольный конёк.',true],
['shed','Односкатная','Одна наклонная плоскость.',true],
['tent','Шатровая','Четыре ската к одной вершине. Для квадратного плана — вальмовая.',false],
['cross','Многощипцовая','Пересекающиеся двускатные объёмы. Собирается на плане.',false],
['crosship','Сложная вальмовая','Соединённые вальмовые объёмы. Собирается на плане.',false],
['halfhip','Полувальмовая','Укороченные торцевые скаты.',false],
['dutch','Датская полувальмовая','Вальма с верхним фронтоном.',false],
['gambrel','Ломаная двускатная','Два уклона на каждом скате.',false],
['mansard','Мансардная четырёхскатная','Четыре ломаных ската.',false],
['saltbox','Асимметричная','Скаты с различной длиной.',false],
['butterfly','Крыша-бабочка','Два ската к внутренней ендове.',false],
['flat','Плоская','Малый уклон для водоотведения.',false],
['barrel','Сводчатая','Криволинейное покрытие.',false],
['saw','Шедовая','Ряд односкатных секций.',false],
['cone','Коническая','Кровля круглого объёма.',false]];
function icon(k){
 let faces=[],add=(p,c)=>faces.push({p,c}),wall='#8c918c',wall2='#616b69',r1='#b5bcb9',r2='#788784',r3='#535f60',line='#3c4848';
 const box=(x,z,w,d,h=1.1)=>{add([[x+w,0,z],[x+w,0,z+d],[x+w,h,z+d],[x+w,h,z]],wall2);add([[x,0,z+d],[x+w,0,z+d],[x+w,h,z+d],[x,h,z+d]],wall);};
 function extrude(x,z,w,d,profile){let p=profile.map(([a,h])=>[x+a*w,h,z]),q=p.map(v=>[v[0],v[1],z+d]);add([[x,0,z+d],[x+w,0,z+d],...q.slice().reverse()],wall);add([[x+w,0,z],[x+w,0,z+d],q.at(-1),p.at(-1)],wall2);for(let i=0;i<p.length-1;i++)add([p[i],p[i+1],q[i+1],q[i]],i%2?r2:r1);}
 function hip(x,z,w,d,mode='hip'){box(x,z,w,d);let A=[x,1.1,z],B=[x+w,1.1,z],C=[x+w,1.1,z+d],D=[x,1.1,z+d],p=[x+w/2,2.45,z+(mode==='tent'?d/2:d*.27)],q=[x+w/2,2.45,z+(mode==='tent'?d/2:d*.73)];if(mode==='halfhip'){let f=[x+w/2,1.8,z+d],g=[x+w*.24,1.8,z+d],h=[x+w*.76,1.8,z+d];add([D,C,h,g],wall);add([A,D,g,q,p],r1);add([B,p,q,h,C],r2);add([g,h,q],r3);add([A,B,p],r2);}else if(mode==='dutch'){let g=[x+w*.27,1.85,z+d*.78],h=[x+w*.73,1.85,z+d*.78];add([D,C,h,g],r3);add([g,h,q],wall);add([A,D,g,q,p],r1);add([B,p,q,h,C],r2);add([A,B,p],r2);}else{add([A,B,p],r2);add([A,p,q,D],r1);add([B,C,q,p],r2);add([D,q,C],r3);}}
 if(k==='hip'||k==='tent'||k==='halfhip'||k==='dutch')hip(0,0,4,k==='tent'?4:5,k);
 else if(k==='cross'||k==='crosship'){
  // Cross-volume preview uses the same roof solver as the editor, if present.
  let rooms=[{x:0,y:0,w:4,h:5,kind:k==='cross'?'gable':'hip',dir:'y',pitch:32,eave:1.1,over:0},{x:2,y:1.3,w:4,h:2.6,kind:k==='cross'?'gable':'hip',dir:'x',pitch:32,eave:1.1,over:0}];box(0,0,4,5);box(4,1.3,2,2.6);
  try{let rr=window.FormaRoofCore.solve(rooms);for(let f of rr.faces){let pts=f.poly.map(([x,z])=>[x,window.FormaRoofCore.val(f.p,x,z),z]);add(pts,f.p[0]>.001?r1:f.p[0]<-.001?r2:r3)}}catch(e){faces=[];hip(0,0,4,5);hip(2,1.3,4,2.6)}
 }else if(k==='mansard'){box(0,0,4,5);let rings=[[[0,1.1,0],[4,1.1,0],[4,1.1,5],[0,1.1,5]],[[.65,2.05,.65],[3.35,2.05,.65],[3.35,2.05,4.35],[.65,2.05,4.35]],[[1.7,2.55,1.7],[2.3,2.55,1.7],[2.3,2.55,3.3],[1.7,2.55,3.3]]];for(let j=0;j<2;j++)for(let i=0;i<4;i++)add([rings[j][i],rings[j][(i+1)%4],rings[j+1][(i+1)%4],rings[j+1][i]],[r2,r2,r3,r1][i]);add(rings[2],r1);}
 else if(k==='cone'){let ring=Array.from({length:16},(_,i)=>[2+2*Math.cos(i*Math.PI/8),1.1,2.5+2*Math.sin(i*Math.PI/8)]);for(let i=0;i<16;i++){let a=ring[i],b=ring[(i+1)%16];add([[a[0],0,a[2]],[b[0],0,b[2]],b,a],i<8?wall:wall2);add([a,b,[2,3.25,2.5]],i<8?r1:r2);}}
 else {let profiles={gable:[[0,1.1],[.5,2.5],[1,1.1]],shed:[[0,1.1],[1,2.6]],gambrel:[[0,1.1],[.22,2.15],[.5,2.65],[.78,2.15],[1,1.1]],saltbox:[[0,.8],[.68,2.6],[1,1.55]],butterfly:[[0,2.1],[.5,1.1],[1,2.1]],flat:[[0,1.2],[1,1.2]],barrel:Array.from({length:13},(_,i)=>[i/12,1.1+1.35*Math.sin(Math.PI*i/12)]),saw:[[0,1.1],[.32,2.3],[.33,1.1],[.65,2.3],[.66,1.1],[1,2.3]]};extrude(0,0,4,5,profiles[k]||profiles.gable)}
 let project=([x,y,z])=>[x*.9-z*.75,-y*1.35+(x*.48+z*.48)],all=faces.flatMap(f=>f.p.map(project)),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,scale=Math.min(108/w,77/h),P=p=>{let [x,y]=project(p);return [(x-x0-w/2)*scale+65,(y-y0-h/2)*scale+46].map(v=>v.toFixed(2)).join(',')};
 faces.sort((a,b)=>a.p.reduce((s,p)=>s+p[0]+p[2],0)/a.p.length-b.p.reduce((s,p)=>s+p[0]+p[2],0)/b.p.length);
 return '<svg viewBox="0 0 130 94" aria-hidden="true"><g stroke="'+line+'" stroke-width=".65" stroke-linejoin="round">'+faces.map(f=>'<polygon points="'+f.p.map(P).join(' ')+'" fill="'+f.c+'"/>').join('')+'</g></svg>';
}
function open(select){let d=document.getElementById('formaRoofCatalog');if(!d){d=document.createElement('dialog');d.id='formaRoofCatalog';d.innerHTML='<div class="dialog-head"><div><h2>Формы кровли</h2><p>Архитектурные аксонометрии · выбирайте доступную форму или изучайте сложные варианты.</p></div><button type="button" data-close>Закрыть</button></div><div class="roof-catalog-grid"></div><p>Сложные объёмы: на плане выберите «Добавить скатный объём», задайте два угла прямоугольника, затем настройте направление и высоту. Проверяйте пересечения и конструктив. Остальные формы пока справочные.</p>';document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close()}
 let grid=d.querySelector('.roof-catalog-grid');grid.replaceChildren();for(let [k,n,desc,ready] of types){let b=document.createElement(ready?'button':'div');b.className='roof-catalog-card';b.innerHTML=icon(k)+'<strong>'+n+'</strong><small>'+desc+'</small><span class="roof-state">'+(ready?'Выбрать форму':k==='cross'||k==='crosship'?'Сборка из объёмов':k==='tent'?'Квадратный план':'Справочная форма')+'</span>';if(ready){b.type='button';b.onclick=()=>{d.close();select(k)}}grid.append(b)}d.showModal()}
window.FormaRoofCatalog={icon,open,types};
})();