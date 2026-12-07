// Built-in Curtain 006 parameterized object for FORMA WALK 15. Author mesh is a bundled editor asset.
import {FABRICS,fabricMaps} from './forma-curtain006-fabrics.mjs?v=9';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const names=['outer_left','outer_right','sheer'];
const metrics={outer_left:[.1646,.2002],outer_right:[.162,.2002],inner_left:[4.535,3.146],inner_right:[4.535,3.146],sheer:[3.398,3.037]};
const rememberedByWindow=new Map();let builtinPromise=null;
const assetUrl=new URL('./assets/curtain006-light.glb?v=1',import.meta.url);
function builtinAsset(){
 if(!builtinPromise)builtinPromise=(async()=>{
  const response=await fetch(assetUrl);
  if(!response.ok)throw Error('Ресурс Curtain 006: HTTP '+response.status);
  const data=await response.arrayBuffer();
  if(data.byteLength!==2906992||new DataView(data).getUint32(0,true)!==0x46546c67)throw Error('Неверный файл Curtain 006');
  if(globalThis.crypto?.subtle){const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');if(sha!=='4af2d90d49173a2a3d5931b4a80df2bf6cf6f2041f6a65ae138d5eff1c2bb0d4')throw Error('Контрольная сумма модели не совпала');}
  return data;
 })().catch(e=>{builtinPromise=null;throw e});
 return builtinPromise;
}
export function mount006({T,loader,group,rooms,stageRoom,ceilings,dialog,focus,invalidate,active,editWindow}){
 if(!active())return;
 document.getElementById('curtain006Panel')?.remove();
 const root=group.userData.labCurtains;
 if(!root)throw Error('Группа штор не найдена');
 const list=(stageRoom?.windows?.length?[stageRoom]:rooms).flatMap(r=>(r.windows||[]).map(o=>({r,o}))).sort((a,b)=>b.o.width-a.o.width);
 if(!list.length)throw Error('В комнате нет окна');
 const target=list[0],o=target.o,r=target.r;
 // Measure the actual visible floor and ceiling, not the nominal wall height.
 let floorY=0;group.updateMatrixWorld(true);group.traverse(n=>{if(n.isMesh&&n.name==='INTERIOR_VISIBLE_PLANKS'&&n.userData.labRoomKey===r.key){n.geometry.computeBoundingBox();floorY=Math.max(floorY,new T.Box3().setFromObject(n).max.y);}else if(n.isMesh&&n.name==='INTERIOR_FLOOR_TILE'){const b=new T.Box3().setFromObject(n);if(o.x>=b.min.x-.1&&o.x<=b.max.x+.1&&o.z>=b.min.z-.1&&o.z<=b.max.z+.1)floorY=Math.max(floorY,b.max.y);}});
 const ceiling=ceilings?.children.find(n=>n.userData.labRoomKey===r.key),ceilingY=ceiling?.position.y??r.height-.035;
 const railHeight=.018,topY=ceilingY-railHeight,available=topY-floorY;
 if(available<1.3)throw Error('Недостаточная высота от чистого пола до потолка');
 // Explicit preview: never show old procedural curtains at the selected window.
 root.visible=true;invalidate();
 const panel=document.createElement('section');panel.id='curtain006Panel';
 panel.style.cssText='position:fixed;right:8px;bottom:12px;z-index:2147483647;width:min(280px,87vw);max-height:55dvh;overflow:auto;padding:12px;background:#222321ed;color:#f4efe8;border:1px solid #837966;border-radius:13px;box-shadow:0 10px 30px #0006;font:12px system-ui;pointer-events:auto;';
 dialog.append(panel);
 const el=(tag,txt,parent=panel)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;parent.append(a);return a};
 const head=el('div');head.style.cssText='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px';
 el('strong','FORMA · CURTAIN 006',head);
 const fold=el('button','−',head);const body=el('div');fold.onclick=()=>{body.hidden=!body.hidden;fold.textContent=body.hidden?'+':'−'};
 const info=el('div','Загрузка встроенной модели Curtain 006…',body);info.style.marginBottom='8px';
 const retry=el('button','Повторить загрузку модели',body);retry.hidden=true;retry.style.cssText='width:100%;margin-bottom:8px;padding:9px;background:#baa181;color:#211e18;border:0;border-radius:7px';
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
  apply.onclick=async()=>{try{const patch={};for(const [key,input] of Object.entries(fields)){const n=Number(input.value);if(input.type==='number'&&(!Number.isFinite(n)||n<Number(input.min)||n>Number(input.max)))throw Error('Проверьте размеры: '+key);patch[key]=input.type==='number'?n/1000:input.value;}rememberedByWindow.set(paramKey,{...q,width:patch.width+.36,height:null});await editWindow(o,patch);}catch(e){status.textContent=e.message;}};
 }
 const controls=el('div','',body);controls.style.marginTop='10px';controls.hidden=true;
 let assembly=null,panels=[],mapCache=new Map(),originals=[],textures=new Set(),disposed=false;
 const paramKey='forma-curtain006-params-v6:'+String(o.openingId||'showcase');
 let saved={};try{saved=JSON.parse(localStorage.getItem(paramKey)||'{}')||{};}catch{}
 const q={height:available,width:o.width+.36,outerMaterial:'softLinen',sheerMaterial:'voile',outerColor:'#ded0ba',sheerColor:'#f5f0e6',outerTint:false,sheerTint:false,outer:true,sheer:true,gap:0,wallOffset:Math.max(.12,(o.sillOverhang||0)+.07),sideOffset:0,sheerWidth:1,sheerOpacity:.94,opening:1,outerWidth:1,outerDepth:1,sheerDepth:1,...saved,...(rememberedByWindow.get(paramKey)||{})};
 q.height=clamp(Number(q.height)||available,1.3,available);if(!FABRICS[q.outerMaterial]||FABRICS[q.outerMaterial].sheer)q.outerMaterial='softLinen';if(!FABRICS[q.sheerMaterial]?.sheer)q.sheerMaterial='voile';q.width=clamp(Number(q.width)||o.width+.36,Math.max(.65,o.width*.65),Math.max(1,o.width+1));q.sheerOpacity=clamp(Number(q.sheerOpacity)||.94,.25,1);for(const k of ['outerWidth','outerDepth','sheerDepth'])q[k]=clamp(Number(q[k])||1,.65,1.35);
 const inputs={};let pending=0;
 function enqueue(){if(pending)return;pending=requestAnimationFrame(()=>{pending=0;if(active()&&!disposed){try{update()}catch(e){info.textContent=e.message;}}});}
 function row(text){const l=el('label','',controls);l.style.cssText='display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:space-between;margin:8px 0';el('span',text,l);return l;}
 function range(key,text,min,max,step){const l=row(text),n=el('output','',l),v=el('input','',l);v.type='range';v.min=min;v.max=max;v.step=step;v.value=q[key];v.style.width='100%';n.value=Number(q[key]).toFixed(2)+(['sheerWidth','sheerOpacity','opening','outerWidth','outerDepth','sheerDepth'].includes(key)?'':' м');v.oninput=()=>{q[key]=Number(v.value);n.value=q[key].toFixed(2)+(['sheerWidth','sheerOpacity','opening','outerWidth','outerDepth','sheerDepth'].includes(key)?'':' м');enqueue()};inputs[key]=v;}
 function select(key,text,items){const v=el('select','',row(text));for(const [id,label] of items){const x=el('option',label,v);x.value=id;}v.value=q[key];v.onchange=()=>{q[key]=v.value;enqueue()};inputs[key]=v;}
 function check(key,text){const v=el('input','',row(text));v.type='checkbox';v.checked=q[key];v.onchange=()=>{q[key]=v.checked;enqueue()};}
 function color(key,text,tintKey){const v=el('input','',row(text));v.type='color';v.value=q[key];v.oninput=()=>{q[key]=v.value;q[tintKey]=true;enqueue()};}
 range('height','Длина от карниза',1.3,available,.001);
 range('width','Ширина комплекта',Math.max(.65,o.width*.65),Math.max(1,o.width+1),.01);
 range('gap','Отступ от пола',0,.15,.005);
 range('wallOffset','Отступ тюля от стены',.06,.50,.005);
 range('opening','Открытие портьер (0–1)',0,1,.01);
 range('outerWidth','Ширина боковых портьер',.65,1.35,.01);
 range('outerDepth','Глубина складок портьер',.65,1.35,.01);
 range('sheerDepth','Глубина складок тюля',.65,1.35,.01);
 range('sideOffset','Смещение влево / вправо',-.4,.4,.005);
 range('sheerWidth','Ширина тюля (коэффициент)',.85,1.35,.01);
 range('sheerOpacity','Плотность тюля (коэффициент)',.25,1,.01);
 const drapes=Object.entries(FABRICS).filter(([k,f])=>!f.sheer).map(([k,f])=>[k,f.name]),sheers=Object.entries(FABRICS).filter(([k,f])=>f.sheer).map(([k,f])=>[k,f.name]);
 check('outer','Основные портьеры');select('outerMaterial','Ткань портьер',drapes);color('outerColor','Цвет портьер','outerTint');
 check('sheer','Тюль');select('sheerMaterial','Тюль',sheers);color('sheerColor','Цвет тюля','sheerTint');
 function mapSet(id){if(!mapCache.has(id)){const maps=fabricMaps(T,id,512);mapCache.set(id,maps);}return mapCache.get(id);}
 function update(){
  rememberedByWindow.set(paramKey,{...q});try{localStorage.setItem(paramKey,JSON.stringify(q));}catch{}
  if(!assembly)return;
  const sx=q.width/3.4258467;
  const effectiveGap=clamp(q.gap,0,Math.max(0,q.height-1.3));
  for(const p of panels){
   const {mesh,base,uv,b,h,role}=p,g=mesh.geometry,pa=g.attributes.position;
   const bandTop=Math.min(.16,h*.20),bandBottom=Math.min(.38,h*.25),height=q.height-effectiveGap;
   const sy=(height-bandTop-bandBottom)/(h-bandTop-bandBottom);
   const id=q[role+'Material'],f=FABRICS[id];
   const m=mesh.material,changed=p.last!==id;
   if(changed){
    const maps=mapSet(id);
    Object.assign(m,maps);m.roughness=1;m.sheen=f.sheen;m.sheenRoughness=f.sheenRoughness;m.anisotropy=0;m.normalScale.setScalar(Math.min(f.normalStrength,role==='sheer'?.42:.62));m.dithering=true;m.clearcoat=0;m.metalness=0;m.specularIntensity=role==='sheer'?.26:.38;
    m.needsUpdate=true;p.last=id;
   }
   m.color.set(q[role+'Tint']?q[role+'Color']:f.color);m.sheenColor.copy(m.color);
   mesh.visible=q[role];
   const tex=g.attributes.uv,met=metrics[mesh.name]||[1,1],tile=.05;
   // Cover actual window with the independent sheer, while preserving outer authored positions.
   const sourceWidth=b.max.x-b.min.x,side=mesh.name.endsWith('left')?-1:1;
   const panelWidth=role==='sheer'?Math.min(q.width,(o.width+.10)*q.sheerWidth):Math.min(q.width*.52,Math.max(.18,((q.width*.5+.015)*(1-q.opening)+sourceWidth*sx*q.opening*q.outerWidth)));
   const localScale=panelWidth/sourceWidth;
   const centerX=role==='sheer'?0:side*(q.width*.5-panelWidth*.5);
   const geomKey=[q.height,q.gap,q.width,q.sideOffset,q.wallOffset,q.sheerWidth,q.opening,q.outerWidth,q.outerDepth,q.sheerDepth].join('|');
   if(p.geomKey!==geomKey){for(let i=0;i<pa.count;i++){
    const x=base[i*3],y=base[i*3+1]-b.min.y,z=base[i*3+2];
    const yy=y<=bandBottom?y:y>=h-bandTop?height-(h-y):bandBottom+(y-bandBottom)*sy;
    const xx=(x-(b.min.x+b.max.x)/2)*localScale+centerX;
    const zz=q.wallOffset+(role==='sheer'?(z-b.min.z)*.38*q.sheerDepth:.16+(z-b.min.z)*.70*q.outerDepth);
    // Anchor the hem to the finished floor at full length and top to the rail at every length.
    pa.setXYZ(i,xx+q.sideOffset,topY-height+yy,zz);
    if(tex&&uv){tex.setXY(i,uv[i*2]*met[0]*localScale/tile,(uv[i*2+1]*met[1]+p.vSign*(yy-y))/tile);}
   }
   pa.needsUpdate=true;if(tex)tex.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();p.geomKey=geomKey;}
   if(role==='sheer'){
    m.transparent=true;m.opacity=q.sheerOpacity;m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true;mesh.castShadow=false; // Thread coverage is supplied by the fabric's RGBA map, not flat transparency.
   }
  }
  const rail=assembly.getObjectByName('CURTAIN006_TRACK');if(rail){rail.scale.x=q.width;rail.position.y=ceilingY-railHeight*.5;rail.position.x=q.sideOffset;rail.position.z=q.wallOffset+.12;}
  const ids=new Set(panels.map(p=>q[p.role+'Material']));
  for(const [id,m] of mapCache){if(mapCache.size<=4)break;if(!ids.has(id)){for(const t of Object.values(m))t.dispose();mapCache.delete(id);}}
  invalidate();
 }
 async function load(data){
  if(!active()||disposed)return;
  info.textContent='Загрузка модели…';
  const gltf=await loader.parseAsync(data,'');if(!active()||disposed)return;
  const incoming=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(n=>{if(n.isMesh&&names.includes(n.name))incoming.push(n)});
  if(incoming.length!==3||new Set(incoming.map(n=>n.name)).size!==3)throw Error('В модели отсутствуют две боковые портьеры или тюль');
  if(assembly){assembly.removeFromParent();for(const p of panels){p.mesh.geometry.dispose();p.mesh.material.dispose();}for(const t of textures)t.dispose();textures.clear();}
  panels=[];assembly=new T.Group();assembly.name='CURTAIN006_AUTHOR_MODEL';
  const tx=o.nz,tz=-o.nx;assembly.position.set(o.x,0,o.z);assembly.rotation.y=Math.atan2(-tz,tx);
  for(const src of incoming){
   const g=src.geometry.clone();g.applyMatrix4(src.matrixWorld);g.computeBoundingBox();const b=g.boundingBox.clone(),base=g.attributes.position.array.slice(),uv=g.attributes.uv?.array.slice();
   const role=src.name==='sheer'?'sheer':'outer';
   const originalMap=src.material.map,originalNormal=src.material.normalMap;
   for(const tex of [originalMap,originalNormal])if(tex){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true;textures.add(tex);}
   const m=new T.MeshPhysicalMaterial({side:T.DoubleSide,metalness:0,roughness:.85,sheen:.15,transparent:role==='sheer',opacity:role==='sheer'?.78:1,depthWrite:role!=='sheer'});
   const mesh=new T.Mesh(g,m);mesh.name=src.name;mesh.castShadow=role!=='sheer';mesh.receiveShadow=true;mesh.renderOrder=role==='sheer'?2:0;assembly.add(mesh);
   let sumY=0,sumV=0,sumYV=0;const N=base.length/3;if(uv){for(let i=0;i<N;i++){const y=base[i*3+1],v=uv[i*2+1];sumY+=y;sumV+=v;sumYV+=y*v;}}const vSign=sumYV-sumY*sumV/N<0?-1:1;
   panels.push({mesh,base,uv,b,h:b.max.y-b.min.y,role,originalMap,originalNormal,vSign,last:null});
  }
  const rail=new T.Mesh(new T.BoxGeometry(1,railHeight,.27),new T.MeshStandardMaterial({color:0xe5e1da,roughness:.75}));rail.name='CURTAIN006_TRACK';rail.position.z=.26;assembly.add(rail);
  // Replace only the old curtains at this exact window.
  for(const child of root.children){if(child!==assembly&&child.position.distanceTo(assembly.position)<.10){child.visible=false;originals.push(child);}}
  root.add(assembly);root.visible=true;controls.hidden=false;
  update();retry.hidden=true;const tris=panels.reduce((a,p)=>a+(p.mesh.geometry.index?.count||p.mesh.geometry.attributes.position.count)/3,0);info.textContent='CURTAIN 006 · 2 портьеры + тюль · '+Math.round(tris).toLocaleString('ru-RU')+' треуг. · чистая высота '+Math.round(available*1000)+' мм';
  focus(o,r);
 }
 let loading=false;
 async function openBuiltin(){if(loading||disposed||!active())return;loading=true;retry.hidden=true;
  try{const data=await builtinAsset();if(active()&&!disposed)await load(data.slice(0));}
  catch(e){if(active()&&!disposed){info.textContent='Не удалось загрузить встроенную модель: '+e.message;retry.hidden=false;}}
  finally{loading=false;}
 }
 retry.onclick=openBuiltin;
 focus(o,r);openBuiltin();
 return ()=>{disposed=true;if(pending)cancelAnimationFrame(pending);panel.remove();if(assembly){assembly.removeFromParent();assembly.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose();}});}for(const maps of mapCache.values())for(const t of Object.values(maps))t.dispose();mapCache.clear();for(const t of textures)t.dispose();textures.clear();for(const child of originals)child.visible=true;};

}
