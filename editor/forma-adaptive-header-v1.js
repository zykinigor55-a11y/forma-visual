export function installAdaptiveHeader({openHouseParts}){
 const header=document.querySelector('#shell>header'),more=document.querySelector('#moreR75'),nav=more?.querySelector('nav');if(!header||!nav)return;
 document.querySelector('#housePartsOpenR389')?.addEventListener('click',openHouseParts);
 const ids=['quickImportR346','quickPdfR346','graphicsR105','pathTraceR72Button','motionOpenR156','undo','redo'];
 const interior=header.querySelector('a[href^="forma-interior-lab"]');
 const nodes=[...ids.map(id=>document.getElementById(id)),interior].filter(Boolean);
 const homes=new Map(nodes.map(node=>{const marker=document.createComment('header-action');node.before(marker);return [node,marker];}));
 // Desktop-only: mouse/trackpad and non-touch device.
 const root=document.documentElement,body=document.body;
 const pcQuery=matchMedia('(min-width: 1100px) and (hover: hover) and (pointer: fine)');
 const isPC=()=>pcQuery.matches&&Number(navigator.maxTouchPoints||0)===0&&!/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)&&!/Android|iPhone|iPad/i.test(navigator.userAgentData?.platform||'');
 const home=document.getElementById('formaMainMenuExit'),homeMarker=document.createComment('pc-home-origin');
 home?.before(homeMarker);
 const library=document.getElementById('p47LibraryToggle'),inspector=document.getElementById('p47InspectorToggle');
 const labels=[[home?.querySelector('.menu-label'),'Главная'],[more.querySelector('summary'),'Ещё ▾'],[library,'Библиотека'],[inspector,'Параметры']].filter(([el])=>el).map(([el,label])=>({el,label,original:el.textContent}));
 const style=document.createElement('style');style.id='forma-pc-workspace-style';style.textContent="\nhtml.forma-pc #shell>header{min-height:64px!important;padding:8px 14px!important;gap:8px!important;flex-wrap:wrap!important}\nhtml.forma-pc{--pc-top:#38383a;--pc-bottom:#252629;--pc-edge:#565049;--pc-text:#eee8df;--pc-accent:#ccb292}\nhtml.forma-pc[data-forma-theme=light]{--pc-top:#fffdfa;--pc-bottom:#e2ded5;--pc-edge:#bfb5a7;--pc-text:#302d28}\nhtml.forma-pc #shell>header .header-right{flex:1 1 420px!important;gap:7px!important}\nhtml.forma-pc #shell>header :is(#projectOpenR6,#save,#pathTraceR72Button,#p47LibraryToggle,#p47InspectorToggle,#housePartsOpenR389,#undo,#redo,#formaMainMenuExit,.forma-studio-mode-switch),html.forma-pc #shell #moreR75>summary{min-height:38px!important;padding:8px 11px!important;display:inline-flex!important;align-items:center;justify-content:center;gap:6px;border:1px solid var(--pc-edge)!important;border-radius:9px!important;background:linear-gradient(180deg,var(--pc-top),var(--pc-bottom))!important;color:var(--pc-text)!important;font-size:12px!important;font-weight:600!important;white-space:nowrap;box-shadow:inset 0 1px 0 #ffffff17,0 2px 3px #0003!important;text-decoration:none}\nhtml.forma-pc #shell>header :is(#formaMainMenuExit,#save,#pathTraceR72Button){background:linear-gradient(180deg,#e1cbb0,var(--pc-accent))!important;border-color:#c3a789!important;color:#241e18!important}\nhtml.forma-pc #shell>header #formaMainMenuExit .menu-label{display:inline!important;margin-left:2px!important}\nhtml.forma-pc #shell>header #formaMainMenuExit svg{width:18px!important;height:18px!important}\nhtml.forma-pc #shell>header :is(button,a,summary):focus-visible{outline:2px solid var(--pc-accent)!important;outline-offset:3px}\nhtml.forma-pc #shell>header :is(button,a,summary):active{transform:translateY(1px);box-shadow:inset 0 2px 3px #0003!important}\nhtml.forma-pc #shell>header #moreR75>summary{min-width:76px!important;list-style:none}\nhtml.forma-pc #shell>header #moreR75>summary::-webkit-details-marker{display:none}\nhtml.forma-pc #shell #moreR75>nav{width:min(360px,calc(100vw - 24px))!important;padding:9px!important;border-radius:13px!important;box-shadow:0 12px 30px #0005!important}\nhtml.forma-pc #shell #moreR75>nav :is(button,a){font-size:13px!important;min-height:38px!important}\nhtml.forma-pc body.p47-ready #left{width:294px!important;border-radius:13px!important;box-shadow:0 6px 20px #0003!important}\nhtml.forma-pc body.p47-ready.p47-library-collapsed #left{width:82px!important}\nhtml.forma-pc body.p47-ready #right{width:310px!important;border-radius:13px!important;box-shadow:0 6px 20px #0003!important}\nhtml.forma-pc body.p47-ready #tools button{min-height:44px!important;font-size:10px!important;line-height:1.15!important;border-radius:9px!important}\nhtml.forma-pc body.p47-ready #tools{overflow-y:auto!important;scrollbar-width:thin}\nhtml.forma-pc body.p47-ready #library .choice{font-size:12px!important;border-radius:10px!important}\nhtml.forma-pc body.p47-ready #right :is(label,summary){font-size:13px!important;line-height:1.4!important}\nhtml.forma-pc body.p47-ready #desktopInspectorTabs button{min-height:35px!important;font-size:12px!important}\nhtml.forma-pc body.p47-ready #house11DockR4[data-collapsed=true]{width:min(260px,40vw)!important;padding:5px!important;bottom:14px!important;border-radius:12px!important}\nhtml.forma-pc body.p47-ready #house11DockR4[data-collapsed=true] #house11DockToggleR353{min-height:38px!important;font-size:13px!important}\n";document.head.append(style);
 let pcActive=false,previous=null;
 const syncPC=()=>{
   const pc=isPC();if(pc===pcActive)return pc;
   pcActive=pc;root.classList.toggle('forma-pc',pc);
   if(pc){
     previous={library:body.classList.contains('p47-library-collapsed'),inspector:body.classList.contains('p47-inspector-collapsed')};
     if(home)header.prepend(home);
     labels.forEach(({el,label})=>el.textContent=label);
     if(body.classList.contains('p47-ready'))body.classList.add('p47-library-collapsed','p47-inspector-collapsed');
     const dock=document.getElementById('house11DockR4'),toggle=document.getElementById('house11DockToggleR353');
     if(dock&&toggle&&dock.dataset.collapsed!=='true')toggle.click();
   }else{
     if(home&&homeMarker.parentNode)homeMarker.after(home);
     labels.forEach(({el,original})=>el.textContent=original);
     if(previous){body.classList.toggle('p47-library-collapsed',previous.library);body.classList.toggle('p47-inspector-collapsed',previous.inspector);}
   }
   return pc;
 };
 const apply=()=>{const pc=syncPC();for(const node of nodes){const compact=pc? !['pathTraceR72Button','undo','redo'].includes(node.id)&&node!==interior : window.innerWidth<((node.id==='undo'||node.id==='redo')?851:1600);const marker=homes.get(node);if(compact){if(node.parentNode!==nav)nav.append(node);}else if(node.parentNode!==marker.parentNode)marker.after(node);}
 const bottom=Math.ceil(header.getBoundingClientRect().bottom)+4;document.documentElement.style.setProperty('--forma-header-bottom',bottom+'px');};
 pcQuery.addEventListener?.('change',apply);
 const observer=new ResizeObserver(apply);observer.observe(header);window.addEventListener('resize',apply,{passive:true});
 more.addEventListener('click',event=>{if(event.target.closest('nav button,nav a'))more.open=false;});
 document.addEventListener('pointerdown',event=>{if(more.open&&!more.contains(event.target))more.open=false;});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')more.open=false;});apply();
}
