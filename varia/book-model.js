(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.VariaBookMath=v;})(globalThis,function(){
 function int(value){const s=String(value??'').trim();if(!/^\d{1,4}$/.test(s)||Number(s)<1)return null;return Number(s)}
 function locate(page,printed,pdf,total){
  const p=int(page),a=int(printed),b=int(pdf),n=int(total);
  if([p,a,b,n].some(x=>x===null)||b>n)return null;
  const x=b+p-a;
  return x>=1&&x<=n?x:null;
 }
 function exercise(value){
  const s=String(value??'').trim().replace(/^№\s*/,'').replace(/\s+/g,' ');
  return /^\d{1,4}(?:[.,]\d{1,4})?(?:\s*[-–]\s*\d{1,4})?(?:\s*(?:\([а-яёa-z0-9]+\)|[а-яёa-z]))?$/iu.test(s)?s:null;
 }
 return {int,locate,exercise};
});
