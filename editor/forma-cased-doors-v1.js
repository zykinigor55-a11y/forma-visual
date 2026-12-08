import {HANDLES,attachHandlePair,handleMaterial} from './forma-handles-v1.js?v=2';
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
{id:'pd-230xn',name:'2.30XN',style:'threeFine',color:'#a39a87',series:'XN',wood:true},
{id:'pd-461pd',name:'4.6.1PD',style:'threeOrnate',color:'#e1d9cb',series:'PD'}];
export const REVISION='2.4';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function doorParams(id,opts={}){
const d=DOORS.find(v=>v.id===id)||DOORS[0],n=(k,v,a,b)=>clamp(Number.isFinite(+opts[k])&&opts[k]!==null?+opts[k]:v,a,b);
return {id:d.id,width:n('width',.8,.6,1),height:n('height',2,1.9,2.4),wall:n('wall',.15,.074,.4),leaf:n('leaf',.04,.035,.055),trim:n('trim',d.series==='PD'?.09:.08,.04,.12),trimDepth:n('trimDepth',d.series==='PD'?.016:.01,.008,.025),trimStyle:opts.trimStyle|| (d.series==='PD'?'profile':'flat'),joint:opts.joint==='square'?'square':'miter',color:opts.color||d.color,trimColor:opts.trimColor||opts.color||d.color,metal:opts.metal||'satin',hingeMetal:opts.hingeMetal||'satin',hingeCount:opts.hingeCount===3?3:2,glass:opts.glass||'frost',hinge:opts.hinge==='right'?'right':'left',swing:opts.swing===-1?-1:1,angle:n('angle',0,0,110),wood:opts.wood??!!d.wood,frameDepth:n('frameDepth',['E','PD'].includes(d.series)?.085:.074,.06,.127),frameWidth:d.series==='PD'?.046:d.series==='E'?.04:.033,finish:['matte','satin','gloss'].includes(opts.finish)?opts.finish:'satin',handle:HANDLES.some(h=>h.id===opts.handle)?opts.handle:opts.handle==='round'?'sphere':'block',lock:opts.lock==='key'?'key':opts.lock==='none'?'none':'wc'};
}
export function openingDimensions(p){const f=p.frameWidth??.033;return {width:p.width+.008+2*f,height:p.height+.014+f};}
export function buildDoor(T,id,options={}){
const p=doorParams(id,options),d=DOORS.find(v=>v.id===p.id),root=new T.Group();root.name='FORMA_'+p.id;root.userData={kind:'casedDoor',params:p,opening:openingDimensions(p)};
const W=p.width,H=p.height,t=p.leaf,F=p.frameWidth,g=.004,bottom=.01,A=W/2+g,Y=H+bottom+g,D=p.wall,fd=Math.min(D,p.frameDepth),z0=p.swing>0?D/2-fd:-D/2,zc=z0+fd/2;
const rough={matte:.64,satin:.37,gloss:.18}[p.finish],paint=new T.MeshPhysicalMaterial({color:p.color,roughness:rough,metalness:0,clearcoat:p.finish==='gloss'?.35:.10,clearcoatRoughness:rough}),trim=new T.MeshPhysicalMaterial({color:p.trimColor,roughness:rough,clearcoat:.10,clearcoatRoughness:rough}),rubber=new T.MeshStandardMaterial({color:0x57534f,roughness:.9});
const metals={satin:[0xb4b5b4,.31],chrome:[0xd8dbe0,.15],black:[0x25272a,.37],brass:[0xb29a64,.29]};
const metal=handleMaterial(T,p.metal),hingeMetal=handleMaterial(T,p.hingeMetal);
const glazing=new T.MeshPhysicalMaterial({color:p.glass==='smoke'?0x777d80:0xe0e7e4,roughness:p.glass==='clear'?.055:p.glass==='smoke'?.15:p.glass==='fluted'?.12:.49,transmission:p.glass==='clear'?.97:p.glass==='smoke'?.7:p.glass==='fluted'?.91:.65,thickness:.006,ior:1.5,metalness:0});
let woodV,woodH;
if(p.wood&&typeof document!=='undefined'){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=1024;const ctx=canvas.getContext('2d');ctx.fillStyle=p.color;ctx.fillRect(0,0,256,1024);let seed=123456;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<450;i++){let x=rnd()*256,a=rnd()*.12;ctx.strokeStyle='rgba('+(rnd()>.42?'41,29,18,':'240,222,193,')+a+')';ctx.lineWidth=.25+rnd()*1.7;ctx.beginPath();ctx.moveTo(x,0);for(let y=0;y<=1024;y+=24)ctx.lineTo(x+Math.sin(y*.009+i)*(.8+rnd()*3),y);ctx.stroke()}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;woodV=paint.clone();woodV.color.set(0xffffff);woodV.map=tex;woodV.bumpMap=tex;woodV.bumpScale=.00010;woodH=woodV.clone();woodH.map=tex.clone();woodH.map.center.set(.5,.5);woodH.map.rotation=Math.PI/2;woodH.map.needsUpdate=true;woodH.bumpMap=woodH.map;
}
const vm=woodV||paint,hm=woodH||paint,tm=p.wood&&p.trimColor===p.color?woodV:trim,th=p.wood&&p.trimColor===p.color?woodH:trim;
function add(parent,geo,mat,name,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function block(parent,x,y,z,w,h,depth,mat,name,bevel=.00065){if(Math.min(w,h,depth)<=0)return;const b=Math.min(bevel,w*.15,h*.15,depth*.15);if(b<.00005)return add(parent,new T.BoxGeometry(w,h,depth),mat,name,x,y,z);
const sh=new T.Shape();sh.moveTo(-w/2+b,-h/2+b);sh.lineTo(w/2-b,-h/2+b);sh.lineTo(w/2-b,h/2-b);sh.lineTo(-w/2+b,h/2-b);sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:depth-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1});geo.translate(0,0,-depth/2+b); // metric planar UV for broad face
const uv=geo.attributes.uv, pos=geo.attributes.position,norm=geo.attributes.normal;for(let i=0;i<uv.count;i++){let nx=Math.abs(norm.getX(i)),ny=Math.abs(norm.getY(i)),nz=Math.abs(norm.getZ(i)),xx=pos.getX(i)+x,yy=pos.getY(i)+y,zz=pos.getZ(i)+z;uv.setXY(i,(nx>nz&&nx>=ny?zz:xx)/.7+.5,(ny>nx&&ny>nz?zz:yy)/2+.5);}return add(parent,geo,mat,name,x,y,z)}
function polygon(parent,pts,z,depth,mat,name){const sh=new T.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false});const uv=geo.attributes.uv,pos=geo.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/.7+.5,pos.getY(i)/2+.5);return add(parent,geo,mat,name,0,0,z-depth/2)}
// Three separately cut lengths of U casing; true 45-degree miter in elevation.
function uBand(a,h,b,z,depth,vert,hor,name,square=false){if(b<=0||depth<=0)return;let y=square?h:h+b;
polygon(root,[[-a-b,0],[-a,0],[-a,h],[-a-b,y]],z,depth,vert,name+'_left');
polygon(root,[[a,0],[a+b,0],[a+b,y],[a,h]],z,depth,vert,name+'_right');
polygon(root,[[-a,h],[a,h],[a+b,h+b],[-a-b,h+b]].map(([x,y],i)=>square&&i<2?[i===0?-a-b:a+b,y]:[x,y]),z,depth,hor,name+'_head');}
// Separate jamb and wall extension; cross-section changes by series.
uBand(A,Y,F,zc,fd,tm,th,'jamb');
const extra=D-fd;
if(extra>.001){let ez=p.swing>0?-D/2+extra/2:D/2-extra/2;uBand(A+.0005,Y+.0005,F-.0005,ez,extra-.0005,tm,th,'extension');}
const stop=.011,stopDepth=.012,leafZ=p.swing*(D/2-t/2-.003);
uBand(A-stop,Y-stop,stop,leafZ-p.swing*(t/2+stopDepth/2+.001),stopDepth,tm,th,'rebate');
uBand(A-stop,Y-stop,.003,leafZ-p.swing*(t/2+.0015),.003,rubber,rubber,'seal');
// Solid cross-sectional sweep. Separate mitered casing members.
function casingProfile(a,h,b,side){
 const dep=p.trimDepth,edge=Math.min(.0014,b*.04),face=D/2;
 const front=p.trimStyle==='profile'?[[0,dep*.65],[.07,dep*.68],[.11,dep*.92],[.16,dep],[.22,dep*.84],[.28,dep*.72],[.34,dep*.82],[.40,dep*.90],[.70,dep*.90],[.83,dep*.70],[.90,dep*.50],[1,dep*.46]].map(([u,z])=>[u*b,z]):[[0,dep-edge],[edge,dep],[b-edge,dep],[b,dep-edge]];
 const profile=[[0,0],...front,[b,0]];
 function point(member,u,z,tip){let q=a+u,y=h+u,sign=member==='left'?-1:1,zz=side*(face+z);if(member==='head')return [tip*(p.joint==='square'?a+b:q),h+u,zz];return [sign*q,tip?(p.joint==='square'?h:y):0,zz]}
 function make(member){const verts=[],idx=[],N=profile.length;
 for(let [u,z] of profile){if(member==='head')verts.push(...point(member,u,z,-1),...point(member,u,z,1));else verts.push(...point(member,u,z,0),...point(member,u,z,1))}
 for(let i=0;i<N;i++){let j=(i+1)%N;idx.push(2*i,2*j,2*j+1,2*i,2*j+1,2*i+1);}
 const contour=profile.map(([u,z])=>new T.Vector2(u,z)),orientation=Math.sign(T.ShapeUtils.area(contour));for(let tri of T.ShapeUtils.triangulateShape(contour,[])){let [a,b,c]=tri;const cross=(profile[b][0]-profile[a][0])*(profile[c][1]-profile[a][1])-(profile[b][1]-profile[a][1])*(profile[c][0]-profile[a][0]);if(Math.sign(cross)!==orientation)[b,c]=[c,b];idx.push(a*2,c*2,b*2,a*2+1,b*2+1,c*2+1);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);let uv=[];for(let i=0;i<verts.length;i+=3)uv.push(verts[i]/.7+.5,verts[i+1]/2+.5);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const pos=geo.attributes.position;let volume=0;for(let i=0;i<idx.length;i+=3){let a=idx[i],b=idx[i+1],c=idx[i+2];volume+=pos.getX(a)*(pos.getY(b)*pos.getZ(c)-pos.getZ(b)*pos.getY(c))+pos.getY(a)*(pos.getZ(b)*pos.getX(c)-pos.getX(b)*pos.getZ(c))+pos.getZ(a)*(pos.getX(b)*pos.getY(c)-pos.getY(b)*pos.getX(c));}if(volume<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];geo.setIndex(idx);}
 const flat=geo.toNonIndexed();flat.computeVertexNormals();geo.dispose();add(root,flat,member==='head'?th:tm,'casing_'+side+'_'+member);
 }
 for(let m of ['left','right','head'])make(m);
}
for(let side of [-1,1]){let a=A+Math.min(F-.004,.020);casingProfile(a,Y+(a-A),p.trim,side);}
const sign=p.hinge==='right'?1:-1,axisX=sign*(W/2+.002),axisZ=leafZ+p.swing*(t/2+.006);
const pivot=new T.Group();pivot.name='DOOR_LEAF_PIVOT';pivot.position.set(axisX,bottom,axisZ);pivot.rotation.y=sign*p.swing*p.angle*Math.PI/180;pivot.userData={interactive:'door',targetAngle:pivot.rotation.y,openAngle:sign*p.swing*Math.PI*110/180,leafWidth:W,leafSign:sign};root.add(pivot);
const leaf=new T.Group();leaf.name='leaf_geometry';leaf.position.set(-axisX,0,leafZ-axisZ);pivot.add(leaf);
const B=(x,y,z,w,h,dep,m,name,b)=>block(leaf,x,y,z,w,h,dep,m,name,b);
if(d.style==='flush'||d.style==='inlay'){
 if(d.style==='flush')B(0,H/2,0,W,H,t,vm,'solid_leaf',.0012);
 else {const lines=[H*.31,H*.66],gap=.005;let prev=0;for(let y of [...lines,H+gap/2]){let end=y-gap/2;B(0,(prev+end)/2,0,W,end-prev,t,vm,'leaf_section');if(y<H){B(0,y,0,W,gap,t-.0005,metal,'aluminum_inlay',.0002)}prev=y+gap/2}}
}else{
 const stile=clamp(W*.15,.095,.135),rail=.105,mid=.095,iw=W-2*stile;
 let weights=d.style==='single'||d.style==='grid'?[1]:d.style==='threeOrnate'?[.19,.18,.63]:d.style==='threeFine'?[.30,.40,.30]:d.style==='three'?[.24,.22,.54]:[.30,.70];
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
 const h=inner*f,y=pos+h/2,isGlass=d.style==='grid'||(d.style==='twoGlass'&&i===weights.length-1),ornate=['single','threeOrnate'].includes(d.style),inset=ornate?.035:d.style==='threeFine'?.017:.025;
 if(isGlass){
 B(0,y,0,iw-.032,h-.032,.006,glazing,'glass_panel',.00015);if(p.glass==='fluted'){const gw=iw-.036,gh=h-.036;for(let x=-gw/2+.006;x<gw/2-.004;x+=.012){const m=new T.Mesh(new T.CylinderGeometry(.0045,.0045,gh,8),glazing);m.position.set(x,y,.002);m.name='fluted_glass_rib';m.castShadow=false;leaf.add(m)}}
 for(let side of [-1,1])panelRing(0,y,iw,h,[[0,t/2],[.005,t/2],[.012,t*.32],[.018,.003]],side);
 if(d.style==='grid'){
 const gw=iw-.036,gh=h-.036;
 for(let side of [-1,1]){B(0,y,side*.008,.018,gh,.01,vm,'vertical_glazing_bar');for(let j=1;j<4;j++)B(0,y-gh/2+j*gh/4,side*.008,gw,.018,.01,hm,'horizontal_glazing_bar')}
 }
 }else{
 const centerDepth=.018;
 B(0,y,0,iw-2*inset+.003,h-2*inset+.003,centerDepth,vm,'recessed_panel',.001);
 const prof=ornate?[[0,t/2-.0004],[.003,t/2],[.005,t/2+.0015],[.007,t/2+.002],[.009,t/2+.0015],[.012,t/2-.0005],[.015,t/2-.003],[.019,t/2-.005],[.023,t/2-.005],[.025,t/2-.006],[.028,t/2-.008],[.032,centerDepth/2+.001],[inset,centerDepth/2]]:[[0,t/2-.0003],[.001,t/2],[.003,t/2],[.004,t/2-.0007],[inset*.70,centerDepth/2+.001],[inset*.85,centerDepth/2],[inset,centerDepth/2]];
 for(let side of [-1,1])panelRing(0,y,iw,h,prof,side);
 }
 pos+=h;if(i<weights.length-1){B(0,pos+mid/2,0,iw,mid,t,hm,'middle_rail');pos+=mid}
 });
}
const hx=-sign*(W/2-.065),hy=Math.min(1,H*.53);
function cylinder(parent,r,h,x,y,z,axis,mat,name){let m=add(parent,new T.CylinderGeometry(r,r,h,24),mat,name,x,y,z);if(axis==='z')m.rotation.x=Math.PI/2;return m}
const hardwareDark=new T.MeshStandardMaterial({color:0x242527,roughness:.62,metalness:.45});
attachHandlePair(T,leaf,p.handle,{x:hx,y:hy,thickness:t,hingeSign:sign,finish:p.metal});
for(let side of [-1,1]){
 const z=side*(t/2+.004);
 if(p.lock!=='none'){const y=hy-.095;cylinder(leaf,.022,.007,hx,y,z,'z',metal,'lock_rosette');
 if(p.lock==='wc')B(hx,y,z+side*.009,.012,.030,.011,metal,'wc_turn',.003);
 else {B(hx,y,z+side*.0045,.008,.018,.001,hardwareDark,'keyway',.0003);cylinder(leaf,.006,.001,hx,y+.004,z+side*.005,'z',hardwareDark,'keyway_head');}}
}
const ex=-sign*(W/2-.0007);
B(ex,hy-.006,0,.0015,.15,.022,metal,'lock_faceplate',.0002);
B(ex-sign*.001,hy,0,.002,.017,.013,hardwareDark,'latch_aperture',.0003);
B(ex-sign*.002,hy,0,.003,.012,.010,metal,'magnetic_latch',.0005);
for(let y of [hy-.065,hy+.053]){let screw=cylinder(leaf,.003,.0015,ex-sign*.001,y,0,'y',metal,'lock_screw');screw.rotation.z=Math.PI/2;}
const strikeX=-sign*(A+.0008);
block(root,strikeX,hy+bottom,leafZ,.002,.082,.022,metal,'strike_plate',.0006);
block(root,strikeX+sign*.0015,hy+bottom,leafZ,.001,.025,.013,hardwareDark,'strike_recess',.0001);
// Mortised butt hinges: cards lie in the two opposing EDGE surfaces,
// not on the visible broad faces. 100 mm height, 2.5 mm card thickness.
const hingeYs=p.hingeCount===3?[.25,H*.52,H-.25]:[.25,H-.25];
const plateT=.0025,plateH=.096,plateDepth=Math.min(.030,t-.008),protrusion=.00065;
const leafFace=leafZ+p.swing*t/2;
const cardZ=leafFace-p.swing*plateDepth/2;
const fixedX=sign*(A+plateT/2-protrusion), movingX=sign*(W/2-plateT/2+protrusion);
for(const y of hingeYs){
 const length=.10,rad=.0055,section=length/5,seam=.00035;
 cylinder(root,.0048,length-.001,axisX,y+bottom,axisZ,'y',hingeMetal,'hinge_pin');
 for(let k=0;k<5;k++){
  const yy=(k-2)*section,fixed=k%2===0;
  if(fixed)cylinder(root,rad,section-seam,axisX,y+bottom+yy,axisZ,'y',hingeMetal,'fixed_hinge_knuckle');
  else cylinder(pivot,rad,section-seam,0,y+yy,0,'y',hingeMetal,'moving_hinge_knuckle');
  // Narrow tangent web in the door reveal; does not spread across the visible leaf.
  const xx=fixed?fixedX:movingX,zz=(axisZ+leafFace)/2-p.swing*.002,depth=Math.abs(axisZ-leafFace)+.004;
  if(fixed)block(root,xx,y+bottom+yy,zz,plateT,section-seam,depth,hingeMetal,'fixed_hinge_web',.00015);
  else B(xx,y+yy,zz-leafZ,plateT,section-seam,depth,hingeMetal,'moving_hinge_web',.00015);
 }
 for(const cap of [-1,1])cylinder(root,.0052,.0012,axisX,y+bottom+cap*(length/2-.0006),axisZ,'y',hingeMetal,'hinge_end_cap');
 // Cards embedded in edge timber with a minimal projection into the 4 mm reveal.
 block(root,fixedX,y+bottom,cardZ,plateT,plateH,plateDepth,hingeMetal,'jamb_mortise_card',.00015);
 B(movingX,y,cardZ-leafZ,plateT,plateH,plateDepth,hingeMetal,'leaf_mortise_card',.00015);
 for(const dy of [-.030,0,.030]){
  const sz=cardZ-p.swing*.004;
  const fs=cylinder(root,.0023,.00055,sign*(A-protrusion-.00025),y+bottom+dy,sz,'y',hingeMetal,'jamb_countersunk_screw');fs.rotation.z=Math.PI/2;
  const ms=cylinder(leaf,.0023,.00055,sign*(W/2+protrusion+.00025),y+dy,sz-leafZ,'y',hingeMetal,'leaf_countersunk_screw');ms.rotation.z=Math.PI/2;
 }
}
root.userData.hingeSpec={count:p.hingeCount,type:'mortised butt',barrelDiameterMm:11,barrelHeightMm:100,cardThicknessMm:2.5,edgeMount:true,loadCheckRequired:true};
root.userData.parts=0;root.traverse(o=>{if(o.isMesh)root.userData.parts++});return root;
}