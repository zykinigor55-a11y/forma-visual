(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.VariaHomework=v;})(globalThis,function(){
'use strict';
const clean=x=>String(x??'').replace(/\u00ad/g,'').replace(/\u00a0/g,' ').trim();
const num=x=>Number(String(x).replace(',','.'));
const fmt=x=>String(+Number(x).toFixed(8)).replace('.',',');
function pdfText(items){
 let lines=[],line;
 for(const x of (items||[])){
  if(typeof x.str!=='string')continue;
  const s=clean(x.str),tr=x.transform||[],y=tr[5],left=tr[4],h=Math.abs(x.height||tr[3]||10);
  if(!s){if(x.hasEOL&&line){lines.push(line);line=null;}continue;}
  if(line&&(Math.abs(y-line.y)>Math.min(4,Math.max(1.2,h*.2))||left+6<line.left||left-line.end>Math.max(48,5*h))){
   lines.push(line);line=null;
  }
  if(!line)line={y,left,end:left,text:''};
  line.text+=(line.text&&left-line.end>.5?' ':'')+s;
  line.end=left+(x.width||Math.max(1,s.length*h*.48));
  if(x.hasEOL){lines.push(line);line=null}
 }
 if(line)lines.push(line);
 return lines.map(l=>l.text).filter(Boolean).join('\n');
}
function pick(raw,wanted){
 const requested=clean(wanted).replace(/^№\s*/,'').match(/^(\d{1,4})(?:\s*\(?([а-яёa-z])\)?)?$/iu);
 if(!requested)return {status:'missing'};
 const id=Number(requested[1]),sub=requested[2]?.toLowerCase();
 const arr=clean(raw).split(/\r?\n/).map(x=>x.trim()).filter(Boolean),marks=[];
 for(let i=0;i<arr.length;i++){
  const l=arr[i];
  const a=l.match(/^\s*(?:(?:задание|упражнение|задача)\s+)?(?:№\s*)?(\d{1,4})[.)](?=\s|[А-ЯЁа-яё]|$)\s*(.*)$/iu)
   ||l.match(/^\s*№\s*(\d{1,4})\s*(.*)$/u)
   ||(i>0&&i<arr.length-1?l.match(/^(\d{1,4})\s*()$/):null);
  if(a)marks.push({i,id:Number(a[1]),rest:a[2]||''});
 }
 const found=marks.filter(x=>x.id===id);
 if(found.length!==1)return {status:found.length?'ambiguous':'missing'};
 const a=found[0],end=marks.find(x=>x.i>a.i)?.i??arr.length;
 const rows=[a.rest,...arr.slice(a.i+1,end)].filter(Boolean);
 let text=rows.join('\n').replace(/(?:\n|\s)Страница\s+\d+\s*$/iu,'').trim();
 if(!text)return {status:'missing'};
 if(sub){
  const subs=[...text.matchAll(/(?:^|\n|[;]\s*)\s*([а-яёa-z])\)\s*/giu)];
  const chosen=subs.find(z=>z[1].toLowerCase()===sub);
  if(!chosen)return {status:'subpart',text};
  const next=subs.find(z=>z.index>chosen.index);
  const title=text.slice(0,subs[0].index).trim();
  text=[title,text.slice(chosen.index+chosen[0].length,next?.index).trim()].filter(Boolean).join('\n');
 }
 return {status:'found',text};
}
const valueOk=x=>Number.isFinite(x)&&Math.abs(x)<=1000000000000;
function arithmetic(raw){
 let s=clean(raw).replace(/(\d)\s+(?=\d{3}(?:\D|$))/g,'$1').replace(/[*∙·х×]/gi,'×').replace(/[÷/:]/g,'÷').replace(/[−–]/g,'-').replace(/\s+/g,'');
 if(!/^[\d,.+×÷()-]+$/.test(s)||!/[+×÷-]/.test(s)||s.length>95)return null;
 const ts=s.match(/\d+(?:[.,]\d+)?|[+×÷()-]/g)||[];
 if(ts.join('')!==s||ts.length>45)return null;
 let i=0,steps=[];
 const checked=x=>{if(!valueOk(x))throw 0;return x};
 function atom(){
  const q=ts[i++];
  if(q==='('){const v=sum();if(ts[i++]!==')')throw 0;return v;}
  if(q==='-'||q==='+'){const v=atom();return q==='-'?-v:v;}
  if(!/^\d/.test(q||''))throw 0;
  return checked(num(q));
 }
 function term(){
  let a=atom();while(ts[i]==='×'||ts[i]==='÷'){
   const k=ts[i++],b=atom(),v=checked(k==='×'?a*b:a/b);
   if(k==='÷'&&Math.abs(v*1e8-Math.round(v*1e8))>0.00005)throw 0;
   steps.push(fmt(a)+' '+k+' '+fmt(b)+' = '+fmt(v));a=v;
  }return a;
 }
 function sum(){
  let a=term();while(ts[i]==='+'||ts[i]==='-'){
   const k=ts[i++],b=term(),v=checked(k==='+'?a+b:a-b);
   steps.push(fmt(a)+' '+(k==='-'?'−':k)+' '+fmt(b)+' = '+fmt(v));a=v;
  }return a;
 }
 try{const value=sum();if(i!==ts.length||!steps.length)return null;return {steps,value}}catch{return null}
}
function eq(s){
 const m=s.match(/^([xх]|\d+)([+\-×÷])([xх]|\d+)=(\d+)$/iu);
 if(!m)return null;
 let [,left,k,right,r]=m,isL=/[xх]/i.test(left),isR=/[xх]/i.test(right);
 if(isL===isR)return null;
 let a=Number(isL?right:left),b=Number(r);
 let schedules={
  '+':[b-a,b+' − '+a,'Чтобы найти неизвестное слагаемое, из суммы вычти известное.'],
  '-':isL?[b+a,b+' + '+a,'Чтобы найти уменьшаемое, сложи разность и вычитаемое.']:[a-b,a+' − '+b,'Чтобы найти вычитаемое, из уменьшаемого вычти разность.'],
  '×':[b/a,b+' ÷ '+a,'Чтобы найти неизвестный множитель, раздели произведение на известный множитель.'],
  '÷':isL?[b*a,b+' × '+a,'Чтобы найти делимое, умножь частное на делитель.']:[a/b,a+' ÷ '+b,'Чтобы найти делитель, раздели делимое на частное.']
 };
 const [v,expr,rule]=schedules[k];
 if(!valueOk(v)||v<0||!Number.isInteger(v)||(k==='÷'&&(isL?a===0:v===0)))return null;
 const B=isL?v:a,C=isL?a:v,proof=k==='+'?B+C:k==='-'?B-C:k==='×'?B*C:B/C;
 if(proof!==b)return null;
 return {value:v,unit:'',hints:[rule,'Запиши x = '+expr+' и посчитай.'],steps:['Применим обратное действие: x = '+expr+'.','Вычислим: x = '+fmt(v)+'.','Проверка: '+fmt(B)+' '+k+' '+fmt(C)+' = '+fmt(b)+'.']};
}
function solve(input){
 const original=clean(input);if(!original||original.length>520)return null;
 const raw=original.toLowerCase().replace(/(\d)\s+(?=\d{3}(?:\D|$))/g,'$1');
 let s=raw.replace(/^(?:реши(?:те)? (?:уравнение|пример)|найди(?:те)? (?:значение выражения|значение|x|х)|вычисли(?:те)?|выполни(?:те)? (?:вычисления|действия)|запиши(?:те)? и вычисли(?:те)?)\s*[:.]?\s*/iu,'').replace(/[.?]+$/,'').replace(/\s*=$/,'').trim();
 const short=s.replace(/\s+/g,'').replace(/[*∙·]/g,'×').replace(/[÷/:]/g,'÷').replace(/[−–]/g,'-');
 let r=eq(short);
 if(r)return r;
 r=arithmetic(s);
 if(r){
  const expression=r.steps[0].split(' = ')[0];
  const preferred=s.includes('(')?'Сначала выполни действие в скобках.':/[×х*·∙:÷/]/.test(s)?'Сначала выполняй умножение и деление слева направо.':'Сложение и вычитание выполняй слева направо.';
  return {...r,unit:'',hints:[preferred,'Первое действие: '+expression+'. Посчитай его и продолжи.']};
 }
 const digits=[...raw.matchAll(/\d+(?:[.,]\d+)?/g)]; if(digits.length!==2||/потом|затем|ещ[ёе]|остал|увелич|уменьш|больше|меньше|вместе|вторая|второй|первый день/i.test(raw))return null;
 const time=raw.match(/(\d+(?:[.,]\d+)?)\s*(?:час(?:а|ов)?|ч)(?![а-яё/])/u);
 const speed=raw.match(/(\d+(?:[.,]\d+)?)\s*км\s*\/\s*ч(?![а-яё])/u);
 const dist=raw.match(/(\d+(?:[.,]\d+)?)\s*(?:километр(?:а|ов)?|км)(?![а-яё]|\s*\/)/u);
 const result=(v,unit,rule,k,extra=[])=>valueOk(v)&&v>=0?{value:v,unit,hints:[rule,'Подставь данные: '+k+'. Теперь посчитай.'],steps:[rule,'Подставим данные: '+k+' = '+fmt(v)+' '+unit+'.',...extra]}:null;
 if(time&&speed&&/сколько километров|какое расстояние|какой путь/i.test(raw)){
  return result(num(time[1])*num(speed[1]),'км','Чтобы найти расстояние, умножь скорость на время.',fmt(num(speed[1]))+' × '+fmt(num(time[1])));
 }
 if(time&&dist&&/с какой скоростью|какова скорость|найди скорость/i.test(raw)){
  const a=num(dist[1]),b=num(time[1]);
  return result(a/b,'км/ч','Чтобы найти скорость, раздели расстояние на время.',fmt(a)+' ÷ '+fmt(b));
 }
 if(speed&&dist&&/за сколько (?:часов|времени)|сколько времени|найди время/i.test(raw)){
  const a=num(dist[1]),b=num(speed[1]);
  return result(a/b,'ч','Чтобы найти время, раздели расстояние на скорость.',fmt(a)+' ÷ '+fmt(b));
 }
 const L=raw.match(/длин[аыуеой][^\d.,!?;]{0,40}(\d+(?:[.,]\d+)?)\s*(мм|см|дм|м)(?![а-яё])/u);
 const W=raw.match(/ширин[аыуеой][^\d.,!?;]{0,36}(\d+(?:[.,]\d+)?)\s*(мм|см|дм|м)(?![а-яё])/u);
 if(L&&W&&L[2]===W[2]&&/прямоугольник/i.test(raw)&&!/квадрат/i.test(raw)){
  const a=num(L[1]),b=num(W[1]),u=L[2];
  if(/площад/i.test(raw)&&!/периметр/i.test(raw))return result(a*b,u+'²','Чтобы найти площадь прямоугольника, умножь длину на ширину.',fmt(a)+' × '+fmt(b));
  if(/периметр/i.test(raw)&&!/площад/i.test(raw))return result(2*(a+b),u,'Сложи длину и ширину, затем удвой сумму.', '('+fmt(a)+' + '+fmt(b)+') × 2');
 }
 return null;
}
function check(raw,answer){
 const m=clean(raw).match(/^(?:[xх]\s*=\s*)?(-?\d+(?:[.,]\d+)?)\s*([а-яё0-9²/\s]*)$/iu);
 if(!m||!answer)return false;
 const unit=s=>String(s??'').toLowerCase().replace(/\s+/g,'').replace(/2$/,'²');
 const u=unit(m[2]);return (!u||u===unit(answer.unit))&&Math.abs(num(m[1])-answer.value)<1e-8;
}
return {pdfText,pick,solve,check};
});
