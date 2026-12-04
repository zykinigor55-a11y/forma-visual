(()=>{'use strict';
let pending=null,installed=false,audio=null,busy=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const keys=()=>[...document.querySelectorAll('.forma-signature-install')];
const sync=()=>{const done=installed||standalone();for(const b of keys()){b.classList.toggle('fsk-installed',done);if(done)b.classList.remove('fsk-attention','fsk-show-hint');b.setAttribute('aria-label',done?'FORMA — приложение установлено':'Установить FORMA на главный экран');b.title=done?'FORMA — приложение установлено':'Установить FORMA';}};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;sync()});
window.addEventListener('appinstalled',()=>{pending=null;installed=true;sync()});
function clickSound(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio=audio||new A();audio.resume().then(()=>{const t=audio.currentTime;for(const [delay,len,freq,volume] of [[0,.023,1800,.55],[.032,.016,3300,.35]]){const b=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(d.length*.15));const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=1.1;g.gain.value=volume;s.connect(f);f.connect(g);g.connect(audio.destination);s.start(t+delay)}}).catch(()=>{})}catch{}}

const appleMobile=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const promptKey='forma-ios-install-guide-v1';
let shown=false;
function hint(){
 if(document.getElementById('forma-install-help'))return;
 const done=installed||standalone(),apple=appleMobile(),d=document.createElement('dialog');
 d.id='forma-install-help';d.setAttribute('aria-labelledby','forma-install-title');
 d.style.cssText='position:fixed;inset:0;margin:auto;width:min(90vw,420px);max-height:85vh;overflow:auto;box-sizing:border-box;background:linear-gradient(145deg,#303336,#1d2023);color:#eff0f1;border:1px solid #ad9471;border-radius:20px;padding:24px;box-shadow:0 20px 70px #0009;z-index:2147483647;font:14px/1.5 system-ui';
 const style=document.createElement('style');style.textContent='#forma-install-help::backdrop{background:#0009;backdrop-filter:blur(5px)}';
 const im=document.createElement('img');im.src='./assets/brand/forma-pwa-192.png';im.alt='FORMA';im.style.cssText='display:block;width:76px;height:76px;border-radius:18px;margin:0 auto 12px';
 const h=document.createElement('h2');h.id='forma-install-title';h.textContent=done?'FORMA установлена':'Установить FORMA VISUAL';h.style.cssText='font-size:20px;text-align:center;margin:8px 0';
 const t=document.createElement('p');t.style.cssText='color:#c6c8ca;text-align:center;margin:8px 0 16px';t.textContent=done?'Открывайте приложение с главного экрана.':apple?'Добавьте приложение на экран Домой для полноэкранного режима.':'Добавьте приложение через меню браузера.';
 const steps=document.createElement('ol');steps.style.cssText='padding-left:22px;margin:12px 0 20px;line-height:1.55';
 if(!done)for(const step of apple?['Если сайт открыт внутри другого приложения, откройте его в Safari.','Нажмите «Поделиться» (квадрат со стрелкой вверх).','Выберите «На экран Домой».','Включите «Открыть как веб-приложение», если есть, и нажмите «Добавить».']:['Откройте меню Chrome ⋮.','Выберите «Установить приложение» или «Добавить на главный экран».']){const li=document.createElement('li');li.textContent=step;li.style.marginBottom='9px';steps.append(li);}
 const close=document.createElement('button');close.type='button';close.textContent=done?'Закрыть':'Продолжить в браузере';close.style.cssText='width:100%;padding:13px;border:1px solid #ad9471;border-radius:12px;background:#35383a;color:#fff;font:inherit;cursor:pointer';close.onclick=()=>d.close();
 d.append(style,im,h,t,steps,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});
 if(typeof d.showModal==='function'){try{d.showModal()}catch{d.remove();return}}else{d.setAttribute('open','');close.onclick=()=>d.remove();}
 if(!done&&apple){shown=true;try{localStorage.setItem(promptKey,'1')}catch{}}
}
function autoAppleHint(){
 if(!appleMobile()||standalone()||installed||shown)return;
 try{if(localStorage.getItem(promptKey)==='1')return}catch{}
 const root=document.documentElement;
 const maybe=()=>{if(root.classList.contains('forma-intro-pending')||root.classList.contains('forma-studio-booting')||document.visibilityState==='hidden')return;observer.disconnect();document.removeEventListener('visibilitychange',maybe);hint()};
 const observer=new MutationObserver(maybe);observer.observe(root,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',maybe);maybe();
}
document.addEventListener('click',async e=>{const b=e.target.closest('.forma-signature-install');if(!b||busy)return;b.classList.add('fsk-pressed');b.classList.remove('fsk-show-hint');clickSound();try{navigator.vibrate?.(16)}catch{}setTimeout(()=>b.classList.remove('fsk-pressed'),150);if(installed||standalone()){hint();return;}if(!pending){hint();return;}const p=pending;pending=null;busy=true;try{await p.prompt();const choice=await p.userChoice;if(choice?.outcome==='accepted'){installed=true;sync()}}catch{hint()}finally{busy=false;sync()}});
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('./forma-pwa-sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{const check=()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{})};check();document.addEventListener('visibilitychange',check)}).catch(e=>console.warn('FORMA install',e));
sync();autoAppleHint();if(!standalone()){keys().forEach(b=>b.classList.add('fsk-attention','fsk-show-hint'));setTimeout(()=>keys().forEach(b=>b.classList.remove('fsk-show-hint')),3500);setTimeout(()=>keys().forEach(b=>b.classList.remove('fsk-attention')),40000);}
})();