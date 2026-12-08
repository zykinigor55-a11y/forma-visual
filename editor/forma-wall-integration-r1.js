/* FORMA WALL STUDIO R1 — geometry is generated from verified GLBs, stored on the wall as parameters. */
(()=>{
'use strict';
if(window.FORMAWallStudioR1)return;
window.FORMAWallStudioR1=true;
let popup=null,target=null,manifestPromise=null,libsPromise=null;
const manifest=()=>manifestPromise||=(fetch('./assets/wall-studio/manifest.json').then(r=>{if(!r.ok)throw Error('Каталог панелей HTTP '+r.status);return r.json()}).catch(e=>{manifestPromise=null;throw e}));
const libs=()=>libsPromise||=(import('./assets/wall-studio/parametric-engine-r1.js').catch(e=>{libsPromise=null;throw e}));
const pick=()=>S.walls.find(w=>w.id===selected);
function openWall(){
 const w=pick();if(!w){msg('Выберите стену на 2D-плане, затем «Стеновые панели».');return}
 if(w.locked){msg('Разблокируйте стену перед отделкой.');return}
 target={id:w.id,floor:S.floorId};
 popup=window.open('./assets/wall-studio/parametric-r1.html?wall=1','forma-wall-parameters');
 if(!popup)msg('Разрешите открытие окна редактора панелей.');
}
function send(e,type,data){e.source.postMessage({type,...data},location.origin)}
function finite(n,min,max){return typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max}
window.addEventListener('message',async e=>{
 if(e.origin!==location.origin||e.source!==popup||!target||!e.data?.type?.startsWith('forma-wall-'))return;
 const w=S.walls.find(v=>v.id===target.id);
 if(!w||w.locked||target.floor!==S.floorId){send(e,'forma-wall-result',{message:'Стена удалена, заблокирована или изменён этаж. Откройте настройки снова.'});return}
 const L=dist(w.a,w.b),H=w.height;
 try{
 if(e.data.type==='forma-wall-ready'){send(e,'forma-wall-target',{wall:{id:w.id,width:L,height:H,holes:tileWallFaces(w,'1')[0].holes,configs:w.formaWallPanels||{},side:Object.keys(w.formaWallPanels||{})[0]||1}});return}
 if(e.data.wallId!==w.id)return;
 if(e.data.type==='forma-wall-remove'){const s=String(e.data.side);if(!['1','-1'].includes(s))return;checkpoint();if(w.formaWallPanels)delete w.formaWallPanels[s];refresh();send(e,'forma-wall-result',{message:'Панели сняты с выбранной стороны.'});return}
 if(e.data.type!=='forma-wall-apply')return;
 const a=(await manifest()).find(v=>v.id===e.data.id),p=e.data.params;
 if(!a||!p||![1,-1].includes(p.side)||!finite(p.width,.099,L+.001)||!finite(p.height,.099,H+.001)||!finite(p.offsetX,0,L)||!finite(p.offsetY,0,H)||p.offsetX+p.width>L+.001||p.offsetY+p.height>H+.001||!finite(p.patternX,.25,2.5)||!finite(p.patternY,.25,2.5)||!finite(p.depth,.1,2.5)||!finite(p.gap,0,.1)||!/^#[0-9a-f]{6}$/i.test(p.tint)||!finite(p.led,0,2)||p.kelvin!==null&&!finite(p.kelvin,2700,6500))throw Error('Проверьте параметры и границы участка.');
 if(p.ribs&&(![19,22,23,24,25,26,33,34,35].includes(a.id)||!finite(p.ribs.width,.01,.2)||!finite(p.ribs.gap,0,.1)||a.id===26&&p.ribs.gap<.008))throw Error('Проверьте ширину и зазор реек.');
 if(w.tile?.[String(p.side)]||w.tile?.both)throw Error('На этой стороне уже есть плитка. Сначала снимите облицовку в редакторе плитки.');
 checkpoint();w.formaWallPanels??={};w.formaWallPanels[String(p.side)]={id:a.id,params:{...p},title:a.title};refresh();msg('Панели сохранены на стене. Откройте 3D интерьера.');send(e,'forma-wall-result',{message:'Сохранено в проекте · '+a.title+'. Откройте 3D интерьера.'});
 }catch(err){send(e,'forma-wall-result',{message:err.message})}
});
const oldTileThree=tileThree;
tileThree=async function(T,group){
 await oldTileThree(T,group);
 const all=S.walls.filter(w=>Object.keys(w.formaWallPanels||{}).length);
 if(!all.length)return;
 let E,entries;try{[E,entries]=await Promise.all([libs(),manifest()])}catch(e){msg('Панели: '+e.message);return}
 for(const w of all)for(const [side,cfg] of Object.entries(w.formaWallPanels)){
 let src=null;
 try{
 const f=tileWallFaces(w,side)[0];if(!f)continue;
 const L=dist(f.a,f.b),H=f.h,s=Number(side),p={...cfg.params},ox=Math.max(0,p.offsetX||0),oy=Math.max(0,p.offsetY||0);
 p.width=Math.min(p.width,L-ox);p.height=Math.min(p.height,H-oy);if(p.width<=0||p.height<=0)continue;
 p.holes=f.holes.map(h=>({x0:(s===1?h.x0:L-h.x1)-ox,x1:(s===1?h.x1:L-h.x0)-ox,y0:h.y0-oy,y1:h.y1-oy}));
 const def=entries.find(v=>v.id===cfg.id);if(!def)throw Error('Панель не найдена');
 src=await E.loadPanel(def);const obj=E.buildPanel(src,p);
 const from=s===1?f.a:f.b,to=s===1?f.b:f.a,dx=(to.x-from.x)/L,dz=(to.z-from.z)/L;
 obj.position.set(from.x+dx*(ox+p.width/2)+f.normal.x*.001,oy,from.z+dz*(ox+p.width/2)+f.normal.z*.001);
 obj.rotation.y=-Math.atan2(dz,dx);obj.userData.formaWallId=w.id;group.add(obj);
 }catch(e){console.warn('FORMA wall panel',w.id,e);msg('Панели: '+e.message);if(src)E.disposePanel(src)}
 }
};
const oldRefresh=refresh;
refresh=function(...args){const result=oldRefresh(...args),w=pick(),root=document.getElementById('props');if(w&&root&&!openSelected){let b=document.createElement('button');b.type='button';b.textContent=Object.keys(w.formaWallPanels||{}).length?'Настроить панели стены':'Стеновые панели · 35';b.onclick=openWall;root.append(b)}return result};
const menu=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Стеновые панели · 35'&&b.hasAttribute('onclick'));
if(menu){menu.removeAttribute('onclick');menu.onclick=()=>{if(pick())openWall();else{msg('Для установки выберите стену на плане. Открыт отдельный каталог.');window.open('./assets/wall-studio/parametric-r1.html','_blank','noopener')}}}
refresh();
})();
