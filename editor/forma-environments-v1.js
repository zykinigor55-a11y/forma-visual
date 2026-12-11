/* FORMA | Environment library v1 — native metric objects, non-destructive house geometry. */
import {inParcel,heightAt} from './forma-landscape-3d-geometry.js';
const copy=v=>JSON.parse(JSON.stringify(v));
const groups=new Set(['trees','shrubs','boulders','pavers','fills','lawns','ponds','lights','pools']);
const waterTypes=new Set(['river','lake','sea']);
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const near=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return D(p,mix(a,b,t))};
const poly=(p,pts)=>{let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside}return inside};
const boundaryDist=(p,pts)=>Math.min(...pts.map((a,i)=>near(p,a,pts[(i+1)%pts.length])));
const outline=s=>s.boundary?.length>=3?s.boundary:[{x:0,y:0},{x:s.width,y:0},{x:s.width,y:s.height},{x:0,y:s.height}];
function local(p,h){const a=(h.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=p.x-h.x,y=p.y-h.y;return {x:x*c+y*s,y:-x*s+y*c}}
function houseDistance(p,h){const q=local(p,h);return Math.hypot(Math.max(0,Math.abs(q.x)-h.width/2),Math.max(0,Math.abs(q.y)-h.height/2))}
function insideHouse(p,h,pad=0){const q=local(p,h);return Math.abs(q.x)<h.width/2+pad&&Math.abs(q.y)<h.height/2+pad}
export function entrance(h,side=h.entry,offset=0){const a=(h.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),v={north:[0,-h.height/2-offset],south:[0,h.height/2+offset],east:[h.width/2+offset,0],west:[-h.width/2-offset,0]}[side]||[0,h.height/2+offset];return{x:h.x+v[0]*c-v[1]*s,y:h.y+v[0]*s+v[1]*c}}
function samples(pts,step=.4){const out=[];for(let i=0;i<pts.length-1;i++){const n=Math.max(1,Math.ceil(D(pts[i],pts[i+1])/step));for(let j=0;j<n;j++)out.push(mix(pts[i],pts[i+1],j/n))}if(pts.length)out.push(pts.at(-1));return out}
function pathClearance(p,pts,r){return pts.some((a,i)=>i>0&&near(p,pts[i-1],a)<r)}
function blockedByObject(p,o,r){if(!o)return false;const pts=o.points||[];if(pts.length>=3&&['ponds','pools'].includes(o.type))return poly(p,pts)||boundaryDist(p,pts)<r;
 if(pts.length>=2&&o.type==='fence')return pathClearance(p,pts,r);
 if(Number.isFinite(o.x)&&Number.isFinite(o.y)&&['trees','shrubs','boulders','pools','furniture','vehicle','car'].includes(o.type))return D(p,o)<r+Math.max(.15,(o.diameter||o.width||.8)/2);
 return false}
class Heap{constructor(){this.a=[]}push(x){let a=this.a,i=a.length;a.push(x);while(i){let p=(i-1)>>1;if(a[p].f<=x.f)break;a[i]=a[p];i=p}a[i]=x}pop(){const a=this.a,x=a[0],v=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=v.f)break;a[i]=a[j];i=j}a[i]=v}return x}get length(){return this.a.length}}
export function planRoute({site,buildings=[],objects=[],extra=[],from,to,width=1.5,maxSlope=.12,elevation=()=>0,water=()=>false}){
 const r=width/2,ring=outline(site),step=Math.max(.35,Math.max(site.width,site.height)/180),nx=Math.ceil(site.width/step)+1,ny=Math.ceil(site.height/step)+1;
 const P=i=>({x:(i%nx)*site.width/(nx-1),y:Math.floor(i/nx)*site.height/(ny-1)}),idx=p=>Math.max(0,Math.min(ny-1,Math.round(p.y/site.height*(ny-1))))*nx+Math.max(0,Math.min(nx-1,Math.round(p.x/site.width*(nx-1))));
 const blocked=p=>{if(!inParcel(p,site)||boundaryDist(p,ring)<r-.02||buildings.some(h=>insideHouse(p,h)||houseDistance(p,h)<r-.02))return true;if(objects.some(o=>blockedByObject(p,o,r))||extra.some(o=>blockedByObject(p,o,r)))return true;for(let i=0;i<8;i++){const a=i*Math.PI/4;if(water({x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)}))return true}return water(p)};
 const cache=new Int8Array(nx*ny),elev=new Float64Array(nx*ny);elev.fill(NaN);
 const ok=i=>{if(!cache[i])cache[i]=blocked(P(i))?-1:1;return cache[i]>0};
 const z=i=>Number.isNaN(elev[i])?(elev[i]=elevation(P(i))):elev[i];
 const segment=(a,b)=>{const ss=samples([a,b],Math.min(.3,step/2));let old=null,oldz=0;for(const p of ss){if(blocked(p))return false;let zz=elevation(p);if(old&&Math.abs(zz-oldz)>maxSlope*D(p,old)+.015)return false;old=p;oldz=zz}return true};
 const snap=p=>{const base=idx(p),cx=base%nx,cy=Math.floor(base/nx);let best=-1,dist=Infinity;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){let x=cx+dx,y=cy+dy;if(x<0||x>=nx||y<0||y>=ny)continue;let i=y*nx+x,d=D(p,P(i));if(d<dist&&ok(i)&&segment(p,P(i))){dist=d;best=i}}return best};
 if(blocked(from)||blocked(to))throw Error('Начало или конец маршрута заняты. Укажите точки на свободной площадке с запасом на половину ширины дорожки.');
 if(segment(from,to))return [from,to];
 const start=snap(from),goal=snap(to);if(start<0||goal<0)throw Error('Не удалось соединить точки с сеткой маршрута.');
 const g=new Float64Array(nx*ny);g.fill(Infinity);g[start]=0;const prev=new Int32Array(nx*ny);prev.fill(-1);const done=new Uint8Array(nx*ny),heap=new Heap();heap.push({i:start,f:D(P(start),to)});
 while(heap.length){const {i}=heap.pop();if(done[i])continue;if(i===goal)break;done[i]=1;const x=i%nx,y=Math.floor(i/nx),a=P(i);
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx<0||xx>=nx||yy<0||yy>=ny)continue;const j=yy*nx+xx;if(done[j]||!ok(j))continue;const b=P(j),d=D(a,b),s=Math.abs(z(i)-z(j))/d;if(s>maxSlope||!segment(a,b))continue;const cost=g[i]+d*(1+4*s);if(cost<g[j]){g[j]=cost;prev[j]=i;heap.push({i:j,f:cost+D(b,to)})}}}
 if(!Number.isFinite(g[goal]))throw Error('Безопасный маршрут с заданным уклоном не найден. Измените вход/ворота, ширину или рельеф; мосты автоматически не строятся.');
 let pts=[to];for(let i=goal;i>=0;i=prev[i]){pts.push(P(i));if(i===start)break}pts.push(from);pts.reverse();
 const result=[pts[0]];for(let i=0;i<pts.length-1;){let j=Math.min(pts.length-1,i+40);while(j>i+1&&!segment(pts[i],pts[j]))j--;result.push(pts[j]);i=j}
 if(result.length>512)throw Error('Маршрут слишком сложный. Разделите его на участки.');return result;
}
const DB='FORMA_ENVIRONMENTS_V1';
async function dbOp(mode,fn){const db=await new Promise((ok,no)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('presets',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});try{return await new Promise((ok,no)=>{const t=db.transaction('presets',mode),q=fn(t.objectStore('presets'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})}finally{db.close()}}
const uid=()=>crypto.randomUUID().replace(/-/g,'').slice(0,24);
const envObject=o=>groups.has(o.type)&&!String(o.id).startsWith('env-route-');
export function snapshot(name,s,grid){return {format:'forma-environment-v1',id:uid(),name,created:new Date().toISOString(),site:copy(s.doc.site),objects:copy(s.doc.objects.filter(envObject)),plantLines:copy(s.doc.plantLines||[]),extra:copy(s.extra.filter(o=>o.type!=='wall-light'&&o.type!=='env-active-v2')),terrain:{grid,values:Array.from(s.heightmap)},lawn:copy(s.doc.lawn||{}),atmosphere:copy(s.doc.atmosphere||{}),solar:copy(s.solar||{}),ambient:copy(s.ambient||{}),panorama:copy(s.panorama||{})}}
function validPreset(p){if(p?.format!=='forma-environment-v1'||!p.site||!Number.isFinite(p.site.width)||!Number.isFinite(p.site.height)||p.site.width<5||p.site.height<5||!Array.isArray(p.objects)||p.objects.length>6000||!Array.isArray(p.extra)||!Number.isInteger(p.terrain?.grid)||p.terrain.grid<1||p.terrain.grid>512||p.terrain.values?.length!==(p.terrain.grid+1)**2||!p.terrain.values.every(Number.isFinite))throw Error('Неверный формат окружения. Нужен JSON FORMA environment v1.');return p}
export function adaptPreset(raw,s,grid,normalize){const p=validPreset(raw),site=s.doc.site,houses=[s.doc.house,...s.doc.buildings].filter(Boolean),sx=site.width/p.site.width,sy=site.height/p.site.height;
 const point=q=>({x:q.x*sx,y:q.y*sy}),map=o=>{const n=copy(o);n.id=uid();if(Number.isFinite(n.x)&&Number.isFinite(n.y))Object.assign(n,point(n));if(n.points)n.points=n.points.map(point);if(n.holes)n.holes=n.holes.map(a=>a.map(point));return n};
 let skipped=0;const mapped=p.objects.filter(envObject).map(map).filter(o=>{if(o.points?.length){if(o.points.some(q=>!inParcel(q,site))){skipped++;return false}if(o.type==='pavers'&&samples(o.points).some(q=>houses.some(h=>insideHouse(q,h,(o.width||1.5)/2)))){skipped++;return false}if(['ponds','pools'].includes(o.type)&&houses.some(h=>poly(h,o.points)||samples(o.points).some(q=>insideHouse(q,h,.3)))){skipped++;return false}return true}if(!inParcel(o,site)||houses.some(h=>insideHouse(o,h)||houseDistance(o,h)<Math.max(.25,(o.diameter||o.width||.5)/2))){skipped++;return false}return true});
 const lines=(p.plantLines||[]).map(map).filter(o=>o.points?.length>=2&&samples(o.points,.5).every(q=>inParcel(q,site)&&!houses.some(h=>insideHouse(q,h,Math.max(1,...(o.palette||[]).map(v=>(v.diameter||1)/2))+Math.abs(o.offset||0)+(o.rowGap||0)))));
 const next=normalize({...s.doc,objects:mapped,plantLines:lines,lawn:p.lawn,atmosphere:p.atmosphere});
 // The architecture and current legal parcel are authoritative; only landscape fields are applied.
 next.house=s.doc.house;next.buildings=s.doc.buildings;next.site=s.doc.site;
 const terrain=Array.from({length:(grid+1)**2},(_,i)=>{const x=i%(grid+1)/grid,y=Math.floor(i/(grid+1))/grid;return heightAt(p.terrain.values,p.terrain.grid,p.site.width,p.site.height,(x-.5)*p.site.width,(y-.5)*p.site.height)});
 // Flatten foundations and blend the terrain outward. No building scaling.
 for(const h of houses){const level=heightAt(s.heightmap,grid,site.width,site.height,h.x-site.width/2,h.y-site.height/2);for(let i=0;i<terrain.length;i++){const q={x:i%(grid+1)/grid*site.width,y:Math.floor(i/(grid+1))/grid*site.height};const d=houseDistance(q,h),t=Math.max(0,Math.min(1,(d-.15)/2));if(t<1)terrain[i]=level+(terrain[i]-level)*t*t*(3-2*t)}}
 const extra=[...s.extra.filter(o=>o.type==='wall-light'),...p.extra.filter(o=>o.type!=='wall-light'&&o.type!=='env-active-v2').map(map).filter(o=>{if(o.points?.length)return o.points.every(q=>inParcel(q,site));return Number.isFinite(o.x)&&Number.isFinite(o.y)&&inParcel(o,site)&&!houses.some(h=>insideHouse(o,h,.5));})];
 return {doc:next,extra,heightmap:terrain,skipped,solar:p.solar,ambient:p.ambient,panorama:p.panorama,water:extra.filter(o=>waterTypes.has(o.type))};
}
function download(p){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}));a.href=u;a.download='FORMA-environment-'+p.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
export async function renderEnvironmentLibrary(host,api){host.replaceChildren();
 const el=(tag,txt,parent=host)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;parent.append(n);return n};
 const btn=(txt,fn,parent=host)=>{const b=el('button',txt,parent);b.type='button';b.className='choice';b.style.cssText='width:100%;margin:5px 0;white-space:normal;text-align:left;min-height:40px';b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){api.status(e.message||String(e))}finally{b.disabled=false}};return b};
 const heading=el('h3','ОКРУЖЕНИЯ');heading.style.margin='8px 0';
 el('small','Шаблоны ландшафта без дома · локальная библиотека IndexedDB. Заменяет ландшафт, покрытия, воду, наружное освещение, солнце и атмосферу. Дом остаётся.');
 btn('＋ Сохранить текущее окружение',async()=>{const name=prompt('Название окружения','Мой ландшафт');if(!name?.trim())return;const state=api.get();if(state.bakedOriginal)throw Error('Исходное окружение этого дома встроено в GLB. Сначала примените независимое окружение; сохранение встроенных декораций не поддерживается.');const p=snapshot(name.trim().slice(0,80),state,api.grid);await dbOp('readwrite',s=>s.put(p));api.status('Окружение сохранено. Дом не включён.');await renderEnvironmentLibrary(host,api)});
 btn('Импорт шаблона JSON',()=>{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{try{const file=f.files?.[0];if(!file)return;if(file.size>20*1024*1024)throw Error('JSON больше 20 МБ');const p=validPreset(JSON.parse(await file.text()));p.id=uid();p.name=String(p.name||file.name).slice(0,80);await dbOp('readwrite',s=>s.put(p));await renderEnvironmentLibrary(host,api)}catch(e){api.status(e.message)}};f.click()});
 const cards=el('div','');try{const all=await dbOp('readonly',s=>s.getAll());
 // A native sample for testing replacement. Not a substitute for the original Forest Stream R8 GLB.
 const sample={format:'forma-environment-v1',id:'native-forest-test',name:'Лесной склон · тестовый пресет',created:'2026-12-11',site:{width:46,height:52},objects:[],plantLines:[],extra:[],terrain:{grid:32,values:[]},lawn:{profile:'forest',height:110,density:95,pressed:15,flowers:30},atmosphere:{time:'day',season:'autumn',weather:'overcast'},solar:{azimuth:320,elevation:34,strength:.8,softness:2.6},ambient:{globalFill:42,clouds:55,haze:18},panorama:{}};
 let seed=81231;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let j=0;j<=32;j++)for(let i=0;i<=32;i++){const x=i/32*46,y=j/32*52;sample.terrain.values.push(.025*(26-y)+.26*Math.sin(x*.17)*Math.cos(y*.14))}
 for(let i=0;i<100;i++){const x=2+42*rand(),y=2+48*rand();if(x>12&&x<34&&y>12&&y<42)continue;const cat=['pine','birch','spruce'][i%3];sample.objects.push({id:'tree-'+i,type:'trees',catalogId:cat,x,y,height:8+8*rand(),diameter:2.5+2.5*rand(),rotation:360*rand(),variant:1})}
 for(let i=0;i<60;i++){const x=2+42*rand(),y=2+48*rand();if(x>13&&x<33&&y>14&&y<42)continue;sample.objects.push({id:'shrub-'+i,type:'shrubs',catalogId:i%2?'fern':'juniper',x,y,height:.4+.6*rand(),diameter:.6+.8*rand(),rotation:360*rand(),variant:1})}
 all.push(sample);
if(!host.contains(cards))return;for(const p of all.sort((a,b)=>String(b.created).localeCompare(String(a.created)))){const card=el('div','',cards);card.style.cssText='border:1px solid #7778;border-radius:10px;padding:10px;margin:9px 0';el('strong',p.name,card);el('small',' '+p.objects.length+' объектов · '+p.site.width+' × '+p.site.height+' м',card);btn('Применить к текущему дому',()=>{if(!confirm('Полностью заменить окружение, включая свет, погоду, растения и покрытия? Дом, строения и границы сохранятся.'))return;const next=adaptPreset(p,api.get(),api.grid,api.normalize);api.apply(next);api.status('Окружение применено; исключено объектов: '+next.skipped+'. Проверьте дорожки и создайте подходы ниже.')},card);btn('Экспорт JSON',()=>download(p),card);if(p.id!=='native-forest-test')btn('Удалить из библиотеки',async()=>{if(confirm('Удалить шаблон '+p.name+'?')){await dbOp('readwrite',s=>s.delete(p.id));await renderEnvironmentLibrary(host,api)}},card)}}catch(e){el('small','Библиотека недоступна: '+e.message,cards)}
 if(!host.contains(cards))return;
 el('hr');el('h3','Подъезды и подходы');el('small','Укажите фактические точки ворот, калитки, входа или парковки. Координаты в метрах от начала участка. Маршрут строится по рельефу и проверяет препятствия.');
 const s=api.get(),h=s.doc.house,site=s.doc.site,entry=entrance(h,h.entry,1.1),ring=outline(site);
 const nearestSide=(p,r)=>{const q=[{x:r,y:Math.max(r,Math.min(site.height-r,p.y))},{x:site.width-r,y:Math.max(r,Math.min(site.height-r,p.y))},{x:Math.max(r,Math.min(site.width-r,p.x)),y:r},{x:Math.max(r,Math.min(site.width-r,p.x)),y:site.height-r}];return q.sort((a,b)=>D(a,p)-D(b,p))[0]};
 const form=el('div','');form.style.cssText='display:grid;gap:7px';
 const choice=el('select','',form);for(const [v,t] of [['walk','Пешеходный подход'],['drive','Автомобильный подъезд'],['terrace','Подход к террасе']]){const o=el('option',t,choice);o.value=v}
 const field=(title,value,min,max,step=.1)=>{const l=el('label',title,form),n=el('input','',l);n.type='number';n.min=min;n.max=max;n.step=step;n.value=Number(value).toFixed(2);n.style.width='100%';return n};
 const gate=nearestSide(entry,1),ax=field('Начало X',gate.x,0,site.width),ay=field('Начало Y',gate.y,0,site.height),bx=field('Конец X',entry.x,0,site.width),by=field('Конец Y',entry.y,0,site.height),w=field('Ширина, м',1.5,.4,10),slope=field('Макс. уклон, %',12,1,25,1);
 choice.onchange=()=>{const drive=choice.value==='drive',width=drive?3.5:1.5,p=entrance(h,choice.value==='terrace'?({north:'south',south:'north',west:'east',east:'west'}[h.entry]||'north'):h.entry,width/2+.35),a=nearestSide(p,width/2+.25);w.value=width;slope.value=drive?12:8;ax.value=a.x.toFixed(2);ay.value=a.y.toFixed(2);bx.value=p.x.toFixed(2);by.value=p.y.toFixed(2)};
 btn('Перестроить маршрут',()=>{const live=api.get(),width=Number(w.value),maxSlope=Number(slope.value)/100;if(!(width>=.4&&width<=10&&maxSlope>=.01&&maxSlope<=.25))throw Error('Проверьте ширину и уклон.');const coords=[ax,ay,bx,by].map(n=>n.value.trim()?Number(n.value):NaN);if(!coords.every(Number.isFinite))throw Error('Укажите все координаты.');const key='env-route-'+choice.value,points=planRoute({site:live.doc.site,buildings:[live.doc.house,...live.doc.buildings],objects:live.doc.objects.concat(api.plantObjects?.()||[]),extra:live.extra,from:{x:coords[0],y:coords[1]},to:{x:coords[2],y:coords[3]},width,maxSlope,elevation:api.elevation,water:api.water});api.route({id:key,type:'pavers',catalogId:choice.value==='drive'?'granite-setts':'concrete-pavers',points,width});api.status('Маршрут построен: '+points.slice(1).reduce((sum,p,i)=>sum+D(p,points[i]),0).toFixed(1)+' м. Его можно редактировать как обычную дорожку.');},form);
 el('small','Автопривязка дверей GLB, парковочный манёвр и автоматические мосты пока не реализованы.');
}
