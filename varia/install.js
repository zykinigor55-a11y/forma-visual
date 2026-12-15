(()=>{
 const model=window.VariaInstallModel;
 let pending=null,installed=false,requesting=false,lastControl=null;
 const standalone=matchMedia('(display-mode: standalone)');
 const platform=model.device(navigator.userAgent,navigator.platform,navigator.maxTouchPoints);
 const selector='#install, [data-varia-install]';
 const isInstalled=()=>model.hide(installed,standalone.matches,navigator.standalone===true);
 function update(){for(const b of document.querySelectorAll(selector)){b.hidden=isInstalled();b.disabled=requesting;}
  for(const box of document.querySelectorAll('[data-varia-install-entry]'))box.hidden=isInstalled();}
 function fallback(){
  const dialog=document.getElementById('instructions');if(!dialog||dialog.open)return;
  const list=dialog.querySelector('ol');list.replaceChildren(...model.hints(platform).map(line=>{const el=document.createElement('li');el.textContent=line;return el;}));
  dialog.querySelector('output').textContent='';dialog.showModal();
 }
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();pending=event;update();
 });
 window.addEventListener('appinstalled',()=>{
  installed=true;pending=null;const dialog=document.getElementById('instructions');if(dialog?.open)dialog.close();update();
 });
 standalone.addEventListener?.('change',update);
 document.addEventListener('click',async(event)=>{
  const control=event.target.closest?.(selector);if(!control||isInstalled()||requesting)return;
  lastControl=control;
  if(!pending){fallback();return}
  const native=pending;pending=null;requesting=true;update();
  try{await native.prompt();await native.userChoice;}catch{fallback();}
  finally{requesting=false;update();}
 });
 document.addEventListener('DOMContentLoaded',()=>{
  const dialog=document.getElementById('instructions');update();
  document.addEventListener('varia-install-refresh',update);
  dialog.querySelector('#copyApp').onclick=async()=>{
   const link=new URL('./',location.href).href;
   try{await navigator.clipboard.writeText(link);dialog.querySelector('output').textContent='Ссылка скопирована';}
   catch{dialog.querySelector('output').textContent=link;}
  };
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{if(lastControl?.isConnected&&!lastControl.hidden)lastControl.focus({preventScroll:true});});
 });
})()
