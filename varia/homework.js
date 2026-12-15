(function(){
 const M=window.VariaHomework, E=window.VariaHomeworkExtra, Photo=window.VariaPhoto;
 const solve=q=>E.solve(q,M)||M.solve(q);
 const F=id=>document.getElementById(id);
 let ocrScript=null,session=0,lastText=null;
 function downloadScript(){
  if(!ocrScript)ocrScript=new Promise((yes,no)=>{
   if(window.Tesseract){yes();return;}
   const tag=document.createElement('script');tag.src='./vendor/ocr/tesseract.min.js';
   tag.onload=yes;tag.onerror=()=>{ocrScript=null;tag.remove();no(Error('OCR library'))};document.head.append(tag);
  });
  return ocrScript;
 }
 async function ocr(image,progress=()=>{}){
  await downloadScript();
  if(!window.Tesseract||!image)throw Error('Missing input');
  const root=new URL('./vendor/ocr/',location.href);
  let worker,timeout,aborted=false;
  const canvas=document.createElement('canvas'),sw=image.naturalWidth||image.width,sh=image.naturalHeight||image.height;
  if(!sw||!sh)throw Error('Empty image');
  const scale=Math.min(1,1820/Math.max(sw,sh));canvas.width=Math.round(sw*scale);canvas.height=Math.round(sh*scale);
  const c=canvas.getContext('2d',{alpha:false});c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(image,0,0,canvas.width,canvas.height);
  const job=(async()=>{
   worker=await window.Tesseract.createWorker('rus',1,{
    corePath:new URL('tesseract-core-lstm.wasm.js',root).href,
    langPath:root.href.replace(/\/$/,''),
    workerPath:new URL('worker.min.js',root).href,workerBlobURL:false,legacyCore:false,legacyLang:false,
    logger:m=>{if(m?.status==='recognizing text'&&!aborted)progress(m.progress)}
   });
   if(aborted){await worker.terminate();throw Error('Timed out');}
   await worker.setParameters({tessedit_pageseg_mode:3,preserve_interword_spaces:'0'});
   const ran=await worker.recognize(canvas);
   return {text:ran.data.text||'',confidence:ran.data.confidence||0};
  })();
  try{
   return await Promise.race([job,new Promise((_,no)=>{timeout=setTimeout(()=>{aborted=true;no(Error('Timeout'));},44000);})]);
  }finally{clearTimeout(timeout);if(worker)await worker.terminate().catch(()=>{});}
 }
 function clear(){session++;lastText=null;const host=F('vb-tutor');if(host){host.hidden=true;host.replaceChildren()}}
 function show({label,number,pdfItems,leaf,isPhoto,sourceTitle='',subject='other',standalonePhoto=false}){
  const host=F('vb-tutor');if(!host)return;
  host.hidden=false;const id=++session;lastText=null;
  const live=()=>id===session&&host.isConnected;
  host.innerHTML=`<section class="vb-card vh-exercise"><div class="label">Упражнение из учебника</div><h2 id="vh-task-title"></h2>
   <p id="vh-note" class="muted" role="status" aria-live="polite"></p><button type="button" class="soft" id="vh-original">Сверить с оригиналом страницы</button>
   <div id="vh-direct" hidden><label class="vh-camera primary" for="vh-file">Выбрать или сделать фото</label>
   <input id="vh-file" type="file" accept="image/jpeg,image/png,image/webp,.jpeg,.jpg,.png,.webp" capture="environment">
   <p class="muted">Сфотографируй одно задание целиком. Фото остаётся на устройстве.</p></div>
   <label for="vh-text">Условие задания</label><textarea id="vh-text" rows="3" maxlength="1800" placeholder="Если VARIA не найдёт номер на странице, вставь сюда условие."></textarea>
   <div class="vh-row"><button type="button" class="primary" id="vh-use">Подтвердить условие</button><button type="button" class="soft" id="vh-photo">Распознать текст страницы</button></div>
   </section><section class="vb-card vh-practice" id="vh-practice" hidden aria-labelledby="vh-practice-title">
   <h2 id="vh-practice-title">Разбор задания</h2><p id="vh-feedback" class="muted" role="status" aria-live="polite">Начни сам или открой первую подсказку.</p>
   <div class="vh-row"><button class="soft" id="vh-hint" type="button">Дай подсказку</button></div><div id="vh-hints"></div>
   <form id="vh-try"><label for="vh-answer">Твой ответ</label><div class="vh-row"><input id="vh-answer" inputmode="decimal" autocomplete="off" placeholder="Введи число" required><button class="soft" type="submit">Проверь мой ответ</button></div></form>
   <details id="vh-all"><summary>Покажи решение</summary><ol id="vh-steps"></ol><div id="vh-diagram" hidden></div><p id="vh-result"></p></details>
   <div id="vh-transfer" hidden><label for="vh-prompt">Запрос для разбора</label><textarea id="vh-prompt" rows="4" readonly></textarea><div class="vh-row"><button type="button" class="soft" id="vh-copy">Скопировать запрос</button></div><p class="muted" id="vh-copied" role="status">Ничего не отправляется автоматически. Для вопросов по рассказу может понадобиться отрывок.</p></div>
   </section>`;
  const sel=id=>host.querySelector('#'+id),note=sel('vh-note'),ta=sel('vh-text'),ocrBtn=sel('vh-photo');
  sel('vh-task-title').textContent=label;
  const original=sel('vh-original');original.hidden=!leaf;
  original.onclick=()=>{
   const to=F('vb-view')?.querySelector('button');to?.focus({preventScroll:true});to?.scrollIntoView({block:'start'});
  };
  ocrBtn.hidden=!leaf;
  const practice=sel('vh-practice'),feedback=sel('vh-feedback'),all=sel('vh-all'),answer=sel('vh-answer'),checkform=sel('vh-try'),hints=sel('vh-hints'),hint=sel('vh-hint');
  const transfer=sel('vh-transfer'), prompt=sel('vh-prompt');
  sel('vh-copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(prompt.value);sel('vh-copied').textContent='Запрос скопирован. Вставь его в чат.';}
   catch{prompt.focus();prompt.select();sel('vh-copied').textContent='Текст выделен. Скопируй его через меню устройства.';}
  };
  let solution=null,idx=0,celebrated=false;
  function setText(result,fromOCR){
   if(!live())return;
   if(result.status==='found'||result.status==='subpart'){
    if(ta.value.trim()&&ta.value!==lastText){note.textContent='Условие уже введено вручную: VARIA его не заменит.';return;}
    lastText=result.text.slice(0,1800);ta.value=lastText;practice.hidden=true;
    note.textContent=result.status==='subpart'
     ? 'Я нашёл номер, но не распознал нужный подпункт. Оставь в поле только нужную часть.'
     : fromOCR?'Текст прочитан с изображения. Сверь цифры, знаки и единицы с оригиналом, затем подтверди.'
     : 'Условие взято из текста PDF. Можно сверить его с оригиналом.';
    if(!fromOCR&&result.status==='found'&&(subject==='math'||subject==='other')&&solve(lastText))present(lastText,false);
   }else note.textContent=result.status==='ambiguous'?'На странице нашлось несколько совпадений. Вставь сюда нужное условие.':'На открытой странице не удалось уверенно найти этот номер. Проверь страницу или вставь условие вручную.';
  }
  async function recognize(){
   ocrBtn.disabled=true;note.textContent='Читаю изображение на этом устройстве…';
   try{
    const b=await ocr(leaf,p=>{if(live())note.textContent='Читаю изображение… '+Math.round(p*100)+'%';});
    if(!live())return;
    if(!b.text.trim()||b.confidence<42){note.textContent='Не удалось уверенно прочитать фото. Попробуй более чёткий снимок или вставь условие.';return;}
    setText(M.pick(b.text,number),true);
   }catch{if(live())note.textContent='Не удалось прочитать изображение. Введи условие вручную.';}
   finally{if(live())ocrBtn.disabled=false;}
  }
  ocrBtn.onclick=recognize;
  if(standalonePhoto){
   const input=sel('vh-file');sel('vh-direct').hidden=false;
   note.textContent='Можно сделать фото или ввести условие вручную.';
   let revision=0;
   input.addEventListener('change',async()=>{
    const file=input.files[0];if(!file)return;
    const my=++revision,current=ta.value;practice.hidden=true;solution=null;
    const active=()=>live()&&my===revision;
    if(file.size>16*1024*1024||!(/^image\/(jpeg|png|webp)$/.test(file.type)||(!file.type&&/\.(jpe?g|png|webp)$/i.test(file.name)))){
     note.textContent='Выбери фото JPG, PNG или WebP до 16 МБ.';input.value='';return;
    }
    const url=URL.createObjectURL(file);
    try{
     const img=new Image();img.src=url;await img.decode();
     if(!active())return;
     if(img.naturalWidth*img.naturalHeight>32000000){note.textContent='Снимок слишком большой. Обрежь его до одного упражнения.';return;}
     note.textContent='Читаю фото на этом устройстве…';
     const found=await ocr(img,p=>{if(active())note.textContent='Читаю фото… '+Math.round(p*100)+'%';});
     if(!active())return;
     const r=Photo.review(found.text,found.confidence,number);
     if(r.status!=='confirm'){
      note.textContent={multiple:'На фото несколько упражнений. Сфотографируй только нужное.',mismatch:'На фото распознан другой номер. Проверь задание или введи условие вручную.',unreadable:'Фото не удалось уверенно прочитать. Попробуй более чёткий снимок или введи условие.'}[r.status];return;
     }
     if(ta.value!==current||ta.value.trim()&&ta.value!==lastText){note.textContent='Твой текст сохранён. Чтобы распознать заново, очисти поле.';return;}
     ta.value=lastText=r.text;note.textContent='Сверь текст, числа и знаки с фото. Затем нажми «Подтвердить условие».';
     ta.focus({preventScroll:true});
    }catch{if(active())note.textContent='Фото не прочиталось. Попробуй новый снимок или введи условие.';}
    finally{URL.revokeObjectURL(url);if(active())input.value='';}
   });
  }
  ta.oninput=()=>{practice.hidden=true;solution=null};
  function drawSegment(d){
   const el=sel('vh-diagram');el.replaceChildren();el.hidden=!d;
   if(!d)return;
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
   const number=x=>String(+Number(x).toFixed(8)).replace('.',',');
   svg.setAttribute('viewBox','0 0 360 65');svg.setAttribute('role','img');
   svg.setAttribute('aria-label','Отрезок '+number(d.length)+' '+d.unit+', поделён на '+d.count+' частей');
   function place(type,attrs,content){
    const it=document.createElementNS(ns,type);for(const [k,v] of Object.entries(attrs))it.setAttribute(k,v);
    if(content)it.textContent=content;svg.append(it);
   }
   const dx=322/d.count;
   place('rect',{x:19,y:27,width:dx,height:13,rx:2,fill:'#eee0fb'});
   place('line',{x1:19,x2:341,y1:34,y2:34,stroke:'#6f4a8f','stroke-width':3});
   for(let i=0;i<=d.count;i++){const x=19+i*dx;place('line',{x1:x,x2:x,y1:25,y2:43,stroke:'#513672','stroke-width':2});}
   place('text',{x:180,y:16,'text-anchor':'middle',fill:'#4e3964','font-size':14},'Весь отрезок: '+number(d.length)+' '+d.unit);
   const p=document.createElement('p');p.className='muted';p.textContent=d.count+' равных частей · '+number(d.piece)+' '+d.unit+' каждая · схема не в масштабе';
   el.append(svg,p);
  }
  function present(q,scroll){
   solution=(subject==='math'||subject==='other')?solve(standalonePhoto?Photo.solverText(q):q):null;idx=0;hints.replaceChildren();sel('vh-steps').replaceChildren();all.open=false;answer.value='';
   practice.hidden=false;
   for(const e of [hint,checkform,all])e.hidden=!solution;
   hint.disabled=false;hint.textContent='Дай подсказку';
   feedback.textContent=solution?'Начни сам или открой первую подсказку.':'VARIA не смогла надёжно разобрать это условие. Проверь распознавание; если на странице несколько задач, оставь одну. Ответ наугад не показываю.';
   drawSegment(solution?.diagram);
   transfer.hidden=!!solution;
   if(!solution)prompt.value=['Помоги разобрать это задание для 4 класса.',sourceTitle,label,'Сначала дай одну подсказку. Затем отдельно покажи полное решение. Если не хватает фрагмента текста или картинки, попроси их, не угадывай.','','Условие:',q].filter((x,i)=>x||i===4).join('\n');
   if(solution){
    const multi=Array.isArray(solution.answers),rem=Number.isInteger(solution.remainder);
    answer.inputMode=multi||rem?'text':'decimal';
    answer.placeholder=solution.diagram?'Число частей; длина части':multi?'Ответы через ;':rem?'Например, 7 ост. 2':'Введи число';
    for(const text of solution.steps){const li=document.createElement('li');li.textContent=text;sel('vh-steps').append(li);}
    const printed=solution.answerText??(String(+solution.value.toFixed(8)).replace('.',',')+(solution.unit?' '+solution.unit:''));
    sel('vh-result').textContent='Ответ: '+printed+(printed.endsWith('.')?'':'.');
   }
   if(scroll)practice.scrollIntoView({block:'nearest'});
  }
  sel('vh-use').onclick=()=>{
   const q=ta.value.trim();if(!q){note.textContent='Сначала вставь условие или распознай страницу.';ta.focus();return;}
   present(q,true);
  };
  hint.onclick=()=>{
   if(!solution||idx>=solution.hints.length)return;
   const box=document.createElement('p');box.className='vh-hint';box.textContent=solution.hints[idx++];hints.append(box);
   hint.textContent=idx>=solution.hints.length?'Все подсказки показаны':'Следующая подсказка';
   hint.disabled=idx>=solution.hints.length;
  };
  checkform.onsubmit=e=>{
   e.preventDefault();if(!solution)return;
   const correct=E.check(answer.value,solution,M);
   feedback.textContent=correct?'Верно! Решение целиком можно открыть для сверки.':'Пока не совпало. Проверь действия, число и единицу или возьми подсказку.';
   if(correct&&!celebrated){celebrated=true;window.variaCelebratePets?.(practice,{finished:true,correct:true});}
  };
  const pageText=M.pdfText(pdfItems);
  if(standalonePhoto)return;
  if(!leaf){note.textContent='Вставь точное условие. VARIA не будет подставлять другое задание по номеру.';return;}
  if(isPhoto||pageText.trim().length<5)recognize();else setText(M.pick(pageText,number),false);
 }
 window.VariaHomeworkView={show,clear,ocr};
})();
