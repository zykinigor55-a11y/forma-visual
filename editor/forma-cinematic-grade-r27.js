/* FORMA Cinematic Color R27. One compositing filter, no new WebGL render targets. */
export const presetsR27=Object.freeze([
 {id:'original',name:'Оригинал',filter:'none',hint:'Исходный цвет'},
 {id:'signature',name:'FORMA Signature',filter:'sepia(.17) saturate(.73) contrast(1.13) brightness(.94)',hint:'Оливковый лес · бронзовые полутона'},
 {id:'sepia',name:'Noble Sepia',filter:'sepia(.27) saturate(.70) contrast(1.07) brightness(.98)',hint:'Мягкая бронза без желтизны'},
 {id:'nordic',name:'Nordic Soft',filter:'saturate(.83) contrast(.96) brightness(1.035)',hint:'Мягкий рассеянный свет'},
 {id:'dark',name:'Dark Luxury',filter:'sepia(.11) saturate(.74) contrast(1.21) brightness(.88)',hint:'Глубокие тени'},
 {id:'cold',name:'Cold Film',filter:'saturate(.76) hue-rotate(8deg) contrast(1.08) brightness(.96)',hint:'Холодный пасмурный день'},
 {id:'blue',name:'Blue Cinema',filter:'saturate(.85) hue-rotate(4deg) contrast(1.10) brightness(.94)',hint:'Синий час · тёплые окна'}
]);
export function normalizeGradeR27(v){if(presetsR27.some(p=>p.id===v))return v;if(v===0||v==='0')return 'original';return 'signature';}
export function gradeR27Info(v){return presetsR27.find(p=>p.id===normalizeGradeR27(v));}
export function woodlandGradeR26(v){return gradeR27Info(v).filter;}
export function gradeCanvasR27(ctx,src,v,...args){
 const filter=woodlandGradeR26(v);
 if('filter' in ctx){ctx.filter=filter;ctx.drawImage(src,...args);ctx.filter='none';return;}
 // Canvas2D.filter is absent in some Safari versions. Match the CSS chain at export time.
 ctx.drawImage(src,...args);if(filter==='none')return;
 const im=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height),d=im.data;
 const ops=[...filter.matchAll(/([a-z-]+)\(([-.\d]+)(?:deg)?\)/g)].map(m=>[m[1],Number(m[2])]);
 const clip=x=>Math.max(0,Math.min(255,x));
 for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];
 for(const [op,t] of ops){const x=r,y=g,z=b;
 if(op==='sepia'){r=x*(1-t)+t*(.393*x+.769*y+.189*z);g=y*(1-t)+t*(.349*x+.686*y+.168*z);b=z*(1-t)+t*(.272*x+.534*y+.131*z);}
 else if(op==='saturate'){const l=.213*x+.715*y+.072*z;r=l+(x-l)*t;g=l+(y-l)*t;b=l+(z-l)*t;}
 else if(op==='contrast'){r=(x-127.5)*t+127.5;g=(y-127.5)*t+127.5;b=(z-127.5)*t+127.5;}
 else if(op==='brightness'){r=x*t;g=y*t;b=z*t;}
 else if(op==='hue-rotate'){const c=Math.cos(t*Math.PI/180),s=Math.sin(t*Math.PI/180);r=(.213+.787*c-.213*s)*x+(.715-.715*c-.715*s)*y+(.072-.072*c+.928*s)*z;g=(.213-.213*c+.143*s)*x+(.715+.285*c+.140*s)*y+(.072-.072*c-.283*s)*z;b=(.213-.213*c-.787*s)*x+(.715-.715*c+.715*s)*y+(.072+.928*c+.072*s)*z;}
 r=clip(r);g=clip(g);b=clip(b);}
 d[i]=r;d[i+1]=g;d[i+2]=b;}ctx.putImageData(im,0,0);
}
export function gradedImageR26(src,v,mime='image/png',quality=.9){
 if(normalizeGradeR27(v)==='original')return src.toDataURL(mime,quality);
 const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const ctx=c.getContext('2d');if(!ctx)throw Error('Цветокоррекция недоступна');gradeCanvasR27(ctx,src,v,0,0);return c.toDataURL(mime,quality);
}
export function installGradeR27({anchor,canvas,get,set}){
 const button=document.createElement('button');button.id='woodlandGradeR26';button.type='button';button.title='Шесть фотографических пресетов';anchor.before(button);
 let panel=null;
 button.onclick=()=>{
 if(panel){panel.remove();panel=null;return;}
 const d=document.createElement('section');panel=d;d.id='gradePanelR26';
 d.style.cssText='position:fixed;right:12px;top:82px;width:min(356px,calc(100vw - 24px));max-height:calc(100dvh - 100px);overflow:auto;box-sizing:border-box;padding:14px;z-index:100004;background:#24282a;color:#eee;border:1px solid #5e665e;border-radius:14px;box-shadow:0 12px 40px #0008;font:14px system-ui';
 d.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><b>CINEMATIC COLOR</b><button data-close aria-label="Закрыть">×</button></div><p style="font-size:12px;color:#b6bdb4">Шесть готовых стилей. Один клик. Сохраняйте цвет с камерой через «Обновить».</p><div data-original></div><div data-grid style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"></div>';
 let preview='';try{const t=document.createElement('canvas');t.width=240;t.height=135;const c=t.getContext('2d');if(canvas.width&&canvas.height){const sw=canvas.width,sh=canvas.height,cw=Math.min(sw,sh*16/9),ch=Math.min(sh,sw*9/16);c.drawImage(canvas,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,240,135);preview=t.toDataURL('image/jpeg',.7);}}catch{}
 const sync=()=>{d.querySelectorAll('[data-preset]').forEach(b=>{const active=b.dataset.preset===normalizeGradeR27(get());b.setAttribute('aria-pressed',String(active));b.style.borderColor=active?'#cbb18b':'#515b58';});};
 for(const p of presetsR27){const b=document.createElement('button');b.type='button';b.dataset.preset=p.id;b.style.cssText='display:block;text-align:left;width:100%;padding:7px;background:#303637;color:#eee;border:1px solid #515b58;border-radius:9px;min-height:38px;cursor:pointer';
 if(p.id!=='original'&&preview){const img=document.createElement('img');img.src=preview;img.alt='';img.style.cssText='width:100%;aspect-ratio:16/9;object-fit:cover;display:block;border-radius:5px;margin-bottom:5px;filter:'+p.filter;b.append(img);}
 const name=document.createElement('strong');name.textContent=p.name;name.style.fontSize='12px';b.append(name);if(p.id!=='original'){const s=document.createElement('small');s.textContent=p.hint;s.style.cssText='display:block;font-size:10px;color:#bdc5bd;margin-top:3px';b.append(s);}b.onclick=()=>{set(p.id);sync();};d.querySelector(p.id==='original'?'[data-original]':'[data-grid]').append(b);}
 d.querySelector('[data-close]').onclick=()=>{d.remove();panel=null;};document.body.append(d);sync();
 };
}
export function cameraGradeR27(c){const id=c.id||'';return id.endsWith('-08')?'blue':id.endsWith('-09')?'nordic':id.endsWith('-10')?'nordic':id.endsWith('-11')?'cold':'signature';}
export function migrateCamerasR27(key){
 const rev=key+':cinematic-r27';if(localStorage.getItem(rev)==='1')return;
 const ck=key+':media-v1',raw=localStorage.getItem(ck);if(!raw)return;
 let items;try{items=JSON.parse(raw);}catch{return;}if(!Array.isArray(items))return;
 const result=items.map(c=>{if(!/^cedar-editorial-/.test(c.id||''))return c;const {thumb,...rest}=c;const id=String(c.id).split('-').pop(),day=['01','02','03','04','05','06','07'].includes(id);
 // Retain the R26 obstacle-checked poses; only shape light and tonal hierarchy.
 const fill={'01':38,'02':40,'03':34,'04':41,'05':44,'06':39,'07':37}[id];
 const solar=day?{...c.solar,strength:Math.min(Number(c.solar?.strength)||.95,.92),softness:Math.max(Number(c.solar?.softness)||3.5,3.8)}:c.solar;
 const ambient=day?{...c.ambient,globalFill:Math.min(Number(c.ambient?.globalFill)||44,fill)}:c.ambient;
 return {...rest,solar,ambient,gradeR26:cameraGradeR27(c)};});
 localStorage.setItem(ck+':backup-before-cinematic-r27',raw);localStorage.setItem(ck,JSON.stringify(result));localStorage.setItem(rev,'1');
}
