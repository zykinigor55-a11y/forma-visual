(()=>{
 let pending,installed=false
 const standalone=matchMedia('(display-mode: standalone)')
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const android=/Android/i.test(navigator.userAgent)
 const update=()=>{
  const b=document.getElementById('install')
  if(b)b.hidden=installed||standalone.matches||navigator.standalone===true
 }
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  pending=event
  document.getElementById('instructions')?.close()
  update()
 })
 window.addEventListener('appinstalled',()=>{installed=true;pending=null;update()})
 standalone.addEventListener?.('change',update)
 document.addEventListener('DOMContentLoaded',()=>{
  let b=document.getElementById('install'),dialog=document.getElementById('instructions')
  update()
  b.onclick=async()=>{
   if(pending){
    let event=pending;pending=null
    try{await event.prompt();await event.userChoice;return}catch{}
   }
   let steps=ios?['Открой эту страницу в Safari.','Нажми «Поделиться» — квадрат со стрелкой вверх. Если кнопки нет, открой меню «Ещё».','Выбери «На экран Домой». Включи «Открывать как веб-приложение», если есть такой пункт, и нажми «Добавить».']:android?['Открой эту страницу в Chrome.','Нажми ⋮ и выбери «Добавить на главный экран» или «Установить приложение».','Подтверди установку.']:['Открой страницу в Chrome или Edge.','В адресной строке или меню браузера выбери установку приложения. В Safari на Mac выбери «Файл» → «Добавить в Dock».']
   dialog.querySelector('ol').replaceChildren(...steps.map(s=>{let li=document.createElement('li');li.textContent=s;return li}))
   dialog.showModal()
  }
  dialog.querySelector('#copyApp').onclick=async e=>{
   let link=new URL('./',location.href).href
   try{await navigator.clipboard.writeText(link)}catch{dialog.querySelector('output').textContent=link;return}
   dialog.querySelector('output').textContent='Ссылка скопирована'
  }
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 })
})()
