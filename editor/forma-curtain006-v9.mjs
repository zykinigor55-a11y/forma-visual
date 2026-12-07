// Built-in Curtain 006 parameterized object for FORMA WALK 15. Author mesh is a bundled editor asset.
import {FABRICS,fabricMaps} from './forma-curtain006-fabrics.mjs?v=9';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const names=['outer_left','outer_right','sheer'];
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
export function mount006({T,loader,group,rooms,stageRoom,ceilings,dialog,focus,invalidate,active,editWindow,cutCeiling,refreshLight,isShowcase=false,onReady}){
 if(!active())return;
 document.getElementById('curtain006Panel')?.remove();
 const root=group.userData.labCurtains;
 const mobile=matchMedia('(any-pointer:coarse)').matches||/Android|iPad|iPhone|iPod/i.test(navigator.userAgent);
 if(!root)throw Error('Группа штор не найдена');
 const list=(stageRoom?.windows?.length?[stageRoom]:rooms).flatMap(r=>(r.windows||[]).map(o=>({r,o}))).sort((a,b)=>b.o.width-a.o.width);
 if(!list.length)throw Error('В комнате нет окна');
 const target=list[0],o=target.o,r=target.r;
 // Measure the actual visible floor and ceiling, not the nominal wall height.
 let floorY=0;group.updateMatrixWorld(true);group.traverse(n=>{if(n.isMesh&&n.name==='INTERIOR_VISIBLE_PLANKS'&&n.userData.labRoomKey===r.key){n.geometry.computeBoundingBox();floorY=Math.max(floorY,new T.Box3().setFromObject(n).max.y);}else if(n.isMesh&&n.name==='INTERIOR_FLOOR_TILE'){const b=new T.Box3().setFromObject(n);if(o.x>=b.min.x-.1&&o.x<=b.max.x+.1&&o.z>=b.min.z-.1&&o.z<=b.max.z+.1)floorY=Math.max(floorY,b.max.y);}});
 const ceiling=ceilings?.children.find(n=>n.userData.labRoomKey===r.key),ceilingY=ceiling?.position.y??r.height-.035;
 if(!ceiling)throw Error('Для окна требуется потолок в этой комнате');
 const trackDrop=.006,topY=ceilingY-trackDrop,available=topY-floorY;
 const sillProjection=o.sillFinish==='none'?0:(o.sillOverhang??.025);
 const left=Math.max(.15,(o.spanLeft??o.width)-.085);
 const right=Math.max(.15,(o.spanRight??o.width)-.085);
 const maxWidth=Math.min(o.width+1,left+right-.06);
 const minWidth=Math.min(maxWidth,Math.max(.65,o.width*.65));
 if(available<1.3)throw Error('Недостаточная высота от чистого пола до потолка');
 // Explicit preview: never show old procedural curtains at the selected window.
 root.visible=true;invalidate();
 const panel=document.createElement('section');panel.id='curtain006Panel';panel.dataset.room=r.key;
 panel.style.cssText='position:fixed;left:8px;top:66px;z-index:2147483647;width:min(280px,87vw);max-height:55dvh;overflow:auto;padding:12px;background:#222321ed;color:#f4efe8;border:1px solid #837966;border-radius:13px;box-shadow:0 10px 30px #0006;font:12px system-ui;pointer-events:auto;';
 dialog.append(panel);
 const el=(tag,txt,parent=panel)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;parent.append(a);return a};
 const head=el('div');head.style.cssText='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px';
 el('strong','FORMA · CURTAIN 006 · V9',head);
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
 const paramKey='forma-curtain006-params-v9:'+String(o.openingId||'showcase');
 let saved={};
 try{
  const oldKey='forma-curtain006-params-v9:showcase';
  saved=JSON.parse(localStorage.getItem(paramKey)||(isShowcase?localStorage.getItem(oldKey):null)||'{}')||{};
  if(!localStorage.getItem(paramKey)&&saved.nicheWidth===.40)delete saved.nicheWidth;
 }catch{}
 const q={height:available,width:o.width+.36,outerMaterial:'linen',sheerMaterial:'denseVoile',outerColor:'#c8bfb2',sheerColor:'#f4f1eb',outerTint:false,sheerTint:false,outer:true,sheer:true,gap:0,wallOffset:sillProjection+.014,sideOffset:0,sheerWidth:1,sheerOpacity:.88,opening:1,outerWidth:1,outerDepth:1,sheerDepth:1,nicheWidth:.235,nicheDepth:.105,nicheLED:false,ledPower:65,ledKelvin:3200,...saved,...(rememberedByWindow.get(paramKey)||{})};
 q.height=clamp(Number(q.height)||available,1.3,available);if(!FABRICS[q.outerMaterial]||FABRICS[q.outerMaterial].sheer)q.outerMaterial='softLinen';if(!FABRICS[q.sheerMaterial]?.sheer)q.sheerMaterial='voile';q.width=clamp(Number(q.width)||o.width+.36,minWidth,maxWidth);q.sheerOpacity=clamp(Number(q.sheerOpacity)||.94,.25,1);for(const k of ['outerWidth','outerDepth','sheerDepth'])q[k]=clamp(Number(q[k])||1,.65,1.35);
 q.nicheWidth=clamp(Number(q.nicheWidth)||.235,.18,.85);q.nicheDepth=clamp(Number(q.nicheDepth)||.105,.055,.115);if(q.visual209!==1){if(q.nicheDepth<=.075)q.nicheDepth=.105;q.ledPower=Math.min(Number(q.ledPower)||120,140);q.visual209=1;}if(q.visual2083!==1){q.ledPower=Math.min(Number(q.ledPower)||65,80);q.visual2083=1;}q.ledPower=clamp(Number(q.ledPower)||65,20,350);q.ledKelvin=clamp(Number(q.ledKelvin)||3000,2700,5000);const inputs={};let pending=0,bakeTimer=0,niche=null,nicheKey='',restoreCeiling=null,lightKey='';
 function enqueue(){if(pending)return;pending=requestAnimationFrame(()=>{pending=0;if(active()&&!disposed){try{update()}catch(e){info.textContent=e.message;}}});}
 function row(text){const l=el('label','',controls);l.style.cssText='display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:space-between;margin:8px 0';el('span',text,l);return l;}
 function range(key,text,min,max,step){const l=row(text),n=el('output','',l),v=el('input','',l);v.type='range';v.min=min;v.max=max;v.step=step;v.value=q[key];v.style.width='100%';n.value=Number(q[key]).toFixed(key==='ledKelvin'||key==='ledPower'?0:2)+(key==='ledKelvin'?' К':key==='ledPower'?' лм/м':['sheerWidth','sheerOpacity','opening','outerWidth','outerDepth','sheerDepth'].includes(key)?'':' м');v.oninput=()=>{q[key]=Number(v.value);n.value=q[key].toFixed(key==='ledKelvin'||key==='ledPower'?0:2)+(key==='ledKelvin'?' К':key==='ledPower'?' лм/м':['sheerWidth','sheerOpacity','opening','outerWidth','outerDepth','sheerDepth'].includes(key)?'':' м');enqueue()};inputs[key]=v;}
 function select(key,text,items){const v=el('select','',row(text));for(const [id,label] of items){const x=el('option',label,v);x.value=id;}v.value=q[key];v.onchange=()=>{q[key]=v.value;enqueue()};inputs[key]=v;}
 function check(key,text){const v=el('input','',row(text));v.type='checkbox';v.checked=q[key];v.onchange=()=>{q[key]=v.checked;enqueue()};return v;}
 function color(key,text,tintKey){const v=el('input','',row(text));v.type='color';v.value=q[key];v.oninput=()=>{q[key]=v.value;q[tintKey]=true;enqueue()};}
 el('strong','Встроенная ниша потолка',controls);
 range('nicheWidth','Ширина ниши',.18,.85,.005);
 const clearance=el('div','',controls);clearance.style.color='#cec4b1';
 range('nicheDepth','Глубина ниши',.055,.115,.005);
 const ledToggle=check('nicheLED','Скрытая LED-подсветка');
 const ledButton=dialog.querySelector('#labNiche');
 const ledState={get:()=>q.nicheLED,set:value=>{q.nicheLED=ledToggle.checked=value;enqueue();}};
 range('ledPower','Декоративная подсветка',20,350,10);
 range('ledKelvin','Температура света',2700,5000,100);
 el('strong','Ткани и размеры',controls);
 range('height','Длина до пола от потолка',1.3,available,.001);
 range('width','Ширина комплекта',minWidth,maxWidth,.01);
 range('gap','Отступ от пола',0,.15,.005);
 range('wallOffset','Отступ тюля от стены',.015,.50,.005);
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
 function mapSet(id){if(!mapCache.has(id)){const maps=fabricMaps(T,id,512);if(FABRICS[id].sheer){const bytes=maps.map.image.data;for(let i=0;i<bytes.length;i+=4){const v=Math.round(246+(bytes[i]-246)*.22);bytes[i]=bytes[i+1]=bytes[i+2]=v;bytes[i+3]=255;}maps.map.needsUpdate=true;}mapCache.set(id,maps);}return mapCache.get(id);}
 let photoLinen=null;
 async function loadLinen(){const l=new T.TextureLoader();const result=await Promise.allSettled(['linen-albedo.webp','linen-normal.webp'].map(name=>l.loadAsync(new URL('./walk16-material-assets/'+name,import.meta.url).href)));const ts=result.filter(v=>v.status==='fulfilled').map(v=>v.value);if(ts.length!==2||disposed||!active()){ts.forEach(t=>t.dispose());return;}const [map,normalMap]=ts;try{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.drawImage(map.image,0,0,512,512);const im=g.getImageData(0,0,512,512);const a=im.data;let avg=0;for(let i=0;i<a.length;i+=4)avg+=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];avg/=a.length/4;for(let i=0;i<a.length;i+=4){const v=clamp(230+(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]-avg)*.85,170,255);a[i]=a[i+1]=a[i+2]=v;a[i+3]=255;}g.putImageData(im,0,0);map.image=c;}catch{}for(const t of ts){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.repeat.set(.25,.25);t.needsUpdate=true;textures.add(t);}map.colorSpace=T.SRGBColorSpace;normalMap.colorSpace=T.NoColorSpace;photoLinen={map,normalMap};for(const p of panels)p.last=null;enqueue();}
 function clearNiche(){if(niche){niche.removeFromParent();niche.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose();}if(n.isLight)n.dispose?.();});niche=null;}restoreCeiling?.();restoreCeiling=null;}
 const textileLight={value:0};
 group.userData.curtain006Sky=textileLight;
 function fitTracks(){
  const z0=-.022;
  const sheerStart=Math.max(sillProjection+.012,q.wallOffset);
  const sheerDepth=.049*q.sheerDepth;
  const outerStart=sheerStart+sheerDepth+.016;
  const outerDepth=.074*q.outerDepth;
  const width=Math.max(q.nicheWidth,outerStart+outerDepth+.038-z0);
  const half=(q.width+.06)/2;
  const offset=clamp(q.sideOffset,half-left,right-half);
  return {width,z0,z1:z0+width,half,offset,sheerStart,sheerDepth,outerStart,outerDepth};
 }
 function updateNiche(layout){
  const {width,z0,z1,half,offset}=layout,depth=q.nicheDepth,length=half*2;
  const key=[q.width,width,offset,depth,q.sheerDepth,q.outerDepth,q.wallOffset,q.nicheLED,q.ledPower,q.ledKelvin].join('|');
  if(key===nicheKey)return;
  clearNiche();nicheKey=key;
  clearance.textContent='Фактическая ширина '+Math.round(width*1000)+' мм'+(width>q.nicheWidth+.001?' · по вылету и складкам':'');
  const world=(x,z)=>({x:o.x+o.nz*(x+offset)+o.nx*z,z:o.z-o.nx*(x+offset)+o.nz*z});
  const hole=[world(-half,z0),world(half,z0),world(half,z1),world(-half,z1)];
  restoreCeiling=cutCeiling?.(r,ceiling,hole)||null;
  niche=new T.Group();niche.name='CURTAIN006_RECESSED_NICHE';niche.position.set(o.x,0,o.z);niche.rotation.y=Math.atan2(o.nx,o.nz);ceilings.add(niche);
  const box=(name,w,h,d,x,y,z,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.name=name;m.position.set(x+offset,y,z);m.castShadow=true;m.receiveShadow=true;niche.add(m);return m;};
  const plaster=()=>new T.MeshStandardMaterial({color:0xf2f2f2,roughness:.98,metalness:0});
  box('NICHE_RECESSED_TOP',length,.025,z1-z0,0,ceilingY+depth+.0125,(z0+z1)/2,plaster());
  box('NICHE_FRONT_REVEAL',length,depth,.014,0,ceilingY+depth/2,z1-.007,plaster());for(const side of [-1,1])box('NICHE_END_REVEAL',.014,depth,z1-z0,side*(half-.007),ceilingY+depth/2,(z0+z1)/2,plaster());
   const railZ=[layout.sheerStart+layout.sheerDepth*.5,layout.outerStart+layout.outerDepth*.5];
  for(const z of railZ)box('HIDDEN_CEILING_TRACK',q.width,.016,.022,0,ceilingY+depth-.008,z,new T.MeshStandardMaterial({color:0xd5d4d0,roughness:.85}));
  const kelvin=q.ledKelvin/100;const rgb=new T.Color().setRGB(1,clamp((99.4708025861*Math.log(kelvin)-161.1195681661)/255,0,1),clamp((138.5177312231*Math.log(kelvin-10)-305.0447927307)/255,0,1),T.SRGBColorSpace);
  const led=new T.MeshStandardMaterial({color:0xe9e3d9,roughness:.9,emissive:rgb,emissiveIntensity:q.nicheLED?.65:0});box('NICHE_LED_DIFFUSER',length-.05,.012,.018,0,ceilingY+depth-.032,z1-.035,led);
  if(q.nicheLED){
   const count=Math.min(4,Math.max(2,Math.ceil(length/1.15)));
   for(let i=0;i<count;i++){
    const angle=Math.PI*.27,flux=q.ledPower*length/count;
    const spot=new T.SpotLight(rgb,flux/(Math.PI*(1-Math.cos(angle))),3.2,angle,.95,2);
    spot.position.set(offset+(i+.5-count/2)*length/count,ceilingY+depth-.038,z1-.035);
    spot.target.position.set(spot.position.x,ceilingY-.85,layout.sheerStart+layout.sheerDepth*.5);
    spot.userData.curtain006LED=true;
    spot.visible=false;
    niche.add(spot,spot.target);
   }
   const strip=new T.RectAreaLight(rgb,q.ledPower*.12/(Math.PI*.028),length-.05,.028);
   strip.position.set(offset,ceilingY+depth-.043,z1-.037);
   strip.rotation.x=-Math.PI*.53;
   niche.add(strip);
  }
 }
 function update(){
  rememberedByWindow.set(paramKey,{...q});try{localStorage.setItem(paramKey,JSON.stringify(q));}catch{}
  if(!assembly)return;
  const layout=fitTracks();
  updateNiche(layout);
  ledButton?.setAttribute('aria-pressed',String(q.nicheLED));
  const sx=q.width/3.4258467;
  const effectiveGap=clamp(q.gap,0,Math.max(0,q.height-1.3));
  for(const p of panels){
   const {mesh,base,baseNormals,b,h,role}=p,g=mesh.geometry,pa=g.attributes.position,normals=g.attributes.normal;
   const bandTop=Math.min(.16,h*.20),bandBottom=Math.min(.38,h*.25),height=q.height+q.nicheDepth-effectiveGap;
   const sy=(height-bandTop-bandBottom)/(h-bandTop-bandBottom);
   const id=q[role+'Material'],f=FABRICS[id];
   const m=mesh.material,changed=p.last!==id;
   if(changed){
    const maps=mapSet(id);
    Object.assign(m,maps);
    const linen=role==='outer'&&['linen','softLinen'].includes(id);
    if(linen&&photoLinen)Object.assign(m,photoLinen);
    m.roughness=role==='sheer'?.99:linen?.92:1;
    m.sheen=role==='sheer'?.15:linen?.29:f.sheen;
    m.sheenRoughness=role==='sheer'?.98:Math.max(.82,f.sheenRoughness);
    m.normalScale.setScalar(Math.min(f.normalStrength,role==='sheer'?.08:linen?.22:.40));
    m.specularIntensity=role==='sheer'?0:linen?.22:.35;
    if(role==='sheer')m.roughnessMap=null;
    m.needsUpdate=true;p.last=id;
   }
   m.color.set(q[role+'Tint']?q[role+'Color']:id==='linen'?'#ded6c9':id==='denseVoile'?'#f6f3ed':f.color);m.sheenColor.copy(m.color);
   mesh.visible=q[role];
   if(role==='outer'){
    // A dense opaque textile is not an alpha-cutout surface.
    const changedMode=m.transparent||!m.depthWrite||m.alphaTest!==0||!!m.alphaMap;
    m.transparent=false;m.opacity=1;m.depthWrite=true;m.alphaTest=0;m.alphaMap=null;m.alphaHash=false;
    if(changedMode)m.needsUpdate=true;
    mesh.castShadow=!q.sheer||q.opening<.72;
   }
   const tex=g.attributes.uv,tile=.05;
   // Cover actual window with the independent sheer, while preserving outer authored positions.
   const sourceWidth=b.max.x-b.min.x,side=mesh.name.endsWith('left')?-1:1;
   const panelWidth=role==='sheer'?Math.min(q.width,(o.width+.10)*q.sheerWidth):Math.min(q.width*.52,Math.max(.18,((q.width*.5+.015)*(1-q.opening)+sourceWidth*sx*q.opening*q.outerWidth)));
   const localScale=panelWidth/sourceWidth;
   const centerX=role==='sheer'?0:side*(q.width*.5-panelWidth*.5);
   const geomKey=[q.height,q.gap,q.width,q.sideOffset,q.wallOffset,q.sheerWidth,q.opening,q.outerWidth,q.outerDepth,q.sheerDepth,q.nicheWidth,q.nicheDepth].join('|');
   if(p.geomKey!==geomKey){for(let i=0;i<pa.count;i++){
    const x=base[i*3],y=base[i*3+1]-b.min.y,z=base[i*3+2];
    const yy=y<=bandBottom?y:y>=h-bandTop?height-(h-y):bandBottom+(y-bandBottom)*sy;
    const xx=(x-(b.min.x+b.max.x)/2)*localScale+centerX;
    const zSpan=Math.max(.001,b.max.z-b.min.z);
    const zBase=role==='sheer'?layout.sheerStart:layout.outerStart;
    const foldDepth=role==='sheer'?layout.sheerDepth:layout.outerDepth;
    const foldedZ=zBase+(z-b.min.z)/zSpan*foldDepth;
    // Draw only the heading inside the rail; preserve the authored folds beneath it.
    const heading=T.MathUtils.smoothstep(yy,height-.055,height-.004);
    const zz=T.MathUtils.lerp(foldedZ,zBase+foldDepth*.5,heading);
    // Anchor the hem to the finished floor at full length and top to the rail at every length.
    pa.setXYZ(i,xx+layout.offset,topY+q.nicheDepth-height+yy,zz);
    if(tex){tex.setXY(i,(xx-centerX+(zz-zBase)*.65)/tile,yy/tile);}
    if(baseNormals){
     const nx=baseNormals[i*3]/localScale;
     const ny=baseNormals[i*3+1]/(y<=bandBottom||y>=h-bandTop?1:sy);
     const nz=baseNormals[i*3+2]/Math.max(.12,(1-heading)*foldDepth/zSpan);
     const length=Math.hypot(nx,ny,nz)||1;
     normals.setXYZ(i,nx/length,ny/length,nz/length);
    }
   }
   pa.needsUpdate=true;if(tex)tex.needsUpdate=true;if(normals)normals.needsUpdate=true;else g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();p.geomKey=geomKey;}
   if(role==='sheer'){
    m.transparent=true;m.opacity=clamp(.30+.48*q.sheerOpacity,.42,.82);m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true;mesh.castShadow=false; // Thread coverage is supplied by the fabric's RGBA map, not flat transparency.
   }
  }
  const sheer=panels.find(p=>p.role==='sheer')?.mesh.material;const transmission=q.sheer?1-(1-FABRICS[q.sheerMaterial].transmission)*q.sheerOpacity:1;const cover=q.outer?clamp(1-q.opening+.10*q.outerWidth,0,1):0;const factor=clamp(transmission*(1-cover*(1-FABRICS[q.outerMaterial].transmission)),.04,1);group.userData.curtain006Daylight={openingId:o.openingId,transmission:factor,scatter:q.sheer?clamp(.55+.62*q.sheerOpacity,0,1):0,material:sheer,type:q.sheer?'sheer':q.outer?'drapes':'bare',sheerClosed:!!q.sheer,sheerDensity:q.sheer?q.sheerOpacity:0,sheerFabric:q.sheer?q.sheerMaterial:null,drapesPresent:!!q.outer,drapesOpening:q.outer?q.opening:1,drapesCoverage:cover,drapesFabric:q.outer?q.outerMaterial:null};const nextLightKey=[nicheKey,factor.toFixed(3),q.sheer,q.outer,q.gap,q.height,q.opening,q.outerWidth,q.sheerWidth,q.outerMaterial,q.sheerMaterial,q.outerColor,q.sheerColor].join('|');if(nextLightKey!==lightKey){lightKey=nextLightKey;clearTimeout(bakeTimer);bakeTimer=setTimeout(()=>{if(active()&&!disposed)refreshLight?.();},350);}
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
   const g=src.geometry.clone();g.applyMatrix4(src.matrixWorld);g.computeBoundingBox();const b=g.boundingBox.clone(),base=g.attributes.position.array.slice(),baseNormals=g.attributes.normal?.array.slice();
   const role=src.name==='sheer'?'sheer':'outer';
   const originalMap=src.material.map,originalNormal=src.material.normalMap;
   for(const tex of [originalMap,originalNormal])if(tex){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true;textures.add(tex);}
   const m=new T.MeshPhysicalMaterial({side:T.DoubleSide,metalness:0,roughness:.92,sheen:.15,dithering:true,transparent:role==='sheer',opacity:role==='sheer'?.78:1,depthWrite:role!=='sheer'});
   const sheer=role==='sheer';
   m.onBeforeCompile=shader=>{
    shader.uniforms.curtain006Sky=textileLight;
    shader.uniforms.curtain006WindowNormal={value:new T.Vector3(-o.nx,0,-o.nz)};
    shader.fragmentShader='uniform float curtain006Sky; uniform vec3 curtain006WindowNormal;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     float face006=abs(dot(normal,normalize(vViewPosition)));
     float aperture006=abs(dot(inverseTransformDirection(normal,viewMatrix),curtain006WindowNormal));
     totalEmissiveRadiance+=diffuseColor.rgb*curtain006Sky*(.22+.78*aperture006)*${sheer?'1.0':'.10'};
     ${sheer?'diffuseColor.a=1.-pow(max(.01,1.-diffuseColor.a),1./mix(.62,1.,face006));':''}
    `);
   };
   m.customProgramCacheKey=()=>sheer?'curtain006-voile-208':'curtain006-linen-208';
   const mesh=new T.Mesh(g,m);mesh.name=src.name;mesh.castShadow=role!=='sheer';mesh.receiveShadow=!mobile;mesh.renderOrder=role==='sheer'?2:0;assembly.add(mesh);
   panels.push({mesh,base,baseNormals,b,h:b.max.y-b.min.y,role,last:null});
  }
  // Two narrow tracks are built inside the ceiling recess, not below it.
  // Replace only the old curtains at this exact window.
  for(const child of root.children){if(child!==assembly&&child.position.distanceTo(assembly.position)<.10){child.visible=false;originals.push(child);}}
  root.add(assembly);root.visible=true;controls.hidden=false;group.userData.curtain006LEDState=ledState;
  update();retry.hidden=true;const tris=panels.reduce((a,p)=>a+(p.mesh.geometry.index?.count||p.mesh.geometry.attributes.position.count)/3,0);info.textContent='CURTAIN 006 · 2 портьеры + тюль · '+Math.round(tris).toLocaleString('ru-RU')+' треуг. · чистая высота '+Math.round(available*1000)+' мм';
  onReady?.();
  if(!photoLinen)loadLinen().catch(console.warn);
 }
 let loading=false;
 async function openBuiltin(){if(loading||disposed||!active())return;loading=true;retry.hidden=true;
  try{const data=await builtinAsset();if(active()&&!disposed)await load(data.slice(0));}
  catch(e){if(active()&&!disposed){info.textContent='Не удалось загрузить встроенную модель: '+e.message;retry.hidden=false;}}
  finally{loading=false;}
 }
 retry.onclick=openBuiltin;
 if(isShowcase){body.hidden=true;fold.textContent='+';}
 openBuiltin();
 return ()=>{disposed=true;clearTimeout(bakeTimer);clearNiche();delete group.userData.curtain006Daylight;delete group.userData.curtain006Sky;delete group.userData.curtain006LEDState;if(pending)cancelAnimationFrame(pending);panel.remove();if(assembly){assembly.removeFromParent();assembly.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose();}});}for(const maps of mapCache.values())for(const t of Object.values(maps))t.dispose();mapCache.clear();for(const t of textures)t.dispose();textures.clear();for(const child of originals)child.visible=true;};

}
