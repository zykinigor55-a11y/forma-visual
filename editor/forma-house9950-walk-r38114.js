// R38.114: unified walk interactions on existing models. No material replacements.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function discRect(x,z,r,l,R,f,B){const dx=x-clamp(x,l,R),dz=z-clamp(z,f,B);return dx*dx+dz*dz<r*r;}
export function wallBlocks(w,x,z,r=.15){const c=Math.cos(w.ang),s=Math.sin(w.ang),dx=x-w.x,dz=z-w.z,u=c*dx-s*dz,v=s*dx+c*dz;let seg=[[0,w.len]];for(const o of w.openings||[]){if(o.kind!=='door')continue;const l=o.x-o.w/2,R=o.x+o.w/2;seg=seg.flatMap(([a,b])=>R<=a||l>=b?[[a,b]]:[[a,Math.min(b,l)],[Math.max(a,R),b]].filter(q=>q[1]-q[0]>1e-6));}return seg.some(([a,b])=>discRect(u,v,r,a,b,0,w.d));}
export function attachWalkInteractions(T,{view,renderer,camera,getRoot,getGround,getEntry,getBath,getVanity,isWalking,isEditing,getPlayer,getLights,toggleLights,masterOff,changed,stopMotion}){
 const cn=renderer.domElement,ray=new T.Raycaster(),ndc=new T.Vector2(),tmp=new T.Vector3(),screen=new T.Vector3(),direction=new T.Vector3();
 let lastRoot=null,doors=[],walls=[],actions=[],meshAction=new WeakMap(),active=null,tap=null,lastHint=-Infinity,sceneMeshes=[];
 const marker=document.createElement('button');marker.type='button';marker.hidden=true;marker.style.cssText='position:absolute;z-index:18;transform:translate(-50%,-50%);padding:10px 14px;min-height:44px;background:#282722ed;color:#f6ead8;border:1px solid #e6d0ad;border-radius:22px;font:600 13px system-ui;white-space:nowrap;box-shadow:0 3px 14px #0005;touch-action:manipulation;';view.append(marker);
 const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
 const meshes=o=>{const a=[];o.traverse(m=>{if(m.isMesh)a.push(m);});return a;};
 function register(o,{kind='door',label='',state=()=>false,run,anchor=null}){const ms=meshes(o);if(!ms.length)return;const box=new T.Box3().setFromObject(o),center=anchor||o.worldToLocal(box.getCenter(new T.Vector3()));const a={o,ms,center,kind,label,state,run};actions.push(a);for(const m of ms)meshAction.set(m,a);return a;}
 function localBounds(o,parent){o.updateWorldMatrix(true,true);const b=new T.Box3(),inv=parent.matrixWorld.clone().invert();o.traverse(m=>{if(!m.isMesh)return;m.geometry.computeBoundingBox();const q=m.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));b.union(q);});return b;}
 function animateNode(o,{axis='y',angle=0,shift=null,kind='door',label='',targets=null}={}){const initial=o.position.clone(),rot=o.rotation[axis];let open=false,motion=null;const act=register(targets||o,{kind,label,state:()=>open,run:()=>{if(motion)return;motion={at:performance.now(),from:open?1:0,to:open?0:1};open=!open;}});if(act)act.tick=now=>{if(!motion)return;const q=ease((now-motion.at)/420),v=motion.from+(motion.to-motion.from)*q;o.rotation[axis]=rot+angle*v;if(shift)o.position.copy(initial).addScaledVector(shift,v);if(q>=1)motion=null;changed();};}
 function pivotParts(parent,parts,point,options){if(!parts.length)return;const g=new T.Group();g.name='WALK · подвижный мебельный узел';g.position.copy(point);parent.add(g);g.updateWorldMatrix(true,false);for(const m of parts)g.attach(m);animateNode(g,options);}
 function refresh(){const r=getRoot();if(r===lastRoot)return;lastRoot=r;doors=[];walls=[];actions=[];meshAction=new WeakMap();sceneMeshes=[];active=null;marker.hidden=true;if(!r)return;r.updateMatrixWorld(true);
 const all=[];r.traverse(o=>all.push(o));
 for(const o of all){if(o.userData?.dioWall&&o.parent===getGround())walls.push(o.userData.dioWall);
 if(o.name!=='DOOR_LEAF_PIVOT')continue;const leaf=o.getObjectByName('leaf_geometry'),pair=leaf?.getObjectByName('FORMA_HANDLE_PAIR');if(!pair)continue;
 const levers=[];for(const side of pair.children){if(!side.isGroup)continue;const grip=new T.Group();grip.name='WALK · рычаг';for(const m of side.children.filter(m=>/lever_neck|lever_grip|spindle|tube_grip|tube_end|curved_lever|rounded_end|hexagonal_grip|hex_end_bevel/.test(m.name)))grip.add(m);side.add(grip);levers.push(grip);}
 const d={pivot:o,leaf,w:o.userData.leafWidth||.8,t:o.parent.userData.params?.leaf||.045,ground:false,angle:Math.sign(o.userData.openAngle||1)*Math.PI*100/180,open:Math.abs(o.rotation.y)>.2,motion:null,levers};for(let a=o;a;a=a.parent)if(a===getGround())d.ground=true;doors.push(d);
 for(const side of pair.children)if(side.isGroup){const a=register(side,{state:()=>d.open,run:()=>{if(!d.motion){d.motion={at:performance.now(),from:o.rotation.y,to:d.open?0:d.angle};}},anchor:new T.Vector3(.05,0,.05)});if(a)a.handleSide=side;}
 }
 // Switches use the exact electrical group IDs and existing on/off controls.
 for(const o of all){const ids=o.userData?.r38SwitchGroups;if(!ids?.length||o.parent?.userData?.r38SwitchGroups?.length)continue;register(o,{kind:'light',label:'',state:()=>ids.some(id=>Number(getLights()[id])>0),run:()=>o.userData.r38MasterOff?masterOff():toggleLights(ids)});}
 // Reuse the entry cabinet's own independent push-latch state machine.
 const ent=getEntry();for(const f of ent?.userData.doorFaces||[]){register(f,{kind:'cabinet',state:()=>Math.abs(f.parent.rotation.y)>.025,run:()=>ent.userData.pressDoor(f.userData.entryDoorIndex)});}
 const key=ent?.getObjectByName('Ящик ключей · push-to-open');if(key)register(key,{kind:'drawer',state:()=>ent.userData.drawerOpen,run:()=>ent.userData.toggleDrawer()});
 // WC original pivots, vanity original drawer groups.
 const bath=getBath();for(const o of all.filter(o=>/^(Левый|Правый) фасад · push-to-open$/.test(o.name)&&o.parent?.name.startsWith('WC-01'))){animateNode(o,{kind:'cabinet',angle:(o.name.startsWith('Левый')?1:-1)*Math.PI*.48});}
 const vanity=getVanity();for(const o of all.filter(o=>/^(Верхний ящик · П-образный|Нижний ящик · полотенца)/.test(o.name)))animateNode(o,{kind:'drawer',shift:new T.Vector3(0,0,.25)});
 // Kitchen fronts and actual drawer boxes. Per-leaf, not entire kitchen module.
 const kitchen=all.find(o=>o.name==='Modern Gold · кухня у ОК22'),models=kitchen?.userData.modules||[];
 if(kitchen)for(const node of all.filter(o=>o.userData?.moduleId&&models.some(m=>m.id===o.userData.moduleId))){const m=models.find(m=>m.id===node.userData.moduleId),parts=node.children.filter(x=>x.isMesh);const fs=parts.filter(x=>/^Фасад(?:$| ·)/.test(x.name));const used=new Set();
 for(const f of fs){const b=localBounds(f,node),c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());if(sz.x<.06||sz.y<.06)continue;const drawer=['drawers','mixed'].includes(m.storage)&&!['fridge','stack','dishwasher'].includes(m.type);let p=[f];used.add(f);
 for(const q of parts){if(used.has(q)||!(/^(Ручка ·|Дно ящика|Борт ящика|Задняя стенка ящика|Рельеф)/.test(q.name)))continue;const v=localBounds(q,node).getCenter(new T.Vector3());if(Math.abs(v.x-c.x)<sz.x/2+.025&&Math.abs(v.y-c.y)<sz.y/2+.04){p.push(q);used.add(q);}}
 if(drawer){pivotParts(node,p,c,{kind:'drawer',shift:new T.Vector3(0,0,Math.min(.40,m.d/1000*.62))});}
 else if(m.type==='dishwasher'){pivotParts(node,p,new T.Vector3(c.x,b.min.y,c.z),{axis:'x',angle:Math.PI*.47,kind:'cabinet',label:'Посудомоечная машина'});}
 else {const right=c.x>.04,hinge=right?b.max.x:b.min.x;pivotParts(node,p,new T.Vector3(hinge,c.y,c.z),{kind:'cabinet',angle:(right?1:-1)*Math.PI*.48});}}
 // Glazed door profiles form one leaf; keep stationary cabinet shell and shelf lights.
 if(m.type==='vitrine'){const p=parts.filter(q=>/^(Рамка витрины|Стекло витрины|Уплотнитель стекла|Скрытая петля стеклянной дверцы)/.test(q.name));if(p.length){const b=new T.Box3();for(const q of p)b.union(localBounds(q,node));const c=b.getCenter(new T.Vector3());pivotParts(node,p,new T.Vector3(b.min.x,c.y,c.z),{kind:'cabinet',angle:-Math.PI*.48});}}
 }
 // Bedroom wardrobe, including separate upper doors and associated handles.
 const wd=all.find(o=>o.name.startsWith('Шкаф 1530 × 600'));if(wd){const p=wd.children.filter(o=>o.isMesh);for(const f of p.filter(o=>/^(Левая|Правая) · фасад/.test(o.name))){const b=localBounds(f,wd),c=b.getCenter(new T.Vector3()),right=f.name.startsWith('Правая');const related=p.filter(q=>/ручка бронза|Крепление ручки/.test(q.name)&&localBounds(q,wd).getCenter(new T.Vector3()).y>b.min.y&&localBounds(q,wd).getCenter(new T.Vector3()).y<b.max.y&&localBounds(q,wd).getCenter(new T.Vector3()).z>b.min.z&&localBounds(q,wd).getCenter(new T.Vector3()).z<b.max.z);pivotParts(wd,[f,...related],new T.Vector3(c.x,c.y,right?b.max.z:b.min.z),{kind:'cabinet',angle:(right?-1:1)*Math.PI*.48});}
 const f=p.find(o=>o.name==='Витрина · фасад нижнего ящика');if(f){const h=p.find(o=>o.name==='Витрина · ручка ящика');pivotParts(wd,[f,...(h?[h]:[])],localBounds(f,wd).getCenter(new T.Vector3()),{kind:'drawer',shift:new T.Vector3(.30,0,0)});}}
 // Hall console and fallback nightstands already have their own drawer groups.
 for(const o of all.filter(o=>/^(Ящик Push-to-open|Один выдвижной ящик GRV)$/.test(o.name)))animateNode(o,{kind:'drawer',shift:new T.Vector3(0,0,.22)});
 const lau=all.find(o=>o.name==='Санузел · встроенная архитектурная стена');if(lau)for(const f of lau.children.slice().filter(o=>o.isMesh&&/открывающийся фасад|^Открывающийся фасад|^Откидной фасад/i.test(o.name))){const b=localBounds(f,lau),c=b.getCenter(new T.Vector3());if(/Откидной/.test(f.name))pivotParts(lau,[f],new T.Vector3(c.x,b.min.y,c.z),{axis:'x',angle:Math.PI*.25,kind:'cabinet'});else pivotParts(lau,[f],new T.Vector3(b.min.x,c.y,c.z),{angle:-Math.PI*.48,kind:'cabinet'});}
 r.updateMatrixWorld(true);sceneMeshes=meshes(r);
 }
 function leafBlocks(d,x,z,rad=.15){tmp.set(x,0,z);d.leaf.worldToLocal(tmp);return discRect(tmp.x,tmp.z,rad,-d.w/2,d.w/2,-d.t/2,d.t/2);}
 function canWalk(x,z,obs=[]){refresh();const rad=.15;if(x<.475+rad||x>9.475-rad||z<.475+rad||z>9.475-rad)return false;if(discRect(x,z,rad,.475,4.11,3.83,5.10))return false;if(walls.some(w=>wallBlocks(w,x,z,rad))||doors.some(d=>d.ground&&leafBlocks(d,x,z,rad)))return false;if(obs.some(b=>discRect(x,z,rad,b.min.x,b.max.x,b.min.z,b.max.z)))return false;if(discRect(x,z,rad,5.405,5.955,7.725,8.605))return false;return true;}
 function hitAt(x,y){const rect=cn.getBoundingClientRect();ndc.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);ray.setFromCamera(ndc,camera);ray.far=2.3;const hits=ray.intersectObjects(sceneMeshes,false);for(const h of hits){if(!visible(h.object))continue;const a=meshAction.get(h.object);if(a)return a;if([].concat(h.object.material||[]).every(m=>m.transparent&&m.opacity<.35))continue;return null;}return null;}
 function actionText(a){if(a.kind==='light')return a.state()?'Выключить свет':'Включить свет';if(a.kind==='drawer')return a.state()?'Закрыть ящик':'Выдвинуть ящик';return a.state()?'Закрыть '+(a.kind==='cabinet'?'шкаф':'дверь'):'Открыть '+(a.kind==='cabinet'?'шкаф':'дверь');}
 function perform(a){if(!a||!isWalking()||isEditing())return;stopMotion();a.run();changed();lastHint=-Infinity;}
 function update(now){refresh();for(const a of actions)a.tick?.(now);for(const d of doors){const m=d.motion;if(!m)continue;const t=now-m.at;for(const l of d.levers)l.rotation.z=-Math.PI/6*ease(t/130)*(1-ease((t-625)/175));const old=d.pivot.rotation.y;d.pivot.rotation.y=m.from+(m.to-m.from)*ease((t-120)/660);d.pivot.updateWorldMatrix(true,true);const p=getPlayer();if(p&&d.ground&&leafBlocks(d,p.x,p.z,.16)){d.pivot.rotation.y=old;d.pivot.updateWorldMatrix(true,true);d.motion=null;d.open=Math.abs(old)>.08;for(const l of d.levers)l.rotation.z=0;}else if(t>=800){d.pivot.rotation.y=m.to;d.open=Math.abs(m.to)>.08;d.motion=null;}changed();}
 if(!isWalking()||isEditing()){active=null;marker.hidden=true;return;}if(now-lastHint<160)return;lastHint=now;camera.updateMatrixWorld();const rect=cn.getBoundingClientRect(),vr=view.getBoundingClientRect(),candidates=[];
 for(const a of actions){if(!visible(a.o))continue;tmp.copy(a.center);a.o.localToWorld(tmp);const dist=tmp.distanceTo(camera.position);if(dist>2.2||dist<.17)continue;if(a.handleSide){const n=new T.Vector3(0,0,1).transformDirection(a.handleSide.matrixWorld);direction.copy(camera.position).sub(tmp);if(n.dot(direction)<.015)continue;}screen.copy(tmp).project(camera);if(screen.z<-1||screen.z>1||Math.abs(screen.x)>.88||Math.abs(screen.y)>.77)continue;const x=rect.left+(screen.x+1)*rect.width/2,y=rect.top+(1-screen.y)*rect.height/2;candidates.push({a,x,y,score:screen.x*screen.x+screen.y*screen.y+dist*.12});}
 active=null;for(const q of candidates.sort((a,b)=>a.score-b.score).slice(0,4)){if(hitAt(q.x,q.y)===q.a){active=q;break;}}
 if(!active){marker.hidden=true;return;}marker.textContent=actionText(active.a);marker.hidden=false;marker.style.left=clamp(active.x-vr.left,95,vr.width-95)+'px';marker.style.top=clamp(active.y-vr.top-36,110,vr.height-155)+'px';
 }
 marker.onclick=()=>perform(active?.a);
 cn.addEventListener('pointerdown',e=>{tap=isWalking()&&!isEditing()&&e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}:null;},true);
 cn.addEventListener('pointermove',e=>{if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>9)tap=null;},true);
 cn.addEventListener('pointercancel',()=>tap=null,true);
 cn.addEventListener('pointerup',e=>{const t=tap;tap=null;if(t&&t.id===e.pointerId&&performance.now()-t.t<550&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<9&&isWalking()&&!isEditing()){const a=hitAt(e.clientX,e.clientY)||(active&&Math.hypot(e.clientX-active.x,e.clientY-active.y)<30?active.a:null);if(a)perform(a);}},true);
 return {update,canWalk};
}
