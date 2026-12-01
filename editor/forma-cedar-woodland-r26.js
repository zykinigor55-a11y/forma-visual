/* Cedar R26: existing bio-pond catalogue, modest natural shoreline and safer cameras. */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)};
export function cedarWaterR26(doc,key){
 const rev=key+':woodland-pond-r26';if(localStorage.getItem(rev)==='1')return false;
 if(doc.objects.some(o=>o.type==='ponds'||o.id==='cedar-r26-pond')){localStorage.setItem(rev,'1');return false;}
 const b=doc.house,W=doc.site.width,H=doc.site.height,objects=doc.objects,rx=2.65,ry=1.65;
 const inHouse=(x,y,pad)=>{const a=(b.rotation||0)*Math.PI/180,dx=x-b.x,dy=y-b.y;return Math.abs(Math.cos(a)*dx+Math.sin(a)*dy)<b.width/2+pad&&Math.abs(-Math.sin(a)*dx+Math.cos(a)*dy)<b.height/2+pad};
 const paths=objects.filter(o=>o.type==='pavers'),trees=objects.filter(o=>o.type==='trees');
 const clear=(x,y,pad)=>!inHouse(x,y,pad)&&!paths.some(o=>o.points?.some((a,i)=>i&&distance(x,y,o.points[i-1],a)<pad+(o.width||1)/2))&&!trees.some(o=>Math.hypot(o.x-x,o.y-y)<pad+Math.max(.38,Math.min(1.1,(o.diameter||4)*.07)));
 let best=null,score=-Infinity;
 for(let x=4;x<W-3.9;x+=.65)for(let y=3.1;y<H-3.1;y+=.65){
  if(!clear(x,y,3.0))continue;
  const side=Math.abs(x-b.x)-b.width/2,front=y-b.y-b.height/2;
  if(side<.8&&front<2.8)continue;
  if(Math.abs(x-b.x)>b.width/2+14||Math.abs(y-b.y)>b.height/2+13)continue;
  const shrubs=objects.filter(o=>o.type==='shrubs'&&Math.hypot(o.x-x,o.y-y)<3.1).length;
  if(shrubs>2)continue;
  const q=-Math.abs(side-5)*.8-Math.abs(front-2.3)*.45+(x>b.x?2:0)-shrubs*.7;
  if(q>score){score=q;best={x,y};}
 }
 if(!best)return false;
 const {x,y}=best;const rim=t=>{const r=1+.105*Math.sin(t*3+.6)+.055*Math.cos(t*5-1.1);return {x:x+rx*r*Math.cos(t),y:y+ry*r*Math.sin(t)}};
 const raw=localStorage.getItem(key);if(raw)localStorage.setItem(key+':backup-before-pond-r26',raw);
 objects.push({id:'cedar-r26-pond',catalogId:'bio-pond',type:'ponds',points:Array.from({length:52},(_,i)=>rim(i*Math.PI*2/52)),width:1.2});
 // Offset irregularly sized granite stones on only parts of the bank.
 const occupied=[];
 const add=(id,sp,type,t,off,diameter,height)=>{const p=rim(t),vx=p.x-x,vy=p.y-y,l=Math.hypot(vx,vy)||1,px=p.x+vx/l*off,py=p.y+vy/l*off;
 if(px<.3||py<.3||px>W-.3||py>H-.3||!clear(px,py,diameter*.4)||occupied.some(o=>Math.hypot(px-o.x,py-o.y)<(diameter+o.diameter)*.30)||objects.some(o=>o.type==='shrubs'&&Math.hypot(px-o.x,py-o.y)<.38))return;
 const o={id:'cedar-r26-'+id,catalogId:sp,type,x:px,y:py,height,diameter,rotation:Math.round(t*93)%360,variant:1+Math.round(t*100)%3,...(type==='boulders'?{burial:.16}:{})};objects.push(o);occupied.push(o);
 };
 [[.15,.69],[.53,.41],[1.7,.57],[2.04,.96],[2.45,.49],[3.8,.76],[4.15,.42],[5.2,.54],[5.58,.35]].forEach(([t,d],i)=>add('stone-'+i,'granite-boulder','boulders',t,.12,d,d*.48));
 [[.35,'fern',.75,.55],[1.9,'fern-02',1,.72],[2.7,'juniper',1.4,.48],[3.35,'fern-03',.85,.60],[4.2,'fern',.76,.52],[5.4,'willow-nana',1.3,.82]].forEach(([t,sp,d,h],i)=>add('bank-'+i,sp,'shrubs',t,.70,d,h));
 localStorage.setItem(key,JSON.stringify(doc));localStorage.setItem(rev,'1');return true;
}
export function cedarCamerasR26(doc,key,defaults){
 const rev=key+':cameras-r26';if(localStorage.getItem(rev)==='1')return false;
 const ck=key+':media-v1',raw=localStorage.getItem(ck);let old=[];try{old=JSON.parse(raw||'[]')}catch{}if(!Array.isArray(old))old=[];
 const W=doc.site.width,H=doc.site.height,b=doc.house,cx=b.x,cy=b.y;
 const toWorld=(x,y,h)=>[x-W/2,h,y-H/2];
 const trees=doc.objects.filter(o=>o.type==='trees');
 const maxHeight=Math.max(22,...trees.map(o=>o.height||0));
 const trunkRadius=o=>o.catalogId==='oak'?(o.oak?.age===150?1.15:.65):clamp((o.diameter||4)*.075,.16,.78);
 const clearCost=(x,y,tx,ty)=>trees.reduce((sum,o)=>{const d=Math.hypot(x-o.x,y-o.y),dist=distance(o.x,o.y,{x,y},{x:tx,y:ty}),rad=trunkRadius(o);return sum+(d<rad+1.2?100:0)+(dist<rad+.65?18:0)},0);
 const front=cy+b.height/2,left=cx-b.width/2;
 const out=defaults.map((d,i)=>{
 const src=old.find(c=>c.id===d.id)||d,{thumb,...c}=src,solar={...c.solar},ambient={...c.ambient};
 if(c.atmosphere?.time==='day'&&c.atmosphere?.season!=='winter'){solar.strength=Math.min(.95,solar.strength||.95);solar.softness=Math.max(3.5,solar.softness||3.5);ambient.globalFill=Math.min(44,ambient.globalFill||44);if(c.atmosphere.weather==='sunny'){ambient.clouds=38;ambient.cloudDensity=36;}}
 let position=c.position,target=c.target,lens=c.lens,twoPoint=c.twoPoint;
 if(i===4){position=toWorld(clamp(cx-b.width*.85,2,W-2),clamp(front+10,2,H-2),maxHeight+14);target=toWorld(cx,cy,1);lens=25;twoPoint=false;}
 if(i===5||i===6){
  const tx=i===5?cx-b.width*.06:left+.35,ty=front-.35;
  const angles=i===5?[0,-.16,.16,-.35,.35,-.6,.6]:[-.55,-.8,-.35,-1.0,-.18,0,.3];
  let best=null,score=Infinity;
  for(const a of angles)for(const dist of [6.7,5.3,8.1,4.4]){
   const x=tx+Math.sin(a)*dist,y=ty+Math.cos(a)*dist;if(x<.65||y<.65||x>W-.65||y>H-.65)continue;
   const q=clearCost(x,y,tx,ty)+Math.abs(dist-6.7)*.65+Math.abs(a-angles[0])*2;
   if(q<score){score=q;best={x,y};}
  }
  if(best)position=toWorld(best.x,best.y,1.38);target=toWorld(tx,ty,2.15);lens=i===5?45:50;twoPoint=true;
 }else if(i!==4){
  const [px,py]=[position[0]+W/2,position[2]+H/2],tx=target[0]+W/2,ty=target[2]+H/2;
  if(clearCost(px,py,tx,ty)>=100){const dx=tx-px,dy=ty-py,L=Math.hypot(dx,dy)||1;let best=null,q=Infinity;for(const s of [-2.4,2.4,-4,4,0])for(const f of [0,-1,2,3.5]){const x=clamp(px-dy/L*s+dx/L*f,.8,W-.8),y=clamp(py+dx/L*s+dy/L*f,.8,H-.8),n=clearCost(x,y,tx,ty)+Math.hypot(s,f);if(n<q){q=n;best={x,y}}}if(best)position=toWorld(best.x,best.y,position[1]);}
 }
 const {fov,...rest}=c;return {...rest,position,target,lens,twoPoint,solar,ambient};
 });
 if(raw)localStorage.setItem(ck+':backup-before-r26',raw);
 localStorage.setItem(ck,JSON.stringify([...out,...old.filter(o=>!/^cedar-editorial-/.test(o.id||''))]));localStorage.setItem(rev,'1');return true;
}
