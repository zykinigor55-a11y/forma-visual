// Curtain 006 preview for actual FORMA WALK 15. The user supplies GLB locally.
// No uploaded model data is sent to a server. Imported assets remain in browser memory.
import {FABRICS,fabricMaps} from './forma-curtain006-fabrics.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const names=['outer_left','outer_right','inner_left','inner_right','sheer'];
const metrics={outer_left:[.1646,.2002],outer_right:[.162,.2002],inner_left:[4.535,3.146],inner_right:[4.535,3.146],sheer:[3.398,3.037]};
let remembered=null;
export function mount006({T,loader,group,rooms,stageRoom,dialog,focus,invalidate,active}){
 if(!active())return;
 document.getElementById('curtain006Panel')?.remove();
 const root=group.userData.labCurtains;
 if(!root)return;
 const list=(stageRoom?.windows?.length?[stageRoom]:rooms).flatMap(r=>(r.windows||[]).map(o=>({r,o}))).sort((a,b)=>b.o.width-a.o.width);
 if(!list.length)return;
 const target=list[0],o=target.o,r=target.r;
 const panel=document.createElement('section');panel.id='curtain006Panel';
 panel.style.cssText='position:absolute;right:12px;top:64px;z-index:1000;width:min(284px,82vw);max-height:75vh;overflow:auto;padding:12px;background:#222321ed;color:#f4efe8;border:1px solid #837966;border-radius:13px;box-shadow:0 10px 30px #0006;font:12px system-ui;pointer-events:auto;';
 dialog.append(panel);
 const el=(tag,txt,parent=panel)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;parent.append(a);return a};
 const head=el('div');head.style.cssText='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px';
 el('strong','FORMA · CURTAIN 006',head);
 const fold=el('button','−',head);const body=el('div');fold.onclick=()=>{body.hidden=!body.hidden;fold.textContent=body.hidden?'+':'−'};
 const info=el('div','Оригинальная модель · локальная загрузка',body);info.style.marginBottom='8px';
 const btn=el('button','Выбрать curtain006-light.glb',body);btn.style.cssText='width:100%;margin-bottom:8px;padding:9px;background:#baa181;color:#211e18;border:0;border-radius:7px';
 const inp=el('input','',body);inp.type='file';inp.accept='.glb';inp.hidden=true;btn.onclick=()=>inp.click();
 const focusBtn=el('button','К нашему окну',body);focusBtn.style.width='100%';focusBtn.onclick=()=>focus(o,r);
 const controls=el('div','',body);controls.style.marginTop='10px';controls.hidden=true;
 let assembly=null,panels=[],mapCache=new Map(),originals=[],textures=new Set(),disposed=false;
 const q={height:r.height-.025,width:o.width+.36,outerMaterial:'original',innerMaterial:'softLinen',sheerMaterial:'voile',outerColor:'#d2c1ab',innerColor:'#e4d9c8',sheerColor:'#f4eee5',outerTint:false,innerTint:false,sheerTint:false,outer:true,inner:true,sheer:true,gap:.005};
 const inputs={};let pending=0;
 function enqueue(){if(pending)return;pending=requestAnimationFrame(()=>{pending=0;if(active()&&!disposed){try{update()}catch(e){info.textContent=e.message;}}});}
 function row(text){const l=el('label','',controls);l.style.cssText='display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:space-between;margin:8px 0';el('span',text,l);return l;}
 function range(key,text,min,max,step){const l=row(text),n=el('output','',l),v=el('input','',l);v.type='range';v.min=min;v.max=max;v.step=step;v.value=q[key];v.style.width='100%';n.value=Number(q[key]).toFixed(2)+' м';v.oninput=()=>{q[key]=Number(v.value);n.value=q[key].toFixed(2)+' м';enqueue()};inputs[key]=v;}
 function select(key,text,items){const v=el('select','',row(text));for(const [id,label] of items){const x=el('option',label,v);x.value=id;}v.value=q[key];v.onchange=()=>{q[key]=v.value;enqueue()};inputs[key]=v;}
 function check(key,text){const v=el('input','',row(text));v.type='checkbox';v.checked=q[key];v.onchange=()=>{q[key]=v.checked;enqueue()};}
 function color(key,text,tintKey){const v=el('input','',row(text));v.type='color';v.value=q[key];v.oninput=()=>{q[key]=v.value;q[tintKey]=true;enqueue()};}
 range('height','Высота',1.3,Math.max(1.4,r.height-.005),.005);
 range('width','Ширина комплекта',Math.max(.65,o.width*.65),Math.max(1,o.width+1),.01);
 range('gap','Отступ от пола',0,.15,.005);
 const drapes=[['original','Исходная'],...Object.entries(FABRICS).filter(([k,f])=>!f.sheer).map(([k,f])=>[k,f.name])],sheers=Object.entries(FABRICS).filter(([k,f])=>f.sheer).map(([k,f])=>[k,f.name]);
 check('outer','Основные портьеры');select('outerMaterial','Ткань портьер',drapes);color('outerColor','Цвет портьер','outerTint');
 check('inner','Второй слой');select('innerMaterial','Ткань второго слоя',drapes);color('innerColor','Цвет второго слоя','innerTint');
 check('sheer','Тюль');select('sheerMaterial','Тюль',sheers);color('sheerColor','Цвет тюля','sheerTint');
 function mapSet(id){if(!mapCache.has(id)){const maps=fabricMaps(T,id,512);mapCache.set(id,maps);}return mapCache.get(id);}
 function update(){
  const sx=q.width/3.4258467;
  for(const p of panels){
   const {mesh,base,uv,b,h,role}=p,g=mesh.geometry,pa=g.attributes.position;
   const bandTop=Math.min(.16,h*.20),bandBottom=Math.min(.20,h*.20),height=q.height-q.gap;
   const sy=(height-bandTop-bandBottom)/(h-bandTop-bandBottom);
   const id=q[role+'Material'],f=FABRICS[id],original=id==='original';
   const m=mesh.material,changed=p.last!==id;
   if(changed){
    const maps=original?{map:p.originalMap,normalMap:p.originalNormal,roughnessMap:null}:mapSet(id);
    Object.assign(m,maps);m.roughness=original?.85:1;m.sheen=original?.18:f.sheen;m.sheenRoughness=original?.8:f.sheenRoughness;m.anisotropy=original?0:(f.anisotropy||0);m.anisotropyRotation=f?.anisoRotation||0;m.normalScale.setScalar(original?.5:f.normalStrength);
    m.needsUpdate=true;p.last=id;
   }
   m.color.set(q[role+'Tint']?q[role+'Color']:original?'#ffffff':f.color);m.sheenColor.copy(m.color);
   mesh.visible=q[role];
   const tex=g.attributes.uv,met=metrics[mesh.name]||[1,1],tile=original?.20:.05;
   // Cover actual window with the independent sheer, while preserving outer authored positions.
   const localScale=role==='sheer'?(o.width+.10)/(b.max.x-b.min.x):sx;
   for(let i=0;i<pa.count;i++){
    const x=base[i*3],y=base[i*3+1]-b.min.y,z=base[i*3+2];
    const yy=y<=bandBottom?y:y>=h-bandTop?height-(h-y):bandBottom+(y-bandBottom)*sy;
    const xx=role==='sheer'?(x-(b.min.x+b.max.x)/2)*localScale:(x+.04897)*sx;
    // Source depth is preserved; the whole set is offset to the room side of the wall.
    pa.setXYZ(i,xx,yy+q.gap,z+.245);
    if(tex&&uv){tex.setXY(i,uv[i*2]*met[0]*localScale/tile,(uv[i*2+1]*met[1]-(yy-y))/tile);}
   }
   pa.needsUpdate=true;if(tex)tex.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   if(role==='sheer'){
    m.transparent=true;m.opacity=.78;m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true;mesh.castShadow=false;
   }
  }
  const rail=assembly.getObjectByName('CURTAIN006_TRACK');if(rail){rail.scale.x=q.width;rail.position.y=q.height+.008;}
  const ids=new Set(panels.filter(p=>p.mesh.visible).map(p=>q[p.role+'Material']));
  for(const [id,m] of mapCache){if(mapCache.size<=4)break;if(!ids.has(id)){for(const t of Object.values(m))t.dispose();mapCache.delete(id);}}
  invalidate();
 }
 async function load(data){
  if(!active()||disposed)return;
  info.textContent='Загрузка модели…';
  const gltf=await loader.parseAsync(data,'');if(!active()||disposed)return;
  const incoming=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(n=>{if(n.isMesh&&names.includes(n.name))incoming.push(n)});
  if(incoming.length!==5)throw Error('Нужен подготовленный Curtain 006 GLB с 5 полотнами');
  if(assembly){assembly.removeFromParent();for(const p of panels){p.mesh.geometry.dispose();p.mesh.material.dispose();}for(const t of textures)t.dispose();textures.clear();}
  panels=[];assembly=new T.Group();assembly.name='CURTAIN006_AUTHOR_MODEL';
  const tx=o.nz,tz=-o.nx;assembly.position.set(o.x,0,o.z);assembly.rotation.y=Math.atan2(-tz,tx);
  for(const src of incoming){
   const g=src.geometry.clone();g.applyMatrix4(src.matrixWorld);g.computeBoundingBox();const b=g.boundingBox.clone(),base=g.attributes.position.array.slice(),uv=g.attributes.uv?.array.slice();
   const role=src.name==='sheer'?'sheer':src.name.startsWith('outer')?'outer':'inner';
   const originalMap=src.material.map,originalNormal=src.material.normalMap;
   for(const tex of [originalMap,originalNormal])if(tex){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true;textures.add(tex);}
   const m=new T.MeshPhysicalMaterial({side:T.DoubleSide,metalness:0,roughness:.85,sheen:.15,transparent:role==='sheer',opacity:role==='sheer'?.78:1,depthWrite:role!=='sheer'});
   const mesh=new T.Mesh(g,m);mesh.name=src.name;mesh.castShadow=role!=='sheer';mesh.receiveShadow=true;mesh.renderOrder=role==='sheer'?2:0;assembly.add(mesh);
   panels.push({mesh,base,uv,b,h:b.max.y-b.min.y,role,originalMap,originalNormal,last:null});
  }
  const rail=new T.Mesh(new T.BoxGeometry(1,.018,.115),new T.MeshStandardMaterial({color:0xe5e1da,roughness:.75}));rail.name='CURTAIN006_TRACK';rail.position.z=.26;assembly.add(rail);
  // Replace only the old curtains at this exact window.
  for(const child of root.children){if(child!==assembly&&child.position.distanceTo(assembly.position)<.10){child.visible=false;originals.push(child);}}
  root.add(assembly);root.visible=true;controls.hidden=false;
  update();const tris=panels.reduce((a,p)=>a+p.mesh.geometry.index.count/3,0);info.textContent='Curtain 006 · '+Math.round(tris).toLocaleString('ru-RU')+' треуг. · '+Math.round(o.width*1000)+' мм окно';
  focus(o,r);
 }
 inp.onchange=async()=>{try{const f=inp.files?.[0];if(!f)return;remembered=await f.arrayBuffer();await load(remembered.slice(0));}catch(e){info.textContent='Ошибка: '+e.message;}};
 if(remembered)load(remembered.slice(0)).catch(e=>info.textContent=e.message);
 else focus(o,r);
 return ()=>{disposed=true;if(pending)cancelAnimationFrame(pending);panel.remove();};
}
