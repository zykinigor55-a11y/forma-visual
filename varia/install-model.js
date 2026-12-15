(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.VariaInstallModel=v;})(globalThis,function(){
 const device=(ua,platform,touches)=>/iPad|iPhone|iPod/i.test(ua)||platform==='MacIntel'&&touches>1?'ios':/Android/i.test(ua)?'android':'desktop';
 const hide=(installed,standalone,appleStandalone)=>Boolean(installed||standalone||appleStandalone);
 const hints=p=>p==='ios'?['Открой VARIA в Safari.','Нажми «Поделиться». Если кнопки не видно, открой меню «Ещё».','Выбери «На экран Домой». Включи «Открывать как веб-приложение», если есть такой пункт, и нажми «Добавить».']:p==='android'?['Открой VARIA в Chrome, а не внутри чата.','Нажми ⋮ и выбери «Добавить на главный экран» или «Установить приложение».','Подтверди установку. Ищи значок VARIA на главном экране.']:['Открой VARIA в Chrome или Edge.','Выбери «Установить» в адресной строке или меню браузера. В Safari на Mac: «Файл» → «Добавить в Dock».'];
 return {device,hide,hints};
});
