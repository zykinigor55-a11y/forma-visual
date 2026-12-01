/* Forest editorial revision: non-destructive additions, camera presets, rosehip. */
export function editorialR19(doc,old){
 const w=doc.site.width,h=doc.site.height,cx=doc.house.x,cf=h-doc.house.y,hw=doc.house.width/2,hd=doc.house.height/2;
 const front=cf-hd,left=cx-hw,right=cx+hw;
 const pos=(x,f,y)=>[Math.max(.8,Math.min(w-.8,x))-w/2,y,h/2-Math.max(.8,Math.min(h-.8,f))];
 const aim=(x,f,y)=>[x-w/2,y,h/2-f];
 const rows=[
 [cx+1.2,front-20,1.30,cx,cf-1,3.25,25],
 [right+10,front-15,1.38,cx,cf-1,3.25,28],
 [cx-15,front-13,1.15,cx,cf,3.15,27],
 [right+13,cf+8,1.35,cx,cf,3.10,26],
 [left-9,front-13,14,cx,cf,1.5,24],
 [cx-3,front-8,1.35,cx-1.2,front+.5,2.3,45],
 [left-5,front-7.5,1.25,left+.6,front+.9,2.1,50],
 [cx-15,front-13,1.22,cx,cf,3.15,27],
 [cx+1.2,front-20,1.30,cx,cf-1,3.25,25],
 [right+10,front-15,1.38,cx,cf-1,3.25,28],
 [cx-16,front-14,1.05,cx,cf,3.0,26]
 ];
 return old.map((c,i)=>{const [x,f,y,tx,tf,ty,lens]=rows[i];return {...c,position:pos(x,f,y),target:aim(tx,tf,ty),lens,zoom:1};});
}
export function migrateForestR19(doc,key,cameras){
 const rev=key+':editorial-landscape-r19';if(localStorage.getItem(rev)==='1')return false;
 const raw=localStorage.getItem(key),ck=key+':media-v1',old=localStorage.getItem(ck);
 if(raw)localStorage.setItem(key+':backup-before-r19',raw);if(old)localStorage.setItem(ck+':backup-before-r19',old);
 const W=doc.site.width,H=doc.site.height,b=doc.house,objects=doc.objects;
 const used=new Set(objects.map(o=>o.id));
 const segmentDistance=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy);};
 const add=(id,sp,x,y,height,diameter,age)=>{id='cedar-r19-'+id;if(used.has(id)||x<.5||x>W-.5||y<.5||y>H-.5)return;
 if(Math.abs(x-b.x)<b.width/2+1.1&&Math.abs(y-b.y)<b.height/2+1.1)return;
 if(objects.some(o=>o.type==='pavers'&&o.points?.some((a,i)=>i>0&&segmentDistance(x,y,o.points[i-1],a)<(o.width||1)/2+Math.min(.8,diameter*.22))))return;
 if(objects.some(o=>o.type==='trees'&&Math.hypot(o.x-x,o.y-y)<(sp==='oak'?2.4:1.05)))return;
 if(objects.some(o=>o.type==='shrubs'&&sp!=='oak'&&Math.hypot(o.x-x,o.y-y)<.52))return;
 objects.push({id,catalogId:sp,type:sp==='oak'?'trees':'shrubs',x,y,height,diameter,rotation:(objects.length*137)%360,variant:objects.length%3+1,...(age?{oak:{age}}:{})});used.add(id);};
 // Frame the hero and the three-quarter shots from measured camera sightlines.
 for(const j of [0,2,1,3]){
 const c=cameras[j],x=c.position[0]+W/2,y=c.position[2]+H/2,dx=c.target[0]-c.position[0],dy=c.target[2]-c.position[2],l=Math.hypot(dx,dy),fx=dx/l,fy=dy/l,rx=-fy,ry=fx;
 for(const side of [-1,1]){
 const p=(d,s)=>[x+fx*d+rx*s*side,y+fy*d+ry*s*side];
 // Stems at frame margin, low plants at progressively deeper levels.
 if(j===0||j===2){let q=p(5.8,4.35);add('oak-'+j+'-'+side,'oak',...q,23,12,150);}
 let q=p(4.5,2.75);add('juniper-'+j+'-'+side,'juniper',...q,.60,1.85);
 q=p(6.2,3.55);add('juniper2-'+j+'-'+side,'juniper',...q,.72,2.05);
 q=p(3.5,2.35);add('fern-'+j+'-'+side,'fern',...q,.64,1.05);
 q=p(5.1,3.3);add('fern2-'+j+'-'+side,'fern-02',...q,.78,1.2);
 if(j===2||j===0){q=p(4.3,3.25);add('rosehip-'+j+'-'+side,'barberry',...q,1.12,1.45);}
 }}
 let saved=[];try{saved=JSON.parse(old||'[]')||[]}catch{}if(!Array.isArray(saved))saved=[];
 localStorage.setItem(key,JSON.stringify(doc));localStorage.setItem(ck,JSON.stringify([...cameras,...saved.filter(c=>c?.id&&!/^cedar-editorial-/.test(c.id))]));localStorage.setItem(rev,'1');return true;
}
export function rosehipR19(T,o,season,wet){
 const g=new T.Group(),H=o.height||1.12,D=o.diameter||1.45;
 let seed=7813+Math.round(o.x*17+o.y*31);const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const wood=new T.MeshStandardMaterial({color:0x665044,roughness:.92}),leaf=new T.MeshStandardMaterial({color:season==='autumn'?0x777340:0x425839,roughness:wet?.43:.79,side:T.DoubleSide}),berry=new T.MeshStandardMaterial({color:0xa83226,roughness:wet?.30:.58}),tip=new T.MeshStandardMaterial({color:0x493427,roughness:.85}),dew=new T.MeshPhysicalMaterial({color:0xe2edf2,roughness:.08,metalness:0,transparent:true,opacity:.62,clearcoat:1});
 const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0),dummy=new T.Object3D();
 const stems=[],leaves=[],berries=[],tips=[],drops=[];
 for(let i=0;i<23;i++){
 const a=i*2.39996+rnd()*.3,L=H*(.72+rnd()*.28),reach=D*(.28+rnd()*.16),pts=[];
 for(let j=0;j<=7;j++){const t=j/7;pts.push(v(Math.cos(a)*reach*t*t,L*t*(1-.19*t),Math.sin(a)*reach*t*t));}
 for(let j=1;j<pts.length;j++){const p=pts[j-1],q=pts[j];stems.push([p.clone().lerp(q,.5),q.clone().sub(p),.007*(1-j/10)+.001]);}
 for(let j=2;j<7;j++){const p=pts[j];for(let k=0;k<5;k++){const an=a+(k-2)*.75+(j%2)*.4;const offset=v(Math.cos(an)*.055,.018+rnd()*.04,Math.sin(an)*.055);if(season!=='winter'){leaves.push([p.clone().add(offset),an,.065+rnd()*.025]);if(wet&&rnd()<.13)drops.push(p.clone().add(offset).add(v(0,.009,0)));}}}
 if(season!=='spring')for(let k=0;k<3;k++){const p=pts[6].clone().lerp(pts[7],rnd()).add(v((rnd()-.5)*.07,-.025,(rnd()-.5)*.07));berries.push(p);tips.push(p.clone().add(v(0,.021,0)));if(wet&&rnd()<.3)drops.push(p.clone().add(v(.008,.014,0)));}
 }
 const inst=(geo,mat,list,fn,name)=>{if(!list.length){geo.dispose();mat.dispose();return;}const m=new T.InstancedMesh(geo,mat,list.length);m.name=name;list.forEach((p,i)=>{dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);fn(p);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);});m.castShadow=true;m.receiveShadow=true;g.add(m);};
 inst(new T.CylinderGeometry(1,1,1,5),wood,stems,([p,d,r])=>{dummy.position.copy(p);dummy.quaternion.setFromUnitVectors(up,d.clone().normalize());dummy.scale.set(r,d.length(),r)},'rosehip stems');
 const shape=new T.Shape();shape.moveTo(0,-.5);for(let j=1;j<=8;j++){const t=j/8;shape.lineTo(Math.sin(t*Math.PI)*(.22+(j%2)*.055),t-.5);}for(let j=7;j>=0;j--){const t=j/8;shape.lineTo(-Math.sin(t*Math.PI)*(.22+(j%2)*.055),t-.5);}shape.closePath();
 inst(new T.ShapeGeometry(shape),leaf,leaves,([p,a,l])=>{dummy.position.copy(p);dummy.rotation.set(-Math.PI*.34,a,a*.4);dummy.scale.set(l,l,l)},'rosehip leaf');
 inst(new T.SphereGeometry(1,8,6),berry,berries,p=>{dummy.position.copy(p);dummy.scale.set(.012,.021,.012)},'rosehip red fruit');
 inst(new T.ConeGeometry(.006,.009,5),tip,tips,p=>{dummy.position.copy(p)},'rosehip calyx');
 inst(new T.SphereGeometry(1,5,4),dew,drops,p=>{dummy.position.copy(p);dummy.scale.setScalar(.0025+rnd()*.0018)},'rosehip dew');
 return g;
}