(function(){
const F=id=>document.getElementById(id);
function add(host,tag,text,cls){
 const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=text;host.append(e);return e;
}
function link(host,title,url){
 const a=add(host,'a',title);a.href=url;a.rel='noopener noreferrer';a.target='_blank';
}
function fold(host,title,text){
 const d=add(host,'details','');add(d,'summary',title);add(d,'p',text);
}
function exercise(host,[title,hint,steps,values]){
 const box=add(host,'section','','va-task');
 add(box,'strong',title);
 fold(box,'Дай подсказку',hint);
 if(values){
 const form=add(box,'form','','va-check');
 const inputs=values.map((v,i)=>{
 const field=add(form,'input','');field.placeholder=values.length===1?'Мой ответ':'№ '+(i+1);field.inputMode='decimal';field.setAttribute('aria-label','Число '+(i+1));field.required=true;return field});
 const b=add(form,'button','Проверь мой ответ','soft');b.type='submit';
 const msg=add(box,'div','');msg.setAttribute('role','status');
 form.oninput=e=>{msg.textContent='';e.target.removeAttribute('aria-invalid')};
 form.onsubmit=e=>{e.preventDefault();let wrong=[];
 inputs.forEach((f,i)=>{const a=f.value.trim().replace(/(\d)\s+(?=\d{3}\b)/g,'$1').replace(',','.');
 const ok=/^-?\d+(\.\d+)?$/.test(a)&&Number(a)===values[i];f.setAttribute('aria-invalid',String(!ok));if(!ok)wrong.push(i+1)});
 msg.textContent=!wrong.length?'Верно!':values.length===1?'Попробуй ещё раз. Загляни в подсказку.':'Проверь ответы № '+wrong.join(', ');};
 }
 fold(box,'Покажи решение',steps);
}
function cards(route,p){
 const rows={...VariaCards[route+':'+p]};
 if(route==='math:1')for(const [n,list] of Object.entries(VariaExamples[p]||{})){
 const r=list.map(q=>VariaHomework.solve(q));
 rows[n]=[list.map(q=>q.replace(/[+×:-]/g,m=>' '+m+' ')).join('\n'),'Для первого примера. '+r[0].hints.join(' '),r.map((v,i)=>list[i]+' = '+v.value+'\n'+v.steps.join('\n')).join('\n\n'),r.map(v=>v.value)];
 }
 return rows;
}
function jump(route,p,n){
 F('vb-page').value=p;F('vb-task').value=n;F('vb-search').requestSubmit();
}
function setup(route){
 const id=route.split(':')[0],ru=id==='russian',custom=id==='other';
 F('vb-page').required=!ru;F('vb-task').required=custom;
 F('vb-task').inputMode='numeric';
 F('vb-task').placeholder=ru?'Например, 1':'Необязательно';
 F('vb-page').placeholder=ru?'Если известна':'Номер страницы';
 F('vb-open').textContent=custom?'Открыть задание':'Найти ответ';
 const el=F('va-demo');el.replaceChildren();el.hidden=custom;if(custom)return;
 add(el,'small',VariaBookRouting.groups.find(g=>g.id===id).authors+' · Часть '+route.split(':')[1]);
 const all=Object.keys(VariaCards).filter(k=>k.startsWith(route+':')).map(k=>+k.split(':')[2]);
 if(route==='math:1')all.push(...Object.keys(VariaExamples).map(Number).filter(n=>Object.keys(VariaExamples[n]).length));
 if(!all.length)return;
 const d=add(el,'details','');add(d,'summary','Разборы в VARIA');const wrap=add(d,'div','','va-picks');
 for(const p of [...new Set(all)].sort((a,b)=>a-b)){
 const btn=add(wrap,'button','с. '+p,'soft');btn.type='button';btn.onclick=()=>{d.open=false;jump(route,p,ru?'1':'')};
 }
}
function show(route,p,x){
 const host=F('va-result');host.replaceChildren();host.hidden=true;
 const hit=VariaIndex.lookup(route,p,x);if(!hit)return false;
 const {n,ru,url,base,found,near}=hit;
 if(ru&&!p&&n===1&&route==='russian:1')p=6;
 host.hidden=false;
 const group=VariaBookRouting.groups.find(g=>g.id===route.split(':')[0]);
 const child=F('vb-wrap').classList.contains('kid-work');
 if(!child)add(host,'small',group.authors+' · Часть '+route.split(':')[1]);
 add(host,'h2',[p?'Страница '+p:'',x?'№ '+x:''].filter(Boolean).join(' · '));
 const rows=cards(route,p),keys=Object.keys(rows),exact=rows[x||''];
 if((!child||!exact)&&keys.length&&!ru&&keys[0]!==''){
 const wrap=add(host,'div','','va-picks');
 for(const key of keys){
 const btn=add(wrap,'button','№ '+key,key===x?'primary':'soft');btn.type='button';btn.onclick=()=>jump(route,p,key);
 }
 }
 if(exact){
 if(!child)add(host,'small',route==='math:1'?'Сверь примеры с заданием в книге. Здесь могут быть разобраны не все пункты.':'Сверь задание со своим изданием.');
 exercise(host,exact);
 }else add(host,'p',!x&&keys.length?'Выбери номер выше.':found?'Пока нет разбора. Сверь задание с учебником.':'Проверь номер и часть учебника.');
 const ext=add(host,child?'details':'section','','va-ext');
 if(child){
  add(ext,'summary','Другие материалы');
  if(!exact&&found&&(x||!keys.length))link(ext,'Открыть ответ на ГДЗ.ру ↗',url);
 }
 const source={"russian:1:6":"https://pomogalka.me/4-klass/russkij-yazyk/kanakina/uprazhnenie-h1-1/","world:1:10":"https://gdzking.ru/4-class/okr-mir/uchebnik-pleshakov/ch-1-str-10","reading:1:30":"https://budu5.com/gdztask/view/86874","math:1:80":"https://gdzfgos.ru/matematika/4-klass/moro-uchebnik-fgos-4/moro-4-chast-1-stranica-80","math:2:10":"https://obrazavr.ru/gdz/matematika-4-klass-moro/chast-2/str-10/"}[route+':'+p];
 if(exact&&source&&route!=='math:1')link(ext,'Сверить с источником задания ↗',source);
 if(!exact&&rows['']){const b=add(ext,'button','Разбор всей страницы','soft');b.type='button';b.onclick=()=>jump(route,p,'');}
 if(found&&(!child||exact||(!x&&keys.length)))link(ext,(ru?'Упражнение '+n:'Ответы на стр. '+n)+' на ГДЗ.ру ↗',url);
 if(route==='math:1'&&keys.length)link(ext,'Сверить с разбором ФГОС 2024 ↗','https://gdzfgos.ru/matematika/4-klass/moro-uchebnik-fgos-4/moro-4-chast-1-stranica-'+p);
 if(!found){add(ext,'small','Ближайшие в указателе');const wrap=add(ext,'div','','va-picks');for(const k of near)link(wrap,(ru?'№ ':'с. ')+k,VariaIndex.lookup(route,k,k).url)}
 link(ext,'Оглавление решебника ↗',base);
 add(ext,'small',ru?'Внешний сайт ищет по номеру упражнения. Проверь страницу и текст задания.':'Внешний сайт откроет всю страницу. Номера заданий в разных изданиях могут отличаться.');
 return true;
}
window.VariaAnswers={setup,show,cards};
})();
