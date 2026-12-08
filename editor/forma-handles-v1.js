import './forma-material-presets-v2.js';
// FORMA HANDLES 1.0 — original visual reconstructions, metric geometry in metres.
// Local origin is the centre of the spindle on the outside surface of the leaf.
// +X is towards hinge, +Z is outward. No global scene dependencies.
export const HANDLES=[
 ['disc','DISC','Плоский диск',.060,.047,'round','knob'],
 ['cylinder','CYLINDER','Цилиндр',.054,.064,'square','knob'],
 ['slim-disc','SLIM DISC','Тонкий диск',.066,.038,'round','knob'],
 ['button','BUTTON','Кнопка на пластине',.052,.049,'plate','knob'],
 ['knurl','KNURL','Цилиндр с насечкой',.052,.064,'round','knob'],
 ['sphere','SPHERE','Сфера',.056,.067,'round','knob'],
 ['cube','CUBE','Квадратная кнопка',.052,.052,'square','knob'],
 ['soft-cube','SOFT CUBE','Скруглённый квадрат',.057,.057,'square','knob'],
 ['block','BLOCK','Прямоугольный рычаг',.138,.061,'square','lever'],
 ['total','TOTAL','Минимальное основание',.137,.054,'integrated','lever'],
 ['time','TIME','Строгий рычаг',.145,.060,'round','lever'],
 ['blade','BLADE','Тонкая пластина',.145,.060,'round','lever'],
 ['tube','TUBE','Цилиндрический рычаг',.145,.063,'round','lever'],
 ['arc','ARC','Плавный изгиб',.140,.064,'round','lever'],
 ['hexagon','HEXAGON','Шестигранный рычаг',.138,.061,'hex','lever']
].map(([id,name,description,width,projection,rose,kind])=>({id,name,description,width,projection,rose,kind}));
export const FINISHES={
 black:{name:'Матовый чёрный',color:0x212327,metalness:.70,roughness:.43},
 graphite:{name:'Графит',color:0x55595d,metalness:.95,roughness:.33},
 chrome:{name:'Хром',color:0xd9dce1,metalness:1,roughness:.12},
 satin:{name:'Сатин · нержавейка шлифованная FORMA',color:0xb4b9be,metalness:1,roughness:.34},
 brass:{name:'Латунь',color:0xc2a36a,metalness:.98,roughness:.29},
 champagne:{name:'Шампань',color:0xc4b49d,metalness:.94,roughness:.33},
 bronze:{name:'Бронза натуральная · FORMA',color:0xa38765,metalness:1,roughness:.34},
 copper:{name:'Медь',color:0xc78e76,metalness:1,roughness:.34},
 white:{name:'Белый матовый',color:0xecebe5,metalness:.12,roughness:.48}
};
// Hardware uses the same canonical PBR records as the FORMA materials catalog.
const metalMapCache=new WeakMap();
export function handleMaterial(T,finish='satin'){
 const f=FINISHES[finish]||FINISHES.satin,ids={satin:'forma-metal-stainless-brushed',bronze:'forma-metal-bronze',copper:'forma-metal-copper'};
 const id=ids[finish],lib=globalThis.FormaMaterialPresets,e=id&&lib?.entries?.find(x=>x.id===id),p=e?{...e,...lib.metalFinish(e,'semi')}:null;
 const m=new T.MeshPhysicalMaterial({color:p?.color??f.color,metalness:p?.metalness??f.metalness,roughness:p?.roughness??f.roughness,anisotropy:p?.anisotropy??(['satin','graphite','brass','bronze','champagne'].includes(finish)?.35:0),clearcoat:finish==='white'?.12:0});
 if(id)m.userData.formaMaterialId=id;
 if(p&&typeof document!=='undefined'&&T.TextureLoader){
  let cache=metalMapCache.get(T);if(!cache){cache=new Map();metalMapCache.set(T,cache)}
  if(!cache.has(id))cache.set(id,lib.record(id).then(rec=>{const loader=new T.TextureLoader(),out={};for(const k of ['normalMap','roughnessMap','metalnessMap','bumpMap'])if(rec.maps[k])out[k]=loader.load(rec.maps[k]);return out;}).catch(err=>{cache.delete(id);console.warn('FORMA hardware maps',err);return null;}));
  cache.get(id).then(maps=>{if(!maps)return;Object.assign(m,maps);m.normalScale.set(p.normal??.22,p.normal??.22);m.bumpScale=.00006;m.needsUpdate=true;});
 }return m;
}
export function buildHandle(T,id='block',options={}){
 const spec=HANDLES.find(d=>d.id===id)||HANDLES[8],finish=options.finish||'satin',rose=options.rose||spec.rose;
 const root=new T.Group();root.name='FORMA_HANDLE_'+spec.id;root.userData={handleId:spec.id,finish,rose,nominalWidth:spec.width,nominalProjection:spec.projection};
 const metal=handleMaterial(T,finish),dark=new T.MeshStandardMaterial({color:0x242527,roughness:.66,metalness:.4});
 function add(geo,mat,name,x=0,y=0,z=0){let m=new T.Mesh(geo,mat);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;root.add(m);return m;}
 function rounded(w,h,d,x,y,z,r=.0015,mat=metal,name='body'){
  r=Math.min(r,w*.45,h*.45,d*.45);
  const c=Math.min(r,w/3,h/3),a=w/2-r,b=h/2-r;
  const shape=new T.Shape();shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:5,steps:1,curveSegments:8});
  g.translate(0,0,-d/2+r);return add(g,mat,name,x,y,z);
 }
 function lathe(profile,name,mat=metal,segments=72,x=0,y=0,z=0){
  const g=new T.LatheGeometry(profile.map(([r,a])=>new T.Vector2(r,a)),segments);g.rotateX(Math.PI/2);return add(g,mat,name,x,y,z);
 }
 function disk(r,depth,z,name,edge=.001,mat=metal){
  edge=Math.min(edge,depth*.45,r*.15);return lathe([[0,0],[r-edge,0],[r,edge],[r,depth-edge],[r-edge,depth],[0,depth]],name,mat,72,0,0,z);
 }
 function spindle(r,z,depth){return disk(r,depth,z,'spindle',.0008)}
 let base=.006;
 if(rose==='integrated'){disk(.014,.002,0,'minimal_gasket',.0004,dark);base=.002;}
 else if(rose==='square'){rounded(.052,.052,.001,0,0,.0005,.00025,dark,'gasket');rounded(.052,.052,.006,0,0,.004,.0015,metal,'square_rose');base=.007;}
 else if(rose==='plate'){rounded(.048,.094,.001,0,-.013,.0005,.0003,dark,'plate_gasket');rounded(.048,.094,.005,0,-.013,.0035,.0012,metal,'backplate');base=.006;}
 else if(rose==='hex'){lathe([[0,0],[.027,0],[.028,.001],[.028,.005],[.027,.006],[0,.006]],'hex_rose',metal,6);base=.006;}
 else {disk(.026,.001,0,'gasket',.0003,dark);disk(.026,.005,.001,'round_rose',.0009);base=.006;}
 const type=spec.id;
 if(type==='disc'||type==='slim-disc'){let r=type==='disc'?.030:.033,th=type==='disc'?.015:.009,tip=spec.projection;spindle(.011,base,tip-th-base);disk(r,th,tip-th,'disc_grip',type==='disc'?.0025:.0016);}
 else if(type==='cylinder'||type==='button'){let r=type==='button'?.026:.027,th=type==='button'?.026:.040,tip=spec.projection;spindle(.011,base,tip-th-base);lathe([[0,0],[r-.002,0],[r-.0005,.001],[r,.003],[r,th-.003],[r-.001,th-.001],[r-.003,th],[0,th]],'cylinder_grip',metal,72,0,0,tip-th);}
 else if(type==='knurl'){
  spindle(.011,base,.018);let z0=.024,L=.038,r=.025;
  disk(.025,.003,z0,'rear_ring',.0008);disk(.025,.003,z0+L-.001,'front_ring',.0008);
  // One indexed diamond knurl surface: actual raised diamond facets, not bump texture.
  let verts=[],idx=[],N=128,M=32;
  for(let j=0;j<=M;j++)for(let i=0;i<N;i++){let a=2*Math.PI*i/N,zz=z0+.002+(L-.003)*j/M;let u=(i+j)%4,v=(i-j+M*4)%4,peak=(u===0&&v===0)?1:(u===2&&v===2)?.12:.45,rr=r-.0012+.0016*peak;verts.push(rr*Math.cos(a),rr*Math.sin(a),zz);}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*N+i,b=j*N+(i+1)%N,c=b+N,d=a+N;idx.push(a,b,c,a,c,d)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);let uv=[];for(let j=0;j<=M;j++)for(let i=0;i<N;i++)uv.push(i/N,j/M);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));let flat=g.toNonIndexed();flat.computeVertexNormals();g.dispose();add(flat,metal,'diamond_knurl');
 }else if(type==='sphere'){spindle(.011,base,.019);const g=new T.SphereGeometry(.028,48,32);add(g,metal,'sphere_grip',0,0,.039);}
 else if(type==='cube'||type==='soft-cube'){let size=type==='cube'?.052:.057,th=type==='cube'?.029:.034,r=type==='cube'?.0018:.0065;spindle(.011,base,spec.projection-th-base);rounded(size,size,th,0,0,spec.projection-th/2,r,metal,'square_grip');}
 else{
  const z=spec.projection-.012,x0=.001,end=spec.width-.018;
  if(type==='block'||type==='time'||type==='total'||type==='blade'){
   const h=type==='blade'?.010:type==='time'?.020:type==='total'?.018:.024,th=type==='blade'?.010:.021,rad=type==='blade'?.0014:.002;
   rounded(.022,h,Math.max(.018,z-base),0,0,(z+base)/2,rad,metal,'lever_neck');
   rounded(end,h,th,end/2-.006,0,z,rad,metal,'lever_grip');
   if(type==='total')rounded(.024,.022,.005,0,0,.004,.0012,metal,'concealed_base');
  }else if(type==='tube'){
   spindle(.0105,base,z-base);let g=new T.CylinderGeometry(.0105,.0105,end,48);g.rotateZ(Math.PI/2);add(g,metal,'tube_grip',end/2-.005,0,z);for(let x of [-.005,end-.005])add(new T.SphereGeometry(.0105,32,16),metal,'tube_end',x,0,z);
  }else if(type==='arc'){
   let curve=new T.CatmullRomCurve3([new T.Vector3(0,0,base),new T.Vector3(0,0,z-.012),new T.Vector3(.025,.002,z),new T.Vector3(.078,.003,z+.001),new T.Vector3(end,0,z-.006)]);
   add(new T.TubeGeometry(curve,48,.010,24,false),metal,'curved_lever');add(new T.SphereGeometry(.010,32,16),metal,'rounded_end',end,0,z-.006);
  }else{
   spindle(.010,base,z-base);let g=new T.CylinderGeometry(.0115,.0115,end,6);g.rotateZ(Math.PI/2);add(g,metal,'hexagonal_grip',end/2-.004,0,z);for(let x of [-.005,end-.003]){let cap=new T.CylinderGeometry(.0108,.0115,.002,6);cap.rotateZ(Math.PI/2);add(cap,metal,'hex_end_bevel',x,0,z)}
  }
 }
 return root;
}
export function attachHandlePair(T,leaf,id,{x=0,y=1,thickness=.04,hingeSign=1,finish='satin',rose}={}){
 const pair=new T.Group();pair.name='FORMA_HANDLE_PAIR';pair.userData={handleId:id,finish,thickness};
 for(let side of [-1,1]){let m=buildHandle(T,id,{finish,rose});m.position.set(x,y,side*thickness/2);m.scale.set(hingeSign,1,side);pair.add(m);}
 leaf.add(pair);return pair;
}
