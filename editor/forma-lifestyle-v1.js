/* FORMA Lifestyle — metric authored 3D, no external dependencies. */
export const LIFESTYLE=[
 ['life-lounger','Шезлонг · тик и графит',.78],
 ['life-lounger-throw','Шезлонг с льняным пледом',.78],
 ['life-side-table','Круглый столик · графит',.56],
 ['life-wine','Бокал вина',.086],
 ['life-book','Раскрытая книга',.34],
 ['life-dining','Обеденный стол · тик',2.05],
 ['life-chair','Кресло · ткань и металл',.59],
 ['life-patio-sofa','Уличный диван · графит и лён',2.12],
 ['life-patio-coffee-table','Журнальный стол · тик и графит',1.1],
 ['life-place','Сервировка · керамика и приборы',.45],
 ['life-carafe','Графин с водой и лимоном',.16],
 ['life-coffee','Чашка кофе с блюдцем',.17],
 ['life-basket','Плетёная корзина с полотенцем',.44],
 ['life-bike','Городской велосипед',1.94],
 ['life-lantern','Фонарь со свечой',.22],
 ['life-cushion','Льняная подушка',.45],
 ['life-vogue','Range Rover Vogue · графит (процедурная модель)',2.08]
].map(([id,name,width])=>({id,name,width,group:id==='life-vogue'?'transport':'lifestyle',native:true}));
export const lifestyleById=id=>LIFESTYLE.find(o=>o.id===id)||null;
export const LIFESTYLE_PRESETS=[
 {id:'life-set-relax',name:'Отдых на террасе',description:'Два шезлонга, плед, столик, бокал, книга, фонарь'},
 {id:'life-set-dining',name:'Обед на террасе',description:'Стол, четыре кресла, сервировка, графин'},
 {id:'life-set-coffee',name:'Утренний кофе',description:'Два кресла, столик, чашки и книга'}
];
const P=(type,x,y,z,rotation=0)=>({type,x,y,z,rotation});
export function lifestyleParts(id){return id==='life-set-relax'?[
 P('life-lounger-throw',-.86,0,0),P('life-lounger',.86,0,.07),P('life-side-table',0,0,-.35),
 P('life-wine',-.12,.49,-.37),P('life-book',.11,.49,-.35,-15),P('life-lantern',1.47,0,-.68)
 ]:id==='life-set-dining'?[
 P('life-dining',0,0,0),P('life-chair',-.57,0,.87,180),P('life-chair',.57,0,.87,180),
 P('life-chair',-.57,0,-.87,0),P('life-chair',.57,0,-.87,0),
 ...[-.57,.57].flatMap(x=>[-.24,.24].map(z=>P('life-place',x,.755,z,z>0?180:0))),P('life-carafe',0,.755,0)
 ]:id==='life-set-coffee'?[
 P('life-chair',-.82,0,0,70),P('life-chair',.82,0,0,-70),P('life-side-table',0,0,0),
 P('life-coffee',-.12,.49,-.06),P('life-coffee',.12,.49,.06),P('life-book',0,.49,.11,12)
 ]:lifestyleById(id)?[P(id,0,0,0)]:[]}
export function lifestylePlacements(id,x,y,idFactory,base=0){return lifestyleParts(id).map(p=>({id:idFactory(),type:p.type,x:x+p.x,y:y+p.z,elevation:base+p.y,width:lifestyleById(p.type).width,rotation:p.rotation}));}
export function createLifestyle(T,id,{mobile=false,vehicleStyle='legacy'}={}){
 if(!lifestyleById(id))return null;
 const g=new T.Group();g.name=id;const seg=mobile?20:36,clothSeg=mobile?16:30;
 const M=(color,roughness=.8,metalness=0,other={})=>new T.MeshStandardMaterial({color,roughness,metalness,...other});
 const metal=M('#242725',.37,.72),teak=M('#a48764',.72),grain=M('#806345',.8),linen=M('#c2bbae',.94),seam=M('#918a7d',.91),ivory=M('#e4ded1',.55),black=M('#171c1b',.85),glass=M('#d2e4df',.08,.05,{transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false}),wine=M('#652d35',.23,.02,{transparent:true,opacity:.84}),paper=M('#e4dfcf',.96),cover=M('#59635a',.82),steel=M('#b4b7b4',.29,.85),water=M('#c1d8d6',.17,0,{transparent:true,opacity:.48,depthWrite:false}),lemon=M('#cdbd66',.79),coffee=M('#634735',.36),wax=M('#e5ddc5',.85);
 const materials=[metal,teak,grain,linen,seam,ivory,black,glass,wine,paper,cover,steel,water,lemon,coffee,wax];
 // Deterministic fine woven and wood relief. Canvas textures owned by this instance.
 const texture=(woven)=>{const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');const a=ctx.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4;let v=woven?143+17*Math.cos(x*Math.PI/2)*Math.sin(y*Math.PI/2)+8*Math.sin(x*13+y*7):143+20*Math.sin(x*.6+2*Math.sin(y*.06))+8*Math.sin(x*1.8+y*.03);a.data[i]=a.data[i+1]=a.data[i+2]=v;a.data[i+3]=255}ctx.putImageData(a,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(woven?4:1,woven?4:1);(g.userData.textures||(g.userData.textures=[])).push(t);return t};
 if(typeof document!=='undefined'){if(/lounger|chair|cushion|basket|place|patio-sofa/.test(id)){const t=texture(true);for(const m of [linen,cover]){m.bumpMap=t;m.bumpScale=.0015}}if(/lounger|dining|chair|basket|patio/.test(id)){const t=texture(false);for(const m of [teak,grain]){m.bumpMap=t;m.bumpScale=.002}}}
 const mesh=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=!mat.transparent;m.receiveShadow=true;g.add(m);return m};
 const box=(x,y,z,w,h,d,m,rx=0,ry=0,rz=0)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
 const cyl=(x,y,z,r1,r2,h,m,rx=0,ry=0,rz=0,n=seg)=>mesh(new T.CylinderGeometry(r1,r2,h,n),m,x,y,z,rx,ry,rz);
 const tube=(pts,r,mat,steps=20)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),steps,r,mobile?5:8,false),mat);
 const rod=(a,b,r,m)=>{let A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);let o=mesh(new T.CylinderGeometry(r,r,d.length(),mobile?8:12),m,...A.clone().add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
 const ring=(x,y,z,r,t,m,rx=Math.PI/2,ry=0,rz=0)=>mesh(new T.TorusGeometry(r,t,mobile?6:10,seg),m,x,y,z,rx,ry,rz);
 const lathe=(pts,m,x=0,y=0,z=0)=>mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg),m,x,y,z);
 const cushion=(x,y,z,w,h,d,m,rx=0)=>{const a=mesh(new T.SphereGeometry(1,seg,Math.max(10,seg/2)),m,x,y,z,rx),p=a.geometry.attributes.position;const f=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k);for(let i=0;i<p.count;i++)p.setXYZ(i,f(p.getX(i),.45)*w/2,f(p.getY(i),.72)*h/2,f(p.getZ(i),.45)*d/2);p.needsUpdate=true;a.geometry.computeVertexNormals();return a};
 const cloth=(w,d,fn,mat,x=0,y=0,z=0)=>{const n=clothSeg,vs=[],uv=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const u=j/n,v=i/n;vs.push(x+(u-.5)*w,y+fn(u,v),z+(v-.5)*d);uv.push(u,v);if(i<n&&j<n){let a=i*(n+1)+j;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();const mm=mat.clone();mm.side=T.DoubleSide;materials.push(mm);return mesh(geo,mm)};
 if(id==='life-lounger'||id==='life-lounger-throw'){
  for(const x of [-.33,.33]){box(x,.30,.04,.036,.045,1.98,metal);for(const z of [-.77,.77]){box(x,.15,z,.044,.30,.044,metal,0,0,x>0?-.05:.05);box(x,.013,z,.052,.025,.055,black)}}
  for(const z of [-.77,.72])box(0,.286,z,.68,.035,.04,metal);
  for(let i=0;i<16;i++)box(0,.337,-.37+i*.081,.65,.031,.066,i%5===0?grain:teak);
  cushion(0,.399,.24,.64,.105,1.24,linen);
  const angle=.54;for(const x of [-.32,.32])rod([x,.34,-.35],[x,.81,-1.12],.019,metal);
  for(let i=0;i<10;i++){const t=i/9;box(0,.36+t*.45,-.35-t*.77,.65,.032,.069,teak,angle)}
  cushion(0,.61,-.74,.64,.11,.89,linen,angle);
  for(const x of [-.29,.29]){tube([[x,.42,-.35],[x,.45,.12],[x,.42,.82]],.004,seam,12);tube([[x,.44,-.38],[x,.65,-.73],[x,.87,-1.10]],.004,seam,12)}
  if(id==='life-lounger-throw'){const fold=(u,v)=>.025*Math.sin(37*u+4*v)+.012*Math.sin(20*v+15*u)-.26*Math.pow(Math.max(0,(u-.73)/.27),1.7);cloth(.91,.82,fold,cover,.07,.47,.40);for(let i=0;i<23;i++){const u=i/22,x=.07+(u-.5)*.91,y=.47+fold(u,1);rod([x,y,.81],[x+.006,y-.019,.85],.0015,seam)}}
 }else if(id==='life-side-table'){
  cyl(0,.465,0,.28,.28,.05,metal);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;rod([Math.sin(a)*.18,.445,Math.cos(a)*.18],[Math.sin(a)*.245,.017,Math.cos(a)*.245],.015,metal)}ring(0,.12,0,.195,.009,metal);
 }else if(id==='life-wine'){
  cyl(0,.004,0,.035,.04,.007,glass);cyl(0,.053,0,.004,.005,.099,glass);
  lathe([[.005,.1],[.024,.111],[.038,.135],[.042,.163],[.036,.203],[.032,.225],[.0305,.225],[.0345,.202],[.0405,.163],[.0365,.136],[.022,.113],[.005,.102]],glass);
  lathe([[0,.109],[.022,.113],[.035,.136],[.039,.163],[.037,.174],[0,.174]],wine);ring(0,.225,0,.031,.001,glass);
 }else if(id==='life-book'){
  for(const s of [-1,1]){box(s*.087,.006,0,.17,.012,.225,cover,0,0,s*.07);for(let i=0;i<(mobile?6:12);i++)box(s*.084,.015+i*.0016,0,.164,.0012,.219,paper,0,0,s*.07);for(let j=0;j<12;j++)box(s*.087,.037,-.079+j*.013,.118-(j%4)*.012,.0005,.0018,seam,0,0,s*.07)}
  tube([[0,.028,-.11],[0,.027,0],[0,.028,.11]],.003,grain);
 }else if(id==='life-dining'){
  for(let i=0;i<12;i++)box(-.94+i*.171,.725,0,.16,.06,.94,i%4===0?grain:teak);
  for(const x of [-.87,.87])for(const z of [-.38,.38]){box(x,.35,z,.065,.70,.065,metal);box(x,.015,z,.07,.025,.07,black)}
  for(const z of [-.38,.38])box(0,.67,z,1.8,.055,.045,metal);
 }else if(id==='life-patio-sofa'){
  for(const x of [-.97,.97])for(const z of [-.34,.34])box(x,.16,z,.055,.32,.055,metal);
  box(0,.32,0,2.02,.07,.80,metal);for(let i=0;i<11;i++)box(0,.37,-.33+i*.065,1.94,.033,.055,teak);
  for(const x of [-.99,.99]){box(x,.59,0,.06,.045,.82,teak);for(const z of [-.34,.34])rod([x,.33,z],[x,.60,z],.022,metal);}
  for(const x of [-.64,0,.64]){cushion(x,.445,.04,.61,.16,.72,linen);cushion(x,.68,-.29,.61,.39,.16,linen,-.13);}
  for(const x of [-.78,.73])cushion(x,.69,-.15,.33,.30,.12,cover,-.16);
  cloth(.60,.70,(u,v)=>.012*Math.sin(u*21+v*8)-.18*Math.pow(Math.max(0,(v-.8)/.2),2),cover,.63,.545,.17);
 }else if(id==='life-patio-coffee-table'){
  for(const x of [-.49,.49])for(const z of [-.26,.26])box(x,.185,z,.045,.37,.045,metal);
  for(let i=0;i<8;i++)box(0,.39,-.285+i*.081,1.1,.038,.073,i%4===0?grain:teak);
  for(const z of [-.26,.26])box(0,.325,z,1.0,.035,.035,metal);
 }else if(id==='life-chair'){
  for(const x of [-.26,.26])for(const z of [-.22,.22])rod([x*.88,.42,z],[x,.018,z*1.12],.017,metal);
  for(const x of [-.26,.26]){rod([x,.40,-.22],[x,.88,-.28],.017,metal);tube([[x,.45,.24],[x,.65,.19],[x,.66,-.24]],.018,metal)}
  box(0,.42,0,.52,.045,.51,teak);cushion(0,.475,0,.51,.085,.49,linen);cushion(0,.70,-.24,.50,.34,.10,linen,-.10);
 }else if(id==='life-place'){
  lathe([[0,.005],[.105,.005],[.15,.013],[.17,.032],[.17,.036],[.15,.032],[.106,.014],[0,.014]],ivory);
  lathe([[0,.017],[.066,.017],[.10,.026],[.106,.043],[.105,.046],[.096,.031],[0,.022]],ivory);
  box(.195,.014,0,.017,.012,.19,steel);box(-.193,.012,0,.013,.009,.18,steel);
  for(let i=0;i<4;i++)box(-.205+i*.008,.017,-.082,.003,.005,.045,steel);
  cloth(.12,.135,(u,v)=>.013*Math.sin(8*u),linen,.02,.051,0);
 }else if(id==='life-carafe'){
  lathe([[0,.004],[.073,.004],[.076,.012],[.075,.16],[.058,.22],[.037,.25],[.038,.30],[.043,.31],[.043,.315],[.04,.315],[.035,.30],[.033,.25],[.054,.22],[.071,.16],[.069,.012],[0,.009]],glass);
  lathe([[0,.009],[.069,.009],[.071,.16],[.065,.19],[0,.19]],water);ring(0,.315,0,.041,.002,glass);cyl(.024,.158,.02,.036,.036,.006,lemon,Math.PI/2,.3,.6);
 }else if(id==='life-coffee'){
  lathe([[0,.003],[.073,.003],[.085,.013],[.084,.017],[.068,.012],[0,.009]],ivory);
  lathe([[0,.012],[.028,.012],[.044,.037],[.046,.078],[.044,.080],[.041,.076],[.04,.039],[.026,.018],[0,.018]],ivory);ring(.047,.053,0,.023,.006,ivory,0,0,0);cyl(0,.064,0,.04,.04,.003,coffee);
 }else if(id==='life-basket'){
  const n=mobile?14:22;for(let j=0;j<n;j++){let y=.025+j*.013,r=.15+y*.20;ring(0,y,0,r,.008,j%2?teak:grain)}
  for(let j=0;j<24;j++){let a=j*Math.PI/12;rod([.15*Math.cos(a),.02,.15*Math.sin(a)],[.21*Math.cos(a),.31,.21*Math.sin(a)],.0045,grain)}
  cyl(0,.015,0,.15,.15,.025,grain);tube([[-.21,.31,0],[-.18,.45,0],[0,.52,0],[.18,.45,0],[.21,.31,0]],.014,teak);cloth(.35,.30,(u,v)=>.025*Math.sin(20*u)-.10*Math.max(0,v-.65),linen,0,.335,0);
 }else if(id==='life-bike'){
  const A=[-.66,.34,0],B=[.66,.34,0],C=[-.19,.36,0],D=[-.36,.91,0],E=[.42,.87,0];
  for(const x of [-.66,.66]){ring(x,.34,0,.311,.029,black,0);ring(x,.34,0,.28,.009,steel,0);cyl(x,.34,0,.037,.037,.13,metal,Math.PI/2);for(let i=0;i<(mobile?12:24);i++){const a=i*2*Math.PI/(mobile?12:24);rod([x,.34,.012*(i%2?-1:1)],[x+.28*Math.cos(a),.34+.28*Math.sin(a),0],.0018,steel)}}
  for(const [a,b,r] of [[A,C,.014],[A,D,.014],[C,D,.022],[C,E,.025],[D,E,.021],[B,E,.018]])rod(a,b,r,metal);
  rod(D,[-.40,1.02,0],.014,steel);cushion(-.41,1.025,0,.25,.06,.15,black);rod(E,[.46,1.03,0],.017,steel);tube([[.46,1.03,-.28],[.47,1.04,0],[.46,1.03,.28]],.014,metal);
  for(const z of [-.25,.25])cyl(.46,1.03,z,.022,.022,.10,black,Math.PI/2);ring(C[0],C[1],.055,.096,.007,steel,0);ring(A[0],A[1],.055,.048,.006,steel,0);
  rod([C[0],C[1]+.095,.055],[A[0],A[1]+.048,.055],.0035,black);rod([C[0],C[1]-.095,.055],[A[0],A[1]-.048,.055],.0035,black);
  for(const z of [-.12,.12]){rod([C[0],C[1],0],[C[0]+.095*(z>0?1:-1),C[1]-.12,z],.01,steel);box(C[0]+.095*(z>0?1:-1),C[1]-.12,z,.10,.025,.08,black)}
  tube([[.45,1.02,0],[.32,.94,.035],[-.05,.81,.04],[-.35,.72,.04]],.003,black);
 }else if(id==='life-vogue'){
  // Authored SUV approximation: 5.05 x 2.08 x 1.84 m, full wheel geometry,
  // separate glazed cabin, panel shutlines, grilles, lamps, mirrors and rims.
  const modern=vehicleStyle==='l460';const paint=new T.MeshPhysicalMaterial({color:modern?'#23282a':'#464b4e',roughness:.25,metalness:.66,clearcoat:1,clearcoatRoughness:.13,envMapIntensity:1.25}),trim=M('#171b1c',.34,.45),rubber=M('#222322',.87),rim=M('#a6a9a7',.28,.83),tint=new T.MeshPhysicalMaterial({color:'#263235',roughness:.13,metalness:.18,clearcoat:1,clearcoatRoughness:.09,envMapIntensity:1.2}),red=M('#792d2f',.22,.1),led=M('#e0e5df',.2,.12);
  materials.push(paint,trim,rubber,rim,tint,red,led);
  const loft=(sections,mat)=>{const vs=[],ix=[];for(const [z,w,lo,hi] of sections){const r=.10;vs.push(-w+r,lo,z,w-r,lo,z,w,lo+r,z,w,hi-r,z,w-r,hi,z,-w+r,hi,z,-w,hi-r,z,-w,lo+r,z);}for(let i=0;i<sections.length-1;i++)for(let j=0;j<8;j++){const a=i*8+j,b=i*8+(j+1)%8;ix.push(a,b,a+8,b,b+8,a+8);}for(let j=1;j<7;j++){ix.push(0,j+1,j);const k=(sections.length-1)*8;ix.push(k,k+j,k+j+1)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(ix);geo.computeVertexNormals();const m=mat.clone();m.side=T.DoubleSide;materials.push(m);mesh(geo,m)};
  // Fine longitudinal cross-sections with curved shoulders and actual wheel openings.
  const shell=(sections,mat,arches=false)=>{
   const vs=[],ix=[],ringN=20,steps=mobile?76:120;
   for(let k=0;k<=steps;k++){
    const z=sections[0][0]+(sections.at(-1)[0]-sections[0][0])*k/steps;
    let n=0;while(n<sections.length-2&&z>sections[n+1][0])n++;
    const a=sections[n],b=sections[n+1],t=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0]))),u=t*t*(3-2*t);
    const w=a[1]+(b[1]-a[1])*u,hi=a[3]+(b[3]-a[3])*u;
    let lo=a[2]+(b[2]-a[2])*u;
    if(arches)for(const center of [-1.55,1.52]){const d=Math.abs(z-center);if(d<.455)lo=Math.max(lo,.39+Math.sqrt(.455*.455-d*d));}
    const r=Math.min(.115,(hi-lo)*.24), mid=(hi+lo)/2,half=(hi-lo)/2;
    for(let j=0;j<ringN;j++){const angle=-Math.PI/2+2*Math.PI*j/ringN,cs=Math.cos(angle),sn=Math.sin(angle);const f=(v)=>Math.sign(v)*Math.pow(Math.abs(v),.28);vs.push((w-r)*f(cs)+r*cs,mid+(half-r)*f(sn)+r*sn,z);}
    if(k)for(let j=0;j<ringN;j++){const q=(k-1)*ringN+j,r0=(k-1)*ringN+(j+1)%ringN;ix.push(q,r0,q+ringN,r0,r0+ringN,q+ringN);}
   }
   for(let j=1;j<ringN-1;j++){ix.push(0,j+1,j);const q=steps*ringN;ix.push(q,q+j,q+j+1);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(geo,mat);
  };
  shell([[-2.52,.79,.49,.91],[-2.38,.94,.39,1.025],[-1.6,1.01,.40,1.075],[-.4,.995,.43,1.10],[1.55,1.005,.41,1.10],[2.36,.95,.42,1.025],[2.52,.81,.51,.94]],paint,true);
  shell([[-2.08,.80,1.02,1.115],[-1.23,.86,1.06,1.74],[-.78,.87,1.08,1.80],[1.72,.84,1.09,1.76],[2.21,.79,1.09,1.28]],tint);
  shell([[-1.24,.85,1.72,1.77],[-.8,.88,1.76,1.83],[1.65,.85,1.73,1.81],[1.95,.79,1.70,1.76]],paint);
  for(const x of [-1,1]){
   const sx=x*.998;box(sx,.55,0,.045,.10,2.0,trim);box(x*.997,1.095,.35,.023,.033,3.05,rim);
   for(const z of [-.73,.61,1.60]){box(x*.859,1.46,z,.036,.53,.065,trim);box(sx,.98,z+.24,modern?.009:.025,modern?.022:.035,.17,modern?paint:trim)}
   for(const z of [-1.55,1.52]){
    cyl(x*.91,.395,z,.395,.395,.235,rubber,0,0,Math.PI/2);ring(x*1.011,.395,z,.355,.036,rubber,0,Math.PI/2);
    cyl(x*1.037,.39,z,.285,.285,.035,rim,0,0,Math.PI/2);
    cyl(x*1.058,.39,z,.255,.255,.015,trim,0,0,Math.PI/2);
    cyl(x*1.065,.39,z,.205,.205,.012,metal,0,0,Math.PI/2);for(let i=0;i<10;i++){const a=i*Math.PI/5;rod([x*1.069,.39+Math.cos(a)*.073,z+Math.sin(a)*.073],[x*1.069,.39+Math.cos(a+.15)*.255,z+Math.sin(a+.15)*.255],.018,rim)}
    cyl(x*1.076,.39,z,.064,.064,.018,rim,0,0,Math.PI/2);
    for(let i=0;i<=24;i++){const a=Math.PI*i/24;const y=.39+.43*Math.sin(a),zz=z+.43*Math.cos(a);const b=Math.PI*(i+1)/24;if(i<24)rod([x*1.025,y,zz],[x*1.025,.39+.43*Math.sin(b),z+.43*Math.cos(b)],.021,trim);}
   }
   rod([x*.85,1.28,-.99],[x*1.10,1.32,-1.04],.035,trim);cushion(x*1.11,1.35,-1.05,.22,.13,.30,paint);box(x*1.13,1.35,-.91,.17,.08,.012,rim);
   if(modern){box(x*.735,.995,-2.49,.45,.105,.046,trim);box(x*.735,1.015,-2.524,.405,.032,.015,led);box(x*.91,.98,2.497,.055,.29,.045,trim);box(x*.91,.98,2.523,.023,.255,.009,red);}else{box(x*.72,.97,-2.495,.42,.13,.045,trim);box(x*.72,.98,-2.522,.36,.071,.018,led);box(x*.79,.99,2.485,.22,.19,.034,red);box(x*.79,.99,2.505,.18,.04,.012,led);}
  }
  box(0,.96,-2.48,.85,.21,.06,trim);if(modern){for(let r=0;r<4;r++)for(let k=0;k<11;k++)box(-.37+k*.074,.892+r*.044,-2.516,.055,.018,.017,metal);box(0,1.063,-2.51,.97,.018,.018,trim);box(0,1.08,2.508,1.69,.045,.025,trim);}else for(let i=0;i<8;i++)box(0,.88+i*.024,-2.518,.81,.008,.018,rim);box(0,.56,-2.51,1.24,.16,.055,trim);box(0,.60,2.50,1.40,.12,.06,trim);
  box(0,.71,2.527,.46,.11,.018,ivory);box(0,.69,-2.53,.46,.11,.018,ivory);if(!modern)box(0,.98,2.51,.75,.027,.022,rim);
  if(!modern)for(const x of [-.62,.62])box(x,1.821,.43,.036,.026,2.38,trim);
  box(0,1.828,.08,1.12,.009,1.85,tint);
 }else if(id==='life-lantern'){
  box(0,.018,0,.22,.036,.22,metal);box(0,.31,0,.22,.03,.22,metal);for(const x of [-.095,.095])for(const z of [-.095,.095])box(x,.165,z,.014,.29,.014,metal);
  for(const x of [-.099,.099])box(x,.165,0,.003,.255,.18,glass);for(const z of [-.099,.099])box(0,.165,z,.18,.255,.003,glass);cyl(0,.085,0,.042,.042,.10,wax);cyl(0,.138,0,.0018,.0018,.012,black);ring(0,.37,0,.042,.007,metal,0);
 }else if(id==='life-cushion'){cushion(0,.07,0,.45,.14,.43,linen)}
 // Combine by material to limit draw calls. Retain UV, normal and metric geometry.
 const buckets=new Map();g.updateMatrixWorld(true);
 for(const o of [...g.children]){const m=o.material,v=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();v.applyMatrix4(o.matrix);const p=v.attributes.position,u=v.attributes.uv;if(!v.attributes.normal)v.computeVertexNormals();const n=v.attributes.normal,b=buckets.get(m)||{p:[],n:[],uv:[]};for(let i=0;i<p.count;i++){b.p.push(p.getX(i),p.getY(i),p.getZ(i));b.n.push(n.getX(i),n.getY(i),n.getZ(i));b.uv.push(u?u.getX(i):0,u?u.getY(i):0)}buckets.set(m,b);v.dispose();o.geometry.dispose();g.remove(o)}
 for(const [m,b] of buckets){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));mesh(geo,m)}
 for(const m of materials)if(!buckets.has(m))m.dispose();
 return g;
}
export function lifestyleCard(id){const s=lifestyleById(id),p=LIFESTYLE_PRESETS.find(x=>x.id===id);return s||p}

// Iowa: use the existing paved garden terrace, not the entrance or driveway.
// One-time migration: never duplicate or move user-edited objects on reopening.
export function seedIowaLifestyle(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||project.site?.width!==40||project.site?.height!==48||!Array.isArray(extra))return false;
 const marker=key+':lifestyle-r5';
 if(storage.getItem(marker))return false;
 const patio=project.objects?.find(o=>o.id==='iowa-pave-37'&&o.catalogId==='concrete-pavers');
 if(!patio||!Array.isArray(patio.points)||patio.points.length!==2||Math.abs(patio.points[0].x-11.1)>.3||Math.abs(patio.points[0].y-6.7)>.3||Math.abs(patio.points[1].x-17.5)>.3||Math.abs(patio.points[1].y-6.7)>.3)return false;
 let n=0;const makeId=()=> 'iowa-life-r5-'+(++n);
 const items=[...lifestylePlacements('life-set-relax',12.65,6.15,makeId,.008),...lifestylePlacements('life-set-dining',16.05,6.15,makeId,.008)];
 const existing=new Set(extra.map(o=>o.id));
 const added=items.filter(o=>!existing.has(o.id));
 if(extra.some(o=>lifestyleById(o.type)&&!String(o.id).startsWith('iowa-life-r5-')&&o.x>10.5&&o.x<18&&o.y>4.5&&o.y<8.7)){storage.setItem(marker,'1');return false;}
 extra.push(...added);storage.setItem('forma-landscape-3d-extra-v1-iowa-premium-garden-r1',JSON.stringify(extra));storage.setItem(marker,'1');
 return added.length>0;
}

export function seedIowaVehicle(project,extra,key,storage=localStorage){
 if(project?.house?.modelKey!=='import-iowa-graphite-r1'||!Array.isArray(extra))return false;
 const marker=key+':vehicle-r8';if(storage.getItem(marker))return false;
 const original=extra.find(o=>o.id==='iowa-vogue-r6'&&o.type==='life-vogue');if(original&&Math.abs(original.x-23.25)<.05&&Math.abs(original.y-39.7)<.05&&Number(original.rotation||0)===0){original.rotation=180;storage.setItem('forma-landscape-3d-extra-v1-iowa-premium-garden-r1',JSON.stringify(extra));}
 if(!extra.some(o=>o.type==='life-vogue'||o.type==='car')){
  extra.push({id:'iowa-vogue-r6',type:'life-vogue',x:23.25,y:39.7,width:2.08,rotation:180,elevation:.008});
  storage.setItem('forma-landscape-3d-extra-v1-iowa-premium-garden-r1',JSON.stringify(extra));
 }
 storage.setItem(marker,'1');return true;
}
