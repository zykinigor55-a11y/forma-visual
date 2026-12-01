/* FORMA sofa upholstery prototype. Procedural swatches; original GLB UVs only. */
(function(){
"use strict";
const presets={
 boucle:['Букле',.91,.43,0xddd2bd,64],
 chenille:['Шенилл',.86,.34,0xb6a08a,64],
 linen:['Бельгийский лён',.91,.22,0xc2b69e,64],
 velvet:['Мохеровый велюр',.72,.54,0x72775d,64],
 wool:['Мебельная шерсть',.92,.30,0xaaa69e,64],
 leather:['Анилиновая кожа',.56,0,0x9d5936,64],
 herringbone:['Мелкая ёлочка',.91,.25,0xb8ad9a,64],
 corduroy:['Микровельвет',.84,.39,0xb29a7e,64],
 basket:['Итальянская рогожка',.91,.28,0xa69c8f,64],
 custom:['Своя бесшовная текстура',.86,.24,0xffffff,100]
};
const palettes=Object.freeze({"boucle":["#eee7d9","#ddd2bd","#c9bda8","#b2a697","#a49c8c","#8e8c7c","#77736b","#4e4c47"],"chenille":["#dfd3c0","#c5b29a","#b6a08a","#a88e7c","#938878","#858674","#70675d","#4b4946"],"linen":["#eee6d8","#d8cbb4","#c2b69e","#b2a795","#a0988b","#8f907d","#7c8482","#565a58"],"velvet":["#d3c2a7","#a99882","#929177","#72775d","#59695d","#536370","#855b58","#424448"],"wool":["#e6e1d8","#c9c4bc","#aaa69e","#93918b","#827f79","#6f7472","#56595a","#3f4142"],"leather":["#c39b70","#b47d4e","#9d5936","#8d492e","#724b39","#5a3d31","#493831","#292929"],"herringbone":["#e0d7c7","#cbbfab","#b8ad9a","#a79b8c","#97918a","#878779","#727775","#505253"],"corduroy":["#e8ddcd","#d2bfa5","#b29a7e","#a17e5f","#9a8b74","#777c63","#68615b","#494c4b"],"basket":["#e1d8c9","#c9baa4","#b4a58f","#a69c8f","#958e82","#828775","#6e716c","#4d4c49"]});
const sofa=a=>['mbb','mbb-built','mbb-preset'].includes(a?.type);
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function defaults(id){const p=presets[id]||presets.linen;return {id,color:hex(p[3]),tile:p[4],angle:0}}
function normalized(c){if(!c||!presets[c.id])return null;return {...defaults(c.id),...c,tile:Math.max(10,Math.min(2000,Number(c.tile)||64)),angle:((Number(c.angle)||0)%360+360)%360}}
const explicitMaterials=Object.freeze({'forte/forte-06.glb':['Материал.001'],'brioni/brioni-01.glb':['brown_brick_02'],'malta/malta-08.glb':['Материал'],'maestro/maestro-04-01.glb':['maestro (1)_Material__2'],'maestro/maestro-03-01.glb':['maestro (1)_Material__2']});
const isFabric=m=>/ткан|обив|кож|велюр|шенилл|букле|fabric|upholster|textile|leather|velvet|linen|cloth|chenille|boucl/i.test(m?.name||'')&&!/ножк|каркас|металл|wood|metal|leg|frame/i.test(m?.name||'');
function uvDensity(mesh,slot){
 const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv,ix=g.index;
 if(!p||!uv||p.count!==uv.count)return null;
 const matrix=mesh.matrixWorld.elements,groups=Array.isArray(mesh.material)?g.groups.filter(q=>q.materialIndex===slot):[{start:0,count:ix?.count||p.count}];
 let areas=0,good=0,samples=[];
 function edge(a,b){let x=p.getX(b)-p.getX(a),y=p.getY(b)-p.getY(a),z=p.getZ(b)-p.getZ(a);return [matrix[0]*x+matrix[4]*y+matrix[8]*z,matrix[1]*x+matrix[5]*y+matrix[9]*z,matrix[2]*x+matrix[6]*y+matrix[10]*z]}
 for(const range of groups)for(let i=range.start;i+2<Math.min(range.start+range.count,ix?.count||p.count);i+=3){
 let a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2,u=edge(a,b),v=edge(a,c);
 let area=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])*.5;
 if(!Number.isFinite(area)||area<1e-11)continue;areas+=area;
 let ux=uv.getX(b)-uv.getX(a),uy=uv.getY(b)-uv.getY(a),vx=uv.getX(c)-uv.getX(a),vy=uv.getY(c)-uv.getY(a),det=Math.abs(ux*vy-uy*vx)*.5;
 if(!Number.isFinite(det)||det<1e-12)continue;
 good+=area;samples.push([Math.sqrt(det/area),area]);
 }
 if(!areas||good/areas<.97||samples.length<1)return null;
 samples.sort((a,b)=>a[0]-b[0]);const quantile=q=>{let sum=0;for(const [d,w] of samples){sum+=w;if(sum>=good*q)return d}return samples.at(-1)[0]};
 const lo=quantile(.1),med=quantile(.5),hi=quantile(.9);
 if(!(med>0)||!Number.isFinite(med)||hi/lo>1.8)return null;
 return med;
}
const N=512,tiles=new Map();
function swatch(id){
 if(tiles.has(id))return tiles.get(id);
 const c=document.createElement('canvas');c.width=c.height=N;let ctx=c.getContext('2d'),img=ctx.createImageData(N,N);
 const height=document.createElement('canvas');height.width=height.height=N;let hc=height.getContext('2d'),hi=hc.createImageData(N,N);
 const rough=document.createElement('canvas');rough.width=rough.height=N;const rc=rough.getContext('2d'),ri=rc.createImageData(N,N);
 const tau=Math.PI*2,hash=(x,y)=>{let k=Math.imul((x+N)%N+1,374761393)^Math.imul((y+N)%N+1,668265263);k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
 const u=x/N,v=y/N,n=hash(x,y)-.5;let h=0;
 const weave=(count)=>Math.sin(tau*u*count)*(.72+.28*Math.cos(tau*v*count))+Math.sin(tau*v*count)*(.72-.28*Math.cos(tau*u*count));
 if(id==='boucle')h=.35*Math.sin(tau*(u*17+Math.sin(tau*v*13)*.23))+.35*Math.cos(tau*(v*19+Math.sin(tau*u*15)*.28))+.55*n;
 else if(id==='chenille')h=.48*weave(32)+.65*n;
 else if(id==='linen')h=.48*weave(40)+.28*n+.12*Math.sin(tau*u*7);
 else if(id==='velvet')h=.13*Math.sin(tau*u*54)+.14*n;
 else if(id==='wool')h=.36*weave(32)+.5*n;
 else if(id==='leather')h=.24*Math.sin(tau*(u*19+Math.sin(tau*v*13)*.5))+.24*Math.cos(tau*(v*17+Math.sin(tau*u*11)*.5))+.4*n;
 else if(id==='herringbone')h=.48*Math.cos(tau*(v*32+Math.abs((u*8)%1-.5)*4))+.20*weave(40)+.3*n;
 else if(id==='corduroy')h=.70*Math.cos(tau*u*16)+.15*Math.cos(tau*v*48)+.35*n;
 else h=.45*weave(24)+.26*weave(48)+.35*n;
 let gray=Math.max(0,Math.min(255,Math.round(238+h*(id==='velvet'?12:17)))),bump=Math.max(0,Math.min(255,Math.round(128+h*65))),i=(y*N+x)*4;
 img.data.set([gray,gray,gray,255],i);hi.data.set([bump,bump,bump,255],i);const roughness=Math.max(0,Math.min(255,Math.round(244-h*(id==='leather'?32:id==='velvet'?17:8))));ri.data.set([roughness,roughness,roughness,255],i);
 }
 ctx.putImageData(img,0,0);hc.putImageData(hi,0,0);rc.putImageData(ri,0,0);const out={color:c,height,rough};tiles.set(id,out);return out;
}
async function customCanvas(key,get){
 const bytes=await get(key);if(!bytes)throw Error('Файл ткани не найден на этом устройстве');
 const bmp=await createImageBitmap(new Blob([bytes]));try{const c=document.createElement('canvas'),s=Math.min(1,1024/Math.max(bmp.width,bmp.height));c.width=Math.max(1,Math.round(bmp.width*s));c.height=Math.max(1,Math.round(bmp.height*s));c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c}finally{bmp.close()}
}
async function apply(T,model,raw,get){
 const c=normalized(raw);if(!c)return {applied:0,skipped:0};
 const p=presets[c.id],maps=c.id==='custom'?{color:await customCanvas(c.key,get)}:swatch(c.id);
 model.updateMatrixWorld(true);let applied=0,skipped=0,unknown=0,repaired=0;
 function texture(image,d,isColor){
 let t=new T.CanvasTexture(image);t.wrapS=t.wrapT=T.RepeatWrapping;t.flipY=false;t.colorSpace=isColor?T.SRGBColorSpace:T.NoColorSpace;
 const width=c.tile/1000,height=width*image.height/image.width;
 t.repeat.set(1/(d*width),1/(d*height));t.rotation=c.angle*Math.PI/180;t.anisotropy=4;t.needsUpdate=true;return t;
 }
 model.traverse(mesh=>{
 if(!mesh.isMesh)return;const multi=Array.isArray(mesh.material),materials=multi?mesh.material.slice():[mesh.material];
 for(let i=0;i<materials.length;i++){
 const original=materials[i];const part=mesh.userData.formaSofaSource;const exact=explicitMaterials[part];if(!(exact?exact.includes(original.name):isFabric(original))){if(!exact&&!/ножк|каркас|металл|метал|wood|metal|leg|frame/i.test(original.name||''))unknown++;continue}
 let d=uvDensity(mesh,i);if(!d&&part==='maestro/maestro-04-01.glb'&&window.FormaSofaUVRepair){const repair=window.FormaSofaUVRepair.repair(mesh,T,i);if(repair){const old=mesh.geometry;mesh.geometry=repair.geometry;d=uvDensity(mesh,i);if(!d){mesh.geometry=old;repair.geometry.dispose()}else{repaired++;mesh.userData.formaUVRepair={charts:repair.charts,retained:repair.retained,rebuilt:repair.rebuilt};}}}if(!d){skipped++;continue}
 const m=new T.MeshPhysicalMaterial({name:original.name+' · FORMA '+p[0],color:c.color,metalness:0,roughness:p[1],sheen:p[2],sheenColor:new T.Color(c.color),sheenRoughness:.8,side:original.side,opacity:original.opacity,transparent:original.transparent});
 m.map=texture(maps.color,d,true);if(maps.rough)m.roughnessMap=texture(maps.rough,d,false);
 if(maps.height){m.bumpMap=texture(maps.height,d,false);m.bumpScale=c.id==='leather'?.00020:c.id==='boucle'?.00065:.00032}
 if(original.normalMap){m.normalMap=original.normalMap;m.normalScale.copy(original.normalScale)}
 materials[i]=m;applied++;
 }
 mesh.material=multi?materials:materials[0];
 });
 return {applied,skipped,unknown,repaired};
}
function fields(root,a,api){
 const wrap=document.createElement('section');wrap.style.cssText='border:1px solid #7775;border-radius:10px;padding:10px;margin:10px 0;display:grid;gap:7px';
 const h=document.createElement('strong');h.textContent='FORMA · Обивка';wrap.append(h);
 const select=document.createElement('select');for(const [id,label] of [['original','Оригинальная обивка'],...Object.entries(presets).map(([id,p])=>[id,p[0]])]){const o=document.createElement('option');o.value=id;o.textContent=label;select.append(o)}select.value=a.upholstery?.id||'original';wrap.append(select);
 function update(value){api.checkpoint();a.upholstery=value;api.refresh()}
 select.onchange=()=>{if(select.value==='custom'){if(a.upholstery?.id==='custom')return;file.click();select.value=a.upholstery?.id||'original';return}update(select.value==='original'?null:defaults(select.value))};
 const file=document.createElement('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';file.hidden=true;wrap.append(file);
 file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>8*1024*1024)throw Error('Максимальный размер 8 МБ');const key='forma-sofa-fabric-'+crypto.randomUUID(),bytes=await f.arrayBuffer();const bmp=await createImageBitmap(new Blob([bytes]));bmp.close();await api.store(key,bytes);update({...defaults('custom'),key})}catch(e){api.msg(e.message)}};
 const upload=document.createElement('button');upload.type='button';upload.textContent='Загрузить свою текстуру';upload.onclick=()=>file.click();wrap.append(upload);
 const c=normalized(a.upholstery);
 if(c){
 const color=document.createElement('input');color.type='color';color.value=c.color;color.onchange=()=>update({...c,color:color.value});const label=document.createElement('label');label.textContent='Цвет ткани';label.append(color);wrap.append(label);
 const sw=document.createElement('div');sw.style.cssText='display:flex;gap:5px;flex-wrap:wrap';for(const shade of (palettes[c.id]||palettes.linen)){const b=document.createElement('button');b.type='button';b.title=shade;b.setAttribute('aria-label','Цвет '+shade);b.setAttribute('aria-pressed',String(c.color.toLowerCase()===shade));b.style.cssText='width:26px;height:26px;min-width:0;padding:0;border-radius:50%;background:'+shade+';outline:'+(c.color.toLowerCase()===shade?'2px solid #b79b70':'none')+';outline-offset:2px';b.onclick=()=>update({...c,color:shade});sw.append(b)}wrap.append(sw);
 for(const [name,key,min,max,step] of [['Ширина одного повтора, мм','tile',10,2000,1],['Поворот плетения, °','angle',0,359,1]]){const l=document.createElement('label');l.textContent=name;const n=document.createElement('input');n.type='number';n.min=min;n.max=max;n.step=step;n.value=c[key];n.onchange=()=>update({...c,[key]:Math.max(min,Math.min(max,Number(n.value)||min))});l.append(n);wrap.append(l)}
 }
 if(c&&c.id!=='custom'){const sample=document.createElement('canvas');sample.width=256;sample.height=96;sample.style.cssText='width:100%;height:72px;border-radius:6px;object-fit:cover';const ctx=sample.getContext('2d');ctx.fillStyle=c.color;ctx.fillRect(0,0,256,96);ctx.globalCompositeOperation='multiply';ctx.drawImage(swatch(c.id).color,0,0,256,256);wrap.append(sample)}
 const note=document.createElement('small');note.textContent='Пробные процедурные ткани. Для своей карты используйте бесшовный образец; ширина повтора — размер образца в миллиметрах. Плохие или отсутствующие UV не заменяются проекцией.';wrap.append(note);root.append(wrap)
}
window.FormaSofaFabrics={presets,palettes,explicitMaterials,sofa,defaults,normalized,uvDensity,apply,fields};
})();
