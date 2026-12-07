/* FORMA generated light oak atlas, 18 separate grain crops; PBR detail is estimated, not scanned. */
(()=>{'use strict';
const key='forma-light-oak-ai-18-v1',count=18,cols=4,rows=5;
let raw=null;
try{raw=localStorage.getItem(key)}catch{}
function decode(url){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.width===4096&&im.height===720?resolve(im):reject(Error('Нужен атлас FORMA 4096 × 720'));im.onerror=()=>reject(Error('Не удалось открыть изображение'));im.src=url})}
async function save(file){
 const url=URL.createObjectURL(file);
 try{
  const im=await decode(url),c=document.createElement('canvas');c.width=4096;c.height=720;
  c.getContext('2d').drawImage(im,0,0);raw=c.toDataURL('image/jpeg',.92);
  try{localStorage.setItem(key,raw);return true}catch{return false}
 }finally{URL.revokeObjectURL(url)}
}
async function preview(){return raw?decode(raw):null}
async function load(T){
 const im=await preview();if(!im)return null;
 const mobile=matchMedia('(any-pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent);
 const w=mobile?512:1024,h=mobile?72:144,g=mobile?4:8,W=w*cols,H=h*rows;
 const canvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
 const albedo=canvas(),normal=canvas(),rough=canvas(),ctx=albedo.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,W,H);
 const src=ctx.getImageData(0,0,W,H).data,nctx=normal.getContext('2d'),rctx=rough.getContext('2d'),ni=nctx.createImageData(W,H),ri=rctx.createImageData(W,H);
 const lum=(x,y)=>{const p=(y*W+x)*4;return (.2126*src[p]+.7152*src[p+1]+.0722*src[p+2])/255};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const x0=Math.floor(x/w)*w,x1=x0+w-1,y0=Math.floor(y/h)*h,y1=y0+h-1;
  const l=lum(Math.max(x0,x-1),y),r=lum(Math.min(x1,x+1),y),u=lum(x,Math.max(y0,y-1)),d=lum(x,Math.min(y1,y+1)),dx=(r-l)*.85,dy=(d-u)*.85,len=Math.hypot(dx,dy,1),i=(y*W+x)*4;
  ni.data[i]=128-dx/len*127;ni.data[i+1]=128+dy/len*127;ni.data[i+2]=128+127/len;ni.data[i+3]=255;
  const v=Math.max(218,Math.min(253,239+((l+r+u+d)/4-lum(x,y))*75));ri.data[i]=ri.data[i+1]=ri.data[i+2]=v;ri.data[i+3]=255;
 }
 nctx.putImageData(ni,0,0);rctx.putImageData(ri,0,0);
 function tex(c,srgb){const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=mobile?4:8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
 return {map:tex(albedo,true),normalMap:tex(normal,false),roughnessMap:tex(rough,false),count,cols,rows,tile:[w,h],gutter:g,tier:mobile?'mobile':'desktop',generated:true};
}
const presets={matte:[.83,.42,.04,.85],oil:[.59,.48,.10,1],lacquer:[.40,.35,.26,1.05],semigloss:[.25,.28,.42,1.05]};
function area(poly){return Math.abs(poly.reduce((sum,p,i)=>{const q=poly[(i+1)%poly.length];return sum+p.x*q.z-q.x*p.z},0)/2)}
function quantities(lay,net,v){
 const board=v.len*v.width/1e6,pattern=['herringbone','chevron'].includes(v.layout),reserve=Math.max(0,Math.min(35,Number(v.reserve??(pattern?12:8))||0)),boxArea=Number(v.boxArea)>0?Number(v.boxArea):null;
 const installed=lay.boards.reduce((n,b)=>n+b.parts.reduce((a,p)=>a+area(p),0),0);
 const full=lay.boards.filter(b=>{const nominal=area(b.shape||[{x:b.x,z:b.z},{x:b.X,z:b.z},{x:b.X,z:b.Z},{x:b.x,z:b.Z}]);return b.parts.reduce((n,p)=>n+area(p),0)>=nominal*.9995}).length;
 const target=net*(1+reserve/100),pieces=Math.ceil(target/Math.max(.001,board)),boxes=boxArea?Math.ceil(target/boxArea):null;
 const price= v.priceM2!==null&&v.priceM2!==undefined&&v.priceM2!==''&&Number.isFinite(Number(v.priceM2))&&Number(v.priceM2)>=0?Number(v.priceM2):null;const orderArea=boxArea?boxes*boxArea:null;return {net,installed,positions:lay.boards.length,full,cut:lay.boards.length-full,reserve,target,pieces,boxes,boxArea,orderArea,noReuseArea:lay.boards.length*board,board,price,netCost:price===null?null:net*price,reserveCost:price===null?null:target*price,totalCost:price===null?null:(orderArea??target)*price};
}
function report(q){
 const money=x=>x.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽';
 let txt='Чистая площадь: '+q.net.toFixed(2)+' м² · '+q.full+' целых / '+q.cut+' подрезок.\nС запасом '+q.reserve+'%: '+q.target.toFixed(2)+' м² (~'+q.pieces+' шт.).\n'+(q.boxArea?'Упаковки: '+q.boxes+' × '+q.boxArea.toFixed(3)+' м² = '+q.orderArea.toFixed(2)+' м².':'Введите площадь упаковки для расчёта коробок.')+'\nБез повторного использования обрезков: '+q.noReuseArea.toFixed(2)+' м². Оценка закупки, не карта оптимального раскроя.';
 if(q.price!==null)txt+='\n\nЦена за м²: '+money(q.price)+'\nПо чистой площади: '+money(q.netCost)+'\nС запасом: '+money(q.reserveCost)+'\nИТОГО '+(q.boxArea?'за целые упаковки':'без округления до упаковок')+': '+money(q.totalCost)+'\nТолько материал, без работ и доставки.';
 return txt;
}
window.FormaLightOak={save,preview,load,available:()=>!!raw,count,presets,quantities,report};
})();
