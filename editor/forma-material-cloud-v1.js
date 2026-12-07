/* FORMA cloud publishing client. Load only in admin Material Studio. */
(()=>{'use strict';
const endpoint='https://dom-render-nanobanana.onrender.com/api/materials/publish';
const indexURL=new URL('./assets/pbr-published/index.json',location.href);
let key='', busy=false;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function publish(record,onStatus=()=>{}){
 if(busy)throw Error('Публикация уже выполняется');
 if(!key){key=prompt('Ключ администратора FORMA (только на текущую сессию)')||'';if(!key)throw Error('Публикация отменена')}
 busy=true;
 try{
 onStatus('Сохранено локально. Отправляем карты в GitHub…');
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(record)});
 const result=await response.json();
 if(response.status===401)key='';
 if(!response.ok||result.state!=='committed')throw Error(result.error||'Не удалось сохранить в GitHub');
 onStatus('GitHub: коммит создан. Проверяем публикацию сайта…');
 for(let i=0;i<30;i++){
 try{const url=new URL(indexURL);url.searchParams.set('v',String(Date.now()));const r=await fetch(url,{cache:'no-store'});if(r.ok){const index=await r.json();if(index.materials?.some(x=>x.id===result.id&&x.updated===result.revision)){onStatus('✓ Опубликовано на сайте');return {...result,state:'published'}}}}catch{}
 await pause(4000);
 }
 onStatus('Сохранено в GitHub. Публикация сайта ещё не подтверждена.');
 return result;
 }finally{busy=false}
}
window.FormaMaterialCloud={publish};
})();
