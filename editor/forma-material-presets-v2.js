/* FORMA material presets · wood dimensions in mm; architectural glass. */
(()=>{'use strict';
const woods=[
{id:'forma-wotan-v2',name:'Дуб Вотан · аналог',category:'Дерево',src:'./wood-collection/oak06/oak_04_albedo.webp',color:'#ffffff',textureLength:1800,textureWidth:225,autoFit:true,grain:'auto',roughness:.76,normal:.72,bump:.35,clearcoat:.09,clearcoatRoughness:.55,anisotropy:.2},
{id:'forma-halifax-v2',name:'Дуб Галифакс · аналог',category:'Дерево',src:'./wood-collection/oak06/oak_01_albedo.webp',color:'#ffffff',textureLength:1800,textureWidth:225,autoFit:true,grain:'auto',roughness:.70,normal:1.05,bump:.65,clearcoat:.1,clearcoatRoughness:.52,anisotropy:.22}];
const glass=[
['clear','Прозрачное Float','#f7fffb',.025,1,.008,'clear'],
['lowiron','Осветлённое Optiwhite','#ffffff',.012,1,.008,'clear'],
['frost','Матовое сатин','#f2f5f1',.36,.92,.008,'frost'],
['sand','Пескоструйное','#e8edeb',.65,.85,.008,'sand'],
['smoke','Дымчатое графит','#a0a6aa',.035,.91,.008,'clear'],
['bronze','Бронзовое','#bca18a',.035,.91,.008,'clear'],
['fluted','Рифлёное вертикальное','#f1f8f5',.08,.96,.012,'flute'],
['reed','Мелкоребристое Reeded','#f3f8f4',.09,.95,.010,'reed'],
['hammer','Фактурное молотковое','#f0f6f3',.16,.95,.008,'hammer'],
['mirror','Зеркальное серебро','#eeeeee',.035,0,.006,'mirror']
].map(([id,name,color,roughness,transmission,thickness,pattern])=>({id:'forma-glass-'+id,name,category:'Стекло',color,roughness,transmission,thickness,ior:1.52,metalness:pattern==='mirror'?1:0,pattern,normal:pattern==='flute'||pattern==='reed'?1.1:pattern==='hammer'?.8:.2,bump:0,textureLength:1000,textureWidth:1000,autoFit:false,grain:'uv'}));
const entries=[...woods,...glass],cache=new Map();
function cv(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h})}
function img(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Текстура не загружена'));i.src=src})}
function thumb(e){if(e.src)return e.src;const c=cv(240,144),g=c.getContext('2d');const gradient=g.createLinearGradient(0,0,240,144);gradient.addColorStop(0,'#d4d8d6');gradient.addColorStop(.38,'#ffffff');gradient.addColorStop(1,'#879996');g.fillStyle=gradient;g.fillRect(0,0,240,144);g.globalAlpha=.6;g.fillStyle=e.color;g.fillRect(0,0,240,144);g.globalAlpha=1;g.strokeStyle='#ffffffaa';g.lineWidth=2;g.strokeRect(8,8,224,128);if(['flute','reed'].includes(e.pattern)){const n=e.pattern==='flute'?16:32;for(let i=0;i<n;i++){const x=i*240/n,gr=g.createLinearGradient(x,0,x+240/n,0);gr.addColorStop(0,'#ffffff66');gr.addColorStop(.4,'#ffffff88');gr.addColorStop(.8,'#465e6544');gr.addColorStop(1,'#ffffff44');g.fillStyle=gr;g.fillRect(x,0,240/n,144)}}else if(['frost','sand','hammer'].includes(e.pattern)){let seed=71;for(let i=0;i<3500;i++){seed=(seed*16807)%2147483647;const x=seed%240;seed=(seed*16807)%2147483647;const y=seed%144;g.fillStyle=i%2?'#ffffff35':'#61757122';g.fillRect(x,y,e.pattern==='hammer'?4:1,e.pattern==='hammer'?4:1)}}return c.toDataURL('image/png')}
function normalGlass(e){const c=cv(256,256),g=c.getContext('2d'),d=g.createImageData(256,256),n=e.pattern==='flute'?8:20;for(let y=0;y<256;y++)for(let x=0;x<256;x++){let dx=0,dy=0;if(e.pattern==='flute'||e.pattern==='reed'){dx=.9*Math.sin(x/256*Math.PI*2*n)}else if(e.pattern==='hammer'){dx=.22*Math.sin(x*.18+Math.sin(y*.15)*2);dy=.22*Math.sin(y*.21+Math.sin(x*.13)*2)}else if(e.pattern==='sand'||e.pattern==='frost'){dx=.10*Math.sin(x*12.9898+y*78.233);dy=.10*Math.cos(x*78.233+y*12.9898)}const l=Math.hypot(dx,dy,1),p=(y*256+x)*4;d.data[p]=127.5+127.5*dx/l;d.data[p+1]=127.5+127.5*dy/l;d.data[p+2]=127.5+127.5/l;d.data[p+3]=255}g.putImageData(d,0,0);return c.toDataURL('image/png')}
async function woodMaps(e){const im=await img(e.src),w=Math.min(2048,im.width),h=Math.round(im.height*w/im.width),c=cv(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);const map=c.toDataURL('image/png'),a=g.getImageData(0,0,w,h).data,l=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=(.2126*a[4*i]+.7152*a[4*i+1]+.0722*a[4*i+2])/255;const at=(x,y)=>l[((y+h)%h)*w+(x+w)%w],cl=v=>Math.max(0,Math.min(1,v));const maps={map};for(const k of ['normalMap','bumpMap','heightMap','roughnessMap','aoMap','specularIntensityMap','metalnessMap']){const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=at(x,y),near=(at(x-3,y)+at(x+3,y)+at(x,y-3)+at(x,y+3))*.25,detail=v-near,dx=(at(x+1,y)-at(x-1,y))*2.4,dy=(at(x,y+1)-at(x,y-1))*2.4,n=Math.hypot(dx,dy,1);if(k==='normalMap'){d.data[i]=127.5-127.5*dx/n;d.data[i+1]=127.5+127.5*dy/n;d.data[i+2]=127.5+127.5/n;d.data[i+3]=255;continue}let q=k==='bumpMap'?cl(.5+detail*2):k==='heightMap'?cl(.5+detail*2.8):k==='roughnessMap'?cl(.88-detail*.8):k==='aoMap'?cl(1+Math.min(0,detail)*1.5):k==='specularIntensityMap'?cl(.8+detail*.7):0;d.data[i]=d.data[i+1]=d.data[i+2]=k==='specularIntensityMap'?255:255*q;d.data[i+3]=k==='specularIntensityMap'?255*q:255}g.putImageData(d,0,0);maps[k]=c.toDataURL('image/png')}return maps}
async function record(id){const e=entries.find(x=>x.id===id);if(!e)throw Error('Материал не найден');if(!cache.has(id))cache.set(id,(async()=>{const maps=e.src?await woodMaps(e):['flute','reed','hammer','frost','sand'].includes(e.pattern)?{normalMap:normalGlass(e)}:{};return {...e,maps,published:true,repeatX:1,repeatY:1,rotation:0,specularIntensity:1,metalness:e.metalness||0,ior:e.ior||1.48,clearcoat:e.clearcoat||0,clearcoatRoughness:e.clearcoatRoughness||.3}})().catch(err=>{cache.delete(id);throw err}));const r=await cache.get(id);return {...r,maps:{...r.maps}}}
// Approximate glass absorption in metres, plus the exposed cut edge tint for slab previews.
function glassOptics(e){
 const types={
 'forma-glass-clear':{edge:'#547e6e',absorption:'#c5e2d6',distance:.09,edgePass:.82},
 'forma-glass-lowiron':{edge:'#a5bcb5',absorption:'#f3fffb',distance:.45,edgePass:.95},
 'forma-glass-frost':{edge:'#779e8b',absorption:'#d4e5db',distance:.09,edgePass:.78},
 'forma-glass-sand':{edge:'#729483',absorption:'#cddfd5',distance:.08,edgePass:.72},
 'forma-glass-smoke':{edge:'#343b3e',absorption:'#939ca1',distance:.035,edgePass:.68},
 'forma-glass-bronze':{edge:'#63503d',absorption:'#c4a17e',distance:.04,edgePass:.72},
 'forma-glass-fluted':{edge:'#668b7c',absorption:'#c9e3d8',distance:.09,edgePass:.80},
 'forma-glass-reed':{edge:'#668b7c',absorption:'#cde4d9',distance:.09,edgePass:.80},
 'forma-glass-hammer':{edge:'#668b7c',absorption:'#cde4d9',distance:.09,edgePass:.80},
 'forma-glass-mirror':{edge:'#4d5d56',absorption:'#d6e2dc',distance:.09,edgePass:0}};
 return types[e.id]||{edge:'#709387',absorption:e.color||'#d4e9dd',distance:.12,edgePass:.85};
}
window.FormaMaterialPresets={entries,thumb,record,glassOptics};
})();