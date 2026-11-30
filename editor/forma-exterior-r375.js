import {resolveExistingImportedOpening} from './forma-imported-opening-r396.js?v=R397';
import {prepareRecognizedRoof,invalidateRecognition} from './forma-house-recognition-r393.js?v=R396';
import {cutImportedWalls,resolveImportedWallParts} from './forma-imported-wall-r375.js?v=R396';
import {buildWindow} from './forma-windows-v5.js?v=5';
export const FINISHES={
 brick:['Кирпич',.25,.065,'#8b6e5b'],plaster:['Штукатурка',.4,.4,'#d4cfc3'],wood:['Доска / планкен',.14,.8,'#907557'],stone:['Камень / цоколь',.35,.18,'#777b79'],
 tile:['Металлочерепица',.185,.35,'#42474a'],seam:['Фальц',.45,.6,'#42474a'],sheet:['Профлист',.15,.6,'#42474a'],shingle:['Мягкая черепица',.32,.15,'#535456'],ceramic:['Керамическая черепица',.25,.34,'#935b44'],concrete:['Цементно-песчаная',.30,.33,'#6b6862'],soffit:['Софиты',.15,.6,'#aaa59b'],metal:['Гладкий металл',.4,.4,'#44494c']
};
export const PARTS={door:'Дверь',opening:'Свободный проём',drainAssembly:'Водосточная система',ridge:'Конёк / ребро',valley:'Ендова',edge:'Торцевая / карнизная планка',gutter:'Желоб',pipe:'Водосточная труба',snow:'Снегозадержатель',vent:'Вентиляционный грибок',chimney:'Дымоход',window:'Окно с отливом и обналичкой'};
export function partCategory(n){const s=(n.name+' '+(n.userData.architecturePart||'')+' '+(Array.isArray(n.material)?n.material.map(m=>m.name).join(' '):n.material?.name||'')).toLowerCase();return /door|двер/.test(s)?'door':/soffit|подшив|софит/.test(s)?'soffit':/roof|кровл|крыш/.test(s)?'roof':/window|glass|окн|стекл/.test(s)?'window':/plinth|цокол|foundation/.test(s)?'base':/wall|facade|фасад|стен/.test(s)?'facade':'unknown';}
export function tagMeshes(group){let i=0;group.traverse(n=>{if(n.isMesh&&!n.userData.exteriorPart){n.userData.extMeshId=String(i++);}});}
const clamp=(v,a,b,d)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):d;
function texture(T,p){const [_,w,h,col]=FINISHES[p.kind]||FINISHES.brick;const c=document.createElement('canvas'),b=document.createElement('canvas');c.width=b.width=512;c.height=b.height=512;const x=c.getContext('2d'),y=b.getContext('2d');const rnd=(()=>{let s=7132;return()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;})();const color=p.color||col,brick=p.kind==='brick'||p.kind==='stone',tile=['tile','ceramic','concrete','shingle'].includes(p.kind);
 x.fillStyle=brick?p.mortar||'#a6a198':color;x.fillRect(0,0,512,512);y.fillStyle=brick?'#202020':'#888';y.fillRect(0,0,512,512);
 const tone=(delta)=>{const v=parseInt(color.slice(1),16);return 'rgb('+[v>>16&255,v>>8&255,v&255].map(a=>Math.max(0,Math.min(255,a+delta))).join(',')+')';};
 if(brick){const jw=clamp(p.joint,.003,.025,.01)/clamp(p.w,.04,1,w)*128,jh=clamp(p.joint,.003,.025,.01)/clamp(p.h,.025,1,h)*128;for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const bx=i*128+(j%2)*64,by=j*128;x.fillStyle=tone(Math.round((rnd()-.5)*42));x.fillRect(bx+jw/2,by+jh/2,128-jw,128-jh);y.fillStyle='#c4c4c4';y.fillRect(bx+jw/2,by+jh/2,128-jw,128-jh);y.strokeStyle='#777';y.lineWidth=3;y.strokeRect(bx+jw/2+1,by+jh/2+1,128-jw-2,128-jh-2);}}
 else if(tile){for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const xx=i*128+(p.kind==='shingle'&&j%2?64:0),yy=j*128;const g=x.createLinearGradient(xx,0,xx+128,0),q=y.createLinearGradient(xx,0,xx+128,0);for(const [t,d] of [[0,-20],[.25,8],[.5,18],[.75,4],[1,-20]]){g.addColorStop(t,tone(d));q.addColorStop(t,'rgb('+[130+d,130+d,130+d].join(',')+')');}x.fillStyle=g;x.fillRect(xx,yy,128,125);y.fillStyle=q;y.fillRect(xx,yy,128,125);x.fillStyle=tone(-26);x.fillRect(xx,yy+125,128,3);y.fillStyle='#333';y.fillRect(xx,yy+125,128,3);}}
 else if(['seam','sheet','wood','soffit'].includes(p.kind)){for(let i=0;i<4;i++){const xx=i*128;x.fillStyle=tone(Math.round((rnd()-.5)*12));x.fillRect(xx,0,128,512);x.fillStyle=tone(-22);x.fillRect(xx,0,p.kind==='seam'?5:3,512);y.fillStyle='#ddd';y.fillRect(xx,0,p.kind==='seam'?6:4,512);if(p.kind==='soffit')for(let j=0;j<16;j++){x.fillStyle=tone(-38);x.fillRect(xx+55,j*32+8,5,15);}}}
 for(let i=0;i<10000;i++){const xx=rnd()*512,yy=rnd()*512;x.fillStyle=rnd()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';x.fillRect(xx,yy,1+rnd()*2,1+rnd()*2);}
 const tex=new T.CanvasTexture(c),bump=new T.CanvasTexture(b);tex.colorSpace=T.SRGBColorSpace;for(const t of [tex,bump]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;}return {tex,bump,w:clamp(p.w,.04,1.5,w)*4,h:clamp(p.h,.025,2,h)*4};}
function projectUV(T,n,group,w,h){const g=n.geometry.clone(),pos=g.attributes.position,uv=new Float32Array(pos.count*2);group.updateMatrixWorld(true);const m=new T.Matrix4().copy(group.matrixWorld).invert().multiply(n.matrixWorld),normal=g.attributes.normal;
 for(let i=0;i<pos.count;i++){const p=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(m),nn=normal?new T.Vector3().fromBufferAttribute(normal,i).transformDirection(m):new T.Vector3(0,1,0);const horizontal=Math.abs(nn.y)>.45;uv[i*2]=(Math.abs(nn.x)>Math.abs(nn.z)&&!horizontal?p.z:p.x)/w;uv[i*2+1]=(horizontal?p.z/Math.max(.45,Math.abs(nn.y)):p.y)/h;}
 g.setAttribute('uv',new T.BufferAttribute(uv,2));n.geometry=g;}
const ROOF_PROFILES={
 seam:{u:[0,.035,.065,.10,.96,1],z:[0,1,1,0,0,0],depth:.032,metal:true},
 sheet:{u:[0,.16,.30,.70,.84,1],z:[0,0,1,1,0,0],depth:.030,metal:true},
 tile:{u:[0,.125,.25,.375,.5,.625,.75,.875,1],z:[0,.12,.5,.85,1,.85,.5,.12,0],v:[0,.07,.15,.90,1],step:[0,1,1,.12,0],depth:.045,metal:true},
 ceramic:{u:[0,.125,.25,.375,.5,.625,.75,.875,1],z:[0,.08,.42,.83,1,.83,.42,.08,0],v:[0,.06,.14,.92,1],step:[0,1,1,.15,0],depth:.055,metal:false},
 concrete:{u:[0,.125,.25,.375,.5,.625,.75,.875,1],z:[0,.12,.48,.87,1,.87,.48,.12,0],v:[0,.08,.16,.9,1],step:[0,1,1,.12,0],depth:.043,metal:false},
 shingle:{u:[0,.025,.975,1],z:[0,1,1,0],v:[0,.06,.94,1],step:[0,1,.12,0],depth:.012,metal:false,stagger:true}
};
function roofProfileSample(knots,values,t){t=Math.max(0,Math.min(1,t));for(let i=1;i<knots.length;i++){if(t<=knots[i]+1e-7){const q=(t-knots[i-1])/(knots[i]-knots[i-1]);return values[i-1]+(values[i]-values[i-1])*q;}}return values[values.length-1];}
function clipRoofPolygon(poly,axis,limit,greater){
 if(!poly.length)return poly;const out=[];let a=poly[poly.length-1],fa=(a[axis]-limit)*(greater?1:-1);
 for(const b of poly){const fb=(b[axis]-limit)*(greater?1:-1);if((fa>=-1e-8)!==(fb>=-1e-8)){const t=fa/(fa-fb);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}if(fb>=-1e-8)out.push(b);a=b;fa=fb;}return out;
}
function roofProfileMesh(T,group,n,p){
 const prof=ROOF_PROFILES[p.kind],geo=n.geometry,pos=geo?.attributes?.position;if(!prof||!pos||pos.count<3)return null;
 group.updateMatrixWorld(true);
 const worldToGroup=new T.Matrix4().copy(group.matrixWorld).invert(),m=worldToGroup.clone().multiply(n.matrixWorld),back=m.clone().invert();
 const ix=geo.index;const count=ix?ix.count:pos.count,vertices=[],up=new T.Vector3(0,1,0);
 const [,defaultW,defaultH]=FINISHES[p.kind],w=clamp(p.w,.08,1.5,defaultW),h=clamp(p.h,.07,2,defaultH);
 const requested=Number(p.relief),depth=Number.isFinite(requested)&&requested>=.009?clamp(requested,.009,.10,prof.depth):prof.depth;
 const point=i=>new T.Vector3().fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(m);
 let budget=0;
 for(let i=0;i+2<count;i+=3){
  const a=point(i),b=point(i+1),c=point(i+2);
  const normal=b.clone().sub(a).cross(c.clone().sub(a));if(normal.lengthSq()<1e-10)continue;normal.normalize();if(normal.y<.27)continue;
  let u=up.clone().cross(normal);if(u.lengthSq()<1e-7)u.set(1,0,0);else u.normalize();
  // Orient all adjacent triangles on the same plane consistently.
  const v=normal.clone().cross(u).normalize(),plane=normal.dot(a);
  const poly=[a,b,c].map(q=>[u.dot(q),v.dot(q)]);
  const minU=Math.min(...poly.map(q=>q[0])),maxU=Math.max(...poly.map(q=>q[0])),minV=Math.min(...poly.map(q=>q[1])),maxV=Math.max(...poly.map(q=>q[1]));
  if(maxU-minU<1e-7||maxV-minV<1e-7)continue;
  const row0=prof.v?Math.floor(minV/h):0,row1=prof.v?Math.ceil(maxV/h):1;
  for(let row=row0;row<row1;row++){
   const shift=prof.stagger&&Math.abs(row%2)===1?w*.5:0;
   const vKnots=prof.v||[0,1],baseV=prof.v?row*h:minV,spanV=prof.v?h:maxV-minV;
   for(let j=0;j<vKnots.length-1;j++){
    const vlo=baseV+vKnots[j]*spanV,vhi=baseV+vKnots[j+1]*spanV;
    let rowPoly=clipRoofPolygon(poly,1,vlo,true);rowPoly=clipRoofPolygon(rowPoly,1,vhi,false);if(rowPoly.length<3)continue;
    const col0=Math.floor((Math.min(...rowPoly.map(q=>q[0]))-shift)/w),col1=Math.ceil((Math.max(...rowPoly.map(q=>q[0]))-shift)/w);
    for(let col=col0;col<col1;col++)for(let k=0;k<prof.u.length-1;k++){
     if(++budget>42000)return null;
     const baseU=col*w+shift,lo=baseU+prof.u[k]*w,hi=baseU+prof.u[k+1]*w;
     let cell=clipRoofPolygon(rowPoly,0,lo,true);cell=clipRoofPolygon(cell,0,hi,false);if(cell.length<3)continue;
     const vertex=q=>{const z=roofProfileSample(prof.u,prof.z,(q[0]-baseU)/w),step=prof.v?roofProfileSample(prof.v,prof.step,(q[1]-baseV)/spanV):0;
      const relief=prof.v?(prof.stagger?z*step: z*.72+step*.28):z;
      return u.clone().multiplyScalar(q[0]).addScaledVector(v,q[1]).addScaledVector(normal,plane+.002+relief*depth).applyMatrix4(back);};
     const first=vertex(cell[0]);for(let t=1;t+1<cell.length;t++){const bb=vertex(cell[t]),cc=vertex(cell[t+1]);if(bb.clone().sub(first).cross(cc.clone().sub(first)).lengthSq()<1e-14)continue;vertices.push(first.x,first.y,first.z,bb.x,bb.y,bb.z,cc.x,cc.y,cc.z);}
    }
   }
  }
 }
 if(!vertices.length)return null;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();g.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({color:p.color||FINISHES[p.kind][3],metalness:prof.metal?.55:0,roughness:clamp(p.roughness,.1,1,prof.metal?.38:.78)});
 const cover=new T.Mesh(g,mat);cover.name='FORMA 3D roof covering';cover.userData.architecturePart='roof-covering-profile';cover.userData.roofProfile=p.kind;cover.castShadow=cover.receiveShadow=true;cover.raycast=()=>{};return cover;
}
export function applyFinish(T,group,n,p){
 if(!FINISHES[p.kind]||Array.isArray(n.material))return;
 const isMetal=['seam','sheet','tile','metal'].includes(p.kind);
 const profile=ROOF_PROFILES[p.kind]?roofProfileMesh(T,group,n,p):null;
 if(profile){
  n.material=new T.MeshStandardMaterial({color:p.color||FINISHES[p.kind][3],roughness:clamp(p.roughness,.1,1,isMetal?.38:.78),metalness:isMetal?.55:0});
  n.add(profile);
 }else{
  const {tex,bump,w,h}=texture(T,p);projectUV(T,n,group,w,h);n.material=new T.MeshStandardMaterial({map:tex,bumpMap:bump,bumpScale:clamp(p.relief,0,.06,.006),roughness:clamp(p.roughness,.1,1,.7),metalness:isMetal?.45:0,color:'#ffffff'});
 }
 n.userData.formaWeatherableSurface=true;n.userData.exteriorFinish=p;
}
function box(T,g,w,h,d,m,x=0,y=0,z=0){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function cyl(T,g,r1,r2,h,m,x=0,y=0,z=0){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,24),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function strip(T,g,points,width,mat){const shape=new T.Shape();points.forEach((p,i)=>i?shape.lineTo(p[0],p[1]):shape.moveTo(p[0],p[1]));shape.closePath();const o=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false}),mat);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function trim(T,g,p,win){if(p.trim==='none')return;const poly=win.userData.contour,mat=new T.MeshStandardMaterial({color:p.trimColor||'#434548',roughness:p.trim==='metal'?.42:.75,metalness:p.trim==='metal'?.5:0}),w=clamp(p.trimWidth,.03,.22,.09),d=p.trim==='metal'?.018:.025;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),nx=dy/len,ny=-dx/len;if(len<.001)continue;const x=(a[0]+b[0])/2+nx*w/2,y=(a[1]+b[1])/2+ny*w/2;const o=box(T,g,len+w*.4,w,d,mat,x,y,.045);o.rotation.z=Math.atan2(dy,dx);if(p.trim==='bead'){const o=box(T,g,len,w*.24,d*.6,mat,x,y,.045+d*.65);o.rotation.z=Math.atan2(dy,dx);}}}
function pipeSegmentR392(T,g,a,b,r,m,square=false){
 const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)),len=v.length();if(len<.002)return;
 const o=new T.Mesh(square?new T.BoxGeometry(r*2,len,r*2):new T.CylinderGeometry(r,r,len,20),m);
 o.position.fromArray(a).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());o.castShadow=o.receiveShadow=true;g.add(o);
}
export function createExteriorSample(T,kind,v={}){
 if(kind==='finishRoof'||kind==='finishFacade'){const g=new T.Group(),def=FINISHES[v.finish]||FINISHES.tile,mesh=new T.Mesh(kind==='finishRoof'?new T.BoxGeometry(1.35,.065,1.05):new T.BoxGeometry(1.25,1.15,.12),new T.MeshStandardMaterial({color:def[3]}));g.add(mesh);applyFinish(T,g,mesh,{kind:v.finish||'tile',color:def[3],w:def[1],h:def[2]});return g;}
 return createPart(T,{id:'sample',kind,color:v.material==='brick'?'#956c55':v.material==='plaster'?'#bdb4a3':v.material==='stone'?'#777b77':'#555e60',width:kind==='gutter'||kind==='pipe'?.15:kind==='chimney'?.28:.22,height:kind==='chimney'?.92:.62,length:kind==='pipe'?1.25:1.4,profile:v.profile,cap:v.cap,material:v.material,variant:v.variant,roof:'tile',trim:'metal',trimWidth:.055,doorStyle:v.doorStyle,window:{shape:v.shape||'rectangle',width:v.width||(kind==='door'?1.05:1.35),height:v.height||(kind==='door'?2.15:1.15),columns:v.columns||1,color:'#343c3e',profile:'alu',glassChambers:2,sill:true}});
}
export function createPart(T,p){const g=new T.Group(),m=new T.MeshStandardMaterial({color:p.color||'#45494b',metalness:.6,roughness:.44}),w=clamp(p.width,.04,1,.15),h=clamp(p.height,.08,5,.45),len=clamp(p.length,.05,60,1),t=.0025;
 if(p.kind==='drainAssembly'){
 const radius=w*.5;for(const path of p.paths||[]){for(let j=1;j<path.length;j++)pipeSegmentR392(T,g,path[j-1],path[j],radius,m,p.profile==='square');for(let j=1;j<path.length-1;j++){const a=path[j];if(p.profile!=='square'){const elbow=new T.Mesh(new T.SphereGeometry(radius,16,10),m);elbow.position.fromArray(a);g.add(elbow);}}}
 for(const a of p.outlets||[]){cyl(T,g,w*.78,radius,.12,m,a[0],a[1]-.06,a[2]);}
 for(const a of p.clamps||[]){const ring=new T.Mesh(p.profile==='square'?new T.BoxGeometry(w*1.17,.035,w*1.17):new T.TorusGeometry(radius*1.06,.009,6,24),m);ring.position.fromArray(a);if(p.profile!=='square')ring.rotation.x=Math.PI/2;g.add(ring);}
 for(const spec of p.gutters||[]){const part=createPart(T,{...p,...spec,kind:'gutter'});part.position.fromArray(spec.position);part.quaternion.fromArray(spec.quaternion);g.add(part);}
 }
 else if(p.kind==='door'||p.kind==='opening'){
 const w=clamp(p.window?.width,.35,10,1.05),h=clamp(p.window?.height,.35,10,2.15),frame=new T.MeshStandardMaterial({color:p.color||'#41484a',roughness:.46,metalness:.48}),seal=new T.MeshStandardMaterial({color:'#25292a',roughness:.9}),panel=new T.MeshStandardMaterial({color:p.color||'#55585a',roughness:p.doorStyle==='wood'?.78:.48,metalness:p.doorStyle==='wood'?.04:.42}),glass=new T.MeshPhysicalMaterial({color:'#84999e',roughness:.13,metalness:.05,transmission:.65,transparent:true,opacity:.78,thickness:.035});
 const contour=p.window?.contour||[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
 if(p.kind==='opening'){const r=.018;for(let i=0;i<contour.length;i++){const a=contour[i],b=contour[(i+1)%contour.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<.002)continue;const o=box(T,g,l,r,.12,frame,(a[0]+b[0])/2,(a[1]+b[1])/2,0);o.rotation.z=Math.atan2(dy,dx);} }
 else {const f=.055;for(const x of [-w/2+f/2,w/2-f/2])box(T,g,f,h,.13,frame,x,h/2,0);box(T,g,w,.055,.13,frame,0,h-.027,0);box(T,g,w,.025,.13,frame,0,.012,0);
 const count=['double','sliding'].includes(p.doorStyle)?2:1,leaf=(w-2*f)/count,lh=h-.09;
 for(let i=0;i<count;i++){const x=-w/2+f+leaf*(i+.5),glazed=['glass','sliding'].includes(p.doorStyle);
 if(glazed){for(const sx of [-1,1])box(T,g,.045,lh,.06,frame,x+sx*(leaf/2-.024),lh/2+.025,.02);for(const y of [.055,lh-.005])box(T,g,leaf-.025,.06,.06,frame,x,y,.02);box(T,g,leaf-.105,lh-.125,.025,glass,x,lh/2+.025,.02);}else{box(T,g,leaf-.012,lh,.075,panel,x,lh/2+.025,.025);if(p.doorStyle==='wood')for(let j=.15;j<lh;j+=.16)box(T,g,leaf-.04,.003,.003,seal,x,j,.064);}
 const hx=x+(p.handing==='left'?-1:1)*(leaf/2-.11),handle=new T.MeshStandardMaterial({color:'#c3b9a6',roughness:.31,metalness:.86});box(T,g,.026,.26,.036,handle,hx,Math.min(1.05,h*.52),.10);box(T,g,.045,.035,.065,handle,hx,Math.min(1.05,h*.52)-.10,.075);}
 }
 }
 else if(p.kind==='window'){const win=buildWindow(T,p.window||{});g.add(win);trim(T,g,p,win);}
 else if(p.kind==='vent'||p.kind==='chimney'){const stone=p.material==='brick'||p.material==='stone'||p.material==='plaster';const body=stone?new T.MeshStandardMaterial({color:p.color,roughness:.88}):m;if(stone){box(T,g,w,h,w,body,0,h/2,0);if(p.material==='brick')for(let j=.065;j<h;j+=.075)box(T,g,w+.001,.008,w+.001,new T.MeshStandardMaterial({color:'#a39d94',roughness:1}),0,j,0);}else cyl(T,g,w/2,w/2,h,m,0,h/2,0);const flange=box(T,g,w*1.65,.022,w*1.65,m,0,.018,0);if(Array.isArray(p.surfaceNormal)){const normal=new T.Vector3().fromArray(p.surfaceNormal).normalize();if(normal.y>.25)flange.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal);}
 if(p.cap==='open'){cyl(T,g,w*.53,w*.53,.022,m,0,h,0);}else if(p.cap==='cone')cyl(T,g,.018,w*.8,w*.36,m,0,h+w*.28,0);else if(p.cap==='flat')box(T,g,w*1.6,.025,w*1.6,m,0,h+.08,0);else if(p.cap==='gable'){const a=box(T,g,w*.85,.016,w*1.6,m,-w*.32,h+.12,0),b=box(T,g,w*.85,.016,w*1.6,m,w*.32,h+.12,0);a.rotation.z=.30;b.rotation.z=-.30;}else{cyl(T,g,w*.28,w*.78,w*.17,m,0,h+w*.20,0);cyl(T,g,w*.68,w*.68,.018,m,0,h+w*.115,0);}if(p.cap!=='open')for(const x of [-w*.34,w*.34])box(T,g,.015,.10,.015,m,x,h+.05,0);}
 else if(p.kind==='pipe'){if(p.profile==='square')box(T,g,w,w,len,m,0,0,len/2);else{const o=cyl(T,g,w/2,w/2,len,m);o.rotation.x=Math.PI/2;o.position.z=len/2;}for(let z=.35;z<len;z+=1.6){if(p.profile==='square')box(T,g,w*1.16,w*1.16,.035,m,0,0,z);else{const ring=new T.Mesh(new T.TorusGeometry(w*.52,.008,6,20),m);ring.position.z=z;g.add(ring);}}}
 else if(p.kind==='gutter'){const pts=[];for(let i=0;i<=24;i++){let a=Math.PI+i*Math.PI/24;pts.push([Math.cos(a)*w/2,Math.sin(a)*w/2]);}for(let i=24;i>=0;i--){let a=Math.PI+i*Math.PI/24;pts.push([Math.cos(a)*(w/2-t),Math.sin(a)*(w/2-t)]);}if(p.profile==='square')strip(T,g,[[-w/2,0],[-w/2,-w*.6],[w/2,-w*.6],[w/2,0],[w/2-t,0],[w/2-t,-w*.6+t],[-w/2+t,-w*.6+t],[-w/2+t,0]],len,m);else strip(T,g,pts,len,m);
  const cap=new T.Shape();if(p.profile==='square'){cap.moveTo(-w/2,0);cap.lineTo(-w/2,-w*.6);cap.lineTo(w/2,-w*.6);cap.lineTo(w/2,0);}else{for(let i=0;i<=24;i++){const a=Math.PI+i*Math.PI/24;const x=Math.cos(a)*w/2,y=Math.sin(a)*w/2;if(!i)cap.moveTo(x,y);else cap.lineTo(x,y);}}cap.closePath();
  const capMat=m.clone();capMat.side=T.DoubleSide;for(const z of [0,len]){const o=new T.Mesh(new T.ShapeGeometry(cap),capMat);o.position.z=z;g.add(o);}
  for(let z=.15;z<len;z+=.75){box(T,g,w*.94,.022,.027,m,0,-w*.44,z);box(T,g,.025,w*.55,.045,m,0,-w*.18,z);}
 }
 else if(p.kind==='ridge'||p.kind==='valley'){const sign=p.kind==='ridge'?1:-1, rise=w*.28;let pts=[[-w/2,0],[0,sign*rise],[w/2,0],[w/2,-t],[0,sign*rise-t],[-w/2,-t]];if(p.kind==='ridge'&&['tile','ceramic','concrete'].includes(p.roof)){pts=[];for(let i=0;i<=24;i++){const a=Math.PI-i*Math.PI/24;pts.push([Math.cos(a)*w/2,Math.sin(a)*rise]);}for(let i=24;i>=0;i--){const a=Math.PI-i*Math.PI/24;pts.push([Math.cos(a)*(w/2-t),Math.sin(a)*(rise-t)]);}}strip(T,g,pts,len,m);}
 else if(p.kind==='edge')strip(T,g,[[-w/2,0],[w/2,0],[w/2,-w*.5],[w/2-t,-w*.5],[w/2-t,-t],[-w/2,-t]],len,m);
 else if(p.kind==='snow'){
 const rows=Math.max(1,Math.min(3,Math.round(Number(p.rows)||1))),spacing=clamp(p.rowSpacing,.18,1,.38);
 for(let row=0;row<rows;row++){const x=row*spacing;
  if(p.variant==='point'){for(let z=.15;z<len;z+=.4){const a=box(T,g,.09,.09,.10,m,x,.045,z);a.rotation.z=.3;}}
  else {const lattice=p.variant==='lattice';
   for(const y of lattice?[.045,.18]:[.08,.16]){const a=cyl(T,g,lattice?.009:.018,lattice?.009:.018,len,m,x,y,len/2);a.rotation.x=Math.PI/2;}
   for(let z=.12;z<len;z+=lattice?.16:.65)box(T,g,.025,.20,lattice?.018:.12,m,x,.09,z);
  }
 }
}
 g.userData.exteriorPart=p.id;g.traverse(n=>{if(n.isMesh){n.userData.exteriorPart=p.id;n.userData.formaWeatherableSurface=true;}});return g;}
export function applyExterior(T,group,data,resolveParts){tagMeshes(group);const overrides=data?.surfaceOverrides||{};group.traverse(n=>{if(n.isMesh&&overrides[n.userData.extMeshId])n.userData.formaSurfaceOverride=overrides[n.userData.extMeshId];});if(group.userData.archStyle==='custom-glb'){try{prepareRecognizedRoof(T,group,data);}catch(e){console.warn('FORMA geometry recognition fallback',e);}}let changed=false;group.traverse(n=>{const kind=overrides[n.userData.extMeshId];if(n.isMesh&&kind&&n.userData.formaSurfaceOverride!==kind){n.userData.formaSurfaceOverride=kind;changed=true;}});if(changed)invalidateRecognition(group);if(resolveParts&&data?.parts?.length){try{data={...data,parts:resolveParts(group,data.parts)};}catch(e){console.warn('FORMA anchor fallback',e);}}const nodes=[];group.traverse(n=>{if(n.isMesh&&n.userData.extMeshId!=null)nodes.push(n);});for(const n of nodes){const p=data?.finishes?.[n.userData.extMeshId];if(p)applyFinish(T,group,n,p);}
 if(data?.parts?.some(p=>p.kind==='drainAssembly')){for(const n of nodes){const tag=(n.userData.architecturePart||'')+' '+n.name;if(!n.userData.exteriorPart&&/^(gutter|downpipe|flat-roof-scupper|scupper-drip)/i.test(tag.trim()))n.visible=false;}}
 if(group.userData.archStyle==='custom-glb'&&data?.parts?.length)data={...data,parts:resolveImportedWallParts(T,group,nodes,data.parts)};
 const replacementPlans=new Map(),claimed=new Set(),claimedCenters=[];group.userData.importOpeningConflicts=[];
 for(const p of data?.parts||[]){if(!p.importExisting)continue;try{const plan=resolveExistingImportedOpening(T,group,p);if(!plan||plan.sourceIds.some(id=>claimed.has(id))||claimedCenters.some(c=>Math.hypot(...c.map((v,i)=>v-p.importExisting.center[i]))<.07)){group.userData.importOpeningConflicts.push(p.id);continue;}replacementPlans.set(p.id,plan);claimedCenters.push(p.importExisting.center);plan.sourceIds.forEach(id=>claimed.add(id));}catch(e){group.userData.importOpeningConflicts.push(p.id);}}
 const completed=cutImportedWalls(T,group,nodes,data?.parts);
 for(const p of data?.parts||[]){if(p.importExisting&&!replacementPlans.has(p.id))continue;if(['window','door','opening'].includes(p.kind)&&(p.facadeOpening||p.importWall&&!completed.has(p.id)))continue;
 try{const plan=replacementPlans.get(p.id),actual=plan||p,o=createPart(T,actual);o.position.fromArray(actual.position);if(actual.quaternion)o.quaternion.fromArray(actual.quaternion);if(actual.importWall||actual.importExisting)o.userData.importedResolvedPart=actual;group.add(o);
 // Never hide original meshes until the replacement was created successfully.
 if(plan)for(const n of nodes)if(plan.sourceIds.includes(String(n.userData.extMeshId)))n.visible=false;
 }catch(e){if(p.importExisting)group.userData.importOpeningConflicts.push(p.id);console.warn('Exterior element skipped',e);}}
}
