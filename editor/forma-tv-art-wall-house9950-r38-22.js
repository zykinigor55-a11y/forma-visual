import {buildTelevision} from './forma-tv-display-shared-v1.js?v=1';
// FORMA TV ART WALL — metres, wall z=0, room +z.
export const DEFAULTS={width:2.4,height:1.8,columns:4,rows:3,gap:.002,pitch:.024,slatWidth:.014,projection:.08,panelBottom:.65,consoleWidth:2.7,consoleDepth:.42,consoleHeight:.30,consoleBottom:.20,drawers:4,screenInches:75};
const pattern=[[0,45,0],[90,90,1],[45,45,2],[135,90,1],[90,135,1],[45,0,0],[135,90,2],[90,45,1],[135,135,2],[45,90,1],[0,135,0],[45,45,1]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function normalize(o={}){let c={...DEFAULTS,...o};for(const k in DEFAULTS)if(!Number.isFinite(c[k]))c[k]=DEFAULTS[k];c.width=clamp(c.width,1.8,3.2);c.height=clamp(c.height,1.2,2.1);c.columns=clamp(Math.round(c.columns),3,6);c.rows=clamp(Math.round(c.rows),2,4);c.gap=clamp(c.gap,.001,.005);c.pitch=clamp(c.pitch,.012,.030);c.slatWidth=clamp(c.slatWidth,.007,c.pitch-.003);c.projection=clamp(c.projection,.065,.12);c.consoleWidth=clamp(c.consoleWidth,c.width,3.5);c.consoleDepth=clamp(c.consoleDepth,.36,.5);c.consoleHeight=clamp(c.consoleHeight,.26,.38);c.drawers=clamp(Math.round(c.drawers),3,5);c.screenInches=clamp(c.screenInches,55,85);return c}
function clip(p,nx,ny,k){let q=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],u=a[0]*nx+a[1]*ny-k,v=b[0]*nx+b[1]*ny-k;if(u<=1e-10)q.push(a);if(u*v<0){let t=u/(u-v);q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return q.filter((a,i)=>!i||Math.hypot(a[0]-q[i-1][0],a[1]-q[i-1][1])>1e-8)}
export function slats(p,angle,pitch,sw){let a=angle*Math.PI/180,nx=Math.cos(a),ny=Math.sin(a),ks=p.map(v=>v[0]*nx+v[1]*ny),out=[];for(let j=Math.floor(Math.min(...ks)/pitch)-1;j<=Math.ceil(Math.max(...ks)/pitch)+1;j++){let lo=j*pitch-sw/2,q=clip(clip(p,nx,ny,lo+sw),-nx,-ny,-lo);if(q.length>=3&&Math.abs(q.reduce((s,v,i)=>s+v[0]*q[(i+1)%q.length][1]-v[1]*q[(i+1)%q.length][0],0))>2e-7)out.push(q)}return out}
function uv(g,a=0){let p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t);if(!u)return;for(let i=0;i<u.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(Math.abs(n.getZ(i))>.5)u.setXY(i,(-s*x+c*y)/2.4+.5,(c*x+s*y)/.30+.5);else if(Math.abs(n.getX(i))>.5)u.setXY(i,y/2.4+.5,z/.30+.5);else u.setXY(i,x/2.4+.5,z/.30+.5)}u.needsUpdate=true}
// Physical UV scale: U follows the oak grain. Long horizontal plates share a continuous phase even across the fireplace cutout.
function box(T,p,w,h,d,x,y,z,m,name){
 const g=new T.BoxGeometry(w,h,d);
 if(/^Дубовая плита|^Дубовый торец/.test(name)){
  const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,vertical=name==='Дубовый торец';
  for(let i=0;i<U.count;i++){
   const X=P.getX(i)+x,Y=P.getY(i)+y,Z=P.getZ(i)+z,nx=Math.abs(N.getX(i)),ny=Math.abs(N.getY(i)),nz=Math.abs(N.getZ(i));
   if(vertical)U.setXY(i,ny>.5?Z/2.4+.5:Y/2.4+.5,(nx>.5?Z:X)/.30+.5);
   else U.setXY(i,nx>.5?Z/2.4+.5:X/2.4+.5,(ny>.5?Z:Y)/.30+.5);
  }U.needsUpdate=true;
 }else uv(g);
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.name=name;o.castShadow=o.receiveShadow=true;p.add(o);return o;
}
function merge(T,gs){let a=[],b=[],c=[];for(let g of gs){let q=g.index?g.toNonIndexed():g;for(let v of q.attributes.position.array)a.push(v);for(let v of q.attributes.normal.array)b.push(v);for(let v of q.attributes.uv.array)c.push(v);if(q!==g)q.dispose();g.dispose()}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('normal',new T.Float32BufferAttribute(b,3));g.setAttribute('uv',new T.Float32BufferAttribute(c,2));g.computeBoundingBox();return g}
export function buildTVArtWall(T,opt={},m={}){
 let c=normalize(opt),root=new T.Group(),panel=new T.Group(),cab=new T.Group(),tv=new T.Group();root.name='FORMA TV ART WALL';panel.name='Дубовое панно';cab.name='Тумба Push-to-open';tv.name='Телевизор';root.add(panel,cab,tv);const off=Number(opt.panelOffset)||0;panel.position.x=tv.position.x=off;
 const mat=(color,roughness=.52)=>new T.MeshStandardMaterial({color,roughness}),oak=m.oak||mat(0x806044),dark=m.darkOak||oak,olive=m.olive||mat(0x777b60),inner=mat(0x625747),black=mat(0x111415,.25),metal=new T.MeshStandardMaterial({color:0x88847b,metalness:.65,roughness:.42}),led=new T.MeshStandardMaterial({color:0xffd5a4,emissive:0xffcf9a,emissiveIntensity:2}),under=led.clone();
 let marble=null;if(m.marble&&opt.marbleWidth>0){const W=opt.marbleWidth,Y=opt.marbleHeight||2.965;marble=new T.Mesh(new T.BoxGeometry(W,Y,.018),m.marble);marble.name='FORMA Marble 01 · вертикальная плита справа';marble.position.set(c.consoleWidth/2-W/2,Y/2,.011);marble.receiveShadow=true;root.add(marble);}
 // Real stepped solid backing pieces: individual triangular fields also have different elevations.
 const w=c.width/c.columns-c.gap,h=c.height/c.rows-c.gap,back=c.projection-.052,spec=[];
 const substrate=mat(0x483123,.84),reliefOak=oak.clone();reliefOak.vertexColors=true;reliefOak.roughness=.60;
 function prism(poly,depth,base,angle,bevel,seed){
  const sh=new T.Shape();poly.forEach((v,j)=>j?sh.lineTo(...v):sh.moveTo(...v));sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,steps:1});g.translate(0,0,base+bevel);uv(g,angle);
  const u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position,col=[];
  for(let i=0;i<u.count;i++){u.setXY(i,u.getX(i)+seed*.73,u.getY(i)+seed*.39);let f=n.getZ(i)>.85?1:n.getZ(i)>.1?.88:.70;f*=.94+.10*(seed%1);col.push(f,f,f);}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g;
 }
 // Merge the color attribute too; each cell is two draw calls.
 function mergeRelief(gs){let colors=[];for(let g of gs){let q=g.index?g.toNonIndexed():g;colors.push(...q.attributes.color.array);if(q!==g)q.dispose()}let g=merge(T,gs);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g;}
 const depths=[.024,.038,.052];
 for(let y=0;y<c.rows;y++)for(let x=0;x<c.columns;x++){let i=y*c.columns+x,[a,b,l]=pattern[i%pattern.length],cell=new T.Group();cell.name='Модуль '+(i+1);cell.position.set(-c.width/2+(x+.5)*c.width/c.columns,c.panelBottom+c.height-(y+.5)*c.height/c.rows,back);panel.add(cell);
 let r=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],gs=[],bases=[],levels=[],angles=[];let fields=a===b?[[a,r,l]]:[[a,[r[0],r[1],r[2]],l],[b,[r[0],r[2],r[3]],(l+1+(i%2))%3]];
 for(let [angle,p,level] of fields){let total=depths[level],rib=.012+level*.002,base=total-rib;levels.push(total*1000);angles.push(angle);
 bases.push(prism(p,base,0,angle,0,(i+1)*.171));
 for(let q of slats(p,angle,c.pitch,c.slatWidth)){let seed=((i*131+gs.length*73)%997)/997;gs.push(prism(q,rib,base,angle,.0005,seed));}}
 let count=gs.length;if(count){let o=new T.Mesh(mergeRelief(gs),reliefOak);o.name='Объёмные дубовые ламели · ступенчатый рельеф';o.castShadow=o.receiveShadow=true;cell.add(o)}
 let support=new T.Mesh(mergeRelief(bases),substrate);support.name='Многослойное основание · тёмный дуб';support.castShadow=support.receiveShadow=true;cell.add(support);spec.push({module:i+1,widthMm:Math.round(w*1000),heightMm:Math.round(h*1000),thicknessMm:Math.max(...levels),fieldDepthsMm:levels,slats:count,angles});}
 const pc=c.panelBottom+c.height/2,pg=new T.Group(),cg=new T.Group();panel.add(pg);cab.add(cg);
 // One distance-field light wash, continuous around corners, fading to zero with no rectangular edge.
 function softWash(p,W,H,coreW,coreH,sigma,x,y,z,floor=false){
  const cv=document.createElement('canvas');cv.width=512;cv.height=Math.max(64,Math.min(512,Math.round(512*H/W)));const ctx=cv.getContext('2d'),im=ctx.createImageData(cv.width,cv.height);
  for(let j=0;j<cv.height;j++)for(let i=0;i<cv.width;i++){const X=(i/(cv.width-1)-.5)*W,Y=(j/(cv.height-1)-.5)*H,dx=Math.max(0,Math.abs(X)-coreW/2),dy=Math.max(0,Math.abs(Y)-coreH/2),d=Math.hypot(dx,dy),edge=Math.min((W/2-Math.abs(X)),(H/2-Math.abs(Y))),fade=clamp(edge/.06,0,1),v=Math.exp(-Math.pow(d/sigma,1.55))*fade;
   let k=(j*cv.width+i)*4;im.data[k]=255;im.data[k+1]=204;im.data[k+2]=146;im.data[k+3]=Math.round(112*v);}
  ctx.putImageData(im,0,0);let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;let mm=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});let o=new T.Mesh(new T.PlaneGeometry(W,H),mm);o.position.set(x,y,z);o.name='Мягкое непрерывное свечение';o.userData.tvLightWash=true;if(floor)o.rotation.x=-Math.PI/2;p.add(o);return o;
 }
 softWash(pg,c.width+.60,c.height+.60,c.width-.012,c.height-.012,.085,0,pc,marble?.position.z+.010||.004);
 for(let k of [-1,1]){box(T,pg,c.width-.07,.006,.007,0,pc+k*(c.height/2-.035),back-.009,led,'Скрытый LED');box(T,pg,.006,c.height-.07,.007,k*(c.width/2-.035),pc,back-.009,led,'Скрытый LED');}
 let C=c.consoleWidth,D=c.consoleDepth,H=c.consoleHeight,B=c.consoleBottom,t=.020,y=B+H/2,step=(C-2*t)/c.drawers,drawers=[];
 box(T,cab,C,t,D,0,B+t/2,D/2,oak,'Дубовая плита');for(let k of [-1,1])box(T,cab,t,H-2*t,D,k*(C-t)/2,y,D/2,oak,'Дубовый торец');const slot=opt.steamSlot,Y=B+H-t/2;if(slot){const l=slot.x-slot.w/2,r=slot.x+slot.w/2,a=slot.z-slot.d/2,b=slot.z+slot.d/2;for(const [x0,x1,z0,z1] of [[-C/2,l,0,D],[r,C/2,0,D],[l,r,0,a],[l,r,b,D]])if(x1>x0&&z1>z0)box(T,cab,x1-x0,t,z1-z0,(x0+x1)/2,Y,(z0+z1)/2,oak,'Дубовая плита · вырез под камин');}else box(T,cab,C,t,D,0,Y,D/2,oak,'Дубовая плита');
 box(T,cab,C-2*t,H-2*t,.018,0,y,.009,inner,'Задняя стенка');
 for(let i=0;i<c.drawers;i++){let p=new T.Group();p.position.set(-C/2+t+(i+.5)*step,y,0);p.userData.drawerIndex=i;cab.add(p);drawers.push(p);let f=box(T,p,step-.006,H-2*t-.006,.019,0,0,D-.0095,olive,'Оливковый фасад');f.userData.drawerIndex=i;if(slot&&i===0){p.name='Съёмная сервисная панель парового камина';continue;}let bw=step-.047,bh=H-2*t-.055,bd=D-.075;box(T,p,bw,.016,bd,0,-bh/2+.008,.035+bd/2,inner,'Дно');for(let k of [-1,1]){box(T,p,.014,bh,bd,k*(bw-.014)/2,0,.035+bd/2,inner,'Боковина');box(T,p,.012,.026,bd-.02,k*(bw/2+.006),-bh/2+.022,.035+bd/2,metal,'Направляющая')}for(let z of [.042,.035+bd-.007])box(T,p,bw-.028,bh,.014,0,0,z,inner,'Стенка')}
 box(T,cg,C-.10,.009,.012,0,B-.004,D-.055,under,'Нижний LED');softWash(cg,C+.55,.85,C-.08,.10,.17,0,.008,D*.70,true);
 // Original shared TV generator, powered off, with real scene reflection supplied by caller's Reflector.
 const ty=c.panelBottom+c.height*.46,television=buildTelevision(T,opt.RoundedBoxGeometry||T.BoxGeometry,{t:'oled',d:c.screenInches,s:'off',h:ty*1000,a:0,l:false,sound:false,f:'oak'});
 television.position.z=c.projection+.052;tv.add(television);let display;television.traverse(o=>{if(o.isMesh&&o.name==='Screen glass')display=o;});
 let reflector=null;const targets=drawers.map(()=>0);
 if(display){display.userData.tvScreen=true;display.material.color.setHex(0x0b0c0e);display.material.roughness=.15;display.material.clearcoat=1;
  if(opt.Reflector){const w=television.userData.screenWidth,h=television.userData.screenHeight,shader={uniforms:{color:{value:new T.Color(0x08090a)},tDiffuse:{value:null},textureMatrix:{value:new T.Matrix4()}},vertexShader:'uniform mat4 textureMatrix; varying vec4 vUv; void main(){vUv=textureMatrix*vec4(position,1.0);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv; void main(){vec2 uv=vUv.xy/vUv.w; vec3 r=texture2D(tDiffuse,uv).rgb*.40; r+=texture2D(tDiffuse,uv+vec2(.002,0.)).rgb*.15; r+=texture2D(tDiffuse,uv-vec2(.002,0.)).rgb*.15; r+=texture2D(tDiffuse,uv+vec2(0.,.002)).rgb*.15; r+=texture2D(tDiffuse,uv-vec2(0.,.002)).rgb*.15; gl_FragColor=vec4(color+r*.17,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'};
   reflector=new opt.Reflector(new T.PlaneGeometry(w-.001,h-.001),{color:0x08090a,textureWidth:opt.mobile?256:512,textureHeight:opt.mobile?256:512,clipBias:.003,shader,multisample:0});reflector.position.copy(display.position);reflector.position.z+=.0017;display.parent.add(reflector);reflector.name='Экран · отражение реальной сцены';reflector.userData.tvScreen=true;reflector.userData.tvReflection=true;reflector.castShadow=reflector.receiveShadow=false;let last=-Infinity,render=reflector.onBeforeRender;
   reflector.onBeforeRender=function(renderer,scene,camera,geometry,material,group){let now=performance.now();if(now-last<(opt.mobile?400:160))return;if(camera.position.distanceTo(this.getWorldPosition(new T.Vector3()))>7)return;last=now;render.call(this,renderer,scene,camera,geometry,material,group);};
  }
 }
 function tick(dt=.016){drawers.forEach((p,i)=>{p.position.z+=(targets[i]*(D-.10)-p.position.z)*(1-Math.exp(-dt*12))});if(reliefOak.map!==oak.map){for(let k of ['map','normalMap','bumpMap','roughnessMap'])reliefOak[k]=oak[k];reliefOak.needsUpdate=true;}reliefOak.color.copy(oak.color);}

 root.userData.tvArt={config:c,spec,panel,cab,tv,drawers,tick,toggleDrawer(i){if(i>=0&&i<targets.length&&!(slot&&i===0))targets[i]=1-targets[i]},setMarbleHeight(v){if(marble&&Number.isFinite(v)&&v>1&&Math.abs(marble.position.y*2-v)>.001){marble.geometry.dispose();marble.geometry=new T.BoxGeometry(opt.marbleWidth,v,.018);marble.position.y=v/2;}},setPanelLight(v){pg.visible=!!v},setCabLight(v){cg.visible=!!v},setTV(v){if(reflector)reflector.visible=!!v},toggleTV(){if(reflector)reflector.visible=!reflector.visible},reflector};tick(0);return root;
}
