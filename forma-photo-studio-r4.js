import {ASSETS, LIGHT, SEASON, WEATHER, LOCKS, SURFACES, EDGES} from './forma-photo-studio-r4-contract.js';
import {aspect, bitmap, canvas, clamp, composite, cropRect, dataUrl, delay, encode, localTone, makeMask, objectProxy, objectRegion, renderCrop} from './forma-photo-studio-r4-imaging.js';
import {activeProject, listProjects, setActiveProject, writeProject, storageMessage} from './forma-photo-studio-r4-storage.js';

import {newSurface, surfaceReady, surfacePreview, surfaceMask, compositeSurface} from './forma-photo-studio-r4-surfaces.js';

const $ = id => document.getElementById(id);
const $$ = selector => [...document.querySelectorAll(selector)];
const stage = $('stage'), frame = $('frame'), ctx = frame.getContext('2d');
const formats = {auto: 'Как снято', '1:1': '1:1', '4:3': '4:3', '3:4': '3:4', '3:2': '3:2', '2:3': '2:3', '16:9': '16:9', '9:16': '9:16', '4:5': '4:5', '5:4': '5:4', '21:9': '21:9'};
const panels = {camera: 'Камера', light: 'Свет', scene: 'Атмосфера', objects: 'Объекты', surfaces: 'Поверхности', locks: 'Защита сцены', storage: 'Память проекта'};
const cameraDefaults = () => ({mode: 'crop', lens: 35, zoom: 1, height: 1.6, yaw: 0, pitch: 0, vertical: 0, aimX: .5, aimY: .5, positionX: .5, positionY: .65, format: 'auto'});
const lightDefaults = () => ({preset: 'keep', azimuth: 0, elevation: 38, manualSun: false, intensity: 50, softness: 50, temperature: 5600, exposure: 0, contrast: 0, windows: false, decor: false, garden: false});
const settings = () => ({
  camera: cameraDefaults(), light: lightDefaults(), season: 'keep', weather: 'keep',
  objects: [], surface: null, locks: {architecture: true, materials: true, camera: true, environment: true, placement: true, lighting: false, color: false}
});
const fresh = name => ({id: crypto.randomUUID(), name, state: settings(), history: [], result: null, source: null, cad: null, depth: null, technical: null, pending: null});
const shape = {x: 0, y: 0, w: 1, h: 1};
const viewTransform = {scale: 1, x: 0, y: 0};
let projects = [], project, source, output, before, technical, cadScene, depthScene, tab = 'camera', view = 'edit', selected = null;
let busy = false, navigation = false, closed = false, full = false, arm = '', overview = true, split = .5, guideOnce = '';
let draftKind = 'golden', draftAction = 'add', localView = null, undo = [], urls = [], persistTimer, renderRequest, lastTap;
let dimensions = {w: 1, h: 1}, cssRatio = 1, previewCache, drag, lostCapture = false;
const pointers = new Map();
// The point-camera preview is strictly a 2D composition estimate. Never deform source pixels.
let liveMode='map', motionRect=null, motionSource=null, motionTime=0, motionReplay=null, liveInset=null;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function compositionRect(img,c,original=false){
  const ratio=aspect(c.format,img);
  const maxW=Math.min(img.width,img.height*ratio), maxH=maxW/ratio;
  const factor=original?1:clamp(c.lens/35*c.zoom,1,7);
  const w=maxW/factor,h=maxH/factor;
  const shiftX=original?0:(c.positionX-.5)*.24+c.yaw/90*.18;
  const shiftY=original?0:(c.positionY-.65)*.12+(c.height-1.6)*.024-c.pitch/45*.16;
  const x=original?.5:clamp(c.aimX+shiftX,0,1);
  const y=original?.5:clamp(c.aimY+shiftY,0,1);
  // A wide crop at the original aspect can still gently track position and height.
  const panCue=original?0:Math.min(.10,Math.abs(shiftX)*.28+Math.abs(shiftY)*.24);
  const rw=w*(1-panCue),rh=h*(1-panCue);
  return {x:clamp(x*img.width-rw/2,0,img.width-rw),y:clamp(y*img.height-rh/2,0,img.height-rh),w:rw,h:rh};
}
function liveActive(){return !!source&&view==='edit'&&tab==='camera'&&state().camera.mode==='points';}
function resetMotion(){motionRect=null;motionSource=null;motionTime=0;motionReplay=null;liveInset=null;}
function setLiveMode(mode){
  liveMode=mode;arm='';motionReplay=null;
  switchView('edit',false);renderPanel();update();scheduleDraw();
}
function replayComposition(){
  if(!liveActive())return;
  liveMode='live';arm='';fit();
  motionSource=source;motionRect=compositionRect(source,state().camera,true);
  motionReplay={start:performance.now(),from:{...motionRect}};
  renderPanel();update();scheduleDraw();
  say('Плавный переход композиции · новый боковой вид создаст Banana.');
}
function animatedComposition(c){
  const target=compositionRect(source,c),now=performance.now();
  if(motionSource!==source||!motionRect){motionSource=source;motionRect=compositionRect(source,c,true);motionTime=now;motionReplay=null;}
  const elapsed=Math.max(1,Math.min(64,now-motionTime));motionTime=now;
  let moving=false;
  if(reducedMotion.matches){motionRect={...target};motionReplay=null;}
  else if(motionReplay){
    const t=clamp((now-motionReplay.start)/1100,0,1),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    for(const k of ['x','y','w','h'])motionRect[k]=motionReplay.from[k]+(target[k]-motionReplay.from[k])*e;
    moving=t<1;if(!moving)motionReplay=null;
  }else{
    const alpha=1-Math.exp(-elapsed/75);
    for(const k of ['x','y','w','h']){
      const delta=target[k]-motionRect[k];motionRect[k]+=delta*alpha;
      if(Math.abs(delta)>Math.max(.15,Math.max(source.width,source.height)*.0004))moving=true;
    }
    if(!moving)motionRect={...target};
  }
  if(moving)scheduleDraw();
  return motionRect;
}

const say = message => { $('status').textContent = message; };
const state = () => project.state;
const selectedObject = () => state().objects.find(item => item.id === selected);
const sourceReady = () => !!source && !navigation;
const activeResult = () => project.history.find(item => item.id === project.result);
const lockFor = key => !!state().locks[key];
const checkpoint = () => {
  undo.push(structuredClone(state()));
  if (undo.length > 25) undo.shift();
};
function invalidate() {
  previewCache = null;
  scheduleDraw();
}
function saveSoon(immediate = false) {
  clearTimeout(persistTimer);
  const current = project;
  const save = () => writeProject(current).catch(error => say(storageMessage(error)));
  if (immediate) void save();
  else persistTimer = setTimeout(save, 260);
}
function mutate(fn, {refresh = false, snapshot = true} = {}) {
  if (navigation || busy) return;
  if (snapshot) checkpoint();
  fn(state());
  saveSoon(refresh);
  if (refresh) renderPanel();
  invalidate();
  update();
}
async function flush() {
  clearTimeout(persistTimer);
  if (project) {
    try { await writeProject(project); } catch (error) { throw Error(storageMessage(error), {cause: error}); }
  }
}
const element = (type, text, attributes = {}) => {
  const node = document.createElement(type);
  if (text !== null) node.textContent = text;
  Object.assign(node, attributes);
  return node;
};
function action(label, onClick, {pressed, disabled = false, title, id} = {}) {
  const b = element('button', label, {type: 'button', disabled, onclick: onClick});
  if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed));
  if (title) b.title = title;
  if (id) b.id = id;
  return b;
}
function field(label, node, out = null) {
  const text = element('span', null);
  text.append(element('span', label));
  if (out) text.append(out);
  const wrap = element('label', null, {className: 'field'});
  wrap.append(text, node);
  return wrap;
}
function range(id, label, data, key, min, max, step, unit, {disabled = false, change, format} = {}) {
  const input = element('input', null, {id, type: 'range', min, max, step, value: data[key], disabled});
  const display = value => format ? format(value) : (step < 1 ? Number(value).toFixed(step === .01 ? 2 : 1) : value) + unit;
  const output = element('output', display(data[key]));
  output.setAttribute('for', id);
  let started = false;
  input.oninput = () => {
    if (busy || navigation) return;
    if (!started) { checkpoint(); started = true; }
    data[key] = Number(input.value);
    output.value = display(input.value);
    change?.(data[key]);
    saveSoon();
    invalidate();
    update();
  };
  input.onchange = () => { started = false; };
  return field(label, input, output);
}
function selectField(id, label, options, value, callback, disabled = false) {
  const select = element('select', null, {id, disabled});
  for (const [key, name] of Object.entries(options)) select.append(new Option(name, key, false, key === value));
  select.onchange = () => callback(select.value);
  return field(label, select);
}
function checkbox(label, value, callback, disabled = false) {
  const wrap = element('label', null, {className: 'check'});
  const check = element('input', null, {type: 'checkbox', checked: value, disabled});
  check.onchange = () => callback(check.checked);
  wrap.append(check, element('span', label));
  return wrap;
}
function group(...nodes) {
  const g = element('div', null, {className: 'fields'});
  g.append(...nodes);
  return g;
}
function chips(...nodes) {
  const g = element('div', null, {className: 'chips'});
  g.append(...nodes);
  return g;
}
const note = text => element('p', text);
const heading = text => element('h3', text);
function fileInput(label, accept, handler) {
  const wrap = element('label', null, {className: 'file'});
  const input = element('input', null, {type: 'file', accept, disabled: busy || navigation});
  input.onchange = () => {
    if (!input.files[0]) return;
    const file = input.files[0];
    input.value = '';
    void safely(() => handler(file));
  };
  wrap.append(input, element('span', label));
  return wrap;
}
async function safely(task) {
  if (busy || navigation) return;
  try { await task(); } catch (error) { say(error.message || 'Операция не завершилась.'); }
}
function changeTab(next) {
  if (tab === next && !closed) { togglePanel(true); return; }
  tab = next;
  arm = '';
  togglePanel(false);
  if (next !== 'locks') switchView('edit');
  renderPanel();
}
function togglePanel(value) {
  closed = value;
  $('workspace').classList.toggle('closed', closed);
  if (closed) arm = '';
  update();
  scheduleDraw();
}
function switchView(next, reset = true) {
  if (['result', 'compare'].includes(next) && !output) return;
  view = next;
  if (reset) fit();
  update();
  scheduleDraw();
}
function fit() {
  Object.assign(viewTransform, {scale: 1, x: 0, y: 0});
  scheduleDraw();
}
function free3D() {
  cadScene?.dispose();
  depthScene?.dispose();
  cadScene = depthScene = null;
}
async function load3D(mode) {
  if (mode === 'crop' || mode === 'points' || !source) return;
  const blob = mode === 'cad' ? project.cad : project.depth;
  if (!blob) return;
  const modules = await import('./forma-photo-studio-r4-3d.js').catch(() => {
    throw Error('Не удалось загрузить WebGL-модуль. Доступны кадрирование и готовый технический кадр.');
  });
  if (mode === 'cad') {
    const scene = await modules.openCad(blob);
    cadScene?.dispose();
    cadScene = scene;
  } else {
    const depthImage = await bitmap(blob);
    try {
      const scene = modules.openDepth(source, depthImage);
      depthScene?.dispose();
      depthScene = scene;
    } finally { depthImage.close(); }
  }
  invalidate();
}
async function changeCamera(mode) {
  if (state().camera.mode === mode) { switchView('edit'); return; }
  mutate(s => {
    s.camera = {...cameraDefaults(), mode, format: s.camera.format};
    s.locks.camera = mode === 'crop';
  }, {refresh: true});
  arm = '';
  overview = true;
  switchView('edit');
  if ((mode === 'cad' && !cadScene) || (mode === 'depth' && !depthScene)) {
    await safely(async () => {
      busy = true;
      update();
      try { await load3D(mode); } finally { busy = false; renderPanel(); update(); }
    });
  }
}
async function attach3D(key, file) {
  busy = true;
  update();
  const previous = project[key];
  try {
    project[key] = file;
    if (key === 'technical') {
      const image = await bitmap(file);
      technical?.close();
      technical = image;
    } else await load3D(key);
    await flush();
    say('Технический источник подключён.');
  } catch (error) {
    project[key] = previous;
    throw error;
  } finally {
    busy = false;
    renderPanel();
    invalidate();
    update();
  }
}
async function newAngle() {
  if (!sourceReady() || busy || project.pending) return;
  checkpoint();
  const old = state().camera;
  if (old.mode !== 'points') state().camera = {...cameraDefaults(), mode: 'points', format: old.format};
  state().locks.camera = false;
  arm = 'cameraPosition';
  liveMode='map';resetMotion();
  overview = true;
  switchView('edit');
  renderPanel();
  saveSoon(true);
  say('1 · Укажите место камеры на земле, затем точку, куда она смотрит.');
}
async function quickAngle(direction) {
  if (!sourceReady() || busy || project.pending) return;
  const presets = {left:[.20,.83,0,1.6],right:[.80,.83,0,1.6],high:[.5,.80,-12,2.8],low:[.5,.87,8,.75],front:[.5,.87,0,1.6]};
  const [x,y,pitch,height] = presets[direction];
  mutate(s => {
    if (s.camera.mode !== 'points') s.camera = {...cameraDefaults(),mode:'points',format:s.camera.format};
    Object.assign(s.camera,{positionX:x,positionY:y,pitch,height,yaw:0});
    s.locks.camera = false;
    arm = ''; view = 'edit';
  },{refresh:true});
  say('Ориентир камеры установлен. Перетащите золотую камеру или точку взгляда.');
}
function shotPreset(kind){
  if(!sourceReady()||busy||project.pending)return;
  const presets={wide:[24,1.6,1,.5,.5],architect:[35,1.6,1.12,.5,.48],detail:[65,1.6,1.2,null,null],cinema:[28,.65,1.25,.5,.54]};
  const [lens,height,zoom,x,y]=presets[kind];
  mutate(s=>{
    if(s.camera.mode!=='points')s.camera={...cameraDefaults(),mode:'points',format:s.camera.format};
    Object.assign(s.camera,{lens,height,zoom,aimX:x??s.camera.aimX,aimY:y??s.camera.aimY});
    s.locks.camera=false;arm='';view='edit';
  },{refresh:true});
  if(kind==='detail'){liveMode='map';arm='aim';renderPanel();say('Коснитесь нужной детали фасада.');}
  else say('Композиция обновлена. Живой вид показывает приблизительное кадрирование.');
  update();scheduleDraw();
}
function cameraPanel() {
  const c = state().camera, flat = c.mode === 'crop', points = c.mode === 'points';
  const fixed = busy || !sourceReady() || !!project.pending || (!flat && lockFor('camera'));
  const tune = (...args) => range(...args,{disabled:fixed,change:()=>{view='edit';guideOnce=args[0];}});
  const primary = action('Новый ракурс', newAngle,{id:'autoAngle',disabled:!sourceReady()||busy||!!project.pending});
  primary.className = 'primary';
  const choose = (mode,label) => action(label,()=>{liveMode='map';motionReplay=null;arm=arm===mode?'':mode;switchView('edit',false);renderPanel();say(mode==='cameraPosition'?'Укажите место камеры на земле.':'Укажите, куда смотрит камера.');},{pressed:arm===mode,disabled:fixed});
  const nodes = [chips(primary,action('Кадрировать фото',()=>void changeCamera('crop'),{pressed:flat,disabled:busy})),
    heading('Быстрые ракурсы'),
    chips(...[['left','← Слева'],['right','Справа →'],['high','↑ Выше'],['low','↓ Ниже'],['front','Прямо']].map(([key,label])=>action(label,()=>safely(()=>quickAngle(key)),{disabled:busy||!sourceReady()||!!project.pending})))];
  if(points) nodes.push(heading('Камера на фотографии'),chips(choose('cameraPosition','1 · Место камеры'),choose('aim','2 · Точка взгляда')),
    note('Перетащите камеру или мишень. Золотая рамка — будущая композиция, маленькое окно показывает движение фото. Для крупного просмотра нажмите «Живой кадр».'),
    heading('Тип кадра'),chips(...[['wide','Общий'],['architect','Архитектурный'],['detail','Деталь'],['cinema','Кино']].map(([key,label])=>action(label,()=>shotPreset(key),{disabled:fixed}))));
  if(flat) nodes.push(chips(action('Рамка на исходнике',()=>{overview=true;invalidate();renderPanel();},{pressed:overview}),action('Готовый кроп',()=>{overview=false;invalidate();renderPanel();},{pressed:!overview})));
  const advanced = element('details');
  advanced.append(element('summary','Камера по настоящей 3D-модели'),chips(action('CAD Camera',()=>void changeCamera('cad'),{pressed:c.mode==='cad',disabled:busy})),
    fileInput(project.cad?'Заменить GLB':'Загрузить GLB','.glb',f=>attach3D('cad',f)),fileInput(project.technical?'Заменить техкадр':'Загрузить техкадр','image/png,image/jpeg,image/webp',f=>attach3D('technical',f)));
  nodes.push(group(selectField('format','Формат',formats,c.format,value=>mutate(s=>{s.camera.format=value;view='edit';}),fixed),
    tune('lens','Объектив',c,'lens',16,135,1,' мм'),tune('zoom',flat?'Кадрирование':'Приближение',c,'zoom',1,5,.1,'×'),
    ...(flat?[tune('vertical','Коррекция вертикалей',c,'vertical',-25,25,1,'')]:[
      tune('height','Высота камеры',c,'height',.3,points?12:30,.1,' м'),
      tune('yaw','Поворот камеры',c,'yaw',-90,90,1,'°'),tune('pitch','Наклон',c,'pitch',-45,45,1,'°')])));
  if(!points) nodes.push(chips(choose('aim','Точка взгляда'),...(flat?[action('Применить кроп',()=>safely(applyCrop),{disabled:fixed})]:[])));
  nodes.push(chips(action('Сбросить камеру',()=>mutate(s=>{s.camera={...cameraDefaults(),mode:c.mode};guideOnce='';arm='';},{refresh:true}),{disabled:busy})),advanced);
  return nodes;
}
function presetCards(dict, key) {
  const cardList = element('div', null, {className: 'cards'});
  const active = key === 'light' ? state().light.preset : state()[key];
  for (const [value, [label]] of Object.entries(dict)) {
    const b = action(null, () => mutate(s => {
      if (key === 'light') s.light.preset = value;
      else s[key] = value;
      view = 'edit';
    }, {refresh: true}), {pressed: active === value, disabled: busy || (key === 'light' && lockFor('lighting'))});
    const swatch = element('span', null);
    const tone = localTone({...lightDefaults(), preset: value in LIGHT ? value : (value === 'rain' || value === 'fog' ? 'overcast' : 'soft')}, {});
    const palettes = {keep: '#b9b5a1', spring: '#9da990', summer: '#75836b', autumn: '#b88b57', winter: '#bfc8d0', clear: '#879db4', clouds: '#a0a5a5', fog: '#b4b7b9', rain: '#7e8c98'};
    const color = key === 'light' ? '#a6a28f' : palettes[value];
    const sky = key === 'light' ? tone.tint : color;
    const preview = localView && key === 'light' ? `url("${localView}")` : 'linear-gradient(157deg, transparent 48%, #7b7969 50%, #7b7969 69%, #526051 70%)';
    swatch.style.backgroundImage = `${preview}, linear-gradient(180deg,${sky},${color})`;
    if (key === 'light') swatch.style.filter = tone.filter + (value === 'blue' ? ' hue-rotate(8deg)' : '');
    if (key === 'light' && value !== 'keep') swatch.style.boxShadow = `inset 0 0 40px color-mix(in srgb, ${tone.tint} ${Math.max(8, tone.tintOpacity * 130)}%, transparent)`;
    b.append(swatch, document.createTextNode(label));
    cardList.append(b);
  }
  return cardList;
}
function lightPanel() {
  const light = state().light;
  const noLight = busy || lockFor('lighting'), noColor = busy || lockFor('color');
  const tune = (id, label, min, max, step, unit, disabled = noLight) =>
    range(id, label, light, id, min, max, step, unit, {disabled, change: () => { view = 'edit'; }});
  return [
    presetCards(LIGHT, 'light'),
    note('На фото видна локальная оценка тона. Солнце, тени, окна и фонари пересчитывает Banana при генерации.'),
    checkbox('Задать положение солнца', light.manualSun, value => mutate(s => { s.light.manualSun = value; }, {refresh: true}), noLight),
    chips(action(arm === 'sun' ? 'Коснитесь кадра для солнца' : '☼ Задать солнце на фото', () => {
      arm = arm === 'sun' ? '' : 'sun'; switchView('edit'); renderPanel();
    }, {pressed: arm === 'sun', disabled: noLight || !sourceReady()})),
    note('Положение на фото задаёт условное направление и высоту солнца. Реальные тени появятся после AI-рендера.'),
    group(
      tune('azimuth', 'Направление солнца', -180, 180, 1, '°', noLight || !light.manualSun),
      tune('elevation', 'Высота солнца', 0, 85, 1, '°', noLight || !light.manualSun),
      tune('intensity', 'Сила света', 0, 100, 1, '%'),
      tune('softness', 'Мягкость теней', 0, 100, 1, '%'),
      tune('temperature', 'Температура', 2800, 9500, 100, ' K', noColor),
      tune('exposure', 'Экспозиция', -2, 2, .1, ' EV', noColor),
      tune('contrast', 'Контраст', -40, 40, 1, '', noColor)
    ),
    ...Object.entries({windows: 'Свет в окнах', decor: 'Декоративная подсветка', garden: 'Светильники участка'}).map(([key, label]) =>
      checkbox(label, light[key], value => mutate(s => { s.light[key] = value; }), noLight))
  ];
}
function scenePanel() {
  return [heading('Сезон'), presetCards(SEASON, 'season'), heading('Погода'), presetCards(WEATHER, 'weather'),
    note('Сезон и погоду применяет Banana. В запрос передаются расположение растений и сохранение планировки участка.')];
}
function locksPanel() {
  return [note('Замки задают правила для Banana. Камера фиксирует выбранный кадр или блокирует 3D-управление. Локальный композит сохраняет пиксели за маской.'),
    ...Object.entries(LOCKS).map(([id, [label]]) => checkbox(label, lockFor(id), value =>
      mutate(s => { s.locks[id] = value; }, {refresh: true}), busy))];
}
function objectsPanel() {
  const current = selectedObject(), disabled = busy || !sourceReady();
  const catalog = Object.fromEntries(Object.entries(ASSETS).map(([key, item]) => [key, item[1] + ' · ' + item[0]]));
  const actions = {add: 'Добавить', replace: 'Заменить', remove: 'Убрать'};
  const nodes = [
    note('Расставьте все объекты, включая нескольких детей и животных. Перетащите силуэт или измените размер верхней ручкой ↕. Финал применяет все непринятые метки одним запросом.'),
    group(selectField('kind', 'Объект', catalog, draftKind, value => { draftKind = value; }, busy),
      selectField('objectAction', 'Действие', actions, draftAction, value => { draftAction = value; }, busy)),
    chips(action(arm === 'object' ? 'Коснитесь места на фото' : 'Указать опору на фото', () => {
      arm = arm === 'object' ? '' : 'object';
      switchView('edit');
      renderPanel();
    }, {id: 'placeObject', pressed: arm === 'object', disabled: disabled || state().objects.length >= 12}))
  ];
  for (const item of state().objects) {
    const row = element('div', null, {className: 'asset-row'});
    row.append(action((item.applied ? '✓ ' : '') + (item.action === 'remove' ? 'Убрать · ' : '') + ASSETS[item.kind][0],
      () => { selected = item.id; switchView('edit', false); renderPanel(); update(); }, {pressed: item.id === selected, disabled: busy}),
    action('×', () => mutate(s => {
      s.objects = s.objects.filter(o => o.id !== item.id);
      if (selected === item.id) selected = null;
    }, {refresh: true}), {disabled: busy || item.applied, title: 'Удалить направляющую'}));
    nodes.push(row);
  }
  if (current) {
    const inactive = busy || current.applied;
    const tune = (id, label, key, min, max, step, unit, format) => range(id, label, current, key, min, max, step, unit, {disabled: inactive, format});
    const description = element('input', null, {id: 'objectNote', type: 'text', value: current.note, maxLength: 180, disabled: inactive});
    description.onchange = () => mutate(() => { current.note = description.value; });
    nodes.push(heading(ASSETS[current.kind][0] + (current.applied ? ' · принят' : ' · ' + ASSETS[current.kind][3] + ' в кадре')),
      group(tune('objectSize', 'Высота в кадре', 'screenHeight', .02, .75, .01, '', v => Math.round(v * 100) + '%'),
        tune('objectHeight', 'Рост / высота', 'height', .1, 8, .1, ' м'),
        tune('objectWidth', 'Ширина прокси', 'widthScale', .45, 2.5, .01, '×'),
        tune('objectRotation', 'Ориентация', 'rotation', -180, 180, 1, '°'),
        tune('objectMargin', 'Маска и тень', 'margin', .006, .16, .002, '', v => Math.round(v * 1000) / 10 + '%'),
        tune('objectX', 'Опора X', 'x', 0, 1, .01, '', v => Math.round(v * 100) + '%'),
        tune('objectY', 'Опора Y', 'y', 0, 1, .01, '', v => Math.round(v * 100) + '%'),
        ...(ASSETS[current.kind][1] === 'Люди' ? [tune('objectGaze', 'Направление взгляда', 'gaze', -90, 90, 1, '°')] : []),
        field('Уточнение внешности', description)));
    if (!current.applied) nodes.push(chips(fileInput(current.reference ? 'Заменить референс' : 'Референс объекта', 'image/png,image/jpeg,image/webp', async f => {
      const img = await bitmap(f);
      img.close();
      if (selectedObject() !== current) return;
      mutate(() => { current.reference = f; }, {refresh: true});
    }), ...(current.reference ? [action('Убрать референс', () => mutate(() => { current.reference = null; }, {refresh: true}), {disabled: busy})] : [])));
  }
  return nodes;
}
function surfacesPanel() {
  const surface = state().surface;
  const draft = surface || newSurface();
  const disabled = !sourceReady() || busy || !!project.pending;
  const switchMode = mode => {
    arm = arm === mode ? '' : mode;
    switchView('edit', false);
    renderPanel();
  };
  const tune = (id, label, min, max, unit) => range(id, label, draft, id, min, max, 1, unit, {disabled: disabled || !surface});
  return [
    chips(...Object.entries(SURFACES).map(([key, config]) => action(config.label, () => {
      mutate(s => {
        const points = s.surface?.points || [];
        const protection = s.surface?.protection || [];
        s.surface = {...newSurface(key), points, protection};
      }, {refresh: true});
      if (arm !== 'surface') switchMode('surface');
    }, {pressed: surface?.kind === key, disabled}))),
    note(draft.kind === 'path'
      ? 'Ведите пальцем по оси дорожки или поставьте точки касаниями. Ширина указана от короткой стороны кадра.'
      : 'Обведите область пальцем или поставьте точки по краю. Контур замкнётся автоматически.'),
    chips(
      action('Рисовать', () => switchMode('surface'), {pressed: arm === 'surface', disabled: disabled || !surface}),
      action('Защитная кисть', () => switchMode('protect'), {pressed: arm === 'protect', disabled: disabled || !surfaceReady(surface)}),
      action('Готово', () => { arm = ''; scheduleDraw(); renderPanel(); }, {disabled: disabled || !arm}),
      action('Очистить контур', () => mutate(s => { s.surface.points = []; s.surface.protection = []; }, {refresh: true}), {disabled: disabled || !surface?.points.length})
    ),
    group(
      selectField('surface-material', 'Материал', Object.fromEntries(Object.entries(SURFACES[draft.kind].materials).map(([k, [label]]) => [k, label])), draft.material,
        material => mutate(s => { s.surface.material = material; }), disabled || !surface),
      selectField('surface-edge', 'Край', Object.fromEntries(Object.entries(EDGES).map(([k, [label]]) => [k, label])), draft.edge,
        edge => mutate(s => { s.surface.edge = edge; }), disabled || !surface),
      ...(draft.kind === 'path' ? [tune('width', 'Ширина дорожки', 1, 32, '%'), tune('taper', 'Сужение вдаль', 0, 85, '%')] : []),
      ...(draft.kind === 'gravel' ? [tune('grain', 'Размер фракции', 4, 60, ' мм')] : []),
      ...(draft.kind === 'water' ? [tune('reflection', 'Сила отражения', 0, 100, '%')] : []),
      tune('brush', 'Защитная кисть', 1, 22, '%')
    ),
    note('Цветная область показывает, где Banana может изменить фото. Кисть вычитает из неё ступени, растения, бордюр и другие детали.')
  ];
}
function storagePanel() {
  const count = project.history.length;
  const busyProject = busy || !!project.pending;
  return [
    note(`Кадров в истории проекта «${project.name}» — ${count}. Текущий исходник и настройки хранятся отдельно от истории.`),
    chips(
      action('Сохранить проект сейчас', () => safely(async () => { await flush(); say('Проект сохранён.'); }), {disabled: busy}),
      action('Удалить старые кадры', () => safely(clearOldFrames), {disabled: busyProject || count < 2}),
      action('Очистить всю историю', () => safely(() => clearOldFrames(true)), {disabled: busyProject || count < 1})
    ),
    note('Исходник остаётся в проекте при любой очистке. Перед удалением нужные кадры можно скачать из истории.')
  ];
}
async function clearOldFrames(all = false) {
  if (project.pending || project.history.length < (all ? 1 : 2)) return;
  const retained = activeResult() || project.history.at(-1);
  const message = all ? 'Удалить всю историю кадров? Текущий исходник и настройки сохранятся.' :
    `Удалить старые кадры (${project.history.length - 1})? Исходник и выбранный результат сохранятся.`;
  if (!confirm(message)) return;
  const previous = [project.history, project.result, project.appliedResult];
  project.history = all ? [] : [retained];
  if (all) project.result = project.appliedResult = null;
  try { await flush(); } catch (error) {
    [project.history, project.result, project.appliedResult] = previous;
    throw error;
  }
  if (all) {
    output?.close();
    before?.close();
    output = before = null;
    switchView('edit');
  }
  showHistory();
  renderPanel();
  update();
  say(all ? 'История очищена. Исходник и настройки сохранены.' : 'Старые кадры удалены. Исходник и выбранный результат сохранены.');
}
function renderPanel() {
  if (!project) return;
  const oldScroll = $('panel').scrollTop;
  $('panelTitle').textContent = panels[tab];
  $('panel').replaceChildren(...{camera: cameraPanel, light: lightPanel, scene: scenePanel, objects: objectsPanel, surfaces: surfacesPanel, locks: locksPanel, storage: storagePanel}[tab]());
  $('panel').scrollTop = oldScroll;
}
function update() {
  if (!project) return;
  const locked = busy || navigation || !!project.pending;
  const object = selectedObject();
  const c = state().camera;
  const liveBar=$('liveCameraBar');
  if(liveBar){
    liveBar.hidden=!liveActive();
    $('liveMap').setAttribute('aria-pressed',String(liveMode==='map'));
    $('liveView').setAttribute('aria-pressed',String(liveMode==='live'));
    $('liveReplay').disabled=!liveActive()||busy;
  }
  const canProcess = tab === 'objects' ? state().objects.some(o => !o.applied) : tab === 'surfaces' ? surfaceReady(state().surface) : tab !== 'camera' || lockFor('camera') || cameraAvailable(c);
  $('preview').disabled = !sourceReady() || locked || !canProcess;
  $('final').disabled = $('preview').disabled;
  $('resolution').disabled = locked;
  $('undo').disabled = busy || !undo.length;
  $('fit').hidden = viewTransform.scale === 1 && !viewTransform.x && !viewTransform.y;
  $('pixel').disabled = !sourceReady();
  if ($('autoAngle')) $('autoAngle').disabled = !sourceReady() || locked;
  $('save').disabled = !sourceReady() || busy;
  $('manageStorage').disabled = busy || navigation;
  $('upscale').disabled = !sourceReady() || busy;
  $('adopt').disabled = !output || !activeResult()?.adoptable || locked || activeResult()?.id === project.appliedResult;
  $('recover').hidden = !project.pending || busy;
  $('release').hidden = !project.pending || busy;
  $('project').disabled = busy || navigation;
  $('newProject').disabled = busy || navigation;
  $('renameProject').disabled = busy || navigation;
  for (const id of ['sourceFile', 'emptyFile']) $(id).disabled = locked;
  $('empty').hidden = !!source;
  $('compare').hidden = view !== 'compare';
  $('full').setAttribute('aria-pressed', String(full));
  for (const b of $$('[data-view]')) {
    b.disabled = !source || (['result', 'compare'].includes(b.dataset.view) && !output);
    b.setAttribute('aria-pressed', String(b.dataset.view === view));
  }
  for (const b of $$('[data-tab]')) b.setAttribute('aria-expanded', String(b.dataset.tab === tab && !closed));
}

function readyPreview() {
  const c = state().camera;
  if (tab === 'objects' || tab === 'surfaces' || c.mode === 'points' || (c.mode !== 'crop' && lockFor('camera'))) return source;
  if (c.mode === 'cad') return cadScene?.render(c, source) || technical || source;
  if (c.mode === 'depth') return depthScene?.render(c, source) || source;
  if (tab === 'camera' && overview) return source;
  return previewCache ??= renderCrop(source, c, 1550);
}
function frameRect(image) {
  const fitScale = Math.min(dimensions.w / image.width, dimensions.h / image.height);
  const w = image.width * fitScale * viewTransform.scale, h = image.height * fitScale * viewTransform.scale;
  viewTransform.x = clamp(viewTransform.x, -Math.max(0, (w - dimensions.w) / 2), Math.max(0, (w - dimensions.w) / 2));
  viewTransform.y = clamp(viewTransform.y, -Math.max(0, (h - dimensions.h) / 2), Math.max(0, (h - dimensions.h) / 2));
  return {x: (dimensions.w - w) / 2 + viewTransform.x, y: (dimensions.h - h) / 2 + viewTransform.y, w, h};
}
function dot(x, y, label, color) {
  ctx.save();
  ctx.fillStyle = '#1a1b19';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = '600 10px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y);
  ctx.restore();
}
function pointCamera(g,c,box) {
  const x=box.x+c.positionX*box.w, y=box.y+c.positionY*box.h;
  const ax=box.x+c.aimX*box.w, ay=box.y+c.aimY*box.h;
  const a=Math.atan2(ay-y,ax-x)+c.yaw*Math.PI/180, d=Math.max(30,Math.hypot(ax-x,ay-y));
  const fov=Math.atan(36/(2*c.lens*c.zoom));
  g.save();g.lineWidth=1.5;g.strokeStyle='#f1cf99';g.fillStyle='#e7bc7422';
  g.beginPath();g.moveTo(x,y);g.arc(x,y,d,a-fov,a+fov);g.closePath();g.fill();g.stroke();
  g.setLineDash([6,5]);g.beginPath();g.moveTo(x,y);g.lineTo(ax,ay);g.stroke();g.setLineDash([]);
  g.fillStyle='#19201e';g.strokeStyle='#b9e3d7';g.beginPath();g.arc(ax,ay,10,0,Math.PI*2);g.fill();g.stroke();
  g.beginPath();g.moveTo(ax-15,ay);g.lineTo(ax+15,ay);g.moveTo(ax,ay-15);g.lineTo(ax,ay+15);g.stroke();
  g.translate(x,y);g.fillStyle='#f1cf99';g.strokeStyle='#242421';g.beginPath();g.arc(0,0,15,0,Math.PI*2);g.fill();
  g.lineWidth=1.8;g.strokeRect(-9,-5,13,10);g.beginPath();g.moveTo(4,-3);g.lineTo(10,-7);g.lineTo(10,7);g.lineTo(4,3);g.closePath();g.stroke();g.restore();
  g.save();g.font='600 12px system-ui';g.textBaseline='middle';g.fillStyle='#191b19e8';const label='КАМЕРА · '+c.lens+' мм · '+c.height.toFixed(1)+' м';
  const tw=g.measureText(label).width+16;const lx=clamp(x-tw/2,box.x,Math.max(box.x,box.x+box.w-tw));const ly=clamp(y+20,box.y+2,box.y+box.h-25);
  g.beginPath();g.roundRect(lx,ly,tw,24,5);g.fill();g.fillStyle='#f1cf99';g.fillText(label,lx+8,ly+12);g.restore();
}
function cameraDiagram(c) {
  const w = 99, h = 60, ox = dimensions.w - w - 8, oy = 8;
  const theta = (c.yaw + (c.positionX - .5) * 150) * Math.PI / 180;
  const radius = 22 + (c.positionY - .65) * 15;
  const center = {x: 50, y: 27}, from = {x: center.x + Math.sin(theta) * radius, y: center.y + Math.cos(theta) * radius};
  const to = {x: center.x + (c.aimX - .5) * 35, y: center.y + (c.aimY - .5) * 25};
  const fov = 2 * Math.atan(36 / (2 * c.lens * c.zoom));
  const aim = Math.atan2(to.y - from.y, to.x - from.x);
  const reach = clamp(Math.hypot(to.x - from.x, to.y - from.y) + 10, 14, 35);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.fillStyle = '#1a1b19e8';
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 5);
  ctx.fill();
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = '#939488';
  ctx.strokeRect(center.x - 10, center.y - 6, 20, 12);
  ctx.setLineDash([]);
  ctx.fillStyle = '#dfc3942e';
  ctx.strokeStyle = '#dfc394';
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.arc(from.x, from.y, reach, aim - fov / 2, aim + fov / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.fillStyle = '#f2d29d';
  ctx.fillRect(from.x - 3, from.y - 3, 6, 6);
  ctx.fillStyle = '#bce0d5';
  ctx.fillRect(to.x - 2, to.y - 2, 4, 4);
  ctx.font = '10px system-ui';
  ctx.fillText(Math.round(fov * 180 / Math.PI) + '°', 5, 13);
  ctx.restore();
}
function cropGuides(c, box) {
  const r = cropRect(source, c);
  const x = box.x + r.x / source.width * box.w, y = box.y + r.y / source.height * box.h;
  const w = r.w / source.width * box.w, h = r.h / source.height * box.h;
  ctx.fillStyle = '#090a098f';
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.rect(x, y, w, h);
  ctx.fill('evenodd');
  if (c.vertical) {
    const room = Math.abs(c.vertical) / 100 * w / 2;
    const top = c.vertical > 0 ? room : 0, bottom = c.vertical < 0 ? room : 0;
    ctx.beginPath();
    ctx.moveTo(x + top, y);
    ctx.lineTo(x + w - top, y);
    ctx.lineTo(x + w - bottom, y + h);
    ctx.lineTo(x + bottom, y + h);
    ctx.closePath();
    ctx.fillStyle = '#dfc39427';
    ctx.fill();
    ctx.strokeStyle = '#dfc394';
    ctx.stroke();
  }
  ctx.strokeStyle = '#e2c69b';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = '#fff9';
  ctx.lineWidth = .65;
  ctx.beginPath();
  for (const n of [1 / 3, 2 / 3]) {
    ctx.moveTo(x + w * n, y);
    ctx.lineTo(x + w * n, y + h);
    ctx.moveTo(x, y + h * n);
    ctx.lineTo(x + w, y + h * n);
  }
  ctx.stroke();
  dot(box.x + c.aimX * box.w, box.y + c.aimY * box.h, '⊕', '#bce0d5');
}
function lightGuide() {
  const l = state().light;
  if (!l.manualSun || lockFor('lighting')) return;
  ctx.save();
  ctx.translate(dimensions.w - 37, 34);
  const angle = l.azimuth * Math.PI / 180, radius = 15 + (90 - l.elevation) / 8;
  ctx.fillStyle = '#181a19e8';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e2c69b';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.sin(angle) * radius, -Math.cos(angle) * radius);
  ctx.stroke();
  dot(Math.sin(angle) * radius, -Math.cos(angle) * radius, '☼', '#e2c69b');
  ctx.restore();
}
function cameraAvailable(c) {
  return c.mode === 'crop' || c.mode === 'points' || (c.mode === 'depth' ? !!depthScene : !!(cadScene || technical));
}
function fitRect(w,h,ratio,x=0,y=0){
  const rw=Math.min(w,h*ratio),rh=rw/ratio;
  return {x:x+(w-rw)/2,y:y+(h-rh)/2,w:rw,h:rh};
}
function compositionFrame(c,box){
  const r=compositionRect(source,c),prev=compositionRect(source,c,true);
  const map=r=>({x:box.x+r.x/source.width*box.w,y:box.y+r.y/source.height*box.h,w:r.w/source.width*box.w,h:r.h/source.height*box.h});
  const old=map(prev),next=map(r);
  ctx.save();ctx.strokeStyle='#ffffffb0';ctx.lineWidth=1;ctx.setLineDash([5,4]);ctx.strokeRect(old.x+1,old.y+1,Math.max(1,old.w-2),Math.max(1,old.h-2));ctx.setLineDash([]);
  ctx.fillStyle='#080a0960';ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.rect(next.x,next.y,next.w,next.h);ctx.fill('evenodd');
  ctx.strokeStyle='#edcc94';ctx.lineWidth=2;ctx.strokeRect(next.x+1,next.y+1,Math.max(1,next.w-2),Math.max(1,next.h-2));
  ctx.strokeStyle='#ffffff45';ctx.lineWidth=.65;ctx.beginPath();
  for(const n of [1/3,2/3]){ctx.moveTo(next.x+next.w*n,next.y);ctx.lineTo(next.x+next.w*n,next.y+next.h);ctx.moveTo(next.x,next.y+next.h*n);ctx.lineTo(next.x+next.w,next.y+next.h*n);}ctx.stroke();
  ctx.restore();
}
function paintComposition(r,box,includeObjects=true){
  ctx.save();ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.clip();
  ctx.drawImage(source,r.x,r.y,r.w,r.h,box.x,box.y,box.w,box.h);
  if(includeObjects){
    const scale=box.w/r.w,fullBox={x:box.x-r.x*scale,y:box.y-r.y*scale,w:source.width*scale,h:source.height*scale};
    state().objects.forEach((o,i)=>{if(!o.applied)objectProxy(ctx,o,fullBox,false,i+1);});
  }
  ctx.restore();
}
function paintLiveInset(r){
  const c=state().camera,ratio=r.w/r.h;
  const maxW=Math.min(dimensions.w*.47,310),maxH=Math.min(dimensions.h*.46,205);
  const box=fitRect(maxW,maxH,ratio,dimensions.w-maxW-9,8);
  if(box.w<76||box.h<43){liveInset=null;return;}
  liveInset={x:box.x-3,y:box.y-3,w:box.w+6,h:box.h+6};
  ctx.save();ctx.fillStyle='#111412';ctx.strokeStyle='#d5b986';ctx.lineWidth=1.1;
  ctx.beginPath();ctx.roundRect(box.x-3,box.y-3,box.w+6,box.h+6,6);ctx.fill();ctx.stroke();ctx.restore();
  paintComposition(r,box,false);
  ctx.save();ctx.fillStyle='#111412dd';ctx.fillRect(box.x,box.y+box.h-18,box.w,18);
  ctx.font='600 10px system-ui';ctx.fillStyle='#f0d7ae';ctx.textBaseline='middle';ctx.fillText('ЖИВОЙ КАДР ↗',box.x+5,box.y+box.h-9);ctx.restore();
}
function paintLiveMain(r){
  const box=fitRect(dimensions.w-8,dimensions.h-8,r.w/r.h,4,4);
  // Keep the viewport registered to the source even while the crop animates.
  const k=box.w/r.w;
  Object.assign(shape,{x:box.x-r.x*k,y:box.y-r.y*k,w:source.width*k,h:source.height*k});
  paintComposition(r,box,true);
  ctx.save();ctx.strokeStyle='#d5b986';ctx.lineWidth=1;ctx.strokeRect(box.x+.5,box.y+.5,box.w-1,box.h-1);
  ctx.fillStyle='#151815de';ctx.fillRect(box.x,box.y,Math.min(box.w,240),21);
  ctx.fillStyle='#f0d7ae';ctx.font='600 10px system-ui';ctx.textBaseline='middle';ctx.fillText('КОМПОЗИЦИЯ · НЕ НОВЫЙ 3D-ВИД',box.x+7,box.y+11);
  ctx.restore();
  $('frameInfo').textContent=state().camera.lens+' мм · '+state().camera.height.toFixed(1)+' м · перетащите фото для кадрирования';
}
function draw() {
  if (!source) {
    ctx.clearRect(0, 0, frame.width, frame.height);
    $('frameInfo').textContent = 'PNG, JPEG или WebP';
    return;
  }
  const bounds = stage.getBoundingClientRect();
  dimensions = {w: bounds.width, h: bounds.height};
  if (!dimensions.w || !dimensions.h) return;
  cssRatio = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(dimensions.w * cssRatio), h = Math.round(dimensions.h * cssRatio);
  if (frame.width !== w || frame.height !== h) { frame.width = w; frame.height = h; }
  ctx.setTransform(cssRatio, 0, 0, cssRatio, 0, 0);
  ctx.clearRect(0, 0, dimensions.w, dimensions.h);
  liveInset=null;
  const isLive=liveActive();
  const animated=isLive?animatedComposition(state().camera):null;
  if(isLive&&liveMode==='live'){
    paintLiveMain(animated);
    $('fit').hidden=true;
    return;
  }
  let image;
  try { image = view === 'edit' ? readyPreview() : view === 'source' ? source : output || source; }
  catch { image = source; say('WebGL-кадр недоступен. Проверьте технический источник.'); }
  const box = frameRect(image);
  Object.assign(shape, box);
  const toned = view === 'edit' && tab === 'light';
  const tone = toned ? localTone(state().light, state().locks) : null;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  if (tone) ctx.filter = tone.filter;
  ctx.drawImage(image, box.x, box.y, box.w, box.h);
  ctx.filter = 'none';
  if (tone?.tintOpacity) {
    ctx.globalAlpha = tone.tintOpacity;
    ctx.fillStyle = tone.tint;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.globalAlpha = 1;
  }
  if (view === 'compare') {
    const border = box.x + box.w * split;
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w * split, box.h);
    ctx.clip();
    const original = before || source;
    const factor = Math.min(box.w / original.width, box.h / original.height);
    const ow = original.width * factor, oh = original.height * factor;
    ctx.fillStyle = '#101110';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.drawImage(original, box.x + (box.w - ow) / 2, box.y + (box.h - oh) / 2, ow, oh);
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.fillRect(border - 1, box.y, 2, box.h);
    dot(border, clamp(box.y + box.h / 2, 18, dimensions.h - 18), '↔', '#f5e8ce');
  }
  const c = state().camera;
  if (view === 'edit' && tab === 'camera' && !full && (c.mode !== 'cad' || !!cadScene) && cameraAvailable(c)) {
    if (c.mode === 'points') {compositionFrame(c,box);pointCamera(ctx,c,box);}
    else if (c.mode === 'crop' && overview) cropGuides(c, box);
    else if (arm === 'aim' || (guideOnce && c.mode !== 'crop')) dot(box.x + c.aimX * box.w, box.y + c.aimY * box.h, '⊕', '#bce0d5');
  }
  if (view === 'edit' && tab === 'surfaces' && !full) {
    const surface = state().surface;
    if (surface && drag?.type === 'surface') surfacePreview(ctx, {...surface, points: [...surface.points, ...drag.trace]}, box, arm);
    else if (surface && drag?.type === 'protect') surfacePreview(ctx, {...surface, protection: [...surface.protection, {points: drag.trace, width: surface.brush}]}, box, arm);
    else surfacePreview(ctx, surface, box, arm);
  }
  if (view === 'edit' && (tab === 'objects' || (tab === 'camera' && c.mode === 'points')) && !full) {
    state().objects.forEach((o, i) => {
      if (!o.applied || selected === o.id) objectProxy(ctx, o, box, selected === o.id, i + 1);
      if (!o.applied && selected === o.id) dot(box.x + o.x * box.w, box.y + (o.y - o.screenHeight) * box.h, '↕', '#ffdb9e');
    });
  }
  ctx.restore();
  if (view === 'edit' && tab === 'camera' && c.mode !== 'points' && !full && dimensions.h > 80 && (c.mode !== 'cad' || !!cadScene) && cameraAvailable(c)) cameraDiagram(c);
  if(isLive&&!full)paintLiveInset(animated);
  if (toned && !full) lightGuide();
  const info = view === 'edit' && tab === 'camera' && !cameraAvailable(c) ?
    (c.mode === 'depth' ? 'Photo Depth · нужна карта глубины' : 'CAD Camera · нужен GLB или техкадр') :
    view === 'edit' && tab === 'camera' && c.mode === 'cad' && !cadScene && technical ? 'CAD Camera · фиксированный техкадр' :
    view === 'edit' && tab === 'camera' ?
    (c.mode === 'crop' ? `${c.lens} мм · ${c.zoom.toFixed(1)}× · кроп ${Math.round(cropRect(source, c).w)} × ${Math.round(cropRect(source, c).h)} · вертикали ${c.vertical}` :
      `${c.lens} мм · ${c.height.toFixed(1)} м · обход ${c.yaw}° · наклон ${c.pitch}° · ${c.zoom.toFixed(1)}×`) :
    `${image.width} × ${image.height}${toned ? ' · оценка тона' : view === 'compare' ? ' · до ← → после' : ''}`;
  const pixelImage = view === 'edit' && image === previewCache ? cropRect(source, c).w : image.width;
  $('frameInfo').textContent = isLive ? c.lens+' мм · '+c.height.toFixed(1)+' м · золотая рамка — композиция' : info + ' · ' + Math.round(box.w / pixelImage * 100) + '%';
  $('fit').hidden = viewTransform.scale === 1 && !viewTransform.x && !viewTransform.y;
}
function scheduleDraw() {
  if (renderRequest) return;
  renderRequest = requestAnimationFrame(() => { renderRequest = null; draw(); });
}
function normalized(event) {
  const r = stage.getBoundingClientRect();
  return {x: clamp((event.clientX - r.left - shape.x) / shape.w, 0, 1), y: clamp((event.clientY - r.top - shape.y) / shape.h, 0, 1)};
}
function local(event) {
  const r = stage.getBoundingClientRect();
  return {x: event.clientX - r.left, y: event.clientY - r.top};
}
function inside(p) {
  return p.x >= shape.x && p.y >= shape.y && p.x <= shape.x + shape.w && p.y <= shape.y + shape.h;
}
function setZoom(value, focal = {x: dimensions.w / 2, y: dimensions.h / 2}) {
  const old = viewTransform.scale;
  const next = clamp(value, 1, 26);
  viewTransform.x = (viewTransform.x - (focal.x - dimensions.w / 2)) * next / old + focal.x - dimensions.w / 2;
  viewTransform.y = (viewTransform.y - (focal.y - dimensions.h / 2)) * next / old + focal.y - dimensions.h / 2;
  viewTransform.scale = next;
  scheduleDraw();
}
function zoom100() {
  if (!source) return;
  let image = view === 'edit' ? readyPreview() : view === 'source' ? source : output || source;
  if (view === 'edit' && image === previewCache) {
    const r = cropRect(source, state().camera);
    image = {width: r.w, height: r.h};
  }
  setZoom(Math.max(1, 1 / Math.min(dimensions.w / image.width, dimensions.h / image.height)));
}
function setAim(point, snapshot = true) {
  const c = state().camera;
  if (c.mode !== 'crop' && lockFor('camera')) return;
  mutate(() => { c.aimX = point.x; c.aimY = point.y; guideOnce = 'aim'; }, {snapshot});
}
function addAt(p) {
  const item = {id: crypto.randomUUID(), kind: draftKind, action: draftAction, quantity: ASSETS[draftKind][3],
    x: p.x, y: p.y, screenHeight: ASSETS[draftKind][1] === 'Животные' ? .12 : draftKind === 'child' ? .14 : .21,
    height: ASSETS[draftKind][5], widthScale: 1, margin: .035, rotation: 0, gaze: 0, note: '', reference: null, applied: false};
  selected = item.id;
  arm = '';
  mutate(s => { s.objects.push(item); }, {refresh: true});
  say('Перетащите силуэт для перемещения, верхнюю ручку ↕ — для изменения размера.');
}
stage.addEventListener('pointerdown', event => {
  if (!source || (event.pointerType === 'mouse' && event.button !== 0) || event.target.closest('label')) return;
  const at = local(event);
  if(liveActive()&&liveMode==='map'&&!arm&&liveInset&&at.x>=liveInset.x&&at.x<=liveInset.x+liveInset.w&&at.y>=liveInset.y&&at.y<=liveInset.y+liveInset.h){setLiveMode('live');return;}
  stage.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, at);
  if (pointers.size === 2) {
    if (liveActive()&&liveMode==='live'){drag={type:'livePinch',distance:Math.max(1,Math.hypot(...(()=>{const [a,b]=[...pointers.values()];return [a.x-b.x,a.y-b.y];})())),zoom:state().camera.zoom,moved:true,committed:false};return;}
    if (drag?.committed) { saveSoon(); renderPanel(); }
    const [a, b] = [...pointers.values()];
    drag = {type: 'pinch', distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), scale: viewTransform.scale, middle: {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}, moved: true};
    return;
  }
  if (pointers.size !== 1) return;
  let type = liveActive()&&liveMode==='live'&&!busy&&!project.pending&&!lockFor('camera')?'livePan':'pan', object = null;
  if (view === 'compare' && Math.abs(at.x - (shape.x + shape.w * split)) <= 30) type = 'split';
  if (!busy && view === 'edit' && inside(at) && !full) {
    if (tab === 'surfaces' && state().surface && ['surface', 'protect'].includes(arm) && !project.pending) type = arm;
    if (tab === 'objects' && arm !== 'object') {
      object = [...state().objects].reverse().find(o => {
        const d = Math.hypot((o.x * shape.w + shape.x) - at.x, (o.y * shape.h + shape.y) - at.y);
        const r = objectRegion(o, shape.w / shape.h);
        const p = normalized(event);
        return d <= 24 || (p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom);
      });
      if (object) {
        selected = object.id;
        const topHandle = Math.hypot(at.x - (shape.x + object.x * shape.w), at.y - (shape.y + (object.y - object.screenHeight) * shape.h));
        type = object.applied ? 'pan' : topHandle <= 20 ? 'objectSize' : 'object';
        renderPanel();
        update();
        scheduleDraw();
      }
    }
    if (tab === 'camera' && state().camera.mode === 'points' && liveMode==='map' && !arm && !lockFor('camera') && !project.pending) {
      const c=state().camera;
      if(Math.hypot(at.x-shape.x-c.positionX*shape.w,at.y-shape.y-c.positionY*shape.h)<28) type='cameraPosition';
      else if(Math.hypot(at.x-shape.x-c.aimX*shape.w,at.y-shape.y-c.aimY*shape.h)<28) type='aim';
    }
    if (tab === 'camera' && state().camera.mode === 'cad' && !arm && !lockFor('camera') &&
      viewTransform.scale <= 1.01 && (state().camera.mode === 'depth' ? depthScene : cadScene)) type = 'orbit';
    if (tab === 'camera' && state().camera.mode === 'crop' && overview && !arm && viewTransform.scale <= 1.01) {
      const c = state().camera;
      if (Math.hypot(at.x - (shape.x + c.aimX * shape.w), at.y - (shape.y + c.aimY * shape.h)) < 24) type = 'aim';
    }
  }
  drag = {type, at, start: at, object, moved: false, committed: false};
  if(type==='livePan'){const c=state().camera;drag.aimX=c.aimX;drag.aimY=c.aimY;drag.w=shape.w;drag.h=shape.h;motionReplay=null;}
  if (type === 'object' && object) { const p = normalized(event); drag.offset = {x: object.x - p.x, y: object.y - p.y}; }
  if (type === 'orbit') { drag.yaw = state().camera.yaw; drag.pitch = state().camera.pitch; }
  if (type === 'surface' || type === 'protect') {
    drag.trace = [normalized(event)];
    scheduleDraw();
  }
});
stage.addEventListener('pointermove', event => {
  if (!pointers.has(event.pointerId) || !drag) return;
  const at = local(event);
  pointers.set(event.pointerId, at);
  if(drag.type==='livePinch'){
    if(pointers.size!==2||busy||project.pending||lockFor('camera'))return;
    if(!drag.committed){checkpoint();drag.committed=true;}
    const [a,b]=[...pointers.values()];state().camera.zoom=clamp(drag.zoom*Math.hypot(a.x-b.x,a.y-b.y)/drag.distance,1,5);motionReplay=null;scheduleDraw();return;
  }
  if (drag.type === 'pinch') {
    if (pointers.size !== 2) return;
    const [a, b] = [...pointers.values()];
    const middle = {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
    setZoom(drag.scale * Math.hypot(a.x - b.x, a.y - b.y) / drag.distance, drag.middle);
    viewTransform.x += middle.x - drag.middle.x;
    viewTransform.y += middle.y - drag.middle.y;
    drag.middle = middle;
    return;
  }
  if (Math.hypot(at.x - drag.start.x, at.y - drag.start.y) > 4) drag.moved = true;
  if (!drag.moved) return;
  if (drag.type === 'surface' || drag.type === 'protect') {
    if (drag.trace.length < 180 && Math.hypot(at.x - drag.at.x, at.y - drag.at.y) > 3) drag.trace.push(normalized(event));
    else return;
  } else if (drag.type === 'split') {
    split = normalized(event).x;
    $('compare').value = Math.round(split * 100);
  } else if(drag.type==='livePan'){
    if(!drag.committed){checkpoint();drag.committed=true;}
    const c=state().camera;c.aimX=clamp(drag.aimX-(at.x-drag.start.x)/Math.max(1,drag.w),0,1);c.aimY=clamp(drag.aimY-(at.y-drag.start.y)/Math.max(1,drag.h),0,1);
  } else if (drag.type === 'orbit') {
    if (!drag.committed) { checkpoint(); drag.committed = true; }
    const c = state().camera, cap = c.mode === 'depth' ? [20, 12] : [90, 45];
    c.yaw = clamp(Math.round(drag.yaw - (at.x - drag.start.x) * cap[0] * 2 / shape.w), -cap[0], cap[0]);
    c.pitch = clamp(Math.round(drag.pitch + (at.y - drag.start.y) * cap[1] * 2 / shape.h), -cap[1], cap[1]);
  } else if (drag.type === 'object' || drag.type === 'objectSize' || drag.type === 'aim' || drag.type === 'cameraPosition') {
    if (!drag.committed) { checkpoint(); drag.committed = true; }
    const p = normalized(event);
    if (drag.type === 'object') {
      drag.object.x = clamp(p.x + drag.offset.x, 0, 1);
      drag.object.y = clamp(p.y + drag.offset.y, 0, 1);
    } else if (drag.type === 'objectSize') {
      drag.object.screenHeight = clamp(drag.object.y - p.y, .02, .75);
    } else if (drag.type === 'cameraPosition') {
      state().camera.positionX=p.x;state().camera.positionY=p.y;
    } else setAim(p, false);
  } else {
    viewTransform.x += at.x - drag.at.x;
    viewTransform.y += at.y - drag.at.y;
  }
  drag.at = at;
  scheduleDraw();
});
function finishPointer(event) {
  if (!pointers.has(event.pointerId)) return;
  pointers.delete(event.pointerId);
  if (['pinch','livePinch'].includes(drag?.type) && pointers.size) return;
  const old = drag;
  drag = null;
  if (!old) return;
  if (old.type === 'surface' || old.type === 'protect') {
    if (event.type !== 'pointerup' || lostCapture) { scheduleDraw(); return; }
    mutate(s => {
      if (old.type === 'protect') {
        if (s.surface.protection.length < 40) s.surface.protection.push({points: old.trace, width: s.surface.brush});
      } else s.surface.points.push(...old.trace.slice(0, Math.max(0, 500 - s.surface.points.length)));
    }, {refresh: true});
    return;
  }
  if (old.committed) { saveSoon(); renderPanel(); update(); }
  if (old.moved || event.type !== 'pointerup' || lostCapture || (liveActive()&&liveMode==='live')) return;
  const at = local(event);
  if (!inside(at)) return;
  if (!busy && view === 'edit' && !full && arm) {
    const p = normalized(event);
    if (arm === 'cameraPosition') {
      mutate(s=>{s.camera.positionX=p.x;s.camera.positionY=p.y;arm='aim';},{refresh:true});
      say('2 · Теперь укажите, куда направлена камера.');
    } else if (arm === 'object') addAt(p);
    else if (arm === 'sun') {
      arm = '';
      if (tab === 'light' && !lockFor('lighting')) {
        mutate(s => { s.light.manualSun = true; s.light.azimuth = Math.round((p.x - .5) * 180); s.light.elevation = Math.round((1 - p.y) * 85); }, {refresh: true});
        say('Солнце задано. Направление приблизительное; тени пересчитает AI.');
      }
    } else if (arm === 'aim') { arm = ''; setAim(p); renderPanel(); if(state().camera.mode==='points')say('Камера задана. Создайте пробный кадр или финал.'); }
    return;
  }
  const now = performance.now();
  if (lastTap && now - lastTap.time < 310 && Math.hypot(at.x - lastTap.x, at.y - lastTap.y) < 26) {
    if (viewTransform.scale > 1.02) fit();
    else setZoom(2.5, at);
    lastTap = null;
  } else lastTap = {...at, time: now};
}
stage.addEventListener('pointerup', finishPointer);
stage.addEventListener('pointercancel', finishPointer);
stage.addEventListener('lostpointercapture', event => {
  lostCapture = true;
  finishPointer(event);
  lostCapture = false;
});
stage.addEventListener('wheel', event => {
  if (!source) return;
  event.preventDefault();
  if(liveActive()&&liveMode==='live'){if(!busy&&!project.pending&&!lockFor('camera'))mutate(s=>{s.camera.zoom=clamp(s.camera.zoom*Math.exp(-event.deltaY*.002),1,5);},{refresh:true});return;}
  setZoom(viewTransform.scale * Math.exp(-event.deltaY * .002), local(event));
}, {passive: false});

async function thumbnail(img) {
  const scale = Math.min(1, 360 / Math.max(img.width, img.height));
  const thumb = canvas(img.width * scale, img.height * scale);
  thumb.getContext('2d').drawImage(img, 0, 0, thumb.width, thumb.height);
  return encode(thumb, 'image/jpeg', .78);
}
function showHistory() {
  for (const url of urls) URL.revokeObjectURL(url);
  urls = [];
  const history = $('history');
  history.replaceChildren();
  history.hidden = !project.history.length;
  for (const item of [...project.history].reverse()) {
    const b = action(null, () => safely(async () => {
      busy = true;
      update();
      try {
        await showResult(item);
        saveSoon();
      } finally { busy = false; update(); }
    }), {pressed: item.id === project.result, title: item.label});
    const url = URL.createObjectURL(item.thumb);
    urls.push(url);
    b.append(element('img', null, {src: url, alt: '', loading: 'lazy'}), document.createTextNode(item.label));
    history.append(b);
  }
}
async function showResult(item) {
  const rendered = await bitmap(item.blob);
  let original;
  try { original = item.base ? await bitmap(item.base) : null; }
  catch (e) { rendered.close(); throw e; }
  output?.close();
  before?.close();
  output = rendered;
  before = original;
  project.result = item.id;
  showHistory();
  switchView('result');
}
async function makeLocalThumb() {
  if (localView) URL.revokeObjectURL(localView);
  localView = source ? URL.createObjectURL(await thumbnail(source)) : null;
}
async function showProject(next) {
  navigation = true;
  try {
    if (project !== next) await flush();
    free3D();
    source?.close();
    output?.close();
    before?.close();
    technical?.close();
    source = output = before = technical = null;
    project = next;
    liveMode='map';resetMotion();
    selected = null;
    undo = [];
    arm = '';
    overview = true;
    guideOnce = '';
    tab = 'camera';
    view = 'edit';
    invalidate();
    fit();
    if (next.source) source = await bitmap(next.source);
    if (next.technical) technical = await bitmap(next.technical);
    await makeLocalThumb();
    const item = activeResult();
    if (item) await showResult(item);
    if (state().camera.mode === 'depth') {state().camera.mode='points';state().locks.camera=false;saveSoon(true);}
    const mode = state().camera.mode;
    if (mode === 'cad') await load3D(mode).catch(error => say(error.message));
    await setActiveProject(next.id);
    projectOptions();
    showHistory();
    say(next.pending ? 'Есть незавершённое задание.' : source ? 'Проект открыт.' : 'Выберите фотографию.');
  } finally { navigation = false; renderPanel(); update(); scheduleDraw(); }
  if (next.pending) void recover();
}
function projectOptions() {
  $('project').replaceChildren(...projects.map(item => new Option(item.name, item.id, false, item.id === project.id)));
}
async function replaceSource(blob, {preserveObjects = false, preserveScene = false} = {}) {
  const decoded = await bitmap(blob);
  source?.close();
  source = decoded;
  project.source = blob;
  if (!preserveScene) {
    free3D();
    technical?.close();
    technical = null;
    project.technical = project.cad = project.depth = null;
  }
  const old = state();
  project.state = settings();
  project.state.locks = {...old.locks, camera: true};
  if (preserveObjects) project.state.objects = old.objects;
  else selected = null;
  undo = [];
  guideOnce = '';
  arm = '';
  await makeLocalThumb();
  invalidate();
  fit();
}
async function upload(file) {
  if (project.pending) return;
  busy = true;
  update();
  try {
    await replaceSource(file);
    output?.close();
    before?.close();
    output = before = null;
    project.result = project.appliedResult = null;
    await flush();
    showHistory();
    say('Фото загружено.');
    switchView('edit');
  } finally { busy = false; renderPanel(); update(); }
}
async function applyCrop() {
  if (!source || project.pending) return;
  const crop = cropRect(source, state().camera);
  if (Math.abs(crop.w - source.width) < .5 && Math.abs(crop.h - source.height) < .5 && !state().camera.vertical) {
    say('Кроп совпадает с текущим фото. Сдвиньте рамку, измените приближение или формат.');
    return;
  }
  if (state().objects.length && !confirm('После кадрирования текущие направляющие будут сброшены. Применить кроп?')) return;
  busy = true;
  update();
  try {
    const original = project.source;
    const crop = renderCrop(source, state().camera, Math.max(source.width, source.height));
    const item = {id: crypto.randomUUID(), blob: await encode(crop), base: original, thumb: await thumbnail(crop), label: 'Кроп', adoptable: true};
    addHistory(item);
    await replaceSource(item.blob);
    project.appliedResult = item.id;
    await showResult(item);
    await flush();
    say('Кроп стал исходником.');
  } finally { busy = false; renderPanel(); update(); }
}
function addHistory(item) {
  project.history = [...project.history.filter(old => old.id !== item.id), item].slice(-12);
}
async function adopt() {
  const item = activeResult();
  if (!item?.adoptable || project.appliedResult === item.id || project.pending) return;
  const object = item.object && state().objects.find(o => o.id === item.object);
  const batchIds=item.objects||[];
  if ((item.object || item.surface || batchIds.length || item.pointCamera) && item.base !== project.source && !(await sameBlob(item.base, project.source))) {
    throw Error('Этот результат сделан из другой версии исходника. Откройте актуальный кадр.');
  }
  if (batchIds.length && !confirm('Все '+batchIds.length+' указанных правок действительно присутствуют в кадре? При пропуске нажмите «Отмена» и исправьте метки.')) return;
  if (item.object && !confirm('Проверьте вид, количество, опору и тень. Принять этот объект и сделать результат исходником?')) return;
  if (!item.object && !item.surface && !batchIds.length && state().objects.length && !confirm('Сделать новый кадр исходником и сбросить старые направляющие?')) return;
  busy = true;
  update();
  try {
    if (object) object.applied = true;
    if(!item.pointCamera)state().objects.forEach(o=>{if(batchIds.includes(o.id))o.applied=true;});
    await replaceSource(item.blob, {preserveObjects: !item.pointCamera&&(!!item.object || !!item.surface || !!batchIds.length)});
    project.appliedResult = item.id;
    await flush();
    say(item.object ? 'Объект принят. Можно править следующий.' : 'Результат стал новым исходником.');
    switchView('edit');
  } finally { busy = false; renderPanel(); update(); }
}
async function sameBlob(a, b) {
  if (!a || !b || a.size !== b.size || a.type !== b.type) return false;
  const [x, y] = await Promise.all([a.arrayBuffer(), b.arrayBuffer()]);
  const xx = new Uint8Array(x), yy = new Uint8Array(y);
  return xx.every((v, i) => v === yy[i]);
}
function aspectHint(img) {
  const current = img.width / img.height;
  const near = Object.keys(formats).filter(key => key !== 'auto').find(key => Math.abs(Math.log(aspect(key, img) / current)) < .021);
  return near || 'auto';
}
async function uploadable(blob, image = null, limit = 4096) {
  if (blob && blob.size <= 12 * 1024 ** 2) return dataUrl(blob);
  const ownsImage = !image;
  const img = image || await bitmap(blob);
  try {
    const scale = Math.min(1, limit / Math.max(img.width, img.height));
    const resized = canvas(img.width * scale, img.height * scale);
    resized.getContext('2d').drawImage(img, 0, 0, resized.width, resized.height);
    return dataUrl(await encode(resized, 'image/jpeg', .94));
  } finally { if (ownsImage) img.close(); }
}
function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
function objectSpec(object) {
  const {reference,applied,...spec}=object;
  return {...spec,physicalWidth:object.height*ASSETS[object.kind][4]*(object.widthScale??1),region:objectRegion(object,source.width/source.height)};
}
async function placementGuide(objects,c=null) {
  const scale=Math.min(1,1600/Math.max(source.width,source.height));
  const node=canvas(source.width*scale,source.height*scale),g=node.getContext('2d');
  const box={x:0,y:0,w:node.width,h:node.height};
  g.drawImage(source,0,0,node.width,node.height);
  if(c) pointCamera(g,c,box);
  objects.forEach((o,i)=>objectProxy(g,o,box,true,i+1));
  return encode(node,'image/jpeg',.94);
}
async function batchMask(regions) {
  const scale=Math.min(1,1600/Math.max(source.width,source.height));
  const node=canvas(source.width*scale,source.height*scale),g=node.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,node.width,node.height);
  for(const r of regions)g.clearRect(Math.floor(r.left*node.width),Math.floor(r.top*node.height),Math.ceil((r.right-r.left)*node.width),Math.ceil((r.bottom-r.top)*node.height));
  return encode(node);
}
async function prepare(res, object, surface, batch = []) {
  const from = state(), c = from.camera;
  const light = {...from.light, azimuth: from.light.manualSun ? from.light.azimuth : null, elevation: from.light.manualSun ? from.light.elevation : null};
  const locks = {...from.locks};
  const q = {version: 4, operation: 'scene', camera: 'prepared', locks, light, season: from.season, weather: from.weather};
  const payload = {quantity: 1, quality: 'high', outputResolution: res, outputAspect: aspectHint(source), cameraOrbit: {mode: 'photo-studio-r4', studio: q}};
  let base = project.source, region = null;
  if (surface) {
    const {kind, material, edge, reflection, grain} = surface;
    Object.assign(q, {operation: 'surface', surface: {kind, material, edge, reflection, grain},
      locks: {...locks, camera: true, lighting: true, color: true}, season: 'keep', weather: 'keep'});
    payload.image = await uploadable(base, source);
    payload.mask = await dataUrl(await surfaceMask(source, surface));
  } else if (batch.length > 1) {
    if(batch.some(o=>o.reference))throw Error('Для объектов с индивидуальными референсами используйте один объект за раз: временно уберите остальные непринятые метки.');
    if(batch.some(o=>['dog','decor'].includes(o.kind)&&o.action!=='remove'&&!o.note.trim()))throw Error('Укажите внешность для пользовательского объекта.');
    const specs=batch.map(objectSpec);
    const regions=specs.map(o=>o.region);
    if(from.objects.some(o=>o.applied&&regions.some(r=>overlaps(r,objectRegion(o,source.width/source.height)))))throw Error('Новая маска пересекает принятую правку.');
    Object.assign(q,{operation:'objects',objects:specs,locks:{...locks,camera:true,lighting:true,color:true},season:'keep',weather:'keep'});
    payload.image=await uploadable(base,source);
    payload.material=await uploadable(await placementGuide(batch));
    payload.mask=await dataUrl(await batchMask(regions));
    region=regions;
  } else if (object) {
    region = objectRegion(object, source.width / source.height);
    const r = from.objects.filter(o => o.applied).find(o => overlaps(region, objectRegion(o, source.width / source.height)));
    if (r) throw Error('Маска пересекает принятую правку. Сместите опору или уменьшите область маски.');
    if (['dog', 'decor'].includes(object.kind) && object.action !== 'remove' && !object.note.trim() && !object.reference) throw Error('Укажите внешность или приложите референс объекта.');
    const {reference: objectReference, applied, ...spec} = object;
    Object.assign(q, {operation: 'object', object: {...spec, physicalWidth: object.height * ASSETS[object.kind][4] * (object.widthScale ?? 1), region}, locks: {...locks, camera: true, lighting: true, color: true}, season: 'keep', weather: 'keep'});
    payload.image = await uploadable(base, source);
    payload.mask = await dataUrl(await makeMask(source, region));
    if (objectReference) payload.material = await uploadable(objectReference);
  } else if (c.mode === 'points' && !locks.camera) {
    const objects=from.objects.filter(o=>!o.applied);
    if(objects.some(o=>o.reference))throw Error('Сначала примените объекты с индивидуальными референсами в разделе «Объекты».');
    if(objects.some(o=>['dog','decor'].includes(o.kind)&&o.action!=='remove'&&!o.note.trim()))throw Error('Укажите внешность для пользовательского объекта.');
    q.camera='points';q.view={...c};q.objects=objects.map(objectSpec);
    payload.image=await uploadable(base,source);
    payload.material=await uploadable(await placementGuide(objects,c));
    payload.outputAspect=c.format==='auto'?aspectHint(source):c.format;
  } else if (c.mode === 'cad' && !locks.camera && cameraAvailable(c)) {
    q.camera = 'cad';
    const guides = cadScene ? await cadScene.capture(c, source) : {technical: project.technical};
    if (!guides.technical) throw Error('Загрузите модель или технический кадр.');
    payload.image = await uploadable(base, source);
    payload.material = await uploadable(guides.technical);
    if (guides.depth) {
      payload.reference = await uploadable(guides.depth);
      payload.mask = await dataUrl(guides.contours);
    }
    if (cadScene) payload.outputAspect = c.format === 'auto' ? aspectHint(source) : c.format;
    else payload.outputAspect = aspectHint(technical);
  } else if (c.mode === 'depth' && !locks.camera && cameraAvailable(c)) {
    if (!depthScene) throw Error('Загрузите карту глубины.');
    const image = depthScene.render(c, source, 1800);
    const depthPreview = await encode(image, 'image/jpeg', .94);
    q.camera = 'depth';
    q.view = {yaw: c.yaw, pitch: c.pitch, lens: c.lens};
    payload.image = await uploadable(depthPreview);
    payload.outputAspect = aspectHint(image);
  } else {
    const rect = cropRect(source, c);
    const original = rect.w === source.width && rect.h === source.height && !c.vertical;
    if (c.mode === 'crop' && !original) {
      const prepared = renderCrop(source, c);
      base = await encode(prepared, 'image/jpeg', .96);
      payload.image = await uploadable(base, prepared);
      payload.outputAspect = c.format === 'auto' ? aspectHint(prepared) : c.format;
    } else payload.image = await uploadable(base, source);
  }
  return {payload, base, region};
}
async function request(url, options = {}) {
  const response = await fetch(url, {cache: 'no-store', ...options, signal: AbortSignal.timeout(30000)});
  const data = await response.json().catch(() => { throw Error('Ответ сервера не прочитан.'); });
  if (!response.ok) throw Object.assign(Error(typeof data.error === 'string' ? data.error : data.error?.message || 'HTTP ' + response.status), {status: response.status, code: data.code});
  return data;
}
async function poll(pending) {
  const id = pending.job;
  if (!/^[a-f0-9]{48}$/.test(id)) throw Error('Номер задания не распознан.');
  let status;
  for (let turn = 0; turn < 240; turn++) {
    status = await request('/api/render/jobs/' + id);
    if (status.status === 'completed' || status.status === 'failed') break;
    say(status.status === 'queued' ? 'В очереди · ' + status.position : 'Banana создаёт кадр…');
    await delay(clamp(Number(status.pollAfterMs) || 2000, 1000, 5000));
  }
  if (status?.status === 'failed') {
    project.pending = null;
    await flush();
    throw Error(status.error?.message || 'Генерация прервана поставщиком.');
  }
  if (status?.status !== 'completed') throw Error('Задание ещё не завершилось.');
  const result = await request('/api/render/jobs/' + id + '/result');
  if (!result.images?.[0]) throw Error('Сервер не вернул изображение.');
  const raw = await (await fetch('data:' + (result.mimes?.[0] || 'image/png') + ';base64,' + result.images[0])).blob();
  const ai = await bitmap(raw);
  let image = ai, blob = raw, warning = '', baseImage;
  try {
    if (pending.region || pending.surface) {
      baseImage = await bitmap(pending.base);
      try {
        if(Array.isArray(pending.region)){
          let current=baseImage;
          try {for(const r of pending.region){blob=await composite(current,ai,r);if(current!==baseImage)current.close();current=await bitmap(blob);}}
          finally{if(current!==baseImage)current.close();}
        } else blob = pending.surface ? await compositeSurface(baseImage, ai, pending.surface) : await composite(baseImage, ai, pending.region);
        image = await bitmap(blob);
      } catch (error) {
        blob = raw;
        warning = error.message;
      }
    }
    const item = {id, blob, base: pending.base, label: pending.label, object: pending.object, objects:pending.objects||[], pointCamera:!!pending.pointCamera, surface: !!pending.surface, adoptable: !warning, thumb: await thumbnail(image)};
    await showResult(item);
    addHistory(item);
    showHistory();
    project.pending = null;
    await flush();
    say(warning || (pending.objects?.length ? 'Проверьте каждую метку: '+pending.objects.length+' правок. Если все присутствуют, нажмите «В исходник».' : pending.object ? 'Проверьте объект и тень в сравнении. Затем нажмите «В исходник».' : `Кадр готов · ${image.width} × ${image.height}.`));
  } finally {
    ai.close();
    if (image !== ai) image.close();
    baseImage?.close();
  }
}
async function generate(res) {
  if (busy || navigation || !source || project.pending) return;
  const batch=tab==='objects'?state().objects.filter(o=>!o.applied):[];
  const object=batch.length===1?batch[0]:null;
  if(tab==='objects'&&!batch.length)return;
  const surface = tab === 'surfaces' ? state().surface : null;
  if (tab === 'surfaces' && !surfaceReady(surface)) return;
  busy = true;
  update();
  renderPanel();
  try {
    const {payload, base, region} = await prepare(res, object, surface, batch);
    const status = await request('/api/status');
    if (!status.ready) throw Error('AI на Render не подключён.');
    if (status.dailyRemaining === 0) throw Error('Дневной лимит сервера исчерпан.');
    const title = surface ? SURFACES[surface.kind].label : batch.length>1 ? batch.length+' объектов' : object ? ASSETS[object.kind][0] : payload.cameraOrbit.studio.camera==='points'?'Новый ракурс · '+(payload.cameraOrbit.studio.objects?.length||0)+' объектов':LIGHT[state().light.preset][0];
    if (!confirm(`${res} · ${title}. Отправить один платный запрос Banana? Стоимость зависит от тарифа API Market.`)) return;
    const key = 'studio-r4-' + crypto.randomUUID();
    const pending = {key, job:null,label:res+' · '+title,base,region,object:object?.id||null,objects:(payload.cameraOrbit.studio.objects||[]).map(o=>o.id),pointCamera:payload.cameraOrbit.studio.camera==='points',surface};
    project.pending = pending;
    try { await flush(); } catch (error) { project.pending = null; throw error; }
    say('Отправляем один запрос…');
    try {
      const job = await request('/api/render/jobs', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-Forma-Idempotency-Key': key}, body: JSON.stringify(payload)});
      pending.job = job.jobId;
    } catch (error) {
      if ([400, 403, 413, 429].includes(error.status) || error.code === 'key_not_configured') {
        project.pending = null;
        await flush();
      }
      throw error;
    }
    await flush();
    await poll(pending);
  } catch (error) {
    say(error.message + (project.pending ? ' Восстановление проверит существующий запрос.' : ''));
  } finally { busy = false; renderPanel(); update(); }
}
async function recover() {
  if (!project?.pending || busy || navigation) return;
  busy = true;
  update();
  say('Ищем задание в очереди…');
  try {
    const pending = project.pending;
    if (!pending.job) pending.job = (await request('/api/photo-studio-r4/jobs/' + pending.key)).jobId;
    await flush();
    await poll(pending);
  } catch (error) {
    say(error.message + (project.pending ? ' Перед новой отправкой проверьте списание.' : ''));
  } finally { busy = false; renderPanel(); update(); }
}
function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = element('a', null, {href: url, download: filename});
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
async function exportImage() {
  if (!source) return;
  const item = activeResult();
  if (['compare', 'result'].includes(view) && item) {
    download(item.blob, 'forma-photo-studio-r4.' + (item.blob.type === 'image/jpeg' ? 'jpg' : item.blob.type === 'image/webp' ? 'webp' : 'png'));
    return;
  }
  const c = state().camera;
  if (view === 'source' || tab === 'objects' || tab === 'surfaces' || c.mode === 'points') {
    download(project.source, 'forma-source.' + (project.source.type === 'image/jpeg' ? 'jpg' : project.source.type === 'image/webp' ? 'webp' : 'png'));
  } else if (c.mode === 'cad' && cadScene) {
    const frame = await cadScene.capture(c, source);
    download(frame.technical, 'forma-CAD.jpg');
  } else if (c.mode === 'cad' && technical) download(await encode(renderCrop(technical, cameraDefaults())), 'forma-CAD.png');
  else if (c.mode === 'depth' && depthScene) download(await encode(depthScene.render(c, source, 1800)), 'forma-depth-preview.png');
  else {
    const crop = renderCrop(source, c, Math.max(source.width, source.height));
    download(await encode(crop), 'forma-photo-studio-r4.png');
  }
}
async function upscale() {
  if (!source) return;
  const reference = view === 'result' && output && activeResult()?.adoptable ? output : source;
  const target = Number($('resolution').value[0]) * 1024;
  const scale = target / Math.max(reference.width, reference.height);
  if (scale <= 1) {
    const blob = reference === output ? activeResult().blob : project.source;
    const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/webp' ? 'webp' : 'png';
    download(blob, 'forma-' + reference.width + 'x' + reference.height + '.' + ext);
    say(`Кадр уже ${reference.width} × ${reference.height}. Скачан в текущем размере.`);
    return;
  }
  const dst = canvas(reference.width * scale, reference.height * scale);
  const d = dst.getContext('2d');
  d.imageSmoothingQuality = 'high';
  d.drawImage(reference, 0, 0, dst.width, dst.height);
  download(await encode(dst), 'forma-upscale-' + dst.width + 'x' + dst.height + '.png');
  say(`Сохранено ${dst.width} × ${dst.height} · локальное увеличение без генерации.`);
}

const studioParams = new URLSearchParams(location.search);
const embeddedAngles = window.parent !== window && studioParams.get('embedded') === '1';
const anglesParentOrigin = studioParams.get('from') === 'forma-pages' ? 'https://zykinigor55-a11y.github.io' : location.origin;
if (embeddedAngles) {
  document.body.classList.add('embedded-angles');
  window.addEventListener('message', event => {
    const data = event.data;
    if (event.source !== window.parent || event.origin !== anglesParentOrigin || data?.type !== 'forma-angles-project-frame' ||
      typeof data.key !== 'string' || data.key.length > 240 || !(data.file instanceof Blob)) return;
    void safely(async () => {
      const saved = projects.find(item => item.linkedFrame === data.key);
      if (saved) {
        if (saved !== project) await showProject(saved);
        return;
      }
      const item = fresh(String(data.name || 'Проект FORMA').slice(0, 80));
      item.linkedFrame = data.key;
      const decoded = await bitmap(data.file);
      decoded.close();
      item.source = data.file;
      await writeProject(item);
      projects.push(item);
      await showProject(item);
      say('Кадр проекта открыт. Нажмите «Новый ракурс», чтобы подготовить глубину.');
    });
  });
}
for (const b of $$('[data-tab]')) b.onclick = () => {
  if (busy || navigation) return;
  const same = tab === b.dataset.tab;
  changeTab(b.dataset.tab);
  if (!same) $('panel').scrollTop = 0;
};
for (const b of $$('[data-view]')) b.onclick = () => switchView(b.dataset.view);
for (const id of ['sourceFile', 'emptyFile']) $(id).onchange = event => {
  const file = event.currentTarget.files[0];
  event.currentTarget.value = '';
  if (file) void safely(() => upload(file));
};
stage.addEventListener('dragover', event => { event.preventDefault(); stage.classList.add('dragover'); });
stage.addEventListener('dragleave', () => stage.classList.remove('dragover'));
stage.addEventListener('drop', event => {
  event.preventDefault();
  stage.classList.remove('dragover');
  const f = event.dataTransfer.files[0];
  if (f) void safely(() => upload(f));
});
$('project').onchange = () => safely(() => showProject(projects.find(item => item.id === $('project').value)));
$('newProject').onclick = () => safely(async () => {
  const name = prompt('Название нового проекта', 'Проект ' + (projects.length + 1))?.trim();
  if (!name) return;
  const newProject = fresh(name.slice(0, 80));
  await writeProject(newProject);
  projects.push(newProject);
  await showProject(newProject);
});
$('renameProject').onclick = () => safely(async () => {
  const name = prompt('Название проекта', project.name)?.trim();
  if (!name) return;
  project.name = name.slice(0, 80);
  projectOptions();
  await flush();
});
$('undo').onclick = () => {
  if (!undo.length || busy) return;
  project.state = undo.pop();
  if (!selectedObject()) selected = null;
  renderPanel();
  saveSoon();
  invalidate();
  update();
};
$('collapse').onclick = () => togglePanel(true);
$('fit').onclick = fit;
$('pixel').onclick = () => {
  try { zoom100(); } catch (error) { say(error.message); }
};
$('compare').oninput = () => {
  split = Number($('compare').value) / 100;
  scheduleDraw();
};
async function fullscreen() {
  const workspace = $('workspace');
  full = !full;
  workspace.classList.toggle('is-full', full);
  update();
  scheduleDraw();
  if (full && workspace.requestFullscreen) await workspace.requestFullscreen().catch(() => {});
  else if (!full && document.fullscreenElement) await document.exitFullscreen().catch(() => {});
}
$('full').onclick = fullscreen;
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && full) {
    full = false;
    $('workspace').classList.remove('is-full');
    update();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && full) void fullscreen();
});
const handle = $('handle');
handle.hidden = false;
let sheetDrag;
handle.onpointerdown = event => {
  sheetDrag = {y: event.clientY, height: $('inspector').getBoundingClientRect().height};
  handle.setPointerCapture(event.pointerId);
};
handle.onpointermove = event => {
  if (!sheetDrag) return;
  const top = document.querySelector('.top').offsetHeight;
  const chrome = $('workspace').getBoundingClientRect().height;
  const max = Math.min(.60 * innerHeight, chrome - top - 144);
  document.documentElement.style.setProperty('--sheet', clamp(sheetDrag.height + sheetDrag.y - event.clientY, 78, Math.max(78, max)) + 'px');
};
handle.onlostpointercapture = () => { sheetDrag = null; };
handle.onkeydown = event => {
  if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const height = $('inspector').getBoundingClientRect().height;
  document.documentElement.style.setProperty('--sheet', clamp(height + (event.key === 'ArrowUp' ? 36 : -36), 78, Math.max(78, innerHeight * .6 - 40)) + 'px');
};
const viewport = () => {
  const visible = visualViewport?.height || innerHeight;
  document.documentElement.style.setProperty('--sheet-max', Math.max(65, visible - 248) + 'px');
  scheduleDraw();
};
visualViewport?.addEventListener('resize', viewport);
window.addEventListener('resize', viewport);
new ResizeObserver(scheduleDraw).observe(stage);
$('preview').onclick = () => void generate('1K');
$('final').onclick = () => void generate($('resolution').value);
$('adopt').onclick = () => void safely(adopt);
$('save').onclick = () => void safely(exportImage);
$('manageStorage').onclick = () => changeTab('storage');
$('upscale').onclick = () => void safely(upscale);
$('recover').onclick = recover;
$('release').onclick = () => safely(async () => {
  if (!confirm('Закрыть ссылку на задание? Если сервер принял запрос, работа и оплата продолжаются.')) return;
  project.pending = null;
  await flush();
  update();
  say('Ссылка на задание закрыта.');
});
window.addEventListener('pagehide', () => {
  if (project) writeProject(project).catch(() => {});
});

// A compact viewer toolbar remains visible even when the inspector is collapsed.
const liveBar=element('div',null,{id:'liveCameraBar',className:'live-camera-bar',hidden:true});
liveBar.append(action('Расстановка',()=>setLiveMode('map'),{id:'liveMap',pressed:true}),
  action('Живой кадр',()=>setLiveMode('live'),{id:'liveView',pressed:false}),
  action('▶ Переход',replayComposition,{id:'liveReplay'}));
stage.insertAdjacentElement('afterend',liveBar);
try {
  projects = await listProjects();
  if (!projects.length) {
    const item = fresh('Проект 1');
    await writeProject(item);
    projects.push(item);
  }
  const active = await activeProject();
  await showProject(projects.find(item => item.id === active) || projects[0]);
  viewport();
  if (embeddedAngles) window.parent.postMessage({type:'forma-angles-ready'}, anglesParentOrigin);
} catch (error) {
  say('Проект не открылся. Проверьте доступ браузера к IndexedDB. ' + (error?.message || ''));
}
