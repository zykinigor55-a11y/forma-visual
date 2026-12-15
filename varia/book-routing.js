(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.VariaBookRouting=api;
})(globalThis,function(){
 const groups=Object.freeze([
  ['math','Математика','Моро и др.'],
  ['russian','Русский язык','Канакина и Горецкий'],
  ['reading','Литературное чтение','Климанова и др.'],
  ['world','Окружающий мир','Плешаков и Крючкова'],
  ['english','Английский язык','Spotlight 4 · Быкова и др.'],
  ['art','ИЗО','Неменская'],
  ['music','Музыка','Критская и др.'],
  ['tech','Технология','Лутцева и Зуева'],
  ['sport','Физкультура','Матвеев']
 ].map(([id,title,authors])=>Object.freeze({id,title,authors})));
 const known=route=>typeof route==='string' && /^(math|russian|reading|world|english):[12]$/.test(route)||/^(art|music|tech|sport):1$/.test(route);
 function normalize(b){
  if(known(b?.route))return b.route;
  if(b?.route==='other')return null;
  const name=String(b?.name||'').toLowerCase().replace(/ё/g,'е');
  if(/тетрад|решебник|гдз|методич/.test(name))return null;
  const group = /математика|моро/.test(name)?'math':/русский\s+язык|канакина|kanakina/.test(name)?'russian':/литературное\s+чтение|климанова/.test(name)?'reading':/окружающий\s+мир|плешаков|крючкова/.test(name)?'world':null;
  const part=/(?:часть\s*|ч\.\s*|ch[_-]*)([12])(?!\d)/.exec(name);
  return group&&part?group+':'+part[1]:null;
 }
 function candidates(books,route){
  if(route==='other')return books;
  return known(route)?books.filter(b=>normalize(b)===route):[];
 }
 function resolve(books,route,page){
  const found=candidates(books,route);
  if(!page)return found.find(b=>b.kind==='pdf')||found[0]||null;
  return found.find(b=>b.kind==='photo'&&Number(b.photoPage)===Number(page))||found.find(b=>b.kind==='pdf')||null;
 }
 return Object.freeze({groups,known,normalize,candidates,resolve});
});

