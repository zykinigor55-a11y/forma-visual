(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.VariaHomeworkExtra=v;})(globalThis,function(){
'use strict';
const text=x=>String(x??'').toLowerCase().replace(/ё/g,'е').replace(/[\u00ad\u200b]/g,'').replace(/([а-я])-\s*\r?\n\s*(?=[а-я])/gu,'$1').replace(/(\d)[ \u00a0\u202f]+(?=\d{3}(?!\d))/g,'$1').replace(/\s+/g,' ').trim();
const num=x=>Number(String(x).replace(',','.'));
const fmt=x=>String(+Number(x).toFixed(8)).replace('.',',');
const safe=x=>Number.isFinite(x)&&Math.abs(x)<=1e12&&Math.abs(x-Math.round(x*1e8)/1e8)<1e-10;
const end=x=>x.replace(/[.!?;]+$/,'').trim();
const V='(\\d+(?:[,.]\\d+)?)';
const N='([1-9]\\d{0,7})';
function result(value,unit,hints,steps,extra={}){
 return safe(value)&&value>=0?{value,unit,hints,steps,...extra}:null;
}
const measures=[
 ['км','length',1000,/^(км|километр(?:а|ов|ы|ах)?)$/],['м','length',1,/^(м|метр(?:а|ов|ы|ах)?)$/],['дм','length',.1,/^(дм|дециметр(?:а|ов|ы|ах)?)$/],['см','length',.01,/^(см|сантиметр(?:а|ов|ы|ах)?)$/],['мм','length',.001,/^(мм|миллиметр(?:а|ов|ы|ах)?)$/],
 ['км²','area',1000000,/^(км²|км2|кв\.?\s*км|квадратн[а-я]* километр[а-я]*)$/],['м²','area',1,/^(м²|м2|кв\.?\s*м|квадратн[а-я]* метр[а-я]*)$/],['дм²','area',.01,/^(дм²|дм2|кв\.?\s*дм|квадратн[а-я]* дециметр[а-я]*)$/],['см²','area',.0001,/^(см²|см2|кв\.?\s*см|квадратн[а-я]* сантиметр[а-я]*)$/],['мм²','area',.000001,/^(мм²|мм2|кв\.?\s*мм|квадратн[а-я]* миллиметр[а-я]*)$/],
 ['т','mass',1000000,/^(т|тонн(?:а|ы|у|е|ах)?)$/],['ц','mass',100000,/^(ц|центнер(?:а|ов|ы|ах)?)$/],['кг','mass',1000,/^(кг|килограмм(?:а|ов|ы|ах)?)$/],['г','mass',1,/^(г|грамм(?:а|ов|ы|ах)?)$/],
 ['сут','time',86400,/^(сут\.?|сутки|суток|сутках)$/],['ч','time',3600,/^(ч|час(?:а|ов|ы|ах)?)$/],['мин','time',60,/^(мин\.?|минут(?:а|ы|у|ах)?)$/],['с','time',1,/^(с|сек\.?|секунд(?:а|ы|у|ах)?)$/],
 ['л','volume',1000,/^(л|литр(?:а|ов|ы|ах)?)$/],['мл','volume',1,/^(мл|миллилитр(?:а|ов|ы|ах)?)$/]
];
const unit=x=>measures.find(o=>o[3].test(end(text(x)).replace(/\^2/g,'²')));
function tokens(x){
 const re=/(\d+(?:[.,]\d+)?)\s*((?:кв\.?\s*)?(?:[а-я]+(?:²|\^?2)?)(?:\s+[а-я]+)?\.?)(?=\s*\d|$)/gu;
 const out=[];let cursor=0;
 for(const m of x.matchAll(re)){
  if(x.slice(cursor,m.index).trim())return null;
  const u=unit(m[2]),n=num(m[1]);if(!u||!safe(n))return null;
  cursor=m.index+m[0].length;out.push({n,u});
 }
 return out.length&&out.length<=4&&!x.slice(cursor).trim()?out:null;
}
function convert(q){
 let to,from,m;
 if((m=q.match(/^(?:вырази(?:те)?|переведи(?:те)?|запиши(?:те)?)\s+(?:в\s+)?([а-я²2^. ]+?)\s*:\s*(.+)$/u))&&unit(m[1])){to=unit(m[1]);from=m[2];}
 if(!to&&(m=q.match(/^(?:переведи(?:те)?|вырази(?:те)?|запиши(?:те)?)\s+(.+)\s+в\s+([а-я²2^. ]+)$/u))){to=unit(m[2]);from=m[1];}
 if(!to&&(m=q.match(/^сколько ([а-я²2^. ]+?) в (.+)$/u))){to=unit(m[1]);from=m[2];}
 if(!to&&(m=q.match(/^(.+?)\s*=\s*(?:\?|…|\.{2,}|_{2,})\s*([а-я²2^. ]+)$/u))){to=unit(m[2]);from=m[1];}
 if(!to)return null;
 const parts=tokens(from);if(!parts||parts.some(({u})=>u[1]!==to[1]))return null;
 const v=parts.map(({n,u})=>n*u[2]/to[2]);
 if(v.some(a=>!safe(a)))return null;
 const steps=parts.map(({n,u},i)=>{
  const ratio=u[2]/to[2];const op=ratio===1?'':ratio>1?' × '+fmt(ratio):' ÷ '+fmt(1/ratio);
  return fmt(n)+' '+u[0]+(op?': '+fmt(n)+op:'')+' = '+fmt(v[i])+' '+to[0]+'.';
 });
 if(v.length>1)steps.push('Складываем: '+v.map(fmt).join(' + ')+' = '+fmt(v.reduce((a,b)=>a+b))+' '+to[0]+'.');
 else steps.unshift('Переводим величину в '+to[0]+'.');
 return result(v.reduce((a,b)=>a+b),to[0],['Приведи все части величины к одной единице: '+to[0]+'.',parts.length>1?'Переведи каждую часть отдельно, потом сложи.':'Вспомни, какая из единиц больше: это подскажет, умножать или делить.'],steps);
}
function equations(q){
 const p=q.replace(/^реши(?:те)?\s+уравнение\s*[:.]?\s*/u,'').replace(/[xх]/g,'x').replace(/[*∙·]/g,'×').replace(/[:/]/g,'÷').replace(/[−–]/g,'-').replace(/\s+/g,'');
 const val='(\\d{1,8})',add='([+\\-])',mul='([×÷])';
 let m,c,v,a,b,op,calc,check,h2;
 if((m=p.match(new RegExp('^\\(x'+add+val+'\\)'+mul+val+'='+val+'$')))){
  [,op,a,c,b,v]=m;[a,b,v]=[a,b,v].map(Number);if(!b)return null;
  const target=v;
  const bracket=c==='×'?v/b:v*b;
  const x=op==='+'?bracket-a:bracket+a;
  if(![bracket,x].every(n=>Number.isInteger(n)&&n>=0))return null;
  const inverse=c==='×'?'÷':'×';
  calc=fmt(v)+' '+inverse+' '+fmt(b)+' = '+fmt(bracket);
  h2='Что нужно сделать с правой частью, чтобы оставить только скобки?';
  check='('+fmt(x)+' '+shown(op)+' '+fmt(a)+') '+c+' '+fmt(b)+' = '+fmt(target);
  return result(x,'',['Сначала оставь выражение в скобках, применив обратное действие к умножению или делению.',h2],['Находим значение скобок: '+calc+'.','Решаем x '+shown(op)+' '+fmt(a)+' = '+fmt(bracket)+': x = '+fmt(bracket)+' '+(op==='+'?'−':'+')+' '+fmt(a)+' = '+fmt(x)+'.','Проверка: '+check+'.']);
 }
 const left=p.match(new RegExp('^(?:'+val+'×x|x'+mul+val+')'+add+val+'='+val+'$'));
 if(left){
  const [,co,k,right,bOp,delta,final]=left;
  const coef=Number(co||right), offset=Number(delta), target=Number(final), kk=k||'×';
  if(!coef)return null;
  const core=bOp==='+'?target-offset:target+offset, x=kk==='×'?core/coef:core*coef;
  if(![x,core].every(n=>Number.isInteger(n)&&n>=0))return null;
  return result(x,'',['Сначала убери последнее действие: сложение или вычитание.','Когда слева останется произведение или частное, найди x обратным действием.'],[
   'Убираем '+(bOp==='+'?'прибавление':'вычитание')+' '+offset+': '+target+' '+(bOp==='+'?'−':'+')+' '+offset+' = '+core+'.',
   'Получаем x '+kk+' '+coef+' = '+core+'. Значит, x = '+core+' '+(kk==='×'?'÷':'×')+' '+coef+' = '+x+'.',
   'Проверка: '+x+' '+kk+' '+coef+' '+shown(bOp)+' '+offset+' = '+target+'.'
  ]);
 }
 return null;
}
const shown=op=>op==='-'?'−':op;
function stories(q){
 let m;
 const plural='(?:рублей|рубля|рубль|руб\\.?)', goods='([а-я][а-я -]{1,39}?)', kgm='(мм|см|дм|м|км)';
 if((m=q.match(new RegExp('^(?:купили|варя купила|мама купила) '+N+' '+goods+' по '+V+' '+plural+' и '+N+' '+goods+' по '+V+' '+plural+'[.!] сколько '+plural+' (?:заплатили(?: всего)?|стои(?:ла|ла вся|ли) покупка|потратили(?: всего)?|стоит вся покупка)$','u')))&&[m[2],m[5]].every(x=>!/(?:^| )не(?: |$)/u.test(x)&&!/без|кроме|скидк|сдач/u.test(x))){
  const [a,b,c,d]=[m[1],m[3],m[4],m[6]].map(num),x=a*b,y=c*d;
  return result(x+y,'руб.',['Найди стоимость каждой покупки отдельно.','Умножь количество каждого товара на его цену, затем сложи две стоимости.'],[
   'Первая покупка: '+a+' × '+fmt(b)+' = '+fmt(x)+' руб.','Вторая покупка: '+c+' × '+fmt(d)+' = '+fmt(y)+' руб.','Заплатили всего: '+fmt(x)+' + '+fmt(y)+' = '+fmt(x+y)+' руб.'
  ]);
 }
 if((m=q.match(new RegExp('^в '+N+' (?:коробках|пачках|ящиках|пакетах|наборах) по '+N+' ([а-я]+)[.!] '+N+' (?:таких )?\\3 (?:раздали|забрали|взяли|использовали)[.!] сколько \\3 осталось$','u')))){
  const a=num(m[1]),b=num(m[2]),u=m[3],c=num(m[4]),x=a*b;
  return result(x-c,u,['Сначала узнай, сколько было во всех коробках.','Из общего количества вычти то, что раздали.'],['Было всего: '+a+' × '+b+' = '+x+'.','Осталось: '+x+' − '+c+' = '+(x-c)+'.']);
 }
 const hours='(?:ч|час(?:а|ов)?)',speed='км\\s*\\/\\s*ч';
 if((m=q.match(new RegExp('^(?:автомобиль ехал|машина ехала|автобус ехал|поезд ехал|велосипедист ехал) '+V+' '+hours+' со скоростью '+V+' '+speed+',? (?:а )?(?:затем|потом) '+V+' '+hours+' со скоростью '+V+' '+speed+'[.!] (?:какое расстояние (?:он|она) (?:проехал|проехала)(?: всего)?|сколько километров (?:он|она) (?:проехал|проехала)(?: всего)?|какой путь (?:он|она) (?:проехал|проехала|преодолел|преодолела))$','u')))){
  const [t1,s1,t2,s2]=m.slice(1).map(num);const x=t1*s1,y=t2*s2;
  return result(x+y,'км',['Считай расстояние на каждом участке отдельно.','На каждом участке умножь скорость на время. Потом сложи расстояния.'],['Первый участок: '+fmt(s1)+' × '+fmt(t1)+' = '+fmt(x)+' км.','Второй участок: '+fmt(s2)+' × '+fmt(t2)+' = '+fmt(y)+' км.','Весь путь: '+fmt(x)+' + '+fmt(y)+' = '+fmt(x+y)+' км.']);
 }
 if((m=q.match(new RegExp('^(площадь|периметр) прямоугольника(?: равн(?:а|о|ен))?\\s+'+V+'\\s*'+kgm+'(²|2)?[,.;] (длина|ширина)(?: (?:его|равна))?\\s+'+V+'\\s*'+kgm+'[.!] найди(?:те)? (длину|ширину)(?: прямоугольника)?$','u')))){
  const [,kind,total,uu,squared,known,number,u,wanted]=m, a=num(total),b=num(number);
  const area=kind==='площадь';
  if(uu!==u||area!==Boolean(squared)||known.slice(0,-1)===wanted.slice(0,-1)||b<=0)return null;
  const x=area?a/b:a/2-b;if(x<=0)return null;
  return area?result(x,u,['Площадь равна произведению двух сторон.','Чтобы найти неизвестную сторону, раздели площадь на известную сторону.'],['S = длина × ширина.','Искомая сторона: '+fmt(a)+' ÷ '+fmt(b)+' = '+fmt(x)+' '+u+'.']):
  result(x,u,['Периметр складывается из двух длин и двух ширин.','Раздели периметр пополам, затем вычти известную сторону.'],['Половина периметра: '+fmt(a)+' ÷ 2 = '+fmt(a/2)+' '+u+'.','Искомая сторона: '+fmt(a/2)+' − '+fmt(b)+' = '+fmt(x)+' '+u+'.']);
 }
 return null;
}
function remainder(q){
 const m=q.match(/^(?:выполни(?:те)? деление с остатком|раздели(?:те)? с остатком|деление с остатком)\s*:?\s*(\d{1,8})\s*[:÷/]\s*(\d{1,8})(?:\s*=)?$/u);
 if(!m)return null;
 const a=Number(m[1]),b=Number(m[2]);if(!b)return null;
 const v=Math.floor(a/b),r=a%b;
 return result(v,'',['Найди наибольшее число, не превышающее делимое, которое делится на делитель.','Вычти найденное число из делимого. Остаток должен быть меньше делителя.'],['Наибольшее подходящее произведение: '+b+' × '+v+' = '+(b*v)+'.','Остаток: '+a+' − '+(b*v)+' = '+r+'.','Проверка: '+b+' × '+v+' + '+r+' = '+a+'.'],{remainder:r,answerText:v+' (ост. '+r+')'});
}
function multi(q,base){
 if(!base)return null;
 const bare=q.replace(/^(?:вычисли(?:те)?|выполни(?:те)? (?:действия|вычисления)|найди(?:те)? значения выражений)\s*:\s*/u,'');
 const h=[...bare.matchAll(/(?:^|;|\s)\s*([абвгде])\)\s*/gu)];
 if(h.length<2||h.length>6||h[0].index!==0||new Set(h.map(x=>x[1])).size!==h.length)return null;
 const found=h.map((x,i)=>{
  const expr=end(bare.slice(x.index+x[0].length,h[i+1]?.index));
  if(!/^[\d.,+х×*∙·÷/:\s()−–-]+$/u.test(expr))return null;
  const r=base.solve(expr);
  return r&&!r.unit?{...r,label:x[1]}:null;
 });
 if(found.some(x=>!x))return null;
 return {value:found[0].value,unit:'',answers:found.map(x=>x.value),answerText:found.map(x=>x.label+') '+fmt(x.value)).join('; '),
  hints:['Решай каждый подпункт отдельно.','Для подпункта '+found[0].label+'): '+found[0].hints[0]],
  steps:found.flatMap(x=>x.steps.map((v,i)=>(i?'':x.label+') ')+v))
 };
}
const ordinal={'второй':2,'третьей':3,'четвертой':4,'пятой':5,'шестой':6,'седьмой':7,'восьмой':8,'девятой':9,'десятой':10,'двенадцатой':12,'пятнадцатой':15,'шестнадцатой':16,'двадцатой':20};
function segment(q){
 const qx=/^отрезок длиной\s+(\d{1,6}(?:[.,]\d+)?)\s*(мм|см|дм|м)\s+разделили сначала на\s+(\d{1,2})\s+равные части,?\s+(?:а\s+)?(?:затем|потом)\s+каждую(?: из них)?\s+разделили на\s+(\d{1,2})\s+равные части[.!]\s*на сколько равных частей разделили весь отрезок\?\s*(?:чему равна|какова) длина одной\s+([а-я]+)\s+части(?: данного)? отрезка(?:\s*\?\s*сделай(?:те)? (?:по задаче )?чертеж и реши(?:те)? (?:ее|задачу))?$/u.exec(q);
 if(!qx)return null;
 const [,ll,unit,aa,bb,frac]=qx,a=Number(aa),b=Number(bb),length=num(ll),count=a*b,piece=length/count;
 if(a<2||b<2||count!==ordinal[frac]||count>20||length<=0||!safe(piece))return null;
 const unitObj=measures.find(o=>o[0]===unit),cm=measures.find(o=>o[0]==='см'),lengthCm=length*unitObj[2]/cm[2],pieceCm=piece*unitObj[2]/cm[2];
 const drawing=lengthCm<=16&&pieceCm>=.1&&safe(lengthCm)&&safe(pieceCm)
  ?'Линейкой начерти отрезок '+fmt(lengthCm)+' см. Поставь '+(count-1)+' отметок с шагом '+fmt(pieceCm)+' см.'
  :'Начерти отрезок и отметь на нём '+count+' одинаковых частей. Подпиши длину одной части.';
 return result(piece,unit,[
  'У каждой из первых '+a+' частей появилось ещё по '+b+' одинаковых отрезка. Как узнать их общее число?',
  'Когда найдёшь количество частей, раздели на него всю длину отрезка.'
 ],[
  'Считаем части после второго деления: '+a+' × '+b+' = '+count+'.',
  'Находим длину одной части: '+fmt(length)+' : '+count+' = '+fmt(piece)+' '+unit+'.',
  drawing
 ],{answers:[count,piece],answerUnits:['',unit],answerText:count+' равных частей по '+fmt(piece)+' '+unit,diagram:{count,length,piece,unit}});
}
function solve(input,base){
 const q=end(text(input));
 if(!q||q.length>700)return null;
 return segment(q)||convert(q)||equations(q)||stories(q)||remainder(q)||multi(q,base);
}
function check(input,a,base){
 if(Array.isArray(a?.answers)){
  const submitted=text(input).split(';');
  return submitted.length===a.answers.length&&submitted.every((x,i)=>{
   const u=a.answerUnits?.[i]??'';
   const raw=x.trim().replace(/^[абвгде]\)\s*/u,'');
   const field=a.diagram&&i===0?raw.replace(/\s+(?:равных\s+)?част(?:ь|и|ей)$/u,''):raw;
   return u?check(field,{value:a.answers[i],unit:u},base):base.check(field,{value:a.answers[i],unit:''});
  });
 }
 if(a&&Number.isInteger(a.remainder)){
  const m=text(input).match(/^(\d+)\s*[(,;]?\s*(?:ост(?:аток)?\.?\s*[:=]?\s*)?(\d+)\s*\)?$/u);
  return Boolean(m&&/ост|[,;(]|\s/.test(text(input))&&Number(m[1])===a.value&&Number(m[2])===a.remainder);
 }
 const answerUnit=unit(a?.unit);
 if(answerUnit){
  const parts=tokens(end(text(input)));
  if(parts&&parts.every(x=>x.u[1]===answerUnit[1])){
   const sum=parts.reduce((s,x)=>s+x.n*x.u[2]/answerUnit[2],0);
   return Math.abs(sum-a.value)<1e-8;
  }
 }
 if(base.check(input,a))return true;
 const m=text(input).match(/^(-?\d+(?:[.,]\d+)?)\s+(руб(?:ль|ля|лей|\.))$/);
 return Boolean(m&&a?.unit==='руб.'&&num(m[1])===a.value);
}
return Object.freeze({solve,check});
});
