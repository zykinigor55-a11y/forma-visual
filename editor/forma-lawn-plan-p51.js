/* FORMA P51: authored seamless watercolor turf, shared by swatches and metric plan. */
export const LAWN_PLAN=Object.freeze({
 formal:['Партерный','плотный · короткая стрижка','#83936a','#a0aa82','#697d58',.55],
 universal:['Универсальный','классический · садовый','#8c9b72','#a6ad82','#72845f',.8],
 shade:['Теневыносливый','прохладный · густой','#75896e','#98a78b','#566f59',.85],
 meadow:['Луговой','разнотравье · естественный','#9ca478','#c0bd94','#798b5d',1.2],
 striped:['Полосы от косилки','деликатный рисунок покоса','#87996d','#a0ac83','#71865f',.6],
 forest:['Лесной','мох · лесные травы','#7b8d68','#a5aa7c','#596e51',1.3],
 clover:['С клевером','тройчатые листья · белые цветы','#81996e','#a5b38a','#608458',1],
 wheat:['Поле сухих колосьев','соломенные оттенки · злаки','#b9aa79','#d8c99c','#9d9469',1],
 dandelion:['С жёлтыми одуванчиками','цветущий · природный','#8e9e73','#acb78a','#6d855a',.9],
 dandelionPuff:['С пушистыми одуванчиками','светлые семенные головки','#8e9e73','#acb78a','#6d855a',.9]
});
const cache=new Map(),W=256;
export function lawnPlanLabel(id){return (LAWN_PLAN[id]||LAWN_PLAN.universal)[1];}
export function lawnPlanTexture(id){
 if(cache.has(id))return cache.get(id);
 const [name,desc,base,light,dark,variation]=LAWN_PLAN[id]||LAWN_PLAN.universal;
 let seed=Array.from(id).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),7132);
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const n=v=>v.toFixed(2),parts=[];
 const wrap=(x,y,r,fn)=>{for(const dx of [-W,0,W])for(const dy of [-W,0,W])if(x+dx+r>=0&&x+dx-r<=W&&y+dy+r>=0&&y+dy-r<=W)parts.push(fn(x+dx,y+dy));};
 parts.push('<rect width="256" height="256" fill="'+base+'"/>');
 if(id==='striped')parts.push('<rect width="256" height="256" fill="url(#mow)"/>');
 for(let i=0;i<46;i++){let x=rnd()*W,y=rnd()*W,r=18+rnd()*54,opacity=(.09+rnd()*.22)*variation;wrap(x,y,r*1.5,(a,b)=>'<ellipse cx="'+n(a)+'" cy="'+n(b)+'" rx="'+n(r)+'" ry="'+n(r*(.55+rnd()*.0+.22))+'" fill="url(#'+(i%2?'washL':'washD')+')" opacity="'+n(opacity)+'"/>');}
 for(let i=0;i<360;i++){let x=rnd()*W,y=rnd()*W,r=.3+rnd()*1.4,op=.025+rnd()*.07;wrap(x,y,r,(a,b)=>'<circle cx="'+n(a)+'" cy="'+n(b)+'" r="'+n(r)+'" fill="'+(i%2?light:dark)+'" opacity="'+n(op)+'"/>');}
 if(['meadow','forest','clover','wheat','dandelion','dandelionPuff'].includes(id)){
 const count=id==='formal'?0:id==='wheat'?145:id==='forest'?100:id==='meadow'?90:65;
 for(let i=0;i<count;i++){const x=rnd()*W,y=rnd()*W,r=1.3+rnd()*2.4,angle=rnd()*360,op=.21+rnd()*.32;
 wrap(x,y,r*4,(a,b)=>{
 const tr='translate('+n(a)+' '+n(b)+') rotate('+n(angle)+')';
 if(id==='wheat')return '<g transform="'+tr+'" opacity="'+n(op)+'"><path d="M0 5V-5M0-2l-2-3M0-1l2-3M0 1l-2-2" stroke="#e3d0a0" stroke-width=".8" stroke-linecap="round" fill="none"/></g>';
 if(id==='clover'){const f=i%7===0?'#e2dec1':dark;return '<g transform="'+tr+'" fill="'+f+'" opacity="'+n(op)+'"><circle cy="-1.4" r="1.4"/><circle cx="-1.4" cy=".7" r="1.4"/><circle cx="1.4" cy=".7" r="1.4"/></g>';}
 if(id==='dandelion'||id==='dandelionPuff'){if(i%3!==0)return '<ellipse cx="'+n(a)+'" cy="'+n(b)+'" rx="'+n(r)+'" ry="1" fill="'+dark+'" opacity=".22"/>';const f=id==='dandelion'?'#d5b85c':'#eee9d7';return '<g transform="'+tr+'" opacity=".82"><circle r="'+n(r*.95)+'" fill="'+f+'" opacity=".36"/><circle r="'+n(r*.53)+'" fill="'+f+'"/><circle r=".55" fill="'+(id==='dandelion'?'#a4863f':'#c0c3ac')+'"/></g>';}
 return '<g transform="'+tr+'" opacity="'+n(op)+'" fill="'+(i%3?dark:light)+'"><ellipse rx="'+n(r)+'" ry="1.2"/><ellipse rx="1" ry="'+n(r*.8)+'"/></g>';
 });}
 }
 const defs='<defs><radialGradient id="washL"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+light+'" stop-opacity="0"/></radialGradient><radialGradient id="washD"><stop stop-color="'+dark+'"/><stop offset="1" stop-color="'+dark+'" stop-opacity="0"/></radialGradient><linearGradient id="mow" x1="0" y1="0" x2="1" y2="0">'+[0,1,2,3,4,5,6,7,8].map((i)=>'<stop offset="'+i/8+'" stop-color="'+(i%2?light:dark)+'" stop-opacity=".27"/>').join('')+'</linearGradient></defs>';
 const uri='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">'+defs+parts.join('')+'</svg>');
 cache.set(id,uri);return uri;
}
