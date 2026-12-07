// Curtain 006 preview for actual FORMA WALK 15. The user supplies GLB locally.
// No uploaded model data is sent to a server. Imported assets remain in browser memory.
import {FABRICS,fabricMaps} from './forma-curtain006-fabrics.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const names=['outer_left','outer_right','inner_left','inner_right','sheer'];
const metrics={outer_left:[.1646,.2002],outer_right:[.162,.2002],inner_left:[4.535,3.146],inner_right:[4.535,3.146],sheer:[3.398,3.037]};
let remembered=null;let rememberedParams=null;
function assetDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('forma-curtain006-assets',1);req.onupgradeneeded=()=>req.result.createObjectStore('assets');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function cachedAsset(){const db=await assetDB();try{return await new Promise((resolve,reject)=>{const t=db.transaction('assets','readonly'),req=t.objectStore('assets').get('light');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}finally{db.close();}}
async function storeAsset(data){const db=await assetDB();try{await new Promise((resolve,reject)=>{const t=db.transaction('assets','readwrite');t.objectStore('assets').put(data,'light');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}finally{db.close();}}

export function mount006({T,loader,group,rooms,stageRoom,dialog,focus,invalidate,active,editWindow}){
 if(!active())return;
 document.getElementById('curtain006Panel')?.remove();
 const root=group.userData.labCurtains;
 if(!root)throw Error('Группа штор не найдена');
 const list=(stageRoom?.windows?.length?[stageRoom]:rooms).flatMap(r=>(r.windows||[]).map(o=>({r,o}))).sort((a,b)=>b.o.width-a.o.width);
 if(!list.length)throw Error('В комнате нет окна');
 const target=list[0],o=target.o,r=target.r;
 // Explicit preview: never show old procedural curtains at the selected window.
 for(const child of root.children)if(Math.hypot(child.position.x-o.x,child.position.z-o.z)<.10)child.visible=false;
 root.visible=true;invalidate();
 const panel=document.createElement('section');panel.id='curtain006Panel';
 panel.style.cssText='position:fixed;right:8px;bottom:12px;z-index:2147483647;width:min(280px,87vw);max-height:55dvh;overflow:auto;padding:12px;background:#222321ed;color:#f4efe8;border:1px solid #837966;border-radius:13px;box-shadow:0 10px 30px #0006;font:12px system-ui;pointer-events:auto;';
 dialog.append(panel);
 const el=(tag,txt,parent=panel)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;parent.append(a);return a};
 const head=el('div');head.style.cssText='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px';
 el('strong','FORMA · CURTAIN 006',head);
 const fold=el('button','−',head);const body=el('div');fold.onclick=()=>{body.hidden=!body.hidden;fold.textContent=body.hidden?'+':'−'};
 const info=el('div','Модель ещё не загружена. Старые шторы скрыты.',body);info.style.marginBottom='8px';
 const btn=el('button','Загрузить оригинал Curtain 006 (GLB)',body);btn.style.cssText='width:100%;margin-bottom:8px;padding:9px;background:#baa181;color:#211e18;border:0;border-radius:7px';
 const inp=el('input','',body);inp.type='file';inp.accept='.glb';inp.hidden=true;btn.onclick=()=>inp.click();
 const focusBtn=el('button','К нашему окну',body);focusBtn.style.width='100%';focusBtn.onclick=()=>focus(o,r);
 const win=el('details','',body);win.style.margin='10px 0';el('summary','Окно · откосы и подоконник',win);
 if(editWindow){
  const fields={};const values={width:o.width,height:o.height,sill:o.sill,revealThickness:o.revealThickness??.018,sillThickness:o.sillThickness??.04,sillOverhang:o.sillOverhang??.045};
  for(const [key,label,min,max] of [['width','Ширина проёма',250,10000],['height','Высота проёма',300,10000],['sill','Высота от пола',0,9000],['revealThickness','Толщина откосов',8,40],['sillThickness','Толщина подоконника',15,80],['sillOverhang','Выступ подоконника',0,150]]){
   const l=el('label','',win);l.style.cssText='display:flex;justify-content:space-between;align-items:center;margin:6px 0;gap:5px';el('span',label+' (мм)',l);const input=el('input','',l);input.type='number';input.min=min;input.max=max;input.step=1;input.value=Math.round(values[key]*1000);input.style.width='86px';fields[key]=input;
  }
  for(const [key,label,opts] of [['revealFinish','Отделка откосов',[['none','Без отделки'],['oak','Дуб'],['white','Белая']]],['sillFinish','Подоконник',[['none','Без подоконника'],['oak','Дуб'],['white','Белый']]],['frameColor','Цвет рамы',[['graphite','Графит'],['white','Белый'],['black','Чёрный']]]]){
   const l=el('label','',win);l.style.cssText='display:flex;justify-content:space-between;gap:5px;margin:6px 0';el('span',label,l);const sel=el('select','',l);for(const [v,t] of opts){const opt=el('option',t,sel);opt.value=v;}sel.value=o[key]||(key==='frameColor'?'graphite':'oak');fields[key]=sel;
  }
  const apply=el('button','Применить размеры окна',win);apply.style.width='100%';const status=el('div','',win);
  apply.onclick=async()=>{try{const patch={};for(const [key,input] of Object.entries(fields)){const n=Number(input.value);if(input.type==='number'&&(!Number.isFinite(n)||n<Number(input.min)||n>Number(input.max)))throw Error('Проверьте размеры: '+key);patch[key]=input.type==='number'?n/1000:input.value;}rememberedParams={...q,width:patch.width+.36};await editWindow(o,patch);}catch(e){status.textContent=e.message;}};
 }
 const controls=el('div','',body);controls.style.marginTop='10px';controls.hidden=true;
 let assembly=null,panels=[],mapCache=new Map(),originals=[],textures=new Set(),disposed=false;
 const q={height:r.height-.015,width:o.width+.36,outerMaterial:'original',innerMaterial:'original',sheerMaterial:'voile',outerColor:'#d2c1ab',innerColor:'#e4d9c8',sheerColor:'#f4eee5',outerTint:false,innerTint:false,sheerTint:false,outer:true,inner:true,sheer:true,gap:0,wallOffset:.245,sideOffset:0,sheerWidth:1,sheerOpacity:.72,...(rememberedParams||{})};
 const inputs={};let pending=0;
 function enqueue(){if(pending)return;pending=requestAnimationFrame(()=>{pending=0;if(active()&&!disposed){try{update()}catch(e){info.textContent=e.message;}}});}
 function row(text){const l=el('label','',controls);l.style.cssText='display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:space-between;margin:8px 0';el('span',text,l);return l;}
 function range(key,text,min,max,step){const l=row(text),n=el('output','',l),v=el('input','',l);v.type='range';v.min=min;v.max=max;v.step=step;v.value=q[key];v.style.width='100%';n.value=Number(q[key]).toFixed(2)+(key==='sheerWidth'||key==='sheerOpacity'?'':' м');v.oninput=()=>{q[key]=Number(v.value);n.value=q[key].toFixed(2)+(key==='sheerWidth'||key==='sheerOpacity'?'':' м');enqueue()};inputs[key]=v;}
 function select(key,text,items){const v=el('select','',row(text));for(const [id,label] of items){const x=el('option',label,v);x.value=id;}v.value=q[key];v.onchange=()=>{q[key]=v.value;enqueue()};inputs[key]=v;}
 function check(key,text){const v=el('input','',row(text));v.type='checkbox';v.checked=q[key];v.onchange=()=>{q[key]=v.checked;enqueue()};}
 function color(key,text,tintKey){const v=el('input','',row(text));v.type='color';v.value=q[key];v.oninput=()=>{q[key]=v.value;q[tintKey]=true;enqueue()};}
 range('height','Высота',1.3,Math.max(1.4,r.height-.005),.005);
 range('width','Ширина комплекта',Math.max(.65,o.width*.65),Math.max(1,o.width+1),.01);
 range('gap','Отступ от пола',0,.15,.005);
 range('wallOffset','Отступ штор от стены',.22,.65,.005);
 range('sideOffset','Смещение влево / вправо',-.4,.4,.005);
 range('sheerWidth','Ширина тюля (коэффициент)',.85,1.35,.01);
 range('sheerOpacity','Плотность тюля (коэффициент)',.25,1,.01);
 const drapes=[['original','Исходная'],...Object.entries(FABRICS).filter(([k,f])=>!f.sheer).map(([k,f])=>[k,f.name])],sheers=Object.entries(FABRICS).filter(([k,f])=>f.sheer).map(([k,f])=>[k,f.name]);
 check('outer','Основные портьеры');select('outerMaterial','Ткань портьер',drapes);color('outerColor','Цвет портьер','outerTint');
 check('inner','Второй слой');select('innerMaterial','Ткань второго слоя',drapes);color('innerColor','Цвет второго слоя','innerTint');
 check('sheer','Тюль');select('sheerMaterial','Тюль',sheers);color('sheerColor','Цвет тюля','sheerTint');
 function mapSet(id){if(!mapCache.has(id)){const maps=fabricMaps(T,id,512);mapCache.set(id,maps);}return mapCache.get(id);}
 function update(){
  rememberedParams={...q};
  if(!assembly)return;
  const sx=q.width/3.4258467;
  for(const p of panels){
   const {mesh,base,uv,b,h,role}=p,g=mesh.geometry,pa=g.attributes.position;
   const bandTop=Math.min(.16,h*.20),bandBottom=Math.min(.38,h*.25),height=q.height-q.gap;
   const sy=(height-bandTop-bandBottom)/(h-bandTop-bandBottom);
   const id=q[role+'Material'],f=FABRICS[id],original=id==='original';
   const m=mesh.material,changed=p.last!==id;
   if(changed){
    const maps=original?{map:p.originalMap,normalMap:p.originalNormal,roughnessMap:null}:mapSet(id);
    Object.assign(m,maps);m.roughness=original?.85:1;m.sheen=original?.18:f.sheen;m.sheenRoughness=original?.8:f.sheenRoughness;m.anisotropy=original?0:(f.anisotropy||0);m.anisotropyRotation=f?.anisoRotation||0;m.normalScale.setScalar(original?.5:f.normalStrength);
    m.needsUpdate=true;p.last=id;
   }
   m.color.set(q[role+'Tint']?q[role+'Color']:original?'#ffffff':f.color);m.sheenColor.copy(m.color);
   mesh.visible=q[role];
   const tex=g.attributes.uv,met=metrics[mesh.name]||[1,1],tile=original?.20:.05;
   // Cover actual window with the independent sheer, while preserving outer authored positions.
   const localScale=role==='sheer'?(o.width+.10)*q.sheerWidth/(b.max.x-b.min.x):sx;
   for(let i=0;i<pa.count;i++){
    const x=base[i*3],y=base[i*3+1]-b.min.y,z=base[i*3+2];
    const yy=y<=bandBottom?y:y>=h-bandTop?height-(h-y):bandBottom+(y-bandBottom)*sy;
    const xx=role==='sheer'?(x-(b.min.x+b.max.x)/2)*localScale:(x+.04897)*sx;
    // Source depth is preserved; the whole set is offset to the room side of the wall.
    pa.setXYZ(i,xx+q.sideOffset,yy+q.gap,z+q.wallOffset);
    if(tex&&uv){tex.setXY(i,uv[i*2]*met[0]*localScale/tile,(uv[i*2+1]*met[1]-(yy-y))/tile);}
   }
   pa.needsUpdate=true;if(tex)tex.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   if(role==='sheer'){
    m.transparent=true;m.opacity=q.sheerOpacity;m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true;mesh.castShadow=false;
   }
  }
  const rail=assembly.getObjectByName('CURTAIN006_TRACK');if(rail){rail.scale.x=q.width;rail.position.y=q.height+.008;rail.position.x=q.sideOffset;rail.position.z=q.wallOffset+.015;}
  const ids=new Set(panels.filter(p=>p.mesh.visible).map(p=>q[p.role+'Material']));
  for(const [id,m] of mapCache){if(mapCache.size<=4)break;if(!ids.has(id)){for(const t of Object.values(m))t.dispose();mapCache.delete(id);}}
  invalidate();
 }
 async function load(data){
  if(!active()||disposed)return;
  info.textContent='Загрузка модели…';
  const gltf=await loader.parseAsync(data,'');if(!active()||disposed)return;
  const incoming=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(n=>{if(n.isMesh&&names.includes(n.name))incoming.push(n)});
  if(incoming.length!==5)throw Error('Нужен подготовленный Curtain 006 GLB с 5 полотнами');
  if(assembly){assembly.removeFromParent();for(const p of panels){p.mesh.geometry.dispose();p.mesh.material.dispose();}for(const t of textures)t.dispose();textures.clear();}
  panels=[];assembly=new T.Group();assembly.name='CURTAIN006_AUTHOR_MODEL';
  const tx=o.nz,tz=-o.nx;assembly.position.set(o.x,0,o.z);assembly.rotation.y=Math.atan2(-tz,tx);
  for(const src of incoming){
   const g=src.geometry.clone();g.applyMatrix4(src.matrixWorld);g.computeBoundingBox();const b=g.boundingBox.clone(),base=g.attributes.position.array.slice(),uv=g.attributes.uv?.array.slice();
   const role=src.name==='sheer'?'sheer':src.name.startsWith('outer')?'outer':'inner';
   const originalMap=src.material.map,originalNormal=src.material.normalMap;
   for(const tex of [originalMap,originalNormal])if(tex){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true;textures.add(tex);}
   const m=new T.MeshPhysicalMaterial({side:T.DoubleSide,metalness:0,roughness:.85,sheen:.15,transparent:role==='sheer',opacity:role==='sheer'?.78:1,depthWrite:role!=='sheer'});
   const mesh=new T.Mesh(g,m);mesh.name=src.name;mesh.castShadow=role!=='sheer';mesh.receiveShadow=true;mesh.renderOrder=role==='sheer'?2:0;assembly.add(mesh);
   panels.push({mesh,base,uv,b,h:b.max.y-b.min.y,role,originalMap,originalNormal,last:null});
  }
  const rail=new T.Mesh(new T.BoxGeometry(1,.018,.115),new T.MeshStandardMaterial({color:0xe5e1da,roughness:.75}));rail.name='CURTAIN006_TRACK';rail.position.z=.26;assembly.add(rail);
  // Replace only the old curtains at this exact window.
  for(const child of root.children){if(child!==assembly&&child.position.distanceTo(assembly.position)<.10){child.visible=false;originals.push(child);}}
  root.add(assembly);root.visible=true;controls.hidden=false;
  update();const tris=panels.reduce((a,p)=>a+(p.mesh.geometry.index?.count||p.mesh.geometry.attributes.position.count)/3,0);info.textContent='ЗАГРУЖЕН ОРИГИНАЛ Curtain 006 · '+Math.round(tris).toLocaleString('ru-RU')+' треуг. · '+Math.round(o.width*1000)+' мм окно';
  focus(o,r);
 }
 inp.onchange=async()=>{try{const f=inp.files?.[0];if(!f)return;const bytes=await f.arrayBuffer();await load(bytes.slice(0));remembered=bytes;try{await storeAsset(bytes);}catch(e){console.warn('Local model cache unavailable',e);}}catch(e){info.textContent='Ошибка: '+e.message;}};
 // Optional local launch document passes the user's own GLB directly to this
 // frame. The asset never needs to be published in the repository.
 const bridge=new URLSearchParams(location.hash.slice(1)).get('curtain006');
 let bridgeBusy=false;
 const receive=async e=>{
  if(!bridge||e.source!==window.parent||e.data?.type!=='forma-curtain006-asset'||e.data?.nonce!==bridge||!(e.data.buffer instanceof ArrayBuffer)||e.data.buffer.byteLength>16000000||bridgeBusy||!active()||disposed)return;
  bridgeBusy=true;
  try{const data=e.data.buffer;await load(data.slice(0));remembered=data;try{await storeAsset(data);}catch{}window.parent.postMessage({type:'forma-curtain006-loaded',nonce:bridge},'*');}
  catch(err){info.textContent='Ошибка оригинальной модели: '+err.message;window.parent.postMessage({type:'forma-curtain006-error',nonce:bridge,message:err.message},'*');}
  finally{window.removeEventListener('message',receive);}
 };
 if(bridge&&!remembered&&window.parent!==window){window.addEventListener('message',receive);window.parent.postMessage({type:'forma-curtain006-ready',nonce:bridge},'*');}
 focus(o,r);
 if(remembered)load(remembered.slice(0)).catch(e=>info.textContent=e.message);
 else if(!bridge)cachedAsset().then(data=>{if(data&&active()&&!disposed){remembered=data;return load(data.slice(0));}}).catch(e=>console.warn('Curtain cache',e));
 return ()=>{disposed=true;window.removeEventListener('message',receive);if(pending)cancelAnimationFrame(pending);panel.remove();};
}
