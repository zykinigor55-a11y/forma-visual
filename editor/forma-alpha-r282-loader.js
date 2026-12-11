/* FORMA ALFA R282 — exact Python-authored geometry, no stretch of profiles.
   Ready GLBs for common dimensions; custom dimensions are rebuilt in a worker. */
const base=new URL('./assets/alpha-r282/',import.meta.url);
const ready=new Map(),pending=new Map(),failed=new Map();
const colors={natural:[184,158,124],thermo:[135,99,69],smoked:[91,70,53],grey:[143,140,132],graphite:[53,58,58],black:[34,35,35]};
const labels={natural:'Натуральное дерево',thermo:'Термодерево',smoked:'Копчёный дуб',grey:'Серое дерево',graphite:'Графит',black:'Чёрное дерево'};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const dim=b=>[Number(b.width)||8,Number(b.height)||10,clamp(Number(b.roofRise)||Number(b.width)*.79||6.3,4.2,8)];
export function alphaR282Range(b){const [w,d,r]=dim(b);return w>=4&&w<=16&&d>=4&&d<=24&&r>=4.2&&r<=8}
export function alphaR282Key(b){return dim(b).map(v=>String(Math.round(v*100)/100)).join('-')}
const bundled=new Set(['7.5-9.5-5.93','8-10-6.3','6-7-4.74','10-14-7.9']);
const finish=b=>{const c=b.alphaFinish||{};return {facade:colors[c.facade]?c.facade:'graphite',lining:colors[c.lining]?c.lining:'natural',deck:colors[c.deck]?c.deck:'natural'}};
function buildInWorker(b){
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./forma-alpha-r282-worker.js?v=1',import.meta.url));
  let timer=setTimeout(()=>{worker.terminate();reject(Error('Превышено время построения модели'));},180000);
  const done=()=>{clearTimeout(timer);worker.terminate()};
  worker.onmessage=e=>{done();if(e.data.error)reject(Error(e.data.error));else resolve(e.data.buffer)};
  worker.onerror=e=>{done();reject(Error(e.message||'Ошибка генератора'))};
  worker.postMessage({dimensions:dim(b),source:new URL('build_alpha.py?v=282',base).href});
 });
}
let workQueue=Promise.resolve();
function generate(b){const task=workQueue.catch(()=>{}).then(()=>buildInWorker(b));workQueue=task.catch(()=>{});return task;}
export function alphaR282Load(b,loader,refresh,status){
 if(!alphaR282Range(b))return;
 const key=alphaR282Key(b);
 if(ready.has(key)||pending.has(key)||failed.has(key))return;
 const input={width:b.width,height:b.height,roofRise:b.roofRise};
 const load=async()=>{
  if(bundled.has(key)){
   try{return (await loader.loadAsync(new URL('alpha-'+key+'.glb?v=282',base).href)).scene}catch(e){console.warn('ALFA R282 packaged model unavailable, rebuilding',e)}
  }
  status('АЛЬФА R282 · перестроение геометрии, временно показана предыдущая модель');
  return (await loader.parseAsync(await generate(input),'')).scene;
 };
 pending.set(key,load().then(scene=>{
  let count=0;scene.traverse(n=>{if(n.isMesh&&n.geometry?.attributes?.position)count++});
  if(count<50)throw Error('Неполная модель');
  ready.set(key,scene);
  // Keep the most recent source models. Clone materials/geometry for scene disposal.
  while(ready.size>3){const old=ready.keys().next().value;const value=ready.get(old);ready.delete(old);value.traverse(n=>{if(n.isMesh){n.geometry?.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])m?.dispose?.()}})}
  refresh();status('АЛЬФА R282 · новая 3D-модель загружена');
 }).catch(e=>{failed.set(key,String(e.message));console.warn(e);status('Не удалось загрузить АЛЬФА R282 — показана предыдущая модель: '+String(e.message).slice(0,110));}).finally(()=>pending.delete(key)));
}
function tint(THREE,m,target,original,delta=0){
 const cv=v=>new THREE.Color().setRGB(...v.map(x=>clamp((x+delta)/255,0,1)),THREE.SRGBColorSpace);
 const to=cv(colors[target]),from=cv(colors[original]);
 m.color.setRGB(to.r/Math.max(.0001,from.r),to.g/Math.max(.0001,from.g),to.b/Math.max(.0001,from.b));
}
export function alphaR282Clone(THREE,b,night=false,interior=null){
 const source=ready.get(alphaR282Key(b));if(!source)return null;
 const clone=source.clone(true),g=new THREE.Group(),cfg=finish(b),[w,d,r]=dim(b);
 // Python uses Z up and +Y front. Proper right-handed rotation, no scaling.
 clone.rotation.set(0,0,0);clone.quaternion.setFromRotationMatrix(new THREE.Matrix4().set(-1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1));
 clone.traverse(n=>{if(!n.isMesh)return;n.geometry=n.geometry.clone();
  const part=n.name||'';n.userData.architecturePart=part;n.castShadow=!/pane|glass/i.test(part);n.receiveShadow=n.castShadow;
  const mats=Array.isArray(n.material)?n.material:[n.material];
  const next=mats.map(src=>{const m=src.clone(),name=src.name||'';
   const mt=name.match(/^(wall|lining|floor|wood)([0-4])?$/);
   if(mt&&m.color&&m.map){const k=mt[1],delta=mt[2]==null?0:[-5,2,-2,5,0][+mt[2]],f=k==='wall'?'facade':k==='wood'?'deck':'lining',orig=k==='wall'?'graphite':'natural';if(cfg[f]!==orig)tint(THREE,m,cfg[f],orig,delta);}
   if(/glass|pane/i.test(name)){m.transparent=true;m.depthWrite=false;m.envMapIntensity=.9;}
   if(name==='roof'&&b.roofColor&&/^#[a-f0-9]{6}$/i.test(b.roofColor))m.color.set(b.roofColor);
   return m;});
  n.material=Array.isArray(n.material)?next:next[0];
 });
 g.add(clone);g.name='architecture-alpha-r282';g.userData.archStyle='alpha';g.userData.footprint={width:w,height:d};g.userData.alphaRevision=282;g.userData.alphaParametric=true;
 if(night&&interior?.enabled!==false&&interior?.visibility!=='off'){const light=new THREE.PointLight(0xffd5a5,2.4,Math.min(6,d*.65),2);light.position.set(0,2.5,d*.13);g.add(light);}
 return g;
}
export function alphaR282FinishEditor(b,apply){
 const el=document.createElement('section');el.className='roof-garland-editor';
 const heading=document.createElement('strong');heading.textContent='АЛЬФА R282 · ОТДЕЛКА И РАЗМЕРЫ';el.append(heading);
 const hint=document.createElement('small');hint.textContent='Ширина 4–16 м · длина 4–24 м · скат 4,2–8 м. Новые размеры перестраивают конструкцию, не растягивают окна.';el.append(hint);
 const state=finish(b);
 for(const [k,name] of [['facade','Фасад'],['lining','Интерьер'],['deck','Терраса']]){
  const label=document.createElement('label');label.textContent=name;const select=document.createElement('select');
  for(const [id,title] of Object.entries(labels)){const opt=document.createElement('option');opt.value=id;opt.textContent=title;select.append(opt)}select.value=state[k];select.onchange=()=>{state[k]=select.value;apply({...state})};label.append(select);el.append(label);
 }
 return el;
}
