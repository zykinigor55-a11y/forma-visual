/* FORMA material brush: per-mesh material slot, persisted in the active floor. */
(()=>{'use strict';
function mount({T,group,ceilings,canvas,camera,controls,getState,onPersist,beforeChange,prepareMaterial,afterChange,isActive,isWalking}){
 let closed=false,enabled=false,mode='paint',selected='',busy=false,down=null;
 const ray=new T.Raycaster(),uv=new T.Vector2(),records=new Map(),owned=new Set(),undo=[],targets=new Map(),ids=new WeakMap();
 const rootList=[group,ceilings];
 const q=n=>Math.round(n*1000);
 function eligible(o){return o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&o.geometry?.attributes?.uv&&[].concat(o.material).every(m=>m?.isMeshStandardMaterial)&&!o.userData?.isHelper&&!/HELPER|SHADOW|FLARE|IES|LIGHT_PROXY|CEILING_CONTACT/i.test(o.name||'')}
 // Stable within unchanged geometry. Include geometry size and local coordinates to avoid silently painting a different object.
 function register(root,rootIndex){root.updateMatrixWorld(true);const walk=(o,path)=>{if(eligible(o)){const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox,parts=[rootIndex,path,o.name||'',o.userData.labRoomKey||'',o.userData.labSurfaceSide||'',g.attributes.position.count,...o.position.toArray().map(q),...b.min.toArray().map(q),...b.max.toArray().map(q)];const k=JSON.stringify(parts);targets.set(k,o);ids.set(o,k)}for(let i=0;i<o.children.length;i++)walk(o.children[i],path+'.'+i)};walk(root,'')}
 rootList.forEach(register);
 const panel=document.createElement('section');panel.style.cssText='position:absolute;z-index:30;bottom:100px;left:12px;max-width:min(310px,72%);background:#242629f2;color:#eee;border:1px solid #777;border-radius:12px;padding:10px;box-shadow:0 8px 30px #0005;pointer-events:auto;font:13px system-ui';
 panel.innerHTML='<div style="display:flex;gap:6px;flex-wrap:wrap"><button data-toggle type="button">◈ Материалы</button><button data-mode type="button" hidden>Пипетка</button><button data-undo type="button" hidden>↶ Отмена</button></div><div data-body hidden style="padding-top:8px"><select data-select style="max-width:100%;width:100%"></select><div data-swatches style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;max-height:132px;overflow:auto;margin-top:8px"></div><p data-status style="margin:7px 0 0;font-size:11px;color:#deded8">Выберите материал, затем нажмите на поверхность.</p><a href="./forma-material-studio.html?v=5" target="_blank" rel="noopener" style="font-size:11px">＋ Создать материал</a></div>';
 const host=canvas.parentElement;host.append(panel);const walkActions=document.getElementById('walkActions'),walkButton=document.createElement('button');walkButton.type='button';walkButton.textContent='Материалы';walkButton.dataset.formaMaterialBrush='1';if(walkActions)walkActions.append(walkButton);const $=s=>panel.querySelector(s),toggle=$('[data-toggle]'),select=$('[data-select]'),msg=$('[data-status]'),body=$('[data-body]'),modeBtn=$('[data-mode]'),undoBtn=$('[data-undo]');
 function notice(t){msg.textContent=t}
 function refresh(){const list=window.FormaInteriorPBR.entries();select.replaceChildren(new Option('Выбрать материал',''),...list.map(e=>new Option(e.name,e.id)));if(list.some(e=>e.id===selected))select.value=selected;else selected=select.value='';const sw=$('[data-swatches]');sw.replaceChildren();for(const e of list){const b=document.createElement('button');b.type='button';b.style.cssText='height:35px;border-radius:5px;border:1px solid #666;background:'+( /^#[0-9a-f]{6}$/i.test(e.color)?e.color:'#aaa')+';padding:0';b.title=e.name;b.setAttribute('aria-label',e.name);b.onclick=()=>{selected=e.id;select.value=selected;mark()};sw.append(b);b.dataset.id=e.id;window.FormaInteriorPBR.get(e.id).then(m=>{if(b.isConnected&&m.maps?.map){b.style.backgroundImage='url("'+m.maps.map+'")';b.style.backgroundSize='cover';b.style.backgroundPosition='center'}}).catch(()=>{})}mark()}
 function mark(){for(const b of $('[data-swatches]').children)b.style.outline=b.dataset.id===selected?'2px solid #fff':'none'}
 function setEnabled(v){enabled=v;panel.hidden=!v&&isWalking();walkButton.classList.toggle('active',v);body.hidden=modeBtn.hidden=undoBtn.hidden=!v;toggle.textContent=v?'✕ Закрыть кисть':'◈ Материалы';if(v){refresh();notice('Выберите материал и нажмите на поверхность.')}else mode='paint'}
 toggle.onclick=walkButton.onclick=()=>setEnabled(!enabled);select.onchange=()=>{selected=select.value;mode='paint';modeBtn.textContent='Пипетка';mark()};modeBtn.onclick=()=>{mode=mode==='paint'?'pick':'paint';modeBtn.textContent=mode==='pick'?'Кисть':'Пипетка';notice(mode==='pick'?'Нажмите на уже окрашенную поверхность.':'Выберите материал и нажмите на объект.')};
 function stateMap(){const s=getState();return s.materialAssignments??={}}
 function slotKey(o,slot){return JSON.stringify([ids.get(o),slot])}
 function visible(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 function materialAt(o,slot){return Array.isArray(o.material)?o.material[slot]:o.material}
 function setSlot(o,slot,m){if(Array.isArray(o.material)){const a=o.material.slice();a[slot]=m;o.material=a}else o.material=m}
 function release(m){if(!owned.has(m))return;owned.delete(m);const ts=new Set(['map','normalMap','roughnessMap','bumpMap','metalnessMap','aoMap','displacementMap'].map(k=>m[k]).filter(Boolean));ts.forEach(t=>t.dispose());m.dispose()}
 async function apply(o,slot,id,{persist=true,record=true,rebake=true}={}){
  if(closed||!isActive())return false;const k=slotKey(o,slot),oldId=stateMap()[k]||null;
  if(id===oldId&&records.has(k))return true;
  const next=id?await window.FormaInteriorPBR.material(T,id):null;
  if(closed||!isActive()){if(next){owned.add(next);release(next)}return false}
  if(rebake)beforeChange();
  const prev=records.get(k),original=prev?.original||materialAt(o,slot);
  if(!original||!id&&!prev){if(next){owned.add(next);release(next)}return false}
  if(next){owned.add(next);prepareMaterial(next,o);setSlot(o,slot,next);records.set(k,{o,slot,original,material:next,id})}else{setSlot(o,slot,original);records.delete(k)}
  if(prev)release(prev.material);
  if(persist){if(record)undo.push({o,slot,id:oldId});if(id)stateMap()[k]=id;else delete stateMap()[k];onPersist()}
  if(rebake)afterChange();return true;
 }
 async function restore(){const data=Object.entries(stateMap());if(!data.length)return;let n=0,missing=0;beforeChange();for(const [key,id] of data){try{const [finger,slot]=JSON.parse(key),o=targets.get(finger);if(!o||!materialAt(o,slot)){missing++;continue}if(await apply(o,slot,id,{persist:false,record:false,rebake:false}))n++}catch{missing++}}if(!closed&&isActive()){afterChange();notice('Восстановлено: '+n+(missing?' · не найдено: '+missing:''))}}
 function start(e){if(!enabled||busy||e.button!==0&&e.pointerType==='mouse'||!isActive())return;down={x:e.clientX,y:e.clientY};}
 function end(e){if(!down)return;const d=down;down=null;if(!enabled||busy||!isActive()||Math.hypot(e.clientX-d.x,e.clientY-d.y)>8)return;const r=canvas.getBoundingClientRect();uv.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(uv,camera);const hit=ray.intersectObjects(rootList,true).find(h=>visible(h.object)&&ids.has(h.object)&&materialAt(h.object,h.face?.materialIndex||0));if(!hit){notice('Выберите видимую поверхность.');return}e.stopImmediatePropagation();e.preventDefault();const o=hit.object,slot=hit.face?.materialIndex||0,k=slotKey(o,slot);if(mode==='pick'){const id=stateMap()[k]||materialAt(o,slot)?.userData?.formaCustomPBR;if(!id){notice('На поверхности нет материала из личной галереи.');return}selected=id;select.value=id;mark();mode='paint';modeBtn.textContent='Пипетка';notice('Материал выбран.');return}if(!selected){notice('Сначала выберите материал из списка.');return}busy=true;notice('Применяем…');apply(o,slot,selected).then(ok=>{if(ok)notice('Материал назначен · '+(o.name||'поверхность'))}).catch(e=>notice(e.message)).finally(()=>busy=false)}
 undoBtn.onclick=async()=>{if(busy||!undo.length)return;const a=undo.pop();busy=true;try{await apply(a.o,a.slot,a.id,{record:false});notice('Предыдущее назначение восстановлено')}catch(e){undo.push(a);notice(e.message)}finally{busy=false}};
 function sync(){if(enabled)refresh()}const monitor=()=>{if(!closed){const walking=isWalking();if(!enabled)panel.hidden=walking;else panel.hidden=false;walkButton.hidden=!walking}};const observer=new MutationObserver(monitor);const dialog=canvas.closest('dialog');if(dialog)observer.observe(dialog,{attributes:true,attributeFilter:['class']});monitor();
 canvas.addEventListener('pointerdown',start,true);canvas.addEventListener('pointerup',end,true);window.addEventListener('focus',sync);window.addEventListener('storage',sync);window.addEventListener('forma-pbr-changed',sync);
 return {restore,dispose(){closed=true;canvas.removeEventListener('pointerdown',start,true);canvas.removeEventListener('pointerup',end,true);window.removeEventListener('focus',sync);window.removeEventListener('storage',sync);window.removeEventListener('forma-pbr-changed',sync);observer.disconnect();walkButton.remove();panel.remove();for(const m of [...owned])release(m);records.clear();targets.clear()}};
}
window.FormaMaterialBrush={mount};
})();