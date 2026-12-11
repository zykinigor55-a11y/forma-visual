export function buildWildRiver(houseInput,options={},grid=192){
 const h=JSON.parse(JSON.stringify(houseInput)),rad=(h.rotation||0)*Math.PI/180,cs=Math.cos(rad),sn=Math.sin(rad);
 const bx=Math.abs(cs)*h.width/2+Math.abs(sn)*h.height/2,by=Math.abs(sn)*h.width/2+Math.abs(cs)*h.height/2;
 const wide=Number(options.riverWidth)===50,waterWidth=wide?50:8,half=waterWidth/2,shift=half-4;
 const W=Math.max(100,Math.ceil(bx*2+72)),baseH=Math.max(110,Math.ceil(by*2+78)),H=baseH+(wide?48:0);
 h.x=W*.50;h.y=Math.min(baseH*.48,baseH*.65-by-13.5);
 const riverPoints=[[-.05,.68],[.12,.70],[.25,.67],[.40,.64],[.55,.65],[.70,.69],[.85,.67],[1.05,.63]].map(([x,y])=>({x:x*W,y:y*baseH+shift}));
 const riverY=x=>{let i=1;while(i<riverPoints.length-1&&riverPoints[i].x<x)i++;const a=riverPoints[i-1],b=riverPoints[i];return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);};
 const photoX=W*.48,photoY=wide?riverY(photoX)+half-2:baseH*.755;
 const distSeg=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)};
 const distRiver=(x,y)=>Math.min(...riverPoints.slice(1).map((b,i)=>distSeg(x,y,riverPoints[i],b)));
 const local=(x,y)=>({u:(x-h.x)*cs+(y-h.y)*sn,v:-(x-h.x)*sn+(y-h.y)*cs});
 const houseDist=(x,y)=>{const {u,v}=local(x,y);return Math.hypot(Math.max(0,Math.abs(u)-h.width/2),Math.max(0,Math.abs(v)-h.height/2))};
 const world=(u,v)=>({x:h.x+u*cs-v*sn,y:h.y+u*sn+v*cs});
 const sidePoint=(side,offset,along=0)=>side==='north'?world(along,-h.height/2-offset):side==='west'?world(-h.width/2-offset,along):side==='east'?world(h.width/2+offset,along):world(along,h.height/2+offset);
 const side=s=>['north','south','west','east'].includes(s)?s:'north';
 const entry=side(options.entry||h.entry),garage=side(options.garage||'north'),terrace=side(options.terrace||'south');
 const edge=(s,frac)=>s==='west'?{x:1.9,y:H*frac}:s==='east'?{x:W-1.9,y:H*frac}:s==='south'?{x:W*frac,y:H-1.9}:{x:W*frac,y:1.9};
 const frac=v=>Math.max(.06,Math.min(.94,Number(v)||.28));const gate=edge(options.gate||'north',frac(options.gateFraction)),wicket=edge(options.wicket||options.gate||'north',frac(options.wicketFraction||.37));
 const routes=[],warnings=[];
 function route(id,a,b,width){
  const step=1.5,nx=Math.floor(W/step)+1,ny=Math.floor(H/step)+1;
  const valid=(x,y)=>x>=width/2&&y>=width/2&&x<=W-width/2&&y<=H-width/2&&houseDist(x,y)>width/2+.18&&distRiver(x,y)>half+2.6+width/2;
  const segment=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/.35));for(let i=0;i<=n;i++){const t=i/n;if(!valid(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;}return true};
  if(!valid(a.x,a.y)||!valid(b.x,b.y)){warnings.push(id+': точка недоступна');return false;}
  let points=[a,b];
  if(!segment(a,b)){
   const node=(i,j)=>({x:i*step,y:j*step}),index=(i,j)=>j*nx+i;
   const near=p=>{let best=null;for(let i=Math.round(p.x/step)-2;i<=Math.round(p.x/step)+2;i++)for(let j=Math.round(p.y/step)-2;j<=Math.round(p.y/step)+2;j++){if(i<0||j<0||i>=nx||j>=ny)continue;const q=node(i,j),d=Math.hypot(p.x-q.x,p.y-q.y);if(segment(p,q)&&(!best||d<best.d))best={i,j,d};}return best;};
   const start=near(a),end=near(b);if(!start||!end){warnings.push(id+': нет безопасного выхода');return false;}
   const si=index(start.i,start.j),ei=index(end.i,end.j),dist=new Float64Array(nx*ny).fill(Infinity),prev=new Int32Array(nx*ny).fill(-1),open=[si],closed=new Uint8Array(nx*ny);dist[si]=0;
   const heuristic=k=>Math.hypot(k%nx-end.i,Math.floor(k/nx)-end.j);
   while(open.length){let best=0;for(let i=1;i<open.length;i++)if(dist[open[i]]+heuristic(open[i])<dist[open[best]]+heuristic(open[best]))best=i;const k=open.splice(best,1)[0];if(closed[k])continue;closed[k]=1;if(k===ei)break;const x=k%nx,y=Math.floor(k/nx);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=nx||yy>=ny)continue;const j=index(xx,yy),cost=dist[k]+Math.hypot(dx,dy);if(closed[j]||cost>=dist[j]||!segment(node(x,y),node(xx,yy)))continue;dist[j]=cost;prev[j]=k;open.push(j);}
   }
   if(!Number.isFinite(dist[ei])){warnings.push(id+': безопасный маршрут не найден');return false;}
   const raw=[b];for(let k=ei;k!==-1;k=prev[k])raw.push(node(k%nx,Math.floor(k/nx)));raw.push(a);raw.reverse();points=[raw[0]];for(let i=0;i<raw.length-1;){let j=raw.length-1;while(j>i+1&&!segment(raw[i],raw[j]))j--;points.push(raw[j]);i=j;}
  }
  routes.push({id:'wr-route-'+id,catalogId:'concrete-pavers',type:'pavers',width,points,cornerRounds:points.map(()=>0)});return true;
 }
 const along=(s,v)=>Math.max(-(s==='north'||s==='south'?h.width:h.height)/2+.4,Math.min((s==='north'||s==='south'?h.width:h.height)/2-.4,Number(v)||0));const ga=along(garage,options.garageAlong),garageEnd=sidePoint(garage,2.1,ga),park=sidePoint(garage,6,ga);
 route('drive',gate,park,3.4);route('garage',park,garageEnd,3.4);
 const entryEnd=sidePoint(entry,1.05,along(entry,options.entryAlong)),terraceEnd=sidePoint(terrace,1.05,along(terrace,options.terraceAlong));
 route('entry',wicket,entryEnd,1.45);route('terrace',entryEnd,terraceEnd,1.45);
 const deckCandidates=[];for(let i=0;i<18;i++)for(const sign of [1,-1]){const x=h.x+sign*(4+i*2.7),y=baseH*.65-11.8;deckCandidates.push({x,y});}const pad=deckCandidates.find(p=>p.x>5&&p.x<W-5&&[[-2.6,-2],[2.6,-2],[2.6,2],[-2.6,2]].every(([dx,dy])=>houseDist(p.x+dx,p.y+dy)>2.0&&distRiver(p.x+dx,p.y+dy)>half+3.1));if(pad){route('waterfront',terraceEnd,{x:pad.x,y:pad.y-1.6},1.45);routes.push({id:'wr-route-waterfront-pad',catalogId:'gravel-natural',type:'fills',points:[[-2.6,-2],[2.6,-2],[2.6,2],[-2.6,2]].map(([x,y])=>({x:pad.x+x,y:pad.y+y}))});}
 const parkingPts=[[-2.8,-3],[2.8,-3],[2.8,3],[-2.8,3]].map(([x,y])=>({x:park.x+x,y:park.y+y}));
 const parkingOk=parkingPts.every(p=>houseDist(p.x,p.y)>.2&&distRiver(p.x,p.y)>half+3&&p.x>0&&p.x<W&&p.y>0&&p.y<H);
 if(parkingOk)routes.push({id:'wr-parking',catalogId:'gravel-natural',type:'fills',points:parkingPts});else warnings.push('Парковка: недостаточно места');
 const pathDist=(x,y)=>Math.min(Infinity,...routes.filter(o=>o.type==='pavers').flatMap(o=>o.points.slice(1).map((b,i)=>distSeg(x,y,o.points[i],b)-o.width/2)),parkingOk?Math.hypot(Math.max(0,Math.abs(x-park.x)-2.8),Math.max(0,Math.abs(y-park.y)-3)):Infinity,pad?Math.hypot(Math.max(0,Math.abs(x-pad.x)-2.6),Math.max(0,Math.abs(y-pad.y)-2)):Infinity);
 const grade=(x,y)=>{const hill=(cx,cy,a,d)=>a*Math.exp(-((x-cx)**2+(y-cy)**2)/d);const natural=hill(8,10,5,700)+hill(W-7,H-7,7,800)+hill(W-8,8,4,500)+hill(8,H-10,5,600)+.35*Math.sin(x*.15)*Math.cos(y*.14);const edge=Math.min(Math.max(0,houseDist(x,y)-2.5),Math.max(0,pathDist(x,y)));const t=Math.min(1,edge/7);return .8+(natural-.8)*t*t*(3-2*t)};
 const terrain=[];for(let z=0;z<=grid;z++)for(let x=0;x<=grid;x++)terrain.push(Math.round(grade(x*W/grid,z*H/grid)*1000)/1000);
 let seed=81230;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296},range=(a,b)=>a+(b-a)*random();
 const objects=routes.slice(),count=options.count===500?500:options.count===1000?1000:2000,treeCount=Math.round(count*.45);
 const treeSpecies=[['pine',10,21,.36],['spruce',6,18,.40],['spruce',3,8,.50],['birch',9,17,.44],['rowan',4,8,.65],['oak',10,17,.59],['maple',7,13,.55]],shrubSpecies=[['wild-shrub',.55,1.65,1.6],['juniper',.25,.7,2.4],['fern',.35,.8,1.4],['fern-02',.35,.85,1.3],['fern-03',.35,.8,1.4],['periwinkle',.18,.4,3]];
 for(const [kind,n,species] of [['tree',treeCount,treeSpecies],['shrub',count-treeCount,shrubSpecies]]){
  let made=0;const cells=new Set();for(let attempt=0;attempt<n*100&&made<n;attempt++){const x=range(1,W-1),y=range(1,H-1),s=species[Math.floor(random()*species.length)],height=range(s[1],s[2]),diameter=height*s[3]*range(.82,1.18),r=diameter*.5,cell=Math.floor(x/(kind==='tree'?2.4:.65))+':'+Math.floor(y/(kind==='tree'?2.4:.65));
   if(cells.has(cell)||(kind==='tree'&&distSeg(x,y,{x:photoX,y:photoY},{x:h.x,y:h.y})<r+2.1)||(kind==='tree'&&pad&&distSeg(x,y,pad,{x:pad.x,y:riverY(pad.x)})<r+.7)||houseDist(x,y)<r+2.6||distRiver(x,y)<half+1.5+r||pathDist(x,y)<r+.45)continue;cells.add(cell);
   objects.push({id:'wr-'+kind+'-'+made,catalogId:s[0],type:kind==='tree'?'trees':'shrubs',x,y,height,diameter,rotation:range(0,360),variant:1+Math.floor(random()*3)});made++;
  }if(made!==n)warnings.push(kind+': размещено '+made+' из '+n);
 }
 for(let i=0,made=0;i<500&&made<65;i++){const x=range(2,W-2),y=range(wide?baseH*.55:H*.55,wide?Math.min(H-2,baseH*.81+shift+half):H*.81),d=distRiver(x,y),height=range(.25,1.1),diameter=height*range(1.4,2.4);if(d<half+.2||d>half+6||houseDist(x,y)<diameter+2||pathDist(x,y)<diameter/2+.5)continue;objects.push({id:'wr-rock-'+made++,catalogId:'granite-boulder',type:'boulders',x,y,height,diameter,rotation:range(0,360),variant:1+Math.floor(random()*4)});}
 const river={id:'wr-water',type:'river',x:0,y:0,rotation:0,points:riverPoints,river:{width:waterWidth,depth:1.6,left:1.7,right:1.6,level:-1.1,influence:9,variation:wide?0:26,flow:78,bank:'sand-gravel',shoreWidth:2.2,stoneDensity:65,stoneSize:.42,shoreGrass:48,grassHeight:.48,lilies:0,lilyFlowers:0,reeds:12,cattails:0,sedge:42,irises:0,driftwood:32,shallows:1.1,clarity:84,ripple:72,riverFoam:55}};
 const cam=(id,name,x,y,z,tx,ty,tz,lens)=>({id:'wr-cam-'+id,name,position:[x-W/2,z,y-H/2],target:[tx-W/2,tz,ty-H/2],lens,aspect:'16:9',zoom:1,fov:360/Math.PI*Math.atan(18/((16/9)*lens))});
 const cameras=[cam('01',wide?'WILD RIVER 50 · с воды, 70 мм':'Wild River · через реку',photoX,photoY,wide?.5:grade(photoX,photoY)+1.9,h.x,h.y,3.5,wide?70:30),cam('02','Wild River · терраса',h.x+bx+7,h.y+by+4,3,h.x,h.y,3,28),cam('03','Wild River · вход',h.x-5,h.y-by-10,2.6,h.x,h.y,2.8,30),cam('04','Wild River · панорама',W*.78,H*.83,24,h.x,h.y,2,26),cam('05','Wild River · камни и вода',W*.27,H*.76,1.8,W*.40,H*.65,-.2,35),cam('06','Wild River · лесная глубина',W*.24,H*.27,grade(W*.24,H*.27)+1.7,h.x,h.y,2.5,35)];
 if(wide){cameras.push(cam('08','WILD RIVER 50 · с воды, 50 мм',W*.58,riverY(W*.58)+half-3,.6,h.x,h.y,3,50));cameras.push(cam('09','WILD RIVER 50 · с воды, 35 мм',W*.40,riverY(W*.40)+half-3,.5,h.x,h.y,2.8,35));}
 const furniture=pad?[['life-chair',-.88,-.15,0,-22,.59],['life-chair',.88,-.15,0,22,.59],['life-side-table',0,.12,0,0,.56],['life-coffee',-.12,.1,.49,0,.17],['life-book',.12,.15,.49,14,.34],['life-lantern',2.0,.8,0,0,.22]].map(([type,x,y,elevation,rotation,width],i)=>({id:'wr-life-'+i,type,x:pad.x+x,y:pad.y+y,elevation,rotation,width})):[];if(pad)cameras.push(cam('07','Wild River · кофе у воды',pad.x-3,pad.y-3,grade(pad.x-3,pad.y-3)+1.7,pad.x,pad.y+1,.8,32));return {house:h,site:{width:W,height:H,orientation:0,boundary:null},objects,extra:[river,...furniture],terrain,cameras,warnings,options:{...options,count,entry,garage,terrace},solar:{azimuth:285,elevation:34,strength:1.15,softness:2.6},ambient:{globalFill:33,clouds:27,cloudDensity:28,haze:18},lawn:{profile:'forest',height:54,density:78,pressed:15,flowers:0}};
}

export function wildPlant(o){return /^wr-(tree|shrub)-\d+$/.test(o.id||'')}


export function selectWildDetail(objects,house,portable){
 const list=objects.filter(wildPlant),score=o=>Math.hypot(o.x-house.x,o.y-house.y);
 const chosen=new Set([...list.filter(o=>o.type==='trees').sort((a,b)=>score(a)-score(b)).slice(0,portable?8:18),...list.filter(o=>o.type==='shrubs').sort((a,b)=>score(a)-score(b)).slice(0,portable?12:25)].map(o=>o.id));
 const species=new Set(list.filter(o=>chosen.has(o.id)).map(o=>o.catalogId));for(const o of list)if(!species.has(o.catalogId)){species.add(o.catalogId);chosen.add(o.id);}return chosen;
}
export function makeWildBatch(T,objects,detail,doc,terrainAt,portable,api){
 const plants=objects.filter(o=>wildPlant(o)&&!detail.has(o.id));if(!plants.length)return null;
 const group=new T.Group();group.name='Wild River · catalog vegetation';const trees=new T.Group(),shrubs=new T.Group();trees.name='Деревья';shrubs.name='Кустарники';group.add(trees,shrubs);group.userData.textures=[];
 const prototypes=new Map(),sets=new Map(),W=doc.site.width,H=doc.site.height,dummy=new T.Object3D();
 for(const o of plants){if(!sets.has(o.catalogId))sets.set(o.catalogId,[]);sets.get(o.catalogId).push({o,x:o.x-W/2,z:o.y-H/2,y:terrainAt(o.x-W/2,o.y-H/2)});}
 let last=0,lastX=Infinity,lastZ=Infinity,lastMode='',pending=true;
 const sourceVisible=g=>{let yes=false;g.traverse(n=>{if(n.isMesh&&n.geometry?.attributes?.position&&!n.userData?.selectionProxy&&!n.userData?.selectionRing&&!n.userData?.editorOnly)yes=true;});return yes;};
 function prototype(id,rows){
  const rep=objects.find(o=>o.catalogId===id&&detail.has(o.id));if(!rep)return null;
  let src=api.source(rep);if(!src||!sourceVisible(src))src=api.fallback(rep);if(!src||!sourceVisible(src))return null;
  const copy=src.clone(true);copy.position.set(0,0,0);copy.rotation.set(0,0,0);copy.scale.set(1,1,1);copy.visible=true;
  const remove=[];copy.traverse(n=>{if(n!==copy&&(!n.visible||n.userData?.selectionProxy||n.userData?.selectionRing||n.userData?.editorOnly||n.name==='forma-tree-click-volume'))remove.push(n);});for(const n of remove)n.removeFromParent();copy.updateMatrixWorld(true);
  const parent=rep.type==='trees'?trees:shrubs,n=rows.length;
  const parts=api.volume(copy,id,portable?.24:.42);if(!parts.length)throw Error('Empty catalog source '+id);
  const meshes=parts.map(p=>{const m=new T.InstancedMesh(p.geometry,p.material,n);m.count=0;m.castShadow=true;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;parent.add(m);return m;});
  let card=null;
  try{
   const box=new T.Box3().setFromObject(copy),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),w=Math.max(size.x,size.z)*1.13,h=size.y*1.12;
   if(w>.01&&h>.01){
    const R=api.renderer,temp=new T.Scene(),capture=copy.clone(true),mats=new Map(),px=portable?256:512,rt=new T.WebGLRenderTarget(px,px,{format:T.RGBAFormat,depthBuffer:true});
    rt.texture.colorSpace=T.SRGBColorSpace;capture.position.sub(center);temp.add(capture);capture.updateMatrixWorld(true);
    capture.traverse(n=>{if(!n.isMesh)return;const convert=m=>{if(!mats.has(m))mats.set(m,new T.MeshBasicMaterial({map:m.map||null,alphaMap:m.alphaMap||null,color:m.color||0xffffff,vertexColors:!!m.vertexColors,alphaTest:m.alphaTest||0,side:m.side,opacity:m.opacity??1,transparent:!!m.transparent,toneMapped:false}));return mats.get(m)};n.material=Array.isArray(n.material)?n.material.map(convert):convert(n.material);});
    const old=R.getRenderTarget(),oldColor=R.getClearColor(new T.Color()),oldAlpha=R.getClearAlpha(),oldAuto=R.autoClear,shadow=R.shadowMap.enabled,view=R.getViewport(new T.Vector4()),scissor=R.getScissor(new T.Vector4()),test=R.getScissorTest();
    let tex;try{R.shadowMap.enabled=false;R.autoClear=true;R.setRenderTarget(rt);R.setViewport(0,0,px,px);R.setScissorTest(false);R.setClearColor(0,0);const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.01,Math.max(100,size.length()*8));cam.position.set(0,0,Math.max(8,size.length()*3));cam.lookAt(0,0,0);R.clear();R.render(temp,cam);const bytes=new Uint8Array(px*px*4);R.readRenderTargetPixels(rt,0,0,px,px,bytes);if(!bytes.some((v,i)=>i%4===3&&v>100))throw Error('Empty capture');tex=new T.DataTexture(bytes,px,px,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;}finally{R.setRenderTarget(old);R.setViewport(view);R.setScissor(scissor);R.setScissorTest(test);R.setClearColor(oldColor,oldAlpha);R.autoClear=oldAuto;R.shadowMap.enabled=shadow;rt.dispose();for(const m of mats.values())m.dispose();}
    group.userData.textures.push(tex);card=new T.InstancedMesh(new T.PlaneGeometry(w,h).translate(0,center.y,0),new T.MeshStandardMaterial({map:tex,alphaTest:.45,side:T.DoubleSide,roughness:.95,envMapIntensity:.35}),n);card.count=0;card.castShadow=false;card.receiveShadow=true;card.instanceMatrix.setUsage(T.DynamicDrawUsage);card.frustumCulled=false;parent.add(card);
   }
  }catch(e){console.warn('Wild River catalog card fallback:',id,e);}
  return {rep,meshes,card};
 }
 function update(camera,force=false,mode='auto'){if(!camera)return false;const now=performance.now(),p=camera.position;if(!force&&!pending&&last&&now-last<350)return false;if(!force&&!pending&&last&&lastMode===mode&&Math.hypot(p.x-lastX,p.z-lastZ)<1.5)return false;
  last=now;lastX=p.x;lastZ=p.z;lastMode=mode;let made=0,waiting=0;
  for(const [id,rows] of sets){if(!prototypes.has(id)){if(made>=1&&!force){waiting++;continue;}try{prototypes.set(id,prototype(id,rows));}catch(e){console.warn('Wild River catalog prototype:',id,e);prototypes.set(id,null);}made++;}const pr=prototypes.get(id);if(!pr)continue;
   let near=0,far=0;for(const {o,x,y,z} of rows){const distance=Math.hypot(x-p.x,z-p.z),a=(o.rotation||0)*Math.PI/180,full=!pr.card||distance<(mode==='detail'?(portable?30:50):(portable?13:22))||p.y-y>32&&distance<22;
    dummy.position.set(x,y,z);dummy.scale.set(o.diameter/pr.rep.diameter,o.height/pr.rep.height,o.diameter/pr.rep.diameter);dummy.rotation.set(0,full?a:Math.atan2(p.x-x,p.z-z),0);dummy.updateMatrix();
    if(full){for(const m of pr.meshes)m.setMatrixAt(near,dummy.matrix);near++;}else{pr.card.setMatrixAt(far,dummy.matrix);far++;}
   }for(const m of pr.meshes){m.count=near;m.instanceMatrix.needsUpdate=true;}if(pr.card){pr.card.count=far;pr.card.instanceMatrix.needsUpdate=true;}
  }pending=waiting>0;if(pending||made||force)api.invalidate();return true;
 }
 return {group,update,count:plants.length};
}
export const ENVIRONMENTS=Object.freeze([{id:'wild-river',name:'WILD RIVER',subtitle:'Горная река · смешанный лес',preview:'forma-environment-wild-river.svg',groups:['Рельеф','Деревья','Кустарники','Трава','Камни','Вода','Дорожки','Свет','Камеры'],build:buildWildRiver}]);
