const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[n]+'</svg>',article=$('article'),key='varia-6-progress'
let data={done:{},errors:{},tests:[],sound:false},page,ids,pos,score,checked,attempts,hint,practice=false,speechId=0,audio
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{$('#note').textContent='Браузер заблокировал сохранение прогресса.'}}
const list=i=>[0,1,2,3].map(k=>4*i+k),count=i=>list(i).filter(k=>data.done[k]).length,errors=()=>Object.keys(data.errors).map(Number),done=()=>Object.keys(data.done).length
const order=()=>subjects.map((s,i)=>i).sort((a,b)=>count(a)-count(b)||a-b)
const shuffle=a=>{a=[...a];for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function hush(){speechId++;talking=false;window.speechSynthesis?.cancel();audio?.pause();audio=null;draw()}
function speak(text,resource){
 hush();if(!data.sound)return
 let id=speechId;$('#note').textContent=''
 function start(){if(id===speechId){talking=true;syllable=performance.now();wake()}}
 function stop(){if(id===speechId){talking=false;draw()}}
 function local(){
 if(id!==speechId)return
 let voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^ru/i.test(v.lang))
 if(!voice){$('#note').textContent='Русский голос устройства недоступен. Подсказка останется на экране.';return}
 let u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';u.voice=voice;u.rate=.93;u.onstart=start;u.onboundary=()=>syllable=performance.now();u.onend=u.onerror=stop;speechSynthesis.speak(u)}
 if(resource){audio=new Audio(resource);audio.onplaying=start;audio.onended=stop;audio.play().catch(local)}else local()
}
window.speechSynthesis?.getVoices()
function sound(){ $('#voice').setAttribute('aria-label',data.sound?'Отключить голос':'Включить голос'); $('#voice').innerHTML=icon(data.sound?'volume-2':'volume-x')+(data.sound?'Голос включён':'Тихий режим');$('#voice').setAttribute('aria-pressed',data.sound)}
$('#voice').onclick=()=>{hush();data.sound=!data.sound;save();sound();$('#note').textContent=data.sound?'Яша озвучит подсказку только по просьбе.':''}
$('#time').onclick=()=>{lit=lit==='auto'?(new Date().getHours()<7||new Date().getHours()>=19?'day':'night'):lit==='day'?'night':'day';$('#time').innerHTML=icon(lit==='day'?'sun':'moon');draw()}
$('#time').innerHTML=icon('sun')
$('#cat').onclick=()=>play(mode==='lesson'?1:4,page==='studio')
$('#dog').onclick=()=>play(mode==='lesson'?8:11,page==='studio')
$('#break').onclick=()=>{hush();if(mode==='play')changeState('home');else{mode='play';play(182)}breakLabel()}
function breakLabel(){$('#break').innerHTML=icon(mode==='play'?'house':'coffee')+(mode==='play'?'К занятиям':'Перемена')}
const label=(s,i='sparkles')=>'<div class="label">'+icon(i)+s+'</div>',btn=(s,fn,cl='')=>'<button class="'+cl+'" onclick="'+fn+'">'+s+'</button>'
function tile(name,desc,ic,fn){return btn('<span class="badge">'+icon(ic)+'</span><span>'+name+'<small>'+desc+'</small></span>'+icon('chevron-right'),fn,'tile')}
function subject(i){let [s,ic,,desc]=subjects[i];return tile(s,desc+' · '+count(i)+' из 4',ic,'lesson('+i+')')}
function nav(){
 $('nav').innerHTML=[['home','Главная','house'],['subjects','Предметы','book-open'],['progress','Прогресс','chart-no-axes-column'],['pets','Питомцы','paw-print']].map(([k,s,i])=>'<a class="'+(k===page?'active':'')+'" href="#'+k+'">'+icon(i)+s+'</a>').join('')
}
function go(k){if(location.hash==='#'+k)route();else location.hash=k}
function route(){
 hush();page=location.hash.slice(1)||'home';if(!['home','progress','subjects','pets','studio','sources','lesson'].includes(page)||page==='lesson'&&!ids)page='home'
 loop=false;nextClip=-1;speed=1;manual=false;paused=false;$('#note').textContent=''
 document.body.className=['lesson','studio'].includes(page)?'compact':['progress','subjects','sources'].includes(page)?'catalog':''
 $('.companions').style.display=['studio','lesson'].includes(page)?'none':''
 nav();changeState(page==='lesson'?'lesson':page==='pets'?'play':'home');breakLabel();scrollTo(0,0)
 let n=order()[0],e=errors().length,a=article
 if(page==='home'){
 a.innerHTML=label('Академия открытий · 4 класс')+'<h1>Привет, Варя!</h1><p class="muted">Яша и Мафин уже ждут тебя на уроке.</p><section class="feature"><div class="row"><b>'+(e?'Закрепим сложное':done()===40?'Повторение':'План на сегодня')+'</b><small>'+icon('clock-3')+' 5 мин</small></div><h2>'+(e?'Работа над ошибками':subjects[n][0])+'</h2><p>'+(e?'Заданий для повторения — '+e:subjects[n][3])+'</p><div class="row"><small>Освоено заданий</small><b>'+done()+' / 40</b></div><progress max="40" value="'+done()+'"></progress>'+btn((e?'Разобрать ошибки':done()?'Продолжить':'Начать урок')+icon('arrow-right'),e?'start(errors())':'lesson('+n+')','primary full')+'</section><div class="row"><h2>Дальше по плану</h2><a href="#subjects">Все предметы '+icon('chevron-right')+'</a></div>'+order().slice(e?0:1,e?2:3).map(subject).join('')
 }else if(page==='subjects')a.innerHTML=label('4 класс','graduation-cap')+'<h1>Предметы</h1>'+subjects.map((_,i)=>subject(i)).join('')
 else if(page==='progress')a.innerHTML=label('Мои результаты','trophy')+'<h1>Освоено '+done()+' из 40</h1><progress value="'+done()+'" max="40"></progress>'+ (e?tile('Работа над ошибками',e+' для повторения','rotate-ccw','start(errors())'):'<p>Заданий с ошибками пока нет.</p>')+(done()?tile('Повторить пройденное','Сначала самые давние задания','book-marked','review()'):'')+tile('Контрольная','10 вопросов без подсказок','list-checks','test()')+'<h2>История контрольных</h2>'+(data.tests.map(t=>'<p>'+t.date+' · '+t.score+' из 10</p>').join('')||'Пока пусто')+'<h2>По предметам</h2>'+subjects.map((_,i)=>subject(i)).join('')+'<p class="muted">Результаты хранятся только в этом браузере.</p>'
 else if(page==='pets'){a.innerHTML=label('Перемена','paw-print')+'<h1>Яша и Мафин</h1><p>Коснись питомца в комнате или выбери игру.</p>'+tile('Покатить мяч','Кто заметит первым?','orbit','play(182)')+tile('Дай лапу, Мафин!','Поздоровайся со шпицем','paw-print','play(11)')+tile('Поймать бабочку','Яша и Мафин','sparkles','play(201)')+tile('Погоня за мышкой','Бег и прыжки','footprints','play(232)')+tile('Ещё одна игра','Случайная сцена','paw-print','choose()')+tile('Тихий час','Отдыхаем вместе','moon','changeState(&quot;sleep&quot;)')+tile('Разбудить друзей','Вернуться к игре','sun','changeState(&quot;play&quot;)');play(182)}
 else if(page==='sources')a.innerHTML='<h1>Материалы</h1><p>Задания составлены для VARIA. Темы для 4 класса можно сверить с федеральными рабочими программами ЕДСОО. Ниже — программы в PDF.</p>'+subjects.map(([s,,p],i)=>'<a class="tile" rel="noreferrer" target="_blank" href="https://edsoo.ru/wp-content/uploads/2025/07/2025_noo_frp_'+p+'_'+(i===9?'4':i===4?'2-4':'1-4')+'.pdf">'+s+icon('arrow-right')+'</a>').join('')
 else if(page==='studio')studio()
 else question()
}
function lesson(i){let left=list(i).filter(k=>!data.done[k]);start(left.length?left:list(i))}
function review(){start(Object.keys(data.done).map(Number).sort((a,b)=>data.done[a]-data.done[b]).slice(0,5))}
function test(){start(subjects.map((_,i)=>shuffle(list(i))[0]),true)}
function start(q,exam=false){ids=q;pos=score=0;practice=exam;go('lesson')}
function question(){
 hush();checked=false;attempts=hint=0
 let k=ids[pos],q=bank[k],s=subjects[Math.floor(k/4)]
 article.innerHTML='<div class="row"><b>'+s[0]+'</b>'+btn('Выйти',"go(&quot;home&quot;)")+'</div><progress value="'+(pos+1)+'" max="'+ids.length+'"></progress>'+label((practice?'Контрольная':'Задание')+' '+(pos+1)+' из '+ids.length,'book-open')+'<h1 class="question">'+q[0]+'</h1><section id="choices">'+shuffle([1,2,3]).map(i=>btn(q[i],'answer('+i+',this)','answer')).join('')+'</section><div role="status" id="feedback"></div><div id="next"></div>'+(practice?'':'<div class="wrap controls">'+btn(icon('lightbulb')+'Подсказка','help()','soft')+btn('Объясни правило','help(3)')+btn('Спросить Яшу','ask()')+'</div><div id="explain" aria-live="polite"></div><div id="ask"></div>')
 scrollTo(0,0)
}
function answer(i,b){
 if(checked)return
 hush();let k=ids[pos],ok=i===1
 if(!ok){attempts++;data.errors[k]=true;delete data.done[k];save()}
 if(!practice){b.classList.add(ok?'right':'wrong');b.disabled=true
 if(!ok){$('#feedback').textContent='Пока не получилось. Попробуй ещё или попроси подсказку.';play(1);return}}
 if(ok){if(!attempts){score++;data.done[k]=Date.now();delete data.errors[k]}save()}
 checked=true;document.querySelectorAll('#choices button').forEach(el=>el.disabled=true)
 $('#feedback').textContent=practice?'Ответ принят.':attempts?'Получилось! Повторим это задание позже.':'Верно! Отличная работа.'
 if(!practice)play(9)
 $('#next').innerHTML=btn((pos===ids.length-1?'Завершить':'Дальше')+icon('arrow-right'),'advance()','primary full')
}
function advance(){
 if(++pos<ids.length)return question()
 hush();if(practice){data.tests.unshift({date:new Date().toLocaleDateString('ru'),score});save()}
 mode='home';play(179);article.innerHTML=label('Результат','trophy')+'<h1>'+(practice?'Контрольная завершена':'Урок завершён!')+'</h1><p>С первой попытки — '+score+' из '+ids.length+'.</p>'+btn('К моему плану',"go(&quot;home&quot;)",'primary full')+(errors().length?tile('Поработать над ошибками','Осталось заданий — '+errors().length,'rotate-ccw','start(errors())'):'');scrollTo(0,0)
}
function help(level){
 if(!level)level=hint=Math.min(2,hint+1);else if(level<3)hint=level
 let k=ids[pos],entry=window.lessonsAI?.[k+'-'+level],s=entry?.text||bank[k][level+3]
 $('#explain').innerHTML='<div class="hint"><b>Яша · '+(level===3?'Правило':'Шаг '+level)+'</b><div></div></div>'
 $('#explain div div').textContent=s;speak(s,entry?.audio);$('#explain').scrollIntoView({block:'nearest'})
}
function ask(){
 $('#ask').innerHTML='<h2>Что разобрать?</h2><div class="wrap">'+btn('С чего начать?','help(1)')+btn('Я не понимаю','help(2)')+btn('Какое правило?','help(3)')+'</div>'
 $('#ask').scrollIntoView({block:'nearest'})
}
function studio(){
 article.innerHTML='<section class="studio"><h1>Animation Studio</h1><p>240 сцен · 56 рисунков питомцев · 9 игрушек</p><div class="wrap"><select id="group" aria-label="Персонаж"><option value="cat">Яша</option><option value="dog">Мафин</option><option value="both">Вместе</option></select><select aria-label="Раздел" id="kind"><option value="">Все разделы</option><option>Движения</option><option>Сюжеты</option><option>Игрушки</option><option>Классика</option></select><input id="find" type="search" placeholder="Поиск по всем сценам" aria-label="Найти сцену"><small id="found"></small><select class="full" id="pick" aria-label="Сцена"></select><div class="wrap">'+btn('Назад','browse(-1)')+btn('Дальше','browse(1)')+'<label><input id="playlist" type="checkbox"> Подряд</label></div></div><div class="card"><b id="frame"></b><input type="range" min="0" id="timeline" aria-label="Кадр"><div class="wrap">'+btn('Пуск','resumeClip()','primary')+btn('Пауза','paused=true')+btn('Стоп','seek(0)')+btn('−1 кадр','seek(Math.round(clock*12)-1)')+btn('+1 кадр','seek(Math.round(clock*12)+1)')+'<select id="rate" aria-label="Скорость">'+[.25,.5,.75,1,1.25,1.5,2].map(n=>'<option '+(n===1?'selected':'')+' value="'+n+'">'+n+'×</option>').join('')+'</select><label><input id="loop" type="checkbox"> Повтор</label></div><h2>Переход к сцене</h2><select id="transition"></select>'+btn('Показать переход','transitionTest()')+'</div><h2>Поведение и сезон</h2><div class="wrap">'+Object.keys(states).map((s,i)=>btn(['Дом','Урок','Игра','Сон'][i],'changeState(&quot;'+s+'&quot;)')).join('')+'<select id="season"><option value="auto">По календарю</option><option value="winter">Зима</option><option value="summer">Лето</option></select></div><h2>Тест речи</h2>'+btn('Произнести подсказку','voiceTest()')+'<h2>Импорт последовательности</h2><p>Выбери Яшу или Мафина, затем до 120 квадратных PNG или WebP с прозрачностью, по порядку имён. Импорт действует до перезагрузки.</p><input type="file" id="files" multiple accept="image/png,image/webp"><p id="result"></p><h2>Карты персонажей</h2><img loading="lazy" src="catMore.webp" alt="Новые позы Яши"><img loading="lazy" src="dogMore.webp" alt="Новые позы Мафина"><img loading="lazy" src="catRun.webp" alt="Яша в движении"><img loading="lazy" src="dogRun.webp" alt="Мафин в движении"><img loading="lazy" src="cat.webp" alt="Яша"><img loading="lazy" src="dog.webp" alt="Мафин"></section>'
 $('#kind').onchange=()=>{if($('#kind').value==='Игрушки')$('#group').value='both';fill()};$('#find').oninput=fill
 $('#group').onchange=()=>{$('#find').value='';if($('#kind').value==='Игрушки')$('#kind').value='';fill()};$('#pick').onchange=()=>{nextClip=-1;play(+$('#pick').value,true)}
 $('#timeline').oninput=e=>seek(+e.target.value);$('#loop').onchange=e=>{loop=e.target.checked;if(loop)$('#playlist').checked=false};$('#playlist').onchange=e=>{if(e.target.checked)loop=$('#loop').checked=false};$('#rate').onchange=e=>speed=+e.target.value;$('#files').onchange=importFrames
 $('#season').value=season;$('#season').onchange=e=>{season=e.target.value;draw()};fill()
}
function fill(){
 let options=clips.map(([g,s],i)=>'<option value="'+i+'">'+(g==='dog'?'Мафин':g==='cat'?'Яша':'Вместе')+' · '+s+'</option>')
 let q=$('#find').value.trim().toLowerCase().replaceAll('ё','е'),kind=$('#kind').value
 let choices=options.filter((_,i)=>{
 let r=repertoire.get(i),keys=(r?.a||'')+(r?.b||'')
 let tags=[...keys].map(k=>({w:'шаг ходьба',l:'бег',j:'прыжок прыжки',r:'перекат',c:'сон',y:'зевок',s:'потягивание',p:'лапа',g:'взгляд',e:'уши',t:'хвост'})[k]||'').join(' ')
 let title=(clips[i][1]+' '+tags).toLowerCase().replaceAll('ё','е')
 return (!kind||kind===(r?.kind||'Классика'))&&(q?title.includes(q):clips[i][0]===$('#group').value)
 })
 $('#found').textContent=choices.length?'Найдено — '+choices.length:'Нет совпадений'
 $('#pick').innerHTML=choices.join('');$('#transition').innerHTML=options.join('')
 if(choices.length)$('#pick').onchange()
 else seek(0)
}
function browse(step){
 let sel=$('#pick');if(!sel.options.length)return
 sel.selectedIndex=(sel.selectedIndex+step+sel.options.length)%sel.options.length;sel.onchange()
}
function transitionTest(){if(!$("#pick").value)return;nextClip=+$('#transition').value;play(+$('#pick').value,true)}
function seek(k){manual=paused=true;clock=Math.max(0,Math.min(k/12,clips[clip][2]));draw()}
function resumeClip(){manual=true;if(clock>=clips[clip][2])clock=0;paused=false;wake()}
function voiceTest(){if(!data.sound)$('#voice').click();play(0,true);speak('Давай подумаем вместе. Что мы уже знаем из условия?')}
async function importFrames(){
 let group=$('#group').value,files=Array.from($('#files').files).sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true})),r=$('#result'),frames=[]
 try{
 if(group==='both'||!files.length||files.length>120||files.reduce((a,f)=>a+f.size,0)>24000000)throw Error()
 for(let f of files){if(!['image/png','image/webp'].includes(f.type))throw Error();let b=await createImageBitmap(f);if(b.width!==b.height||b.width>2048||frames.length*b.width*b.width>16000000)throw Error();frames.push(b)}
 clips.push([group,'Импорт '+(clips.length-stock+1),frames.length/12,frames]);$("#find").value="";$("#kind").value="";fill();$('#pick').value=clips.length-1;$('#pick').onchange();r.textContent='Загружено кадров — '+frames.length
 }catch{r.textContent='Проверь персонажа, формат и размер кадров.'}
}
window.onhashchange=route;sound();route()
if('serviceWorker' in navigator&&location.pathname.includes('/varia/'))navigator.serviceWorker.register('./sw.js').catch(()=>{})
$("#mark").innerHTML=icon("orbit")
