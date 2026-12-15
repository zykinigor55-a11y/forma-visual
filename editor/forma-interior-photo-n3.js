// LIGHT SKETCH: direct lighting, cached standard materials, no live reflection passes.
export function createInteriorLightSketch(T,renderer,scene){
 const cache=new WeakMap(),owned=new Set(),mirror=new T.MeshStandardMaterial({color:0xb4b8bc,metalness:.93,roughness:.22});
 owned.add(mirror);let shadowKey='',shadowInvalid=true;
 function material(m,env){
  if(!m||!m.color||m.isShaderMaterial||m.isRawShaderMaterial||m.displacementMap||m.isMeshBasicMaterial)return m;
  let c=cache.get(m);if(!c){c=new T.MeshStandardMaterial();cache.set(m,c);owned.add(c);}
  const metal=Number(m.metalness)||0,glass=Number(m.transmission)>0,reflection=metal>.25||m.transparent?env:null;
  const props={map:m.map||null,alphaMap:m.alphaMap||null,normalMap:m.normalMap||null,bumpMap:m.bumpMap||null,roughnessMap:m.roughnessMap||null,metalnessMap:m.metalnessMap||null,envMap:reflection,vertexColors:!!m.vertexColors,side:m.side,transparent:glass||m.transparent,alphaTest:m.alphaTest||0,depthWrite:glass?false:m.depthWrite,depthTest:m.depthTest,colorWrite:m.colorWrite,visible:m.visible,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits};
  let dirty=false;for(const [k,v] of Object.entries(props)){if(c[k]!==v){c[k]=v;dirty=true;}}if(dirty)c.needsUpdate=true;
  c.name=m.name;c.color.copy(m.color);c.metalness=metal;c.roughness=Math.max(.16,Math.min(1,m.roughness??.8));c.envMapIntensity=reflection?(metal>.25?.75:.22):0;c.opacity=glass?Math.min(m.opacity,.26):m.opacity;
  if(m.emissive)c.emissive.copy(m.emissive);else c.emissive.setHex(0);c.emissiveIntensity=m.emissiveIntensity??0;
  if(m.normalScale)c.normalScale.copy(m.normalScale);c.bumpScale=m.bumpScale??1;return c;
 }
 function render(camera,{sun=null,skipLights=[],originals=null}={}){
  const env=scene.environment,shadowAuto=renderer.shadowMap.autoUpdate,shadowEnabled=renderer.shadowMap.enabled,shadowNeeds=renderer.shadowMap.needsUpdate;
  const swaps=[],lightStates=[],skip=new Set(skipLights);let h=2166136261,casters=0,rendered=false;
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const mix=n=>{h=Math.imul(h^(Math.round(n*1000)|0),16777619)>>>0};
  try{
   scene.traverseVisible(o=>{
    if(o.isLight){lightStates.push([o,o.visible,o.castShadow,o.shadow?.autoUpdate]);if(skip.has(o))o.visible=false;if(o!==sun)o.castShadow=false;else if(o.shadow)o.shadow.autoUpdate=false;return;}
    if(!o.isMesh||!o.material)return;
    const original=o.material,source=originals?.get(o)||original;
    if(o.castShadow){casters++;mix(o.id);mix(o.geometry?.id||0);for(const n of o.matrixWorld.elements)mix(n);}
    if(o.isReflector||o.type==='Reflector'){swaps.push([o,original,o.onBeforeRender]);o.onBeforeRender=()=>{};if(mirror.envMap!==env){mirror.envMap=env;mirror.needsUpdate=true;}mirror.envMapIntensity=.8;o.material=mirror;return;}
    const next=Array.isArray(source)?source.map(m=>material(m,env)):material(source,env);
    if(next!==original){swaps.push([o,original,null]);o.material=next;}
   });
   if(sun){for(const n of sun.position.toArray())mix(n);for(const n of sun.target?.position.toArray()||[])mix(n);mix(sun.shadow?.mapSize.x||0);mix(sun.castShadow?1:0);}
   const key=casters+':'+h+':'+(sun?.shadow?.camera?.projectionMatrix?.elements.join(',')||'');
   renderer.shadowMap.enabled=!!(sun?.visible&&sun.castShadow&&sun.intensity>0);
   renderer.shadowMap.autoUpdate=false;
   renderer.shadowMap.needsUpdate=renderer.shadowMap.enabled&&(shadowInvalid||key!==shadowKey||shadowNeeds||sun.shadow.needsUpdate||!sun.shadow.map);
   if(renderer.shadowMap.needsUpdate)sun.shadow.needsUpdate=true;
   scene.environment=null;renderer.render(scene,camera);rendered=true;shadowKey=key;shadowInvalid=false;
  }finally{
   for(let i=swaps.length-1;i>=0;i--){const [o,m,callback]=swaps[i];o.material=m;if(callback)o.onBeforeRender=callback;}
   for(const [o,visible,cast,auto] of lightStates){o.visible=visible;o.castShadow=cast;if(o.shadow)o.shadow.autoUpdate=auto;}
   scene.environment=env;renderer.shadowMap.autoUpdate=shadowAuto;renderer.shadowMap.enabled=shadowEnabled;renderer.shadowMap.needsUpdate=rendered?false:shadowNeeds;
  }
 }
 return {render,invalidate(){shadowInvalid=true;},dispose(){for(const m of owned)m.dispose();owned.clear();}};
}
export function captureInteriorLightSketch(T,renderer,scene,camera,aspect='16:9',options={}){
 const [aw,ah]=aspect.split(':').map(Number),ratio=aw/ah;if(!(ratio>0))throw Error('Неверный формат');
 if(camera.isOrthographicCamera)return captureInteriorSketch(T,renderer,scene,camera,aspect);
 const w=ratio>=1?1536:Math.round(1536*ratio),h=ratio>=1?Math.round(1536/ratio):1536,c=camera.clone();c.aspect=w/h;c.updateProjectionMatrix();c.updateMatrixWorld(true);
 const size=renderer.getSize(new T.Vector2()),pr=renderer.getPixelRatio(),target=renderer.getRenderTarget(),viewport=renderer.getViewport(new T.Vector4()),scissor=renderer.getScissor(new T.Vector4()),scissorTest=renderer.getScissorTest(),auto=renderer.autoClear;
 const own=!options.sketch,sketch=options.sketch||createInteriorLightSketch(T,renderer,scene);
 try{renderer.setRenderTarget(null);renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.setScissorTest(false);renderer.autoClear=true;sketch.render(c,options);
 const out=document.createElement('canvas');out.width=w;out.height=h;out.getContext('2d',{alpha:false}).drawImage(renderer.domElement,0,0,w,h);const image=out.toDataURL('image/png');if(!image.startsWith('data:image/png')||renderer.getContext().isContextLost())throw Error('Не удалось получить световой скетч');return {image,width:w,height:h};
 }finally{renderer.autoClear=auto;renderer.setPixelRatio(pr);renderer.setSize(size.x,size.y,false);renderer.setRenderTarget(target);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);if(own)sketch.dispose();}
}
export function describeInteriorMaterials(T,scene,camera,originals=null){
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),rows=new Map();
 const safe=(v)=>String(v??'').replace(/[\r\n\t]/g,' ').trim().slice(0,100);
 let catalog=new Map();
 try{for(const e of [...(globalThis.FormaInteriorPBR?.entries?.()||[]),...(globalThis.FormaWoodLibrary?.entries||[])])if(e?.id)catalog.set(e.id,e);}catch{}
 scene.traverseVisible(o=>{if(!o.isMesh||!o.material||/HELPER|SHADOW|FLARE|IES|LIGHT_PROXY|CEILING_CONTACT/i.test(o.name||''))return;
  try{if(!frustum.intersectsObject(o))return;}catch{return;}
  const parts=[];for(let p=o;p&&p!==scene&&parts.length<3;p=p.parent){const n=safe(p.name||p.userData?.catalogName||p.userData?.walk2092Furniture);if(n&&!/^Object|^Mesh|^Group/i.test(n))parts.push(n);}
  const object=parts.join(' / ');
  for(const m of [].concat(originals?.get(o)||o.material)){
   if(!m?.color||m.visible===false)continue;
   const u=m.userData||{},id=u.formaCustomPBR||u.woodId||u.formaFabricId||u.materialId||'',entry=catalog.get(id);
   const name=safe(entry?.name||m.name),metal=Number(m.metalness)||0,r=Number(m.roughness),col='#'+m.color.getHexString();
   let label=name,priority=!!name||!!id?3:0;
   if(/бронз|bronze/i.test(name)||(metal>.55&&/бронз|bronze/i.test(object))){label='сатиновая бронза';priority=5;}
   else if(!label&&metal>.55){label='металл '+col;priority=4;}
   else if(!label&&((m.transmission||0)>.2||(m.transparent&&m.opacity<.45&&!/ткан|штор|тюль|fabric|curtain|voile/i.test(object)))){label='прозрачный материал (сохрани прозрачность)';priority=4;}
   else if(!label&&id){label=safe(id);priority=3;}
   if(!label)label=(m.map?'исходная текстура':'исходная поверхность')+' '+col;
   const finish=safe(u.formaFinish||entry?.finish||'')||(metal>.55&&Number.isFinite(r)?(r<.28?'полированный':r<.65?'сатиновый':'матовый'):Number.isFinite(r)&&r>.8?'матовый':'');
   const key=label+'|'+finish+'|'+col;let row=rows.get(key);if(!row){row={label,finish,col,priority,objects:new Set()};rows.set(key,row);}
   if(object&&row.objects.size<5)row.objects.add(object);
  }
 });
 return [...rows.values()].sort((a,b)=>b.priority-a.priority).map(r=>[r.objects.size?[...r.objects].join(', ')+' — ':'',r.label,r.finish&&!r.label.includes(r.finish)?', '+r.finish:'',r.label.includes(r.col)?'':', цвет '+r.col].join(''));
}
export function describeInteriorCatalogRows(rows=[]){
 return rows.filter(r=>r&&r.kind!=='glassware'&&r.kind!=='book-composition'&&(r.name||r.id)).map(r=>{const name=r.name||r.id,objects=(r.objects||[]).slice(0,4).join(', ');return (objects?objects+' — ':'')+[name,r.finish,r.color].filter(Boolean).join(', ');});
}

// FORMA INTERIOR PHOTO N3. A material-only snapshot; never writes the project.
export function captureInteriorSketch(T,renderer,scene,camera,aspect='16:9'){
 const [aw,ah]=aspect.split(':').map(Number),ratio=aw/ah;if(!(ratio>0))throw Error('Неверный формат');
 const w=ratio>=1?1536:Math.round(1536*ratio),h=ratio>=1?Math.round(1536/ratio):1536;
 const c=camera.clone();if(c.isPerspectiveCamera)c.aspect=w/h;else if(c.isOrthographicCamera){const cy=(c.top+c.bottom)/2,cx=(c.left+c.right)/2,hh=Math.max((c.top-c.bottom)/2,(c.right-c.left)/2/ratio);c.top=cy+hh;c.bottom=cy-hh;c.left=cx-hh*ratio;c.right=cx+hh*ratio;}c.updateProjectionMatrix();c.updateMatrixWorld(true);
 const size=renderer.getSize(new T.Vector2()),pr=renderer.getPixelRatio(),target=renderer.getRenderTarget(),tone=renderer.toneMapping,exp=renderer.toneMappingExposure,shadow=renderer.shadowMap.enabled,auto=renderer.autoClear,fog=scene.fog,override=scene.overrideMaterial,viewport=renderer.getViewport(new T.Vector4()),scissor=renderer.getScissor(new T.Vector4()),scissorTest=renderer.getScissorTest();
 const cache=new Map(),swaps=[],lights=[];let special=0;
 try{
  scene.traverseVisible(o=>{if(o.isLight){lights.push([o,o.intensity]);o.intensity=0;return}if(!o.isMesh||!o.material)return;const ms=Array.isArray(o.material)?o.material:[o.material];const converted=ms.map(m=>{if(!m||!m.color||m.isShaderMaterial||m.isRawShaderMaterial||m.displacementMap){special++;return m}if(cache.has(m))return cache.get(m);const glass=m.transmission>0,raw=new T.MeshBasicMaterial({color:m.color.clone(),map:m.map||null,alphaMap:m.alphaMap||null,vertexColors:!!m.vertexColors,side:m.side,transparent:glass||m.transparent,opacity:glass?Math.min(m.opacity,.2):m.opacity,alphaTest:m.alphaTest,depthWrite:glass?false:m.depthWrite,depthTest:m.depthTest,colorWrite:m.colorWrite,visible:m.visible,toneMapped:false,fog:false,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});cache.set(m,raw);return raw});if(converted.some((m,i)=>m!==ms[i])){swaps.push([o,o.material]);o.material=Array.isArray(o.material)?converted:converted[0]}});
  if(!swaps.length)throw Error('Материалы сцены не готовы');renderer.setRenderTarget(null);renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.setScissorTest(false);renderer.shadowMap.enabled=false;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;renderer.autoClear=true;scene.fog=null;scene.overrideMaterial=null;
  renderer.render(scene,c);const out=document.createElement('canvas');out.width=w;out.height=h;const ctx=out.getContext('2d',{alpha:false});ctx.drawImage(renderer.domElement,0,0,w,h);const image=out.toDataURL('image/png');if(!image.startsWith('data:image/png')||renderer.getContext().isContextLost())throw Error('Не удалось получить скетч');return {image,width:w,height:h,special};
 }finally{for(const [o,m] of swaps)o.material=m;for(const [o,i] of lights)o.intensity=i;for(const m of cache.values())m.dispose();scene.fog=fog;scene.overrideMaterial=override;renderer.shadowMap.enabled=shadow;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=tone;renderer.toneMappingExposure=exp;renderer.autoClear=auto;renderer.setPixelRatio(pr);renderer.setSize(size.x,size.y,false);renderer.setRenderTarget(target);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);}
}
export function interiorPhotoState(T,scene,camera,sun){
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const dirs=[];scene.traverseVisible(o=>{if(o.isDirectionalLight&&o.intensity>0)dirs.push(o)});const light=sun||dirs.sort((a,b)=>b.intensity-a.intensity)[0];let solar=null;
 if(light&&light.target){const v=light.getWorldPosition(new T.Vector3()).sub(light.target.getWorldPosition(new T.Vector3())).normalize(),right=new T.Vector3(1,0,0).applyQuaternion(camera.getWorldQuaternion(new T.Quaternion())),forward=camera.getWorldDirection(new T.Vector3());solar={vector:v.toArray().map(n=>+n.toFixed(3)),azimuth:Math.round((Math.atan2(v.x,-v.z)*180/Math.PI+360)%360),elevation:Math.round(Math.asin(v.y)*180/Math.PI),direction:(Math.abs(v.dot(right))<.2?'по центру':v.dot(right)>0?'справа':'слева')+', '+(v.dot(forward)>.2?'перед камерой':v.dot(forward)<-.2?'за камерой':'сбоку'),intensity:light.visible?light.intensity:0,castShadow:light.castShadow};}
 const lighting=[];scene.traverseVisible(o=>{if(o.isLight&&!o.isDirectionalLight&&!o.isAmbientLight&&!o.isHemisphereLight&&o.intensity>0)lighting.push({name:o.name||o.parent?.name||o.type,intensity:+o.intensity.toFixed(2),color:'#'+o.color.getHexString()})});
 const materials=new Map(),emissive=[];
 scene.traverseVisible(o=>{if(!o.isMesh||!o.material)return;for(const m of [].concat(o.material)){if(!m?.color)continue;const name=m.name||o.name||'';if(name&&!materials.has(name))materials.set(name,{name:name.slice(0,100),base:'#'+m.color.getHexString(),textured:!!m.map});if(m.emissive&&m.emissiveIntensity>0&&m.emissive.getHex()!==0&&emissive.length<40)emissive.push({name:(o.name||m.name||o.parent?.name||'existing luminous surface').slice(0,100),color:'#'+m.emissive.getHexString(),intensity:m.emissiveIntensity});}});
 return {solar,lighting:lighting.slice(0,100),emissive,materials:[...materials.values()].slice(0,70),materialLocations:describeInteriorMaterials(T,scene,camera),fov:camera.fov};
}
export function buildInteriorLightingHint(info={}){
 const sky=String(info.weather||''),night=!!info.evening||/night|evening|blue.hour|синий час|сумерки|вечер|ночь/i.test(sky),cloud=/overcast|cloudy|rain|fog|пасмур|облач|дожд|туман/i.test(sky),s=info.solar;
 let ambient=night?'Вечер после заката, за окнами сумерки, прямого солнца нет.':cloud?'Пасмурный день, рассеянный свет, без прямого солнца.':'Дневное освещение.';
 if(!night&&!cloud&&s&&Number(s.intensity)>0&&Number.isFinite(s.elevation)&&s.elevation>0){
  ambient+=' Прямое солнце относительно направления камеры: '+s.direction+', азимут в осях сцены '+s.azimuth+'°, высота '+s.elevation+'°; свет попадает в комнату только через существующие проёмы.';
 }else if(!night&&!cloud&&s&&Number(s.intensity)===0){ambient+=' Прямое солнце выключено, только рассеянный дневной свет.';}
 const labels={kitchenGlass:'витрина',kitchenWork:'столешница',stairs:'ступени',rail:'перила',curtain:'шторы',panel:'ТВ-панель',console:'ТВ-тумба',dining:'столовая',island:'остров',living:'гостиная',kitchen:'кухня',hall:'холл',hallSpots:'споты холла',stairMain:'лестница',mirror:'зеркало',floor:'торшер',outside:'наружный свет',entry:'вход',terrace:'терраса',tv:'ТВ-зона'};
 const groups=Object.entries(info.groups||{}).filter(([k,v])=>Number(v)>0&&labels[k]).map(([k])=>labels[k]);
 const hasGroups=Object.keys(info.groups||{}).length>0;
 if(groups.length)ambient+=' Включённые группы подсветки: '+groups.join(', ')+'. Остальные не включай.';
 else if(hasGroups)ambient+=' Группы искусственного освещения выключены.';
 else if((info.lighting||[]).length||(info.emissive||[]).length)ambient+=' Сохрани существующие включённые источники искусственного света.';
 else ambient+=' Не добавляй искусственное освещение.';
 return ambient;
}
export function buildInteriorPhotoPrompt(info={},settings={},materials=''){
 const textileHint='Только там, где тюль уже виден в исходном кадре: передай его как объёмную полупрозрачную молочно-белую вуаль с естественной густой сборкой (ориентир 2–2,5:1), мягкими глубокими вертикальными S-образными складками разной ширины, тонким переплетением волокон, рассеиванием дневного света и реалистичными мягкими тенями между складками. Не делай ткань плоской, пластиковой или непрозрачной. Строго сохрани исходный карниз, длину, положение и прозрачность тюля. Если в исходнике виден угловой тюль гостиной, сохрани единую Г-образную потолочную нишу и непрерывное полотно с мягким поворотом через угол, от потолка до пола, вдоль правой стены почти до ТВ-тумбы. Не разрывай ткань в углу и не укорачивай её по высоте. Римские шторы остаются отдельными по оконным проёмам, приподнятыми. Если в исходнике нет плотных портьер, не добавляй их. Сохрани видимые частично поднятые римские шторы из тёплого светлого льна, их мягкие объёмные горизонтальные складки, реальную высоту подъёма и открытые участки остекления для свободного проникновения дневного света. Не заменяй римские шторы горизонтальными жалюзи или рулонными шторами. Сохрани существующие композиции на подоконниках: молочную матовую керамику, дымчатое стекло, графитовые и бронзовые акценты, книги и сухоцветы там, где они присутствуют. Не добавляй новые предметы или текстиль в отсутствующие в исходнике места.';
 if(settings.model==='nano-banana-3'){const locations=[...new Set([...(info.catalogMaterials||[]),...(info.materialLocations||[])])].join('; ');return 'Сделай профессиональную архитектурную фотографию реального интерьера. Сохрани геометрию, ракурс, материалы и их цвета. '+buildInteriorLightingHint(info)+(locations?' Материалы объектов в кадре (скетч определяет расположение; не раскрывай скрытые поверхности): '+locations.slice(0,5200)+'.':'')+' '+textileHint+' Светотень, отражения и фотографическую обработку выполни на своё усмотрение.';}
 const f=Number(info.fov),ratio=Number(settings.aspect?.split(':')[0])/Number(settings.aspect?.split(':')[1]),mm=f>0&&ratio>0?Math.round(18/(ratio*Math.tan(f*Math.PI/360))):35;
 const solar=info.solar,night=info.evening||/night|evening|blue.hour/i.test(String(info.weather)),sky=info.weather||'согласно виду за окнами';
 const light=night?'Вечерний свет за окнами, локальная подсветка согласно фактическим включённым группам, без прямого дневного солнца.':/overcast|cloudy|rain|fog/i.test(sky)?'Мягкий рассеянный свет из окон согласно выбранной погоде; без жёстких солнечных теней.':'Естественный свет через существующие окна, мягкий отражённый свет, естественные тени.';
 return ['Создай профессиональную интерьерную архитектурную фотографию для Architectural Digest, Nikon Z8, объектив '+mm+' мм, f/8, естественная перспектива. Исходный цветной архитектурный скетч задаёт точную геометрию, кадрирование, материалы и их цвета. Строго сохрани стены, проёмы, потолок, мебель, лестницу, текстиль, картины, светильники и все видимые предметы. Не изменяй проект, не добавляй и не переставляй предметы.','Материалы (применяй только к видимым поверхностям): '+(materials||'Сохрани исходные материалы, натуральное переплетение тканей, волокна дерева, матовые стены, стекло и металл.')+' Список материалов сцены: '+JSON.stringify(info.materials||[]),'Свет: '+light+' Погода: '+sky+'. '+(solar?'Положение солнца относительно осей модели: азимут '+solar.azimuth+'°, высота '+solar.elevation+'°, '+solar.direction+'; интенсивность '+solar.intensity+'. ':'')+'Группы света и состояния: '+JSON.stringify(info.groups||{})+'. Фактически включённые локальные источники: '+JSON.stringify(info.lighting||[])+'. Светящиеся поверхности: '+JSON.stringify(info.emissive||[])+'. Не включай отключённые и не придумывай новые источники.',textileHint+' Сохрани естественные отражения стеклянной витрины, подсветку ступеней и перил, если они включены. Контактные тени, мягкие полутона, сбалансированная экспозиция, нейтральная цветопередача, сдержанные оттенки. Формат '+settings.aspect+'. Не меняй камеру, геометрию и дизайн.'].join('\n\n');
}
