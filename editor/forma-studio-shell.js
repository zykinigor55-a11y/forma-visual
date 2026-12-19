import {premiumIcon} from './forma-premium-icons.js';
import {mainNavIcon} from './forma-main-nav-icons.js?v=R178';
import {mountAngles} from './forma-angles-launcher.js?v=angles13';
/* A single active workspace; existing controls are moved, never duplicated. */
const $=(s,r=document)=>r.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
export const studioIcon=id=>premiumIcon(id==='angles'?'camera':id);
const tasks=[['render','Экстерьеры','AI-фоторендер'],['interior','Интерьеры','AI-фоторендер'],['materials','Материалы','Цвет и фактура поверхности'],['landscape','Благоустройство','Растения, дорожки и свет на готовом рендере'],['landscape-project','Ландшафтный проект','Генплан участка · точный вид сверху'],['atmosphere','Атмосфера','Цвет и характер фотографии'],['plan','Проектирование интерьера','Чертёж 2D / 3D · стены, мебель и встроенные шкафы'],['animation','FORMA CINEMA','Камера и видео'],['angles','Новый ракурс','Камера, свет и объекты на готовом фото']];
let workspace=null,moves=[],active=null,bypass=false,origin=null;const confirmedSources=new Set();
const bindingKey=snap=>snap?`${active}:${snap.projectId}:${snap.sourceKey}`:'';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function move(el,to){if(!el)return;const marker=document.createComment('studio-workspace');el.before(marker);moves.push([el,marker]);to.append(el);}
function nativeClick(selector){const b=$(selector);if(!b)return;bypass=true;try{b.click();}finally{bypass=false;}}
export function closeWorkspace(){
 if(window.FORMA_ART_BRIDGE?.snapshot()?.busy){window.FORMA_ART_BRIDGE.notify('Дождитесь завершения обработки кадра.');return false;}
 if(!workspace)return true;
 window.FORMA_SUN_STUDIO?.close();
 document.dispatchEvent(new CustomEvent('forma:workspace-close',{detail:{id:active}}));
 for(const [el,marker] of moves.reverse()){if(el.id==='dialogCover')el.hidden=true;if(el.classList?.contains('viewer-card'))el.classList.remove('studio-hide-viewer');marker.replaceWith(el);}moves=[];
 const progress=$('#renderProgress');if(progress&&workspace.contains(progress))document.body.append(progress);workspace.close();workspace.remove();workspace=null;active=null;document.body.classList.remove('fa-studio-tool-open');
 document.body.classList.remove('forma-interior-mode');$$('.rail-nav .active,.mobile-nav .active').forEach(e=>e.classList.remove('active'));origin?.focus({preventScroll:true});refreshHome();return true;
}
function refreshSource(){if(!workspace||active==='angles')return;const snap=window.FORMA_ART_BRIDGE?.snapshot(),available=!!snap?.hasSource&&!snap.demo,isCustom=['frames','plan'].includes(active);const need=!isCustom&&(!available||!confirmedSources.has(bindingKey(snap)));workspace.classList.toggle('needs-source',need);const sun=$('[data-studio-sun]',workspace);if(sun)sun.disabled=!available;const existing=$('[data-studio-existing]');if(existing)existing.disabled=!available;const tag=$('#studioSourceState');if(tag)tag.textContent=available?snap.projectName||'Изображение проекта':'Загрузите изображение для начала работы';}

function mountDialog(id,title){
 workspace=document.createElement('dialog');workspace.id='formaStudioWorkspace';workspace.className='fa-studio-workspace';workspace.dataset.tool=id;
 workspace.setAttribute('aria-labelledby','studioWorkspaceTitle');workspace.innerHTML=`<header class="fa-studio-work-head"><div class="fa-studio-work-brand">${studioIcon(id)}<div><small>ФОРМА / СТУДИЯ</small><h1 id="studioWorkspaceTitle">${escape(title)}</h1></div></div><div>${id==='render'?`<button type="button" data-studio-sun>${studioIcon('atmosphere')} Положение солнца</button>`:''}<button type="button" data-studio-gallery>Галерея</button><button type="button" data-studio-upload>Загрузить изображение</button><button type="button" data-studio-exit aria-label="Вернуться в студию">×</button></div></header><div class="fa-studio-source-state" id="studioSourceState"></div><div class="fa-studio-source-gate"><span>${studioIcon('project')}</span><h2>С чего начнём?</h2><p>Загрузите фотографию, рендер или скриншот модели.</p><button type="button" class="fa-studio-primary" data-studio-upload>Выбрать изображение</button><button type="button" data-studio-existing>Использовать текущий кадр</button></div><div class="fa-studio-work-body"><section class="fa-studio-view" id="studioView"></section><section class="fa-studio-controls" id="studioControls"></section></div><footer class="fa-studio-work-footer"><span>Исходник и результаты сохраняются в проекте</span>${id==='render'?'<button type="button" data-studio-tool="landscape">Благоустройство кадра</button>':''}<button type="button" data-studio-exit>Вернуться в студию</button></footer>`;
 document.body.append(workspace);workspace.addEventListener('cancel',e=>{e.preventDefault();const cover=$('#dialogCover');if(cover&&!cover.hidden){cover.hidden=true;return;}closeWorkspace();});
 workspace.addEventListener('click',e=>{if(e.target.closest('[data-studio-sun]')){window.FORMA_INTERIORS?.setScene?.('exterior');const sun=$('#formaSunStudio');if(sun&&!workspace.contains(sun))move(sun,workspace);window.FORMA_SUN_STUDIO?.open();return;}if(e.target.closest('[data-studio-exit]'))closeWorkspace();if(e.target.closest('[data-studio-upload]')){const own=['frames','plan'].includes(active)?workspace.querySelector('#fsSource'):null;if(own){own.disabled=false;own.click();}else{const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.hidden=true;workspace.append(input);input.addEventListener('change',async()=>{const file=input.files?.[0];if(!file)return;try{await window.FORMA_ART_BRIDGE.uploadFile(file);const snap=window.FORMA_ART_BRIDGE.snapshot();confirmedSources.add(bindingKey(snap));refreshSource();}catch(error){window.FORMA_ART_BRIDGE.notify(error.message);}finally{input.remove();}},{once:true});input.click();}}if(e.target.closest('[data-studio-existing]')){const snap=window.FORMA_ART_BRIDGE.snapshot();if(snap.hasSource&&!snap.demo){confirmedSources.add(bindingKey(snap));refreshSource();}}});
 move($('#dialogCover'),workspace);move($('#toast'),workspace);workspace.showModal();document.body.classList.add('fa-studio-tool-open');refreshSource();
}
export async function openWorkspace(id,mode='detail'){
 if(bypass)return;if(workspace&&active===id)return;if(!closeWorkspace())return;
 origin=document.activeElement;active=id;
 if(id==='angles'){workspace=mountAngles({icon:studioIcon(id),close:closeWorkspace});return;}
 if(id==='enhance'){
  active=null;
  const opened=window.FORMA_RESULT_FOCUS?.openForEnhancement?.();
  if(!opened)window.FORMA_ART_BRIDGE?.notify?.('Для улучшения сначала создайте или выберите готовый рендер проекта.');
  return;
 }
 if(id==='world'){active=null;window.location.assign('forma-world.html');return;}
 if(id==='plan'){active=null;window.location.assign('forma-interior-lab.html?v=wardrobe37');return;}
 if(id==='landscape-project'){active=null;window.location.assign('forma-landscape-2d.html?v=56');return;}
 if(id==='landscape'||id==='atmosphere'){active=null;window.FORMA_ART_DIRECTION?.[id==='landscape'?'openLandscape':'openAtmosphere']();return;}
 if(id==='nodes'){active=null;window.FORMA_NODES?.open();return;}
 const task=tasks.find(t=>t[0]===id);mountDialog(id,id==='render'?'Рендер':task?.[1]||({project:'Проект',settings:'Настройки',frames:'Детали и серии'}[id]||id));
 const isCustom=['frames','plan'].includes(id);
 if(isCustom){workspace.classList.remove('needs-source');document.dispatchEvent(new CustomEvent('forma:workspace-open',{detail:{id,mode,view:$('#studioView'),controls:$('#studioControls')}}));return;}
 if(id==='interior'){bypass=true;window.FORMA_INTERIORS?.open();bypass=false;}else{
  if(id==='render')window.FORMA_INTERIORS?.setScene?.('exterior');
  nativeClick(`[data-nav="${{render:'environment',settings:'parameters'}[id]||id}"]`);
  if(id==='render')window.FORMA_INTERIORS?.setScene?.('exterior');
 }
 move($('.viewer-card'),$('#studioView'));
 if(id==='project')workspace.classList.remove('needs-source');
 const panel=$('#'+({render:'environment',interior:'environment',settings:'parameters'}[id]||id)+'Panel');move(panel,$('#studioControls'));
 if(panel){panel.classList.add('active');panel.hidden=false;}
 if(id==='render'||id==='interior'||id==='materials')move($('.inspector-footer'),$('#studioControls'));
 if(id==='animation'){
  const section=$('.anim-preview-shell',panel);if(section)move(section,$('#studioView'));
  $('.viewer-card',workspace)?.classList.add('studio-hide-viewer');nativeClick('[data-anim-source="project"]');
  if(window.FORMA_CINEMA_UI)window.FORMA_CINEMA_UI.enhance();
 }
 document.dispatchEvent(new CustomEvent('forma:workspace-open',{detail:{id,view:$('#studioView'),controls:$('#studioControls')}}));
}
let presentationLoad=null;
function mountPresentation(){
 const host=$('#formaLandscapeKinetic');if(!host)return Promise.resolve(null);
 if(!presentationLoad){presentationLoad=import('./forma-landscape-kinetic.js?v=36133').then(m=>{m.mountLandscapeKinetic(host);const link=host.querySelector('.flk-actions a');if(link)link.href='forma-landscape-2d.html?v=56';return host;}).catch(e=>{host.dataset.ready='';presentationLoad=null;host.textContent='Не удалось загрузить презентацию. Нажмите «Презентация», чтобы повторить.';console.warn('FORMA presentation',e);return null;});}
 return presentationLoad;
}
async function openPresentation(){
 if(!closeWorkspace())return;
 const host=await mountPresentation();if(!host)return;
 host.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
 host.formaReplay?.();
}
function refreshHome(){
 const host=$('#studioRecent');if(!host)return;let data={};try{data=JSON.parse(localStorage.getItem('domrender_mvp_projects_v1')||'{}')}catch{}
 const projects=(data.projects||[]).filter(p=>!p.demo).slice(0,6);
 host.innerHTML=projects.length?projects.map(p=>`<div class="fa-studio-recent" style="gap:8px"><button type="button" data-studio-project="${escape(p.id)}" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;padding:0;border:0;background:transparent;color:inherit;text-align:left"><span>${studioIcon('project')}</span><b style="overflow-wrap:anywhere">${escape(p.name||'Проект')}</b></button><button type="button" data-studio-project-gallery="${escape(p.id)}" style="flex:none;border:1px solid #8b7963;border-radius:7px;padding:8px 10px;background:transparent;color:var(--fs-text);font-size:12px;white-space:nowrap" aria-label="Галерея проекта ${escape(p.name||'Проект')}">Галерея</button><i aria-hidden="true">↗</i></div>`).join(''):'<div class="fa-studio-empty"><span>Ваш первый проект</span><p>Загрузите скриншот модели или готовый рендер. Все дальнейшие кадры останутся вместе.</p></div>';
 // Project cards use the studio icons; photos are available inside the gallery.
}
function init(){
 document.body.classList.add('fa-unified-studio');
 const home=document.createElement('section');home.id='formaStudioHome';home.innerHTML=`<div class="fa-studio-home-heading"><div><small>ФОРМА / РАБОЧАЯ СТУДИЯ</small><h1>Пространство для архитектуры.</h1><p>Создайте проект из изображения, вернитесь к своим кадрам или откройте готовую 3D-сцену.</p></div><div class="fa-studio-main-actions"><button type="button" class="fa-studio-primary" data-studio-new>Создать проект</button><button type="button" class="fa-studio-gallery-launch" data-studio-my-projects>Мои проекты</button><a class="fa-studio-gallery-launch" href="./forma-house11-r36.html?direct=1&amp;v=ux-entry-r1">Демо 3D</a></div></div><section class="flk-card" id="formaLandscapeKinetic" aria-label="Анимированная архитектурная презентация"><div><small>ПРОЕКТНАЯ СТУДИЯ</small><h2>Ландшафтная архитектура</h2><p>Генплан · 3D · Инженерия</p></div><div>Загрузка презентации…</div></section><div class="fa-studio-task-grid"><a class="fa-studio-task" href="./forma-house11-r36.html?direct=1&amp;v=36142" aria-label="3D-редактор: дом и окружение">${mainNavIcon('build')}<strong>3D-редактор</strong><small>Дом и окружение</small><span>↗</span></a><a class="fa-studio-task" href="./forma-landscape-2d.html?v=56" aria-label="Ландшафт: генплан и участок">${mainNavIcon('trees')}<strong>Ландшафт</strong><small>Генплан и участок</small><span>↗</span></a>${tasks.filter(([id])=>!['landscape','landscape-project','atmosphere'].includes(id)).map(([id,name,desc])=>`<button id="faStudioTool-${id}" type="button" data-studio-tool="${id}" aria-label="${name}: ${desc}" class="fa-studio-task">${studioIcon(id)}<strong>${name}</strong><small>${desc}</small><span>↗</span></button>`).join('')}</div><div class="fa-studio-section-title"><h2>Последние проекты</h2><button type="button" data-studio-tool="project">Все проекты ↗</button></div><div id="studioRecent"></div><div class="fa-studio-utilities"><button type="button" class="forma-studio-intro-link" data-studio-intro>Заставка FORMA</button><button type="button" data-studio-presentation>▷ Презентация</button><button type="button" data-studio-tool="nodes">${studioIcon('nodes')}Сценарии<span>Соберите цепочку обработки</span></button><button type="button" data-studio-tool="settings">${studioIcon('settings')}Настройки<span>Формат и качество</span></button></div>`;
 $('.topline')?.after(home);
 mountPresentation();
 const bottom=$('.mobile-nav');if(bottom){
 const indicator=document.createElement('i');indicator.className='forma-nav-follow';indicator.setAttribute('aria-hidden','true');bottom.append(indicator);
 let selected=bottom.querySelector('button.active')||bottom.querySelector('button'),hover=null;
 const position=(target,preview=false)=>{if(!target||!target.getClientRects().length){indicator.style.opacity='0';return;}const r=target.getBoundingClientRect(),p=bottom.getBoundingClientRect();indicator.style.setProperty('--nav-x',(r.left-p.left+bottom.scrollLeft+r.width*.19)+'px');indicator.style.setProperty('--nav-w',r.width*.62+'px');indicator.classList.toggle('is-preview',preview);indicator.style.opacity='1';};
 const show=()=>position(hover||selected,!!hover);
 bottom.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&e.pointerType!=='touch'){hover=b;show()}});
 bottom.addEventListener('pointerleave',()=>{hover=null;show()});
 bottom.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){hover=b;show()}});
 bottom.addEventListener('pointerup',()=>{hover=null;show()});
 bottom.addEventListener('pointercancel',()=>{hover=null;show()});
 bottom.addEventListener('focusin',e=>{const b=e.target.closest('button');if(b){hover=b;show()}});
 bottom.addEventListener('focusout',()=>{hover=null;show()});
 document.addEventListener('click',e=>{const b=e.target.closest('.mobile-nav button');if(b){selected=b;hover=null;show()}},true);
 new ResizeObserver(show).observe(bottom);bottom.addEventListener('scroll',show,{passive:true});requestAnimationFrame(show);
 }

 // Portfolio is intentionally static on the home screen; all landscape tools remain in the grid.
 // Расширенный каталог находится в отдельной вкладке «Инструменты» кабинета.
 document.addEventListener('click',e=>{
  if(bypass)return;if(e.target.closest('[data-studio-intro]')){window.FORMA_INTRO?.replay();return;}if(e.target.closest('[data-studio-presentation]')){e.preventDefault();e.stopImmediatePropagation();openPresentation();return;}const projectGallery=e.target.closest('[data-studio-project-gallery]');if(projectGallery){e.preventDefault();e.stopImmediatePropagation();if(closeWorkspace()){window.FORMA_CABINET?.open('gallery');window.DOM_RENDER_GALLERY?.openProject?.(projectGallery.dataset.studioProjectGallery);}return;}if(e.target.closest('[data-studio-enhance]')){e.preventDefault();e.stopImmediatePropagation();openWorkspace('enhance');return;}if(e.target.closest('[data-studio-gallery]')){e.preventDefault();e.stopImmediatePropagation();if(closeWorkspace()){window.FORMA_CABINET?.open('gallery');window.DOM_RENDER_GALLERY?.openProject?.('all');}return;}if(e.target.closest('.top-actions [data-studio-action=commands]')){e.preventDefault();e.stopImmediatePropagation();closeWorkspace();$('#formaStudioHome').scrollIntoView({behavior:'smooth'});return;}const tool=e.target.closest('[data-studio-tool]');
  if(e.target.closest('[data-studio-my-projects]')){e.preventDefault();openWorkspace('project').then(()=>{if(active==='project')$('#projectSwitch')?.click();});return;}
  if(tool){e.preventDefault();e.stopImmediatePropagation();openWorkspace(tool.dataset.studioTool);return;}
  if(e.target.closest('[data-studio-new]')){e.preventDefault();window.FORMA_ART_BRIDGE.promptNewProject(()=>openWorkspace('project'));return;}
  const project=e.target.closest('[data-studio-project]');if(project){const selector=`[data-project="${CSS.escape(project.dataset.studioProject)}"]`;window.FORMA_ART_BRIDGE.selectProject(project.dataset.studioProject).then(()=>openWorkspace('project'));return;}
  const nav=e.target.closest('.rail-nav [data-nav],.mobile-nav [data-mobile],.fa-interior-nav,.fa-interior-mobile,.fa-flow-rail,.fa-flow-mobile');
  if(nav){const id=nav.classList.contains('fa-flow-rail')||nav.classList.contains('fa-flow-mobile')?'nodes':nav.classList.contains('fa-interior-nav')||nav.classList.contains('fa-interior-mobile')?'interior':({environment:'render',variants:'angles',parameters:'settings'}[nav.dataset.nav||nav.dataset.mobile]||nav.dataset.nav||nav.dataset.mobile);e.preventDefault();e.stopImmediatePropagation();openWorkspace(id,id==='frames'?'series':'detail');}
  if(e.target.closest('#faInteriorLightStudio')){e.preventDefault();e.stopImmediatePropagation();window.FORMA_INTERIORS?.openLighting();return;}
  if(e.target.closest('#formaSceneQuickOpen,#formaSunStudioLauncher')){e.preventDefault();e.stopImmediatePropagation();if(closeWorkspace())window.FORMA_SUN_STUDIO?.open();return;}
  if(e.target.closest('#viewAllVariants')){e.preventDefault();e.stopImmediatePropagation();openWorkspace('frames');return;}
  if(e.target.closest('#batchToggle,#renderSetupBatch')){e.preventDefault();e.stopImmediatePropagation();openWorkspace('frames','series');}
 },true);
 document.addEventListener('forma:source-uploaded',()=>{if(active==='interior')window.FORMA_INTERIORS?.setScene('interior');if(active==='render')window.FORMA_INTERIORS?.setScene('exterior');const snap=window.FORMA_ART_BRIDGE?.snapshot();if(workspace&&snap?.hasSource&&!snap.demo)confirmedSources.add(bindingKey(snap));refreshHome();refreshSource();});
 document.addEventListener('forma:project-updated',()=>{refreshHome();refreshSource();});
 const breadcrumb=$('#breadcrumbName');if(breadcrumb)new MutationObserver(()=>{refreshHome();refreshSource();}).observe(breadcrumb,{childList:true,subtree:true,characterData:true});
 document.addEventListener('change',e=>{if(e.target.id==='sourceFile'){const tick=setInterval(()=>{refreshSource();if(!workspace||!workspace.classList.contains('needs-source'))clearInterval(tick);},200);setTimeout(()=>clearInterval(tick),12000);}});
 document.querySelectorAll('[data-nav="variants"],[data-mobile="variants"]').forEach(button=>{button.title='Новый ракурс';button.setAttribute('aria-label','Новый ракурс');const label=button.querySelector('.rail-name,span');if(label)label.textContent='Ракурс';});
 document.querySelectorAll('[data-nav="animation"] .rail-name,[data-mobile="animation"] span').forEach(e=>e.textContent='Cinema');
 document.querySelectorAll('.fa-flow-rail .rail-name,.fa-flow-mobile span').forEach(e=>e.textContent='Сценарии');
 refreshHome();
 // The new studio, not only the core render engine, must be ready before intro reveals.
 window.FORMA_STUDIO_READY=true;
 document.documentElement.classList.remove('forma-studio-booting');
 document.dispatchEvent(new Event('forma:studio-ready'));
 // Explicit, safe deep link to the measured landscape masterplan (never the
 // image-based Благоустройство tool). Useful on mobile and for QA.
 try{const tool=new URLSearchParams(window.location.search).get('tool');if(tool==='angles')window.setTimeout(()=>openWorkspace('angles'),80);
 if(tool==='landscape-project'){
  window.setTimeout(()=>openWorkspace('landscape-project'),80);
 }}catch{}
}
window.FORMA_STUDIO={open:openWorkspace,close:closeWorkspace,refresh:refreshSource};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
