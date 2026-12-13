// Each track is a sequence of animation cues. Parallel tracks share a beat.
const repertoire=new Map()
function buildLibrary(clips){
 const base=['Взгляд вверх','Заглянуть под лапы','Зевок','Потягивание','Лапа вверх','Почесать ухо','Перекат на спину','Свернуться клубком','Подбородок на лапах','Шаги по ковру','Пробежка','Прыжок']
 const seen=new Set()
 function add(name,a,b,toy=-1,path=0,kind='Сюжеты'){
  const group=!a?'dog':!b?'cat':'both',key=[a,b,toy,path].join('/')
  if(seen.has(key)||/[^udyspkrcfwljbgtmeo._]/.test(a+b))throw Error(key)
  seen.add(key)
  const beat=kind==='Движения'?2.4:toy>=0?1.26:1.32
  const scene={a,b,toy,path,kind,beat}
  repertoire.set(clips.length,scene)
  clips.push([group,name,Math.max(a.length,b.length)*beat+.6])
 }
 for(let dog of [false,true])Array.from('udyspkrcfwlj').forEach((code,i)=>add(base[i],dog?'':code,dog?code:'',-1,0,'Движения'))
 // u up d down y yawn s stretch p reach k scratch r roll c curled f chin
 // w walk l run j jump b blink g turn t tail m paw e ears o lying . wait _ nap
 function score(rows,who){
 for(let line of rows.trim().split('\n')){
  const [choreo,...title]=line.split(' '),[a,b]=choreo.split('/')
  add(title.join(' '),who===1?'':a,who===1?a:b||'')
 }}
 score(`
bym Утреннее умывание
msb Чистая лапка
dkm Щекотно за ухом
eub Звук у окна
dtg След на ковре
ugs Посмотрел и потянулся
yof Пора вздремнуть
ofc Устроиться поудобнее
cfs Проснуться и размяться
frc Сон на спине
rcy Ленивый подъём
syb Сладкий зевок
med Лапка и усы
gme Умыться на виду
kbg Что там у друга?
upb Потянуться к полке
dpu Попробовать достать
egs Прислушаться к Мафину
tdf Засада на ковре
dsg Готов к игре
fep Из укрытия
geb Тихий ответ
bud Сонное любопытство
owg С обходом комнаты
wdf Осмотреть коврик
wdm Испачкал лапу
swk Прогулка после сна
gwf Проверить лежанку
dlt Внезапный рывок
slg Разминка перед бегом
lfb Отдышаться
ejd Прыжок от неожиданности
ujp Дотянуться повыше
sjw Разбег и шаг
ljs Спортивная минутка
mgo Конец урока`,0)
 score(`
etp Ушки и привет
gmb Дружеская лапа
tdu Где лакомство?
ueb Услышал хозяйку
yds Проснулся первым
srg Приглашение поиграть
rkb Почеши животик
kts Пушистый воротник
ogf Отдыхаем у окна
fco Тёплая лежанка
cry Перевернуться спросонья
yfo Слиплись глаза
bsm Потянуться к руке
dgu Загадочный звук
upm Дай пять и лапу
mpt Ещё повыше
dbk Пыль на носу
psr Поймай меня
gtd Жду сигнала
utm Очень рад встрече
fgu Что задумал Яша?
eog Устроиться рядом
bde Шорох под ковром
twp Навстречу гостям
wdk После прогулки
ewm Подойти и поздороваться
swf Устал на прогулке
wgs Обойти и пригласить
tlg Побежали!
slp Догонялки с приветствием
led Слышал шаги
ujt Радость до потолка
djs Через воображаемую лужу
pjm Прыжок за наградой
wjl С места в карьер
ljr Кувырок после забега`,1)
 score(`
g.b/.gt Знакомый взгляд
egb/teg Ты меня слышишь?
gmg/.mp Повторяй за мной
bgm/gtb Спокойное приветствие
u.g/gu. Что над нами?
d.g/g.d Потерянная крошка
gep/.gp Двойное приветствие
pbg/gmp Дай пять по очереди
meg/ktg У каждого свои заботы
kge/gek Заразительная чесотка
tgb/gtm Секретный сигнал
geb/bge Слушаем по очереди
gyd/.gy Заразительный зевок
yof/gof Сонный час у окна
ocy/oyc Кому сегодня не спится?
ofc/goc Укрыться хвостом
fcf/ory Переворот во сне
cro/fgr Сонная гимнастика
_yb/gyo На смену караулу
ogo/fgf Лежим и наблюдаем
ycs/oyb Утренний будильник
cys/cfs Вместе просыпаемся
fsg/gsp Встать и размяться
feg/efg Кто шуршит?
mbo/tgo Уютный вечер
eug/geu Смотрим в окно
dug/udg Вверх и вниз
pgd/ugp Смена ведущего
pgm/gpm Лапки по команде
mkg/egp Мафин отвлекает Яшу
dpf/dfp Школа охоты
spg/tps Повторяем растяжку
rgs/grs Покажи животик
rcr/grg Покатаемся?
kmp/psk Непоседы
ugp/mgu Кто выше?
twg/gew Прогулка по очереди
wfg/ugw Обход по расписанию
gwg/wgt Встретились у ковра
ewm/dwg Сверим маршрут
wbd/gtp На разведке Яша
gde/wdg Мафин идёт по следу
fgu/tlg Мафин набирает скорость
dlg/gte Яша спешит
glb/lgp Беговая эстафета
slo/gsl Весёлая разминка
tlg/gtl Кто быстрее?
lgm/elp Два круга
elj/gel За ведущим
ujb/gup Первый прыжок Яши
gup/ujt Мафин показывает трюк
jgp/gjp Прыжки по очереди
sjd/sjt Синхронный прыжок
gjw/wgj Шаг и прыжок
ljd/glj Двойной барьер
upj/ujp Кто достанет звезду?
ejf/gej Внезапный хлопок
jyo/tjf Пора отдохнуть
srg/srg Весёлая зарядка
mpb/tpm Ура, урок окончен!`,2)
 const toys=['Мяч','Клубок','Утёнок','Бабочка','Пёрышко','Лист','Самолётик','Мышка','Звезда']
 const paths=['первое знакомство','из-за края','передача','по кругу','восьмёрка','туда и обратно','неожиданный финал']
 const cues=[
 'dgpd/gdmt gdfp/dgsp pgdg/gdpg dupu/udpm pgup/ugpd gsjg/sgjg dljp/gldm',
 'dmtg/gddp egdp/gdmg dpgg/gpdd ugpd/gudt pudg/dupg fdsg/gpdf gldf/tglp',
 'egdd/gtdm gdfg/tdgm dpgd/gdmp ugdu/dugt gudp/udmg egtb/gset',
 'uepu/gupt gupg/uegu pupg/ugpu uepg/gupu pgup/upgp usjg/gujp epju/tujp',
 'ubpd/gupd eugd/ugdt pgdu/ugpd upgu/gupg gupu/pugd ujgd/gujs ufpd/egpu',
 'udgf/gudt eupt/gued gpdu/dgup uged/gupt pgdu/upgd ujdp/dujg',
 'uegg/gupe gupb/uget pgug/ugpu uegp/gupt gujp/pgju ujpg/gujp',
 'dfgp/gdsp edfp/gdfe dpfg/gpfd dugp/gudp pgfd/fdpg dslg/gdls fljd/dglp',
 'ubpu/upmt eugp/gupb pgup/gpum ugpu/pugt puge/upgu ujpg/gujm upjb/tujm']
 cues.forEach((row,toy)=>row.split(' ').forEach((v,path)=>{let [a,b]=v.split('/');add(toys[toy]+' · '+paths[path],a,b,toy,path,'Игрушки')}))
}
function assetsFor(sc){
 let names=[]
 if(sc.toy>=0)names.push('toys')
 for(let j=0;j<2;j++){
 let n=j?'dog':'cat',seq=j?sc.b:sc.a
 if(/[udyspkrcf]/.test(seq))names.push(n+'More')
 if(/[wlj]/.test(seq))names.push(n+'Run')
 if(/[mo_]/.test(seq))names.push('rest')
 }
 return names
}
function cueAt(sc,j,t){
 let seq=j?sc.b:sc.a,beat=(t-.3)/sc.beat,k=Math.floor(beat),u=beat-k
 let code=seq[k]||'.'
 return {code,u,weight:smooth(Math.min(u,1-u)*sc.beat/.115)}
}
function drawExtra(c,j,s,code,u,v){
 let name=j?'dog':'cat',i='udyspkrcf'.indexOf(code),travel='wlj'.indexOf(code),a=img[name+(travel>=0?'Run':'More')]
 if(!a?.naturalWidth)return
 c.save();c.globalAlpha=v
 if(travel>=0){
 let there=u<.5,dir=(j?-1:1)*(there?1:-1),q=there?u*2:2-2*u
 let jump=travel===2,step=jump?Math.min(3,Math.floor(u*4)):Math.floor((there?q:1-q)*(travel?8:12))%4
 let x=jump?Math.sin(u*Math.PI)*.21:q*(travel===0?.54:.69)
 let h=jump?.39*Math.sin(Math.PI*smooth((u-.13)/.74)):travel===1?[.08,0,0,.05][step]:0
 let width=s*(1.16-(jump?0:.18*q)),height=width*8/9
 let feet=(j?[[292,292,290,290],[285,286,286,283],[304,276,268,305]]:[[282,283,282,282],[257,270,270,270],[287,288,258,283]])[travel][step]/341
 c.translate(s*x*(j?-1:1),-s*(h+(jump?0:q*.14)))
 c.scale(jump?(j?-1:1):dir,1)
 c.drawImage(a,step*a.width/4,travel*a.height/3,a.width/4,a.height/3,-width/2,-feet*height,width,height)
 }else{
 let feet=(j?[406,406,406,400,408,407,391,367,338]:[412,412,412,406,406,406,405,380,348])[i]
 let ox=(j?[214,213,215,205,225,199,210,210,210]:[225,216,220,210,221,214,209,211,211])[i]
 let z=s/418,r=Math.floor(i/3),col=i%3,sw=a.width/3,sh=a.height/3
 c.scale(z,z);c.translate(-ox,-feet)
 let amp=Math.sin(Math.PI*u),breath=Math.sin(u*6.28)*2
 function part(y,end,dy,dh){c.drawImage(a,col*sw,r*sh+y*sh/418,sw,(end-y)*sh/418,0,dy,418,dh)}
 if(i===6){c.translate(210,330);c.rotate(.115*Math.sin(u*6.28)*amp);c.translate(-210,-330)}
 let dy=breath+amp*[-5,7,-4,9,-3,6*Math.sin(36*u),0,1,3][i]
 part(0,200,dy,200);part(199,329,199+dy,130-dy);part(328,418,328,90)
 }
 c.restore()
}
function drawToy(c,sc,w,base,size,t,d){
 let a=img.toys;if(!a?.naturalWidth)return
 let q=Math.max(0,Math.min(1,(t-.3)/(d-.6))),angle=q*Math.PI*2,id=sc.toy
 let air=[3,4,5,6,8].includes(id),origin=air?.91:.025
 let [x,y]=[
 [-.25*Math.cos(angle),origin+.08*Math.sin(2*angle)],
 [1.32-1.6*smooth(q*1.6),origin+.12*Math.abs(Math.sin(angle*2))],
 [-.22*Math.cos(angle*1.5),origin+.18*Math.abs(Math.sin(angle*1.5))],
 [.59*Math.sin(angle),.5+.49*Math.cos(angle)],
 [.6*Math.sin(angle),.52+.46*Math.sin(angle*2)],
 [-.78*Math.cos(angle),origin+.22*Math.abs(Math.sin(angle*2))],
 [.3*Math.sin(2*angle),.05+.95*Math.abs(Math.cos(angle*1.5))]][sc.path]
 let rot=id<2?x*10:id===7?0:Math.sin(angle*2)*(id===5?1.1:.28)
 if(id===3)y+=.045*Math.sin(t*10)
 if(id===7)x+=.08*Math.sin(t*9)
 if(id===5||id===4)y-=.4*q
 if(id===8)rot=angle
 if(id===2)rot=.16*Math.sin(t*13)
 const z=size*(id===6?.26:id===7?.24:.19)
 c.save();c.globalAlpha=smooth(Math.min(q,1-q)*10);c.translate(w/2+x*size,base-y*size)
 if(y<.3){c.fillStyle='#52270633';c.beginPath();c.ellipse(0,size*(y+.038),z*.46,z*.09,0,0,7);c.fill()}
 c.rotate(rot)
 if(id===3)c.scale(.36+Math.abs(Math.cos(t*10))*.64,1)
 if(id===7&&Math.cos(t*9)<0)c.scale(-1,1)
 let sw=a.width/3,sh=a.height/3
 c.drawImage(a,id%3*sw,Math.floor(id/3)*sh,sw,sh,-z/2,-z/2,z,z)
 c.restore()
}
