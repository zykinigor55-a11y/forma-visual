(function(){
 const S=window.SchoolSet; const M=window.VariaBookMath, C=window.VariaPublisherCatalog, R=window.VariaBookRouting, dbName='varia-private-books-v1', store='books';
 let dbp,items=[],selected=null,docp=null,loading=null,task=null,rev=0,objectURL='',ephemeral=false, addRoute=null, pending=null, explicit=null, route='math:1';
 const memoryKey='varia-quick-book-route';
 try{const r=localStorage.getItem(memoryKey);if(R.known(r)||r==='other')route=r}catch{}
 const files=()=>R.candidates(items,route);
 function fields(){
  F('vb-subject').value=route.split(':')[0];F('vb-part').value=route.split(':')[1]||'1';
  F('vb-part').disabled=route==='other'||!S.books[route.split(':')[0]+':2'];
 }
 function routeTo(r){
  if(route!==r){dispose();explicit=null;pending=null;}
  route=r;
  try{localStorage.setItem(memoryKey,route)}catch{}
  selected=items.find(b=>b.setKey===route)||R.resolve(items,route);fields();fill();
 }
 function suggested(r){
  const [id,n]=r.split(':');
  const i=R.groups.findIndex(g=>g.id===id);
  return S.books[r]?.name.replace('.pdf','')|| (i>=0&&C.books[i]?C.bookName(C.books[i],Number(n)):'');
 }
 function startAdd(r=route,name=suggested(r)){
  addRoute=r;
  F('vb-name').value=name;
  F('vb-add').open=true;F('vb-file').focus();
 }
 const F=id=>document.getElementById(id);
 const has=()=>F('vb-wrap');
 function db(){
  if(!dbp)dbp=new Promise((ok,no)=>{
   const q=indexedDB.open(dbName,1);
   q.onupgradeneeded=()=>q.result.createObjectStore(store,{keyPath:'id'});
   q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);
  });
  return dbp;
 }
 async function dbOp(type,fn){
  const d=await db();
  return new Promise((ok,no)=>{
   const t=d.transaction(store,type), q=fn(t.objectStore(store));
   t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error||q.error);t.onabort=()=>no(t.error||Error('aborted'));
  });
 }
 function status(msg,err=false){const e=F('vb-status');if(e){e.textContent=msg;e.classList.toggle('vb-error',err)}}
 function pick(){const s=F('vb-books');if(!s)return;s.replaceChildren();
  const group=files();if(!group.length){s.add(new Option('Файл ещё не подключён',''));s.disabled=true;return}
  s.disabled=false;
  for(const x of group)s.add(new Option(x.name+(x.kind==='photo'?' · фото с. '+x.photoPage:' · PDF'),x.id));
  s.value=selected?.id||group[0].id;
 }
 function dispose(){
  rev++;try{task?.cancel()}catch{}task=null;
  if(loading){loading.destroy().catch(()=>{});loading=null}docp=null
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=''}
 }
 addEventListener('hashchange',()=>{dispose()});
 async function saveBook(b){try{await dbOp('readwrite',s=>s.put(b));return true}catch{ephemeral=true;return false}}
 function fill(keep=false){
  if(!has())return;
  pick();const b=selected;VariaAnswers.setup(route);
  const info=S.books[route],panel=F('vs-book');
  panel.hidden=!info;
  if(info){
   F('vs-cover').src='covers/'+route.replace(':','-')+'.png';
   F('vs-title').textContent=info.name.replace('.pdf','');
   F('vs-meta').textContent=info.total+' листов · '+Math.ceil(info.size/1048576)+' МБ'+(b?.setKey?' · На устройстве':'');
   F('vs-link').href=S.folder+'/'+encodeURIComponent(info.name);
   F('vb-open').textContent=window.VariaIndex.books[route.split(':')[0]]?'Найти ответ':'Открыть страницу';
  }
  F('vs-count').textContent=items.filter(v=>v.setKey).length+' из 14 на устройстве';
  F('vb-pdf-config').hidden=!(b&&b.kind==='pdf'&&!b.setKey);F('vb-connect').hidden=!!b;
  F('vb-remove').hidden=!b;
  if(!keep){delete F('vb-page').dataset.auto;F('vb-page').value=b?.lastPage??b?.photoPage??'';F('vb-task').value=b?.lastTask??'';}
  F('vb-open').disabled=false;
  F('vb-a').value=b?.refPrinted??1;F('vb-b').value=b?.refPdf??1;
  resetPreview();
  if(F('vb-wrap').classList.contains('kid-work')){if(!keep)Kid.refresh(route);status('');return}
  if(!b)status('Можно добавить свой PDF или фото, чтобы сверить условие.');
  else status(ephemeral?'Файл открыт на эту сессию. Браузер не разрешил сохранить его.':'Открыт «'+b.name+'». Файл хранится в этом браузере.');
 }
 function resetPreview(){
  F('va-result').hidden=true;window.VariaHomeworkView?.clear();
  const view=F('vb-view');if(view){view.hidden=true;view.replaceChildren()}
  const out=F('vb-result');if(out)out.textContent='';
 }
 async function loadPDF(item){
  if(!docp){
   const promise=(async()=>{
    const p=await import('./vendor/pdf.min.mjs');
    const data=new Uint8Array(await item.blob.arrayBuffer());
    if(docp!==promise)throw Error('Reader closed');
    p.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',location.href).href;
    const o=n=>new URL('./vendor/'+n+'/',location.href).href;
    loading=p.getDocument({data,isEvalSupported:false,cMapUrl:o('cmaps'),cMapPacked:true,standardFontDataUrl:o('standard_fonts'),wasmUrl:o('wasm')});
    return loading.promise;
   })();
   docp=promise;
   promise.catch(()=>{if(docp===promise){docp=null;loading=null}});
  }
  return docp;
 }
 async function openPage(event){
  event.preventDefault();
  let p=M.int(F('vb-page').value),x=M.exercise(F('vb-task').value);
  if(F('vb-page').dataset.auto==='yes'){F('vb-page').value='';p=null;delete F('vb-page').dataset.auto}
  if(!p&&!F('vb-page').value.trim()&&x&&route.startsWith('russian:')){
   p=S.ruPage(route,x);if(p){F('vb-page').value=p;F('vb-page').dataset.auto='yes';}
  }
  pending=null;resetPreview();status('');
  if((F('vb-task').value.trim()&&!x)||(F('vb-page').value.trim()&&!p)){status('Проверь страницу и номер задания.',true);return}
  const known=VariaAnswers.show(route,p,x);
  const child=F('vb-wrap').classList.contains('kid-work');
  const area=F('va-result'),subject=route.split(':')[0];
  if(subject==='math'&&x&&!area.querySelector('.va-task')){
   area.hidden=false;
   const photo=document.createElement('button');photo.type='button';photo.className='primary va-photo-help';
   photo.textContent='Сфотографировать задание';
   photo.onclick=()=>openDirectPhoto(p,x);area.append(photo);
  }
  if(known&&!p){F('va-result').scrollIntoView({block:'start'});return}
  if(!p||(!x&&route==='other')){status('Введи печатную страницу и номер упражнения, например 73 и 5 (б).',true);return}
  const b=explicit&&(explicit.kind==='pdf'||explicit.photoPage===p)?explicit:R.resolve(items,route,p);
  if(!b&&S.books[route]){
   const info=S.books[route],sheet=S.locate(route,p);
   if(!child||!sheet)status(sheet?'В книге «'+info.name+'» это лист '+sheet+'. Чтобы читать здесь, добавь PDF или ZIP.':route==='math:2'&&p===22?'В этом скане пропущена страница 22. Можно добавить фото.':'Проверь номер страницы.',!sheet);
   const area=F('va-result');area.hidden=false;
   const link=document.createElement('a');link.textContent=sheet?'Открыть книгу в Облаке · лист '+sheet+' ↗':'Открыть книгу в Облаке ↗';
   link.href=F('vs-link').href;link.rel='noopener noreferrer';link.target='_blank';if(!child||!known)area.append(link);else (area.querySelector('.va-ext')||area).append(link);
   pending={route,page:p,number:x||''};F('vb-photo-page').value=p;area.scrollIntoView({block:'start'});return
  }
  if(!b&&known){pending={route,page:p,number:x};F('vb-photo-page').value=p;F('va-result').scrollIntoView({block:'start'});return}
  if(!b){pending={route,page:p,number:x};status('Нет источника для этой страницы. Добавь PDF этой части или фото страницы '+p+'.',true);startAdd();F('vb-photo-page').value=p;return}
  if(b!==selected){dispose();selected=b;fill(true);}
  pending=null;
  const a=M.int(F('vb-a').value),ref=M.int(F('vb-b').value);
  if(b.kind==='pdf'&&(!a||!ref)){status('Проверь, какие номера указаны в привязке PDF.',true);return}
  rev++;const rid=rev;try{task?.cancel()}catch{}task=null;
  resetPreview();VariaAnswers.show(route,p,x);F('vb-open').disabled=true;status('Открываю страницу…');
  try{
   const view=F('vb-view');let leaf,pdfItems=null;
   if(b.kind==='pdf'){
    const d=await loadPDF(b);if(rid!==rev||!has())return;
    if(b.setKey==='math:2'&&p===22){status('В этом PDF после страницы 21 сразу идёт 23. Добавь фото страницы 22.',true);return}
    const n=b.setKey?S.locate(b.setKey,p):M.locate(p,a,ref,d.numPages);
    if(!n){status('По этой привязке в PDF нет страницы '+p+'. В файле '+d.numPages+' стр. Проверь номера.',true);return}
    const p0=await d.getPage(n);if(rid!==rev||!has())return;
    const vp=p0.getViewport({scale:1}), scale=Math.min(2.4,1640/Math.max(vp.width,vp.height));
    const viewport=p0.getViewport({scale});leaf=document.createElement('canvas');
    leaf.setAttribute('role','img');leaf.setAttribute('aria-label','Страница '+p+' из PDF');
    leaf.width=Math.ceil(viewport.width);leaf.height=Math.ceil(viewport.height);
    task=p0.render({canvas:leaf,viewport});
    await task.promise;if(rid!==rev||!has())return;
    try{pdfItems=(await p0.getTextContent()).items}catch{}
    if(rid!==rev||!has())return;
    if(child)status('');else status('Печатная страница '+p+' открыта. В файле это лист '+n+' из '+d.numPages+'.');
    b.refPrinted=a;b.refPdf=ref;
   }else{
    if(objectURL)URL.revokeObjectURL(objectURL);
    objectURL=URL.createObjectURL(b.blob);leaf=new Image();leaf.src=objectURL;leaf.alt='Фото страницы '+p;
    await leaf.decode();if(rid!==rev||!has())return;
    status('Открыто твоё фото страницы '+p+'.');
   }
   F('vb-result').textContent='Страница '+p+(x?' · Упражнение '+x:'');
   if(child||!x||!['math','russian','reading','world','other'].includes(route.split(':')[0])){
    view.replaceChildren(leaf);view.hidden=false;
    if(child&&x&&route.startsWith('math:')&&!F('va-result').querySelector('.va-task')){
     const read=document.createElement('button');read.type='button';read.className='soft';read.textContent='Прочитать задание со страницы';
     read.onclick=()=>{read.remove();window.VariaHomeworkView.show({label:'Страница '+p+' · Упражнение '+x,number:x,pdfItems,leaf,isPhoto:b.kind==='photo',sourceTitle:b.name,subject:'math'});F('vb-tutor').scrollIntoView({block:'start'})};
     view.prepend(read);
    }
    b.lastPage=p;b.lastTask=x||'';saveBook(b);
    (known?F('va-result'):F('vb-result')).scrollIntoView({block:'start'});return;
   }
   function returnButton(){
    const el=document.createElement('button');el.className='soft vb-back-solution';el.type='button';el.textContent='↑ Вернуться к разбору';
    el.onclick=()=>{
     const practice=F('vh-practice'),to=practice&&!practice.hidden?F('vh-all')?.querySelector('summary')||F('vh-use'):F('vh-use');
     if(!to)return;
     const target=to.closest('details')?.hidden?F('vh-use'):to;
     target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});
    };return el;
   }
   view.replaceChildren(returnButton(),leaf,returnButton());view.hidden=false;b.lastPage=p;b.lastTask=x;saveBook(b);
   window.VariaHomeworkView.show({label:'Страница '+p+' · Упражнение '+x,number:x,pdfItems,leaf,isPhoto:b.kind==='photo',sourceTitle:b.name,subject:route.split(':')[0]});
   (known?F('va-result'):F('vh-task-title'))?.scrollIntoView({block:'start'});
  }catch(e){
   if(rid===rev&&has())status(e?.name==='PasswordException'?'Этот PDF защищён паролем. Добавь доступную копию или фото страницы.':'Не удалось прочитать файл. Попробуй другую копию PDF или фото.',true);
  }finally{if(rid===rev&&has())F('vb-open').disabled=false}
 }
 function openDirectPhoto(page,number){
  const area=F('va-result');if(area)area.hidden=true;
  const label=[page?'Страница '+page:'',number?'Задание '+number:''].filter(Boolean).join(' · ')||'Разбор по фото';
  window.VariaHomeworkView.show({label,number,subject:'math',standalonePhoto:true});
  F('vb-tutor').scrollIntoView({block:'nearest'});
  F('vh-file').focus({preventScroll:true});
 }
 window.variaBooksView=async function(child,directPhoto=false){
  if(child)route=child+':'+Kid.part(child);
  const a=document.querySelector('main article');if(!a)return;
  addRoute=null;pending=null;explicit=null;
  a.innerHTML=`<section class="vb" id="vb-wrap"><div class="label">Мой учебник · 4 класс</div><h1>Найди своё задание</h1>
   <p class="muted">Укажи страницу или найди упражнение по русскому языку по номеру.</p>
   
   <form class="vb-card" id="vb-search">
   <div class="vb-fields"><div><label for="vb-subject">Предмет</label><select id="vb-subject">${R.groups.map(g=>`<option value="${g.id}">${g.title}</option>`).join('')}<option value="other">Мои файлы</option></select></div><div><label for="vb-part">Часть</label><select id="vb-part"><option value="1">Часть 1</option><option value="2">Часть 2</option></select></div></div><div class="vb-fields"><div><label for="vb-page">Печатная страница</label><input id="vb-page" inputmode="numeric" required></div><div><label for="vb-task">Номер упражнения</label><input id="vb-task" maxlength="18" placeholder="5 или 5 (б)" required></div></div>
   <div id="vs-book" hidden><img alt="" id="vs-cover"><div><strong id="vs-title"></strong><small id="vs-meta"></small><a target="_blank" rel="noopener noreferrer" id="vs-link">Открыть в Облаке ↗</a></div></div>
   <div id="va-demo"></div><details id="vb-pdf-config"><summary>Если страницы PDF не совпадают</summary><p>Один раз укажи любую известную пару: номер, напечатанный на странице, и номер листа в PDF.</p><div class="vb-fields"><div><label for="vb-a">Напечатано</label><input id="vb-a" inputmode="numeric"></div><div><label for="vb-b">Лист PDF</label><input id="vb-b" inputmode="numeric"></div></div></details>
   <button id="vb-open" type="submit" class="primary">Найти задание</button><button type="button" class="soft" id="vb-connect" hidden>Подключить учебник</button><button type="button" class="soft" id="vb-paste">Ввести условие без файла</button></form>
   <details class="vb-card" id="vs-import"><summary>Учебники 2023 · <span id="vs-count"></span></summary>
   <p>Скачай всю папку одним ZIP или выбери отдельные PDF. VARIA сама определит предмет, часть и нумерацию страниц.</p>
   <a href="${S.folder}" target="_blank" rel="noopener noreferrer">Открыть папку «4 класс» ↗</a>
   <label for="vs-files">Добавить ZIP или несколько PDF</label><input id="vs-files" type="file" multiple accept=".zip,.pdf,application/pdf,application/zip">
   <small>Файлы остаются в этом браузере. Для всего комплекта нужно около 430 МБ свободного места.</small><p role="status" id="vs-progress"></p></details>
   <section hidden id="va-result" class="vb-card" aria-live="polite"></section><p id="vb-status" role="status" aria-live="polite"></p><div id="vb-tutor" hidden></div><h2 id="vb-result"></h2><div id="vb-view" hidden></div>
   <section class="vb-card" aria-label="Учебники на устройстве"><label for="vb-books">Учебник</label>
   <div class="vb-line"><select id="vb-books"></select><button class="soft" type="button" id="vb-remove" hidden>Удалить файл</button></div>
   <details id="vb-add"><summary>Добавить PDF или фото</summary><form id="vb-add-form">
   <label for="vb-name">Название и часть <small>(например: «Математика, часть 1»)</small></label><input id="vb-name" list="vb-editions" maxlength="96" placeholder="Если оставить пустым, возьмём имя файла">
   <datalist id="vb-editions">
   ${C.books.flatMap(b=>b.parts.map((_,i)=>`<option value="${C.bookName(b,i+1)}"></option>`)).join('')}
   </datalist><p class="muted">Подсказки по серии «Школа России». Если издание другое, напиши название с обложки.</p>
   <label for="vb-file">Файл учебника или страницы</label><input type="file" id="vb-file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpeg,.jpg,.png,.webp" required>
   <div id="vb-photo-config" hidden><label for="vb-photo-page">Номер напечатан на фото</label><input id="vb-photo-page" inputmode="numeric" placeholder="Например, 73"></div>
   <button class="soft" type="submit">Добавить учебник</button></form></details></section>
   <details class="vb-card vb-publisher" id="vb-free"><summary>Бесплатные PDF · 4 класс</summary>
   <p class="muted">Школьные сканы. Совпадение с твоим изданием не проверено. Сверь год с обложкой и одно задание. Файлы не загружаются в VARIA автоматически: сохрани подходящий PDF с сайта школы, затем добавь его сюда.</p>
   <div class="vb-publisher-grid">${C.freeSources.map((x,i)=>`<section class="vb-publisher-book"><h2>${C.books[x.book].title} · часть ${x.part}</h2><p>${C.books[x.book].authors} · ${x.year}</p><div class="vb-free-actions"><a class="vb-free-open" href="${x.url}" target="_blank" rel="noopener noreferrer">Открыть PDF ↗</a><button type="button" class="vb-link-file" data-free-index="${i}">Добавить скачанный</button></div></section>`).join('')}</div>
   <p class="muted"><a href="https://endirey3.dagestanschool.ru/?section_id=74" target="_blank" rel="noopener noreferrer">Источник: школьная библиотека</a></p></details>
   <details class="vb-card vb-publisher" id="vb-publisher"><summary>Электронные издания · «Школа России»</summary>
   <p class="muted">Ссылки на «Просвещение». Издатель не выдаёт их в PDF, поэтому они открываются отдельно. Сверь часть и год со своей книгой: номера могут отличаться.</p>
   <div class="vb-publisher-grid">${C.books.map((b,k)=>`<section class="vb-publisher-book"><h2>${b.title}</h2><p>${b.authors}</p><div class="vb-publisher-parts">
   ${b.parts.map((url,i)=>`<div><a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${b.title}, часть ${i+1}, открыть у издателя в новой вкладке">Часть ${i+1} ↗</a><button type="button" class="vb-link-file" data-book="${k}" data-part="${i+1}" aria-label="Добавить свой файл: ${b.title}, часть ${i+1}">Добавить файл</button></div>`).join('')}
   </div></section>`).join('')}</div></details>
   <div class="vb-install" data-varia-install-entry><div><strong>VARIA на главном экране</strong><small>Открывай учебники и уроки с иконки приложения.</small></div><button type="button" class="primary" data-varia-install>Установить VARIA</button></div></section>`;
  if(child)Kid.start(child);
  else {
   const wrap=F('vb-wrap');wrap.querySelector('h1').textContent='Для родителей';
   wrap.querySelector('.label').innerHTML='<a href="#home">‹ Назад к учебникам</a>';
   wrap.querySelector('.muted').textContent='Здесь можно добавить книги, настроить страницы и открыть задание вручную.';
   F('vs-import').open=true;wrap.insertBefore(F('vs-import'),F('vb-search'));
  }
  document.dispatchEvent(new Event('varia-install-refresh'));
  const f=F('vb-file');
  fields();
  F('vb-subject').onchange=()=>{const v=F('vb-subject').value;routeTo(v==='other'?'other':v+':'+(S.books[v+':2']?F('vb-part').value:'1'))};
  F('vb-part').onchange=()=>routeTo(F('vb-subject').value+':'+F('vb-part').value);
  F('vb-connect').onclick=()=>startAdd();
  if(child==='math'){const b=document.createElement('button');b.type='button';b.className='soft kid-photo-direct';b.textContent='Разобрать по фото';b.onclick=()=>openDirectPhoto(M.int(F('vb-page').value),M.exercise(F('vb-task').value));F('vb-search').append(b);}
  F('vb-paste').onclick=()=>{
   dispose();resetPreview();F('vb-open').disabled=false;
   const page=M.int(F('vb-page').value),x=M.exercise(F('vb-task').value);
   const label=[page?'Страница '+page:'',x?'Упражнение '+x:''].filter(Boolean).join(' · ')||'Разбор по условию';
   window.VariaHomeworkView.show({label,number:x,subject:route.split(':')[0]});
   F('vh-text').focus();
  };
  F('vb-add').addEventListener('toggle',()=>{if(F('vb-add').open&&addRoute===null){addRoute=route;if(!F('vb-name').value)F('vb-name').value=suggested(route)}});
  F('vb-search').addEventListener('input',e=>{if(e.target.id==='vb-page')delete F('vb-page').dataset.auto;if(e.target.id==='vb-page'||e.target.id==='vb-task'){pending=null;rev++;task?.cancel();resetPreview();status('');F('vb-open').disabled=false;}});
  F('vb-free').addEventListener('click',e=>{
   const button=e.target.closest('[data-free-index]');
   if(!button)return;
   const source=C.freeSources[Number(button.dataset.freeIndex)];
   if(!source)return;
   const r=R.groups[source.book].id+':'+source.part;routeTo(r);
   startAdd(r,C.bookName(C.books[source.book],source.part)+' · '+source.year);
  });
  F('vb-publisher').addEventListener('click',e=>{
   const button=e.target.closest('.vb-link-file');
   if(!button)return;
   const b=C.books[Number(button.dataset.book)], n=Number(button.dataset.part);
   if(!b||!b.parts[n-1])return;
   const r=R.groups[Number(button.dataset.book)].id+':'+n;routeTo(r);
   startAdd(r,C.bookName(b,n));
  });
  F('vs-files').onchange=async e=>{
   const input=e.target,progress=F('vs-progress'),todo=pending;
   input.disabled=true;let done=0,skips=0,failed=0;
   try{
    for(const file of input.files){
     progress.textContent='Проверяю комплект…';
     for await(const blob of S.unpack(file)){
      const key=await S.match(blob);
      if(!key){skips++;continue}
      const meta=S.books[key],id='school2023-'+key;
      progress.textContent='Добавляю «'+meta.name+'»…';
      const b={id,route:key,setKey:key,name:meta.name,blob,kind:'pdf'};
      if(!await saveBook(b)){failed++;continue}
      items=[b,...items.filter(v=>v.id!==id)];done++;
     }
    }
    progress.textContent=(done?'Добавлено книг: '+done+'.':'Книги из комплекта не добавлены.')+(skips?' Другие PDF добавь через «Добавить PDF или фото».':'')+(failed?' Проверь свободное место. Не сохранено книг: '+failed+'.':'');
   }catch{progress.textContent='Сохранено книг: '+done+'. Не удалось прочитать архив. Распакуй его и выбери сразу все PDF.'}
   finally{input.disabled=false;input.value=''}
   if(has()&&done){
    const page=F('vb-page').value,num=F('vb-task').value;
    dispose();explicit=null;routeTo(route);F('vb-page').value=page;F('vb-task').value=num;
    if(todo&&todo===pending&&todo.route===route&&selected?.setKey)F('vb-search').requestSubmit();
   }
  };
  f.addEventListener('change',()=>F('vb-photo-config').hidden=!f.files?.[0]||/\.pdf$/i.test(f.files[0].name)||f.files[0].type==='application/pdf');
  F('vb-add-form').addEventListener('submit',async e=>{
   e.preventDefault();const file=f.files?.[0];if(!file)return;
   const pdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name);
   if(!pdf&&!/^image\/(jpeg|png|webp)$/.test(file.type)){status('Выбери PDF, JPG, PNG или WebP.',true);return}
   if(file.size>(pdf?110:12)*1024*1024){status(pdf?'Для телефона PDF должен быть до 110 МБ.':'Фото должно быть до 12 МБ.',true);return}
   const n=M.int(F('vb-photo-page').value);
   if(!pdf&&!n){status('Укажи номер, напечатанный на фото страницы.',true);return}
   const key=crypto.randomUUID?.()??String(Date.now())+'-'+Math.random().toString(36).slice(2);
   const setKey=pdf?await S.match(file):null;const r=setKey||addRoute||route;const todo=pending?.route===r?pending:null;
   const b={id:key,route:r,setKey,name:setKey?S.books[r].name:F('vb-name').value.trim()||file.name,blob:file,kind:pdf?'pdf':'photo',photoPage:pdf?null:n,lastPage:pdf?(todo?.page??null):n,lastTask:todo?.number??''};
   await saveBook(b);items=[b,...items];if(!has())return;
   routeTo(r);selected=b;explicit=b;addRoute=null;pending=null;
   F('vb-add-form').reset();F('vb-photo-config').hidden=true;F('vb-add').open=false;fill();
   if(todo&&(pdf||todo.page===n)){F('vb-page').value=todo.page;F('vb-task').value=todo.number;F('vb-search').requestSubmit();}
   else F('vb-page').focus();
  });
  F('vb-books').onchange=e=>{dispose();selected=files().find(b=>b.id===e.target.value)||null;explicit=selected;fill()};
  F('vb-remove').onclick=async()=>{
   if(!selected)return;const b=selected;
   try{await dbOp('readwrite',s=>s.delete(b.id))}catch{if(!ephemeral){status('Не удалось удалить файл из хранилища.',true);return}}
   dispose();items=items.filter(x=>x.id!==b.id);selected=items.find(b=>b.setKey===route)||R.resolve(items,route);explicit=null;fill();
  };
  F('vb-search').addEventListener('submit',openPage);
  try{
   const all=await dbOp('readonly',s=>s.getAll());
   items=[...items,...all.filter(x=>!items.some(y=>y.id===x.id))];
  }catch{ephemeral=true}
  if(!has()||!a.contains(f))return;
  selected=items.find(b=>b.setKey===route)||R.resolve(items,route);fill();
  F('vb-free').open=false;
  if(directPhoto)openDirectPhoto(null,'');
 };
})();
