
const clamp=(v,a,b,d)=>v==null||v===''||!Number.isFinite(Number(v))?d:Math.max(a,Math.min(b,Number(v)));
export function riverBotanySettingsR307(p={}){
 return {lilies:clamp(p.lilies,0,100,0),lilyFlowers:clamp(p.lilyFlowers,0,100,45),lilySize:clamp(p.lilySize,.1,.6,.28),reeds:clamp(p.reeds,0,100,0),reedHeight:clamp(p.reedHeight,.4,3,1.5),cattails:clamp(p.cattails,0,100,35),sedge:clamp(p.sedge,0,100,0),irises:clamp(p.irises,0,100,0),driftwood:clamp(p.driftwood,0,100,0),shallows:clamp(p.shallows,.15,3,1),clarity:clamp(p.clarity,0,100,55),ripple:clamp(p.ripple,0,100,30),riverFoam:clamp(p.riverFoam,0,100,0)};
}
export function riverBotanyLayoutR307(p,rows,{width,height,protect=()=>true}){
 const r=p.r,out={lilies:[],reeds:[],sedge:[],irises:[],wood:[]};
 let seed=307;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const valid=(x,y,water)=>{if(x<.15||y<.15||x>width-.15||y>height-.15||!protect(x,y))return false;const n=p.nearest(x,y);return n&&(water?n.distance<n.half:n.distance>=n.half);};
 for(let i=0;i<rows.length;i++){const v=rows[i];for(const sign of [-1,1]){
 const cluster=.5+.5*Math.sin(v.t*24+sign*2.8+Math.sin(v.t*13)*1.2),calm=Math.max(.15,1-r.flow/130);
 const pick=rnd(),a=rnd(),b=rnd(),c=rnd(),d=rnd(),e=rnd(),f=rnd(),q=rnd();
 const loc=(offset,jitter)=>({x:v.x-v.ty*sign*(v.half+offset)+v.tx*jitter,y:v.y+v.tx*sign*(v.half+offset)+v.ty*jitter});
 if(pick<r.lilies/100*cluster*calm&&out.lilies.length<320){for(let j=0;j<3;j++){const pt=loc(-Math.min(v.half*.65,Math.max(.24,r.shallows*(.35+a*.5)+j*.14)),(j-1)*.22+(b-.5)*.3);if(valid(pt.x,pt.y,true))out.lilies.push({...pt,size:r.lilySize*(.65+c*.7),angle:d*6.28+j*2,flower:e<r.lilyFlowers/100&&j===1});}}
 if(a<r.reeds/100*cluster&&out.reeds.length<300){const pt=loc(.08+b*.32,(c-.5)*.4);if(valid(pt.x,pt.y,false))out.reeds.push({...pt,height:r.reedHeight*(.65+d*.65),angle:e*6.28,cattail:f<r.cattails/100});}
 if(b<r.sedge/100*(.35+.65*cluster)&&out.sedge.length<260){const pt=loc(.4+c*.75,(d-.5)*.4);if(valid(pt.x,pt.y,false))out.sedge.push({...pt,height:.3+e*.42,angle:f*6.28});}
 if(c<r.irises/100*cluster*.55&&out.irises.length<100){const pt=loc(.12+d*.4,(e-.5)*.4);if(valid(pt.x,pt.y,false))out.irises.push({...pt,height:.4+f*.35,angle:q*6.28});}
 if(d<r.driftwood/100*.035&&out.wood.length<16){const pt=loc(.25+e*.8,0);if(valid(pt.x,pt.y,false))out.wood.push({...pt,size:.45+f*.9,angle:q*6.28});}
 }}return out;
}
export function riverBotanyMeshR307(T,g,r,layout,{pos,terrainAt}){
 const dummy=new T.Object3D(),col=new T.Color(),yaxis=new T.Vector3(0,1,0);
 function inst(name,geo,mat,entries){if(!entries.length){geo.dispose();mat.dispose();return;}const m=new T.InstancedMesh(geo,mat,entries.length);entries.forEach((o,i)=>{dummy.position.set(o.x,o.y,o.z);dummy.scale.set(o.sx,o.sy,o.sz);if(o.dir)dummy.quaternion.setFromUnitVectors(yaxis,o.dir);else dummy.rotation.set(o.rx||0,o.ry||0,o.rz||0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,col.set(o.color));});m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.receiveShadow=true;m.name=name;g.add(m);}
 const mat=(roughness=.8)=>new T.MeshStandardMaterial({color:0xffffff,roughness,side:T.DoubleSide});
 const leaves=[],flowers=[],centers=[],stems=[],blades=[],heads=[],irisPetals=[],wood=[];
 const leaf=new T.BufferGeometry(),verts=[0,.012,0],ix=[];for(let i=0;i<=34;i++){const a=.22+(Math.PI*2-.44)*i/34;verts.push(Math.sin(a)*.49,.012*Math.sin(a*5),Math.cos(a)*.5);if(i)ix.push(0,i,i+1);}leaf.setAttribute('position',new T.Float32BufferAttribute(verts,3));leaf.setIndex(ix);leaf.computeVertexNormals();
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-.045,0,0,.045,0,0,-.035,.4,.12,.035,.4,.12,-.02,.78,.25,.02,.78,.25,0,1,.43],3));blade.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]);blade.computeVertexNormals();
 for(const l of layout.lilies){const q=pos(l.x,l.y),y=r.level+.038;leaves.push({x:q.x,y,z:q.z,sx:l.size,sy:l.size,sz:l.size,ry:l.angle,color:['#536e36','#6a7940','#435b32'][Math.floor(l.angle*10)%3]});if(l.flower){for(let j=0;j<10;j++){const a=j*6.283/10;flowers.push({x:q.x+Math.sin(a)*.038,y:y+.045,z:q.z+Math.cos(a)*.038,sx:.026,sy:.018,sz:.065,ry:a,rx:-.23,color:j%2?'#f2e6df':'#e9d4d2'});}centers.push({x:q.x,y:y+.052,z:q.z,sx:.028,sy:.018,sz:.028,color:'#caa449'});}}
 const stem=(x,y,z,h,angle,head)=>{const lean=.09*h,dir=new T.Vector3(Math.sin(angle)*lean,h,Math.cos(angle)*lean);const len=dir.length();dir.normalize();stems.push({x:x+dir.x*len/2,y:y+dir.y*len/2,z:z+dir.z*len/2,sx:.012,sy:len,sz:.012,dir,color:'#667447'});if(head)heads.push({x:x+dir.x*len,y:y+dir.y*len-.07,z:z+dir.z*len,sx:.035,sy:.19,sz:.035,dir,color:'#60452c'});};
 for(const [kind,list] of [['reed',layout.reeds],['sedge',layout.sedge],['iris',layout.irises]])for(const l of list){const q=pos(l.x,l.y),y=Math.max(terrainAt(q.x,q.z),r.level-.08),h=l.height;
 for(let j=0;j<(kind==='reed'?5:7);j++){const a=l.angle+j*2.399,hh=h*(.54+.43*(j%4)/3);blades.push({x:q.x+Math.cos(a)*.05,y:y+.015,z:q.z+Math.sin(a)*.05,sx:kind==='reed'?.8:.62,sy:hh,sz:hh*.75,ry:a,color:['#667c43','#859058','#52653b'][j%3]});}
 if(kind==='reed'){for(let j=0;j<3;j++)stem(q.x+(j-1)*.075,y,q.z+(j%2)*.08,h*(.8+j*.09),l.angle+j,l.cattail&&j!==1);}
 if(kind==='iris'){stem(q.x,y,q.z,h,l.angle,false);for(let j=0;j<5;j++){const a=j*6.283/5;irisPetals.push({x:q.x+Math.sin(a)*.04,y:y+h,z:q.z+Math.cos(a)*.04,sx:.035,sy:.025,sz:.07,ry:a,color:'#d2b84d'});}}
 }
 for(const l of layout.wood){const q=pos(l.x,l.y),dir=new T.Vector3(Math.cos(l.angle),.08,Math.sin(l.angle)).normalize();wood.push({x:q.x,y:terrainAt(q.x,q.z)+.08,z:q.z,sx:.07,sy:l.size,sz:.06,dir,color:'#655345'});}
 inst('river-lily-pads-r307',leaf,mat(.48),leaves);inst('river-lily-flowers-r307',new T.SphereGeometry(1,7,5),mat(.65),flowers);inst('river-lily-centres-r307',new T.SphereGeometry(1,7,5),mat(),centers);inst('river-reed-leaves-r307',blade,mat(),blades);inst('river-stems-r307',new T.CylinderGeometry(1,1,1,5),mat(),stems);inst('river-cattails-r307',new T.CylinderGeometry(.85,1,1,7),mat(),heads);inst('river-iris-flowers-r307',new T.SphereGeometry(1,7,5),mat(),irisPetals);inst('river-driftwood-r307',new T.CylinderGeometry(.6,1,1,7),mat(),wood);
}
export function riverBotanyPromptR307(r){return 'RIVER ECOLOGY: water lilies '+r.lilies+'%, flowering '+r.lilyFlowers+'%, pad diameter '+r.lilySize+' m; reeds '+r.reeds+'%, height '+r.reedHeight+' m, brown cattail heads '+r.cattails+'%; sedge '+r.sedge+'%, yellow water iris '+r.irises+'%, stranded natural wood '+r.driftwood+'%. Shallow shelf '+r.shallows+' m, clarity '+r.clarity+'%, current ripple '+r.ripple+'%, local river foam '+r.riverFoam+'%. Preserve visible groups, not a continuous carpet; floating round notched Nymphaea leaves and flowers lie on the surface in quiet bank pockets, reeds and sedge rooted at edges, keep centre channel open. Zero density means no added species. Show visible submerged sand and stones through clear shallow margins; darker centre and Fresnel sky reflections. River current follows the exact channel and bends, no marine swell or coastal surf. Small local foam only if selected; never add waterfalls or rapids arbitrarily.';}
