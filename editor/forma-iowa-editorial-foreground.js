// Camera-aware photographic foreground: actual world-space foliage, never a screen overlay.
// Temporary, no changes to project planting positions. All additions outside protected subjects.
export function createEditorialForeground(T,camera,{terrainAt,allowed,trees=[],occupied=[],protectedBoxes=[],mobile=false}={}){
 const group=new T.Group();group.name='Editorial foreground · living garden';const V=(x,y,z)=>new T.Vector3(x,y,z);let seed=7291;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const positions=[],colors=[],indices=[],bark=new T.MeshStandardMaterial({color:'#51473a',roughness:.97,envMapIntensity:.16});
 const greens=['#35462a','#455437','#52613a','#626c43','#3d5033'].map(c=>new T.Color(c));
 let shrubs=0,branches=0;const diagnostics={groundCandidates:0,blockedGround:0,blockedSubjects:0,occupied:0,branchCandidates:0};
 function xy(p){const q=p.clone().project(camera);return q}
 function pointAt(u,v,depth){return V(u,v,.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(depth).add(camera.position)}
 function groundAt(u,v){const p=pointAt(u,v,1),dir=p.clone().sub(camera.position);if(dir.y>-.04)return null;
  let lo=0,hi=12;for(let k=0;k<20;k++){const d=(lo+hi)/2,q=camera.position.clone().addScaledVector(dir,d);if(q.y>terrainAt(q.x,q.z))lo=d;else hi=d}const q=camera.position.clone().addScaledVector(dir,hi);if(hi<.65||hi>11.5)return null;q.y=terrainAt(q.x,q.z);return q}
 const protectedRects=protectedBoxes.filter(b=>!b.isEmpty()).map(b=>{const p=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])p.push(xy(V(x,y,z)));return {x0:Math.min(...p.map(q=>q.x)),x1:Math.max(...p.map(q=>q.x)),y0:Math.min(...p.map(q=>q.y)),y1:Math.max(...p.map(q=>q.y))}});
 function safe(p,margin=.08){const q=xy(p);return q.z>=-1&&q.z<=1&&!protectedRects.some(r=>q.x>r.x0-margin&&q.x<r.x1+margin&&q.y>r.y0-margin&&q.y<r.y1+margin)}
 function stem(a,b,r){const d=b.clone().sub(a);if(d.length()<.025)return;const m=new T.Mesh(new T.CylinderGeometry(r*.4,r,d.length(),5),bark);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;group.add(m)}
 function leaf(p,scale){if(!safe(p,.09))return;const a=rand()*Math.PI*2,w=scale*(.66+rand()*.55),h=w*(1.5+rand()*.45);const u=V(Math.cos(a),rand()*.45-.225,Math.sin(a)).normalize().multiplyScalar(w);const v=V(-Math.sin(a)*.65,.3+rand()*.7,Math.cos(a)*.65).normalize().multiplyScalar(h);const offset=positions.length/3,c=greens[Math.floor(rand()*greens.length)],shade=.82+rand()*.25;for(const q of [p.clone().sub(u),p.clone().add(v),p.clone().add(u),p.clone().sub(v),p.clone().add(V(0,w*.22,0))]){positions.push(q.x,q.y,q.z);colors.push(c.r*shade,c.g*shade,c.b*shade)}indices.push(offset,offset+1,offset+4,offset+1,offset+2,offset+4,offset+2,offset+3,offset+4,offset+3,offset,offset+4)}
 function tuft(p,r,n,scale){for(let i=0;i<n;i++){const a=rand()*6.283,d=Math.sqrt(rand())*r;leaf(p.clone().add(V(Math.cos(a)*d,(rand()-.5)*r*.65,Math.sin(a)*d)),scale)}}
 const roots=[];
 for(const side of [-1,1]){
  const candidates=[];for(const u of [1.12,1.0,.91,.82,1.25,1.4,.73,.64])for(const v of [-1.12,-.95,-.79,-.63,-.48,-1.29]){const p=groundAt(side*u,v);if(p)candidates.push({p,u,v});}candidates.sort((a,b)=>Math.abs(a.u-1.02)+Math.abs(a.v+.87)-Math.abs(b.u-1.02)-Math.abs(b.v+.87));let placed=0;
  for(const {p,u,v} of candidates){const h=.40+.22*rand(),r=.30+.14*rand();diagnostics.groundCandidates++;
   if(roots.some(q=>q.distanceTo(p)<.65)||occupied.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<r+(o.radius||.2))){diagnostics.occupied++;continue;}
   if(![V(0,0,0),V(r*.65,0,0),V(-r*.65,0,0),V(0,0,r*.65),V(0,0,-r*.65)].every(d=>allowed(p.x+d.x,p.z+d.z))){diagnostics.blockedGround++;continue;}
   if(!safe(p.clone().add(V(0,h*.65,0)),.045)){diagnostics.blockedSubjects++;continue;}
   roots.push(p);const before=positions.length;const oldChildren=group.children.length;for(let i=0;i<(mobile?21:32);i++){const a=i*2.399963,rr=r*(.3+.7*Math.sqrt(rand())),tip=p.clone().add(V(Math.cos(a)*rr,h*(.40+rand()*.60)*(1-.32*rr/r),Math.sin(a)*rr));if(!safe(tip,.055))continue;const start=p.clone().add(V((rand()-.5)*.12,.025,(rand()-.5)*.12));stem(start,tip,.006+rand()*.004);tuft(tip,.105+rand()*.07,mobile?23:38,.019+rand()*.013)}
   if(positions.length>before){shrubs++;placed++;}else{while(group.children.length>oldChildren){const n=group.children[group.children.length-1];group.remove(n);n.geometry?.dispose();}roots.pop();}if(placed>=3)break;
  }
  for(const [v,depth] of [[.58,3.8],[.91,4.8],[.35,5.8],[.70,2.8],[.94,2.2],[.96,6.5],[.83,8.0],[.55,7.5]]){
   const end=pointAt(side*.92,v,depth);diagnostics.branchCandidates++;
   if(!safe(end,.055))continue;
   const candidates=trees.map(t=>{const base=V(t.x,terrainAt(t.x,t.z)+Math.max(1.8,Math.min(t.height*.42,end.y-terrainAt(t.x,t.z)+.5)),t.z);return {base,t,d:base.distanceTo(end)}}).filter(q=>q.d>1&&q.d<Math.min(8,q.t.radius*1.65)&&Math.abs(xy(q.base).x)>.89&&Math.sign(xy(q.base).x)===side&&xy(q.base).z<=1).sort((a,b)=>a.d-b.d);
   if(!candidates.length)continue;const {base}=candidates[0],mid=base.clone().lerp(end,.55).add(V(0,.14,0));if(!safe(mid,.055))continue;
   stem(base,mid,.065);stem(mid,end,.036);branches++;
   for(let i=0;i<8;i++){const t=.2+i*.1,start=base.clone().lerp(end,t),a=rand()*6.28,tip=start.clone().add(V(Math.cos(a)*.32,.18+rand()*.37,Math.sin(a)*.32));if(!safe(tip,.13))continue;stem(start,tip,.008);tuft(tip,.19,mobile?16:27,.034)}
   tuft(end,.24,mobile?32:50,.032);break;
  }
 }
 if(positions.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,envMapIntensity:.16}));m.castShadow=true;m.receiveShadow=true;group.add(m)}
 if(!group.children.some(n=>n.material===bark))bark.dispose();
 group.userData.foregroundCounts={shrubs,branches,diagnostics};return group;
}
