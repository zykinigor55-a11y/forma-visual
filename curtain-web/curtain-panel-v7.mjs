// Standalone inspector, no framework dependency. UI values in metres and normalized percentages.
import {FABRICS,DRAPES,SHEERS,PRESETS} from './fabrics-v7.mjs';
export function mountCurtainPanel(container,model,{onChange=()=>{},onError=console.error}={}){
 const root=document.createElement('section');root.className='forma-curtain-panel';container.append(root);
 const inputs=new Map();let raf=0,pending={};
 const make=(tag,text,parent=root)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;parent.append(el);return el;};
 function group(title){const d=make('details');d.open=true;make('summary',title,d);return d;}
 function line(parent,title){const l=make('label',undefined,parent);make('span',title,l);return l;}
 function queue(p){Object.assign(pending,p);if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const next=pending;pending={};try{model.update(next);sync();onChange(model.params);}catch(e){sync();onError(e);}});}
 function select(parent,key,title,options){const el=make('select',undefined,line(parent,title));for(const [value,label] of options){const opt=make('option',label,el);opt.value=value;}el.onchange=()=>queue({[key]:el.value});inputs.set(key,el);return el;}
 function range(parent,key,title,min,max,step){const l=line(parent,title),el=make('input',undefined,l),out=make('output',undefined,l);Object.assign(el,{type:'range',min,max,step});el.oninput=()=>{out.value=el.value;queue({[key]:Number(el.value)});};el._out=out;inputs.set(key,el);}
 function check(parent,key,title){const el=make('input',undefined,line(parent,title));el.type='checkbox';el.onchange=()=>queue({[key]:el.checked});inputs.set(key,el);}
 function color(parent,key,title){const l=line(parent,title),el=make('input',undefined,l);el.type='color';el.oninput=()=>queue({[key]:el.value});const reset=make('button','Цвет ткани',l);reset.type='button';reset.onclick=()=>queue({[key]:null});inputs.set(key,el);}
 make('h2','FORMA · Шторы V7');
 const pp=group('Готовые комплекты');const preset=make('select',undefined,line(pp,'Стиль'));
 for(const [v,t] of [['reference','Натуральный лён'],['cotton','Хлопок'],['velvet','Бархат'],['country','Загородный'],['silk','Шёлк'],['blinds','Жалюзи']]){const o=make('option',t,preset);o.value=v;}
 preset.onchange=()=>queue({system:'both',drapeColor:null,sheerColor:null,blinds:false,...PRESETS[preset.value]});
 const g=group('Размеры и крепление');
 select(g,'system','Комплект',[['both','Тюль и портьеры'],['sheer','Только тюль'],['bothBlinds','Тюль, портьеры и жалюзи'],['blinds','Только жалюзи']]);
 select(g,'mount','Крепление',[['niche','Ниша'],['rail','Потолочный карниз'],['rod','Штанга на стене']]);
 range(g,'width','Ширина окна, м',.65,8,.01);range(g,'height','Высота потолка, м',2.1,4,.01);
 range(g,'sideOverlap','Заход за окно, м',.05,.35,.01);range(g,'rodDrop','Отступ штанги, м',.10,.45,.01);
 select(g,'bottom','Нижний край',[['pool','Лёгкий напуск'],['touch','Касание пола'],['float','Зазор']]);range(g,'floorGap','Зазор, м',.005,.15,.005);
 const f=group('Ткань и складки');
 select(f,'drapeFabric','Портьеры',DRAPES.map(k=>[k,FABRICS[k].name]));color(f,'drapeColor','Цвет портьер');
 select(f,'sheerFabric','Тюль',SHEERS.map(k=>[k,FABRICS[k].name]));color(f,'sheerColor','Цвет тюля');
 range(f,'fullness','Объём сборки портьер',.65,1.35,.01);range(f,'foldDepth','Глубина складок портьер',.65,1.35,.01);
 range(f,'sheerFullness','Объём сборки тюля',.65,1.35,.01);range(f,'sheerFoldDepth','Глубина складок тюля',.65,1.35,.01);
 range(f,'voileOpacity','Плотность тюля',.35,1.5,.01);range(f,'voileScatter','Рассеивание света',0,1,.01);
 const o=group('Открытие');
 range(o,'drapeLeftOpen','Левая портьера',0,1,.01);range(o,'drapeRightOpen','Правая портьера',0,1,.01);range(o,'sheerOpen','Тюль',0,1,.01);
 select(o,'sheerSide','Сторона сбора тюля',[['left','Слева'],['right','Справа']]);
 const n=group('Ниша и подсветка');
 range(n,'nicheWidth','Ширина ниши, м',.65,.95,.01);range(n,'nicheDepth','Глубина ниши, м',.12,.3,.01);
 check(n,'led','Подсветка');range(n,'ledIntensity','Яркость',0,1,.01);range(n,'ledTemperature','Температура, K',2700,4500,50);
 const b=group('Жалюзи');
 select(b,'blindType','Материал',[['wood','Дерево'],['metal','Металл'],['white','Белый матовый']]);
 range(b,'blindWidth','Ширина ламели, м',.025,.065,.001);range(b,'blindTilt','Угол, °',-85,85,1);range(b,'blindRaise','Подъём',0,1,.01);
 const exportBtn=make('button','Скопировать настройки');exportBtn.onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(model.params,null,2));}catch(e){onError(e);}};
 function sync(){const p=model.params;for(const [key,el] of inputs){if(el.type==='checkbox')el.checked=!!p[key];else if(el.type==='color')el.value=p[key]||FABRICS[key==='drapeColor'?p.drapeFabric:p.sheerFabric].color;else{el.value=p[key];if(el._out)el._out.value=el.value;}}}
 sync();return {root,sync,dispose(){if(raf)cancelAnimationFrame(raf);root.remove();}};
}
