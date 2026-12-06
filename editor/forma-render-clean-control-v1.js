// Read-only diagnostics. Never modifies render payload, scene or output.
export function simplifyRenderMenu(card){
 const aspect=card.querySelector('[data-aspect]'),res=card.querySelector('[data-resolution]'),action=card.querySelector('[data-ai]'),status=card.querySelector('[data-info]');
 if(!aspect||!res||!action||!status)return;
 const header=card.firstElementChild,a=aspect.closest('label'),r=res.closest('label');
 if(!header||!a||!r)return;
 res.querySelector('option[value="1K"]')?.remove();if(!['2K','4K'].includes(res.value))res.value='2K';
 for(const opt of res.options)opt.textContent=opt.value;
 const title=header.querySelector('strong');if(title)title.textContent='Фоторендер';
 const details=document.createElement('details');details.style.cssText='border-top:1px solid #625747;padding:10px 0 0;font-size:12px;color:#b6c0bc';
 const summary=document.createElement('summary');summary.textContent='Расширенные настройки и диагностика';summary.style.cssText='cursor:pointer;min-height:28px;line-height:28px';details.append(summary);
 const content=document.createElement('div');content.style.cssText='display:grid;gap:10px;padding-top:8px';details.append(content);
 const keep=new Set([header,a,r,action,status]);for(const child of [...card.children])if(!keep.has(child))content.append(child);
 const hint=document.createElement('small');hint.textContent='Текущий ракурс · автоматический профиль проекта';hint.style.cssText='color:#b6c0bc;font-size:12px';
 action.textContent='Создать фоторендер';card.append(header,hint,r,a,action,status,details);
}
function el(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e;}
function image(src,alt){const e=el('img');e.src=src;e.alt=alt;e.style.cssText='width:100%;height:auto;display:block;border-radius:6px';return e;}
const checks=['Кровля, навес, столбы и габариты','Окна, двери и переплёты','Цвет и материал фасада','Светильники, автомобиль и мебель','Положение крупных растений','Фотореализм, тени, отражения и перспектива'];
export function attachFormaControl(host,{source,result,aspectMismatch=false,incomplete=false,nativeSize=''}={}){
 if(!host||!source||!result)return;host.querySelector('[data-forma-control-v1]')?.remove();
 const panel=el('details');panel.dataset.formaControlV1='';panel.style.cssText='margin:10px 0;padding:12px;border:1px solid #777063;border-radius:10px;background:#242829;color:#eee;text-align:left';
 const summary=el('summary','FORMA CONTROL · '+(aspectMismatch||incomplete?'Есть предупреждения':'Проверка кадра'));summary.style.cssText='cursor:pointer;font-weight:600';panel.append(summary);
 const note=el('p','Автоматически проверены формат и грубые признаки пустого кадра. Архитектурные и фотографические отличия пока требуют визуальной проверки. Фото и промт не меняются.');note.style.cssText='font-size:12px;line-height:1.4;color:#c5ccc8';panel.append(note);
 for(const t of [(aspectMismatch?'⚠ Формат отличается от запрошенного':'✓ Формат соответствует запросу')+(nativeSize?' · '+nativeSize:''),incomplete?'⚠ Возможен неполный или пустой кадр':'✓ Грубых признаков пустого кадра не выявлено']){const line=el('div',t);line.style.cssText='font-size:13px;margin:6px 0';panel.append(line);}
 const pair=el('div');pair.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0';
 for(const [src,label] of [[source,'Исходник 3D'],[result,'AI-фотография']]){const cell=el('div');cell.append(el('small',label),image(src,label));pair.append(cell);}panel.append(pair);
 if(!aspectMismatch){
 const label=el('label','Наложение исходника на фотографию');label.style.cssText='display:block;font-size:12px;margin:8px 0';
 const slider=el('input');slider.type='range';slider.min='0';slider.max='100';slider.value='50';slider.style.width='100%';slider.setAttribute('aria-label','Прозрачность исходника');label.append(slider);
 const overlay=el('div');overlay.style.cssText='position:relative;overflow:hidden;border-radius:6px';
 const bottom=image(result,'AI-фотография'),top=image(source,'Исходник 3D поверх фото');top.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:fill;opacity:.5;pointer-events:none';slider.oninput=()=>{top.style.opacity=String(Number(slider.value)/100)};overlay.append(bottom,top);panel.append(label,overlay);}
 panel.append(el('p','Ручная проверка (не автоматическое распознавание)'));
 for(const name of checks){const row=el('label');row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) 130px;gap:8px;align-items:center;font-size:12px;margin:6px 0';const sel=el('select');sel.setAttribute('aria-label',name);for(const [value,label] of [['unknown','Не проверено'],['ok','Совпадает'],['issue','Есть ошибка'],['na','Не видно в кадре']]){const opt=el('option',label);opt.value=value;sel.append(opt)}row.append(el('span',name),sel);panel.append(row);}
 const meta=host.querySelector('#aiResultMeta');if(meta)meta.after(panel);else host.append(panel);
}
