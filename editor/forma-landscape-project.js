import {fitHouse,setbackLine} from './forma-plan-setbacks.js';
import {regionsFromProject} from './forma-landscape-area.js?v=plan-net-2';
import {GROUPS,CATALOG,TREE_HEIGHT_M,SCENE_OPTIONS,byId,freshProject,normalizeProject,report,measuredSurfaces,lineLength,polygonArea,areaFor,rectBoundary,coordinateSummary,snapPathPoint,translatePoints,isInside,normalizeCornerRounds,pavingRibbonPolygon,normalizePavingSegments,pavingSegments,roundedPavingCenterline,poolDimensions,poolFootprint} from './forma-landscape-project-core.js?v=plan-fit-1';
import {createLineEditor} from './forma-plant-line-editor-p56.js?v=56';
import {lawnPlanTexture,lawnPlanLabel} from './forma-lawn-plan-p53.js?v=53';
import {normalizeFence,FENCE_STYLES,perimeterPoints,validateFenceOpenings,fenceSideLengths} from './forma-landscape-fence-r213.js?v=R213';
import {fencePlanSVG,fencePanel,suggestOpening,resizeFenceSide} from './forma-fence-plan-p55.js?v=55';
import {pineDimensions,normalizePineGrowth,PINE_TYPES} from './forma-landscape-pine-growth.js';
import {SPRUCE_STAGES,spruceDimensions} from './forma-landscape-spruce-growth.js';
import {assetSVG,iconURL,roofingSVG,enablePremiumAssets,fallbackIconURL,premiumIconURL,photographicAssetCount,isPhotographic,cardPhotoURL,hasPhotographicCard,cardPhotoCount} from './forma-landscape-project-graphics.js?v=studio-P34';
import {proposeLandscape} from './forma-landscape-auto-layout.js';
import {brushPolygon} from './forma-landscape-brush.js';
import {fillShapePoints,fillShapeDimensions,resizeFillShape} from './forma-fill-shapes-p48.js';
import {atelierPlant} from './forma-atelier-plan-r361.js?v=approved-plan-P40';
import {corners as buildingCornersP43,magneticPoint,gestureView,rectangularChains} from './forma-plan-precision-p43.js';
const atelierSymbolCacheP40=new Map();
function atelierSymbolP40(entry,item=null){
 if(!entry||!['trees','shrubs'].includes(entry.group))return iconURL(entry);
 const key=entry.id+':'+(item?.id||'catalog');
 if(atelierSymbolCacheP40.has(key))return atelierSymbolCacheP40.get(key);
 try{const canvas=document.createElement('canvas');canvas.width=canvas.height=192;const ctx=canvas.getContext('2d');if(!ctx)return iconURL(entry);atelierPlant(ctx,96,96,81,entry,item||{id:entry.id,catalogId:entry.id},{shadow:false,print:true});const url=canvas.toDataURL('image/png');if(atelierSymbolCacheP40.size>=500)atelierSymbolCacheP40.delete(atelierSymbolCacheP40.keys().next().value);atelierSymbolCacheP40.set(key,url);return url;}catch{return iconURL(entry);}
}

import {premiumIcon, premiumIcon as categoryIcon} from './forma-premium-icons.js';

 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),num=(v,d=2)=>Number(v).toFixed(d);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const uid=()=>'o-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 let modal=null,doc=freshProject(),pid='',mode='select',category='trees',chosen='pine',points=[],selected=null,drag=null,undo=[],redo=[],busy=false,preview=null,roofArt=null,roofArts=new Map(),snap=true,pathShape='orthogonal',generationStarted=0,progressTicker=null,progressListener=null,photoVisible=true;
 let pathInput='points',pathStroke=null,pathFrame=0,pathDraftSource=null,pathShapeExplicit=false,pointPathShape='orthogonal',pointGesture=null,pointPreview=null;
 let lastFocus=null,previewModel=null,previewKind=null,renderOutput=null,areaTool='brush',brush=null;
 let viewScale=1,viewCentre=null,pinch=null,placementCount=0,presentationMode='presentation',showDimensions=false;
const hiddenPlanLayers=new Set();
const UTILITY_TYPES={water:['Водопровод','#287bad'],sewer:['Канализация','#935c42'],drain:['Дренаж','#8e7c45'],storm:['Ливневая канализация','#497f82'],electric:['Электрокабель','#aa493d'],irrigation:['Автополив','#537f45'],gas:['Газопровод','#b69a34']};
const ENGINEERING_POINTS={'eng-septic':['Септик / ЛОС','С',.7],'eng-borehole':['Скважина','СК',.25],'eng-well':['Колодец','К',1],'eng-drain':['Дренажный колодец','Д',.6],'eng-storm':['Дождеприёмник','Л',.3],'eng-electric':['Электрошкаф','Э',.45],'eng-irrigation':['Узел автополива','П',.35]};
let metricStep=.05,objectSnap=false,utilityType='water',utilityDepth='',engineeringType='eng-septic',engineeringVisible=true,measurement=null,activeUtility='',activeDimension='';
let activeLevel='',levelZ=0,levelLabel='',autoChainsP43=false,snapMarkerP43=null;
function automaticChainsP43(full){if(!autoChainsP43||(!full&&hiddenPlanLayers.has('dimensions'))||doc.site.boundary?.length)return '';const fs=planFontSize(),s=Math.max(.23,fs*.55),chains=rectangularChains(doc.house,doc.site.width,doc.site.height);return '<g pointer-events="none" stroke="#687466" stroke-width=".065" fill="none">'+chains.map((pts,j)=>{const off=j===0?-Math.min(1.1,Math.max(.35,pts[0].y*.35)):Math.min(1.1,Math.max(.35,(doc.site.width-pts[0].x)*.35)),move=p=>({x:p.x+(j?off:0),y:p.y+(j?0:off)});const qs=pts.map(move);return '<path d="'+dline(qs)+'"/>'+pts.map((p,i)=>'<path d="'+dline([p,qs[i]])+'"/>').join('')+qs.slice(1).map((b,i)=>{const a=qs[i],dist=Math.hypot(a.x-b.x,a.y-b.y);if(dist<.03)return '';const x=(a.x+b.x)/2,y=(a.y+b.y)/2;return '<path d="M'+(a.x-.09)+' '+(a.y+.09)+'l.18 -.18 M'+(b.x-.09)+' '+(b.y+.09)+'l.18 -.18"/><text x="'+x+'" y="'+(y-.16)+'" '+(j?'transform="rotate(-90 '+x+' '+(y-.16)+')"':'')+' text-anchor="middle" font-size="'+s+'" fill="#465043" stroke="#fffdf2" stroke-width=".12" paint-order="stroke">'+num(dist,2)+'</text>';}).join('');}).join('')+'</g>';}
function rawPlanPointP43(e){const svg=$('#lpSvg',modal),m=svg?.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());}
function snapGeometryP43(){const vertices=[],edges=[];function chain(pts,closed){if(!pts?.length)return;vertices.push(...pts);for(let i=1;i<pts.length;i++)edges.push([pts[i-1],pts[i]]);if(closed&&pts.length>2)edges.push([pts.at(-1),pts[0]]);}chain(doc.site.boundary||rectBoundary(doc.site.width,doc.site.height),true);for(const b of [doc.house,...doc.buildings]){vertices.push({x:b.x,y:b.y});chain(buildingCornersP43(b),true);}for(const o of doc.objects){if(o.autoFill||hiddenPlanLayers.has(o.type))continue;if(o.points?.length){chain(o.points,!['pavers','strip'].includes(o.type)&&o.geometry!=='strip');if(o.type==='pavers')for(const seg of pavingSegments(o))chain(seg.polygon,true);}else if(Number.isFinite(o.x)&&Number.isFinite(o.y))vertices.push({x:o.x,y:o.y});}for(const f of fenceListP55())chain(f.points,false);for(const o of engineeringExtras())vertices.push({x:o.x,y:o.y});for(const o of doc.utilityRoutes||[])chain(o.points,false);return {vertices,edges};}

function levelOverlay(full){if(!full&&hiddenPlanLayers.has('elevations'))return '';const fs=planFontSize();return '<g pointer-events="none">'+(doc.elevationMarks||[]).map(o=>'<g transform="translate('+o.x+' '+o.y+')" stroke="#594937" stroke-width=".065"><circle r=".15" fill="#fff4db"/><path d="M-.24 0H.24M0 -.24V.24M.18 -.18L.55 -.53H1.45" fill="none"/><text x=".58" y="-.64" fill="#493b2b" stroke="#fff8e8" stroke-width=".12" paint-order="stroke" font-size="'+Math.max(.26,fs*.6)+'">'+(o.z>=0?'+':'')+num(o.z,2)+'</text></g>').join('')+'</g>';}
function plantingRows(){const result=new Map();for(const o of doc.objects){const e=byId(o.catalogId);if(!e||!['trees','shrubs'].includes(e.group))continue;const age=o[e.id==='thuja-smaragd'?'thuja':e.id]?.age??'';const h=num(o.height,2),d=num(o.diameter,2),key=[e.id,age,h,d].join('|');const row=result.get(key)||{name:e.name,age,h,d,n:0,group:e.group};row.n++;result.set(key,row);}return [...result.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru'));}
function openPlantSchedule(){const rows=plantingRows();let panel=$('#lpPlantSchedule',modal);if(!panel){panel=document.createElement('section');panel.id='lpPlantSchedule';modal.append(panel);}panel.hidden=false;panel.innerHTML='<div class="lp-schedule-card"><header><strong>Посадочная ведомость</strong><button type="button" id="lpPlantClose">×</button></header><p>'+rows.reduce((n,r)=>n+r.n,0)+' растений · '+rows.length+' позиций</p><div class="lp-schedule-scroll"><table><thead><tr><th>Растение</th><th>Возраст, лет</th><th>Высота, м</th><th>Крона, м</th><th>Шт.</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+esc(r.age||'—')+'</td><td>'+r.h+'</td><td>'+r.d+'</td><td>'+r.n+'</td></tr>').join('')+'</tbody></table></div><footer><button type="button" id="lpPlantCSV">Экспорт CSV</button></footer></div>';}
function anchorPoint(p){const a=p.anchor;if(!a)return p;const o=a==='house'?doc.house:a.startsWith('building:')?doc.buildings.find(b=>b.id===a.slice(9)):doc.objects.find(b=>b.id===a.slice(7));return o&&Number.isFinite(o.x)&&Number.isFinite(o.y)?{x:o.x,y:o.y}:p;}
function dimGeometry(o){const linked=o.setback&&setbackLine(parcel(),doc.house,o.setback.side,o.setback.wall);const [a,b]=linked?.points||o.points.map(anchorPoint),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),nx=len?-dy/len:0,ny=len?dx/len:0,k=o.offset??.6;return {a,b,len,c:{x:a.x+nx*k,y:a.y+ny*k},d:{x:b.x+nx*k,y:b.y+ny*k},nx,ny};}
function savedDimensions(full){if(!full&&hiddenPlanLayers.has('dimensions'))return '';const fs=planFontSize();return '<g pointer-events="none">'+(doc.planDimensions||[]).map(o=>{const {a,b,c,d,len,nx,ny}=dimGeometry(o),col=o.id===activeDimension&&!full?'#98672b':'#3e463c',tick=Math.max(.10,fs*.18);return '<g stroke="'+col+'" stroke-width=".065" fill="none"><path d="'+dline([a,c])+' '+dline([b,d])+' '+dline([c,d])+'"/>'+[c,d].map(t=>'<path d="'+dline([{x:t.x-nx*tick-.07,y:t.y-ny*tick-.07},{x:t.x+nx*tick+.07,y:t.y+ny*tick+.07}])+'"/>').join('')+'<text x="'+((c.x+d.x)/2)+'" y="'+((c.y+d.y)/2-.16)+'" text-anchor="middle" fill="'+col+'" stroke="#fff8e8" stroke-width=".13" paint-order="stroke" font-size="'+Math.max(.25,fs*.62)+'">'+num(len,2)+' м</text></g>';}).join('')+'</g>';}
function activeRoute(){return (doc.utilityRoutes||[]).find(o=>o.id===activeUtility);}
function refreshRouteEditor(){const el=$('#lpRouteEditor',modal),o=activeRoute();if(!el)return;el.hidden=!o||mode!=='utility';if(!o)return;el.innerHTML='<div class="lp-route-meta"><label>Тип сети <select data-route-field="type">'+Object.entries(UTILITY_TYPES).map(([id,v])=>'<option value="'+id+'" '+(id===o.type?'selected':'')+'>'+esc(v[0])+'</option>').join('')+'</select></label><label>Глубина, м <input type="number" data-route-field="depth" min="0" max="50" step=".05" value="'+(o.depth??'')+'"></label><b>'+num(lineLength(o.points),2)+' м</b></div><div class="lp-route-vertices">'+o.points.map((v,i)=>'<div><small>'+String(i+1).padStart(2,'0')+'</small><input aria-label="X точки '+(i+1)+'" type="number" data-route-vertex="'+i+'" data-axis="x" step=".01" value="'+num(v.x,2)+'"><input aria-label="Y точки '+(i+1)+'" type="number" data-route-vertex="'+i+'" data-axis="y" step=".01" value="'+num(v.y,2)+'"><button type="button" data-route-remove="'+i+'" '+(o.points.length<=2?'disabled':'')+' aria-label="Удалить точку">×</button></div>').join('')+'</div><button type="button" id="lpRouteExtend">Продолжить трассу</button><button type="button" id="lpRouteDeselect">Новая трасса</button>';}

function engineeringExtras(){return (readClearExtras()?.items||[]).filter(x=>ENGINEERING_POINTS[x.type]&&Number.isFinite(x.x)&&Number.isFinite(x.y));}
function utilityOverlay(full,finished){const fs=planFontSize(),out=[];const networks=engineeringVisible&&(full||!hiddenPlanLayers.has('engineering'));
 if(networks)for(const o of doc.utilityRoutes||[]){const c=UTILITY_TYPES[o.type];if(!c)continue;out.push('<path d="'+dline(o.points)+'" fill="none" stroke="'+c[1]+'" stroke-width="'+Math.max(o.id===activeUtility&&!full?.20:.09,fs*.12)+'" stroke-dasharray=".45 .24" stroke-linejoin="round" pointer-events="none"/>');for(const pt of o.points)out.push('<circle cx="'+pt.x+'" cy="'+pt.y+'" r=".10" fill="'+c[1]+'" pointer-events="none"/>');}
 if(networks)for(const o of engineeringExtras()){const spec=ENGINEERING_POINTS[o.type],r=Math.max(.23,Number(o.width||spec[2])/2);out.push('<g pointer-events="none"><circle cx="'+o.x+'" cy="'+o.y+'" r="'+r+'" fill="#f1e9d6" stroke="#695940" stroke-width=".10"/><text x="'+o.x+'" y="'+o.y+'" text-anchor="middle" dominant-baseline="central" font-size="'+Math.max(.25,fs*.52)+'" fill="#463926" font-weight="700">'+spec[1]+'</text></g>');}
 if(!full&&!finished&&mode==='utility'&&points.length){out.push('<path d="'+dline(points)+'" fill="none" stroke="'+UTILITY_TYPES[utilityType][1]+'" stroke-width=".17" stroke-dasharray=".35 .2" pointer-events="none"/>');for(const pt of points)out.push('<circle cx="'+pt.x+'" cy="'+pt.y+'" r=".16" fill="#f3dfb7" stroke="#554c3a" stroke-width=".06" pointer-events="none"/>');}
 if(!full&&!finished&&(mode==='measure'||measurement)){const pts=measurement||points;if(pts.length){out.push('<g pointer-events="none" stroke="#403b31" fill="#fff3d6" stroke-width=".08">');for(const pt of pts)out.push('<circle cx="'+pt.x+'" cy="'+pt.y+'" r=".15"/>');if(pts.length>1){const [a,b]=pts;out.push('<path d="'+dline(pts)+'" stroke="#fff3d6" stroke-width=".16"/><path d="'+dline(pts)+'" stroke-dasharray=".25 .12" fill="none"/><text x="'+((a.x+b.x)/2)+'" y="'+((a.y+b.y)/2-.25)+'" text-anchor="middle" font-size="'+Math.max(.35,fs*.85)+'" fill="#342c22" stroke="#fff3d6" stroke-width=".12" paint-order="stroke">'+num(lineLength(pts),2)+' м</text>');}out.push('</g>');}}
 return '<g id="lpEngineeringOverlay">'+out.join('')+'</g>'+savedDimensions(full)+levelOverlay(full)+automaticChainsP43(full);}
function syncEngineeringPanel(){const panel=$('#lpEngineeringPanel',modal);if(!panel)return;panel.hidden=!['utility','engineering','measure','level'].includes(mode);const desc=$('#lpEngineeringStatus',panel);if(desc)desc.textContent=mode==='measure'?(measurement?'Расстояние '+num(lineLength(measurement),2)+' м':'Укажите две точки'):mode==='utility'?'Трасса · '+num(lineLength(points),2)+' м · '+points.length+' точек':'Выберите тип и нажмите на план';const select=$('#lpUtilityList',panel);if(select){select.innerHTML='<option value="">Выбрать трассу</option>'+(doc.utilityRoutes||[]).map(o=>'<option value="'+esc(o.id)+'">'+esc(UTILITY_TYPES[o.type]?.[0])+' · '+num(lineLength(o.points),1)+' м</option>').join('');select.value=activeUtility;}const finish=$('#lpUtilityFinish',panel);if(finish)finish.disabled=mode!=='utility'||points.length<2;panel.dataset.mode=mode;const dm=$('#lpDimensionSave',panel);if(dm)dm.disabled=!measurement;const ds=$('#lpDimensionList',panel);if(ds){ds.innerHTML='<option value="">Размерные линии</option>'+(doc.planDimensions||[]).map(o=>'<option value="'+esc(o.id)+'">'+num(dimGeometry(o).len,2)+' м</option>').join('');ds.value=activeDimension;}refreshRouteEditor();const ls=$('#lpLevelList',panel);if(ls){ls.innerHTML='<option value="">Высотные отметки</option>'+(doc.elevationMarks||[]).map(o=>'<option value="'+esc(o.id)+'">'+(o.z>=0?'+':'')+num(o.z,2)+' · '+esc(o.label||'точка')+'</option>').join('');ls.value=activeLevel;}if(mode==='level'&&desc)desc.textContent='Высота относительно нуля проекта · м';}
function beginEngineering(next){measurement=null;setMode(next);syncEngineeringPanel();say(next==='measure'?'Выберите две точки для измерения.':next==='utility'?'Укажите точки трассы; затем нажмите «Сохранить трассу».':'Выберите инженерный объект и его положение на плане.');}

const CLEAR_GROUPS=[['pavers','Дорожки'],['lawns','Газоны'],['trees','Деревья'],['shrubs','Кустарники'],['lights','Светильники'],['boulders','Камни'],['fills','Отсыпки'],['ponds','Водоёмы'],['pools','Бассейны'],['buildings','Дополнительные постройки'],['extra3d','Дополнительные 3D-объекты'],['utilityRoutes','Инженерные трассы'],['planDimensions','Размерные линии'],['elevationMarks','Высотные отметки']];
const CLEAR_DEFAULT=new Set(['trees','shrubs','lights','boulders','fills','ponds']);
let clearReturnFocus=null,clearInert=[];
const PLAN_LAYERS=[['trees','Деревья'],['shrubs','Кусты'],['pavers','Дорожки'],['fills','Отсыпки'],['lawns','Газоны'],['ponds','Водоёмы'],['pools','Бассейны'],['boulders','Камни'],['lights','Свет'],['engineering','Коммуникации'],['dimensions','Размерные линии'],['elevations','Высотные отметки']];
 const siteKey=()=>`forma-landscape-masterplan-v1-${pid}`;
 const styleKey=()=>`forma-landscape-presentation-mode-${pid}`;
 function readPresentationMode(){
  try{const v=localStorage.getItem(styleKey());return ['presentation','planting','technical'].includes(v)?v:'presentation'}
  catch{return 'presentation'}
 }
 const activeProject=()=>{if(new URLSearchParams(location.search).get('project')==='cedar-garden')return 'cedar-garden';try{return JSON.parse(localStorage.getItem('domrender_mvp_projects_v1')||'{}').activeId||'landscape'}catch{return 'landscape'}};
 function save(){try{localStorage.setItem(siteKey(),JSON.stringify(doc));return true}catch{say('Не удалось сохранить проект локально. Экспортируйте JSON.');return false;}}
 function say(str){if(!modal)return;const el=$('#lpStatus',modal);if(el)el.textContent=str;const mobile=$('#lpMobileStatusP42',modal);if(mobile)mobile.textContent=str;}
 const extraKey=()=> 'forma-landscape-3d-extra-v1-'+pid;
 function readClearExtras(){try{const raw=localStorage.getItem(extraKey());const items=JSON.parse(raw||'[]');return Array.isArray(items)?{raw,items}:null;}catch{return null;}}
 let fenceIdP55=null,fenceSideP55=0,fenceStyleP55='louver';
 const fenceListP55=()=> (readClearExtras()?.items||[]).filter(o=>o.type==='fence'&&Array.isArray(o.points)&&o.points.length>=2&&o.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
 const selectedFenceP55=()=>fenceListP55().find(o=>o.id===fenceIdP55);
 function writeFenceP55(next,remove=false){const snapshot=readClearExtras();if(!snapshot){say('Не удалось прочитать 3D-объекты.');return false;}if(!remove){const error=validateFenceOpenings(next);if(error){draw();say(error);return false;}}const items=snapshot.items.filter(o=>o.id!==next.id);if(!remove)items.push(next);try{localStorage.setItem(extraKey(),JSON.stringify(items));checkpoint(snapshot);save();return true;}catch{say('Не удалось сохранить ограждение.');return false;}}
 function beginFenceP55(perimeter=false){lineP56.clear();fenceIdP55=null;selected=null;points=[];if(perimeter){const existing=fenceListP55().find(o=>o.perimeter);if(existing){fenceIdP55=existing.id;fenceSideP55=0;mode='select';draw();showSelectedP54();return;}const pts=perimeterPoints(doc.site);if(pts.length<4)return;const f=normalizeFence({sideStyles:Object.fromEntries(pts.slice(1).map((_,i)=>[i,fenceStyleP55]))}),o={id:uid(),type:'fence',perimeter:true,points:pts,x:pts[0].x,y:pts[0].y,rotation:0,fence:f};if(writeFenceP55(o)){fenceIdP55=o.id;fenceSideP55=0;mode='select';draw();showSelectedP54();say('Забор по периметру установлен. Выберите сторону для ворот и калитки.');}return;}setMode('fence');if(!mobilePlan())showSelectedP54();say('Поставьте минимум две точки забора и нажмите «Завершить забор».');}
 function finishFenceP55(){if(points.length<2)return;const pts=points.map(p=>({...p}));if(pts.slice(1).some((p,i)=>Math.hypot(p.x-pts[i].x,p.y-pts[i].y)<.3)){say('Каждый участок должен быть не короче 0,3 м.');return;}const o={id:uid(),type:'fence',points:pts,x:pts[0].x,y:pts[0].y,rotation:0,fence:normalizeFence({sideStyles:Object.fromEntries(pts.slice(1).map((_,i)=>[i,fenceStyleP55]))})};if(writeFenceP55(o)){fenceIdP55=o.id;fenceSideP55=0;points=[];mode='select';draw();showSelectedP54();say('Забор сохранён в 2D и 3D.');}}
 function restoreClearExtras(raw){if(raw===null)localStorage.removeItem(extraKey());else localStorage.setItem(extraKey(),raw);}
 function checkpoint(extraSnapshot){photoVisible=false;undo.push(JSON.stringify(extraSnapshot?{clearHistory:true,project:doc,extraRaw:extraSnapshot.raw}:doc));if(undo.length>40)undo.shift();redo=[]}
 function reverse(which){
  cancelPathStroke();cancelCornerStroke();if(mode==='corner')mode='select';
  const from=which==='undo'?undo:redo,to=which==='undo'?redo:undo;if(!from.length)return;
  const state=JSON.parse(from.at(-1));
  if(state.clearHistory===true){const extras=readClearExtras();if(!extras){say('Не удалось прочитать дополнительные 3D-объекты. Отмена не выполнена.');return}try{restoreClearExtras(state.extraRaw)}catch{say('Не удалось восстановить дополнительные 3D-объекты.');return}to.push(JSON.stringify({clearHistory:true,project:doc,extraRaw:extras.raw}));doc=normalizeProject(state.project);}
  else{to.push(JSON.stringify(doc));doc=normalizeProject(state);}
  placement=null;from.pop();lineP56.clear();mode='select';photoVisible=false;selected=null;fenceIdP55=null;points=[];pathDraftSource=null;save();draw();say('Восстановлена версия схемы.');
 }
 const metric=(p)=>num(p.x,3)+','+num(p.y,3),poly=arr=>arr.map(metric).join(' '),dline=arr=>arr.map((p,i)=>(i?'L':'M')+metric(p)).join(' ');
 const itemCatalog=()=>byId(chosen);
 function selectedColor(){return byId(chosen)?.color||'#8eaa85'}
 function cameraBox(){
  const w=doc.site.width,h=doc.site.height,z=clamp(viewScale,1,8),vw=w/z,vh=h/z;
  const marginX=vw*.12,marginY=vh*.12,cx=clamp(viewCentre?.x??w/2,vw/2-marginX,w-vw/2+marginX),cy=clamp(viewCentre?.y??h/2,vh/2-marginY,h-vh/2+marginY);
  return {x:cx-vw/2,y:cy-vh/2,width:vw,height:vh};
 }
 function applyCameraBox(){const svg=$('#lpSvg',modal);if(!svg)return;const b=cameraBox();svg.setAttribute('viewBox',[b.x,b.y,b.width,b.height].join(' '));const hud=$('#lpZoomValue',modal);if(hud)hud.textContent=Math.round(viewScale*100)+'%';}
 function zoomTo(scale,centre){
  viewScale=clamp(scale,1,8);
  if(centre)viewCentre={x:clamp(centre.x,0,doc.site.width),y:clamp(centre.y,0,doc.site.height)};
  if(viewScale===1)viewCentre=null;
  applyCameraBox();
  const labels=$('#lpPlanCallouts',modal);
  if(labels)labels.outerHTML=planDimensions(doc.site.boundary||rectBoundary(doc.site.width,doc.site.height),planFontSize(),false);
 }
 function focusObject(){
  const obj=selected==='house'?doc.house:selected?.startsWith('building:')?doc.buildings.find(b=>b.id===selected.slice(9)):doc.objects.find(x=>x.id===selected);
  if(!obj){say('Сначала выберите растение, камень или постройку. Затем нажмите «К объекту».');return}
  const points=obj.points,c=points?.length?{x:points.reduce((n,p)=>n+p.x,0)/points.length,y:points.reduce((n,p)=>n+p.y,0)/points.length}:{x:obj.x,y:obj.y};
  zoomTo(Math.max(2.5,viewScale),c);
  say('Приближено к выбранному объекту · '+Math.round(viewScale*100)+'%. Размеры участка не изменены.');
 }

 function sunSettings(){
  const a=doc.atmosphere||{},t={morning:[105,26],day:[182,62],evening:[258,6],'blue-hour':[258,0],night:[0,0]}[a.time]||[182,62],w={sunny:1,overcast:.17,'after-rain':.64,rain:.08,fog:.035,snow:.14};
  return {az:t[0],el:t[1],strength:(w[a.weather]??1)*(t[1]>0?1:0),season:a.season||'summer',time:a.time||'day',weather:a.weather||'sunny'};
 }
 function treeShadow(item,entry,d,treeIcon=iconURL){
  const sun=sunSettings();if(!sun.el||sun.strength<.01)return '';
  const height=clamp(Number(item.height)||(TREE_HEIGHT_M[entry.id]||12),.15,40);
  const physical=height/Math.tan(sun.el*Math.PI/180);
  const offset=Math.min(physical,Math.max(.16,Math.min(d*.32,1.6)));
  const a=(sun.az+(doc.north||0))*Math.PI/180;
  const dx=-Math.sin(a)*offset,dy=Math.cos(a)*offset;
  return '<image href="'+treeIcon(entry)+'" x="'+(item.x-d/2+dx)+'" y="'+(item.y-d/2+dy)+'" width="'+d+'" height="'+d+'" filter="url(#lpTreeCastShadow)" opacity="'+(.48*sun.strength).toFixed(3)+'" pointer-events="none"/>'
   +'<path d="M'+item.x+' '+item.y+'l'+dx+' '+dy+'" fill="none" stroke="#122216" stroke-width="'+Math.min(d*.12,.45)+'" stroke-linecap="round" opacity="'+(.2*sun.strength).toFixed(3)+'" pointer-events="none"/>'
   +'<ellipse cx="'+item.x+'" cy="'+item.y+'" rx="'+(d*.22)+'" ry="'+(d*.17)+'" fill="#122216" opacity="'+(.085*sun.strength).toFixed(3)+'" pointer-events="none"/>';
 }
 function foliageTone(entry){
  const v=sunSettings(),evergreen=['pine','spruce'].includes(entry.id);
  if(v.season==='winter')return evergreen?'saturate(.78) brightness(.95)':'saturate(.18) brightness(1.20) opacity(.70)';
  if(v.season==='autumn')return evergreen?'saturate(.95)':'sepia(.62) saturate(1.4) hue-rotate(-15deg)';
  return v.season==='spring'?'saturate(1.1) brightness(1.04)':'none';
 }
 function atmosphereOverlay(){
  const v=sunSettings(),t={morning:['#f6dab1',.065],day:['#fff',0],evening:['#eca75e',.12],'blue-hour':['#557bb5',.27],night:['#102c48',.44]}[v.time],s={spring:['#d4ecc7',.025],summer:['#fff',0],autumn:['#ce995c',.065],winter:['#d8eefa',.13]}[v.season],w={sunny:['#fff',0],overcast:['#91a8b7',.09],'after-rain':['#9cbab2',.08],rain:['#64809b',.21],fog:['#e1e2df',.22],snow:['#e1e9f4',.18]}[v.weather];
  return [t,s,w].filter(x=>x&&x[1]>.005).map(([color,opacity])=>'<rect width="'+doc.site.width+'" height="'+doc.site.height+'" fill="'+color+'" opacity="'+opacity+'" pointer-events="none"/>').join('');
 }
 function planLabelPoint(item,group){
  const pts=item.points;
  if(group==='pavers'||item.geometry==='strip'){
   const segments=pts.slice(1).map((p,i)=>({a:pts[i],b:p,length:Math.hypot(p.x-pts[i].x,p.y-pts[i].y)}));
   const segment=segments.reduce((best,next)=>!best||next.length>best.length?next:best,null);
   return segment?{x:(segment.a.x+segment.b.x)/2,y:(segment.a.y+segment.b.y)/2}:null;
  }
  const centre=pts.reduce((p,q)=>({x:p.x+q.x/pts.length,y:p.y+q.y/pts.length}),{x:0,y:0});
  // A concave bed can have its mean outside its contour; search interior scan lines.
  const inside=p=>isInside(p,pts)&&!item.holes?.some(hole=>isInside(p,hole));
  if(inside(centre))return centre;
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
  const x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);
  for(const row of [.5,.25,.75,.125,.875])for(const col of [.5,.25,.75,.125,.875]){
   const candidate={x:x0+(x1-x0)*col,y:y0+(y1-y0)*row};
   if(inside(candidate))return candidate;
  }
  return null;
 }
 const planFontSize=()=>Math.max(.4,Math.min(doc.site.width,doc.site.height)*.027);
 function planDimensions(bound,fs,full){
  const view=full?{x:0,y:0,width:doc.site.width,height:doc.site.height}:cameraBox();
  const canvas=!full&&$('#lpMap',modal),toolbar=canvas&&$('.lp-zoom-tools',modal);
  const pixels=canvas?Math.min(canvas.clientWidth/view.width,canvas.clientHeight/view.height):0;
  const size=pixels?clamp(fs*.68,11/pixels,14/pixels):fs*.68;
  const boxes=[];
  if(toolbar&&pixels){
   const frame=canvas.getBoundingClientRect(),hud=toolbar.getBoundingClientRect();
   const left=frame.left+(frame.width-view.width*pixels)/2,top=frame.top+(frame.height-view.height*pixels)/2;
   boxes.push({x:view.x+(hud.left+hud.width/2-left)/pixels,
    y:view.y+(hud.top+hud.height/2-top)/pixels,width:hud.width/pixels,height:hud.height/pixels});
  }
  const dimText=(anchorX,anchorY,value,details=value,itemId=null)=>{
   if(anchorX<view.x||anchorX>view.x+view.width||anchorY<view.y||anchorY>view.y+view.height){
    if(itemId||(!full&&viewScale>1))return '';
   }
   const lines=Array.isArray(value)?value:[value];
   const compact=typeof value==='string'&&itemId;
   const width=compact?(value.length*.62+.55)*size:Math.max(...lines.map(line=>[...line].length))*size*.68+size;
   const height=(lines.length*1.22+.48)*size,gap=size*.22;
   if(width+2*gap>view.width||height+2*gap>view.height)return '';
   const stepX=Math.min(width+gap*1.25,size*4),stepY=height+gap*1.25;
   for(let ring=0;ring<=4;ring++)for(let row=-ring;row<=ring;row++)for(let col=-ring;col<=ring;col++){
    if(Math.max(Math.abs(row),Math.abs(col))!==ring)continue;
    const x=clamp(anchorX+col*stepX,view.x+width/2+gap,view.x+view.width-width/2-gap);
    const y=clamp(anchorY+row*stepY,view.y+height/2+gap,view.y+view.height-height/2-gap);
    if(boxes.some(b=>Math.abs(x-b.x)<(width+b.width)/2+gap&&Math.abs(y-b.y)<(height+b.height)/2+gap))continue;
    boxes.push({x,y,width,height});
    const guide=Math.abs(anchorX-x)>width/2||Math.abs(anchorY-y)>height/2
     ?`<path d="M${anchorX} ${anchorY}L${x} ${y}" fill="none" stroke="#66756b" stroke-width="${size*.085}"/>`:'';
    const hit=itemId&&!full&&mode==='select'?` data-object="${esc(itemId)}" pointer-events="all" style="cursor:pointer"`:'';
    return guide+`<g${hit}><title>${esc([details].flat().join(' · '))}</title><rect x="${x-width/2}" y="${y-height/2}" width="${width}" height="${height}" rx="${size*.22}" fill="#fffdf7" stroke="#938f7d" stroke-width="${size*.07}"/>`+
     lines.map((line,i)=>`<text x="${x}" y="${y+(i-(lines.length-1)/2)*size*1.22}" text-anchor="middle" dominant-baseline="central" fill="#27352c" style="font:${size}px Arial,sans-serif;letter-spacing:normal;word-spacing:normal;stroke:none">${esc(line)}</text>`).join('')+'</g>';
   }
   return '';
  };
  const metricValue=value=>num(value).replace('.',',');
  const measure=(a,b,caption,offset=fs*.46)=>{
   const length=Math.hypot(b.x-a.x,b.y-a.y);if(length<.03)return '';
   const dx=(b.y-a.y)*offset/length,dy=(a.x-b.x)*offset/length;
   return `<path d="M${a.x} ${a.y}l${dx*1.25} ${dy*1.25}M${b.x} ${b.y}l${dx*1.25} ${dy*1.25}M${a.x+dx} ${a.y+dy}L${b.x+dx} ${b.y+dy}" fill="none" stroke="#555f52" stroke-width=".055"/>`+
    dimText((a.x+b.x)/2+dx,(a.y+b.y)/2+dy,caption||metricValue(length)+' м');
  };
  const points=polygonArea(bound)>0&&bound.reduce((sum,p,i)=>{const q=bound[(i+1)%bound.length];return sum+p.x*q.y-q.x*p.y},0)>0?[...bound].reverse():bound;
  let content=showDimensions?points.map((p,i)=>measure(p,points[(i+1)%points.length])).join(''):'';
  if(showDimensions)for(const b of [doc.house,...doc.buildings]){
   const x=b.width/2,y=b.height/2;
   const radians=b.rotation*Math.PI/180;
   const point=(u,v)=>({x:b.x+u*Math.cos(radians)-v*Math.sin(radians),y:b.y+u*Math.sin(radians)+v*Math.cos(radians)});
   content+=measure(point(x,-y),point(-x,-y),metricValue(b.width)+' м',-fs*.55)+
    measure(point(x,y),point(x,-y),metricValue(b.height)+' м',-fs*.55);
  }
  const objects=[...doc.objects.entries()];
  if(selected){const index=objects.findIndex(([,item])=>item.id===selected);if(index>0)objects.unshift(...objects.splice(index,1));}
  for(const [index,item] of objects){
   const entry=byId(item.catalogId);if(!entry||(!full&&hiddenPlanLayers.has(entry.group)))continue;
   const name=(index+1)+'. '+entry.name;
   const labelAt=(p,values)=>{
    const details=showDimensions?[name,...values]:[name];
    const compact=String(index+1);
    const detailed=item.id===selected||full;
    return (detailed?dimText(p.x,p.y,details,details,item.id):'')||dimText(p.x,p.y,compact,details,item.id);
   };
   if(item.points?.length){
    const p=planLabelPoint(item,entry.group);if(!p)continue;
    const values=entry.group==='pavers'||item.geometry==='strip'
     ?['Длина '+metricValue(lineLength(item.points))+' м','Ширина '+metricValue(item.width)+' м']
     :['Площадь '+metricValue(areaFor(doc,item))+' м²'];
    content+=labelAt(p,values);
   }else{
    const lines=[];
    if(Number(item.diameter)>0)lines.push((['trees','shrubs'].includes(entry.group)?'Крона ':'Диаметр ')+metricValue(item.diameter)+' м');
    if(Number(item.height)>0)lines.push('Высота '+metricValue(item.height)+' м');
    content+=labelAt(item,lines);
   }
  }
  return '<g id="lpPlanCallouts" font-family="Arial,sans-serif" pointer-events="none">'+content+'</g>';
 }
 // Local photographs verified in the bundled catalog. Tile sizes describe the
 // full photo repeat in metres (not the size of a single paving stone).
 const PAVING_PHOTO_REPEAT=Object.freeze({'concrete-pavers':2.4,'granite-setts':1.8,'clinker-herringbone':1.55,'slate-pavers':1.8,'radial-setts':1.65,'grass-grid':1.8});
 let selectedSegmentIndex=0;
 function segmentIndex(obj){return Math.max(0,Math.min((obj?.points?.length||2)-2,selectedSegmentIndex));}
 function segmentSettings(obj){return normalizePavingSegments(obj)[segmentIndex(obj)];}
 function setSegmentSettings(obj,values){const parts=normalizePavingSegments(obj),i=segmentIndex(obj);if(parts[i])parts[i]={...parts[i],...values};obj.segments=parts;}
 let cornerRadius=1.5,cornerStrength=.65,cornerAction='smooth',cornerStroke=null,cornerCursor=null;
 function cornerControls(){
  return '<div class="lp-corner-actions"><button type="button" data-corner-brush="smooth" aria-pressed="'+(mode==='corner'&&cornerAction==='smooth')+'">Скруглить</button><button type="button" data-corner-brush="restore" aria-pressed="'+(mode==='corner'&&cornerAction==='restore')+'">Восстановить</button></div><div class="lp-corner-settings"><label>Радиус <output data-corner-radius-value>'+num(cornerRadius,1)+' м</output><input type="range" data-corner-radius min=".2" max="5" step=".1" value="'+cornerRadius+'"></label><label>Сила <output data-corner-strength-value>'+Math.round(cornerStrength*100)+'%</output><input type="range" data-corner-strength min="10" max="100" step="5" value="'+Math.round(cornerStrength*100)+'"></label></div>';
 }
 function cancelCornerStroke(){
  if(cornerStroke){const obj=doc.objects.find(o=>o.id===cornerStroke.id);if(obj)obj.cornerRounds=cornerStroke.before;cornerStroke=null;}
  cornerCursor=null;
 }
 function startCornerTool(action){
  if(!['select','corner'].includes(mode))return;
  const obj=selectedPlanObject();if(obj?.type!=='pavers')return;
  if(obj.points.length<3){say('Для скругления нужен поворот дорожки. Торцы всегда прямые.');return}
  cancelCornerStroke();cornerAction=action;mode='corner';photoVisible=false;draw();say('Проведите кистью по нужному повороту. Торцы остаются прямыми.');
 }
 function updateCornerCursor(p){
  cornerCursor=p;const el=$('#lpCornerCursor',modal);if(el){el.setAttribute('cx',p.x);el.setAttribute('cy',p.y);el.setAttribute('r',cornerRadius);el.setAttribute('visibility','visible');}
 }
 function stampCorner(p,previous=p){
  const obj=selectedPlanObject();if(!cornerStroke||obj?.id!==cornerStroke.id)return;
  let changed=false;const dx=p.x-previous.x,dy=p.y-previous.y,d2=dx*dx+dy*dy;
  for(let i=1;i<obj.points.length-1;i++){
   if(cornerStroke.touched.has(i)||![segmentIndex(obj),segmentIndex(obj)+1].includes(i))continue;
   const v=obj.points[i],t=d2?clamp(((v.x-previous.x)*dx+(v.y-previous.y)*dy)/d2,0,1):0;
   const distance=Math.hypot(v.x-previous.x-dx*t,v.y-previous.y-dy*t);
   if(distance>cornerRadius+(segmentSettings(obj)?.width||obj.width)/2)continue;
   const a=obj.points[i-1],b=obj.points[i+1],la=Math.hypot(a.x-v.x,a.y-v.y),lb=Math.hypot(b.x-v.x,b.y-v.y);
   if(la<.05||lb<.05||Math.abs((a.x-v.x)*(b.y-v.y)-(a.y-v.y)*(b.x-v.x))/(la*lb)<.015)continue;
   const before=obj.cornerRounds[i]||0,limit=Math.min(5,la*.45,lb*.45);
   const amount=cornerRadius*cornerStrength;
   const next=cornerAction==='restore'?Math.max(0,before-amount):Math.max(before,Math.min(limit,before+amount));
   cornerStroke.touched.add(i);if(Math.abs(next-before)>.001){obj.cornerRounds[i]=next;changed=true;cornerStroke.changed=true;}
  }
  if(changed)drawMapBrush();updateCornerCursor(p);
 }
 function finishCornerStroke(cancel=false){
  const stroke=cornerStroke;if(!stroke)return;const obj=doc.objects.find(o=>o.id===stroke.id);cornerStroke=null;cornerCursor=null;
  if(obj){const next=obj.cornerRounds;obj.cornerRounds=stroke.before;if(!cancel&&stroke.changed){checkpoint();obj.cornerRounds=next;save();say('Форма углов сохранена. Торцы не изменены.');}}
  draw();
 }
 const pavingPhoto=entry=>'./assets/landscape-photo/'+entry.id+'.jpg?v=paving-plan-P19';
 const MODULE_P47={'concrete-pavers':.6,'granite-setts':.1,'grass-grid':.4};
 let draftModuleP47=0,fillToolP48='strip',fillGestureP48=null,fillWidthP48=1.2,waterToolP49='circle',materialsOpenP49=false;
 function chooseWaterP49(v){if(!['circle','square','rectangle','area'].includes(v))return;waterToolP49=v;if(itemCatalog()?.group!=='ponds'){category='ponds';chosen=CATALOG.find(x=>x.group==='ponds').id;}setMode(v==='area'?'area':'fillshape');if(v==='area'){areaTool='polygon';draw();}}
 function waterCardR372(k){
 const shapes={'natural':'M40 73C31 50 54 29 91 30S137 18 165 36S211 44 209 70S188 112 157 108S113 120 89 105S47 104 40 73Z','formal-pond':'M42 35Q42 29 49 29H202Q209 29 209 36V109Q209 116 202 116H49Q42 116 42 109Z','bio-pond':'M31 79C21 50 60 33 86 39C111 45 119 20 153 30S210 43 216 69S196 110 169 104S140 120 111 110S40 115 31 79Z','river-procedural':'M-15 22C54 8 72 76 127 68S192 20 265 35L265 78C192 62 178 112 126 111S62 49 -15 66Z','lake-procedural':'M15 67C12 32 59 9 93 20S139 8 169 25S230 38 232 75S196 128 159 122S102 139 66 118S21 109 15 67Z','sea-procedural':'M-10 64C42 43 85 74 130 46S210 16 260 31V150H-10Z','pool-fixed':'M43 36H207V113H43Z','pool-frame':'M125 23A51 51 0 1 1 124.99 23Z','pool-inflatable':'M125 29A45 45 0 1 1 124.99 29Z'};
 const p=shapes[k]||shapes.natural,bio=k==='bio-pond',pool=k.startsWith('pool'),sea=k==='sea-procedural',river=k==='river-procedural',formal=k==='formal-pond';
 const waves=Array.from({length:19},(_,j)=>{let y=12+j*7.4;return '<path d="M-12 '+y+' Q45 '+(y-4)+' 86 '+y+' T170 '+y+' T256 '+(y-1)+'" fill="none" stroke="'+(j%4===0?'#d4e6df':'#a9c9c7')+'" stroke-opacity="'+(j%4===0?.43:.18)+'" stroke-width="'+(j%4===0?1.0:.6)+'"/>'}).join('');
 const stone=pool?'#d0c9b7':formal?'#b8b4a0':'#6d7b69',rim=pool?(k==='pool-inflatable'?9:5):formal?4:sea?5:river?5:6;
 const plants=bio?Array.from({length:15},(_,i)=>{const x=44+(i*31)%155,y=45+(i*19)%52;return '<circle cx="'+x+'" cy="'+y+'" r="'+(2+i%3)+'" fill="#647e5e" stroke="#a6b19a" stroke-width=".6"/>'}).join(''):'';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 145"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#48534e"/><stop offset="1" stop-color="#252f30"/></linearGradient><linearGradient id="w" x2="1" y2="1"><stop stop-color="'+(bio?'#9ab5a5':'#a1c1c5')+'"/><stop offset=".45" stop-color="'+(bio?'#608d80':'#6998a2')+'"/><stop offset="1" stop-color="'+(bio?'#375c53':'#345f70')+'"/></linearGradient><clipPath id="c"><path d="'+p+'"/></clipPath></defs><rect width="250" height="145" fill="url(#bg)"/><path d="'+p+'" stroke="#0c1719" stroke-opacity=".36" stroke-width="'+(rim+9)+'" transform="translate(0 4)" fill="none"/><path d="'+p+'" stroke="'+stone+'" stroke-width="'+rim+'" fill="url(#w)" stroke-linejoin="round"/><g clip-path="url(#c)">'+waves+plants+'</g><path d="'+p+'" fill="none" stroke="#a8c8c1" stroke-opacity=".5" stroke-width=".8"/></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

 function openPondInspectorP50(){modal.classList.remove('lp-hide-inspector');$('[data-studio-toggle="inspector"]',modal)?.setAttribute('aria-expanded','true');if(!mobilePlan())$('.lp-properties',modal).scrollTop=0;}
 function pondValidP50(pts){return fillWithinP48(pts)&&simpleContour(pts)}
 function simpleContour(pts){if(pts.length<3||pts.length>512||polygonArea(pts)<.025)return false;const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),on=(a,b,p)=>Math.abs(cross(a,b,p))<1e-8&&p.x>=Math.min(a.x,b.x)-1e-8&&p.x<=Math.max(a.x,b.x)+1e-8&&p.y>=Math.min(a.y,b.y)-1e-8&&p.y<=Math.max(a.y,b.y)+1e-8;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if(Math.hypot(a.x-b.x,a.y-b.y)<.015)return false;for(let j=i+2;j<pts.length;j++){if(i===0&&j===pts.length-1)continue;const c=pts[j],d=pts[(j+1)%pts.length];if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b))return false;}}return true;}
 function pondHandlesP50(o,max){if(o.fillShape)return '';const r=Math.min(.32,max*.012)/Math.sqrt(viewScale);let h='';for(let i=0;i<o.points.length;i++){const a=o.points[i],b=o.points[(i+1)%o.points.length],x=(a.x+b.x)/2,y=(a.y+b.y)/2;if(Math.hypot(a.x-b.x,a.y-b.y)>r*6&&o.points.length<512)h+='<g data-object="'+o.id+'" data-pond-edge="'+i+'" style="cursor:copy"><circle cx="'+x+'" cy="'+y+'" r="'+(r*.88)+'" fill="#f4ecdb" stroke="#a67944" stroke-width=".06"/><path d="M'+(x-r*.45)+' '+y+'h'+(r*.9)+'M'+x+' '+(y-r*.45)+'v'+(r*.9)+'" fill="none" stroke="#a67944" stroke-width=".06" pointer-events="none"/></g>';h+='<circle data-object="'+o.id+'" data-vertex="'+i+'" cx="'+a.x+'" cy="'+a.y+'" r="'+r+'" fill="#fff7e2" stroke="#a67944" stroke-width=".07" style="cursor:move"/>';}return h;}
 function waterContourToolsP49(o){return '<div class="lp-water-edit-p49">'+(o.fillShape?'<button type="button" data-water-contour-p49>Редактировать контур по точкам</button><small>Размеры фигуры можно менять выше. Для свободной формы включите вершины.</small>':'<label>Сторона контура<select id="lpWaterEdgeP49">'+o.points.map((v,i)=>'<option value="'+i+'">'+(i+1)+' → '+((i+1)%o.points.length+1)+'</option>').join('')+'</select></label><button type="button" data-water-add-p49>＋ Добавить точку</button><button type="button" data-water-remove-p50 '+(o.points.length<=3?'disabled':'')+'>Удалить первую точку выбранной стороны</button><small>Белые точки — вершины берега. Плюс между точками добавляет вершину.</small>')+'</div>';}

 const fillNamesP48={strip:'Линия',circle:'Круг',square:'Квадрат',rectangle:'Прямоугольник',area:'Полигон',brush:'Кисть'};
 function fillWithinP48(pts){return pts.every(p=>p.x>=0&&p.x<=doc.site.width&&p.y>=0&&p.y<=doc.site.height&&(!doc.site.boundary||isInside(p,doc.site.boundary)));}
 function chooseFillP48(v){if(!fillNamesP48[v])return;fillToolP48=v;if(itemCatalog()?.group!=='fills'){category='fills';chosen=CATALOG.find(x=>x.group==='fills').id;}setMode(v==='strip'?'strip':['circle','square','rectangle'].includes(v)?'fillshape':'area');if(v==='brush'){areaTool='brush';draw();}if(v==='area'){areaTool='polygon';draw();}}
 function syncFillBarP48(){const el=$('#lpFillBarP48',modal);if(!el)return;const water=itemCatalog()?.group==='ponds';el.hidden=!['fills','ponds'].includes(itemCatalog()?.group)||!['strip','fillshape','area'].includes(mode)||areaTool==='eraser'&&mode==='area';if(el.hidden)return;const active=mode==='strip'?'strip':mode==='fillshape'?(water?waterToolP49:fillToolP48):areaTool==='brush'?'brush':'area';el.dataset.water=String(water);el.querySelectorAll('[data-fill-p48]').forEach(b=>{b.hidden=water&&['strip','brush'].includes(b.dataset.fillP48);b.setAttribute('aria-pressed',String(b.dataset.fillP48===active));});const w=$('#lpFillWidthP48',el);w.parentElement.hidden=mode!=='strip';if(document.activeElement!==w)w.value=fillWidthP48;}
 function fillInspectorP48(o){const opts=CATALOG.filter(x=>x.group===o.type).map(x=>'<option value="'+x.id+'" '+(x.id===o.catalogId?'selected':'')+'>'+esc(x.name)+'</option>').join('');let out='<label>'+(o.type==='ponds'?'Тип водоёма':'Материал отсыпки')+'<select data-field="object.catalogId">'+opts+'</select></label>';if(o.geometry==='strip')return out+field('object.width','Ширина отсыпки · м',o.width,.4,10)+'<p>Длина '+num(lineLength(o.points),2)+' м · площадь по оси '+num(lineLength(o.points)*o.width,2)+' м²</p>';if(o.fillShape){const g=fillShapeDimensions(o);if(g)out+='<label>'+(o.fillShape==='circle'?'Диаметр':o.fillShape==='square'?'Сторона':'Ширина')+' · м<input type="number" min=".4" max="500" step=".05" data-fill-size-p48="width" value="'+num(g.width,2)+'"></label>'+(o.fillShape==='rectangle'?'<label>Длина · м<input type="number" min=".4" max="500" step=".05" data-fill-size-p48="height" value="'+num(g.height,2)+'"></label>':'')+(o.fillShape!=='circle'?'<label>Поворот · °<input type="number" step="1" data-fill-size-p48="angle" value="'+num(g.angle*180/Math.PI,1)+'"></label>':'');}return out;}

 function modularWidthP47(width,module,delta=0){const min=Math.ceil(.4/module),max=Math.floor(10/module),rows=Math.max(min,Math.min(max,Math.round(width/module)+delta));return {rows,width:Math.round(rows*module*10000)/10000};}
 function moduleControlsP47(id,width,module){const def=MODULE_P47[id];if(!def)return '<small>Для фигурной раскладки возможна подрезка.</small>';const m=module||def,r=modularWidthP47(width,m);return '<div class="lp-modular-p47"><strong>Целые ряды плитки</strong><label>Модуль со швом, м <input data-p47-module type="number" min=".05" max="2" step=".01" value="'+m+'"></label><div><button type="button" data-p47-rows="-1">−</button><button type="button" data-p47-rows="0">'+r.rows+' ряд. · '+num(r.width,2)+' м</button><button type="button" data-p47-rows="1">＋</button></div><small>Пример размера — уточните по выбранной плитке. Торцы и повороты могут требовать подрезки.</small></div>';}
 function pavingPattern(id,entry,finished=false,segment=null){
  if(segment?.rowModule&&MODULE_P47[entry.id]&&segment.rows?.length===2&&Math.abs(segment.width/segment.rowModule-Math.round(segment.width/segment.rowModule))<.001){const m=segment.rowModule,a=segment.rows[0].left,b=segment.rows[1].left,angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,L=entry.id==='concrete-pavers'?m*2:m;return '<defs><pattern id="'+id+'" patternUnits="userSpaceOnUse" width="'+L+'" height="'+m+'" patternTransform="translate('+a.x+' '+a.y+') rotate('+angle+')"><rect width="'+L+'" height="'+m+'" fill="'+entry.color+'"/><path d="M0 '+m+'V0H'+L+'" fill="none" stroke="#77766e" stroke-width=".012"/></pattern></defs>';}

  const tile=PAVING_PHOTO_REPEAT[entry.id]||1.8;
  return '<defs><pattern id="'+id+'" patternUnits="userSpaceOnUse" width="'+tile+'" height="'+tile+'"><rect width="'+tile+'" height="'+tile+'" fill="'+entry.color+'"/><image href="'+(finished?fallbackIconURL(entry):pavingPhoto(entry))+'" x="0" y="0" width="'+tile+'" height="'+tile+'" preserveAspectRatio="xMidYMid slice"/></pattern></defs>';
 }
 let highlightedMaterial='',edgeEdit=null;
 function measuredOverlay(material){
  const {regions,parcel}=regionsFromProject(measuredSurfaces(doc));
  const layers=regions.sort((a,b)=>a.rank-b.rank).map(r=>{
   const path=[r.outer,...r.holes].map(points=>dline(points)+'Z').join(' ');
   return '<path d="'+path+'" fill="'+(r.material===material?'white':'black')+'" fill-rule="evenodd"/>';
  }).join('');
  return '<g pointer-events="none"><defs><mask id="lpNetMask" maskUnits="userSpaceOnUse" x="0" y="0" width="'+doc.site.width+'" height="'+doc.site.height+'">'+layers+'</mask></defs><polygon points="'+poly(parcel)+'" fill="#ffae28" opacity=".78" mask="url(#lpNetMask)"/></g>';
 }
 let placement=null,fitRow=0;
 const parcel=()=>doc.site.boundary||rectBoundary(doc.site.width,doc.site.height);
 function beginPlacement(){
  const ring=parcel();
  const wallFor=side=>{
   const lines=[0,1,2,3].map(w=>setbackLine(ring,doc.house,side,w));
   const index=lines.findIndex((l,w)=>l?.facing&&Math.abs(l.gap-setbackLineForEnd(w))<.00001);
   function setbackLineForEnd(w){
    const box=buildingCornersP43(doc.house),l=lines[w];return l.gap+Math.abs((box[w].x-box[(w+1)%4].x)*l.n.x+(box[w].y-box[(w+1)%4].y)*l.n.y);
   }
   return index>=0?index:Math.max(0,lines.findIndex(l=>l?.facing));
  };
  const old=doc.planDimensions?.filter(d=>d.setback&&ring[d.setback.side]).slice(-2);
  fitRow=0;placement=[0,1].map((side,i)=>{
   const rule=old?.length===2?old[i].setback:{side,wall:wallFor(side)};
   return {...rule,value:Math.max(0,Number((setbackLine(ring,doc.house,rule.side,rule.wall)?.gap||0).toFixed(2)))};
  });draw();
 }
 function placementPanel(){
  if(!placement)return '<button type="button" data-fit-open>Посадить дом по двум отступам</button>';
  const result=fitHouse(parcel(),doc.house,placement);
  const select=(values,key,i)=>'<select aria-label="'+(key==='side'?'Граница':'Стена')+'" data-fit-row="'+i+'" data-fit-key="'+key+'">'+values.map((v,k)=>'<option value="'+k+'" '+(placement[i][key]===k?'selected':'')+'>'+v+'</option>').join('')+'</select>';
  return '<strong>Посадка дома · два отступа</strong>'+placement.map((r,i)=>'<div><button type="button" data-fit-pick="'+i+'" aria-pressed="'+(fitRow===i)+'">Выбрать на плане · отступ '+(i+1)+'</button>'+select(parcel().map((_,j)=>'Граница '+(j+1)),'side',i)+select([1,2,3,4].map(v=>'Стена '+v),'wall',i)+'<label>Отступ '+(i+1)+', м<input data-fit-row="'+i+'" data-fit-key="value" type="number" min="0" step=".01" value="'+(Number.isFinite(r.value)?r.value:'')+'"></label></div>').join('')+
   '<p role="status" data-fit-status>'+(result.error||'Пунктир показывает новое положение дома.')+'</p><button data-fit-apply '+(result.error?'disabled':'')+'>Применить</button> <button data-fit-cancel>Отмена</button>';
 }
 function placementOverlay(){
  const ring=parcel(),fit=fitHouse(ring,doc.house,placement),box=buildingCornersP43(fit.house||doc.house);
  const labels=(points,prefix)=>points.map((a,i)=>{const b=points[(i+1)%points.length];return '<text pointer-events="all" style="cursor:pointer" data-fit-kind="'+(prefix==='Г'?'side':'wall')+'" data-fit-index="'+i+'" x="'+((a.x+b.x)/2)+'" y="'+((a.y+b.y)/2)+'" fill="#193f30" stroke="white" stroke-width=".12" paint-order="stroke" text-anchor="middle" font-size=".6">'+prefix+(i+1)+'</text>';}).join('');
  return '<g pointer-events="none"><polygon points="'+poly(box)+'" fill="#68be8f" fill-opacity=".24" stroke="#246642" stroke-width=".13" stroke-dasharray=".4 .2"/>'+labels(ring,'Г')+labels(box,'С')+(fit.lines||[]).map((l,i)=>{
   const [a,b]=l.points;return '<path d="'+dline(l.points)+'" stroke="#ab5518" stroke-width=".12"/><text data-fit-measure="'+i+'" pointer-events="all" style="cursor:pointer" x="'+((a.x+b.x)/2)+'" y="'+((a.y+b.y)/2)+'" font-size=".65" text-anchor="middle" fill="#733607" stroke="white" stroke-width=".12" paint-order="stroke">'+num(l.gap,2)+' м</text>';
  }).join('')+'</g>';
 }
 function roadLengthPanel(o){
  const seg=pavingSegments(o)[segmentIndex(o)];
  return '<label>Подвижный конец<select data-road-end><option value="1">Конец сегмента</option><option value="0">Начало сегмента</option></select></label><label>Длина по оси, м<input type="number" min=".02" step=".01" data-road-length value="'+Number(seg.length.toFixed(2))+'"></label><button data-road-apply>Применить длину</button>';
 }
 function applyRoadLength(){
  const o=selectedPlanObject();if(o?.type!=='pavers')return;
  const target=modal.querySelector('[data-road-length]').valueAsNumber,i=segmentIndex(o);
  if(!Number.isFinite(target)||target<.02){say('Введите положительную длину от 0,02 м.');return;}
  const end=Number(modal.querySelector('[data-road-end]').value),a=o.points[i+1-end],b=o.points[i+end],length=Math.hypot(b.x-a.x,b.y-a.y);
  if(length<.00001){say('У сегмента нет направления.');return;}
  const ux=(b.x-a.x)/length,uy=(b.y-a.y)/length;
  const candidate=t=>o.points.map((p,k)=>k===i+end?{x:a.x+ux*t,y:a.y+uy*t}:p);
  let lo=.001,hi=Math.min(ux>0?(doc.site.width-a.x)/ux:ux<0?-a.x/ux:Infinity,uy>0?(doc.site.height-a.y)/uy:uy<0?-a.y/uy:Infinity);
  for(let k=0;k<42;k++){const mid=(lo+hi)/2,seg=pavingSegments({...o,points:candidate(mid)})[i];if(seg.length<target)lo=mid;else hi=mid;}
  const points=candidate((lo+hi)/2),next=pavingSegments({...o,points})[i];
  if(Math.abs(next.length-target)>.001||points.some((p,k)=>k&&Math.hypot(p.x-points[k-1].x,p.y-points[k-1].y)<.015)){say('Такая длина недоступна в выбранном направлении.');return;}
  checkpoint();o.points=points;save();draw();
 }
 function edgeProposal(){
  const ring=doc.site.boundary;
  if(!edgeEdit||!ring)return null;
  const {index,angle}=edgeEdit,anchor=ring[(index+ring.length+(edgeEdit.reverse?1:-1))%ring.length],old=ring[index];
  if(!anchor||!old)return null;
  const dx=old.x-anchor.x,dy=old.y-anchor.y;
  const span=(Math.abs(dx)+Math.abs(dy))/2;
  let point=angle===0?{x:old.x,y:anchor.y}:angle===90?{x:anchor.x,y:old.y}:
   {x:anchor.x+(Math.sign(dx)||1)*span,y:anchor.y+(Math.sign(dy)||1)*span};
  if(edgeEdit.keepLength){
   const length=Math.hypot(dx,dy),diag=length/Math.sqrt(2);
   point={x:anchor.x+(angle===90?0:(Math.sign(dx)||1)*(angle===0?length:diag)),
    y:anchor.y+(angle===0?0:(Math.sign(dy)||1)*(angle===90?length:diag))};
  }
  const points=ring.map((p,i)=>i===index?point:p);
  const valid=point.x>=0&&point.y>=0&&point.x<=doc.site.width&&point.y<=doc.site.height&&simpleContour(points);
  return {anchor,point,points,valid,length:Math.hypot(point.x-anchor.x,point.y-anchor.y)};
 }
 function edgePanel(){
  const proposal=edgeProposal();if(!proposal)return '';
  const {index,angle}=edgeEdit,prior=(index+doc.site.boundary.length+(edgeEdit.reverse?1:-1))%doc.site.boundary.length;
  return '<section data-inspector-scope="site"><strong>Сторона '+(prior+1)+' → '+(index+1)+'</strong><p>Закреплён угол '+(prior+1)+'. Перемещается угол '+(index+1)+'.</p><button data-edge-swap>Поменять опорный угол</button><label><input type="checkbox" data-edge-length '+(edgeEdit.keepLength?'checked':'')+'>Сохранить длину стороны</label>'+
   [0,45,90].map(v=>'<button style="min-height:44px" data-edge-angle="'+v+'" aria-pressed="'+(v===angle)+'">'+v+'°</button>').join(' ')+
   '<p>'+num(proposal.length,2)+' м · '+angle+'°</p><button data-edge-apply '+(proposal.valid?'':'disabled')+'>Применить</button> <button data-edge-cancel>Отмена</button>'+
   (proposal.valid?'':'<p>Нарушается контур или габариты участка.</p>')+'</section>';
 }
 function drawSvg(full=false,finished=false){
  const w=doc.site.width,h=doc.site.height,max=Math.max(w,h),fs=planFontSize(),bound=doc.site.boundary||rectBoundary(w,h);
  const planIcon=finished?fallbackIconURL:iconURL;
  const buildingName=b=>({house:'Дом',bath:'Баня',garage:'Гараж',gazebo:'Беседка',
   outbuilding:'Хозпостройка',greenhouse:'Теплица',carport:'Навес'})[b.type]||'Постройка';
  const annotation=(x,y,label)=>`<text x="${x}" y="${y}" font-size="${fs*.72}" fill="#39382d" style="letter-spacing:normal;word-spacing:normal;stroke:none" text-anchor="middle" dominant-baseline="central" font-family="Georgia,serif" font-style="italic" pointer-events="none">${esc(label)}</text>`;
  const footprint=b=>`<g transform="translate(${b.x} ${b.y}) rotate(${b.rotation})"><rect x="${-b.width/2}" y="${-b.height/2}" width="${b.width}" height="${b.height}" fill="#e8e7d6" stroke="#666659" stroke-width=".15"/><path d="M${-b.width/2+.14} ${b.height/2-.14}V${-b.height/2+.14}H${b.width/2-.14}" fill="none" stroke="#fffdf0" stroke-width=".11"/></g>`+annotation(b.x,b.y,buildingName(b));
  const grid=max>140?5:max>80?2:1;
  let shapes=`<defs><filter id="lpTreeCastShadow" x="-200%" y="-200%" width="500%" height="500%"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .85 0"/><feGaussianBlur stdDeviation=".12"/></filter></defs><defs><pattern id="lpGrid" width="${grid}" height="${grid}" patternUnits="userSpaceOnUse"><path d="M${grid} 0H0V${grid}" fill="none" stroke="#71836b" stroke-width="${Math.max(.025,grid*.015)}" stroke-opacity=".3"/></pattern></defs><rect width="${w}" height="${h}" fill="${finished?'#fffdf6':'#e9e9df'}"/>`;
  if(!finished&&doc.underlay&&!preview)shapes+=`<image href="${doc.underlay}" width="${w}" height="${h}" opacity="${doc.underlayOpacity}" preserveAspectRatio="none"/>`;
  if(!finished)shapes+=`<rect width="${w}" height="${h}" fill="url(#lpGrid)"/>`;
  if(preview&&photoVisible)shapes+=`<image href="${preview}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  shapes+=`<polygon points="${poly(bound)}" fill="${preview&&photoVisible?'none':finished?'#e7e9dc':'#e7e9dc'}" stroke="${preview&&photoVisible?'#ffffff66':'#447754'}" stroke-width="${Math.max(.08,max*.0025)}"/>`;
  const layer={lawns:0,fills:1,ponds:2,pavers:3,pools:4,boulders:4,trees:5,shrubs:5,lights:6};
  for(const item of [...doc.objects].sort((a,b)=>(a.autoFill?-1:(layer[a.type]??3))-(b.autoFill?-1:(layer[b.type]??3)))){
   const entry=byId(item.catalogId);if(!entry||(!full&&hiddenPlanLayers.has(entry.group)))continue;
   const active=item.id===selected,alpha=preview&&photoVisible?.25:1;
   let maskAttr='';
   if(['fills','lawns','ponds'].includes(entry.group)&&item.holes?.length){
    const maskId='lpEraser-'+item.id;
    shapes+='<defs><mask id="'+maskId+'" maskUnits="userSpaceOnUse" x="0" y="0" width="'+w+'" height="'+h+'"><rect x="0" y="0" width="'+w+'" height="'+h+'" fill="#fff"/>'+item.holes.map(hole=>'<polygon points="'+poly(hole)+'" fill="#000"/>').join('')+'</mask></defs>';
    maskAttr=' mask="url(#'+maskId+')"';
   }
   if(preview&&photoVisible){
    if(entry.group==='pavers')for(const s of pavingSegments(item)){const on=active&&s.index===segmentIndex(item);shapes+=`<polygon data-object="${item.id}" data-path-segment="${s.index}" points="${poly(s.polygon)}" fill="${on?'#ffd697':'transparent'}" fill-opacity="${on?.25:0}" pointer-events="all"/>`;}
    else if(entry.group==='fills'&&item.geometry==='strip')shapes+=`<path data-object="${item.id}" d="${dline(item.points)}" fill="none" stroke="${active?'#ffd697':'transparent'}" stroke-width="${item.width}" stroke-opacity="${active?.8:0}" stroke-linecap="round" stroke-linejoin="round" pointer-events="stroke"/>`;
    else if(['fills','lawns','ponds'].includes(entry.group))shapes+=`<polygon data-object="${item.id}" points="${poly(item.points)}"${maskAttr} fill="${active?'#ffe3b7':'transparent'}" fill-opacity="${active?.17:0}" stroke="${active?'#f7d097':'transparent'}" stroke-width=".12" pointer-events="all"/>`;
    else shapes+=`<circle data-object="${item.id}" cx="${item.x}" cy="${item.y}" r="${Math.max(.3,item.diameter/2)}" fill="${active?'#ffe2b5':'transparent'}" fill-opacity="${active?.11:0}" stroke="${active?'#e5c08e':'transparent'}" stroke-width=".09" pointer-events="all"/>`;
    if(active&&!finished&&!full&&entry.group==='ponds')shapes+=pondHandlesP50(item,max);else if(active&&item.points&&!item.fillShape&&item.geometry!=='paint')for(const [i,p]of item.points.entries())if(entry.group!=='pavers'||[segmentIndex(item),segmentIndex(item)+1].includes(i))shapes+=`<circle data-vertex="${i}" data-object="${item.id}" cx="${p.x}" cy="${p.y}" r="${Math.min(.3,max*.01)}" fill="#fff7e2" stroke="#a87633" stroke-width=".08"/>`;
    continue;
   }
   if(entry.group==='pavers'){
    for(const s of pavingSegments(item)){const material=byId(s.catalogId)||entry,patternId='lpPaver-'+item.id+'-'+s.index,on=active&&!finished&&!full&&s.index===segmentIndex(item);
     shapes+=pavingPattern(patternId,material,finished,s)+`<polygon data-object="${item.id}" data-path-segment="${s.index}" points="${poly(s.polygon)}" fill="url(#${patternId})" stroke="${on?'#e3b873':'#4f4a41'}" stroke-width="${on?.15:.035}" stroke-linejoin="miter" opacity="${alpha}" pointer-events="all"/>`;}
    }else if(entry.group==='fills'&&item.geometry==='strip'){
    // Measured linear gravel/mulch: a REAL width-bearing ribbon, not a polygon outline.
    const tile=2.4,patternId='lpStrip-'+item.id;
    shapes+='<defs><pattern id="'+patternId+'" patternUnits="userSpaceOnUse" width="'+tile+'" height="'+tile+'"><image href="'+planIcon(entry)+'" width="'+tile+'" height="'+tile+'" preserveAspectRatio="xMidYMid slice"/></pattern></defs>'
     +'<path data-object="'+item.id+'" d="'+dline(item.points)+'"'+maskAttr+' fill="none" stroke="'+entry.color+'" stroke-width="'+item.width+'" stroke-linecap="round" stroke-linejoin="round" pointer-events="stroke"/>'
     +'<path data-object="'+item.id+'" d="'+dline(item.points)+'"'+maskAttr+' fill="none" stroke="url(#'+patternId+')" stroke-width="'+item.width+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+alpha+'" pointer-events="stroke"/>';
   }else if(entry.group==='pools'){
    const d=poolDimensions(item),fixed=entry.id==='pool-fixed',frame=entry.id==='pool-frame',outline=active?'#e9b66c':fixed?'#d2cec1':frame?'#9ba9b0':'#80bde5',shape=fixed?`<rect x="${-d.diameter/2}" y="${-d.width/2}" width="${d.diameter}" height="${d.width}"/>`:`<circle r="${d.diameter/2}"/>`;
    shapes+=`<g data-object="${item.id}" transform="translate(${item.x} ${item.y}) rotate(${item.rotation||0})" fill="#5194ac" stroke="${outline}" stroke-width="${fixed?.30:frame?.12:.23}" pointer-events="all">${shape}</g>`;
   }else if(entry.group==='ponds'){
    // P50: consistent top-down water material, never a cropped landscape photo,
    // clipped to the user's measured polygon (never a rectangular overlay).
    const tone=entry.id==='bio-pond'?['#9bb3a1','#52786b']:entry.id==='formal-pond'?['#b0ccd0','#527f91']:['#a4bdbe','#50767b'],gid='lpPondGradient-'+item.id,pat='lpPondRipple-'+item.id;
    shapes+=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${tone[0]}"/><stop offset="1" stop-color="${tone[1]}"/></linearGradient><pattern id="${pat}" patternUnits="userSpaceOnUse" width="2.7" height="1.1"><path d="M0 .25 Q.7 .02 1.35 .25 T2.7 .25 M0 .8 Q.7 .55 1.35 .8 T2.7 .8" stroke="#e8f3ec" stroke-opacity=".23" fill="none" stroke-width=".035"/></pattern></defs><polygon data-object="${item.id}" points="${poly(item.points)}"${maskAttr} fill="url(#${gid})" stroke="${active?'#e5be86':'#567d7b'}" stroke-width="${active?.19:.08}" pointer-events="all"/><polygon points="${poly(item.points)}"${maskAttr} fill="url(#${pat})" pointer-events="none"/>`;
   }else if(['fills','lawns'].includes(entry.group)){
    // Full-plot lawn uses a close photographic turf crop, rather than the
    // old flat-green brush texture. Preserve precise contour and eraser holes.
    const lawn=entry.group==='lawns',tile=lawn?Math.max(15,Math.min(40,max*.66)):2.4;
    shapes+=`<polygon data-object="${item.id}" points="${poly(item.points)}"${maskAttr} fill="${entry.color}" fill-opacity="${lawn?1:.83}" stroke="${active?'#dfaa58':lawn?'none':'#5b7558'}" stroke-width="${active?.16:.065}"/>`;
    shapes+=`<defs><pattern id="tile-${item.id}" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><image href="${lawn?lawnPlanTexture(entry.id):planIcon(entry)}" width="${tile}" height="${tile}" preserveAspectRatio="xMidYMid slice"/></pattern></defs><polygon data-object="${item.id}" points="${poly(item.points)}"${maskAttr} fill="url(#tile-${item.id})" opacity="${lawn?1:.90}"/>`;
    if(lawn&&!item.autoFill&&!active){const edge=Math.min(.25,max*.004);shapes+=`<defs><clipPath id="lawn-edge-${item.id}"><polygon points="${poly(item.points)}"/></clipPath><filter id="lawn-soft-${item.id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${edge*.4}"/></filter></defs><polygon points="${poly(item.points)}" ${maskAttr} clip-path="url(#lawn-edge-${item.id})" fill="none" stroke="#e5e2c9" stroke-opacity=".23" stroke-width="${edge}" filter="url(#lawn-soft-${item.id})" pointer-events="none"/>`;}
    if(lawn&&active)shapes+=`<polygon points="${poly(item.points)}" fill="none" stroke="#d6ab6e" stroke-width=".12" pointer-events="none"/>`;
   }else{
    const d=entry.group==='lights'?Math.max(.75,item.diameter):item.diameter;
    const isPlant=['trees','shrubs'].includes(entry.group),symbol=isPlant?atelierSymbolP40(entry,item):planIcon(entry);if(isPlant&&!finished)shapes+=treeShadow(item,entry,d,()=>symbol);
    shapes+=`<g data-object="${item.id}" transform="rotate(${item.rotation} ${item.x} ${item.y})"><image href="${symbol}" x="${item.x-d/2}" y="${item.y-d/2}" width="${d}" height="${d}" pointer-events="all"/></g>`;
    if(active)shapes+=`<circle cx="${item.x}" cy="${item.y}" r="${d/2+.15}" fill="none" stroke="#c68f48" stroke-width=".14" stroke-dasharray=".28 .2" pointer-events="none"/>`;
   }
   if(active&&!finished&&!full&&entry.group==='ponds')shapes+=pondHandlesP50(item,max);else if(active&&item.points&&!item.fillShape&&item.geometry!=='paint')for(const [i,p] of item.points.entries())if(entry.group!=='pavers'||[segmentIndex(item),segmentIndex(item)+1].includes(i))shapes+=`<circle data-vertex="${i}" data-object="${item.id}" cx="${p.x}" cy="${p.y}" r="${Math.min(.3,max*.01)}" fill="#fff7e2" stroke="#b47b37" stroke-width=".08"/>`;
  }
  const house=doc.house,w2=house.width/2,h2=house.height/2;
  if(finished){
   shapes+=[house,...doc.buildings].map(footprint).join('');
   const scale=[1,2,5,10,20,50,100].filter(m=>m<=w*.22).at(-1)||1;
   const x=w*.045,y=h*.96;
   shapes+='<g font-family="Georgia,serif" fill="#34372d"><path d="M'+x+' '+y+'h'+scale+'" stroke="#fffdf6" stroke-width=".24"/><path d="M'+x+' '+y+'h'+scale/2+'" stroke="#34372d" stroke-width=".24"/><text x="'+(x+scale/2)+'" y="'+(y-.21)+'" text-anchor="middle" font-size="'+fs*.64+'" stroke="#fffdf6" stroke-width=".08" paint-order="stroke">'+scale+' м</text></g>';
  }else if(!preview||!photoVisible){
  shapes+=`<g data-house="yes" transform="translate(${house.x} ${house.y}) rotate(${house.rotation})"><rect x="${-w2-.13}" y="${-h2-.13}" width="${house.width+.26}" height="${house.height+.26}" fill="#282c2d" stroke="${selected==='house'?'#edab57':'#f5eee0'}" stroke-width="${selected==='house'?.25:.1}"/>`;
  if(roofArt)shapes+=`<image href="${roofArt}" x="${-w2}" y="${-h2}" width="${house.width}" height="${house.height}" preserveAspectRatio="none"/>`;
  else shapes+=roofingSVG(house);
  shapes+='</g>';
   for(const b of doc.buildings){
    const bw=b.width/2,bh=b.height/2,art=roofArts.get(b.id);
    shapes+=`<g data-building='${b.id}' transform='translate(${b.x} ${b.y}) rotate(${b.rotation})'><rect x='${-bw-.1}' y='${-bh-.1}' width='${b.width+.2}' height='${b.height+.2}' fill='#252a2b' stroke='${selected==='building:'+b.id?'#eaae5b':'#f4ebdc'}' stroke-width='${selected==='building:'+b.id?.17:.10}'/>`;
    shapes+=art?`<image href='${art}' x='${-bw}' y='${-bh}' width='${b.width}' height='${b.height}' preserveAspectRatio='none'/>`:roofingSVG(b);
    shapes+=`</g><text x='${b.x}' y='${b.y}' font-size='${fs*.56}' fill='#fff5df' stroke='#1e2421' stroke-width='.1' paint-order='stroke' text-anchor='middle'>${({house:'ДОМ',bath:'БАНЯ',garage:'ГАРАЖ',gazebo:'БЕСЕДКА',outbuilding:'ПОСТРОЙКА'})[b.type]}</text>`;
   }
  shapes+=`<text x="${house.x}" y="${house.y}" font-size="${fs*.65}" fill="#fff7dc" stroke="#201b18" stroke-width=".1" paint-order="stroke" text-anchor="middle" font-weight="700">${({house:'ДОМ',bath:'БАНЯ',garage:'ГАРАЖ',gazebo:'БЕСЕДКА',outbuilding:'ПОСТРОЙКА'})[house.type]}</text>`;
  }
  if(!showDimensions&&!finished&&(!preview||!photoVisible))shapes+=`<g fill="#3e5544" font-size="${fs*.7}" font-family="Arial,sans-serif"><text x="${w*.5}" y="${h*.02+fs*.8}" text-anchor="middle">${num(w)} м</text><text x="${fs*.6}" y="${h*.5}" text-anchor="middle" transform="rotate(-90 ${fs*.6} ${h*.5})">${num(h)} м</text></g>`;
  if(!preview||!photoVisible)shapes+=`<g transform="translate(${w*.92} ${h*.1}) rotate(${doc.north})"><path d="M0 -1L-.22 .6L0 .3L.22 .6Z" fill="#263a2a"/><text y="-1.3" text-anchor="middle" font-size="${fs*.7}" fill="#263a2a">С</text></g>`;
  if(preview&&photoVisible){
   shapes+=`<g data-house="yes" transform="translate(${house.x} ${house.y}) rotate(${house.rotation})"><rect x="${-w2}" y="${-h2}" width="${house.width}" height="${house.height}" fill="transparent" stroke="${selected==='house'?'#f5c27d':'transparent'}" stroke-width=".12" pointer-events="all"/></g>`;
   for(const b of doc.buildings)shapes+=`<g data-building="${b.id}" transform="translate(${b.x} ${b.y}) rotate(${b.rotation})"><rect x="${-b.width/2}" y="${-b.height/2}" width="${b.width}" height="${b.height}" fill="transparent" stroke="${selected==='building:'+b.id?'#f5c27d':'transparent'}" stroke-width=".12" pointer-events="all"/></g>`;
  }
  if(!finished&&mode==='area'&&['brush','eraser'].includes(areaTool)&&brush?.points.length){
   const draft=brushPolygon(brush.points,brush.diameter,doc.site);
   if(draft.length>=3)shapes+='<polygon points="'+poly(draft)+'" fill="'+(areaTool==='brush'&&itemCatalog()?.group==='ponds'?'#16494a':selectedColor())+'" fill-opacity="'+(areaTool==='brush'&&itemCatalog()?.group==='ponds'?'.88':'.42')+'" stroke="'+(areaTool==='brush'&&itemCatalog()?.group==='ponds'?'#396a68':'#f0bf86')+'" stroke-width=".05" pointer-events="none"/>';
  }
  if(!finished&&points.length){
   const width=clamp(Number($('#lpWidth',modal)?.value)||1.2,.4,10);
   if(mode==='area'&&areaTool==='polygon'&&points.length>=3){
    const entry=itemCatalog(),tile=entry?.group==='ponds'?5:2.4;
    const texture=entry?.group==='ponds'?waterCardR372(entry.id):entry?planIcon(entry):null;
    if(texture)shapes+='<defs><pattern id="lpDraftArea" patternUnits="userSpaceOnUse" width="'+tile+'" height="'+tile+'"><image href="'+texture+'" width="'+tile+'" height="'+tile+'" preserveAspectRatio="xMidYMid slice"/></pattern></defs>';
    shapes+='<polygon points="'+poly(points)+'" fill="'+selectedColor()+'" fill-opacity=".57" stroke="#f5c47c" stroke-width=".14" stroke-dasharray=".30 .16" pointer-events="none"/>';
    if(texture)shapes+='<polygon points="'+poly(points)+'" fill="url(#lpDraftArea)" opacity=".78" pointer-events="none"/>';
   }
   if(mode==='path'&&points.length>=2&&itemCatalog()?.group==='pavers'){
    shapes+=pavingPattern('lpDraftPaving',itemCatalog());
    const displayPath=roundedPavingCenterline({points,cornerRounds:pathRounds(points)});
    shapes+='<path d="'+dline(displayPath)+'" fill="none" stroke="#c9aa7b" stroke-width="'+(width+.10)+'" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" pointer-events="none"/><path d="'+dline(displayPath)+'" fill="none" stroke="url(#lpDraftPaving)" stroke-width="'+width+'" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" pointer-events="none"/>';
   }else if(mode==='strip'&&points.length>=2){
    const tile=2.4;
    shapes+='<defs><pattern id="lpDraftStrip" patternUnits="userSpaceOnUse" width="'+tile+'" height="'+tile+'"><image href="'+iconURL(itemCatalog())+'" width="'+tile+'" height="'+tile+'" preserveAspectRatio="xMidYMid slice"/></pattern></defs>';
    shapes+='<path d="'+dline(points)+'" fill="none" stroke="#f7d8a8" stroke-opacity=".72" stroke-width="'+(width+.22)+'" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>';
    shapes+='<path d="'+dline(points)+'" fill="none" stroke="url(#lpDraftStrip)" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" opacity=".94" pointer-events="none"/>';
   }else if(mode!=='area'||points.length<3)
    shapes+='<path d="'+dline(points)+'" fill="none" stroke="#c47c32" stroke-width="'+(mode==='path'?width:.12)+'" stroke-dasharray=".25 .15" pointer-events="none"/>';

   if(!(mode==='path'&&pathInput==='brush'))for(const p of points)shapes+='<circle cx="'+p.x+'" cy="'+p.y+'" r=".18" fill="#fff0c5" stroke="#a46e35" stroke-width=".06" pointer-events="none"/>';
  }
  if(!finished)shapes+=atmosphereOverlay();
  shapes+=utilityOverlay(full,finished);
  if(!finished&&!full)shapes+=lineP56.overlay();
  for(const o of fenceListP55())shapes+=fencePlanSVG(o,!finished&&o.id===fenceIdP55?fenceSideP55:-1,!finished&&!full);
  if(!finished&&!full&&mode==='corner')shapes+='<circle id="lpCornerCursor" cx="'+(cornerCursor?.x||0)+'" cy="'+(cornerCursor?.y||0)+'" r="'+cornerRadius+'" fill="#f4d9ae" fill-opacity=".12" stroke="#fff1d5" stroke-width=".08" stroke-dasharray=".16 .12" pointer-events="none" visibility="'+(cornerCursor?'visible':'hidden')+'"/>';
  if(finished||(showDimensions&&(!preview||!photoVisible)))shapes+=planDimensions(bound,fs,full);
  if(!finished&&!full&&snapMarkerP43&&objectSnap&&mode!=='select')shapes+='<g pointer-events="none" stroke="#98713c" stroke-width=".08" fill="#fff3d4"><circle cx="'+snapMarkerP43.x+'" cy="'+snapMarkerP43.y+'" r=".20"/><path d="M'+(snapMarkerP43.x-.28)+' '+snapMarkerP43.y+'h.56 M'+snapMarkerP43.x+' '+(snapMarkerP43.y-.28)+'v.56"/></g>';
  if(!finished&&!full&&fillGestureP48){const g=fillGestureP48;if(mode==='strip')shapes+='<path d="'+dline([g.start,g.end])+'" fill="none" stroke="'+(itemCatalog()?.color||'#b9a78c')+'" stroke-width="'+fillWidthP48+'" stroke-linecap="round" opacity=".85" pointer-events="none"/>';else{const pts=fillShapePoints(itemCatalog()?.group==='ponds'?waterToolP49:fillToolP48,g.start,g.end);if(pts.length)shapes+='<polygon points="'+poly(pts)+'" fill="'+(itemCatalog()?.color||'#b9a78c')+'" stroke="#b88b4d" stroke-width=".08" opacity=".8" pointer-events="none"/>';}}
  if(!finished&&!full&&pointDrawing())shapes+='<g id="lpPointPreview" pointer-events="none">'+pointPreviewMarkup()+'</g>';
  if(!full&&!finished&&mode==='select'){
   if(placement&&selected==='house')shapes+=placementOverlay();
   if(highlightedMaterial)shapes+=measuredOverlay(highlightedMaterial);
   const proposal=edgeProposal();
   if(proposal)shapes+='<g pointer-events="none"><polygon points="'+poly(proposal.points)+'" fill="none" stroke="'+(proposal.valid?'#19724b':'#ad3324')+'" stroke-width=".14" stroke-dasharray=".4 .2"/><circle cx="'+proposal.anchor.x+'" cy="'+proposal.anchor.y+'" r=".28" fill="#254638"/><circle cx="'+proposal.point.x+'" cy="'+proposal.point.y+'" r=".28" fill="#e59729"/></g>';
   if(doc.site.boundary&&!selected)for(const [i,p] of bound.entries())shapes+='<circle data-site-corner="'+i+'" cx="'+p.x+'" cy="'+p.y+'" r=".23" fill="#fff" stroke="#356447" stroke-width="16" stroke-opacity=".12" vector-effect="non-scaling-stroke" style="cursor:pointer"/>';
   const road=selectedPlanObject();
   if(road?.type==='pavers'){
    const i=segmentIndex(road),a=road.points[i],b=road.points[i+1],seg=pavingSegments(road)[i];
    if(seg)shapes+='<text data-road-size="1" x="'+((a.x+b.x)/2)+'" y="'+((a.y+b.y)/2)+'" text-anchor="middle" font-size="'+fs+'" fill="#17281c" stroke="white" stroke-width=".15" paint-order="stroke" style="cursor:pointer">'+'<tspan data-road-size="length">'+num(seg.length,2)+'</tspan> × <tspan data-road-size="width">'+num(seg.width,2)+' м</tspan></text>';
   }
  }
  return `<svg id="lpSvg" xmlns="http://www.w3.org/2000/svg" width="1400" height="1400" viewBox="${full?"0 0 "+w+" "+h:Object.values(cameraBox()).join(" ")}" preserveAspectRatio="xMidYMid meet">${shapes}</svg>`;
 }
 function position(e){
 const v=rawPlanPointP43(e);if(!v)return null;
 const gridSnap=snap&&!(mode==='path'&&pathInput==='brush'),q={x:clamp(gridSnap?Math.round(v.x/metricStep)*metricStep:v.x,0,doc.site.width),y:clamp(gridSnap?Math.round(v.y/metricStep)*metricStep:v.y,0,doc.site.height)};
 snapMarkerP43=null;if(!objectSnap||!['place','path','fence','plantline','utility','engineering','measure','boundary','level'].includes(mode)||mode==='path'&&pathInput==='brush')return q;
 const m=$('#lpSvg',modal)?.getScreenCTM(),tol=Math.min(.65,Math.max(.025,12/Math.max(.01,Math.hypot(m?.a||1,m?.b||0))));
 const {vertices,edges}=snapGeometryP43(),best=magneticPoint(v,vertices,edges,tol);if(!best)return q;snapMarkerP43=best;return {x:clamp(best.x,0,doc.site.width),y:clamp(best.y,0,doc.site.height)};
 }
 function syncPlanTouchDock(){
  const dock=$('#lpTouchSelection',modal);
  if(!dock)return;
  const obj=selectedPlanObject(),active=mode==='select'&&selected&&obj;
  const bar=$('#lpSelectionP40',modal);if(bar){bar.hidden=!active;const name=$('#lpSelectionNameP40',bar);if(active&&name)name.textContent=selected==='house'?'Основной дом':selected.startsWith('building:')?'Постройка':byId(obj.type==='pavers'?segmentSettings(obj)?.catalogId||obj.catalogId:obj.catalogId)?.name||'Объект';const del=$('[data-delete]',bar);if(del){del.hidden=selected==='house';del.textContent=obj?.type==='pavers'?'Удалить отрезок':'Удалить объект';}}
  dock.hidden=true;
  if(!active)return;
  const name=selected==='house'?'Основной дом':selected.startsWith('building:')?'Постройка':byId(obj.catalogId)?.name||'Объект';
  const centre=Array.isArray(obj.points)&&obj.points.length?
   {x:obj.points.reduce((v,p)=>v+Number(p.x||0),0)/obj.points.length,
    y:obj.points.reduce((v,p)=>v+Number(p.y||0),0)/obj.points.length}:
   {x:Number(obj.x)||0,y:Number(obj.y)||0};
  $('#lpTouchSelectedName',dock).textContent=name+' · X '+centre.x.toFixed(2)+' / Y '+centre.y.toFixed(2)+' м';
  dock.querySelectorAll('[data-mobile-copy],[data-mobile-delete]').forEach(el=>el.hidden=selected==='house');
}
function syncMobilePathActions(){
 const nav=$('.lp-mobile-jump',modal);if(!nav)return;
 const drawing=mode==='path',obj=selectedPlanObject(),pathSelected=['select','corner'].includes(mode)&&obj?.type==='pavers',segment=pathSelected?segmentSettings(obj):null;
 nav.dataset.pathState=drawing?'drawing':pathSelected?'selected':'normal';
 const done=$('#lpMobilePathDone',nav),back=$('#lpMobilePathBack',nav);
 if(done){done.hidden=pathInput==='points';done.disabled=!!pathStroke||!!pointGesture;}if(back){back.hidden=pathInput==='brush';back.disabled=!points.length||!!pathStroke;back.textContent='↶ Точка';}
 const cancel=$('#lpMobilePathCancel',nav);if(cancel){cancel.hidden=pathInput==='brush';cancel.textContent='✓ Закончить';}nav.dataset.pathInput=pathInput;
 const drawControls=$('#lpMobilePathDrawControls',nav);if(drawControls){drawControls.hidden=!drawing;if(drawing&&!pathStroke){const markup=pathDrawControls();if(drawControls.dataset.markup!==markup){drawControls.innerHTML=markup;drawControls.dataset.markup=markup;}}}
 const info=$('#lpMobilePathInfo',nav);
 if(info)info.textContent=drawing?((pathInput==='brush'?'КИСТЬ АКТИВНА · ':'ПО ТОЧКАМ · ')+pathShapeLabel()+' · '+(points.length<2?(pathInput==='brush'?'Каждый мазок — отдельная дорожка':'Дорожка · поставьте '+(points.length?'конечную':'начальную')+' точку'):'Дорожка · '+num(lineLength(points),1)+' м')):pathSelected?(mode==='corner'?'Кисть: обработайте нужный угол · ': '')+'Участок '+(segmentIndex(obj)+1)+' из '+(obj.points.length-1)+' · '+byId(segment.catalogId)?.name+' · '+num(lineLength(obj.points.slice(segmentIndex(obj),segmentIndex(obj)+2)),1)+' м × '+num(segment.width,2)+' м':'';
 const widthPanel=$('#lpMobilePathWidthPanel',nav),widthInput=$('#lpMobilePathWidth',nav),widthValue=$('#lpMobilePathWidthValue',nav);
 if(widthPanel){widthPanel.hidden=!pathSelected;widthPanel.dataset.object=pathSelected?obj.id:'';if(pathSelected&&widthInput){widthInput.value=String(segment.width);widthValue.textContent=num(segment.width,2)+' м';const panel=$('#lpSelectedModuleP47',nav);if(panel)panel.innerHTML=moduleControlsP47(segment.catalogId,segment.width,segment.rowModule);}}
 const roundingPanel=$('#lpMobilePathRoundingPanel',nav);
 if(roundingPanel){roundingPanel.hidden=!pathSelected;if(pathSelected){roundingPanel.innerHTML='<div class="lp-material-header"><strong>Скругление готовой дорожки</strong></div>'+cornerControls();roundingPanel.dataset.active=String(mode==='corner');}}
 if(widthPanel)widthPanel.hidden=!pathSelected||mode==='corner';
 const materials=$('#lpMobilePathMaterials',nav);
 if(materials){
  materials.hidden=!pathSelected||mode==='corner';materials.dataset.object=pathSelected?obj.id:'';
  materials.querySelectorAll('[data-existing-path-material]').forEach(b=>{const on=pathSelected&&b.dataset.existingPathMaterial===segment?.catalogId;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 }
}
function syncPathFinishDock(){
 const dock=$('#lpPathFinishDock',modal);if(!dock)return;
 dock.hidden=mode!=='path';
 modal.dataset.pathDrawing=String(mode==='path');
 syncMobilePathActions();syncMobileContext();
 if(dock.hidden)return;
 const length=points.length>=2?lineLength(points):0;
 $('#lpPathDraftInfo',dock).textContent=pathInput==='brush'?'Каждый мазок сохраняется отдельно. «Готово» — выход.':points.length<2?'Поставьте '+(points.length?'конечную точку · автосохранение':'начальную точку'):'Длина '+num(length,1)+' м · '+points.length+' точек';
 $('#lpPathFinishNow',dock).hidden=pathInput==='points';$('#lpPathFinishNow',dock).disabled=!!pathStroke||!!pointGesture;$('#lpPathFinishNow',dock).textContent=pathInput==='brush'?'✓ Готово':'✓ Завершить дорожку';$('#lpPathUndoPoint',dock).hidden=pathInput==='brush';$('#lpPathCancelNow',dock).hidden=pathInput==='brush';$('#lpPathCancelNow',dock).textContent='✓ Закончить рисование';dock.dataset.pathInput=pathInput;
 $('#lpPathUndoPoint',dock).disabled=!points.length;
}
function drawMap(){
  const canvas=$('#lpMap',modal);if(!canvas)return;
  canvas.innerHTML=drawSvg();$('#lpSvg',modal).addEventListener('pointerdown',startPointer);
  $('#lpSvg',modal).addEventListener('pointermove',movePointer);$('#lpSvg',modal).addEventListener('pointerup',endPointer);$('#lpSvg',modal).addEventListener('pointercancel',endPointer);$('#lpSvg',modal).addEventListener('pointerleave',()=>{if(pointDrawing()&&!pointGesture)updatePointPreview(null);});
  syncPlanTouchDock();syncPathFinishDock();syncEngineeringPanel();
  $$('[data-auto-chains-p43]',modal).forEach(b=>{b.setAttribute('aria-pressed',String(autoChainsP43));b.textContent=autoChainsP43?'Цепочки ✓':'Цепочки';});
  const zoomValue=$('#lpZoomValue',modal);if(zoomValue)zoomValue.textContent=Math.round(viewScale*100)+'%';
  for(const control of $$('[data-plan-dimensions]',modal)){
   control.textContent=showDimensions?'Скрыть размеры':'Показать размеры';
   control.setAttribute('aria-pressed',String(showDimensions));
  }
  const photoButton=$('#lpPhotoToggle',modal);if(photoButton){photoButton.disabled=!preview;photoButton.textContent=preview?(photoVisible?'◫ Исходная схема':'▣ Фото-рендер'):'▣ Фото-рендер';}
  const hud=$('#lpDraftSummary',modal);
  if(hud){
   const stripMode=mode==='strip',polyMode=mode==='area'&&areaTool==='polygon',brushPond=mode==='area'&&areaTool==='brush'&&category==='ponds';
   const width=clamp(Number($('#lpWidth',modal)?.value)||1.2,.4,10);
   const dist=points.length>=2?lineLength(points):0;
   hud.hidden=!(stripMode||polyMode||brushPond);
   if(brushPond)hud.textContent='ВОДА · ведите кистью — зона заполняется без точек';
   else if(stripMode)hud.textContent='ПОЛОСА · '+num(dist,1)+' м × '+num(width,2)+' м · ≈ '+num(dist*width,1)+' м²';
   else if(polyMode)hud.textContent=points.length>=3?'ЗАЛИВКА · ≈ '+num(polygonArea(points),1)+' м² · '+points.length+' точек':'ЗАЛИВКА · поставьте минимум 3 точки и замкните контур';
  }
  const s=$('#lpSourceState',modal);if(s){s.textContent=`${num(doc.site.width,1)} × ${num(doc.site.height,1)} м · ${num(polygonArea(doc.site.boundary||rectBoundary(doc.site.width,doc.site.height)),1)} м²`;s.title=doc.verified?'Размеры подтверждены':'Требуется сверка размеров';}
 }

 
 /* QA: querySelectorAll is required for every forEach UI iteration. */
 let lawnZoneP52=false,repeatPlantP54=false,desktopCatalogP54='groups';
 const lineP56=createLineEditor({doc:()=>doc,lookup:byId,catalog:CATALOG,heights:TREE_HEIGHT_M,uid:()=>uid(),inside:p=>p.x>=0&&p.y>=0&&p.x<=doc.site.width&&p.y<=doc.site.height&&(!doc.site.boundary||isInside(p,doc.site.boundary)),say:v=>say(v),checkpoint:()=>checkpoint(),save:()=>save(),draw:()=>draw(),mode:v=>setMode(v),selectMode:()=>{mode='select';selected=null;fenceIdP55=null;points=[];},points:v=>{points=v;},open:()=>showSelectedP54(),canvas:()=>revealCanvas(),anchor:(e,p)=>{const fh=e.target.closest('[data-fence-id-p55]'),obj=e.target.closest('[data-object]'),house=e.target.closest('[data-house]'),aux=e.target.closest('[data-building]');if(fh){const f=fenceListP55().find(x=>x.id===fh.dataset.fenceIdP55),i=Number(fh.dataset.fenceSideP55);if(f)return [f.points[i],f.points[i+1]];}if(obj){const o=doc.objects.find(x=>x.id===obj.dataset.object);if(o?.type==='pavers')return roundedPavingCenterline(o);}if(house||aux){const b=house?doc.house:doc.buildings.find(x=>x.id===aux.dataset.building);if(b){const pts=buildingCornersP43(b);let best=Infinity,src;for(let i=0;i<pts.length;i++){const a=pts[i],z=pts[(i+1)%pts.length],dx=z.x-a.x,dy=z.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/Math.max(.0001,dx*dx+dy*dy),0,1),d=Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);if(d<best){best=d;src=[a,z]}}return src;}}return null;}});

 const isPlantP54=e=>['trees','shrubs'].includes(e?.group);
 function stopPlacementP54(){mode='select';points=[];brush=null;drag=null;draw();if(selected)showSelectedP54();say('Размещение завершено. Выберите объект на плане.');}
 function showSelectedP54(){modal.classList.remove('lp-hide-inspector');$('[data-studio-toggle="inspector"]',modal)?.setAttribute('aria-expanded','true');if(mobilePlan())mobileSheet('settings');else $('.lp-properties',modal).scrollTop=0;}
 function drawPalette(){
  const target=$('#lpPalette',modal);if(!target)return;
  $$('[data-atmo]',modal).forEach(el=>{const value=doc.atmosphere?.[el.dataset.atmo];if(value&&el.value!==value)el.value=value;});
  const filter=mobilePlan()&&modal.dataset.mobileSheet==='assets'?mobileCatalogGroups:null;
  target.innerHTML='<div class="lp-groups">'+GROUPS.filter(g=>!filter||filter.includes(g.id)).map(g=>`<button type="button" class="${category===g.id?'active':''}" data-category="${g.id}" aria-pressed="${category===g.id}"><span class="lp-category-icon">${categoryIcon(g.id)}</span><span class="lp-category-name">${esc(shortCategoryP46(g))}</span><small>${g.qty} поз.</small></button>`).join('')+'</div><div class="lp-assets">'+CATALOG.filter(x=>x.group===category).map(x=>`<button class="${chosen===x.id?'active':''}" data-asset="${x.id}" data-photo-type="${x.group}" data-photo-ready="${hasPhotographicCard(x)?'true':'false'}"><img src="${x.group==='lawns'?lawnPlanTexture(x.id,true):['ponds','pools'].includes(x.group)?waterCardR372(x.id):['trees','shrubs'].includes(x.group)?atelierSymbolP40(x):cardPhotoURL(x)}" alt="${esc(x.name)} · ${x.group==='lawns'?'акварельный вид сверху':x.group==='lights'?'фото светильника':x.group==='ponds'?'схема водоёма':x.group==='boulders'?'фото камня':(hasPhotographicCard(x)?'фото растения':'вид сверху')}" loading="eager" decoding="async"><span>${esc(x.name)}</span><small class="lp-asset-detail">${x.group==='lawns'?lawnPlanLabel(x.id):x.group==='trees'||x.group==='shrubs'?'КРОНА · ВИД СВЕРХУ':x.group==='lights'?'ФОТО · САДОВЫЙ СВЕТ':x.group==='ponds'?'ВОДА · ВИД СВЕРХУ':x.group==='pools'?'ЧАША · ВИД СВЕРХУ':x.group==='boulders'?'ФОТО · КАМЕНЬ':'ФОТО · МАТЕРИАЛ'}</small></button>`).join('')+'</div>';
  modal.dataset.desktopCatalogP54=desktopCatalogP54;if(!mobilePlan()&&desktopCatalogP54==='items')target.insertAdjacentHTML('afterbegin','<div class="lp-catalog-back-p54"><button type="button" data-catalog-back-p54>‹ Категории</button><strong>'+esc(shortCategoryP46(GROUPS.find(g=>g.id===category)||{name:'Каталог'}))+'</strong></div>');if(isPlantP54(itemCatalog())&&(!mobilePlan()&&desktopCatalogP54==='items'||mobilePlan()&&catalogPageP46==='items'))$('.lp-assets',target)?.insertAdjacentHTML('beforebegin','<div class="lp-plant-mode-p54"><small>ПОСАДКА</small><div><button type="button" data-plant-mode-p54="single" aria-pressed="'+!repeatPlantP54+'">Одиночная</button><button type="button" data-plant-mode-p54="repeat" aria-pressed="'+repeatPlantP54+'">Непрерывная</button></div></div>');
  modal.dataset.lawnCatalogP52=String(category==='lawns');if(category==='lawns'){const assets=$('.lp-assets',target);assets?.insertAdjacentHTML('beforebegin','<div class="lp-lawn-mode-p52"><strong>ГАЗОНЫ · 10 МАТЕРИАЛОВ</strong><div><button type="button" data-lawn-mode-p52="base" aria-pressed="'+(!lawnZoneP52)+'">Весь участок</button><button type="button" data-lawn-mode-p52="zone" aria-pressed="'+lawnZoneP52+'">Отдельная зона</button></div><small>'+(lawnZoneP52?'Выберите материал, затем обведите контур.':'Выберите основной газон участка.')+'</small></div>');}
  $$('.lp-assets img',target).forEach(img=>{img.addEventListener('error',()=>{const entry=byId(img.closest('[data-asset]')?.dataset.asset);if(entry&&!img.dataset.fallback){img.dataset.fallback='true';img.src=iconURL(entry);}else if(entry&&img.dataset.fallback==='true'&&!img.dataset.svgFallback){img.dataset.svgFallback='true';img.src=fallbackIconURL(entry);}})});
  if(category==='ponds'){const assets=$('.lp-assets',target);if(assets)assets.insertAdjacentHTML('beforeend',['river','lake','sea'].map((k,i)=>'<button type="button" data-water3d-p49="'+k+'" data-photo-type="ponds"><img src="'+waterCardR372(k+'-procedural')+'" alt=""><span>'+['Река','Озеро','Море'][i]+'</span><small>'+['3D · русло и рельеф','3D · береговая линия','3D · побережье'][i]+'</small></button>').join(''));}modal.dataset.materialsP49=String(materialsOpenP49);modal.dataset.waterP49=String(itemCatalog()?.group==='ponds');syncFillBarP48();syncCatalogP46();modal.dispatchEvent(new Event('forma:palette'));
  $$('[data-quick-category]',modal).forEach(b=>{const active=b.dataset.quickCategory===category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  modal.querySelectorAll('.lp-tools button[data-tool]').forEach(b=>b.classList.toggle('active',b.dataset.tool===mode&&(mode!=='path'||pathInput==='points')));
  modal.querySelectorAll('[data-new-path-brush]').forEach(brushTool=>{const on=mode==='path'&&pathInput==='brush';brushTool.classList.toggle('active',on);brushTool.setAttribute('aria-pressed',String(on));});
  $('#lpFinish',modal).hidden=['strip','fillshape'].includes(mode);$('#lpFinish',modal).disabled=mode==='place'?false:['fence','plantline'].includes(mode)?points.length<2:(mode==='path'&&pathInput==='brush')?!!pathStroke:points.length<(['path','strip'].includes(mode)?2:3);$('#lpFinish',modal).textContent=mode==='place'?'✓ Завершить посадку':mode==='plantline'?'✓ Завершить посадку':mode==='fence'?'✓ Завершить забор':'✓ Завершить';
  $('#lpCancel',modal).disabled=!points.length&&mode==='select';
  const t=$('#lpToolName',modal);if(t)t.textContent=({select:'Выбор и перемещение',corner:'Кисть скругления',place:'Размещение объекта',strip:'Отсыпка · полоса заданной ширины',path:'Дорожка · '+pathShapeLabel(),area:'Область · '+(areaTool==='brush'?'Кисть':'Полигональное лассо'),boundary:'Границы участка',fence:'Забор · по точкам',plantline:'Линейная посадка'})[mode]||mode;
  const pathPanel=$('#lpPathControls',modal);if(pathPanel)pathPanel.hidden=mode!=='path';const desktopDraw=$('#lpDesktopPathDrawControls',modal);if(desktopDraw)desktopDraw.innerHTML=pathDrawControls();
  $$('[data-path-shape]',modal).forEach(b=>{const on=mode==='path'&&pathInput==='points'&&b.dataset.pathShape===pathShape;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  const selection=$('#lpSelectedMaterial',modal);if(selection){selection.textContent=byId(chosen)?.name||'Выберите брусчатку';}
  const pathMaterials=$('#lpPathMaterials',modal);
  if(pathMaterials)pathMaterials.innerHTML=CATALOG.filter(x=>x.group==='pavers').map(x=>'<button type="button" data-path-material="'+x.id+'" class="'+(chosen===x.id?'active':'')+'"><img src="'+pavingPhoto(x)+'" alt=""><span>'+esc(x.name)+'</span></button>').join('');
  const surfaceModes=$('#lpSurfaceModes',modal);if(surfaceModes)surfaceModes.hidden=category!=='fills';
  $$('[data-surface-mode]',modal).forEach(b=>{const on=(b.dataset.surfaceMode==='strip'?mode==='strip':mode==='area');b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  const stripControls=$('#lpStripControls',modal);if(stripControls)stripControls.hidden=mode!=='strip';
  const widthLabel=$('#lpWidthLabel',modal);if(widthLabel){widthLabel.hidden=!['strip','path'].includes(mode);widthLabel.firstChild.textContent=mode==='strip'?'Ширина отсыпки ':'Ширина дорожки ';}const mod=$('#lpDraftModuleP47',modal);if(mod){mod.hidden=mode!=='path';if(!mod.hidden)mod.innerHTML=moduleControlsP47(chosen,Number($('#lpWidth',modal).value)||1.2,draftModuleP47);}
  const areaControls=$('#lpAreaControls',modal);if(areaControls)areaControls.hidden=mode!=='area';
  modal.querySelectorAll('[data-area-tool]').forEach(b=>{b.classList.toggle('active',b.dataset.areaTool===areaTool);b.setAttribute('aria-pressed',String(b.dataset.areaTool===areaTool));});
  const brushSize=$('#lpBrushSize',modal);if(brushSize)brushSize.disabled=areaTool==='polygon';
   const autoFillBtn=$('#lpAutoFillLawn',modal);if(autoFillBtn)autoFillBtn.hidden=mode!=='area'||itemCatalog()?.group!=='lawns';
   const doneBtn=$('#lpFinish',modal);if(doneBtn){doneBtn.hidden=mode==='area'&&areaTool!=='polygon';doneBtn.textContent=mode==='path'&&pathInput==='brush'?'✓ Готово':mode==='area'?'✓ Залить область':mode==='strip'?'✓ Создать полосу':'✓ Завершить'}
  const areaMaterials=$('#lpAreaMaterials',modal);
  if(areaMaterials){const g=category;areaMaterials.innerHTML=['lawns','fills','ponds'].includes(g)?'<div class="lp-area-group" data-current-category="'+g+'"><strong>'+({lawns:'ГАЗОНЫ · 10 ВИДОВ',fills:'ОТСЫПКИ · ВЫБОР ПОКРЫТИЯ',ponds:'ВОДОЁМЫ · ВЫБЕРИТЕ ТИП ВОДЫ'})[g]+'</strong>'+CATALOG.filter(x=>x.group===g).map(x=>'<button type="button" data-area-material="'+x.id+'" class="'+(chosen===x.id?'active':'')+'" aria-pressed="'+(chosen===x.id)+'"><img src="'+(x.group==='lawns'?lawnPlanTexture(x.id,true):x.group==='ponds'?waterCardR372(x.id):cardPhotoURL(x))+'" alt=""><span>'+esc(x.name)+'</span></button>').join('')+'</div>':'';}
 }
 function field(name,label,value,min,max,step=.05){return `<label>${label}<input data-field="${name}" type="number" value="${value}" min="${min}" max="${max}" step="${step}"></label>`}
 function lawnZoneFieldsP53(o){const v=o.autoFill?doc.lawn||{}:o.lawnSettings||doc.lawn||{},row=(k,label,min,max,def)=>'<label class="lp-lawn-setting-p53"><span>'+label+'</span><input type="number" min="'+min+'" max="'+max+'" step="1" data-lawn-setting-p53="'+k+'" value="'+(v[k]??def)+'"></label>';return '<details open><summary>Настройки 3D-травы</summary>'+row('density','Плотность, %',45,160,100)+(o.catalogId==='wheat'?row('wheatHeight','Высота колосьев, см',35,140,76):row('height','Высота травы, %',50,180,100)+row('pressed','Примятость, %',0,100,45))+(['clover','dandelion','dandelionPuff'].includes(o.catalogId)?row('flowers','Количество цветов, %',0,100,75):'')+(o.autoFill?'<small>Основной газон участка в 3D.</small>':'<button type="button" data-lawn-reset-p53>Наследовать параметры участка</button><small>Параметры применяются только к этой зоне в 3D.</small>')+'</details>';}
 const PLANT_STAGES_P54={birch:[[10,6,3.6],[35,16,9],[75,20,13]],oak:[[15,8,5.5],[60,17,15],[150,24,23]],sakura:[[10,3.2,2.6],[35,6.5,6.8],[75,8.8,10.5]],rowan:[[10,3.8,2.25],[35,7.8,5.4],[75,11.2,9]],'ph-fir-sapling':[[10,3.5,2.5],[45,15,6.8],[100,27,10.5]],willow:[[10,5,4],[35,11,11],[75,16,19]],maple:[[18,10,6],[45,17,12],[110,23,19]],apple:[[5,2.6,2.13],[18,5.2,5.6],[50,6.22,7.44]],'thuja-smaragd':[[5,1.09,.49],[15,3.3,1.25],[45,5.43,2.05]]};
 const PLANT_KEY_P54={'ph-fir-sapling':'fir','thuja-smaragd':'thuja'};
 function plantStagesP54(o,e){if(o.catalogId==='pine'){const p=normalizePineGrowth(o.pine);return [[12,5],[40,14],[100,26]].map(([age,h])=>{const d=pineDimensions(h,age,p.pineType);return {...d,age,key:'pine',growth:{...p,age}}});}if(o.catalogId==='spruce')return SPRUCE_STAGES.map(v=>({...spruceDimensions(v.height,v.id),age:v.age,key:'spruce',growth:{age:v.age,type:v.id}}));const arr=PLANT_STAGES_P54[o.catalogId];if(arr)return arr.map(([age,height,diameter])=>{const key=PLANT_KEY_P54[o.catalogId]||o.catalogId;return {age,height,diameter,key,growth:{...o[key],age}}});if(e.group==='shrubs'){if(o.catalogId==='willow-nana')return [{height:.5,diameter:.7},{height:1,diameter:1.4},{height:1.5,diameter:2}];return [.7,1,1.3].map(m=>({height:Math.round((e.height||.9)*m*100)/100,diameter:Math.round((e.diameter||1.2)*m*100)/100}));}return [];}
 function plantInspectorP54(o,e){const stages=plantStagesP54(o,e),age=stages[0]?.key?o[stages[0].key]?.age:null;const active=stages.findIndex(v=>v.age===age&&age!=null||Math.abs(v.height-o.height)<.02&&Math.abs(v.diameter-o.diameter)<.02);const custom=(key,label,min,max,def)=>'<label>'+label+'<input type="number" data-plant-field-p54="'+key+'" min="'+min+'" max="'+max+'" step="1" value="'+def+'"></label>';let html='<section class="lp-selected lp-plant-inspector-p54"><button type="button" data-plan-done>‹ Параметры проекта</button><div class="lp-plant-heading-p54"><img src="'+atelierSymbolP40(e,o)+'" alt=""><div><small>'+(e.group==='trees'?'ДЕРЕВО':'КУСТАРНИК')+'</small><strong>'+esc(e.name)+'</strong></div></div>';
 if(stages.length)html+='<label>Возраст / размер</label><div class="lp-plant-stages-p54">'+stages.map((v,i)=>'<button type="button" data-plant-stage-p54="'+i+'" aria-pressed="'+(i===active)+'">'+['Молодое','Взрослое','Зрелое'][i]+(v.age?'<small>'+v.age+' лет</small>':'')+'</button>').join('')+'</div>';
 html+='<strong>Размеры</strong>'+field('object.height','Высота, м',o.height,.15,40,.1)+field('object.diameter','Диаметр кроны, м',o.diameter,.1,30,.1)+field('object.rotation','Поворот, °',o.rotation,-360,360,1);
 if(o.catalogId==='pine')html+='<label>Форма кроны<select data-plant-field-p54="pine.pineType">'+PINE_TYPES.map(v=>'<option value="'+v.id+'" '+(normalizePineGrowth(o.pine).pineType===v.id?'selected':'')+'>'+esc(v.label)+'</option>').join('')+'</select></label>';
 if(o.catalogId==='apple')html+=custom('apple.density','Плотность листьев, %',20,120,o.apple?.density??85)+custom('apple.fruit','Количество яблок, %',0,100,o.apple?.fruit??55)+custom('apple.blossom','Цветение, %',0,100,o.apple?.blossom??65);
 if(o.catalogId==='thuja-smaragd')html+=custom('thuja.density','Плотность хвои, %',35,125,o.thuja?.density??100)+custom('thuja.irregularity','Неоднородность, %',0,100,o.thuja?.irregularity??38);
 if(e.group==='shrubs')html+='<label>Вариант формы<select data-plant-field-p54="variant">'+[1,2,3].map(v=>'<option value="'+v+'" '+(Number(o.variant||1)===v?'selected':'')+'>Вариант '+v+'</option>').join('')+'</select></label>';
 return html+'<details><summary>Точные координаты и перемещение</summary><div class="lp-two">'+field('object.x','X, м',o.x,0,doc.site.width)+field('object.y','Y, м',o.y,0,doc.site.height)+'</div><div class="lp-action-grid"><button data-nudge="left">← 0,5 м</button><button data-nudge="up">↑ 0,5 м</button><button data-nudge="down">↓ 0,5 м</button><button data-nudge="right">→ 0,5 м</button></div></details><div class="lp-two"><button data-duplicate-object>＋ Копия</button><button data-delete>Удалить</button></div><small>Размеры и поддерживаемые параметры сохраняются в общей 3D-модели.</small></section>';}
 function drawInspector(){
  const root=$('#lpInspector',modal);if(!root)return;
  if(lineP56.line()){modal.dataset.contextP54=mode==='plantline'?'placement':'object';root.dataset.context='object';root.innerHTML=lineP56.panel();return;}
  const fence=selectedFenceP55();if(mode==='select'&&fence){modal.dataset.contextP54='object';root.dataset.context='object';root.innerHTML=fencePanel(fence,Math.min(fenceSideP55,fence.points.length-2));return;}
  if(mode==='fence'){modal.dataset.contextP54='placement';root.dataset.context='object';root.innerHTML='<section class="lp-selected lp-plant-inspector-p54"><strong>СОЗДАНИЕ ЗАБОРА</strong><label>Тип ограждения<select data-fence-field-p55="draftStyle">'+Object.entries(FENCE_STYLES).map(([k,v])=>'<option value="'+k+'" '+(k===fenceStyleP55?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><small>Поставьте точки на генплане. Минимум две точки.</small><button data-fence-perimeter-p55>По всему периметру</button><button data-fence-draw-p55>Перейти к рисованию</button><button data-fence-finish-p55 '+(points.length<2?'disabled':'')+'>✓ Завершить забор</button><button data-fence-close-p55>Отменить черновик</button></section>';return;}
  const chosenObj=selectedPlanObject(),chosenEntry=byId(chosenObj?.catalogId);modal.dataset.contextP54=mode==='place'?'placement':selected?'object':'project';if(!mobilePlan())modal.dataset.inspectorContext='';root.dataset.pondP50='false';
  if(mode==='place'){const entry=itemCatalog();root.innerHTML='<section class="lp-selected lp-plant-inspector-p54"><strong>РАЗМЕЩЕНИЕ ОБЪЕКТОВ</strong>'+(entry?'<img class="lp-pond-preview-p50" src="'+(isPlantP54(entry)?atelierSymbolP40(entry):cardPhotoURL(entry))+'" alt=""><strong>'+esc(entry.name)+'</strong>':'')+(isPlantP54(entry)?'<div class="lp-two"><button data-plant-mode-p54="single" aria-pressed="'+!repeatPlantP54+'">Одиночная</button><button data-plant-mode-p54="repeat" aria-pressed="'+repeatPlantP54+'">Непрерывная</button></div>':'')+'<small>Нажмите на свободное место на плане.</small><button data-stop-place-p54 class="lp-stop-place-p54">✓ Завершить размещение</button></section>';return;}
  if(chosenObj&&isPlantP54(chosenEntry)){root.dataset.context='object';root.innerHTML=plantInspectorP54(chosenObj,chosenEntry);return;}
  const lawnSelected=selectedPlanObject();if(lawnSelected?.type==='lawns'){root.dataset.context='object';root.innerHTML='<section class="lp-selected lp-pond-p50"><button data-plan-done>← Все параметры проекта</button><img class="lp-pond-preview-p50" src="'+lawnPlanTexture(lawnSelected.catalogId,true)+'" alt=""><strong>ГАЗОН · '+(lawnSelected.autoFill?'ВЕСЬ УЧАСТОК':'ОТДЕЛЬНАЯ ЗОНА')+'</strong><label>Тип газона<select data-field="object.catalogId">'+CATALOG.filter(x=>x.group==='lawns').map(x=>'<option value="'+x.id+'" '+(x.id===lawnSelected.catalogId?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label><div class="lp-pond-metrics-p50"><div><small>Площадь контура</small><b>'+num(polygonArea(lawnSelected.points),2)+' м²</b></div><div><small>Вершины</small><b>'+lawnSelected.points.length+'</b></div></div>'+lawnZoneFieldsP53(lawnSelected)+'<small>Перемещайте вершины на плане. 3D использует соответствующий профиль газона.</small><button data-delete>Удалить зону</button></section>';return;}
  const pond=selectedPlanObject(),isPond=pond?.type==='ponds',drawingPond=['area','fillshape'].includes(mode)&&itemCatalog()?.group==='ponds';root.dataset.pondP50=String(!!(isPond||drawingPond));if(isPond){const e=byId(pond.catalogId),perim=lineLength([...pond.points,pond.points[0]]);root.dataset.context='object';root.innerHTML='<section class="lp-selected lp-pond-p50"><button type="button" data-plan-done>← Все параметры проекта</button><img class="lp-pond-preview-p50" src="'+waterCardR372(pond.catalogId)+'" alt=""><strong>'+esc(e.name)+'</strong><div class="lp-pond-metrics-p50"><div><small>Площадь</small><b>'+num(polygonArea(pond.points)-(pond.holes||[]).reduce((a,h)=>a+polygonArea(h),0),2)+' м²</b></div><div><small>Берег</small><b>'+num(perim,2)+' м</b></div></div><details open><summary>Геометрия</summary>'+fillInspectorP48(pond)+waterContourToolsP49(pond)+(pond.fillShape?'':'<details><summary>Точные координаты · '+pond.points.length+' точек</summary><div class="lp-vertices">'+pond.points.map((p,i)=>'<div><span>'+(i+1)+'</span><input data-vertex="'+i+'" data-axis="x" type="number" step=".05" value="'+p.x+'"><input data-vertex="'+i+'" data-axis="y" type="number" step=".05" value="'+p.y+'"></div>').join('')+'</div></details>')+'</details><details><summary>Перемещение и поворот</summary><div class="lp-action-grid"><button data-nudge="left">← 0,5 м</button><button data-nudge="up">↑ 0,5 м</button><button data-nudge="down">↓ 0,5 м</button><button data-nudge="right">→ 0,5 м</button><button data-rotate-object="-15">↶ −15°</button><button data-rotate-object="15">↷ +15°</button><button data-duplicate-object>＋ Копия</button></div></details><button type="button" data-delete>Удалить пруд</button></section>';return;}if(drawingPond){root.dataset.context='object';root.innerHTML='<section class="lp-selected lp-pond-p50"><strong>СОЗДАНИЕ ПРУДА</strong><img class="lp-pond-preview-p50" src="'+waterCardR372(chosen)+'" alt=""><strong>'+esc(itemCatalog().name)+'</strong><small>Выберите форму и задайте берег на генплане.</small><div class="lp-two">'+['circle','square','rectangle','area'].map(k=>'<button type="button" data-fill-p48="'+k+'" aria-pressed="'+(waterToolP49===k)+'">'+fillNamesP48[k]+'</button>').join('')+'</div><small>После создания доступны размеры и точки контура.</small><button type="button" data-fill-end-p48>Отменить рисование</button></section>';return;}
  const h=doc.house,r=report(doc);
  const atmo=doc.atmosphere||{time:'day',season:'summer',weather:'sunny'};
  const sceneSelect=(key,label)=>'<label>'+label+'<select data-atmo="'+key+'">'+SCENE_OPTIONS[key].map(([v,n])=>'<option value="'+v+'" '+(atmo[key]===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
  let html=`<h3>Параметры</h3><section class="lp-atmosphere" data-inspector-scope="general"><strong>☀ АТМОСФЕРА СЦЕНЫ</strong><div class="lp-atmo-fields">${sceneSelect('time','Время дня')}${sceneSelect('season','Сезон')}${sceneSelect('weather','Погода')}</div><small>Влияет на свет, тени и GPT Image. Геометрия участка не меняется.</small></section><section id="lpSiteSectionP41" data-inspector-scope="site"><strong>УЧАСТОК · МЕТРЫ</strong><div class="lp-two">${field('site.width','Ширина, м',doc.site.width,5,500)}${field('site.height','Длина, м',doc.site.height,5,500)}</div>${field('north','Север · поворот °',doc.north,0,360,1)}<label class="lp-check"><input type="checkbox" data-field="northVerified" ${doc.northVerified?'checked':''}> Направление севера подтверждено</label><label class="lp-check"><input type="checkbox" data-field="verified" ${doc.verified?'checked':''}> Размеры проверены</label><small>Снимок без измерений не считается точной геометрией. Масштаб не меняет размеры объектов.</small></section>`;
  html+=edgePanel();
  if(selected==='house')html+='<section data-inspector-scope="house">'+placementPanel()+'</section>';
  if(doc.site.boundary)html+=`<section data-inspector-scope="site"><strong>УГЛЫ ГРАНИЦЫ · КООРДИНАТЫ В МЕТРАХ</strong><p>Введите точные координаты каждого угла участка.</p><div class='lp-vertices'>${doc.site.boundary.map((p,i)=>`<div><button type="button" data-edge-index="${i}" aria-label="Выровнять сторону к углу ${i+1}">${i+1}</button><input type='number' aria-label='X угла ${i+1}' data-boundary='${i}' data-axis='x' step='.05' value='${p.x}'><input type='number' aria-label='Y угла ${i+1}' data-boundary='${i}' data-axis='y' step='.05' value='${p.y}'></div>`).join('')}</div></section>`;
  html+=`<section data-inspector-scope="house"><strong>СТРОЕНИЕ · ВИД СВЕРХУ</strong><button type="button" data-import-house-p41 class="lp-import-house-p41">＋ Импорт своего дома · GLB / FBX</button><small>Габариты из модели синхронизируются с генпланом.</small><label>Тип<select data-field="house.type">${[['house','Дом'],['bath','Баня'],['garage','Гараж'],['gazebo','Беседка'],['outbuilding','Хозпостройка']].map(([v,t])=>`<option value="${v}" ${h.type===v?'selected':''}>${t}</option>`).join('')}</select></label><div class="lp-two">${field('house.width','Ширина м',h.width,2,60)}${field('house.height','Длина м',h.height,2,60)}</div><div class="lp-two">${field('house.x','X центра м',h.x,0,500)}${field('house.y','Y центра м',h.y,0,500)}</div>${field('house.rotation','Поворот °',h.rotation,-360,360,1)}<label>Кровля<select data-field="house.roof"><option value="gable" ${h.roof==='gable'?'selected':''}>Двускатная</option><option value="hip" ${h.roof==='hip'?'selected':''}>Вальмовая</option><option value="flat" ${h.roof==='flat'?'selected':''}>Плоская</option></select></label><label>Фото строения<input type="file" id="lpHousePhoto" accept="image/png,image/jpeg,image/webp"></label><button type="button" data-generate="roof" ${!h.photo?'disabled':''}>GPT Image 2.6 · кровля сверху</button><small>Фото ${h.photo?'загружено':'не загружено'}. Генерация не изменяет размеры дома.</small></section>`;
  html+=`<section data-inspector-scope="general"><strong>ДОПОЛНИТЕЛЬНЫЕ СТРОЕНИЯ</strong><div class='lp-two'><button type='button' data-add-building='bath'>＋ Баня</button><button type='button' data-add-building='garage'>＋ Гараж</button><button type='button' data-add-building='gazebo'>＋ Беседка</button><button type='button' data-add-building='outbuilding'>＋ Хозблок</button></div><small>${doc.buildings.length} дополнительных строений с отдельной геометрией</small></section>`;
   if(selected?.startsWith('building:')){
    const b=doc.buildings.find(x=>x.id===selected.slice(9));
    if(b)html+=`<section class='lp-selected'><strong>${esc(({bath:'Баня',garage:'Гараж',gazebo:'Беседка',outbuilding:'Хозпостройка',house:'Дом'})[b.type])}</strong><div class='lp-two'>${field('aux.width','Ширина м',b.width,2,60)}${field('aux.height','Длина м',b.height,2,60)}</div><div class='lp-two'>${field('aux.x','X центр м',b.x,0,500)}${field('aux.y','Y центр м',b.y,0,500)}</div>${field('aux.rotation','Поворот °',b.rotation,-360,360,1)}<label>Кровля<select data-field='aux.roof'><option value='gable' ${b.roof==='gable'?'selected':''}>Двускатная</option><option value='hip' ${b.roof==='hip'?'selected':''}>Вальмовая</option><option value='flat' ${b.roof==='flat'?'selected':''}>Плоская</option></select></label><label>Фото этого строения<input type='file' id='lpAuxPhoto' accept='image/png,image/jpeg,image/webp'></label><button type='button' data-roof ${b.photo?'':'disabled'}>AI · кровля сверху</button><button type='button' data-delete-building>Удалить строение</button></section>`;
   }
   if(selected&&selected!=='house'&&!selected.startsWith('building:')){
   const obj=doc.objects.find(x=>x.id===selected),segment=obj?.type==='pavers'?segmentSettings(obj):null,entry=byId(segment?.catalogId||obj?.catalogId);
   if(obj&&entry){html+=`<section class="lp-selected"><strong>${esc(entry.name)}</strong>`;
    if(obj.points){if(['fills','ponds'].includes(entry.group))html+=fillInspectorP48(obj);if(entry.group==='ponds')html+=waterContourToolsP49(obj);html+=entry.group==='pavers'?roadLengthPanel(obj)+'<label>Тип брусчатки<select data-field="object.catalogId">'+CATALOG.filter(x=>x.group==='pavers').map(x=>'<option value="'+x.id+'" '+(x.id===(segment?.catalogId||obj.catalogId)?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label>'+field('object.width','Ширина дорожки · м',segment?.width||obj.width,.4,10)+moduleControlsP47(segment?.catalogId||obj.catalogId,segment?.width||obj.width,segment?.rowModule)+'<div class="lp-corner-desktop"><strong>Скругление готовой дорожки</strong>'+cornerControls()+(mode==='corner'?'<button type="button" data-corner-done>✓ Завершить кисть</button>':'')+'</div>':'';
     html+=`<p>${entry.group==='pavers'?'Участок '+(segmentIndex(obj)+1)+' из '+(obj.points.length-1)+' · длина '+num(lineLength(obj.points.slice(segmentIndex(obj),segmentIndex(obj)+2)))+' м':'Площадь '+num(obj.geometry==='strip'?lineLength(obj.points)*obj.width:polygonArea(obj.points))+' м²'}</p><div class="lp-vertices" ${obj.fillShape?'hidden':''}>${obj.points.map((p,i)=>`<div><span>${i+1}</span><input data-vertex="${i}" data-axis="x" type="number" step=".05" value="${p.x}"><input data-vertex="${i}" data-axis="y" type="number" step=".05" value="${p.y}"></div>`).join('')}</div>`;
    }else{html+=`<div class="lp-two">${field('object.x','X м',obj.x,0,500)}${field('object.y','Y м',obj.y,0,500)}</div>${field('object.diameter',entry.id==='pool-fixed'?'Длина бассейна · м':entry.group==='pools'?'Диаметр бассейна · м':'Диаметр кроны/объекта м',obj.diameter,.1,30)}${entry.group==='trees'?field('object.height','Высота дерева · м',obj.height,.5,40,.5):entry.group==='pools'?field('object.height',entry.id==='pool-fixed'?'Глубина чаши · м':'Высота бассейна · м',obj.height,.25,3,.05)+(entry.id==='pool-fixed'?field('object.width','Ширина чаши · м',obj.width,1.5,10,.1):''):''}${field('object.rotation','Поворот °',obj.rotation,-360,360,1)}`;}
    html+='<button type="button" data-delete>Удалить выбранное</button></section>';
   }
  }
  html+=`<section data-inspector-scope="general"><strong>ВЕДОМОСТЬ</strong><div class="lp-totals"><span>Площадь участка <b>${num(r.siteArea)} м²</b></span><span>Пятно дома <b>${num(r.buildingArea)} м²</b></span><span>Прочие строения <b>${num(r.auxBuildingArea)} м²</b></span></div><table><tbody>${Object.entries(r.counts).map(([id,n])=>{const a=byId(id);return `<tr><td>${r.areas[id]!=null?'<button type="button" data-net-material="'+id+'" aria-pressed="'+(id===highlightedMaterial)+'">'+esc(a?.name)+'</button>':esc(a?.name)}</td><td>${r.areas[id]!=null?num(r.areas[id])+' м²':n+' шт.'}</td></tr>`}).join('')}</tbody></table><small>${esc(r.uncertainty)} Нажмите материал для подсветки на плане.</small></section>`;
  const actions=selected?'<section class="lp-selection-actions"><strong>ВЫБРАННЫЙ ОБЪЕКТ</strong><small>Перетаскивайте выделенный объект пальцем. Можно двигать точно по 0,5 м.</small><div class="lp-action-grid"><button type="button" data-nudge="left">← 0,5 м</button><button type="button" data-nudge="up">↑ 0,5 м</button><button type="button" data-nudge="down">↓ 0,5 м</button><button type="button" data-nudge="right">→ 0,5 м</button><button type="button" data-rotate-object="-15">↶ −15°</button><button type="button" data-rotate-object="15">↷ +15°</button><button type="button" data-duplicate-object '+(selected==='house'?'disabled':'')+'>＋ Копия</button><button type="button" data-tool="select">↔ Переместить</button></div></section>':'';
  root.innerHTML=html+actions;
  root.dataset.context=selected==='house'?'house':selected?'object':'site';
  if(selected){for(const node of Array.from(root.children)){if(selected==='house'?node.dataset.inspectorScope!=='house'&&!node.classList.contains('lp-selection-actions'):!node.classList.contains('lp-selected')&&!node.classList.contains('lp-selection-actions'))node.remove();}root.insertAdjacentHTML('afterbegin','<button type="button" data-plan-done>‹ Параметры проекта</button>');const act=$('.lp-selection-actions',root);if(act){const details=document.createElement('details');details.className='lp-selection-actions';details.innerHTML='<summary>Перемещение и копирование</summary>'+act.innerHTML;act.replaceWith(details);}}
 }
 function draw(){if(!modal)return;if(preview&&previewModel!==JSON.stringify(doc))photoVisible=false;drawMap();drawInspector();drawPalette()}
 // A mobile user often chooses a species/material in the library below
 // the map; return to the SAME fixed drawing viewport for placement.
 let mobileDockObserver=null,mobileCatalogGroups=null,siteTapP41=null,catalogPageP46='groups';
 const shortCategoryP46=g=>g.id==='shrubs'?'Кустарники':g.name;
 function syncCatalogP46(){const isMobile=mobilePlan()&&modal.dataset.mobileSheet==='assets';modal.dataset.catalogPage=isMobile?catalogPageP46:'desktop';const bar=$('#lpMobileSheetBar',modal),title=$('#lpMobileSheetTitle',modal);if(bar){const back=$('#lpCatalogBackP46',bar),search=$('#lpCatalogSearchP46',bar);if(back)back.hidden=!isMobile||catalogPageP46!=='items';if(search)search.hidden=!isMobile||catalogPageP46!=='items';if(isMobile&&title)title.textContent=catalogPageP46==='items'?shortCategoryP46(GROUPS.find(g=>g.id===category)||{id:category,name:'Объекты'}):'Каталог объектов';}const box=$('.lp-studio-search',modal);if(box&&isMobile&&catalogPageP46==='groups'){box.hidden=true;box.querySelector('input').value='';}}

 const mobilePlan=()=>window.matchMedia('(max-width:760px)').matches;
 function mobileSheet(name='plan',group){
  if(!modal||!mobilePlan())return;
  const active=name==='plan'?'':name,scope={trees:['trees','shrubs'],lights:['lights'],lawns:['lawns','pavers','fills'],pools:['pools','ponds']};
  mobileCatalogGroups=active==='assets'?(scope[group]||null):null;
  if(active==='assets'){catalogPageP46='groups';const box=$('.lp-studio-search',modal);if(box){box.hidden=true;box.querySelector('input').value='';}}
  if(group&&active==='assets')category=group;
  modal.dataset.inspectorContext=active==='settings'?(selected==='house'?'house':selected?'object':group==='site'?'site':'general'):'';
  if(modal.dataset.mobileSheet==='assets'&&active!=='assets'&&itemCatalog()?.group)category=itemCatalog().group;
  modal.dataset.mobileSheet=active;
  const bar=$('#lpMobileSheetBar',modal),shade=$('#lpMobileSheetShade',modal),layers=$('#lpLayers',modal);
  if(layers)layers.open=active==='layers';
  if(bar){bar.hidden=!active;const dest=({assets:$('.lp-sidebar',modal),settings:$('.lp-properties',modal),layers,tools:$('.lp-path-controls',modal),more:$('#lpMobileMore',modal),draw:$('#lpMobileDrawMenu',modal)})[active];if(dest)dest.prepend(bar);else modal.append(bar);$('#lpMobileSheetTitle',bar).textContent=({assets:group==='pools'?'Вода':group==='lawns'?'Покрытия':group==='trees'?'Растения':group==='lights'?'Освещение':'Каталог объектов',layers:'Слои генплана',settings:modal.dataset.inspectorContext==='site'?'Участок':modal.dataset.inspectorContext==='house'?'Дом':modal.dataset.inspectorContext==='object'?'Параметры объекта':'Параметры проекта',more:'Инструменты',tools:'Настройки инструмента',draw:'Рисование'})[active]||'';}
  if(shade)shade.hidden=!active;
  $$('[data-lp-jump]',modal).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lpJump===(active||'plan'))));
  $$('[data-mobile-main-tool]',modal).forEach(b=>b.setAttribute('aria-pressed',String(active?({assets:'objects',draw:'draw',layers:'layers',more:'more',settings:'more',tools:'draw'})[active]===b.dataset.mobileMainTool:mode==='select'&&b.dataset.mobileMainTool==='select')));
  if(active==='assets')$('.lp-sidebar',modal).scrollTop=0;if(active==='settings')$('.lp-properties',modal).scrollTop=0;
  drawPalette();
 }
 function openSiteSettingsP41(){fenceIdP55=null;selected=null;drawInspector();syncPlanTouchDock();modal.classList.remove('lp-hide-inspector');$('[data-studio-toggle="inspector"]',modal)?.setAttribute('aria-expanded','true');if(mobilePlan())mobileSheet('settings','site');}
 function revealCanvas(){
  if(!modal||!mobilePlan())return;mobileSheet('plan');const layout=$('.lp-layout',modal);if(layout)layout.scrollTop=0;
 }
 function syncMobileContext(){
  const nav=$('.lp-mobile-jump',modal);if(!nav)return;
  const active=['path','area','strip','fillshape','boundary','place','fence','plantline'].includes(mode);
  nav.dataset.mobileContext=active?mode:'';
  const panel=$('#lpMobileContext',nav);if(panel){panel.hidden=!active||mode==='path';const done=$('#lpMobileContextDone',panel);if(done){done.textContent=mode==='plantline'?'Завершить посадку':mode==='fence'?'Завершить забор':mode==='place'?'Завершить посадку':mode==='area'&&areaTool==='polygon'?'Залить область':mode==='strip'?'Закончить':mode==='boundary'?'Сохранить границу':'Готово';done.disabled=['fence','plantline'].includes(mode)&&points.length<2||(mode==='area'&&areaTool==='polygon'&&points.length<3)||(mode==='boundary'&&points.length<3);}}
  $$('[data-mobile-main-tool]',modal).forEach(b=>{const k=b.dataset.mobileMainTool,activeSheet=modal.dataset.mobileSheet,on=activeSheet?({assets:'objects',draw:'draw',layers:'layers',more:'more',settings:'more',tools:'draw'})[activeSheet]===k:k==='select'?mode==='select':k==='objects'?mode==='place':k==='draw'?['path','area','strip','fillshape','boundary','measure','level','utility','engineering','corner'].includes(mode):false;b.setAttribute('aria-pressed',String(on));});
  const poolSettings=$('#lpMobilePoolSettings',nav);if(poolSettings)poolSettings.hidden=!(mode==='select'&&selectedPlanObject()?.type==='pools');
  const material=$('#lpMobileDrawMaterial',nav);if(material)material.textContent=(itemCatalog()?.name||'Материал')+' · настройки';
 }
 function syncAutoLawn(){
  const background=doc.objects.find(o=>o.autoFill&&o.type==='lawns');
  if(background)background.points=(doc.site.boundary||rectBoundary(doc.site.width,doc.site.height)).map(p=>({...p}));
 }
 function autoFillLawn(){
  const entry=itemCatalog();if(entry?.group!=='lawns')return;
  const previous=doc.objects.find(o=>o.autoFill&&o.type==='lawns');
  checkpoint();
  doc.lawn={...doc.lawn,profile:entry.id};
  // One site-wide lawn is authoritative; historical brush strokes are replaced,
  // while paths, ponds, buildings, plants and every other category are untouched.
  doc.objects=doc.objects.filter(o=>!(o.type==='lawns'&&o.autoFill));
  doc.objects.unshift({id:previous?.id||uid(),catalogId:entry.id,type:'lawns',
   points:(doc.site.boundary||rectBoundary(doc.site.width,doc.site.height)).map(p=>({...p})),
   width:1.2,autoFill:true,holes:(previous?.holes||[]).map(h=>h.map(p=>({...p})))});
  points=[];brush=null;selected=null;mode='select';save();draw();revealCanvas();
  say('Газон «'+entry.name+'» автоматически заполнил участок. Дорожки, водоёмы и постройки останутся поверх него. Ластик — в верхней панели.');
 }
 function eraseAreaStroke(stroke,polygon){
  const box=points=>({minX:Math.min(...points.map(p=>p.x)),maxX:Math.max(...points.map(p=>p.x)),
   minY:Math.min(...points.map(p=>p.y)),maxY:Math.max(...points.map(p=>p.y))});
  const a=box(polygon);
  const touched=doc.objects.filter(obj=>{
   if(!['lawns','fills','ponds'].includes(obj.type)||!obj.points?.length)return false;
   const b=box(obj.points),pad=obj.type==='fills'&&obj.geometry==='strip'?obj.width/2:0;
   return a.maxX>=b.minX-pad&&a.minX<=b.maxX+pad&&a.maxY>=b.minY-pad&&a.minY<=b.maxY+pad;
  });
  if(!touched.length){say('В этой области нечего стирать.');return;}
  checkpoint();
  for(const obj of touched){
   obj.holes=(obj.holes||[]).slice(-127);
   obj.holes.push(polygon.map(p=>({...p})));
  }
  save();say('Ластик удалил покрытие по проведённой линии. Отменить: ↶');
 }
 function setMode(v){
  placement=null;edgeEdit=null;highlightedMaterial='';
  lineP56.clear();fenceIdP55=null;
  materialsOpenP49=false;fillGestureP48=null;cancelPathStroke();cancelCornerStroke();const wasArea=mode==='area',group=itemCatalog()?.group;
  mode=v;points=[];pathDraftSource=null;selected=null;selectedSegmentIndex=0;brush=null;
  if(v==='strip'&&group!=='fills'){category='fills';chosen='pine-bark'}
  if(v==='area'&&!['lawns','fills','ponds'].includes(group)){category='fills';chosen='pine-bark'}
  if(v==='area'&&(!wasArea||group==='ponds'||group==='fills'))areaTool=group==='lawns'?'brush':'polygon';
  if(v==='path'&&group!=='pavers'){category='pavers';chosen='concrete-pavers'}
  if(v==='area'&&itemCatalog()?.group==='lawns'&&!lawnZoneP52){autoFillLawn();return}
  revealCanvas();draw();
  if(v==='strip'){ $('#lpWidth',modal).value=fillWidthP48;say('Отсыпка: укажите начало и конец. Отрезок сохраняется автоматически.');}if(v==='fillshape')say('Задайте размер фигуры перетаскиванием. Отпустите для сохранения.');
  if(v==='area')say(itemCatalog()?.group==='ponds'?'Пруд: ведите кистью по участку. Полная зона воды появляется сразу без точек. Несколько мазков дополняют водоём.':'Заливка: рисуйте кистью или замкните контур лассо, чтобы заполнить всю площадь.');
  if(v==='path')say(pathInput==='brush'?'Кисть активна. Ведите пальцем: плавная форма без привязки.':'Укажите начало и конец дорожки. Один отрезок сохраняется автоматически.');
 }
 function endDrawing(){lineP56.clear();fillGestureP48=null;cancelPathStroke();pathDraftSource=null;if(mode==='corner'){cancelCornerStroke();mode='select';draw();return}points=[];brush=null;drag=null;mode='select';draw();say('Рисование завершено без сохранения черновика. Уже созданные объекты не изменены.');}
 const PATH_SHAPES=[['smooth','Скруглённые'],['free','Прямые'],['orthogonal','Под 90°'],['diagonal','Под 45°']];
 const pathShapeLabel=()=>pathInput==='brush'?'Свободная плавная форма':PATH_SHAPES.find(([id])=>id===pathShape)?.[1]||'Прямые';
 function pathDrawControls(){
  return '<div class="lp-path-inputs"><button type="button" data-path-input="brush" aria-pressed="'+(pathInput==='brush')+'">Свободная кисть</button><button type="button" data-path-input="points" aria-pressed="'+(pathInput==='points')+'">По точкам</button></div><div class="lp-path-shapes">'+PATH_SHAPES.map(([id,label])=>'<button type="button" data-path-shape="'+id+'" aria-pressed="'+(pathInput==='points'&&pathShape===id)+'">'+label+'</button>').join('')+'</div>';
 }
 function pathRounds(p){return p.map((q,i)=>(pathInput==='brush'||pathShape==='smooth')&&i>0&&i<p.length-1?Math.min(5,Math.hypot(q.x-p[i-1].x,q.y-p[i-1].y)*.44,Math.hypot(q.x-p[i+1].x,q.y-p[i+1].y)*.44):0);}
 function simplifyPathStroke(raw,tolerance){
  if(raw.length<3)return raw.slice();
  const keep=new Set([0,raw.length-1]),stack=[[0,raw.length-1]];
  while(stack.length){const [a,b]=stack.pop(),u=raw[a],v=raw[b],dx=v.x-u.x,dy=v.y-u.y,d2=dx*dx+dy*dy;let max=tolerance,index=-1;
   for(let i=a+1;i<b;i++){const p=raw[i],t=d2?clamp(((p.x-u.x)*dx+(p.y-u.y)*dy)/d2,0,1):0,d=Math.hypot(p.x-u.x-dx*t,p.y-u.y-dy*t);if(d>max){max=d;index=i}}
   if(index>=0){keep.add(index);stack.push([a,index],[index,b]);}
  }
  let out=[...keep].sort((a,b)=>a-b).map(i=>raw[i]);if(out.length>110)out=Array.from({length:110},(_,i)=>out[Math.round(i*(out.length-1)/109)]);return out;
 }
 // Equal-distance samples prevent finger speed from changing the smoothing strength.
 function smoothFreehand(raw,width){
  if(raw.length<3)return raw.map(p=>({...p}));
  const clean=[raw[0]],dist=[0];
  for(let i=1;i<raw.length;i++){const p=raw[i],last=clean.at(-1),d=Math.hypot(p.x-last.x,p.y-last.y);if(d>1e-5){clean.push(p);dist.push(dist.at(-1)+d)}}
  const total=dist.at(-1);if(total<.06||clean.length<3)return [raw[0],raw.at(-1)];
  const step=Math.max(.12,Math.min(.30,width*.15),total/900),n=Math.max(2,Math.ceil(total/step)),samples=[];
  let j=1;
  for(let i=0;i<=n;i++){const d=total*i/n;while(j<dist.length-1&&dist[j]<d)j++;const t=(d-dist[j-1])/(dist[j]-dist[j-1]),a=clean[j-1],b=clean[j];samples.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}
  let out=samples;
  const radius=Math.max(2,Math.min(9,Math.round(Math.max(.32,Math.min(1.1,width*.38))/(total/n))));
  for(let pass=0;pass<2;pass++){
   const src=out;out=src.map((p,i)=>{if(i===0||i===src.length-1)return {...p};let x=0,y=0,w=0;const r=Math.min(radius,i,src.length-1-i);for(let k=-r;k<=r;k++){const weight=r+1-Math.abs(k);x+=src[i+k].x*weight;y+=src[i+k].y*weight;w+=weight}return {x:x/w,y:y/w};});
  }
  return simplifyPathStroke(out,Math.max(.035,Math.min(.11,width*.055)));
 }
 function resolvePathStroke(raw){const width=clamp(Number($('#lpWidth',modal)?.value)||1.2,.4,10);return smoothFreehand(raw,width);}
 function reprojectPathDraft(raw,shape,site){
  if(!raw.length)return [];
  if(!['orthogonal','diagonal'].includes(shape))return raw.map(p=>({...p}));
  const out=[{...raw[0]}];for(let i=1;i<raw.length;i++){const p=snapPathPoint(out.at(-1),raw[i],shape,site);if(Math.hypot(p.x-out.at(-1).x,p.y-out.at(-1).y)>.03)out.push(p);}
  return out;
 }
 function switchPathShape(shape){
  if(mode!=='path')return;
  if(!PATH_SHAPES.some(([id])=>id===shape))return;
  if(pathStroke||pointGesture){say('Отпустите палец, чтобы изменить направление.');return;}
  if(pathInput==='brush'){pathInput='points';points=[];pathDraftSource=null;selected=null;}
  cancelPointGesture();pathDraftSource=null;
  pathShape=shape;pointPathShape=shape;pathShapeExplicit=true;
  drawMap();drawPalette();say('Активный режим: '+pathShapeLabel()+'. Новое направление применяется только к следующему отрезку.');
 }
 function cancelPathStroke(){cancelPointGesture();if(pathFrame)cancelAnimationFrame(pathFrame);pathFrame=0;if(pathStroke){points=pathStroke.before;pathDraftSource=pathStroke.beforeSource;pathStroke=null;}}
 function pathStrokeRoute(stroke){return resolvePathStroke(stroke.raw);}
 function commitFreehandPath(route){
  const entry=itemCatalog();if(mode!=='path'||pathInput!=='brush'||entry?.group!=='pavers'||route.length<2||lineLength(route)<.15)return null;
  const width=clamp(Number($('#lpWidth',modal)?.value)||1.2,.4,10);
  const obj={id:uid(),catalogId:entry.id,type:'pavers',points:route.map(p=>({...p})),width,cornerRounds:pathRounds(route),...(draftModuleP47&&MODULE_P47[entry.id]?{segments:route.slice(1).map(()=>({width,catalogId:entry.id,rowModule:draftModuleP47}))}:{})};
  checkpoint();doc.objects.push(obj);syncAutoLawn();save();return obj;
 }
 function updatePathStroke(){pathFrame=0;if(!pathStroke)return;points=pathStrokeRoute(pathStroke);drawMapBrush();syncPathFinishDock();}
 function samplePathStroke(p){const raw=pathStroke.raw,last=raw.at(-1);if(Math.hypot(last.x-p.x,last.y-p.y)<.085)return;raw.push(p);if(raw.length>1200)pathStroke.raw=raw.filter((_,i)=>i%2===0||i===raw.length-1);if(!pathFrame)pathFrame=requestAnimationFrame(updatePathStroke);}
 function cancelPointGesture(){pointGesture=null;pointPreview=null;}
 function pointDrawing(){return mode==='path'&&pathInput==='points';}
 function pointSegmentInfo(a,b,site){
  const dx=b.x-a.x,dy=b.y-a.y,edge=site.boundary?.length>1?{x:site.boundary[1].x-site.boundary[0].x,y:site.boundary[1].y-site.boundary[0].y}:{x:1,y:0};
  const angle=((Math.atan2(dy,dx)-Math.atan2(edge.y,edge.x))*180/Math.PI+360)%360;
  return {length:Math.hypot(dx,dy),angle:Math.round(angle)%360};
 }
 function pointPreviewMarkup(){
  if(!pointDrawing()||!pointPreview||!points.length)return '';
  const a=points.at(-1),b=pointPreview,{length,angle}=pointSegmentInfo(a,b,doc.site);if(length<.03)return '';
  const width=clamp(Number($('#lpWidth',modal)?.value)||1.2,.4,10),fs=planFontSize(),dx=(b.x-a.x)/length,dy=(b.y-a.y)/length,span=Math.max(doc.site.width,doc.site.height),mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},label=num(length,2)+' м · '+angle+'°';
  const x=mid.x-dy*(width/2+fs*.8),y=mid.y+dx*(width/2+fs*.8);
  return pavingPattern('lpLivePaving',itemCatalog())+'<path d="'+dline([{x:a.x-dx*span,y:a.y-dy*span},{x:b.x+dx*span,y:b.y+dy*span}])+'" fill="none" stroke="#e7cf8f" stroke-width=".07" stroke-dasharray=".28 .20"/><path d="'+dline([a,b])+'" fill="none" stroke="#f8dc9c" stroke-width="'+(width+.12)+'" stroke-linecap="butt"/><path d="'+dline([a,b])+'" fill="none" stroke="url(#lpLivePaving)" stroke-width="'+width+'" stroke-linecap="butt" opacity=".88"/><circle cx="'+b.x+'" cy="'+b.y+'" r=".19" fill="#fff0c5" stroke="#a46e35" stroke-width=".06"/><text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" font-size="'+fs*.85+'" font-weight="600" fill="#292b27" stroke="#fff1d5" stroke-width="'+fs*.16+'" paint-order="stroke" stroke-linejoin="round">'+label+'</text>';
 }
 function updatePointPreview(p){pointPreview=p&&points.length?pathPoint(p):null;const layer=$('#lpPointPreview',modal);if(layer)layer.innerHTML=pointPreviewMarkup();}
 function pathPoint(p){
  if(mode!=='path'||pathInput==='brush'||['free','smooth'].includes(pathShape)||!points.length)return p;
  return snapPathPoint(points.at(-1),p,pathShape,doc.site);
 }
 function addObject(p){const entry=itemCatalog();if(!entry)return;const obj={id:uid(),catalogId:entry.id,type:entry.group,x:p.x,y:p.y,diameter:entry.diameter||1,height:entry.group==='trees'?(TREE_HEIGHT_M[entry.id]||12):entry.group==='shrubs'?(entry.id==='willow-nana'?1:entry.height||.9):.9,rotation:0,...(entry.group==='pools'?poolDimensions({catalogId:entry.id}):{})};if(entry.group==='pools'&&!poolFootprint(obj,.2).every(p=>isInside(p,doc.site.boundary||rectBoundary(doc.site.width,doc.site.height)))){say('Чаша должна целиком помещаться внутри участка.');return;}checkpoint();doc.objects.push(obj);selected=obj.id;placementCount++;const single=entry.group==='pools'||isPlantP54(entry)&&!repeatPlantP54;if(single)mode='select';save();draw();if(single)showSelectedP54();say(single?'Добавлено: '+entry.name+'. Настройки справа.':'Добавлено: '+placementCount+' · '+entry.name+'. Для выхода нажмите «Завершить посадку».');}
 function finish(autoSegment=false){
  if(mode==='plantline'){lineP56.finish();return;}
  if(mode==='fence'){finishFenceP55();return;}
  if(pathStroke||pointGesture)return;cancelPointGesture();
  if(mode==='utility'){if(points.length<2)return;checkpoint();const o={id:activeUtility||uid(),type:utilityType,depth:utilityDepth===''?null:clamp(Number(utilityDepth)||0,0,50),points:points.map(p=>({x:p.x,y:p.y}))};doc.utilityRoutes=[...(doc.utilityRoutes||[]).filter(x=>x.id!==o.id),o];activeUtility='';points=[];mode='select';save();draw();say('Трасса сохранена в проекте.');return;}
  if(mode==='path'&&pathInput==='brush'){points=[];pathDraftSource=null;selected=null;mode='select';pathInput='points';pathShape=pointPathShape;draw();say('Кисть выключена. Все нарисованные дорожки сохранены.');return;}
  if(mode==='boundary'){if(points.length<3)return;if(points.length>80||!simpleContour(points)){say('Проверьте контур: до 80 вершин, без пересечений и совпадающих точек.');return;}checkpoint();doc.site.boundary=points.map(p=>({...p}));doc.verified=false;say('Контур задан. Проверьте координаты и габариты.');}
  else if(['path','strip','area'].includes(mode)){
   if(points.length<(['path','strip'].includes(mode)?2:3))return;
   const entry=itemCatalog();if(!entry)return;
   if((mode==='path'&&entry.group!=='pavers')||(mode==='strip'&&entry.group!=='fills')||(mode==='area'&&!['lawns','fills','ponds'].includes(entry.group))){say('Выберите правильный материал для этого инструмента.');return}
   if(mode==='area'&&entry.group==='lawns'&&!pondValidP50(points)){say('Контур газона должен быть внутри участка и без самопересечений.');return;}
   if(mode==='area'&&polygonArea(points)<.025){say('Замкнутая область слишком мала. Добавьте точки по её границе.');return}
   checkpoint();
   const width=mode==='strip'?fillWidthP48:clamp(Number($('#lpWidth',modal)?.value)||1.2,.4,10);
   const obj={id:uid(),catalogId:entry.id,type:entry.group,points:points.map(p=>({...p})),width,...(mode==='path'?{cornerRounds:pathRounds(points),...(draftModuleP47&&MODULE_P47[entry.id]?{segments:points.slice(1).map(()=>({width,catalogId:entry.id,rowModule:draftModuleP47}))}:{})}:mode==='strip'?{geometry:'strip'}:{})};
   doc.objects.push(obj);selected=obj.id;selectedSegmentIndex=0;
   say(mode==='path'?'Дорожка '+num(lineLength(points),1)+' м сохранена. '+(autoSegment?'Рисуйте следующий отрезок.':'Режим выбора активен.'):mode==='strip'?'Полоса '+num(lineLength(points),1)+' м × '+num(width,2)+' м сохранена. Рисуйте следующую.':'Площадь '+num(polygonArea(points),1)+' м² залита материалом без разрывов.');
  }
  const continuePath=autoSegment&&(mode==='strip'||mode==='path'&&pathInput==='points'),nextMode=mode;if(continuePath)selected=null;points=[];pathDraftSource=null;mode=continuePath?nextMode:'select';syncAutoLawn();save();draw();if(!continuePath){revealCanvas();if(['ponds','lawns'].includes(selectedPlanObject()?.type)){openPondInspectorP50();if(mobilePlan())mobileSheet('settings');}}
 }
 function selectedPlanObject(){return selected==='house'?doc.house:selected?.startsWith('building:')?doc.buildings.find(b=>b.id===selected.slice(9)):doc.objects.find(o=>o.id===selected)}
 function nudgeSelected(direction,step=.5){
  const o=selectedPlanObject();if(!o)return;
  const d=step===.1?.1:.5;
  const vector={left:[-d,0],right:[d,0],up:[0,-d],down:[0,d]}[direction];if(!vector)return;
  const [dx,dy]=vector;
  if(Array.isArray(o.points)){
   const moved=translatePoints(o.points,dx,dy,doc.site);
   checkpoint();o.points=moved;
  }else{
   const x=clamp(Number(o.x||0)+dx,0,doc.site.width),y=clamp(Number(o.y||0)+dy,0,doc.site.height);
   if(x===o.x&&y===o.y)return;
   checkpoint();o.x=x;o.y=y;
  }
  save();draw();say('Сдвиг на '+(step===.1?'10':'50')+' см сохранён. Кнопка ↶ отменит.');
 }
 function spinSelected(degrees){
  const o=selectedPlanObject();if(!o)return;
  if(Array.isArray(o.points)){if(!['fills','ponds'].includes(o.type))return say('Поворот контура выполняйте редактированием его вершин.');const center={x:o.points.reduce((n,v)=>n+v.x,0)/o.points.length,y:o.points.reduce((n,v)=>n+v.y,0)/o.points.length},a=degrees*Math.PI/180,rotate=p=>({x:center.x+(p.x-center.x)*Math.cos(a)-(p.y-center.y)*Math.sin(a),y:center.y+(p.x-center.x)*Math.sin(a)+(p.y-center.y)*Math.cos(a)}),pts=o.points.map(rotate);if(!fillWithinP48(pts)){say('Поворот выходит за границы участка.');return;}checkpoint();o.points=pts;if(o.holes)o.holes=o.holes.map(h=>h.map(rotate));syncAutoLawn();save();draw();return;}
  checkpoint();o.rotation=((Number(o.rotation)||0)+degrees+360)%360;
  save();draw();say('Поворот '+degrees+'° сохранён.');
 }
 function copySelectedPlan(){
  if(!selected||selected==='house')return;
  const o=selectedPlanObject();if(!o)return;
  checkpoint();const copy=JSON.parse(JSON.stringify(o));copy.id=uid();
  if(Array.isArray(copy.points))copy.points=translatePoints(copy.points,.5,.5,doc.site);
  else{copy.x=clamp(Number(copy.x||0)+.5,0,doc.site.width);copy.y=clamp(Number(copy.y||0)+.5,0,doc.site.height);}
  if(selected.startsWith('building:')){doc.buildings.push(copy);selected='building:'+copy.id}
  else{doc.objects.push(copy);selected=copy.id}
  save();draw();say('Копия создана. Переместите её пальцем.');
 }
 function startPointer(e){
  if(busy||pinch||e.button!==0||e.isPrimary===false)return;const p=position(e);if(!p)return;
  if(placement&&e.target.dataset.fitMeasure!==undefined){fitRow=Number(e.target.dataset.fitMeasure);showSelectedP54();const input=modal.querySelector('[data-fit-row="'+fitRow+'"][data-fit-key=value]');input?.focus();input?.select();e.preventDefault();return;}
  if(mode==='select'&&placement&&e.target.dataset.fitKind){placement[fitRow][e.target.dataset.fitKind]=Number(e.target.dataset.fitIndex);draw();showSelectedP54();e.preventDefault();return;}
  if(mode==='select'&&e.target.dataset.siteCorner!==undefined){edgeEdit={index:Number(e.target.dataset.siteCorner),angle:0};openSiteSettingsP41();drawMap();e.preventDefault();return;}
  if(mode==='select'&&e.target.dataset.roadSize){showSelectedP54();const input=modal.querySelector(e.target.dataset.roadSize==='length'?'[data-road-length]':'[data-field="object.width"]');input?.focus();input?.select();e.preventDefault();return;}
  highlightedMaterial='';edgeEdit=null;
  if(['select','plantline'].includes(mode)&&lineP56.pointer(e,p)){e.preventDefault();return;}
  if(mode==='fence'){if(!points.length||Math.hypot(p.x-points.at(-1).x,p.y-points.at(-1).y)>=.3){if(points.length>=110){say('Максимум 110 точек. Завершите забор.');return;}points.push(p);draw();}e.preventDefault();return;}
  if(mode==='select'){const hit=e.target.closest('[data-fence-id-p55]');if(hit){fenceIdP55=hit.dataset.fenceIdP55;fenceSideP55=Number(hit.dataset.fenceSideP55)||0;selected=null;draw();showSelectedP54();e.preventDefault();return;}fenceIdP55=null;}
  if(['strip','fillshape'].includes(mode)){if(fillGestureP48)return;fillGestureP48={pointer:e.pointerId,start:mode==='strip'&&points.length?points[0]:p,end:p,first:!points.length};photoVisible=false;try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}drawMapBrush();e.preventDefault();return;}
  if(mode==='level'){checkpoint();doc.elevationMarks=[...(doc.elevationMarks||[]),{id:uid(),x:p.x,y:p.y,z:clamp(Number(levelZ)||0,-500,500),label:levelLabel.slice(0,60)}];save();draw();e.preventDefault();return;}
  if(mode==='measure'){if(measurement){measurement=null;points=[];}const candidates=[{...doc.house,anchor:'house'},...doc.buildings.map(o=>({...o,anchor:'building:'+o.id})),...doc.objects.filter(o=>!o.points).map(o=>({...o,anchor:'object:'+o.id}))];const a=objectSnap?candidates.find(o=>Math.hypot(o.x-p.x,o.y-p.y)<.001):null;points.push(a?{...p,anchor:a.anchor}:p);if(points.length===2){measurement=points.slice();points=[];}drawMap();e.preventDefault();return;}
  if(mode==='utility'){if(activeUtility&&!points.length){activeUtility='';}if(points.length<110&&(!points.length||Math.hypot(p.x-points.at(-1).x,p.y-points.at(-1).y)>.02))points.push(p);drawMap();e.preventDefault();return;}
  if(mode==='engineering'){const snapshot=readClearExtras(),spec=ENGINEERING_POINTS[engineeringType];if(!snapshot||!spec){say('Не удалось прочитать инженерный каталог.');return;}try{const next=[...snapshot.items,{id:uid(),type:engineeringType,x:p.x,y:p.y,rotation:0,width:spec[2],depth:utilityDepth===''?null:clamp(Number(utilityDepth)||0,0,50)}];localStorage.setItem(extraKey(),JSON.stringify(next));checkpoint(snapshot);save();draw();say(spec[0]+' · добавлено в общий 3D-каталог.');}catch{say('Не удалось сохранить инженерный объект.');}e.preventDefault();return;}
  if(mode==='path'&&pathInput==='brush'){
   if(pathStroke)return;
   points=[];pathDraftSource=null;selected=null;photoVisible=false;
   pathStroke={pointer:e.pointerId,before:[],beforeSource:null,raw:[p]};
   points=pathStrokeRoute(pathStroke);try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}
   drawMapBrush();syncPathFinishDock();e.preventDefault();return;
  }
  if(pointDrawing()){
   if(pointGesture)return;
   if(points.length>=110){say('Максимум 110 точек. Завершите дорожку.');return;}
   const first=!points.length;pointGesture={pointer:e.pointerId,first};photoVisible=false;
   if(first){points.push({...p});drawMapBrush();syncPathFinishDock();}
   try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}updatePointPreview(p);e.preventDefault();return;
  }
  if(mode==='corner'){const obj=selectedPlanObject();if(obj?.type!=='pavers')return;obj.cornerRounds=normalizeCornerRounds(obj.cornerRounds,obj.points.length);cornerStroke={id:obj.id,pointer:e.pointerId,before:obj.cornerRounds.slice(),last:p,touched:new Set(),changed:false};try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}stampCorner(p);e.preventDefault();return;}
  if(mode==='area'&&['brush','eraser'].includes(areaTool)){
   if(areaTool!=='eraser'&&!['lawns','fills','ponds'].includes(itemCatalog()?.group))return;
   brush={pointer:e.pointerId,points:[p],diameter:clamp(Number($('#lpBrushSize',modal)?.value)||1.5,.5,12)};
   try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}
   drawMapBrush();e.preventDefault();return;
  }
  if(['path','strip','area','boundary'].includes(mode)){
   const q=pathPoint(p);
   if(mode==='area'&&areaTool==='polygon'&&points.length>=3&&Math.hypot(q.x-points[0].x,q.y-points[0].y)<Math.max(.35,Math.min(doc.site.width,doc.site.height)*.015)){finish();return}
   if(points.length&&Math.hypot(q.x-points.at(-1).x,q.y-points.at(-1).y)<.03)return;
   if(points.length>=110){say('Максимум 110 точек на один контур. Завершите фигуру.');return}
   if(mode==='path'){
    if(!points.length||pathDraftSource?.kind!=='points')pathDraftSource={raw:points.map(v=>({...v})),kind:'points'};
    pathDraftSource.raw.push({...p});
   }
   points.push(q);drawMap();drawPalette();e.preventDefault();return
  }
  if(mode==='place'){addObject(p);e.preventDefault();return}
  const edge=e.target.closest('[data-pond-edge]');if(edge){const o=doc.objects.find(v=>v.id===edge.dataset.object),i=Number(edge.dataset.pondEdge);if(o?.type==='ponds'&&o.points.length<512){const a=o.points[i],b=o.points[(i+1)%o.points.length],pts=o.points.slice();pts.splice(i+1,0,{x:(a.x+b.x)/2,y:(a.y+b.y)/2});if(pondValidP50(pts)){checkpoint();o.points=pts;delete o.fillShape;save();draw();say('Добавлена точка берега.');}}e.preventDefault();return;}
  const node=e.target.closest('[data-object]'),house=e.target.closest('[data-house]'),aux=e.target.closest('[data-building]');
  const previousSelected=selected;
  selected=node?.dataset.object||(aux?'building:'+aux.dataset.building:house?'house':null);
  if(doc.objects.find(o=>o.id===selected)?.autoFill){drag=null;siteTapP41={id:e.pointerId,x:e.clientX,y:e.clientY,path:selected};try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}e.preventDefault();return;}
  if(node?.dataset.pathSegment!==undefined)selectedSegmentIndex=Number(node.dataset.pathSegment);else if(previousSelected!==selected)selectedSegmentIndex=0;
  if(!selected){siteTapP41={id:e.pointerId,x:e.clientX,y:e.clientY};try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}return;}
  const obj=selected==='house'?doc.house:selected.startsWith('building:')?doc.buildings.find(b=>b.id===selected.slice(9)):doc.objects.find(x=>x.id===selected),control=e.target.closest('[data-vertex]');
  if(obj?.type==='pavers'&&!control){drag=null;siteTapP41={id:e.pointerId,x:e.clientX,y:e.clientY,path:selected};try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}e.preventDefault();return;}
  if(node?.tagName==='g'&&node.firstElementChild?.tagName==='title'){draw();syncPlanTouchDock();return;}
  drag={pointer:e.pointerId,id:selected,index:control?Number(control.dataset.vertex):null,start:p,client:{x:e.clientX,y:e.clientY},didMove:false,original:JSON.parse(JSON.stringify(obj))};
  try{$('#lpSvg',modal).setPointerCapture(e.pointerId)}catch{}drawInspector();syncPlanTouchDock();syncMobilePathActions();
 }
 function movePointer(e){
  if(fillGestureP48?.pointer===e.pointerId){const p=position(e);if(p){fillGestureP48.end=p;drawMapBrush();}e.preventDefault();return;}
  if(pointDrawing()&&e.isPrimary!==false){if(pointGesture?.pointer===e.pointerId||(!pointGesture&&e.pointerType==='mouse'&&points.length)){const p=position(e);if(p)updatePointPreview(p);if(pointGesture)e.preventDefault();}return;}
  if(pathStroke?.pointer===e.pointerId){const p=position(e);if(p)samplePathStroke(p);e.preventDefault();return;}
  if(mode==='corner'){if(e.isPrimary===false)return;const p=position(e);if(!p)return;if(cornerStroke?.pointer===e.pointerId){stampCorner(p,cornerStroke.last);cornerStroke.last=p;e.preventDefault()}else if(!cornerStroke&&e.pointerType!=='touch')updateCornerCursor(p);return;}
  if(brush&&brush.pointer===e.pointerId){
   const p=position(e);if(!p)return;const q=brush.points.at(-1);
   if(Math.hypot(q.x-p.x,q.y-p.y)>=Math.max(.1,brush.diameter*.08))brush.points.push(p);
   if(brush.points.length>105)brush.points=brush.points.filter((_,i)=>i%2===0);
   drawMapBrush();e.preventDefault();return;
  }
  if(!drag||drag.pointer!==e.pointerId)return;
  if(!drag.didMove){if(Math.hypot(e.clientX-drag.client.x,e.clientY-drag.client.y)<7)return;drag.didMove=true;checkpoint();}
  const p=position(e);if(!p)return;const dx=p.x-drag.start.x,dy=p.y-drag.start.y;
  const obj=drag.id==='house'?doc.house:drag.id.startsWith('building:')?doc.buildings.find(b=>b.id===drag.id.slice(9)):doc.objects.find(x=>x.id===drag.id);if(!obj)return;
  if(obj.points){
   if(drag.index!==null){const a=drag.original.points[drag.index],pt={x:clamp(a.x+dx,0,doc.site.width),y:clamp(a.y+dy,0,doc.site.height)},next=obj.points.map((p,i)=>i===drag.index?pt:p);if(obj.type==='ponds'&&!pondValidP50(next))return;delete obj.fillShape;obj.points=next;}
   else obj.points=translatePoints(drag.original.points,dx,dy,doc.site);
  }else{obj.x=clamp(drag.original.x+dx,0,doc.site.width);obj.y=clamp(drag.original.y+dy,0,doc.site.height)}
  const svg=$('#lpSvg',modal);if(!svg)return;
  const replacement=drawSvg(),markup=replacement.slice(replacement.indexOf('>')+1,replacement.lastIndexOf('</svg>'));
  svg.innerHTML=markup;
 }
 function drawMapBrush(){
  const svg=$('#lpSvg',modal);if(!svg)return;
  const markup=drawSvg();svg.innerHTML=markup.slice(markup.indexOf('>')+1,markup.lastIndexOf('</svg>'));
 }
 function endPointer(e){
  if(fillGestureP48?.pointer===e.pointerId){const g=fillGestureP48;fillGestureP48=null;if(e.type==='pointercancel'){drawMap();return;}const p=position(e)||g.end;if(mode==='strip'){if(Math.hypot(p.x-g.start.x,p.y-g.start.y)<.08){if(!points.length)points=[g.start];drawMap();say('Укажите конец отсыпки.');return;}points=[g.start,p];finish(true);return;}if(mode==='fillshape'){const water=itemCatalog()?.group==='ponds',shape=water?waterToolP49:fillToolP48,pts=fillShapePoints(shape,g.start,p);if(pts.length&&fillWithinP48(pts)){checkpoint();const obj={id:uid(),catalogId:chosen,type:water?'ponds':'fills',points:pts,width:1.2,fillShape:shape};doc.objects.push(obj);if(water){selected=obj.id;mode='select';openPondInspectorP50();}syncAutoLawn();save();draw();if(water&&mobilePlan())mobileSheet('settings');say(fillNamesP48[shape]+' сохранён · '+num(polygonArea(pts),2)+' м². '+(water?'Настройки пруда открыты.':'Рисуйте следующую форму.'));}else{drawMap();say('Фигура должна быть не меньше 0,4 м и помещаться в участке.');}return;}}
  if(siteTapP41?.id===e.pointerId){const t=siteTapP41;siteTapP41=null;if(e.type!=='pointercancel'&&!pinch&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<7){draw();if(t.path){if(mobilePlan())mobileSheet('settings');else modal.classList.remove('lp-hide-inspector');}else openSiteSettingsP41();}return;}
  if(pointGesture?.pointer===e.pointerId){
   const gesture=pointGesture;
   if(e.type==='pointercancel'){if(gesture.first)points.pop();cancelPointGesture();drawMap();drawPalette();return;}
   const p=position(e),q=p?pathPoint(p):pointPreview,last=points.at(-1);cancelPointGesture();
   if(q&&last&&Math.hypot(q.x-last.x,q.y-last.y)>.08&&points.length<110){points.push({...q});pathDraftSource=null;}
   if(points.length>=2){finish(true);e.preventDefault();return;}
   drawMap();drawPalette();say('Начальная точка задана. Укажите конец дорожки — она сохранится автоматически.');e.preventDefault();return;
  }
  if(pathStroke?.pointer===e.pointerId){
   if(e.type==='pointercancel'){cancelPathStroke();drawMap();return;}
   const p=position(e);if(p)samplePathStroke(p);if(pathFrame)cancelAnimationFrame(pathFrame);pathFrame=0;
   const route=pathStrokeRoute(pathStroke);pathStroke=null;points=[];pathDraftSource=null;selected=null;
   const obj=commitFreehandPath(route);draw();
   say(obj?'Дорожка '+num(lineLength(obj.points),1)+' м сохранена отдельным объектом. Рисуйте следующую.':'Проведите пальцем по плану, чтобы создать дорожку.');return;
  }
  if(cornerStroke?.pointer===e.pointerId){finishCornerStroke(e.type==='pointercancel');return}
  if(brush&&brush.pointer===e.pointerId){
   const stroke=brush;brush=null;
   if(e.type==='pointercancel'){drawMap();return;}
   // A closed freehand water outline is a solid pond, not a narrow ring.
   const first=stroke.points[0],last=stroke.points.at(-1);
   const closed=stroke.points.length>=7&&Math.hypot(first.x-last.x,first.y-last.y)<=Math.max(.85,stroke.diameter*.6);
   const envelope=closed?stroke.points.slice(0,-1):[];
   const polygon=closed&&polygonArea(envelope)>stroke.diameter*stroke.diameter?envelope:brushPolygon(stroke.points,stroke.diameter,doc.site);
   if(areaTool==='eraser'&&polygon.length>=3){eraseAreaStroke(stroke,polygon);draw();return}
    if(polygon.length>=3&&['lawns','fills','ponds'].includes(itemCatalog()?.group)){
    checkpoint();const item=itemCatalog();const obj={id:uid(),catalogId:item.id,type:item.group,points:polygon,width:1.2,...(item.group==='ponds'?{geometry:'paint'}:{})};
    doc.objects.push(obj);selected=obj.id;if(item.group==='ponds'){mode='select';openPondInspectorP50();}save();say(item.group==='ponds'?'Пруд создан. Выберите точки контура для редактирования.':'Область кистью сохранена. Следующая кисть добавит новую область, не удаляя дорожки.');
   }
   draw();return;
  }
  if(!drag||drag.pointer!==e.pointerId)return;
  const changed=drag.didMove;
  if(e.type==='pointercancel'&&changed){const snapshot=undo.pop();if(snapshot)doc=normalizeProject(JSON.parse(snapshot));}
  drag=null;if(changed&&e.type!=='pointercancel')save();draw();if(!changed&&e.type!=='pointercancel'&&selected){if(mobilePlan())mobileSheet('settings');else modal.classList.remove('lp-hide-inspector');}
 }
 function change(e){
  if(e.target.hasAttribute('data-edge-length')&&edgeEdit){edgeEdit.keepLength=e.target.checked;draw();return;}
  if(e.target.dataset.fitKey&&placement){const row=placement[Number(e.target.dataset.fitRow)],key=e.target.dataset.fitKey;row[key]=key==='value'?e.target.valueAsNumber:Number(e.target.value);fitRow=Number(e.target.dataset.fitRow);
   const result=fitHouse(parcel(),doc.house,placement);modal.querySelector('[data-fit-status]').textContent=result.error||'Пунктир показывает новое положение дома.';
   modal.querySelector('[data-fit-apply]').disabled=!!result.error;drawMap();return;}

  if(e.target.id==='lpPlanFile'){importPlanFile(e.target.files[0]);e.target.value='';return;}
  if(lineP56.change(e.target))return;
  if(e.target.dataset.fenceFieldP55){const k=e.target.dataset.fenceFieldP55,v=e.target.type==='checkbox'?e.target.checked:e.target.tagName==='SELECT'?e.target.value:Number(e.target.value);if(k==='draftStyle'){if(FENCE_STYLES[v])fenceStyleP55=v;return;}const o=selectedFenceP55();if(!o||e.target.type==='number'&&(e.target.value===''||!Number.isFinite(v)))return;if(k==='side'){fenceSideP55=Number(v);draw();return;}if(k==='length'){const next=resizeFenceSide(o,fenceSideP55,v,doc.site);if(!next){draw();say('Новая длина выходит за границы участка или нарушает положение проёмов.');return;}if(writeFenceP55(next)){draw();say('Длина стороны сохранена.');}return;}const f=normalizeFence(o),i=fenceSideP55;if(k==='style')f.sideStyles[i]=v;else if(['color','brick','wood','brickPostWidth','infill'].includes(k))f.sideFinishes[i]={...f.sideFinishes[i],[k]:v};else if(k.includes('.')){const [kind,key]=k.split('.'),x=f.openings.find(x=>x.side===i&&x.kind===kind);if(x)x[key]=v;}else f[k]=v;const next={...o,fence:normalizeFence(f)};if(writeFenceP55(next)){draw();say('Настройки забора сохранены в 3D.');}return;}
  if(e.target.dataset.plantFieldP54){const o=selectedPlanObject(),key=e.target.dataset.plantFieldP54;if(!o||!isPlantP54(byId(o.catalogId)))return;const val=e.target.value;if(val==='')return;checkpoint();if(key==='variant')o.variant=clamp(Number(val),1,3);else{const [group,k]=key.split('.');if(group==='pine'&&k==='pineType'){o.pine=normalizePineGrowth({...o.pine,pineType:val});o.diameter=pineDimensions(o.height,o.pine.age,o.pine.pineType).diameter;}else if(['apple','thuja'].includes(group)&&Number.isFinite(Number(val)))o[group]={...o[group],[k]:clamp(Number(val),Number(e.target.min),Number(e.target.max))};}doc=normalizeProject(doc);save();draw();return;}
  if(e.target.dataset.lawnSettingP53){const o=selectedPlanObject(),k=e.target.dataset.lawnSettingP53,n=Number(e.target.value),ranges={height:[50,180],density:[45,160],pressed:[0,100],flowers:[0,100],wheatHeight:[35,140]};if(o?.type!=='lawns'||!ranges[k]||!e.target.value||!Number.isFinite(n))return;checkpoint();if(o.autoFill)doc.lawn={...doc.lawn,profile:o.catalogId,[k]:clamp(n,...ranges[k])};else o.lawnSettings={...(o.lawnSettings||doc.lawn),profile:o.catalogId,[k]:clamp(n,...ranges[k])};save();draw();return;}
  if(e.target.id==='lpFillWidthP48'){fillWidthP48=clamp(Number(e.target.value)||1.2,.4,10);$('#lpWidth',modal).value=fillWidthP48;syncFillBarP48();drawMap();return;}
  if(e.target.dataset.fillSizeP48){const o=selectedPlanObject(),g=o?.fillShape&&fillShapeDimensions(o);if(!g)return;const key=e.target.dataset.fillSizeP48,v=Number(e.target.value);if(!Number.isFinite(v))return;const w=key==='width'?clamp(v,.4,500):g.width,h=key==='height'?clamp(v,.4,500):g.height,a=key==='angle'?v*Math.PI/180:g.angle,pts=resizeFillShape(o,w,h,a);if(!fillWithinP48(pts)){say('Новый размер выходит за границы участка.');draw();return;}checkpoint();o.points=pts;delete o.holes;syncAutoLawn();save();draw();return;}
  const key=e.target.dataset.atmo;
   if(key!==undefined){
    if(!SCENE_OPTIONS[key]?.some(x=>x[0]===e.target.value))return;
    checkpoint();doc.atmosphere[key]=e.target.value;
    if(key==='weather'&&e.target.value==='snow')doc.atmosphere.season='winter';
    if(key==='season'&&e.target.value!=='winter'&&doc.atmosphere.weather==='snow')doc.atmosphere.weather='overcast';
    save();draw();say('Атмосфера обновлена — свет и высотные тени пересчитаны.');return;
   }
   const field=e.target.dataset.field,vertex=e.target.dataset.vertex,boundary=e.target.dataset.boundary;if(field===undefined&&vertex===undefined&&boundary===undefined)return;
  if(boundary!==undefined){
   const axis=e.target.dataset.axis,coordinate=e.target.valueAsNumber;
   const ring=doc.site.boundary?.map((p,i)=>i===Number(boundary)?{...p,[axis]:coordinate}:p);
   if(!ring||!Number.isFinite(coordinate)||coordinate<0||coordinate>(axis==='x'?doc.site.width:doc.site.height)||!simpleContour(ring)){drawInspector();say('Координата нарушает границы или пересекает контур.');return;}
   edgeEdit=null;
  }
  checkpoint();const v=e.target.type==='checkbox'?e.target.checked:e.target.tagName==='SELECT'?e.target.value:Number(e.target.value);
  if(boundary!==undefined){if(doc.site.boundary?.[+boundary]){const axis=e.target.dataset.axis;doc.site.boundary[+boundary][axis]=clamp(v,0,axis==='x'?doc.site.width:doc.site.height);doc.verified=false;}}
  else if(vertex!==undefined){const obj=doc.objects.find(x=>x.id===selected);if(obj?.points?.[+vertex]){delete obj.fillShape;obj.points[+vertex][e.target.dataset.axis]=clamp(v,0,e.target.dataset.axis==='x'?doc.site.width:doc.site.height);}}
  else if(field==='verified')doc.verified=v;
  else if(field==='northVerified')doc.northVerified=v;
  else if(field==='north'){doc.north=clamp(v,0,360);doc.northVerified=false;}
  else if(field.startsWith('site.')){doc.site[field.slice(5)]=clamp(v,5,500);doc.verified=false;}
  else if(field.startsWith('house.')){const k=field.slice(6);doc.house[k]=['type','roof'].includes(k)?v:k==='rotation'?clamp(v,-360,360):['x','y'].includes(k)?clamp(v,0,k==='x'?doc.site.width:doc.site.height):clamp(v,2,60);roofArt=null;}
  else if(field.startsWith('aux.')){const b=doc.buildings.find(x=>x.id===selected.slice(9));if(b){const k=field.slice(4);b[k]=k==='roof'?v:k==='rotation'?clamp(v,-360,360):['x','y'].includes(k)?clamp(v,0,k==='x'?doc.site.width:doc.site.height):clamp(v,2,60);roofArts.delete(b.id)}}
   else if(field.startsWith('object.')){const obj=doc.objects.find(x=>x.id===selected);if(obj){const k=field.slice(7);if(obj.type==='pavers'&&['catalogId','width'].includes(k)){if(k==='width')setSegmentSettings(obj,{width:clamp(v,.4,10),rowModule:0});else if(byId(v)?.group==='pavers')setSegmentSettings(obj,{catalogId:v,rowModule:0});}else obj[k]=k==='catalogId'?(byId(v)?.group===obj.type?v:obj.catalogId):k==='rotation'?clamp(v,-360,360):k==='width'?clamp(v,obj.type==='pools'?1.5:.4,10):k==='diameter'?clamp(v,.1,30):k==='height'?clamp(v,.15,40):clamp(v,0,k==='x'?doc.site.width:doc.site.height)}}
  const base=selectedPlanObject();if(base?.type==='lawns'&&base.autoFill)doc.lawn={...doc.lawn,profile:base.catalogId};doc=normalizeProject(doc);syncAutoLawn();save();draw();
 }
 async function uploadPhoto(file,kind){
  if(!file||file.size>14*1024*1024||!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error('Нужен PNG/JPG/WebP до 14 МБ.');
  const uri=await new Promise((ok,err)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>err(Error('Ошибка чтения'));r.readAsDataURL(file)});
  const img=await new Promise((ok,err)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>err(Error('Файл не изображение'));im.src=uri});
  const scale=Math.min(1,1250/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);const encoded=c.toDataURL('image/jpeg',.76);
  checkpoint();if(kind==='house'){doc.house.photo=encoded;roofArt=null;}else if(kind==='aux'){const b=doc.buildings.find(x=>x.id===selected?.slice(9));if(!b)throw Error('Выберите дополнительное строение.');b.photo=encoded;roofArts.delete(b.id);}else{doc.underlay=encoded;doc.verified=false;}
  save();draw();say(kind==='house'?'Фото строения сохранено для генерации кровли строго сверху.':'Набросок добавлен как подложка. Масштаб задаётся численно.');
 }
 const openMedia=()=>new Promise((resolve,reject)=>{const r=indexedDB.open('forma-landscape-masterplan-assets',1);r.onupgradeneeded=()=>r.result.createObjectStore('media');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 async function storage(k,value){
  let db;try{db=await openMedia();return await new Promise((res,rej)=>{const tx=db.transaction('media',value?'readwrite':'readonly'),store=tx.objectStore('media'),req=value?store.put(value,pid+':'+k):store.get(pid+':'+k);req.onsuccess=()=>res(value||req.result||null);req.onerror=()=>rej(req.error)})}finally{db?.close()}
 }
 function download(name,text,type){
  const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function portableFence(o){
  if(o?.type!=='fence'||!Array.isArray(o.points)||o.points.length<2||o.points.length>512||
     !o.points.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)))throw Error('Некорректная линия забора');
  const points=o.points.map(({x,y})=>({x,y}));
  return {id:/^[a-z0-9-]{1,48}$/i.test(o.id)?o.id:uid(),type:'fence',points,x:points[0].x,y:points[0].y,
   perimeter:o.perimeter===true,rotation:0,fence:normalizeFence(o)};
 }
 function importPlanFile(file){
  const owner=modal,project=pid;
  if(!file)return;
  file.text().then(text=>{
   if(!owner.open||owner!==modal||pid!==project)return;
   const raw=JSON.parse(text);
   if(raw?.version!==1||!Number.isFinite(raw.site?.width)||!Number.isFinite(raw.site?.height)||!raw.house||!Array.isArray(raw.objects))throw Error('Требуется файл плана FORMA');
   const next=normalizeProject(raw),fences=raw.planFences?.map(portableFence);
   if(!window.confirm('Открыть план «'+next.title+'» вместо текущего? Предыдущий план можно вернуть кнопкой отмены.'))return;
   const extras=readClearExtras();if(!extras)throw Error('Не удалось прочитать текущую сцену');
   if(fences)localStorage.setItem(extraKey(),JSON.stringify([...extras.items.filter(o=>o.type!=='fence'),...fences]));
   try{localStorage.setItem(siteKey(),JSON.stringify(next));}catch(error){if(fences)restoreClearExtras(extras.raw);throw error;}
   checkpoint(fences?extras:undefined);doc=next;
   lineP56.clear();fenceIdP55=null;selected=null;points=[];preview=null;roofArt=null;roofArts.clear();setMode('select');draw();say('План открыт и сохранён на устройстве.');
  }).catch(error=>say('Открыть план не удалось. '+error.message));
 }
 function title(){return (doc.title||'landscape').replace(/[^0-9a-zа-яё_-]/gi,'_').slice(0,48)}
 async function inlineSVGAssets(svg){
  const paths=[...new Set([...svg.matchAll(new RegExp('href="((?:[.]?/)?assets/(?:landscape-(?:premium|photo|card-photo)|landscape/items)/[a-z0-9-]+[.](?:png|jpe?g|webp)[?][^"]*)"','gi'))].map(m=>m[1]))];
  if(!paths.length)return svg;
  const converted=await Promise.all(paths.map(async url=>{
   try{const r=await fetch(url,{cache:'force-cache'});if(!r.ok)return [url,null];const b=await r.blob();
    if(b.size>10_000_000||!['image/webp','image/png','image/jpeg'].includes(b.type))return [url,null];
    const data=await new Promise((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=reject;f.readAsDataURL(b)});
    return [url,data];
   }catch{return [url,null]}
  }));
  for(const [from,to]of converted){if(to)svg=svg.replaceAll('href="'+from+'"','href="'+to+'"');}
  return svg;
 }
 async function rasterize(labels,{album=false,summer=false}={}){
  const w=doc.site.width,h=doc.site.height;
  const width=w>=h?2048:Math.max(1,Math.round(2048*w/h));
  const height=h>=w?2048:Math.max(1,Math.round(2048*h/w));
  // An AI revision always starts from the measured vector geometry, never a previous AI variation.
  const previous=preview,previousPhoto=photoVisible,previousSelection=selected,previousPoints=points,previousBrush=brush,previousDimensions=showDimensions,previousAtmosphere=doc.atmosphere;
  selected=null; // Export/AI source must not contain selection handles or amber outlines.
  if(!labels){preview=null;photoVisible=false;points=[];brush=null;showDimensions=false;}
  if(album){preview=null;photoVisible=false;points=[];brush=null;showDimensions=true;}
  if(summer)doc.atmosphere={...doc.atmosphere,season:'summer',time:'day',weather:'sunny'};
  let raw;try{raw=drawSvg(true,album)}finally{selected=previousSelection;preview=previous;photoVisible=previousPhoto;points=previousPoints;brush=previousBrush;showDimensions=previousDimensions;doc.atmosphere=previousAtmosphere}
  const svg=await inlineSVGAssets((labels?raw:raw.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g,'')).replace('id="lpSvg"','id="exportedPlan"').replace('width="1400" height="1400"','width="'+width+'" height="'+height+'"'));
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  try{const img=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(Error('SVG не открылся'));im.src=url});
   const c=document.createElement('canvas');c.width=width;c.height=height;
   c.getContext('2d').drawImage(img,0,0,width,height);
   return c.toDataURL('image/png');
  }finally{URL.revokeObjectURL(url)}
 }
 function elapsed(ms){const n=Math.floor(ms/1000);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
 function stopRenderClock(){
  if(progressTicker){clearInterval(progressTicker);progressTicker=null;}
  if(progressListener){document.removeEventListener('forma:render-job-status',progressListener);progressListener=null;}
 }
 function renderStage(stage,title,detail){
  const el=$('#lpRenderOverlay',modal);if(!el)return;
  el.hidden=false;el.dataset.stage=stage;
  $('#lpRenderTitle',el).textContent=title;
  $('#lpRenderDesc',el).textContent=detail;
  const phase=['prepare','queued'].includes(stage)?'prepare':stage==='running'?'running':'save';
  $$('[data-render-step]',el).forEach(node=>node.classList.toggle('is-active',node.dataset.renderStep===phase));
  $('#lpRenderOrbit',el).hidden=['success','error'].includes(stage);
  const source=$('#lpRenderSourceImage',el);if(source)source.hidden=stage==='success'||!source.src;
  const img=$('#lpRenderOutputImage',el);img.hidden=!(stage==='success'&&renderOutput);
  if(stage==='success'&&renderOutput)img.src=renderOutput;
  $('#lpRenderActions',el).hidden=!['success','error'].includes(stage);
  const isPlan=stage==='success'&&renderOutput?.startsWith('data:image/svg');
  $('#lpResultTopPhoto',el).hidden=!isPlan;
  $('#lpResultNightPhoto',el).hidden=!isPlan;
  $('#lpResultDimensions',el).hidden=!isPlan;
  $('[data-render-download]',el).hidden=stage!=='success'||!renderOutput;
  $('[data-render-close]',el).textContent=stage==='error'?'Вернуться в редактор':'Вернуться к плану';
 }
 function showRender(kind){
  renderOutput=null;
  generationStarted=Date.now();
  renderStage('prepare','Подготовка проекта','Подготавливаем геометрию, растения и материалы.');
  $('#lpRenderQueue',modal).textContent='Подготовка исходного изображения';
  stopRenderClock();
  progressTicker=setInterval(()=>{const el=$('#lpRenderElapsed',modal);if(el)el.textContent='Прошло '+elapsed(Date.now()-generationStarted)},1000);
  progressListener=e=>{
   if(!busy||!modal)return;
   const d=e.detail||{},s=d.status,el=$('#lpRenderQueue',modal);
   if(s==='queued'){renderStage('queued','Рендер в очереди','Сервер сам запустит обработку. Повторно нажимать не нужно.');el.textContent='Позиция в очереди: '+Math.max(1,d.position||1);}
   if(s==='running'){renderStage('running',kind.startsWith('photo')?'Создаём фотореалистичный вид сверху':'Создаём визуализацию','Растительность, камень, мощение, вода и солнечное освещение.');el.textContent='Фотореалистичная обработка на сервере';}
   if(s==='completed'){renderStage('save','Сохраняем результат','Файл получен; переносим изображение в проект.');el.textContent='Сохранение готового изображения';}
   if(s==='recovering'){renderStage('running','Восстанавливаем результат','Возвращаем уже отправленную работу без повторной оплаты.');el.textContent='Восстановление соединения';}
  };
  document.addEventListener('forma:render-job-status',progressListener);
 }
 function showFinishedPlan(){
  const oldPreview=preview,oldSelection=selected;
  try{
   preview=null;selected=null;photoVisible=false;
   renderOutput='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(drawSvg(true,true));
  }finally{preview=oldPreview;selected=oldSelection}
  drawMap();
  renderStage('success','Готовый генплан','Подписанный план участка. Можно скачать SVG или открыть фотореалистичный вид сверху.');
  $('#lpRenderQueue',modal).textContent='Генплан из модели проекта';
  $('#lpRenderElapsed',modal).textContent='';
 }
 async function runAI(kind){
  if(busy)return;
  const photo=kind==='photo'||kind==='photo-night',night=kind==='photo-night';
  const sceneKey=JSON.stringify(doc),heading=night?'Вид сверху · ночь':'Вид сверху · летний день';
  busy=true;$('#lpAi',modal).disabled=true;
  try{
   if(photo){
    const cached=await storage('nadir-v3-'+kind).catch(()=>null);
    if(cached?.model===sceneKey&&cached.image){
     preview=cached.image;previewModel=sceneKey;previewKind=kind;photoVisible=true;
     renderOutput=preview;drawMap();
     renderStage('success',heading,'Сохранённый рендер текущего проекта.');
     $('#lpRenderQueue',modal).textContent='Результат из проекта';$('#lpRenderElapsed',modal).textContent='';return;
    }
   }
   if(!confirm(photo?'Создать «'+heading+'»? Это один платный запрос.':'Создать один профессиональный AI-рендер? Операция платная.'))return;
   showRender(kind);
  say('Генерация начата. Этапы отображаются на отдельном экране.');
   const target=selected?.startsWith('building:')?doc.buildings.find(b=>b.id===selected.slice(9)):doc.house;
   const payload=kind==='roof'
    ?{image:target?.photo||null,roofTopView:{width:target?.width,height:target?.height,roof:target?.roof},quality:'high',quantity:1}
    :{image:await rasterize(false,{summer:photo}),reference:doc.house.photo||null,landscapeMasterplan:{...coordinateSummary(doc),presentationMode},quality:'high',quantity:1};
   if(JSON.stringify(doc)!==sceneKey)throw Error('Проект изменился во время подготовки. Запрос не отправлен.');
   if(photo)payload.landscapeMasterplan.presentationMode=night?'photoreal-night':'photoreal-day';
   if(!payload.image)throw Error('Загрузите фотографию строения.');
   const source=$('#lpRenderSourceImage',modal);if(source){source.src=payload.image;source.hidden=false;}
   renderStage('running',kind.startsWith('photo')?'Создаём фотореалистичный вид сверху':'Создаём профессиональный генплан',photo?'Сохраняем ортогональный ракурс, контуры и положение объектов.':'Используем точный план и выбранный стиль ландшафтной графики.');
   $('#lpRenderQueue',modal).textContent='Передано на сервер';
   // Shared FIFO queue preserves its job ID and prevents duplicate paid requests.
   const response=await (window.FORMA_RENDER_QUEUE?.fetch||fetch)('/api/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const data=await response.json().catch(()=>({}));
   if(!response.ok||!data.images?.[0])throw Error(data.error||'Сервер не выдал изображение. Проверьте восстановление задания перед повтором.');
   const result='data:'+(data.mimes?.[0]||'image/png')+';base64,'+data.images[0];
   renderStage('save','Сохраняем визуализацию','Получаем готовый файл и привязываем его к проекту.');
   renderOutput=result;
   if(photo)await storage('nadir-v3-'+kind,{model:sceneKey,image:result}).catch(()=>{});
   if(kind==='roof'){
    if(target===doc.house){roofArt=result;await storage('roof',result).catch(()=>{});}
    else{roofArts.set(target.id,result);await storage('roof-'+target.id,result).catch(()=>{});}
   }else{preview=result;previewKind=kind;previewModel=sceneKey;photoVisible=true;await storage('preview-kind',kind).catch(()=>{});await storage('preview',result).catch(()=>{});await storage('preview-model',JSON.stringify(doc)).catch(()=>{});}
   drawMap();say('Готово. Размеры остались в геометрической модели.');
   stopRenderClock();
   renderStage('success',photo?heading:'Визуализация готова','Готовый кадр можно скачать или посмотреть на плане.');$('#lpRenderQueue',modal).textContent='Результат получен';
  }catch(err){
   stopRenderClock();
   const message=err?.name==='TimeoutError'?'Сервер не ответил вовремя. Запрос мог быть оплачен — не запускайте повторно.':err?.message||'Ошибка создания визуализации.';
   say(message);renderStage('error','Не удалось получить результат',message);
   $('#lpRenderQueue',modal).textContent='Возможен восстановимый результат в очереди';
  }finally{busy=false;$('#lpAi',modal).disabled=false;}
 }
 function exportCSV(){
  const r=report(doc),rows=[['Категория','Объект','Количество, шт','Площадь, м²','Длина, м']];
  for(const [id,n] of Object.entries(r.counts)){const x=byId(id);rows.push([x.group,x.name,n,r.areas[id]??'',r.lengths[id]??''])}
  for(const o of doc.elevationMarks||[])rows.push(['Высотные отметки',(o.label||'Точка')+' · '+num(o.z,2)+' м',1,'','']);
  for(const o of doc.utilityRoutes||[])rows.push(['Коммуникации',UTILITY_TYPES[o.type]?.[0]+' · глубина '+(o.depth==null?'не задана':o.depth+' м'),1,'',num(lineLength(o.points),2)]);
  for(const o of engineeringExtras())rows.push(['Инженерные узлы',ENGINEERING_POINTS[o.type][0],1,'','']);
  download(title()+'-vedomost.csv','\uFEFF'+rows.map(v=>v.map(k=>'"'+String(k).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8');
 }
 function clearCounts(project,extras){
  const counts=Object.fromEntries(CLEAR_GROUPS.map(([id])=>[id,0]));
  for(const o of project.objects)if(Object.hasOwn(counts,o.type)&&!['buildings','extra3d'].includes(o.type))counts[o.type]++;
  counts.buildings=project.buildings.length;counts.extra3d=extras?.items.length||0;for(const key of ['utilityRoutes','planDimensions','elevationMarks'])counts[key]=project[key]?.length||0;return counts;
 }
 function clearedProject(project,groups){
  return {...project,objects:project.objects.filter(o=>!groups.has(o.type)||['buildings','extra3d'].includes(o.type)),buildings:groups.has('buildings')?[]:project.buildings,utilityRoutes:groups.has('utilityRoutes')?[]:project.utilityRoutes,planDimensions:groups.has('planDimensions')?[]:project.planDimensions,elevationMarks:groups.has('elevationMarks')?[]:project.elevationMarks};
 }
 function syncClearSelection(){
  const panel=$('#lpClearOverlay',modal);if(!panel||panel.hidden)return;
  const count=$$('[data-clear-group]:checked',panel).reduce((sum,input)=>sum+Number(input.dataset.count||0),0);
  const all=Array.from(panel.querySelectorAll('[data-clear-group]:not(:disabled)'));const toggle=$('#lpClearAllToggle',panel);if(toggle)toggle.textContent=all.length&&all.every(x=>x.checked)?'Снять все отметки':'Выбрать всё благоустройство';const apply=$('#lpClearApply',panel);apply.disabled=count===0;apply.textContent='Удалить выбранное · '+count;
  $('#lpClearSummary',panel).textContent=count?'Будет удалено объектов: '+count+'. Действие можно отменить.':'Выберите хотя бы одну категорию с объектами.';
 }
 function openClearPanel(trigger){
  const panel=$('#lpClearOverlay',modal);if(!panel||!panel.hidden)return;
  const counts=clearCounts(doc,readClearExtras());clearReturnFocus=trigger;
  $('#lpClearList',panel).innerHTML=CLEAR_GROUPS.map(([id,name])=>'<label class="lp-clear-row"><input type="checkbox" data-clear-group="'+id+'" data-count="'+counts[id]+'" '+(CLEAR_DEFAULT.has(id)&&counts[id]?'checked ':'')+(counts[id]?'':'disabled ')+'><span>'+name+'</span><small>'+counts[id]+'</small></label>').join('');
  clearInert=[...modal.children].filter(el=>el!==panel&&el.tagName!=='STYLE').map(el=>[el,el.inert]);for(const [el] of clearInert)el.inert=true;
  panel.hidden=false;syncClearSelection();$('#lpClearClose',panel).focus({preventScroll:true});
 }
 function closeClearPanel(){
  const panel=$('#lpClearOverlay',modal);if(!panel||panel.hidden)return;
  panel.hidden=true;for(const [el,old] of clearInert)el.inert=old;clearInert=[];clearReturnFocus?.focus?.({preventScroll:true});clearReturnFocus=null;
 }
 function applyClearSelection(){
  const panel=$('#lpClearOverlay',modal);if(!panel||panel.hidden)return;
  const groups=new Set($$('[data-clear-group]:checked',panel).map(input=>input.dataset.clearGroup)),extras=readClearExtras(),counts=clearCounts(doc,extras),total=[...groups].reduce((n,id)=>n+(counts[id]||0),0);
  if(!total)return;
  if(groups.has('extra3d')&&!extras){say('Дополнительные 3D-объекты недоступны.');return;}
  cancelPathStroke();cancelCornerStroke();
  if(groups.has('extra3d')){try{localStorage.setItem(extraKey(),'[]')}catch{say('Не удалось очистить дополнительные 3D-объекты.');return;}}
  const previousDoc=doc,previousUndo=undo.slice(),previousRedo=redo.slice();checkpoint(groups.has('extra3d')?extras:undefined);doc=clearedProject(doc,groups);
  if(!save()){doc=previousDoc;undo=previousUndo;redo=previousRedo;if(groups.has('extra3d'))try{restoreClearExtras(extras.raw)}catch{}say('Очистка не сохранена. Исходный генплан восстановлен.');return;}
  selected=null;selectedSegmentIndex=0;points=[];pathDraftSource=null;brush=null;drag=null;mode='select';photoVisible=false;placementCount=0;
  closeClearPanel();draw();say('Удалено объектов: '+total+'. Дом, границы и рельеф сохранены. ↶ отменит очистку.');
 }
 function click(e){
  const b=e.target.closest('button');if(!b||busy)return;
  if(b.dataset.fitPick!==undefined&&placement){fitRow=Number(b.dataset.fitPick);draw();revealCanvas();return;}
  if(b.hasAttribute('data-fit-open')){beginPlacement();return;}
  if(b.hasAttribute('data-fit-cancel')){placement=null;draw();return;}
  if(b.hasAttribute('data-road-apply')){applyRoadLength();return;}
  if(b.hasAttribute('data-fit-apply')&&placement){
   const fit=fitHouse(parcel(),doc.house,placement);if(fit.error){say(fit.error);return;}
   const dims=(doc.planDimensions||[]).filter(d=>!d.setback);
   if(dims.length>198){say('Для двух отступов нужны две свободные размерные линии.');return;}
   checkpoint();doc.house=fit.house;
   doc.planDimensions=dims.concat(fit.lines.map((line,i)=>({id:uid(),setback:{side:placement[i].side,wall:placement[i].wall},points:line.points,offset:0})));
   placement=null;hiddenPlanLayers.delete('dimensions');save();draw();say('Положение дома и оба отступа сохранены.');return;
  }
  if(b.dataset.edgeIndex!==undefined){edgeEdit={index:Number(b.dataset.edgeIndex),angle:0};draw();return;}
  if(b.hasAttribute('data-edge-swap')&&edgeEdit){const n=doc.site.boundary.length;edgeEdit.index=(edgeEdit.index+n+(edgeEdit.reverse?1:-1))%n;edgeEdit.reverse=!edgeEdit.reverse;draw();return;}
  if(b.dataset.edgeAngle!==undefined&&edgeEdit){edgeEdit.angle=Number(b.dataset.edgeAngle);draw();return;}
  if(b.hasAttribute('data-edge-cancel')){edgeEdit=null;draw();return;}
  if(b.hasAttribute('data-edge-apply')){const next=edgeProposal();if(!next?.valid)return;checkpoint();doc.site.boundary=next.points;doc.verified=false;edgeEdit=null;syncAutoLawn();save();draw();return;}
  if(b.dataset.netMaterial){highlightedMaterial=highlightedMaterial===b.dataset.netMaterial?'':b.dataset.netMaterial;mode='select';draw();if(mobilePlan())revealCanvas();return;}
  if(b.dataset.plAct){lineP56.click(b.dataset.plAct);return;}
  if(b.dataset.fenceOpenP55!==undefined){beginFenceP55();return;}
  if(b.dataset.fenceDrawP55!==undefined){revealCanvas();return;}
  if(b.dataset.fencePerimeterP55!==undefined){beginFenceP55(true);return;}
  if(b.dataset.fenceFinishP55!==undefined){finishFenceP55();return;}
  if(b.dataset.fenceCloseP55!==undefined){fenceIdP55=null;mode='select';points=[];selected=null;modal.dataset.inspectorContext=mobilePlan()?'general':'';draw();return;}
  if(b.dataset.fenceDeleteP55!==undefined){const o=selectedFenceP55();if(o&&writeFenceP55(o,true)){fenceIdP55=null;draw();say('Забор удалён.');}return;}
  if(b.dataset.fenceAddP55||b.dataset.fenceRemoveP55){const o=selectedFenceP55();if(!o)return;let f=normalizeFence(o);if(b.dataset.fenceAddP55){f=suggestOpening(o,fenceSideP55,b.dataset.fenceAddP55);if(!f){say('На этой стороне нет свободного места для проёма и зоны отката.');return;}}else f.openings=f.openings.filter(x=>!(x.side===fenceSideP55&&x.kind===b.dataset.fenceRemoveP55));if(writeFenceP55({...o,fence:f})){draw();say('Проём обновлён.');}return;}
  if(b.dataset.catalogBackP54!==undefined){desktopCatalogP54='groups';mode='select';points=[];draw();return;}
  if(b.dataset.stopPlaceP54!==undefined){stopPlacementP54();return;}
  if(b.dataset.plantModeP54){repeatPlantP54=b.dataset.plantModeP54==='repeat';draw();return;}
  if(b.dataset.plantStageP54!==undefined){const o=selectedPlanObject(),e=byId(o?.catalogId);if(!o||!isPlantP54(e))return;const stage=plantStagesP54(o,e)[Number(b.dataset.plantStageP54)];if(!stage)return;checkpoint();o.height=stage.height;o.diameter=stage.diameter;if(stage.key)o[stage.key]=stage.growth;save();draw();return;}
  if(b.dataset.lawnResetP53!==undefined){const o=selectedPlanObject();if(o?.type==='lawns'&&!o.autoFill){checkpoint();delete o.lawnSettings;save();draw();}return;}
  if(b.dataset.lawnModeP52){lawnZoneP52=b.dataset.lawnModeP52==='zone';points=[];brush=null;selected=null;mode='select';draw();say(lawnZoneP52?'Выберите газон и обведите отдельную зону.':'Выберите основной газон.');return;}
  if(b.dataset.autoChainsP43!==undefined){autoChainsP43=!autoChainsP43;try{localStorage.setItem(styleKey()+'-chains',String(autoChainsP43))}catch{}draw();say(autoChainsP43?(doc.site.boundary?.length?'Автоцепочки доступны для прямоугольного участка.':'Размерные цепочки: проекции габаритов дома и отступы по X/Y.'):'Автоцепочки скрыты.');return}
  if(b.dataset.p47Rows!==undefined){const obj=selectedPlanObject(),existing=mode==='select'&&obj?.type==='pavers',seg=existing?segmentSettings(obj):null,id=existing?seg.catalogId:chosen,def=MODULE_P47[id];if(!def)return;const module=clamp(Number(b.closest('.lp-modular-p47')?.querySelector('[data-p47-module]')?.value)||def,.05,2),width=existing?seg.width:Number($('#lpWidth',modal).value)||1.2,r=modularWidthP47(width,module,Number(b.dataset.p47Rows)||0);if(existing){checkpoint();setSegmentSettings(obj,{width:r.width,rowModule:module});syncAutoLawn();save();draw();}else if(mode==='path'){draftModuleP47=module;$('#lpWidth',modal).value=r.width;drawPalette();drawMap();}say('Ширина дорожки '+num(r.width,2)+' м · '+r.rows+' целых рядов.');return}
  if(b.id==='lpCatalogBackP46'){catalogPageP46='groups';drawPalette();$('.lp-sidebar',modal).scrollTop=0;return}
  if(b.id==='lpCatalogSearchP46'||b.id==='lpDesktopSearchP46'){const box=$('.lp-studio-search',modal);box.hidden=!box.hidden;if(!box.hidden)box.querySelector('input').focus();else{box.querySelector('input').value='';modal.dispatchEvent(new Event('forma:palette'));}return}
  if(b.dataset.albumP46!==undefined){if(save())location.href='forma-landscape-3d.html?album=1&v=397'+(pid==='cedar-garden'?'&project=cedar-garden':'');return}
  if(b.dataset.siteSettingsP41!==undefined){openSiteSettingsP41();return}
  if(b.dataset.importHouseP41!==undefined){if(!save())return;location.href='forma-landscape-3d.html?import=house&v=397'+(pid==='cedar-garden'?'&project=cedar-garden':'');return}
  if(b.id==='lpPlantOpen'){mobileSheet('plan');openPlantSchedule();return}
  if(b.id==='lpPlantClose'){$('#lpPlantSchedule',modal).hidden=true;return}
  if(b.id==='lpPlantCSV'){const rows=[['Растение','Возраст, лет','Высота, м','Крона, м','Количество'],...plantingRows().map(r=>[r.name,r.age,r.h,r.d,r.n])];download(title()+'-posadki.csv','\uFEFF'+rows.map(v=>v.map(k=>'"'+String(k).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8');return}
  if(b.id==='lpLevelDelete'){if(!activeLevel)return;checkpoint();doc.elevationMarks=(doc.elevationMarks||[]).filter(o=>o.id!==activeLevel);activeLevel='';save();draw();return}
  if(b.id==='lpLevelApply'){const o=(doc.elevationMarks||[]).find(o=>o.id===activeLevel);if(!o)return;checkpoint();o.z=clamp(Number(levelZ)||0,-500,500);o.label=levelLabel.slice(0,60);save();draw();return}
  if(b.dataset.water3dP49){const v=b.dataset.water3dP49;if(['river','lake','sea'].includes(v)&&save())location.href='forma-landscape-3d.html?water='+v+'&v=397'+(pid==='cedar-garden'?'&project=cedar-garden':'');return}
  if(b.dataset.waterContourP49!==undefined){const o=selectedPlanObject();if(o?.type==='ponds'&&o.fillShape){checkpoint();delete o.fillShape;save();draw();say('Свободный контур: перемещайте вершины или добавляйте новые.');}return}
  if(b.dataset.waterRemoveP50!==undefined){const o=selectedPlanObject(),i=Number($('#lpWaterEdgeP49',modal)?.value)||0;if(o?.type!=='ponds'||o.points.length<=3)return;const pts=o.points.filter((_,j)=>j!==i);if(!pondValidP50(pts)){say('Нельзя удалить эту точку: нарушится контур.');return;}checkpoint();o.points=pts;save();draw();return;}
  if(b.dataset.waterAddP49!==undefined){const o=selectedPlanObject();if(o?.type!=='ponds'||o.points.length>=512)return;const i=Number($('#lpWaterEdgeP49',modal)?.value)||0,a=o.points[i],z=o.points[(i+1)%o.points.length];if(!a||!z)return;checkpoint();delete o.fillShape;o.points.splice(i+1,0,{x:(a.x+z.x)/2,y:(a.y+z.y)/2});save();draw();say('Добавлена вершина '+(i+2)+'. Перетащите её на плане.');return}
  if(b.dataset.materialsP49!==undefined){materialsOpenP49=!materialsOpenP49;modal.dataset.materialsP49=String(materialsOpenP49);return}
  if(b.dataset.engineeringMode){beginEngineering(b.dataset.engineeringMode);return}
  if(b.id==='lpDimensionSave'){if(!measurement)return;checkpoint();doc.planDimensions=[...(doc.planDimensions||[]),{id:uid(),points:measurement.map(p=>({...p})),offset:.6}];measurement=null;points=[];save();draw();return}
  if(b.id==='lpDimensionDelete'){if(!activeDimension)return;checkpoint();doc.planDimensions=(doc.planDimensions||[]).filter(o=>o.id!==activeDimension);activeDimension='';save();draw();return}
  if(b.id==='lpRouteDeselect'){activeUtility='';points=[];draw();return}
  if(b.id==='lpRouteExtend'){const o=activeRoute();if(!o)return;utilityType=o.type;utilityDepth=o.depth??'';points=o.points.map(v=>({...v}));mode='utility';$('#lpUtilityType',modal).value=utilityType;$('#lpUtilityDepth',modal).value=utilityDepth;draw();say('Продолжите трассу и сохраните.');return}
  if(b.dataset.routeRemove!==undefined){const o=activeRoute();if(!o||o.points.length<=2)return;checkpoint();o.points.splice(Number(b.dataset.routeRemove),1);points=[];save();draw();return}
  if(b.id==='lpUtilityFinish'){finish();return}
  if(b.id==='lpEngineeringClose'){activeLevel='';measurement=null;activeUtility='';activeDimension='';endDrawing();return}
  if(b.id==='lpUtilityDelete'){if(!activeUtility)return;checkpoint();doc.utilityRoutes=(doc.utilityRoutes||[]).filter(o=>o.id!==activeUtility);activeUtility='';save();draw();return}
  if(b.dataset.studioToggle){const key=b.dataset.studioToggle,closed=modal.classList.toggle('lp-hide-'+key);b.setAttribute('aria-expanded',String(!closed));return}
  if(b.dataset.studioRail){const key=b.dataset.studioRail;$$('[data-studio-rail]',modal).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   if(key==='plantline'){lineP56.begin();return}
   if(key==='fence'){beginFenceP55();return}
   if(key==='clear'){openClearPanel(b);return}
   if(key==='planting'){openPlantSchedule();return}
   if(key==='measure'||key==='utility'||key==='engineering'||key==='level'){beginEngineering(key);return}
   if(key==='select'||key==='boundary'){measurement=null;setMode(key);return}
   if(key==='house'){fenceIdP55=null;modal.classList.remove('lp-hide-inspector');$('[data-studio-toggle="inspector"]',modal)?.setAttribute('aria-expanded','true');selected='house';mode='select';draw();return}
   if(key==='layers'){const el=$('#lpLayers',modal);el.open=!el.open;return}
   if(key==='more'){modal.classList.toggle('lp-show-tools');return}
   modal.classList.remove('lp-hide-library');$('[data-studio-toggle="library"]',modal)?.setAttribute('aria-expanded','true');lineP56.clear();fenceIdP55=null;category=key;desktopCatalogP54='items';mode='select';selected=null;points=[];chosen=CATALOG.find(x=>x.group===key)?.id||chosen;const search=$('.lp-studio-search input',modal);if(search)search.value='';draw();return
  }
  if(b.dataset.mobileSheet!==undefined){const next=b.dataset.mobileSheet;mobileSheet(next===modal.dataset.mobileSheet?'plan':next,b.dataset.mobileGroup);if(b.id==='lpMobilePoolSettings')requestAnimationFrame(()=>$('.lp-selected',modal)?.scrollIntoView({block:'start'}));return}
  if(b.id==='lpMobileContextDone'){if(mode==='strip'||mode==='fillshape'){endDrawing();return;}if(mode==='place'){stopPlacementP54();return;}if(mode==='area'&&areaTool!=='polygon')endDrawing();else finish();return}
  if(b.dataset.mobileMoreAction!==undefined){const target=b.dataset.mobileMoreAction;mobileSheet('plan');const original=$(target,modal);if(original)original.click();return}
  if(mobilePlan()&&modal.dataset.mobileSheet==='assets'&&b.dataset.category){if(!mobileCatalogGroups||mobileCatalogGroups.includes(b.dataset.category)){category=b.dataset.category;catalogPageP46='items';const box=$('.lp-studio-search',modal);if(box){box.hidden=true;box.querySelector('input').value='';}drawPalette();$('.lp-sidebar',modal).scrollTop=0;}return}
  if(b.dataset.atmoToggle!==undefined){const drawer=$('#lpAtmoQuick',modal);if(drawer){drawer.hidden=!drawer.hidden;b.setAttribute('aria-expanded',String(!drawer.hidden));}return}
  if(b.dataset.pathMaterial){materialsOpenP49=false;revealCanvas();
    const material=byId(b.dataset.pathMaterial);
    if(material?.group!=='pavers')return;
    const selectedPath=doc.objects.find(o=>o.id===selected&&o.type==='pavers');
    chosen=material.id;category='pavers';points=[];pathDraftSource=null;
    if(selectedPath){
     // Changing a selected path is a material replacement, not the creation
     // of another overlapping copy with the default concrete texture.
     checkpoint();setSegmentSettings(selectedPath,{catalogId:material.id});mode='select';photoVisible=false;
     save();draw();say('Материал ВЫБРАННОЙ дорожки изменён: '+material.name+'. Ширина, маршрут и координаты сохранены.');
    }else{
     mode='path';draw();revealCanvas();
     say('Выбрано мощение: '+material.name+'. Нажимайте на план, чтобы создать новую дорожку.');
    }
    return;
   }
  if(b.dataset.autoFillLawn!==undefined){autoFillLawn();return}
   if(b.dataset.areaMaterial){chosen=b.dataset.areaMaterial;category=itemCatalog().group;if(category==='lawns'){if(lawnZoneP52){setMode('area');areaTool='polygon';draw();say('Обведите контур газона и замкните его.');}else autoFillLawn();return}if(category==='ponds'){chooseWaterP49(waterToolP49);return;}setMode('area');return}
  if(b.dataset.clearLandscape!==undefined){revealCanvas();openClearPanel(b);return}
  if(b.id==='lpClearAllNow'){const panel=$('#lpClearOverlay',modal);if(!panel||panel.hidden)return;panel.querySelectorAll('[data-clear-group]:not(:disabled)').forEach(x=>x.checked=true);syncClearSelection();applyClearSelection();return}
  if(b.id==='lpClearAllToggle'){const list=Array.from(modal.querySelectorAll('[data-clear-group]:not(:disabled)')),all=list.every(x=>x.checked);list.forEach(x=>x.checked=!all);syncClearSelection();return}
  if(b.id==='lpClearClose'||b.id==='lpClearCancel'){closeClearPanel();return}
  if(b.id==='lpClearApply'){applyClearSelection();return}
  if(b.dataset.areaTool){if(itemCatalog()?.group==='ponds'){chooseWaterP49('area');return;}areaTool=b.dataset.areaTool;points=[];brush=null;draw();revealCanvas();say(areaTool==='eraser'?'Ластик: проведите по газону, отсыпке или пруду.':areaTool==='brush'?'Проведите пальцем или мышью, без точек.':'Поставьте точки контура и нажмите «Завершить».');return}
  if(b.dataset.fillP48){if(itemCatalog()?.group==='ponds')chooseWaterP49(b.dataset.fillP48);else chooseFillP48(b.dataset.fillP48);return}
  if(b.dataset.fillEndP48!==undefined){endDrawing();return}
  if(b.dataset.surfaceMode){chooseFillP48(b.dataset.surfaceMode==='strip'?'strip':'area');return}
  if(b.dataset.category){lineP56.clear();fenceIdP55=null;desktopCatalogP54='items';category=b.dataset.category;chosen=category==='lawns'?(doc.objects.find(o=>o.type==='lawns'&&o.autoFill)?.catalogId||doc.lawn?.profile||'universal'):CATALOG.find(x=>x.group===category)?.id||chosen;mode='select';points=[];selected=null;draw();$('.lp-sidebar',modal).scrollTop=0;say('Выберите объект или материал в каталоге.');return}
  if(b.dataset.asset){lineP56.clear();fenceIdP55=null;desktopCatalogP54='items';const wasStrip=mode==='strip';chosen=b.dataset.asset;draftModuleP47=0;const entry=itemCatalog();if(!entry)return;const g=entry.group;category=g;revealCanvas();if(g==='lawns'){if(lawnZoneP52){setMode('area');areaTool='polygon';draw();say('Обведите отдельную зону газона и замкните контур.');}else autoFillLawn();return}if(g==='fills'){chooseFillP48(fillToolP48);return;}if(g==='ponds'){chooseWaterP49(waterToolP49);return;}setMode(g==='pavers'?'path':'place');return}
  if(b.dataset.eraser!==undefined){revealCanvas();mode='area';areaTool='eraser';points=[];brush=null;draw();revealCanvas();say('Ластик: проведите пальцем по части газона, отсыпки или пруда.');return}
   if(b.dataset.newPathBrush!==undefined){if(mode==='path'&&points.length&&!confirm('Начать новую дорожку? Незавершённый маршрут будет сброшен.'))return;if(pathInput==='points')pointPathShape=pathShape;pathInput='brush';pathShape='smooth';pathShapeExplicit=false;setMode('path');return}
   if(b.dataset.tool){if(b.dataset.tool==='path'){pathInput='points';pathShape=pointPathShape;}setMode(b.dataset.tool);return}
  if(b.dataset.pathInput){if(!['points','brush'].includes(b.dataset.pathInput)||pathStroke||pointGesture)return;if(mode!=='path')setMode('path');const next=b.dataset.pathInput;if(next!==pathInput){if(next==='brush'){if(points.length>=2){say('Сначала завершите маршрут по точкам или нажмите «Отмена».');return;}pointPathShape=pathShape;pathShape='smooth';points=[];pathDraftSource=null;}else{pathShape=pointPathShape;}pathInput=next;}drawMap();drawPalette();say(pathInput==='brush'?'Кисть активна. Каждый мазок сохраняется отдельно.':'Ставьте точки маршрута.');return}
  if(b.dataset.pathShape){switchPathShape(b.dataset.pathShape);return}
  if(b.dataset.quickCategory){lineP56.clear();fenceIdP55=null;desktopCatalogP54='items';category=b.dataset.quickCategory;chosen=category==='lawns'?(doc.objects.find(o=>o.type==='lawns'&&o.autoFill)?.catalogId||doc.lawn?.profile||'universal'):CATALOG.find(x=>x.group===category)?.id||chosen;mode='select';points=[];selected=null;draw();$('.lp-sidebar',modal).scrollTop=0;say('Выберите объект или материал.');return}
  if(b.dataset.zoom==='in'){zoomTo(viewScale*1.5);return}
  if(b.dataset.zoom==='out'){zoomTo(viewScale/1.5);return}
  if(b.dataset.zoom==='fit'){zoomTo(1);say('Весь участок в кадре.');return}
  if(b.dataset.zoom==='focus'){focusObject();return}
  if(b.id==='lpPhotoToggle'){if(preview){if(previewModel!==JSON.stringify(doc)){photoVisible=false;drawMap();say('План изменён. Создайте новый фотореалистичный генплан, чтобы увидеть обновлённое размещение.');return}}photoVisible=!photoVisible;drawMap();return}
  if(b.id==='lpFinish'||b.id==='lpPathFinishNow'||b.id==='lpMobilePathDone'){if(mode==='place')stopPlacementP54();else finish();return}
  if(b.id==='lpCancel'||b.id==='lpPathCancelNow'||b.id==='lpMobilePathCancel'){const wasPath=mode==='path';endDrawing();if(wasPath)say('Рисование дорожек завершено. Все готовые отрезки сохранены.');return}
  if(b.id==='lpPathUndoPoint'||b.id==='lpMobilePathBack'){if(mode==='path'&&pathInput==='brush'){if(pathStroke){cancelPathStroke();drawMap();}return;}if(mode==='path'&&points.length&&!pathStroke){cancelPointGesture();points.pop();pathDraftSource=points.length?{raw:points.map(p=>({...p})),kind:'points'}:null;drawMap();drawPalette();}return}
  if(b.dataset.cornerBrush){startCornerTool(b.dataset.cornerBrush);return}
  if(b.dataset.cornerDone!==undefined){cancelCornerStroke();mode='select';draw();return}
  if(b.id==='lpMobilePathDelete'){if(['select','corner'].includes(mode)&&selectedPlanObject()?.type==='pavers'&&confirm('Удалить только выбранный участок дорожки?')){cancelCornerStroke();mode='select';deleteSelected();}return}
  if(b.id==='lpMobilePathDeselect'){if(mode==='corner'){cancelCornerStroke();mode='select';draw();return}selected=null;drag=null;draw();return}
  if(b.dataset.existingPathMaterial){materialsOpenP49=false;const obj=selectedPlanObject(),entry=byId(b.dataset.existingPathMaterial);if(mode!=='select'||obj?.type!=='pavers'||entry?.group!=='pavers')return;if(segmentSettings(obj)?.catalogId!==entry.id){checkpoint();setSegmentSettings(obj,{catalogId:entry.id,rowModule:0});save();draw();say('Материал выбранного участка изменён. Остальные участки сохранены.');}return}
  if(b.dataset.undo!==undefined){reverse('undo');return}
  if(b.dataset.redo!==undefined){reverse('redo');return}
  if(b.dataset.planDone!==undefined){selected=null;drag=null;mode='select';modal.dataset.inspectorContext=mobilePlan()?'general':'';draw();say('Объект сохранён. Можно выбрать другой.');return}
  if(b.dataset.planFine){nudgeSelected(b.dataset.planFine,.1);return}
  if(b.dataset.nudge){nudgeSelected(b.dataset.nudge);return}
  if(b.dataset.rotateObject!==undefined){spinSelected(Number(b.dataset.rotateObject));return}
  if(b.dataset.duplicateObject!==undefined){copySelectedPlan();return}
  if(b.dataset.delete!==undefined){deleteSelected();return}
  if(b.dataset.concept!==undefined){
   const proposal=proposeLandscape(doc);
   if(!proposal.objects.length){say('Нет свободного места для автоподбора. Проверьте границы и расположение объектов.');return;}
   const categories={pavers:'дорожки',trees:'деревья',shrubs:'кустарники',lights:'светильники',boulders:'камни'};
   const counts=Object.entries(categories).flatMap(([type,name])=>{
    const count=proposal.objects.filter(o=>o.type===type).length;
    return count?[name+' — '+count]:[];
   }).join(', ');
   if(!confirm('Вариант «'+proposal.name+'»: '+counts+'. Добавить к текущему плану?'))return;
   checkpoint();
   doc.objects.push(...proposal.objects.map(object=>({...object,id:uid()})));
   selected=null;points=[];brush=null;drag=null;mode='select';
   save();draw();
   say('Добавлен вариант «'+proposal.name+'»: '+counts+'. Можно редактировать каждый объект или отменить подбор.');
   return;
  }
  if(b.dataset.addBuilding!==undefined){if(doc.buildings.length>=24){say('Лимит — 24 дополнительных строения.');return}checkpoint();const type=b.dataset.addBuilding,aux={id:'b-'+uid().slice(2),type,x:doc.site.width*.76,y:doc.site.height*.7,width:type==='garage'?7:type==='bath'?6:4,height:type==='garage'?6:4,rotation:0,roof:'gable',roofColor:'#454543',photo:null};doc.buildings.push(aux);selected='building:'+aux.id;save();draw();say('Строение добавлено. Укажите его точное положение, размеры и поворот.');return}
  if(b.dataset.deleteBuilding!==undefined&&selected?.startsWith('building:')){const id=selected.slice(9);checkpoint();doc.buildings=doc.buildings.filter(x=>x.id!==id);roofArts.delete(id);selected=null;save();draw();return}
  if(b.dataset.renderClose!==undefined){if(!busy){$('#lpRenderOverlay',modal).hidden=true;}return}
  if(b.dataset.renderDownload!==undefined){if(renderOutput){const a=document.createElement('a');a.href=renderOutput;a.download=title()+'-genplan.'+(renderOutput.startsWith('data:image/svg')?'svg':renderOutput.startsWith('data:image/webp')?'webp':renderOutput.startsWith('data:image/jpeg')?'jpg':'png');document.body.append(a);a.click();a.remove();}return}
  if(b.dataset.planDimensions!==undefined){
   showDimensions=!showDimensions;
   try{localStorage.setItem(styleKey()+'-dimensions',String(showDimensions))}catch{}
   if(photoVisible)photoVisible=false;
   if(b.id==='lpResultDimensions')showFinishedPlan();else drawMap();
   return;
  }
  if(b.dataset.finishedPlan!==undefined){showFinishedPlan();return}
  if(b.dataset.topPhoto!==undefined){runAI(b.dataset.topPhoto==='night'?'photo-night':'photo');return}
  if(b.dataset.ai!==undefined){runAI('plan');return}
  if(b.dataset.roof!==undefined){runAI('roof');return}
  if(b.dataset.proSheet!==undefined||b.dataset.proPng!==undefined){
   const png=b.dataset.proPng!==undefined;
   const originalSelection=selected;let cleanSource;
   try{selected=null;cleanSource=drawSvg(true)}finally{selected=originalSelection}
   Promise.all([import('./forma-landscape-professional-sheet.js?v=measured-schedule-v2-20261122'),Promise.resolve(cleanSource)]).then(async([module,src])=>{
    const authored=module.composeProfessionalPlanSheet(src,doc,presentationMode);
    const svg=await inlineSVGAssets(authored);
    if(!png){download(title()+'-professional-genplan.svg',svg,'image/svg+xml');say('Профессиональный SVG-лист готов: план, легенда, шкала в метрах, север.');return;}
    const blob=new Blob([svg],{type:'image/svg+xml'}),url=URL.createObjectURL(blob);
    try{
     const img=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('SVG не открылся'));image.src=url;});
     const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=1680;
     canvas.getContext('2d',{alpha:false}).drawImage(img,0,0,2400,1680);
     const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download=title()+'-professional-genplan.png';a.click();
     say('Профессиональный PNG-лист 2400×1680 готов.');
    }finally{URL.revokeObjectURL(url)}
   }).catch(err=>say('Лист генплана: '+(err.message||err)));
   return;
  }
  if(b.dataset.svg!==undefined){inlineSVGAssets(drawSvg(true)).then(svg=>{download(title()+'-genplan.svg',svg,'image/svg+xml');say('Сохранён самостоятельный SVG генплана с встроенными изображениями.');}).catch(err=>say('SVG: '+err.message));return}
  if(b.dataset.png!==undefined){rasterize(true).then(src=>{const a=document.createElement('a');a.href=src;a.download=title()+'-2k.png';a.click()}).catch(err=>say('PNG: '+err.message));return}
  if(b.hasAttribute('data-import-plan')){modal.querySelector('#lpPlanFile').click();return;}
  if(b.dataset.json!==undefined){if(!readClearExtras()){say('Не удалось прочитать заборы проекта.');return;}download(title()+'-model.json',JSON.stringify({...doc,planFences:fenceListP55()},null,2),'application/json');return}
  if(b.dataset.csv!==undefined){exportCSV();return}
  if(b.dataset.pdf!==undefined){
   const albumProject=JSON.parse(JSON.stringify(doc)),model=JSON.stringify(albumProject);
   say('Собираем PDF-альбом с генпланом и ведомостями.');
   Promise.all([import('./forma-landscape-pdf.js?v=complete-inventory-v2'),rasterize(true,{album:true})]).then(async([module,plan])=>{
    const [day,night]=await Promise.all(['photo','photo-night'].map(kind=>storage('nadir-v3-'+kind).catch(()=>null)));
    const validPhoto=day?.model===model?day.image:null;
    const format=$('#lpPdfFormat',modal)?.value==='A3'?'A3':'A4';
    const blob=await module.buildLandscapeAlbum(albumProject,plan,validPhoto,{format,nightImage:night?.model===model?night.image:null});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=title()+'-landscape-album.pdf';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
    say('PDF-альбом готов. Планы, растения, освещение и покрытия выгружены.');
   }).catch(err=>say('PDF: '+(err?.message||'Ошибка экспорта')));
   return;
  }
  if(b.dataset.icon!==undefined){const entry=itemCatalog();download('FORMA-'+entry.id+'-1080.svg',assetSVG(entry,{size:1080,transparent:true}),'image/svg+xml');say('Векторная иконка 1080×1080 экспортирована.');return}
  if(b.dataset.iconPng!==undefined){
   const entry=itemCatalog(),img=new Image();
   img.onload=()=>{
    const c=document.createElement('canvas');c.width=1080;c.height=1080;
    const ctx=c.getContext('2d');
    const asJpg=['pavers','fills','lawns'].includes(entry.group);
    if(asJpg){ctx.fillStyle='#fff';ctx.fillRect(0,0,1080,1080);}
    ctx.drawImage(img,0,0,1080,1080);
    const format=asJpg?'image/jpeg':'image/png',ext=asJpg?'jpg':'png';
    const a=document.createElement('a');a.href=c.toDataURL(format,0.94);
    a.download='FORMA-'+entry.id+'-1080.'+ext;a.click();
    say(ext.toUpperCase()+' 1080×1080 сохранён.');
   };
   img.onerror=()=>say('Не удалось подготовить карточку.');
   img.src=iconURL(entry);return;
  }
  if(b.dataset.close!==undefined){close();return}
 }
 function deleteSelected(){
  if(busy||!selected||selected==='house')return;
  cancelCornerStroke();if(mode==='corner')mode='select';
  checkpoint();photoVisible=false;
  if(selected.startsWith('building:')){const id=selected.slice(9);doc.buildings=doc.buildings.filter(x=>x.id!==id);roofArts.delete(id)}
  else {const obj=selectedPlanObject();if(obj?.type==='pavers'&&obj.points.length>2){const i=segmentIndex(obj),parts=normalizePavingSegments(obj),rounds=normalizeCornerRounds(obj.cornerRounds,obj.points.length),replacement=[];
   for(const [a,b] of [[0,i+1],[i+1,obj.points.length]])if(b-a>=2){const seg=parts.slice(a,b-1),pts=obj.points.slice(a,b);replacement.push({...obj,id:uid(),points:pts,segments:seg,width:seg[0].width,catalogId:seg[0].catalogId,cornerRounds:normalizeCornerRounds(rounds.slice(a,b),pts.length)});}
   const at=doc.objects.indexOf(obj);doc.objects.splice(at,1,...replacement);
  }else doc.objects=doc.objects.filter(x=>x.id!==selected);}
  selected=null;save();draw();say('Объект удалён. Отменить: Ctrl+Z. Обновите рендер после изменений.');
 }
 function onKey(e){
  if(!modal?.open||busy)return;
  if($('#lpClearOverlay',modal)&&!$('#lpClearOverlay',modal).hidden){if(e.key==='Escape'){e.preventDefault();closeClearPanel();}return;}
  if(e.key==='Escape'&&mobilePlan()&&modal.dataset.mobileSheet){e.preventDefault();mobileSheet('plan');return}
  if(e.key==='Escape'&&$('#lpPlantSchedule',modal)&&!$('#lpPlantSchedule',modal).hidden){e.preventDefault();$('#lpPlantSchedule',modal).hidden=true;return}
  if(e.key==='Escape'){measurement=null;e.preventDefault();if(lineP56.line()){lineP56.clear();mode='select';points=[];draw();}else if(fenceIdP55){fenceIdP55=null;draw();}else if(mode!=='select')endDrawing();else if(selected){selected=null;draw();}else close();return}
  if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
  if(e.key==='Delete'&&fenceIdP55&&!points.length){e.preventDefault();const o=selectedFenceP55();if(o&&writeFenceP55(o,true)){fenceIdP55=null;draw();}return;}
  if((e.key==='Delete'||e.key==='Backspace')&&selected&&!points.length){e.preventDefault();deleteSelected();return}
  if(e.key==='Enter'&&points.length){e.preventDefault();finish()}
  if(e.key==='Backspace'&&points.length){e.preventDefault();if(mode==='path'&&pathInput==='brush')points=[];else points.pop();cancelPointGesture();pathDraftSource=null;drawMap();drawPalette()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();reverse(e.shiftKey?'redo':'undo')}
 }
 async function open(){
  if(modal?.open)return;
  highlightedMaterial='';edgeEdit=null;placement=null;
  lastFocus=document.activeElement;pid=activeProject();try{doc=normalizeProject(JSON.parse(localStorage.getItem(siteKey())||'null'))}catch{doc=freshProject()}
  lineP56.clear();fenceIdP55=null;fenceSideP55=0;repeatPlantP54=false;desktopCatalogP54='groups';cancelPathStroke();pathDraftSource=null;pathInput='points';pointPathShape='orthogonal';pathShapeExplicit=false;cancelCornerStroke();selectedSegmentIndex=0;mode='select';chosen='pine';category='trees';selected=null;points=[];brush=null;areaTool='brush';viewScale=1;viewCentre=null;pinch=null;placementCount=0;presentationMode=readPresentationMode();
  try{showDimensions=localStorage.getItem(styleKey()+'-dimensions')==='true';autoChainsP43=localStorage.getItem(styleKey()+'-chains')==='true'}catch{showDimensions=false;autoChainsP43=false}
  hiddenPlanLayers.clear();measurement=null;metricStep=.05;objectSnap=false;activeUtility='';activeDimension='';activeLevel='';levelZ=0;levelLabel='';undo=[];redo=[];preview=null;roofArt=null;roofArts=new Map();pathShape='orthogonal';photoVisible=true;
  modal=document.createElement('dialog');modal.id='faLandscapeMasterplan';modal.className='fa-landscape-masterplan';
   if(!document.getElementById('forma-plan-touch-controls-css')){
     const link=document.createElement('link');link.id='forma-plan-touch-controls-css';link.rel='stylesheet';link.href='forma-landscape-mobile-dock.css?v=touch-precision-v1-20261122';document.head.append(link);
    }
    if(!document.getElementById('forma-professional-plan-css')){
    const sheet=document.createElement('link');sheet.id='forma-professional-plan-css';sheet.rel='stylesheet';sheet.href='forma-landscape-professional-plan.css?v=professional-v1-20261122';document.head.append(sheet);
   }
  modal.innerHTML=`<div class="lp-shell"><header class="lp-head"><div class="lp-brand"><b>FORMA</b><span>СТУДИЯ ГЕНПЛАНА</span></div><div><span id="lpSourceState"></span><a class="lp-launch-3d forma-studio-mode-switch" href="forma-landscape-3d.html?v=media4'+(pid==='cedar-garden'?'&project=cedar-garden':'')+'" title="Сохранить проект и перейти в 3D"><b aria-current="page">2D</b><span>3D</span></a><a class="lp-launch-3d" href="forma-interior-lab.html?v=18" title="Редактор планировки интерьера">Интерьер</a><button type="button" data-close aria-label="Закрыть">×</button></div></header><div class="lp-layout"><aside class="lp-sidebar"><div class="lp-sidebar-head"><b>БИБЛИОТЕКА</b><small>${CATALOG.length} объектов · ${GROUPS.length} категорий</small></div><div id="lpPalette"></div><button type="button" data-icon class="lp-export-icon">Экспорт · SVG 1080</button><button type="button" data-icon-png class="lp-export-icon">Экспорт карточки · PNG/JPG 1080</button></aside><section class="lp-work"><div class="lp-tools"><button type="button" data-tool="select">${premiumIcon('select')}<span>Переместить</span></button><button type="button" data-delete title="Удалить выбранный объект · Delete">${premiumIcon('delete')}<span>Удалить</span></button><button type="button" data-eraser title="Стирать часть газона, отсыпки или пруда">${premiumIcon('eraser')}<span>Ластик</span></button><button type="button" data-tool="boundary">${premiumIcon('site')}<span>Граница</span></button><button type="button" data-tool="path">${premiumIcon('pavers')}<span>Дорожка по точкам</span></button><button type="button" data-new-path-brush title="Новая дорожка свободной кистью">${premiumIcon('pavers')}<span>Рисовать кистью</span></button><button type="button" data-tool="area">${premiumIcon('fills')}<span>Область</span></button><button type="button" data-atmo-toggle aria-expanded="false" aria-controls="lpAtmoQuick">${premiumIcon('atmosphere')}<span>Атмосфера</span></button><button type="button" data-clear-landscape class="lp-clear-all" title="Выбрать категории для очистки · можно отменить">${premiumIcon('delete')}<span>Очистить участок</span></button><button type="button" data-undo>↶</button><button type="button" data-redo>↷</button></div><div class="lp-path-controls"><button type="button" data-finished-plan>Готовый генплан</button><button type="button" data-plan-dimensions aria-pressed="false">Показать размеры</button><button type="button" data-top-photo>Вид сверху · летний день</button><button type="button" data-top-photo="night">Вид сверху · ночь</button><button type="button" id="lpPhotoToggle" title="Переключение между точным чертежом и фотореалистичным рендером">▣ Фото-рендер</button><span id="lpToolName">Выбор</span><div class="lp-path-mode" id="lpPathControls" hidden><button type="button" data-materials-p49>Материал · <span id="lpSelectedMaterial">Брусчатка</span> ▾</button><div id="lpDesktopPathDrawControls"></div><div id="lpPathMaterials" class="lp-material-choices"></div></div><div id="lpSurfaceModes" class="lp-surface-modes" hidden><b>ОТСЫПКА · СПОСОБ НАНЕСЕНИЯ</b><div class="lp-surface-choices"><button type="button" data-surface-mode="strip" aria-pressed="false"><strong>〰 Полоса</strong><small>Вдоль дорожек и посадок · ширина в метрах</small></button><button type="button" data-surface-mode="area" aria-pressed="true"><strong>▣ Область</strong><small>Замкнутый контур · заливка всей площади</small></button></div></div><div id="lpStripControls" class="lp-strip-explain" hidden>Укажите начало и конец. Отсыпка сохраняется автоматически.</div><div id="lpAreaControls" class="lp-area-controls" hidden><div class="lp-area-modes"><button type="button" data-area-tool="brush">✎ Рисовать пальцем</button><button type="button" data-area-tool="polygon">⬠ Лассо</button><button type="button" data-area-tool="eraser">⌫ Ластик</button><button id="lpAutoFillLawn" type="button" data-auto-fill-lawn hidden>▣ Залить весь газон</button><label>Диаметр <input id="lpBrushSize" type="range" min=".5" max="12" step=".25" value="1.5"> <span id="lpBrushLabel">1.5 м</span></label></div><div id="lpAreaMaterials" class="lp-area-materials"></div></div><label id="lpWidthLabel" hidden>Ширина дорожки <input id="lpWidth" type="number" min=".4" max="10" step=".05" value="1.2"> м</label><div id="lpDraftModuleP47" hidden></div><label><input id="lpSnap" type="checkbox" checked> Сетка</label><button id="lpFinish" type="button" disabled>✓ Завершить</button><button id="lpCancel" type="button" disabled>✕ Прервать</button></div><div id="lpAtmoQuick" class="lp-atmo-quick" hidden><strong>☀ АТМОСФЕРА СЦЕНЫ</strong><div class="lp-atmo-quick-fields"><label>Время дня<select data-atmo="time">${SCENE_OPTIONS.time.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')}</select></label><label>Сезон<select data-atmo="season">${SCENE_OPTIONS.season.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')}</select></label><label>Погода<select data-atmo="weather">${SCENE_OPTIONS.weather.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')}</select></label></div><small>Реальные высотные тени · геометрия остаётся прежней</small></div><div class="lp-category-shortcuts"><button type="button" data-quick-category="pavers" class="lp-quick-category" title="Дорожки"><span class="lp-quick-icon">${categoryIcon('pavers')}</span><span>Дорожки</span></button><button type="button" data-quick-category="lawns" class="lp-quick-category" title="Газоны"><span class="lp-quick-icon">${categoryIcon('lawns')}</span><span>Газоны</span></button><button type="button" data-quick-category="lights" class="lp-quick-category" title="Светильники"><span class="lp-quick-icon">${categoryIcon('lights')}</span><span>Светильники</span></button><button type="button" data-quick-category="trees" class="lp-quick-category" title="Деревья"><span class="lp-quick-icon">${categoryIcon('trees')}</span><span>Деревья</span></button><button type="button" data-quick-category="shrubs" class="lp-quick-category" title="Кустарники"><span class="lp-quick-icon">${categoryIcon('shrubs')}</span><span>Кустарники</span></button><button type="button" data-quick-category="ponds" class="lp-quick-category" title="Водоёмы"><span class="lp-quick-icon">${categoryIcon('ponds')}</span><span>Водоёмы</span></button><button type="button" data-quick-category="fills" class="lp-quick-category" title="Отсыпки"><span class="lp-quick-icon">${categoryIcon('fills')}</span><span>Отсыпки</span></button></div><details id="lpLayers" class="lp-layers"><summary>▦ Слои генплана · видимость</summary><div class="lp-layer-toggles">${PLAN_LAYERS.map(([id,name])=>'<label><input type="checkbox" data-plan-layer="'+id+'" checked>'+name+'</label>').join('')}</div><small>Скрытие слоя влияет только на просмотр. AI и экспорт содержат все объекты.</small></details><div class="lp-canvas"><div class="lp-zoom-tools"><button type="button" data-zoom="out" aria-label="Отдалить">−</button><span id="lpZoomValue">100%</span><button type="button" data-zoom="in" aria-label="Приблизить">＋</button><button type="button" data-zoom="focus" title="Приблизить выбранный объект">◎ К объекту</button><button type="button" data-zoom="fit" title="Весь участок">⤢ Весь</button></div><div id="lpMap"></div><div class="lp-draft-summary" id="lpDraftSummary" aria-live="polite" hidden></div></div><footer class="lp-work-foot"><span id="lpStatus" role="status">План строится в метрах. Отсыпка: полоса или залитая область. Водоём: замкнутый контур.</span><button type="button" data-concept>Подобрать ландшафт автоматически</button></footer></section><aside class="lp-properties"><div id="lpInspector"></div><section class="lp-outputs"><label>Набросок / схема<input id="lpUnderlay" type="file" accept="image/png,image/jpeg,image/webp"></label><label class="lp-plan-style">СТИЛЬ ЛАНДШАФТНОГО ГЕНПЛАНА<select id="lpPresentationMode" aria-label="Стиль профессионального генплана"><option value="presentation">Презентационный · премиальный</option><option value="planting">Посадочный · растения</option><option value="technical">Технический · чертёж</option></select></label><button type="button" id="lpAi" data-ai>AI · Профессиональный генплан</button><small>AI меняет только графическую подачу, не изменяя геометрию. Генерация платная; SVG экспортируется без AI.</small><div><button type="button" data-svg>SVG</button><button type="button" data-pro-sheet class="lp-pro-sheet">▤ Лист генплана · SVG</button><button type="button" data-pro-png class="lp-pro-sheet">▧ Лист генплана · PNG</button><button type="button" data-png>PNG 2K</button><button type="button" data-csv>Ведомость CSV</button><label class="lp-pdf-size">Альбом <select id="lpPdfFormat" aria-label="Формат листа PDF"><option value="A4">A4</option><option value="A3">A3</option></select></label><button type="button" data-pdf class="lp-export-album">▣ PDF-альбом проекта</button><button type="button" data-json>Скачать 2D-план</button><button type="button" data-import-plan>Открыть 2D-план</button><input hidden id="lpPlanFile" type="file" accept=".json,application/json"></div></section></aside></div><div id="lpRenderOverlay" class="lp-render-overlay" hidden role="dialog" aria-modal="true" aria-label="Ход генерации ландшафта"><div class="lp-render-panel"><header class="lp-render-header"><div class="lp-render-brand">FORMA <span>LANDSCAPE STUDIO</span></div><div class="lp-render-live"><span class="lp-render-dot"></span> RENDER ENGINE</div></header><div class="lp-render-preview" id="lpRenderImageArea"><img id="lpRenderSourceImage" alt="Исходный измеряемый генплан" hidden><div id="lpRenderOrbit" class="lp-render-orbit"><span></span><span></span><span></span><i>F</i></div><img id="lpRenderOutputImage" alt="Фотореалистичный ландшафтный генплан" hidden/></div><div class="lp-render-content"><div class="lp-render-eyebrow">ЛАНДШАФТНАЯ ВИЗУАЛИЗАЦИЯ</div><h2 id="lpRenderTitle">Создаём ваш ландшафт</h2><p id="lpRenderDesc">Подготавливаем план, материалы и окружение.</p><div class="lp-render-timeline"><div data-render-step="prepare"><b>01</b><span>Подготовка геометрии<small>Сверяем план и покрытия</small></span></div><div data-render-step="running"><b>02</b><span>Фотореалистичная визуализация<small>Растительность, фактуры, свет</small></span></div><div data-render-step="save"><b>03</b><span>Результат<small>Сохранение в проект</small></span></div></div><div class="lp-render-bottom"><span id="lpRenderElapsed">Прошло 00:00</span><span id="lpRenderQueue" aria-live="polite">Продолжительность зависит от сервера</span></div><div class="lp-render-result-actions" id="lpRenderActions" hidden><button type="button" data-plan-dimensions id="lpResultDimensions" aria-pressed="false" hidden>Показать размеры</button><button type="button" data-top-photo id="lpResultTopPhoto" hidden>Вид сверху · летний день</button><button type="button" data-top-photo="night" id="lpResultNightPhoto" hidden>Вид сверху · ночь</button><button type="button" data-render-download>↓ Сохранить изображение</button><button type="button" data-render-close>Вернуться к плану</button></div><p class="lp-render-note">Процент готовности модель не сообщает. Повторное нажатие не требуется.</p></div></div></div></div>`;
  document.body.append(modal);modal.addEventListener('click',click);
  $('.lp-launch-3d',modal).addEventListener('click',e=>{e.preventDefault();if(busy){say('Сначала завершите AI-запрос.');return;}if(!save())return;location.href=e.currentTarget.href;});
  const styleP50=document.createElement('style');styleP50.textContent='#faLandscapeMasterplan .lp-pond-p50{display:grid;gap:10px}#faLandscapeMasterplan .lp-pond-preview-p50{width:100%;height:120px;object-fit:cover;border-radius:9px}#faLandscapeMasterplan .lp-pond-metrics-p50{display:grid;grid-template-columns:1fr 1fr;gap:6px}#faLandscapeMasterplan .lp-pond-metrics-p50>div{padding:8px;border:1px solid #a79b8250;border-radius:8px}#faLandscapeMasterplan .lp-pond-metrics-p50 small{display:block;opacity:.72}#faLandscapeMasterplan .lp-pond-metrics-p50 b{display:block;margin-top:4px}#faLandscapeMasterplan .lp-pond-p50 details{border:1px solid #a79b8240;border-radius:8px;padding:8px}#faLandscapeMasterplan .lp-pond-p50 summary{cursor:pointer;padding:4px 0}#faLandscapeMasterplan .lp-pond-p50 button{min-height:36px}#faLandscapeMasterplan .lp-assets button:is([data-photo-type=ponds],[data-photo-type=pools]) img{object-fit:cover!important;height:clamp(76px,13dvh,112px)!important;border-radius:8px}#faLandscapeMasterplan .lp-assets button:is([data-photo-type=ponds],[data-photo-type=pools]).active{border-color:#d4b17d!important;box-shadow:inset 0 0 20px #d4b17d20!important}';modal.append(styleP50);
  const lawnStyleP51=document.createElement('style');lawnStyleP51.textContent='#faLandscapeMasterplan .lp-assets button[data-photo-type=lawns] img{height:clamp(76px,13dvh,112px)!important;object-fit:cover!important;border-radius:8px;box-shadow:none!important}#faLandscapeMasterplan .lp-assets button[data-photo-type=lawns] .lp-asset-detail{text-transform:none!important;letter-spacing:.02em;font-size:10px;line-height:1.4}#faLandscapeMasterplan .lp-assets button[data-photo-type=lawns].active{border-color:#d4b17d!important;box-shadow:inset 0 0 20px #d4b17d20!important}';modal.append(lawnStyleP51);
  const lawnStyleP52=document.createElement('style');lawnStyleP52.textContent='#faLandscapeMasterplan[data-lawn-catalog-p52=true] .lp-assets{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}#faLandscapeMasterplan[data-lawn-catalog-p52=true] .lp-assets button[data-photo-type=lawns]{padding:8px!important;text-align:left!important}#faLandscapeMasterplan[data-lawn-catalog-p52=true] .lp-assets button[data-photo-type=lawns] img{height:clamp(104px,17dvh,155px)!important}#faLandscapeMasterplan[data-lawn-catalog-p52=true] .lp-assets button[data-photo-type=lawns] span{font-size:13px!important;margin-top:6px!important}#faLandscapeMasterplan[data-lawn-catalog-p52=true] .lp-assets .lp-asset-detail{display:block!important;font-size:10px!important}.lp-lawn-mode-p52{display:grid;gap:6px;padding:10px 0}.lp-lawn-mode-p52>div{display:grid;grid-template-columns:1fr 1fr;gap:5px}.lp-lawn-mode-p52 button{font-size:11px;min-height:36px}.lp-lawn-mode-p52 button[aria-pressed=true]{border-color:#d4b17d!important;color:#d4b17d}.lp-lawn-mode-p52 small{opacity:.75;line-height:1.4}@media(max-width:760px){#faLandscapeMasterplan[data-lawn-catalog-p52=true] .lp-assets{grid-template-columns:repeat(2,minmax(0,1fr))!important}#faLandscapeMasterplan[data-catalog-page=groups] .lp-lawn-mode-p52{display:none}}';modal.append(lawnStyleP52);
  const styleP53=document.createElement('style');styleP53.textContent='#faLandscapeMasterplan[data-lawn-catalog-p52=true] .lp-assets button[data-photo-type=lawns] img{box-shadow:inset 0 0 0 1px #ffffff22,0 5px 12px #0002!important;border:1px solid #a8a58b35;border-radius:9px}#faLandscapeMasterplan .lp-lawn-setting-p53{display:grid;grid-template-columns:1fr 72px;align-items:center;gap:8px;margin:9px 0}#faLandscapeMasterplan .lp-lawn-setting-p53 input{width:100%;min-width:0}';modal.append(styleP53);
  const styleP54=document.createElement('style');styleP54.textContent='#faLandscapeMasterplan[data-context-p54=object] .lp-properties .lp-outputs,#faLandscapeMasterplan[data-context-p54=placement] .lp-properties .lp-outputs{display:none!important}#faLandscapeMasterplan .lp-plant-inspector-p54{display:grid;gap:9px}#faLandscapeMasterplan .lp-plant-heading-p54{display:flex;gap:9px;align-items:center}#faLandscapeMasterplan .lp-plant-heading-p54 img{width:76px;height:76px;object-fit:contain;border-radius:8px;background:#e9e7db}#faLandscapeMasterplan .lp-plant-heading-p54 div{display:grid;gap:4px}#faLandscapeMasterplan .lp-plant-stages-p54{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}#faLandscapeMasterplan .lp-plant-stages-p54 button{padding:7px 2px;min-height:45px;font-size:10px}#faLandscapeMasterplan .lp-plant-stages-p54 small{display:block;font-size:10px}#faLandscapeMasterplan .lp-plant-inspector-p54 button[aria-pressed=true],#faLandscapeMasterplan .lp-plant-mode-p54 button[aria-pressed=true]{border-color:#c9ae85!important;color:inherit;background:#b49b7128!important}#faLandscapeMasterplan .lp-stop-place-p54{background:#c9ae85!important;color:#292720!important;font-weight:700}#faLandscapeMasterplan .lp-plant-mode-p54{display:grid;gap:5px;padding:8px 0}#faLandscapeMasterplan .lp-plant-mode-p54>div{display:grid;grid-template-columns:1fr 1fr;gap:5px}#faLandscapeMasterplan .lp-catalog-back-p54{display:grid;gap:7px;padding:6px 0}#faLandscapeMasterplan .lp-catalog-back-p54 button{text-align:left}#faLandscapeMasterplan .lp-plant-inspector-p54 details{border:1px solid #a7988150;border-radius:8px;padding:8px}#faLandscapeMasterplan .lp-plant-inspector-p54 summary{cursor:pointer;padding:4px} @media(min-width:761px){#faLandscapeMasterplan[data-desktop-catalog-p54=items] #lpPalette .lp-groups{display:none!important}#faLandscapeMasterplan[data-desktop-catalog-p54=groups] #lpPalette .lp-assets,#faLandscapeMasterplan[data-desktop-catalog-p54=groups] #lpPalette .lp-lawn-mode-p52{display:none!important}#faLandscapeMasterplan[data-desktop-catalog-p54=groups] #lpPalette .lp-groups{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));overflow:visible!important}}';modal.append(styleP54);
  const styleP55=document.createElement('style');styleP55.textContent='#faLandscapeMasterplan .lp-fence-panel-p55{display:grid;gap:8px}#faLandscapeMasterplan .lp-fence-panel-p55 details{border:1px solid #a7988150;border-radius:8px;padding:9px}#faLandscapeMasterplan .lp-fence-panel-p55 summary{cursor:pointer;padding:5px 0;font-weight:600}#faLandscapeMasterplan .lp-fence-panel-p55 input,#faLandscapeMasterplan .lp-fence-panel-p55 select{width:100%}';modal.append(styleP55);
  const planBuild=document.createElement('small');planBuild.textContent='P56';planBuild.style.cssText='display:inline!important;font-size:9px;color:#b4a896;margin-left:5px;';$('.lp-brand',modal).append(planBuild);
  const mobileHead=document.createElement('div');mobileHead.className='lp-mobile-history';mobileHead.innerHTML='<button type="button" data-undo aria-label="Отменить">↶</button><button type="button" data-redo aria-label="Повторить">↷</button>';$('.lp-head>div:last-child',modal).prepend(mobileHead);
  const rail=document.createElement('nav');rail.className='lp-studio-rail';rail.setAttribute('aria-label','Инструменты генплана');
  rail.innerHTML=[['select','Выбор','select'],['house','Дома','site'],['trees','Растения','trees'],['plantline','Ряд','trees'],['pavers','Дорожки','pavers'],['lawns','Покрытия','lawns'],['ponds','Вода','ponds'],['lights','Свет','lights'],['boundary','Границы','site'],['fence','Заборы','site'],['measure','Размеры','site'],['level','Отметки','site'],['planting','Ведомость','trees'],['utility','Сети','fills'],['engineering','Узлы','lights'],['layers','Слои','fills'],['clear','Очистить','delete'],['more','Ещё','atmosphere']].map(([key,label,glyph])=>'<button type="button" data-studio-rail="'+key+'" title="'+label+'" aria-pressed="false">'+premiumIcon(glyph)+'<span>'+label+'</span></button>').join('');
  $('.lp-layout',modal).prepend(rail);
  const desktopHeader=$('.lp-head>div:last-child',modal);
  desktopHeader.insertAdjacentHTML('afterbegin','<div class="lp-studio-panel-buttons"><button type="button" data-studio-toggle="library" title="Библиотека" aria-label="Свернуть библиотеку" aria-expanded="true">◧</button><button type="button" data-studio-toggle="inspector" title="Параметры" aria-label="Свернуть параметры" aria-expanded="true">◨</button></div><button type="button" class="lp-studio-present" data-finished-plan>Презентация</button><button type="button" data-album-p46>PDF-альбом</button>');
  const engineeringPanel=document.createElement('section');engineeringPanel.id='lpEngineeringPanel';engineeringPanel.hidden=true;engineeringPanel.innerHTML='<div class="lp-engineering-top"><strong id="lpEngineeringStatus">Инженерия</strong><button type="button" id="lpEngineeringClose">Готово ×</button></div><div class="lp-eng-route"><label>Сеть <select id="lpUtilityType">'+Object.entries(UTILITY_TYPES).map(([id,v])=>'<option value="'+id+'">'+v[0]+'</option>').join('')+'</select></label><button type="button" id="lpUtilityFinish">Сохранить трассу</button><select id="lpUtilityList" aria-label="Существующие трассы"></select><button type="button" id="lpUtilityDelete">Удалить трассу</button></div><div class="lp-eng-point"><label>Узел <select id="lpEngineeringType">'+Object.entries(ENGINEERING_POINTS).map(([id,v])=>'<option value="'+id+'">'+v[0]+'</option>').join('')+'</select></label></div><label class="lp-eng-depth">Глубина, м <input id="lpUtilityDepth" type="number" min="0" max="50" step=".05" placeholder="Не задана"></label><small>Проектная схема, не рабочий инженерный расчёт.</small>';
  engineeringPanel.insertAdjacentHTML('beforeend','<div class="lp-dimension-tools"><button type="button" id="lpDimensionSave">Закрепить размер</button><button type="button" data-auto-chains-p43 aria-pressed="false">Цепочки</button><select id="lpDimensionList" aria-label="Размерные линии"></select><button type="button" id="lpDimensionDelete">Удалить размер</button></div><div id="lpRouteEditor" hidden></div>');
  engineeringPanel.insertAdjacentHTML('beforeend','<div class="lp-level-tools"><label>Отметка, м <input id="lpLevelZ" type="number" min="-500" max="500" step=".01" value="0"></label><label>Подпись <input id="lpLevelLabel" maxlength="60" placeholder="Например, вход"></label><select id="lpLevelList"></select><button type="button" id="lpLevelApply">Изменить</button><button type="button" id="lpLevelDelete">Удалить</button></div>');
  $('.lp-canvas',modal).before(engineeringPanel);
  engineeringPanel.addEventListener('change',e=>{const t=e.target;if(t.id==='lpLevelZ')levelZ=t.value;if(t.id==='lpLevelLabel')levelLabel=t.value;if(t.id==='lpLevelList'){activeLevel=t.value;const o=(doc.elevationMarks||[]).find(o=>o.id===activeLevel);if(o){levelZ=o.z;levelLabel=o.label;$('#lpLevelZ',modal).value=o.z;$('#lpLevelLabel',modal).value=o.label;}}if(t.id==='lpUtilityType')utilityType=t.value;if(t.id==='lpEngineeringType')engineeringType=t.value;if(t.id==='lpUtilityDepth')utilityDepth=t.value;if(t.id==='lpUtilityList'){activeUtility=t.value;points=[];drawMap();}if(t.id==='lpDimensionList'){activeDimension=t.value;drawMap();}if(t.dataset.routeField||t.dataset.routeVertex!==undefined){const o=activeRoute();if(!o)return;checkpoint();if(t.dataset.routeField==='type'&&UTILITY_TYPES[t.value])o.type=t.value;else if(t.dataset.routeField==='depth')o.depth=t.value===''?null:clamp(Number(t.value)||0,0,50);else if(t.dataset.routeVertex!==undefined){const v=o.points[Number(t.dataset.routeVertex)],axis=t.dataset.axis;if(v&&['x','y'].includes(axis))v[axis]=clamp(Number(t.value)||0,0,axis==='x'?doc.site.width:doc.site.height);}points=[];save();draw();}});
  const snapTools=document.createElement('div');snapTools.className='lp-precision';snapTools.innerHTML='<label>Привязка <select id="lpMetricStep"><option value=".01">1 см</option><option value=".05" selected>5 см</option><option value=".1">10 см</option><option value=".5">50 см</option><option value="1">1 м</option></select></label><label><input id="lpObjectSnap" type="checkbox"> Магнит к углам и граням</label>';$('.lp-path-controls',modal).append(snapTools);
  snapTools.addEventListener('change',e=>{if(e.target.id==='lpMetricStep')metricStep=Number(e.target.value);else if(e.target.id==='lpObjectSnap')objectSnap=e.target.checked;});
  const statusMobile=document.createElement('div');statusMobile.id='lpMobileStatusP42';statusMobile.setAttribute('role','status');statusMobile.textContent='Генплан · выберите объект или участок';$('.lp-canvas',modal).after(statusMobile);
  const commandBar=document.createElement('div');commandBar.id='lpCommandsP40';commandBar.innerHTML='<button type="button" data-clear-landscape title="Очистить благоустройство">'+premiumIcon('delete')+'<span>Очистить всё</span></button><button type="button" data-engineering-mode="utility">Сети</button><button type="button" data-engineering-mode="engineering">Септик / узлы</button><button type="button" data-site-settings-p41>Участок</button><button type="button" data-fence-open-p55>Заборы</button><button type="button" data-pl-act="new">Линия растений</button><button type="button" data-auto-chains-p43 aria-pressed="false">Цепочки</button><button type="button" data-import-house-p41>＋ Дом</button><div id="lpSelectionP40" hidden><span id="lpSelectionNameP40"></span><button type="button" data-delete>Удалить объект</button><button type="button" data-mobile-sheet="settings" class="lp-selection-settings">Параметры</button><button type="button" data-plan-done>×</button></div>';
  $('.lp-canvas',modal).before(commandBar);const fillBar=document.createElement('div');fillBar.id='lpFillBarP48';fillBar.hidden=true;fillBar.innerHTML='<div class="lp-fill-shapes-p48">'+Object.entries(fillNamesP48).map(([k,v])=>'<button type="button" data-fill-p48="'+k+'" aria-pressed="false">'+v+'</button>').join('')+'</div><label>Ширина отсыпки <input id="lpFillWidthP48" type="number" min=".4" max="10" step=".05" value="1.2"> м</label><button type="button" data-fill-end-p48>✓ Закончить</button>';$('.lp-canvas',modal).before(fillBar);
  const searchBox=document.createElement('div');searchBox.className='lp-studio-search';searchBox.hidden=true;$('.lp-sidebar-head',modal).insertAdjacentHTML('beforeend','<button type="button" id="lpDesktopSearchP46" aria-label="Поиск" title="Поиск">⌕</button>');searchBox.innerHTML='<input type="search" placeholder="Поиск в категории" aria-label="Поиск в библиотеке">';$('.lp-sidebar-head',modal).after(searchBox);
  searchBox.firstElementChild.addEventListener('input',()=>filterStudioAssets());
  function filterStudioAssets(){const q=searchBox.firstElementChild.value.trim().toLocaleLowerCase();$$('.lp-assets [data-asset]',modal).forEach(b=>{const entry=byId(b.dataset.asset);b.hidden=!!q&&!((entry?.name||'')+' '+(entry?.id||'')).toLocaleLowerCase().includes(q);});}
  modal.addEventListener('forma:palette',filterStudioAssets);
  const mobileTools=document.createElement('nav');mobileTools.className='lp-mobile-tools';mobileTools.setAttribute('aria-label','Основные инструменты');
  mobileTools.innerHTML=[['select','Выбор','data-tool="select"','select'],['objects','Объекты','data-mobile-sheet="assets"','trees'],['draw','Рисовать','data-mobile-sheet="draw"','pavers'],['layers','Слои','data-mobile-sheet="layers"','fills'],['more','Ещё','data-mobile-sheet="more"','atmosphere']].map(([id,label,attrs,glyph])=>'<button type="button" data-mobile-main-tool="'+id+'" '+attrs+'>'+premiumIcon(glyph)+'<span>'+label+'</span></button>').join('');
  modal.append(mobileTools);
  const drawMenu=document.createElement('section');drawMenu.id='lpMobileDrawMenu';drawMenu.innerHTML='<div class="lp-mobile-more-grid"><button data-tool="path" type="button">Дорожка по точкам</button><button data-new-path-brush type="button">Свободная кисть</button><button data-mobile-sheet="assets" data-mobile-group="lawns" type="button">Покрытия</button><button data-mobile-sheet="assets" data-mobile-group="pools" type="button">Вода</button><button data-tool="boundary" type="button">Границы участка</button><button data-fence-open-p55 type="button">Заборы и ворота</button><button data-pl-act="new" type="button">Линейная посадка</button><button data-engineering-mode="measure" type="button">Измерить</button><button data-engineering-mode="level" type="button">Высотные отметки</button><button id="lpPlantOpen" type="button">Посадочная ведомость</button><button data-engineering-mode="utility" type="button">Коммуникации</button><button data-engineering-mode="engineering" type="button">Инженерные узлы</button><button data-mobile-sheet="tools" type="button">Привязки и размеры</button><button data-eraser type="button">Ластик</button></div>';modal.append(drawMenu);
  const mobileMore=document.createElement('section');mobileMore.id='lpMobileMore';mobileMore.innerHTML='<button type="button" class="lp-clear-shortcut" data-clear-landscape>Очистить сцену</button><button type="button" class="lp-album-p46" data-album-p46>PDF-альбом проекта · A3 / A4</button><div class="lp-mobile-more-grid">'+[['[data-tool=boundary]','Границы'],['[data-tool=area]','Свободная область'],['[data-eraser]','Ластик'],['[data-delete]','Удалить объект'],['[data-concept]','Автоподбор ландшафта'],['[data-finished-plan]','Готовый генплан'],['[data-plan-dimensions]','Размеры'],["[data-top-photo='']",'Летний день'],['[data-top-photo=night]','Ночной вид'],['#lpPhotoToggle','Фото-рендер'],['[data-json]','Скачать 2D-план'],['[data-import-plan]','Открыть 2D-план'],['[data-icon]','Экспорт SVG 1080'],['[data-icon-png]','Экспорт карточки']].map(([selector,label])=>'<button type="button" data-mobile-more-action="'+selector+'">'+label+'</button>').join('')+'<button type="button" data-mobile-sheet="settings">Атмосфера и экспорт</button></div>';
  $('.lp-work',modal).append(mobileMore);
  const sheetShade=document.createElement('button');sheetShade.type='button';sheetShade.id='lpMobileSheetShade';sheetShade.dataset.mobileSheet='plan';sheetShade.setAttribute('aria-label','Закрыть панель');sheetShade.hidden=true;
  const sheetBar=document.createElement('header');sheetBar.id='lpMobileSheetBar';sheetBar.hidden=true;sheetBar.innerHTML='<button type="button" id="lpCatalogBackP46" hidden aria-label="Назад к категориям">‹</button><strong id="lpMobileSheetTitle"></strong><button type="button" id="lpCatalogSearchP46" hidden aria-label="Поиск">⌕</button><button type="button" data-mobile-sheet="plan" aria-label="Закрыть панель">×</button>';modal.append(sheetShade,sheetBar);modal.dataset.mobileSheet='';
  const modeSelect=$('#lpPresentationMode',modal);if(modeSelect)modeSelect.value=presentationMode;
  // Mobile: access the measured plan, asset catalog and inspector with one tap.
  // Only scroll existing panels; never change site geometry or object coordinates.
  const mobileJump=document.createElement('nav');
  mobileJump.className='lp-mobile-jump';
  mobileJump.setAttribute('aria-label','Разделы ландшафтного редактора');
  mobileJump.innerHTML=[
   ['plan','▦','План'],['assets','◈','Каталог'],['layers','▤','Слои'],['settings','⚙','Настройки']
  ].map(([target,glyph,title],index)=>'<button type="button" data-lp-jump="'+target+'" aria-pressed="'+String(index===0)+'"><span class="lp-nav-glyph" aria-hidden="true">'+glyph+'</span><span>'+title+'</span></button>').join('');
  const touchDock=document.createElement('section');
  touchDock.id='lpTouchSelection';touchDock.className='lp-mobile-selection';
  touchDock.setAttribute('aria-label','Редактирование выделенного объекта на генплане');
  touchDock.hidden=true;
  touchDock.innerHTML='<div class="lp-touch-selected"><strong id="lpTouchSelectedName"></strong><small>Перетащите пальцем или нажмите стрелку · шаг 10 см</small></div>'+
   '<div class="lp-touch-actions" role="group" aria-label="Действия с объектом">'+
   '<button type="button" data-plan-fine="up" aria-label="На 10 см вверх">↑</button>'+
   '<button type="button" data-plan-fine="left" aria-label="На 10 см влево">←</button>'+
   '<button type="button" data-plan-fine="down" aria-label="На 10 см вниз">↓</button>'+
   '<button type="button" data-plan-fine="right" aria-label="На 10 см вправо">→</button>'+
   '<button type="button" data-rotate-object="15" aria-label="Повернуть на 15 градусов">⟳</button>'+
   '<button type="button" data-duplicate-object data-mobile-copy aria-label="Дублировать объект">＋</button>'+
   '<button type="button" data-delete data-mobile-delete aria-label="Удалить объект">⌫</button>'+
   '<button type="button" data-plan-done class="lp-touch-done">✓ Готово</button></div>';
  mobileJump.insertAdjacentHTML('beforeend',
   '<div id="lpMobilePathInfo" aria-live="polite"></div>'+
   '<section id="lpMobilePathDrawControls" hidden></section>'+
   '<button type="button" id="lpMobileDrawMaterial" data-mobile-sheet="tools">Материал · настройки</button>'+
   '<button type="button" id="lpMobilePoolSettings" data-mobile-sheet="settings" hidden>Размеры бассейна</button>'+
   '<section id="lpMobileContext" hidden><button type="button" data-mobile-sheet="tools">Настройки инструмента</button><button type="button" id="lpMobileContextDone">Готово</button></section>'+
   '<button type="button" id="lpMobilePathCancel" class="lp-path-draw-action">✕ Отмена</button>'+
   '<button type="button" id="lpMobilePathBack" class="lp-path-draw-action">↶ Точка</button>'+
   '<button type="button" id="lpMobilePathDone" class="lp-path-draw-action lp-path-primary">✓ Готово</button>'+
   '<button type="button" id="lpMobilePathDelete" class="lp-path-select-action">Удалить</button>'+
   '<button type="button" id="lpMobilePathDeselect" class="lp-path-select-action lp-path-primary">✓ Готово</button>'+
   '<section id="lpMobilePathWidthPanel" hidden aria-label="Ширина выбранной дорожки"><div class="lp-material-header"><strong>Ширина дорожки · <output id="lpMobilePathWidthValue">1,20 м</output></strong></div><input type="range" id="lpMobilePathWidth" aria-label="Ширина дорожки в метрах" min="0.4" max="10" step="0.05" value="1.2"><div class="lp-width-limits"><span>0,4 м</span><span>10 м</span></div><div id="lpSelectedModuleP47"></div></section>'+
   '<section id="lpMobilePathRoundingPanel" hidden></section>'+
   '<section id="lpMobilePathMaterials" hidden aria-label="Материал выбранной дорожки"><div class="lp-material-header"><button type="button" data-materials-p49>Покрытие дорожки ▾</button></div><div class="lp-mobile-path-cards">'+
   CATALOG.filter(x=>x.group==='pavers').map(x=>'<button type="button" data-existing-path-material="'+x.id+'"><img src="'+pavingPhoto(x)+'" alt=""><span>'+esc(x.name)+'</span></button>').join('')+'</div></section>');
  $('#lpMobilePathWidth',mobileJump).addEventListener('input',e=>{const width=clamp(Number(e.target.value),.4,10);$('#lpMobilePathWidthValue',mobileJump).textContent=num(width,2)+' м';const obj=selectedPlanObject();if(mode==='select'&&obj?.type==='pavers'){const original=obj.segments,wasPhoto=photoVisible;try{setSegmentSettings(obj,{width});photoVisible=false;drawMapBrush();}finally{obj.segments=original;photoVisible=wasPhoto;}}});
  $('#lpMobilePathWidth',mobileJump).addEventListener('change',e=>{const obj=selectedPlanObject();if(mode!=='select'||obj?.type!=='pavers')return;const width=clamp(Number(e.target.value),.4,10);if(width===segmentSettings(obj)?.width)return;checkpoint();setSegmentSettings(obj,{width,rowModule:0});syncAutoLawn();save();draw();say('Ширина выбранного участка изменена. Соседние участки сохранены.');});

  modal.append(touchDock);
  const pathDock=document.createElement('section');
  pathDock.id='lpPathFinishDock';pathDock.hidden=true;
  pathDock.setAttribute('aria-label','Завершение рисования дорожки');
  pathDock.innerHTML='<div id="lpPathDraftInfo" aria-live="polite"></div><div class="lp-path-finish-actions"><button type="button" id="lpPathUndoPoint" aria-label="Убрать последнюю точку">↶ Точка</button><button type="button" id="lpPathCancelNow">✕ Отмена</button><button type="button" id="lpPathFinishNow">✓ Завершить дорожку</button></div>';
  const pathDockStyle=document.createElement('style');
  pathDockStyle.textContent=`
   #faLandscapeMasterplan :where(.lp-mobile-tools,.lp-mobile-history,#lpMobileDrawMenu,#lpMobileMore,#lpMobileSheetBar,#lpMobileSheetShade,#lpMobileDrawMaterial,#lpMobileContext,#lpMobilePoolSettings){display:none}

   #faLandscapeMasterplan #lpClearOverlay[hidden]{display:none!important}
   #faLandscapeMasterplan #lpClearOverlay{position:fixed;inset:0;z-index:5000;display:grid;place-items:center;background:#101115b8;padding:12px;box-sizing:border-box;overscroll-behavior:contain}
   #faLandscapeMasterplan .lp-clear-panel{width:min(100%,440px);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;gap:8px;overflow:auto;box-sizing:border-box;padding:14px;background:#272a30;border:1px solid #72695b;border-radius:16px;color:#f4eee4;font:14px/1.35 system-ui,sans-serif;box-shadow:0 12px 45px #0008}
   #faLandscapeMasterplan .lp-clear-panel header{display:flex;justify-content:space-between;align-items:center;font-size:18px}
   #faLandscapeMasterplan .lp-clear-panel p{margin:0;color:#c7bfb3}
   #faLandscapeMasterplan #lpClearList{display:grid;gap:3px;min-height:0;overflow-y:auto;overscroll-behavior:contain}
   #faLandscapeMasterplan .lp-clear-row{display:grid;grid-template-columns:24px 1fr auto;gap:9px;align-items:center;min-height:42px;padding:2px 7px;border-bottom:1px solid #45474d;cursor:pointer}
   #faLandscapeMasterplan .lp-clear-row input{width:20px;height:20px;accent-color:#d0bd9f;cursor:pointer}
   #faLandscapeMasterplan .lp-clear-row:has(input:disabled){opacity:.42;cursor:default}
   #faLandscapeMasterplan .lp-clear-row small{color:#bdb4a6;font-variant-numeric:tabular-nums}
   #faLandscapeMasterplan .lp-clear-panel footer{display:grid;grid-template-columns:1fr 1.65fr;gap:7px;position:sticky;bottom:0;background:#272a30;padding-top:4px}
   #faLandscapeMasterplan .lp-clear-panel button{min-height:44px;padding:6px 9px;border:1px solid #676b72;border-radius:8px;background:#363940;color:#f4eee4;font:600 13px system-ui,sans-serif}
   #faLandscapeMasterplan #lpClearApply{background:#d0bd9f;color:#24272b;border-color:#d0bd9f}
   #faLandscapeMasterplan #lpClearApply:disabled{opacity:.45}
   #faLandscapeMasterplan .lp-clear-protect,#faLandscapeMasterplan #lpClearSummary{font-size:11px;color:#ccc0ae}

   #faLandscapeMasterplan #lpPathFinishDock[hidden]{display:none!important}
   #faLandscapeMasterplan #lpPathFinishDock{position:fixed;z-index:1100;bottom:18px;left:50%;transform:translateX(-50%);width:min(440px,calc(100% - 20px));box-sizing:border-box;display:grid;gap:5px;padding:8px;border:1px solid #797269;border-radius:12px;background:#26292ef5;color:#eee6d8;box-shadow:0 6px 20px #0006;font:12px/1.3 system-ui,sans-serif}
   #faLandscapeMasterplan #lpPathDraftInfo{text-align:center}
   #faLandscapeMasterplan .lp-path-finish-actions{display:grid;grid-template-columns:.8fr .85fr 1.6fr;gap:5px}
   #faLandscapeMasterplan .lp-path-finish-actions button{min-width:0;min-height:44px;border:1px solid #676b72;background:#363940;color:#f4ede1;border-radius:8px;padding:5px;font:600 11px/1.2 system-ui,sans-serif}
   #faLandscapeMasterplan #lpPathFinishDock[data-path-input='brush'] .lp-path-finish-actions{grid-template-columns:1fr}
   #faLandscapeMasterplan #lpPathFinishDock button[hidden]{display:none!important}
   #faLandscapeMasterplan #lpPathFinishNow{background:#d0b894;color:#24272b;border-color:#d0b894}
   #faLandscapeMasterplan .lp-path-finish-actions button:disabled{opacity:.4}
   #faLandscapeMasterplan .lp-mobile-jump :is(.lp-path-draw-action,.lp-path-select-action,#lpMobilePathInfo,#lpMobilePathMaterials,#lpMobilePathWidthPanel,#lpMobilePathRoundingPanel,#lpMobilePathDrawControls){display:none}
   #faLandscapeMasterplan .lp-corner-actions,#faLandscapeMasterplan .lp-corner-settings{display:grid;grid-template-columns:1fr 1fr;gap:6px;min-width:0}
   #faLandscapeMasterplan .lp-corner-actions button[aria-pressed="true"]{background:#d0bd9f!important;color:#26282e!important}
   #faLandscapeMasterplan .lp-corner-settings label{display:grid;gap:2px;min-width:0;font-size:11px}
   #faLandscapeMasterplan .lp-corner-settings input{width:100%;min-width:0;min-height:35px;accent-color:#d0bd9f;touch-action:pan-x}
    #faLandscapeMasterplan .lp-path-inputs,#faLandscapeMasterplan .lp-path-shapes{display:grid;gap:4px;grid-template-columns:repeat(2,minmax(0,1fr));margin:3px 0}
   #faLandscapeMasterplan .lp-path-shapes{grid-template-columns:repeat(4,minmax(0,1fr))}
   #faLandscapeMasterplan .lp-freehand-note{text-align:center;color:#d6c6ae;font:12px/1.4 system-ui,sans-serif;padding:4px}
   #faLandscapeMasterplan :is(.lp-path-inputs,.lp-path-shapes) button{min-width:0;min-height:44px;padding:4px 2px;font-size:12px;white-space:normal;pointer-events:auto;touch-action:manipulation}
   #faLandscapeMasterplan :is(.lp-path-inputs,.lp-path-shapes) button[aria-pressed="true"]{background:#d0bd9f!important;color:#26282e!important}
   @media(max-width:760px){
    #faLandscapeMasterplan #lpMobilePathDrawControls:not([hidden]){display:block!important;grid-column:1/-1;grid-row:1;padding:1px}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="drawing"]>#lpMobilePathInfo{grid-row:2}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="drawing"]>.lp-path-draw-action{grid-row:3}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="drawing"][data-path-input="brush"]>#lpMobilePathDone{grid-column:1/-1}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="drawing"]>.lp-path-draw-action[hidden]{display:none!important}
    #faLandscapeMasterplan #lpDesktopPathDrawControls{display:none}
    #faLandscapeMasterplan #lpPathFinishDock{display:none!important}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="drawing"]>[data-lp-jump],#faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"]>[data-lp-jump]{display:none!important}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="drawing"]>.lp-path-draw-action,#faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"]>.lp-path-select-action{display:flex!important;min-height:49px;font-size:13px}
    #faLandscapeMasterplan .lp-mobile-jump:not([data-path-state="normal"])>#lpMobilePathInfo{display:block;grid-column:1/-1;text-align:center;font:11px/1.35 system-ui,sans-serif;color:#f2e5d1;padding:2px 4px}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"]{grid-template-columns:repeat(2,minmax(0,1fr))!important;max-height:45dvh;overflow-y:auto;gap:5px}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"]>#lpMobilePathInfo{grid-row:1}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"]>.lp-path-select-action{grid-row:5}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"]>.lp-path-select-action{font-size:12px;white-space:normal;min-width:0;padding:4px 2px}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"] #lpMobilePathWidthPanel:not([hidden]){display:block!important;grid-column:1/-1;grid-row:2;padding:2px 5px}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"] #lpMobilePathRoundingPanel:not([hidden]){display:flex!important;grid-column:1/-1;grid-row:4;align-items:center;justify-content:space-between;gap:8px;padding:2px 5px;color:#f2e5d1;font:12px system-ui,sans-serif}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"] #lpMobilePathRoundingPanel:not([hidden]){display:block!important}
    #faLandscapeMasterplan #lpMobilePathRoundingPanel:not([data-active="true"]) .lp-corner-settings{display:none}
    #faLandscapeMasterplan #lpMobilePathRoundingPanel .lp-corner-actions button{min-height:42px;font-size:12px}
    #faLandscapeMasterplan #lpMobilePathWidth{width:100%;min-height:44px;accent-color:#d0bd9f;touch-action:pan-x}
    #faLandscapeMasterplan .lp-width-limits{display:flex;justify-content:space-between;color:#c8c3ba;font-size:10px}
    #faLandscapeMasterplan .lp-mobile-jump .lp-path-primary{background:#d0bd9f!important;color:#26282e!important;border-color:#d0bd9f!important;font-weight:750}
    #faLandscapeMasterplan .lp-mobile-jump button:disabled{opacity:.45}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"] #lpMobilePathMaterials:not([hidden]){display:block!important;grid-column:1/-1;grid-row:3;min-width:0;padding:2px 5px}
    #faLandscapeMasterplan .lp-material-header{display:flex;align-items:center;justify-content:space-between;font-size:13px;color:#f2e5d1;margin-bottom:5px}
    #faLandscapeMasterplan .lp-material-header button{width:40px;min-height:40px}
    #faLandscapeMasterplan .lp-mobile-path-cards{display:flex;gap:5px;overflow-x:auto;overscroll-behavior-x:contain;touch-action:pan-x;scrollbar-width:thin;padding-bottom:3px}
    #faLandscapeMasterplan .lp-mobile-path-cards button{flex:0 0 90px;min-width:0;min-height:68px;overflow:hidden;padding:4px;font-size:10px;text-align:center}
    #faLandscapeMasterplan .lp-mobile-path-cards button.active{border-color:#e7c898;background:#5a5042}
    #faLandscapeMasterplan .lp-mobile-path-cards img{width:100%;height:43px;object-fit:cover;border-radius:5px}
    #faLandscapeMasterplan #lpPathFinishDock{position:fixed!important;display:none!important;z-index:1100!important;bottom:calc(82px + env(safe-area-inset-bottom,0px))!important;left:8px;right:8px;transform:none;width:auto;max-width:470px;margin:auto;pointer-events:auto}
    #faLandscapeMasterplan #lpPathFinishDock[hidden]{display:none!important}
    #faLandscapeMasterplan[data-path-drawing='true'] .lp-layout{padding-bottom:calc(105px + env(safe-area-inset-bottom,0px))}
    #faLandscapeMasterplan[data-path-drawing='true'] .lp-mobile-jump{z-index:1099}
    #faLandscapeMasterplan #lpPathFinishDock button{min-height:48px!important;font-size:12px!important}
    #faLandscapeMasterplan #lpPathFinishDock #lpPathFinishNow{font-weight:750;background:#d0b894!important;color:#24272b!important}
    #faLandscapeMasterplan:has(.lp-render-overlay:not([hidden])) #lpPathFinishDock{display:none!important}
   }

   @media(max-width:760px){
    #faLandscapeMasterplan{--lp-mobile-dock:66px;--lp-sheet-height:min(68dvh,540px);--lp-sheet-bottom:calc(8px + env(safe-area-inset-bottom,0px));}
    #faLandscapeMasterplan .lp-shell{height:100%;padding-bottom:calc(var(--lp-mobile-dock) + 17px + env(safe-area-inset-bottom,0px));overflow:hidden}
    #faLandscapeMasterplan .lp-head{height:52px!important;min-height:52px!important;padding:5px 8px!important;gap:4px}
    #faLandscapeMasterplan .lp-head>div:last-child{gap:4px!important}
    #faLandscapeMasterplan .lp-brand{gap:3px}
    #faLandscapeMasterplan .lp-brand b{font-size:15px!important}
    #faLandscapeMasterplan .lp-head .lp-launch-3d{max-width:none!important;min-height:38px!important;justify-content:center;padding:3px!important}
    #faLandscapeMasterplan .lp-head .lp-launch-3d span{display:block!important}
    #faLandscapeMasterplan .lp-head .lp-launch-3d:after{content:none!important}
    #faLandscapeMasterplan .lp-head .lp-launch-3d svg{width:18px!important;height:18px!important}
    #faLandscapeMasterplan .lp-head [data-close]{min-height:38px!important;width:38px!important;flex-basis:38px!important}
    #faLandscapeMasterplan .lp-mobile-history{display:flex!important;gap:3px}
    #faLandscapeMasterplan .lp-mobile-history button{min-height:38px;min-width:36px;border:1px solid #555961;border-radius:8px;background:#292c32;color:#e9dfd0;font-size:19px}
    #faLandscapeMasterplan .lp-layout{display:flex!important;flex:1!important;min-height:0!important;height:auto!important;overflow:hidden!important;padding:0!important}
    #faLandscapeMasterplan .lp-work{display:flex!important;flex:1!important;height:auto!important;min-height:0!important;overflow:hidden!important}
    #faLandscapeMasterplan .lp-work .lp-tools,#faLandscapeMasterplan .lp-category-shortcuts,#faLandscapeMasterplan .lp-work-foot,#faLandscapeMasterplan #lpAtmoQuick{display:none!important}
    #faLandscapeMasterplan .lp-mobile-tools{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:5px 6px;flex:none;background:#1c1e23}
    #faLandscapeMasterplan .lp-mobile-tools button{min-width:0;min-height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:3px;border:1px solid #4f5157;border-radius:8px;background:#292c32;color:#e9e0d3;font:600 10px/1.15 system-ui,sans-serif;white-space:normal}
    #faLandscapeMasterplan .lp-mobile-tools button[aria-pressed=true]{background:#51483b;border-color:#c0a47d;color:#fff0d8}
    #faLandscapeMasterplan .lp-mobile-tools button :is(svg,img){width:22px!important;height:22px!important;max-width:22px;max-height:22px}
    #faLandscapeMasterplan .lp-work .lp-canvas{height:auto!important;min-height:0!important;flex:1!important;position:relative;padding:3px 5px!important}
    #faLandscapeMasterplan #lpMap,#faLandscapeMasterplan #lpSvg{min-height:0!important;width:100%!important;height:100%!important}
    #faLandscapeMasterplan .lp-zoom-tools{gap:3px!important;padding:3px!important;max-width:calc(100% - 12px);top:6px!important;right:6px!important}
    #faLandscapeMasterplan .lp-zoom-tools button{min-height:34px!important;padding:3px 5px!important;font-size:10px!important}
    #faLandscapeMasterplan .lp-mobile-jump{grid-template-columns:repeat(4,minmax(0,1fr));max-height:45dvh;overflow:auto;gap:4px!important;padding:5px!important;z-index:1100!important}
    #faLandscapeMasterplan .lp-mobile-jump button{min-height:44px!important}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="drawing"]{grid-template-columns:repeat(3,minmax(0,1fr))}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="drawing"]>#lpMobileDrawMaterial{display:block!important;grid-column:1/-1;grid-row:4;min-height:32px!important;font-size:11px}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"] .lp-mobile-path-cards{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));overflow:visible!important;gap:4px}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"] .lp-mobile-path-cards button{min-width:0;min-height:55px!important;font-size:9px}
    #faLandscapeMasterplan .lp-mobile-jump[data-path-state="selected"] .lp-mobile-path-cards img{height:31px!important}
    #faLandscapeMasterplan #lpMobileContext:not([hidden]){display:grid!important;grid-column:1/-1;grid-template-columns:1fr 1fr;gap:4px}
    #faLandscapeMasterplan #lpMobilePoolSettings:not([hidden]){display:block!important;grid-column:1/-1;background:#d0bd9f;color:#25282d}
    #faLandscapeMasterplan #lpMobileContextDone{background:#d0bd9f;color:#25282d}
    #faLandscapeMasterplan .lp-sidebar,#faLandscapeMasterplan .lp-properties,#faLandscapeMasterplan .lp-path-controls,#faLandscapeMasterplan #lpLayers,#faLandscapeMasterplan #lpMobileMore{display:none!important}
    #faLandscapeMasterplan[data-mobile-sheet="assets"] .lp-sidebar,
    #faLandscapeMasterplan[data-mobile-sheet="settings"] .lp-properties,
    #faLandscapeMasterplan[data-mobile-sheet="layers"] #lpLayers,
    #faLandscapeMasterplan[data-mobile-sheet="tools"] .lp-path-controls,
    #faLandscapeMasterplan[data-mobile-sheet="draw"] #lpMobileDrawMenu,
    #faLandscapeMasterplan[data-mobile-sheet="more"] #lpMobileMore{
      display:block!important;position:fixed!important;z-index:2100!important;left:7px!important;right:7px!important;bottom:var(--lp-sheet-bottom)!important;height:var(--lp-sheet-height)!important;max-height:var(--lp-sheet-height)!important;min-height:0!important;width:auto!important;overflow:auto!important;overscroll-behavior:contain;background:#25282e!important;border:1px solid #5c5b5b!important;border-radius:14px!important;padding:49px 8px 12px!important;box-shadow:0 10px 35px #0008!important}
    #faLandscapeMasterplan #lpMobileSheetShade:not([hidden]){display:block!important;position:fixed;inset:0;z-index:2099;background:#090a0c95;border:0;border-radius:0;width:100%;height:100%}
    #faLandscapeMasterplan #lpMobileSheetBar:not([hidden]){display:flex!important;position:fixed;left:8px;right:8px;bottom:calc(var(--lp-sheet-bottom) + var(--lp-sheet-height) - 46px);height:45px;align-items:center;justify-content:space-between;z-index:2101;padding:4px 10px;background:#2d3036;border-radius:13px 13px 0 0;border-bottom:1px solid #4e5057;font-size:14px}
    #faLandscapeMasterplan #lpMobileSheetBar button{background:#383b42;color:#f4e9d6;border:1px solid #666;border-radius:8px;width:38px;min-height:36px;font-size:21px}
    #faLandscapeMasterplan .lp-sidebar-head,#faLandscapeMasterplan .lp-sidebar .lp-export-icon{display:none!important}
    #faLandscapeMasterplan .lp-groups{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;padding:0 0 8px!important}
    #faLandscapeMasterplan .lp-groups button{min-height:59px!important;height:auto!important;padding:4px!important;align-items:center!important;justify-content:center!important;text-align:center!important}
    #faLandscapeMasterplan .lp-groups .lp-category-icon{width:25px!important;height:25px!important;min-height:0!important}
    #faLandscapeMasterplan .lp-groups .lp-category-icon :is(svg,img){width:24px!important;height:24px!important}
    #faLandscapeMasterplan .lp-groups .lp-category-name{font-size:10px!important}
    #faLandscapeMasterplan .lp-groups small{display:none!important}
    #faLandscapeMasterplan .lp-assets{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important;padding:0!important}
    #faLandscapeMasterplan .lp-assets button{min-height:88px!important;padding:4px!important}
    #faLandscapeMasterplan .lp-assets button img{height:62px!important;aspect-ratio:auto!important;object-fit:cover}
    #faLandscapeMasterplan .lp-assets button span{font-size:10px!important;min-height:0!important;margin-top:3px!important}
    #faLandscapeMasterplan .lp-assets .lp-asset-detail{display:none!important}
    #faLandscapeMasterplan #lpLayers summary{display:none!important}
    #faLandscapeMasterplan #lpLayers .lp-layer-toggles{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
    #faLandscapeMasterplan #lpLayers label{min-height:44px;display:flex;align-items:center;gap:7px;font-size:13px}
    #faLandscapeMasterplan .lp-mobile-more-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    #faLandscapeMasterplan .lp-mobile-more-grid button{min-height:48px;border:1px solid #575a60;border-radius:9px;background:#34373e;color:#f0e6d6;font:600 12px system-ui,sans-serif;padding:5px}
    #faLandscapeMasterplan[data-mobile-sheet="tools"] .lp-path-controls>*{margin:5px 0}
    #faLandscapeMasterplan[data-mobile-sheet="tools"] .lp-path-controls>button:is([data-finished-plan],[data-plan-dimensions],[data-top-photo],#lpPhotoToggle){display:none!important}
    #faLandscapeMasterplan[data-mobile-sheet="tools"] .lp-path-controls #lpDesktopPathDrawControls{display:none!important}
    #faLandscapeMasterplan[data-mobile-sheet="tools"] :is(#lpPathMaterials,#lpAreaMaterials){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;overflow:visible!important}
    #faLandscapeMasterplan[data-mobile-sheet="tools"] :is(#lpPathControls,#lpAreaControls,#lpSurfaceModes,#lpWidthLabel,#lpStripControls)[hidden]{display:none!important}
    #faLandscapeMasterplan[data-mobile-sheet="tools"] .lp-path-controls input[type=number]{min-height:42px;width:76px!important;font-size:16px}
    #faLandscapeMasterplan[data-mobile-sheet="tools"] #lpToolName{display:block!important}
    #faLandscapeMasterplan .lp-mobile-selection:not([hidden]){bottom:calc(var(--lp-mobile-dock) + 17px + env(safe-area-inset-bottom,0px))!important;z-index:1101!important}
    #faLandscapeMasterplan:has(.lp-render-overlay:not([hidden])) :is(.lp-mobile-jump,.lp-mobile-selection,#lpMobileSheetBar,#lpMobileSheetShade){display:none!important}
   }
  `;
  modal.append(pathDockStyle);
  // A direct dialog child avoids clipping by the map's overflow and scroll containers.
  modal.append(pathDock);
  modal.append(mobileJump);
  if(typeof ResizeObserver==='function'){mobileDockObserver=new ResizeObserver(()=>{if(modal&&mobilePlan()){const h=Math.max(60,mobileJump.getBoundingClientRect().height+mobileTools.getBoundingClientRect().height+8);modal.style.setProperty('--lp-mobile-dock',Math.ceil(h)+'px');}});mobileDockObserver.observe(mobileJump);mobileDockObserver.observe(mobileTools);}
  const clearOverlay=document.createElement('section');clearOverlay.id='lpClearOverlay';clearOverlay.hidden=true;
  clearOverlay.innerHTML='<div class="lp-clear-panel" role="dialog" aria-modal="true" aria-labelledby="lpClearTitle"><header><strong id="lpClearTitle">Очистка участка</strong><button type="button" id="lpClearClose" aria-label="Закрыть">×</button></header><p>Отметьте категории или очистите всё благоустройство.</p><button type="button" id="lpClearAllToggle">Выбрать всё благоустройство</button><div id="lpClearList"></div><small class="lp-clear-protect">Дом, границы и рельеф защищены. Газоны и дорожки не отмечены по умолчанию. Дополнительные 3D-объекты включают отдельные модели, ограждения и персонажей.</small><div id="lpClearSummary" aria-live="polite"></div><footer><button type="button" id="lpClearCancel">Отмена</button><button type="button" id="lpClearApply">Удалить выбранное</button><button type="button" id="lpClearAllNow">Очистить всё</button></footer></div>';
  modal.append(clearOverlay);clearOverlay.addEventListener('change',e=>{if(e.target.matches('[data-clear-group]'))syncClearSelection();});clearOverlay.addEventListener('click',e=>{if(e.target===clearOverlay)closeClearPanel();});
  mobileJump.addEventListener('click',event=>{
   const button=event.target.closest('[data-lp-jump]');
   if(!button)return;
   event.stopPropagation();
   if(mobilePlan()){mobileSheet(button.dataset.lpJump);return;}
   const section={
    plan:$('.lp-work',modal),assets:$('.lp-sidebar',modal),
    settings:$('.lp-properties',modal)
   }[button.dataset.lpJump];
   if(!section)return;
   section.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
   mobileJump.querySelectorAll('button').forEach(item=>
    item.setAttribute('aria-pressed',String(item===button)));
  });
  modal.addEventListener('change',e=>{
   if(e.target.matches('#lpUnderlay,#lpHousePhoto,#lpAuxPhoto')){uploadPhoto(e.target.files?.[0],e.target.id==='lpHousePhoto'?'house':e.target.id==='lpAuxPhoto'?'aux':'underlay').catch(err=>say(err.message));return}
   if(e.target.id==='lpPresentationMode'){
    const next=e.target.value;
    presentationMode=['presentation','planting','technical'].includes(next)?next:'presentation';
    try{localStorage.setItem(styleKey(),presentationMode)}catch{}
    photoVisible=false;drawMap();
    say('Выбран режим: '+e.target.selectedOptions[0]?.textContent+'. Стиль сохранён для проекта и будет применён к новому рендеру.');
    return
   }
   if(e.target.matches('[data-plan-layer]')){
    const layer=e.target.dataset.planLayer;
    if(e.target.checked)hiddenPlanLayers.delete(layer);else hiddenPlanLayers.add(layer);
    if(selected&&doc.objects.find(o=>o.id===selected&&hiddenPlanLayers.has(o.type)))selected=null;
    drawMap();drawInspector();return;
   }
   if(e.target.id==='lpSnap'){snap=e.target.checked;return}
    if(e.target.id==='lpBrushSize'){$('#lpBrushLabel',modal).textContent=Number(e.target.value).toFixed(2)+' м';return}
   change(e);
  });
  modal.addEventListener('input',e=>{if(e.target.hasAttribute('data-corner-radius')){cornerRadius=clamp(Number(e.target.value),.2,5);modal.querySelectorAll('[data-corner-radius-value]').forEach(x=>x.textContent=num(cornerRadius,1)+' м');return}if(e.target.hasAttribute('data-corner-strength')){cornerStrength=clamp(Number(e.target.value)/100,.1,1);modal.querySelectorAll('[data-corner-strength-value]').forEach(x=>x.textContent=Math.round(cornerStrength*100)+'%');return}if(e.target.id==='lpBrushSize'){$('#lpBrushLabel',modal).textContent=Number(e.target.value).toFixed(2)+' м';}if(e.target.id==='lpWidth'){draftModuleP47=0;if(mode==='strip'){fillWidthP48=clamp(Number(e.target.value)||1.2,.4,10);syncFillBarP48();}drawMap();}});
  const canvasRegion=$('#lpMap',modal);
  // Zooming is a VIEW-only transformation: all model coordinates, exports and AI
  // references continue to use full measured dimensions.
  canvasRegion?.addEventListener('wheel',e=>{
   if(!e.target.closest('#lpSvg'))return;
   e.preventDefault();
   const centre=position(e);
   zoomTo(viewScale*(e.deltaY<0?1.19:1/1.19),centre);
  },{passive:false});
  const touchDistance=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  canvasRegion?.addEventListener('touchstart',e=>{
   if(mode!=='select'||e.touches.length!==2)return;
   const mid={clientX:(e.touches[0].clientX+e.touches[1].clientX)/2,clientY:(e.touches[0].clientY+e.touches[1].clientY)/2},anchor=rawPlanPointP43(mid);if(!anchor)return;
   siteTapP41=null;pinch={distance:Math.max(1,touchDistance(e.touches)),scale:viewScale,anchor:{x:anchor.x,y:anchor.y}};
   if(drag?.didMove){const snapshot=undo.pop();if(snapshot)doc=normalizeProject(JSON.parse(snapshot));drag=null;drawMap();}brush=null;drag=null;
  },{passive:true});
  canvasRegion?.addEventListener('touchmove',e=>{
   if(mode!=='select'||!pinch||e.touches.length!==2)return;
   e.preventDefault();
   const midpoint={clientX:(e.touches[0].clientX+e.touches[1].clientX)/2,clientY:(e.touches[0].clientY+e.touches[1].clientY)/2};
   const scale=clamp(pinch.scale*touchDistance(e.touches)/pinch.distance,1,8),rect=$('#lpSvg',modal)?.getBoundingClientRect();if(!rect?.width||!rect.height)return;viewScale=scale;viewCentre=gestureView(pinch.anchor,{x:midpoint.clientX,y:midpoint.clientY},rect,doc.site.width,doc.site.height,scale);applyCameraBox();
  },{passive:false});
  canvasRegion?.addEventListener('touchend',e=>{if(e.touches.length===0){pinch=null;const labels=$('#lpPlanCallouts',modal);if(labels)labels.outerHTML=planDimensions(doc.site.boundary||rectBoundary(doc.site.width,doc.site.height),planFontSize(),false);}},{passive:true});canvasRegion?.addEventListener('touchcancel',()=>{pinch=null;siteTapP41=null;},{passive:true});
  modal.addEventListener('contextmenu',e=>{if(e.target.closest('#lpSvg')&&mode!=='select'){e.preventDefault();endDrawing();}});
  modal.addEventListener('dblclick',e=>{if(e.target.closest('#lpSvg')&&points.length>=(['path','strip'].includes(mode)?2:3)){e.preventDefault();finish();}});
  modal.addEventListener('cancel',e=>{e.preventDefault();if(!busy)close()});
  document.addEventListener('keydown',onKey);modal.showModal();draw();
  enablePremiumAssets().then(ok=>{if(modal?.open){draw();if(ok)say('Библиотека готова: '+(photographicAssetCount()+cardPhotoCount())+' фотографических превью, остальные — прежние 1080×1080.');}}).catch(()=>{});
  try{[preview,roofArt,previewModel,previewKind]=await Promise.all([storage('preview').catch(()=>null),storage('roof').catch(()=>null),storage('preview-model').catch(()=>null),storage('preview-kind').catch(()=>null)]);if(previewModel!==JSON.stringify(doc))photoVisible=false;await Promise.all(doc.buildings.map(async b=>{const img=await storage('roof-'+b.id).catch(()=>null);if(img)roofArts.set(b.id,img)}));if(modal?.open)drawMap()}catch{}
 }
 function close(){
  if(busy){say('Сначала завершите AI-запрос.');return}
  if(!modal)return;if(!save())return;if(document.body.classList.contains('forma-plan-standalone')){location.href='forma-preview.html';return}mobileDockObserver?.disconnect();mobileDockObserver=null;cancelPathStroke();cancelCornerStroke();stopRenderClock();save();modal.close();modal.remove();modal=null;document.removeEventListener('keydown',onKey);lastFocus?.focus?.({preventScroll:true});
 }
 window.FORMA_LANDSCAPE_PROJECT={open,close,getProject:()=>normalizeProject(doc),getReport:()=>report(doc)};
