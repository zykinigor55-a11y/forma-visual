(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.VariaPublisherCatalog=api;
})(globalThis,function(){
 const books=[
  ['Математика','Моро и др.',16023,16024],
  ['Русский язык','Канакина, Горецкий',16449,16450],
  ['Литературное чтение','Климанова, Горецкий и др.',14617,12983],
  ['Окружающий мир','Плешаков, Крючкова',16477,16478]
 ].map(([title,authors,...ids])=>Object.freeze({title,authors,parts:Object.freeze(ids.map(id=>'https://media.prosv.ru/content/item/'+id+'/'))}));
 const school='https://endirey3.dagestanschool.ru/upload/dagscendirey3_new/files/';
 const freeSources=[
  {book:0,part:1,year:'2015',url:school+'ed/9a/ed9a54bc5b0e2cbcd6c43c99a7e5b957.pdf'},
  {book:0,part:2,year:'2015',url:school+'4c/3d/4c3deef419181c9a723edf3b5eee886b.pdf'}
 ].map(Object.freeze);
 return Object.freeze({freeSources:Object.freeze(freeSources),books:Object.freeze(books),bookName:(b,n)=>b.title+' · '+b.authors+' · 4 класс · часть '+n});
});
