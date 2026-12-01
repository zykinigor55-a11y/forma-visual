/* R20: two-point photographic projection, local forest framing, no AI configuration. */
export function correctedCameraR20(T,source){
 if(!source?.isPerspectiveCamera||source.userData?.formaTwoPointR20)return source;
 const direction=source.getWorldDirection(new T.Vector3()),flat=new T.Vector3(direction.x,0,direction.z);
 if(flat.length()<.001||Math.abs(direction.y)>.64)return source;
 flat.normalize();const c=source.clone();c.userData.formaTwoPointR20=true;c.up.set(0,1,0);
 c.lookAt(c.position.clone().add(flat));c.clearViewOffset();
 const pitch=Math.atan2(direction.y,Math.hypot(direction.x,direction.z));
 const shift=T.MathUtils.clamp(-.5*Math.tan(pitch)*c.zoom/Math.tan(T.MathUtils.degToRad(c.fov*.5)),-.65,.65);
 c.setViewOffset(c.aspect,1,0,shift,c.aspect,1);c.updateMatrixWorld(true);return c;
}
export function frameForestR20(doc,key,cameras){
 const rev=key+':forest-frame-r20';if(localStorage.getItem(rev)==='1')return false;
 const ck=key+':media-v1',raw=localStorage.getItem(key),saved=localStorage.getItem(ck);
 if(raw)localStorage.setItem(key+':backup-before-r20',raw);if(saved)localStorage.setItem(ck+':backup-before-r20',saved);
 const W=doc.site.width,H=doc.site.height;for(const index of [0,1,2,3,10]){const c=cameras[index];
 const x=c.position[0]+W/2,y=c.position[2]+H/2,dx=c.target[0]-c.position[0],dy=c.target[2]-c.position[2],L=Math.hypot(dx,dy),fx=dx/L,fy=dy/L,rx=-fy,ry=fx;
 // Only replace generated framing oaks for this main view, never user plants.
 if(index===0)doc.objects=doc.objects.filter(o=>!/^cedar-r19-oak-0-/.test(o.id));
 for(const side of [-1,1]){
 const d=5.1,s=3.7*side,px=x+fx*d+rx*s,py=y+fy*d+ry*s;
 if(px<.5||px>W-.5||py<.5||py>H-.5)continue;
 // Reposition only older generated framing trees that overlap the new trunk.
 for(const o of doc.objects){if(/^forest-r15-(frame|canopy)-/.test(o.id)&&Math.hypot(o.x-px,o.y-py)<2.3){o.x=Math.max(.5,Math.min(W-.5,o.x+rx*side*2.6));o.y=Math.max(.5,Math.min(H-.5,o.y+ry*side*2.6));}}
 const id='cedar-r20-frame-'+index+'-'+(side<0?'left':'right');if(doc.objects.some(o=>o.type==='trees'&&Math.hypot(o.x-px,o.y-py)<2.2))continue;
 if(!doc.objects.some(o=>o.id===id))doc.objects.push({id,catalogId:'oak',type:'trees',x:px,y:py,height:24,diameter:23,rotation:side<0?72:222,variant:side<0?1:2,oak:{age:150}});
 }
 }
 let old=[];try{old=JSON.parse(saved||'[]')}catch{}if(!Array.isArray(old))old=[];
 const updated=cameras.map(c=>{const a=old.find(o=>o.id===c.id)||c;const sunny=a.atmosphere?.weather==='sunny',day=a.atmosphere?.time==='day',warm=day&&sunny,base={...a.solar},amb={...a.ambient};
 if(warm){base.strength=1.10;base.softness=3.4;base.elevation=Math.min(31,base.elevation||31);amb.globalFill=54;amb.clouds=34;amb.cloudDensity=30;}
 if(a.atmosphere?.weather==='after-rain'){amb.globalFill=68;}
 const {thumb,...rest}=a;return {...rest,solar:base,ambient:amb,twoPoint:!a.id.endsWith('-05')};});
 localStorage.setItem(key,JSON.stringify(doc));localStorage.setItem(ck,JSON.stringify([...updated,...old.filter(o=>!/^cedar-editorial-/.test(o.id||''))]));localStorage.setItem(rev,'1');return true;
}
export function shadeFrameOakR20(T,g){
 const dark=new T.Color('#777b69'),moss=new T.Color('#677b42');
 g.traverse(n=>{if(!n.isMesh||n.isInstancedMesh)return;const mats=Array.isArray(n.material)?n.material:[n.material];
 if(!mats.some(m=>m?.vertexColors&&m.normalMap))return;
 for(const m of mats){if(m?.color){m.color.multiply(dark);m.roughness=.96;m.envMapIntensity=.12;}}
 const p=n.geometry?.attributes?.position,c=n.geometry?.attributes?.color;if(!p||!c)return;
 for(let i=0;i<c.count;i++){const y=p.getY(i),x=p.getX(i),z=p.getZ(i),patch=.5+.25*Math.sin(x*7+z*4+y*2)+.25*Math.sin(z*13-x*5+y*3);const k=Math.max(0,1-y/3.5)*Math.max(0,(patch-.32)/.68)*.85;
 if(k>0)c.setXYZ(i,c.getX(i)*(1-k+k*moss.r),c.getY(i)*(1-k+k*moss.g),c.getZ(i)*(1-k+k*moss.b));}c.needsUpdate=true;});
}
export function copperChainsR20(T,g){
 g.updateMatrixWorld(true);
 const existing=new Set(['source-859504090__steel','source-644586526__steel','source-741194936__steel','source-300599966__steel']);
 const gutterIds=new Set(['source-270947943__steel','source-437564108__steel']);
 const gutters=[];const copper=new T.MeshStandardMaterial({color:'#593c2e',metalness:.78,roughness:.47});
 const normalized=n=>(n.name||'').replace(/[^a-zA-Z0-9_-]/g,'');
 g.traverse(n=>{if(!n.isMesh)return;const name=normalized(n);if([...existing].some(id=>name.includes(id)))n.material=copper.clone();if([...gutterIds].some(id=>name.includes(id)))gutters.push(n);});
 if(gutters.length!==2)return;
 for(const n of gutters){
  const b=new T.Box3().setFromObject(n);if(b.isEmpty())continue;
  const top=g.worldToLocal(new T.Vector3((b.min.x+b.max.x)/2,b.min.y-.025,b.max.z-.04));
  if(!Number.isFinite(top.y)||top.y<2||top.y>12)continue;
  const H=top.y-.08,step=.071,N=Math.max(1,Math.floor(H/step)),ring=new T.TorusGeometry(.027,.0055,7,14),links=new T.InstancedMesh(ring,copper.clone(),N);
  const dummy=new T.Object3D();for(let i=0;i<N;i++){dummy.position.set(top.x,top.y-.035-i*step,top.z);dummy.rotation.set(0,i%2?Math.PI/2:0,0);dummy.scale.set(.77,1.5,1);dummy.updateMatrix();links.setMatrixAt(i,dummy.matrix);}
  links.name='Cedar copper rain chain';links.castShadow=true;links.receiveShadow=true;g.add(links);
  const outlet=new T.Mesh(new T.CylinderGeometry(.041,.029,.08,12),copper.clone());outlet.position.copy(top);outlet.castShadow=true;g.add(outlet);
 }
}
