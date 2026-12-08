// FORMA | parameterized cased door blocks. All dimensions in meters.
// Catalog-based visual reconstructions, not manufacturer fabrication CAD.
export const DOORS=[
{id:'pd-1e',name:'1E',style:'flush',color:'#e4e0d8',series:'E'},
{id:'pd-2e',name:'2E',style:'inlay',color:'#42454b',series:'E'},
{id:'pd-1u',name:'1U',style:'two',color:'#e7e4dc',series:'U'},
{id:'pd-2u',name:'2U',style:'twoGlass',color:'#d9d4c7',series:'U'},
{id:'pd-23u',name:'23U',style:'single',color:'#e7e1d7',series:'U'},
{id:'pd-95u',name:'95U',style:'three',color:'#b8b2a7',series:'U'},
{id:'pd-101u',name:'101U',style:'grid',color:'#c6c1b6',series:'U'},
{id:'pd-1xn',name:'1XN',style:'two',color:'#a88763',series:'XN',wood:true},
{id:'pd-230xn',name:'2.30XN',style:'twoFine',color:'#a39a87',series:'XN',wood:true},
{id:'pd-461pd',name:'4.6.1PD',style:'threeOrnate',color:'#e1d9cb',series:'PD'}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function doorParams(id,opts={}){
const d=DOORS.find(v=>v.id===id)||DOORS[0],n=(k,v,a,b)=>clamp(Number.isFinite(+opts[k])&&opts[k]!==null?+opts[k]:v,a,b);
return {id:d.id,width:n('width',.8,.6,1),height:n('height',2,1.9,2.4),wall:n('wall',.15,.074,.4),leaf:n('leaf',.04,.035,.055),trim:n('trim',d.series==='PD'?.09:.08,.04,.12),trimDepth:n('trimDepth',d.series==='PD'?.016:.01,.008,.025),trimStyle:opts.trimStyle|| (d.series==='PD'?'profile':'flat'),joint:opts.joint==='square'?'square':'miter',color:opts.color||d.color,trimColor:opts.trimColor||opts.color||d.color,metal:opts.metal||'satin',glass:opts.glass||'frost',hinge:opts.hinge==='right'?'right':'left',swing:opts.swing===-1?-1:1,angle:n('angle',0,0,110),wood:opts.wood??!!d.wood,frameDepth:n('frameDepth',d.series==='PD'?.085:.074,.06,.127)};
}
export function openingDimensions(p){return {width:p.width+.008+.066,height:p.height+.01+.004+.033};}
export function buildDoor(T,id,options={}){
const p=doorParams(id,options),d=DOORS.find(v=>v.id===p.id),root=new T.Group();root.name='FORMA_'+p.id;root.userData={kind:'casedDoor',params:p,opening:openingDimensions(p)};
const W=p.width,H=p.height,t=p.leaf,F=.033,g=.004,bottom=.01,A=W/2+g,Y=H+bottom+g,D=p.wall,fd=Math.min(D,p.frameDepth),z0=-D/2,zc=z0+fd/2;
const paint=new T.MeshStandardMaterial({color:p.color,roughness:.48,metalness:0}),trim=new T.MeshStandardMaterial({color:p.trimColor,roughness:.5}),rubber=new T.MeshStandardMaterial({color:0x57534f,roughness:.9});
const metals={satin:[0xb4b5b4,.31],chrome:[0xd8dbe0,.15],black:[0x25272a,.37],brass:[0xb29a64,.29]};
const [mc,mr]=metals[p.metal]||metals.satin,metal=new T.MeshStandardMaterial({color:mc,metalness:.85,roughness:mr});
const glazing=new T.MeshPhysicalMaterial({color:p.glass==='smoke'?0x777d80:0xe0e7e4,roughness:p.glass==='clear'?.055:p.glass==='smoke'?.15:.49,transmission:p.glass==='clear'?.97:p.glass==='smoke'?.7:.65,thickness:.006,ior:1.5,metalness:0});
let woodV,woodH;
if(p.wood&&typeof document!=='undefined'){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=1024;const ctx=canvas.getContext('2d');ctx.fillStyle=p.color;ctx.fillRect(0,0,256,1024);let seed=123456;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<450;i++){let x=rnd()*256,a=rnd()*.12;ctx.strokeStyle='rgba('+(rnd()>.42?'41,29,18,':'240,222,193,')+a+')';ctx.lineWidth=.25+rnd()*1.7;ctx.beginPath();ctx.moveTo(x,0);for(let y=0;y<=1024;y+=24)ctx.lineTo(x+Math.sin(y*.009+i)*(.8+rnd()*3),y);ctx.stroke()}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;woodV=paint.clone();woodV.color.set(0xffffff);woodV.map=tex;woodH=woodV.clone();woodH.map=tex.clone();woodH.map.center.set(.5,.5);woodH.map.rotation=Math.PI/2;woodH.map.needsUpdate=true;
}
const vm=woodV||paint,hm=woodH||paint,tm=woodV||trim,th=woodH||trim;
function add(parent,geo,mat,name,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function block(parent,x,y,z,w,h,depth,mat,name,bevel=.00065){if(Math.min(w,h,depth)<=0)return;const b=Math.min(bevel,w*.15,h*.15,depth*.15);if(b<.00005)return add(parent,new T.BoxGeometry(w,h,depth),mat,name,x,y,z);
const sh=new T.Shape();sh.moveTo(-w/2+b,-h/2+b);sh.lineTo(w/2-b,-h/2+b);sh.lineTo(w/2-b,h/2-b);sh.lineTo(-w/2+b,h/2-b);sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:depth-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1});geo.translate(0,0,-depth/2+b); // metric planar UV for broad face
const uv=geo.attributes.uv, pos=geo.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/.7+.5,pos.getY(i)/2+.5);return add(parent,geo,mat,name,x,y,z)}
function polygon(parent,pts,z,depth,mat,name){const sh=new T.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false});return add(parent,geo,mat,name,0,0,z-depth/2)}
// Three separately cut lengths of U casing; true 45-degree miter in elevation.
function uBand(a,h,b,z,depth,vert,hor,name,square=false){if(b<=0||depth<=0)return;let y=square?h:h+b;
polygon(root,[[-a-b,0],[-a,0],[-a,h],[-a-b,y]],z,depth,vert,name+'_left');
polygon(root,[[a,0],[a+b,0],[a+b,y],[a,h]],z,depth,vert,name+'_right');
polygon(root,[[-a,h],[a,h],[a+b,h+b],[-a-b,h+b]].map(([x,y],i)=>square&&i<2?[i===0?-a-b:a+b,y]:[x,y]),z,depth,hor,name+'_head');}
uBand(A,Y,F,zc,fd,tm,th,'jamb');
if(D>fd+.001)uBand(A,Y,F,z0+fd+(D-fd)/2,D-fd,tm,th,'extension');
const stop=.011,stopDepth=.012,leafZ=zc;uBand(A-stop,Y-stop,stop,leafZ-p.swing*(t/2+stopDepth/2+.001),stopDepth,tm,th,'rebate');
uBand(A-stop,Y-stop,.003,leafZ-p.swing*(t/2+.002),.003,rubber,rubber,'seal');
for(let side of [-1,1]){
const zz=side*(D/2+p.trimDepth/2);const a=A+F-.009;
uBand(a,Y+F-.009,p.trim,zz,p.trimDepth,tm,th,'casing_'+side,p.joint==='square');
if(p.trimStyle==='profile'){
for(let [off,w,dep] of [[.004,.008,.004],[.015,.009,.006],[p.trim-.014,.009,.003]])if(off+w<p.trim)uBand(a+off,Y+F-.009+off,w,side*(D/2+p.trimDepth+dep/2),dep,tm,th,'casing_bead_'+side);
}}
const sign=p.hinge==='right'?1:-1,axisZ=leafZ+p.swing*(t/2+.001);
const pivot=new T.Group();pivot.name='DOOR_LEAF_PIVOT';pivot.position.set(sign*W/2,bottom,axisZ);pivot.rotation.y=sign*p.swing*p.angle*Math.PI/180;pivot.userData={interactive:'door',targetAngle:pivot.rotation.y,openAngle:sign*p.swing*Math.PI*.51,leafWidth:W,leafSign:sign};root.add(pivot);
const leaf=new T.Group();leaf.name='leaf_geometry';leaf.position.set(-sign*W/2,0,leafZ-axisZ);pivot.add(leaf);
const B=(x,y,z,w,h,dep,m,name,b)=>block(leaf,x,y,z,w,h,dep,m,name,b);
if(d.style==='flush'||d.style==='inlay'){
 if(d.style==='flush')B(0,H/2,0,W,H,t,vm,'solid_leaf',.0012);
 else {const lines=[H*.31,H*.66],gap=.005;let prev=0;for(let y of [...lines,H+gap/2]){let end=y-gap/2;B(0,(prev+end)/2,0,W,end-prev,t,vm,'leaf_section');if(y<H){B(0,y,0,W,gap,t-.0005,metal,'aluminum_inlay',.0002)}prev=y+gap/2}}
}else{
 const stile=clamp(W*.15,.095,.135),rail=.105,mid=.095,iw=W-2*stile;
 let weights=d.style==='single'||d.style==='grid'?[1]:d.style==='three'||d.style==='threeOrnate'?[.22,.16,.62]:[.30,.70];
 const inner=H-2*rail-(weights.length-1)*mid;
 B(-W/2+stile/2,H/2,0,stile,H,t,vm,'stile_left');B(W/2-stile/2,H/2,0,stile,H,t,vm,'stile_right');
 B(0,rail/2,0,iw,rail,t,hm,'bottom_rail');B(0,H-rail/2,0,iw,rail,t,hm,'top_rail');
 function panelRing(x,y,w,h,depthProfile,side){
 // Continuous rectangular bevel rings with shared corner geometry.
 const verts=[],idx=[];for(let [inset,z] of depthProfile){verts.push(x-w/2+inset,y-h/2+inset,side*z,x+w/2-inset,y-h/2+inset,side*z,x+w/2-inset,y+h/2-inset,side*z,x-w/2+inset,y+h/2-inset,side*z)}
 for(let i=0;i<depthProfile.length-1;i++)for(let j=0;j<4;j++){let a=i*4+j,b=i*4+(j+1)%4,c=b+4,e=a+4;if(side>0)idx.push(a,b,c,a,c,e);else idx.push(a,c,b,a,e,c)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();let uv=[];for(let i=0;i<verts.length;i+=3)uv.push(verts[i]/.7+.5,verts[i+1]/2);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));add(leaf,geo,vm,'continuous_panel_profile');}
 let pos=rail;
 weights.forEach((f,i)=>{
 const h=inner*f,y=pos+h/2,isGlass=d.style==='grid'||(d.style==='twoGlass'&&i===weights.length-1),ornate=['single','threeOrnate'].includes(d.style),inset=ornate?.035:d.style==='twoFine'?.017:.025;
 if(isGlass){
 B(0,y,0,iw-.032,h-.032,.006,glazing,'glass_panel',.00015);
 for(let side of [-1,1])panelRing(0,y,iw,h,[[0,t/2],[.005,t/2],[.012,t*.32],[.018,.003]],side);
 if(d.style==='grid'){
 const gw=iw-.036,gh=h-.036;
 for(let side of [-1,1]){B(0,y,side*.008,.018,gh,.01,vm,'vertical_glazing_bar');for(let j=1;j<4;j++)B(0,y-gh/2+j*gh/4,side*.008,gw,.018,.01,hm,'horizontal_glazing_bar')}
 }
 }else{
 const centerDepth=.018;
 B(0,y,0,iw-2*inset+.003,h-2*inset+.003,centerDepth,vm,'recessed_panel',.001);
 const prof=ornate?[[0,t/2],[.004,t/2],[.008,t/2+.002],[.012,t/2-.001],[.016,t/2-.004],[.023,t/2-.004],[.027,t/2-.008],[inset,centerDepth/2]]:[[0,t/2],[.004,t/2],[inset*.7,centerDepth/2+.001],[inset,centerDepth/2]];
 for(let side of [-1,1])panelRing(0,y,iw,h,prof,side);
 }
 pos+=h;if(i<weights.length-1){B(0,pos+mid/2,0,iw,mid,t,hm,'middle_rail');pos+=mid}
 });
}
const hx=-sign*(W/2-.065),hy=Math.min(1,H*.53);
function cylinder(parent,r,h,x,y,z,axis,mat,name){let m=add(parent,new T.CylinderGeometry(r,r,h,24),mat,name,x,y,z);if(axis==='z')m.rotation.x=Math.PI/2;return m}
for(let s of [-1,1]){
 cylinder(leaf,.026,.008,hx,hy,s*(t/2+.004),'z',metal,'handle_rosette');
 cylinder(leaf,.012,.037,hx,hy,s*(t/2+.022),'z',metal,'handle_spindle');
 B(hx+sign*.056,hy,s*(t/2+.044),.126,.019,.023,metal,'lever',.004);
}
B(-sign*(W/2-.001),hy-.006,0,.002,.15,.022,metal,'lock_faceplate',.0002);
B(-sign*(W/2+.001),hy,0,.006,.012,.011,metal,'magnetic_latch',.0005);
for(let y of H>2.15?[.22,H*.52,H-.22]:[.23,H-.23]){
 const xx=sign*(W/2+.002);
 cylinder(root,.007,.075,xx,y+bottom,axisZ,'y',metal,'hinge_knuckle');
 block(root,xx+sign*.014,y+bottom,axisZ-p.swing*.002,.024,.072,.0025,metal,'jamb_hinge_plate');
 B(sign*(W/2-.014),y,p.swing*(t/2+.001),.025,.072,.0025,metal,'leaf_hinge_plate');
}
root.userData.parts=0;root.traverse(o=>{if(o.isMesh)root.userData.parts++});return root;
}