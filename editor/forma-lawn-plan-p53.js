/* P53 · FORMA Atelier / soft, periodic watercolor ground materials. */
export const LAWN_PLAN=Object.freeze({
 formal:['Партерный','тонкая ровная стрижка','#8f9b70','#aab48a','#78865e',.55],
 universal:['Универсальный','естественный садовый','#96a17a','#b3ba92','#77895e',.9],
 shade:['Теневыносливый','холодный серо-зелёный','#788e80','#a1b2a3','#5b7468',.8],
 meadow:['Луговой','разнотравье и светлые травы','#a5aa7c','#d1c69d','#788956',1.2],
 striped:['Полосы от косилки','мягкий рисунок покоса','#8e9e72','#b3bf94','#6b815a',.45],
 forest:['Лесной','мох и лесные травы','#758564','#a2aa7e','#4f674f',1.3],
 clover:['С клевером','листья и кремовые соцветия','#8ca47c','#b1c29a','#60885e',1],
 wheat:['Сухие колосья','тёплая соломенная фактура','#b8a77a','#e0d0a4','#988659',1],
 dandelion:['Жёлтые одуванчики','золотистые цветущие точки','#96a37a','#b7c299','#72865c',.85],
 dandelionPuff:['Пушистые одуванчики','воздушные светлые головки','#91a08a','#b6c4a7','#718772',.85]
});
const cache=new Map(),W=320;
export const lawnPlanLabel=id=>(LAWN_PLAN[id]||LAWN_PLAN.universal)[1];
export function lawnPlanTexture(id,card=false){
 const key=id+':'+card;if(cache.has(key))return cache.get(key);
 const [name,desc,base,light,dark,variation]=LAWN_PLAN[id]||LAWN_PLAN.universal;
 let seed=Array.from(id).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),7132);
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,n=v=>v.toFixed(2),parts=[];
 const wrap=(x,y,r,fn)=>{for(const dx of [-W,0,W])for(const dy of [-W,0,W])if(x+dx+r>=0&&x+dx-r<=W&&y+dy+r>=0&&y+dy-r<=W)parts.push(fn(x+dx,y+dy));};
 parts.push('<rect width="320" height="320" fill="'+base+'"/>');
 // Two superimposed periodic fields: broad wash and uneven pigment granulation.
 const pigment=(x,y)=>Math.sin(x/W*Math.PI*2*3+.6*Math.sin(y/W*Math.PI*2*2))+Math.cos(y/W*Math.PI*2*4+Math.sin(x/W*Math.PI*2*2));
 for(let j=0;j<20;j++)for(let i=0;i<20;i++){const x=i*16,y=j*16,v=pigment(x,y),r=12+Math.abs(v)*4;wrap(x,y,r,(a,b)=>'<circle cx="'+a+'" cy="'+b+'" r="'+r+'" fill="url(#'+(v>0?'washL':'washD')+')" opacity="'+n(Math.abs(v)*.055*variation)+'"/>');}
 if(id==='striped')parts.push('<rect width="320" height="320" fill="url(#mow)"/>');
 for(let i=0;i<36;i++){const x=rnd()*W,y=rnd()*W,rx=16+rnd()*76,ry=rx*(.5+rnd()*.6),a=rnd()*180,op=(.12+rnd()*.25)*variation;wrap(x,y,Math.max(rx,ry),(xx,yy)=>'<ellipse cx="'+n(xx)+'" cy="'+n(yy)+'" rx="'+n(rx)+'" ry="'+n(ry)+'" transform="rotate('+n(a)+' '+n(xx)+' '+n(yy)+')" fill="url(#'+(i%2?'washL':'washD')+')" opacity="'+n(op)+'"/>');}
 // Tiny paper-like pigment grains, not blades of photographic grass.
 for(let i=0;i<270;i++){const x=rnd()*W,y=rnd()*W,r=.35+rnd()*.95,op=.04+rnd()*.11;wrap(x,y,r,(xx,yy)=>'<circle cx="'+n(xx)+'" cy="'+n(yy)+'" r="'+n(r)+'" fill="'+(i%2?light:dark)+'" opacity="'+n(op)+'"/>');}
 const count={meadow:96,forest:120,clover:92,wheat:145,dandelion:92,dandelionPuff:92}[id]||0;
 for(let i=0;i<count;i++){const x=rnd()*W,y=rnd()*W,r=(card?1.25:1)*(.9+rnd()*2.5),a=rnd()*360,op=.22+rnd()*.27;wrap(x,y,r*5,(xx,yy)=>{
 const tr='translate('+n(xx)+' '+n(yy)+') rotate('+n(a)+') scale('+n(r)+')';
 if(id==='wheat')return '<g transform="'+tr+'" stroke="#ead7a6" opacity="'+n(op)+'" fill="none" stroke-width=".32" stroke-linecap="round"><path d="M0 2V-2M0-1l-.7-.8M0-.4l.7-.8M0 .2l-.7-.8"/></g>';
 if(id==='clover')return '<g transform="'+tr+'" opacity="'+n(op+.12)+'" fill="'+(i%9===0?'#e7e3ca':dark)+'"><circle cy="-.55" r=".62"/><circle cx="-.52" cy=".33" r=".62"/><circle cx=".52" cy=".33" r=".62"/></g>';
 if(id==='dandelion'||id==='dandelionPuff'){const f=id==='dandelion'?'#dfbd56':'#eeeadd';if(i%2)return '<ellipse transform="'+tr+'" rx="1.1" ry=".36" fill="'+dark+'" opacity=".2"/>';return '<g transform="'+tr+'"><circle r="1.6" fill="url(#bloom)" opacity=".8"/><circle r=".72" fill="'+f+'" opacity=".85"/><circle r=".23" fill="'+(id==='dandelion'?'#b38e3c':'#c0c3ac')+'"/></g>';}
 return '<g transform="'+tr+'" opacity="'+n(op)+'" fill="'+(i%3?dark:light)+'"><ellipse rx="1.3" ry=".42"/><ellipse rx=".4" ry="1.1"/></g>';
 });}
 const defs='<defs><radialGradient id="cardLight" cx=".34" cy=".23" r=".85"><stop stop-color="#fffbe9" stop-opacity=".14"/><stop offset=".6" stop-color="#fffbe9" stop-opacity="0"/><stop offset="1" stop-color="#313b30" stop-opacity=".14"/></radialGradient><radialGradient id="washL"><stop stop-color="'+light+'"/><stop offset=".48" stop-color="'+light+'" stop-opacity=".65"/><stop offset="1" stop-color="'+light+'" stop-opacity="0"/></radialGradient><radialGradient id="washD"><stop stop-color="'+dark+'"/><stop offset=".5" stop-color="'+dark+'" stop-opacity=".65"/><stop offset="1" stop-color="'+dark+'" stop-opacity="0"/></radialGradient><radialGradient id="bloom"><stop stop-color="'+(id==='dandelion'?'#dfbd56':'#eeeadd')+'" stop-opacity=".7"/><stop offset="1" stop-color="'+(id==='dandelion'?'#dfbd56':'#eeeadd')+'" stop-opacity="0"/></radialGradient><linearGradient id="mow" x1="0" y1="0" x2="1" y2="0">'+Array.from({length:13},(_,i)=>'<stop offset="'+i/12+'" stop-color="'+(i%2?light:dark)+'" stop-opacity=".34"/>').join('')+'</linearGradient></defs>';
 if(card)parts.push('<rect width="320" height="320" fill="url(#cardLight)"/>');
 const uri='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320">'+defs+parts.join('')+'</svg>');cache.set(key,uri);return uri;
}
