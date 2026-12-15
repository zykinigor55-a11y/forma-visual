(function(){
const groups=VariaBookRouting.groups;
const get=id=>document.getElementById(id);
const names={reading:'Чтение',world:'Окружающий мир',english:'Английский',russian:'Русский язык'};
const title=g=>names[g.id]||g.title;
function part(id){
 try{return SchoolSet.books[id+':2']&&localStorage.getItem('kid-part-'+id)==='2'?2:1}catch{return 1}
}
function shelf(host){
 host.innerHTML='<h1>Привет, Варя!</h1><p class="kid-prompt">Что сегодня задали?</p><div class="kid-shelf">'+groups.map(g=>'<a href="#books/'+g.id+'"><img alt="" src="covers/'+g.id+'-'+part(g.id)+'.png"><span>'+title(g)+'</span></a>').join('')+'</div><a class="kid-photo-direct soft" href="#photo">Разобрать задачу по фото</a><a class="grown" href="#parents">Для родителей</a>';
}
function start(id){
 const g=groups.find(g=>g.id===id);if(!g)return;
 const wrap=get('vb-wrap'),form=get('vb-search'),p=get('vb-page'),x=get('vb-task');
 wrap.classList.add('kid-work');
 const back=document.createElement('a');back.href='#home';back.textContent='‹  Все учебники';back.className='kid-back';wrap.prepend(back);
 const h=wrap.querySelector('h1');h.textContent=title(g);
 const book=document.createElement('div');book.className='kid-heading';wrap.insertBefore(book,h);book.append(get('vs-cover'),h);
 const tabs=document.createElement('div');tabs.className='kid-parts';tabs.hidden=!SchoolSet.books[id+':2'];tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Часть учебника');
 for(const n of [1,2]){
 const b=document.createElement('button');b.type='button';b.textContent='Часть '+n;
 b.onclick=()=>{const select=get('vb-part');if(select.value===String(n))return;
 select.value=n;select.dispatchEvent(new Event('change'));};
 tabs.append(b);
 }
 form.prepend(tabs);
 const advanced=document.createElement('a');advanced.href='#parents';advanced.textContent='Для родителей';advanced.className='grown';wrap.append(advanced);
 const ru=id==='russian',simple=!VariaIndex.books[id]||id==='world';
 p.parentElement.hidden=ru;x.parentElement.hidden=simple;
 p.parentElement.parentElement.classList.add('kid-numbers');
 p.labels[0].textContent='Страница';x.labels[0].textContent=ru?'Номер упражнения':'Задание';
 form.noValidate=true;
 form.addEventListener('submit',e=>{
 const field=ru?x:p;
 if(!field.value.trim()){
 e.preventDefault();e.stopImmediatePropagation();field.focus();
 get('vb-status').textContent=ru?'Введи номер упражнения.':'Введи страницу из учебника.';get('vb-status').classList.add('vb-error');
 }
 },true);
}
function refresh(route){
 const wrap=get('vb-wrap');if(!wrap?.classList.contains('kid-work'))return;
 const [id,n]=route.split(':');
 try{localStorage.setItem('kid-part-'+id,n)}catch{}
 wrap.querySelectorAll('.kid-parts button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===+n)));
 const p=get('vb-page'),x=get('vb-task');
 p.value='';x.value='';delete p.dataset.auto;
 p.placeholder='Например, '+(id==='math'&&n==='1'?'6':'10');
 x.placeholder=id==='russian'?'Например, 1':'Можно позже';
 get('vb-open').textContent=VariaIndex.books[id]?'Найти задание':'Открыть книгу';
}
window.Kid={shelf,start,refresh,part};
})();
