import {winterWaterSettingsR308,winterEffectiveWaterR308,addWinterWaterR308} from './forma-water-winter-r308.js?v=R310';
import {shoreMaterialR299,waterOpticsR299,shoreStonesR301,SHORE_TYPES_R304,shoreSettingsR304,shoreBaseR304,shoreScatterR304,shoreTintR304,shoreDescriptionR304,shorePaintMeshR305} from './forma-water-material-r299.js?v=R309';
// R221: non-destructive closed lake and straight coastal sea, metric terrain modifiers.
import {buildingProtection} from './forma-river-r219.js?v=R305';
const clamp=(v,a,b,d)=>v==null||v===''||!Number.isFinite(Number(v))?d:Math.max(a,Math.min(b,Number(v)));
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function normalizeBasin(o={}){
 const p=o.basin||o,sea=o.type==='sea'||p.kind==='sea',bank=SHORE_TYPES_R304.includes(p.bank)?p.bank:sea?'sand':'grass';
 return {kind:sea?'sea':'lake',depth:clamp(p.depth,.2,12,sea?5:3),level:clamp(p.level,-12,8,-.8),bankHeight:clamp(p.bankHeight,0,6,1),beachWidth:clamp(p.beachWidth,.5,30,sea?8:3),influence:clamp(p.influence,1,50,sea?20:10),bank,...shoreSettingsR304(p,bank),...winterWaterSettingsR308(p,sea?'sea':'lake'),side:p.side==='right'?'right':'left',waves:clamp(p.waves,0,100,sea?45:12),speed:clamp(p.speed,0,100,sea?45:15),foam:clamp(p.foam,0,100,sea?55:0)};
}
export function basinPoints(points,sea=false){
 let p=(points||[]).filter(v=>Number.isFinite(v.x)&&Number.isFinite(v.y)).filter((v,i,a)=>!i||Math.hypot(v.x-a[i-1].x,v.y-a[i-1].y)>.15);
 if(sea)return p.length>1?[p[0],p.at(-1)]:p;
 if(p.length>80)p=p.filter((_,i)=>i%Math.ceil(p.length/80)===0||i===p.length-1);
 if(p.length>3&&Math.hypot(p[0].x-p.at(-1).x,p[0].y-p.at(-1).y)<.5)p.pop();
 return p;
}
export function polygonArea(p){let a=0;for(let i=0;i<p.length;i++){const v=p[i],u=p[(i+1)%p.length];a+=v.x*u.y-u.x*v.y;}return Math.abs(a)*.5;}
function intersect(a,b,c,d){const cross=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;}
export function basinValid(o){
 const p=o.points||[];if(o.type==='sea')return p.length===2&&Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)>=2;
 if(p.length<3||polygonArea(p)<2)return false;
 for(let i=0;i<p.length;i++)for(let j=i+2;j<p.length;j++){if(i===0&&j===p.length-1)continue;if(intersect(p[i],p[(i+1)%p.length],p[j],p[(j+1)%p.length]))return false;}return true;
}
export function prepareBasin(o){
 const r=normalizeBasin(o),p=o.points||[],sea=r.kind==='sea',a=p[0]||{x:0,y:0},b=p[1]||a,l=Math.hypot(b.x-a.x,b.y-a.y)||1,dx=(b.x-a.x)/l,dy=(b.y-a.y)/l,sign=r.side==='left'?-1:1;
 const minX=Math.min(...p.map(v=>v.x)),maxX=Math.max(...p.map(v=>v.x)),minY=Math.min(...p.map(v=>v.y)),maxY=Math.max(...p.map(v=>v.y)),reach=r.beachWidth+r.influence+2;
 const edges=p.map((v,i)=>{const u=p[(i+1)%p.length],x=u.x-v.x,y=u.y-v.y;return {v,u,x,y,l:x*x+y*y||1}});
 const signed=(x,y)=>{if(sea)return sign*(dx*(y-a.y)-dy*(x-a.x));
 if(x<minX-reach||x>maxX+reach||y<minY-reach||y>maxY+reach)return -Infinity;
 let inside=false,d2=Infinity;for(const e of edges){const v=e.v,u=e.u,t=Math.max(0,Math.min(1,((x-v.x)*e.x+(y-v.y)*e.y)/e.l)),d=(x-v.x-e.x*t)**2+(y-v.y-e.y*t)**2;d2=Math.min(d2,d);if((v.y>y)!==(u.y>y)&&x<(u.x-v.x)*(y-v.y)/(u.y-v.y)+v.x)inside=!inside;}return Math.sqrt(d2)*(inside?1:-1);};
 return {o,r,p,signed,a,dx,dy,sign};
}
export function basinConflict(p,buildings){
 // Check a rotated foundation footprint plus 1.5 m protection collar.
 for(const b of buildings){if(!b)continue;const a=(Number(b.rotation)||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),w=(Number(b.width)||8)/2+1.5,h=(Number(b.height)||8)/2+1.5,nx=Math.max(2,Math.ceil(w*2/.65)),ny=Math.max(2,Math.ceil(h*2/.65));for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const u=-w+2*w*i/nx,v=-h+2*h*j/ny;if(p.signed(b.x+u*c-v*s,b.y+u*s+v*c)>=0)return true;}}return false;
}
export function basinTerrain(base,x,y,basins,buildings){
 if(!basins.length)return base;const protect=buildingProtection(x,y,buildings);if(!protect)return base;
 let result=base,best=0;
 for(const p of basins){const d=p.signed(x,y),r=p.r;let target,weight;
 if(d>=0){target=r.level-.04-r.depth*smooth(d/Math.max(.5,r.beachWidth));weight=1;}
 else{const k=-d;if(k>r.beachWidth+r.influence)continue;const u=Math.min(1,k/r.beachWidth),slope=Math.pow(u,1.75-r.shoreSlope/100*1.25),erosion=Math.sin(x*1.8+y*.63)*Math.sin(y*1.4-x*.39)*Math.sin(Math.PI*u)*r.erosion/100*.27;target=r.level+r.bankHeight*smooth(slope)+erosion;weight=1-smooth(Math.max(0,k-r.beachWidth)/r.influence);}
 if(weight>best){best=weight;result=base+(target-base)*weight*protect;}}
 return result;
}
export function seaPolygon(p,w,h,extent){
 const x=w/2,y=h/2,b=extent/2;const corners=[{x:x-b,y:y-b},{x:x+b,y:y-b},{x:x+b,y:y+b},{x:x-b,y:y+b}],out=[];
 for(let i=0;i<4;i++){const a=corners[i],b=corners[(i+1)%4],da=p.signed(a.x,a.y),db=p.signed(b.x,b.y);if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}}return out;
}
export function basinMesh(T,p,{pos,width,height,extent,texture,terrainAt,groundExtent=Math.max(width,height),buildings=[],season='summer'}){
 const g=new T.Group(),r=winterEffectiveWaterR308(p.r,p.r.kind,season),sea=r.kind==='sea',points=sea?seaPolygon(p,width,height,extent):p.p;
 const poly=(pts)=>{const shape=new T.Shape();pts.forEach((v,i)=>{const q=pos(v.x,v.y);if(i)shape.lineTo(q.x,-q.z);else shape.moveTo(q.x,-q.z);});shape.closePath();const geo=new T.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);const uv=geo.attributes.uv,vert=geo.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,vert.getX(i)/4,vert.getZ(i)/4);uv.needsUpdate=true;return geo;};
 if(points.length<3)return {group:g,water:null};
 const mat=new T.MeshPhysicalMaterial({color:sea?'#487780':'#567e82',roughness:.16,metalness:.02,transparent:true,opacity:sea?.91:.84,depthWrite:false,clearcoat:.8,side:T.DoubleSide,bumpMap:texture,bumpScale:.04,envMapIntensity:1});
 const clock={value:0},origin=pos(p.a.x,p.a.y),normal=new T.Vector2(-p.dy*p.sign,p.dx*p.sign);
 if(sea){mat.onBeforeCompile=shader=>{
 shader.uniforms.coastTime=clock;shader.uniforms.coastOrigin={value:new T.Vector2(origin.x,origin.z)};shader.uniforms.coastNormal={value:normal};shader.uniforms.coastFoam={value:r.foam/100};shader.uniforms.coastSpeed={value:r.speed/100};shader.uniforms.coastWidth={value:r.surfWidth};shader.uniforms.coastWaves={value:r.waves/100};shader.uniforms.coastTrace={value:r.surfTrace/100};shader.uniforms.coastWinter={value:season==='winter'?1:0};shader.uniforms.coastDepth={value:r.depth};shader.uniforms.coastBeach={value:r.beachWidth};
 const uniforms='varying vec2 coastXZ; uniform float coastTime,coastFoam,coastSpeed,coastWidth,coastWaves,coastTrace,coastWinter,coastDepth,coastBeach; uniform vec2 coastOrigin,coastNormal;\n';
 const helpers='float coastD(vec2 q){return dot(q-coastOrigin,coastNormal);} float coastAlong(vec2 q){return dot(q-coastOrigin,vec2(-coastNormal.y,coastNormal.x));} float coastPhase(vec2 q){return coastD(q)*mix(2.2,.68,coastWaves)+coastTime*coastSpeed*3.5+sin(coastAlong(q)*.31)*.45;} float coastHeight(vec2 q){float d=max(0.,coastD(q));float ramp=smoothstep(0.,.75,d);float ph=coastPhase(q);float h=ramp*coastWaves*(.28+.82*coastWaves)*(sin(ph)+.26*sin(ph*1.8+coastAlong(q)*.45));float bed=-.04-coastDepth*smoothstep(0.,max(.5,coastBeach),d);return mix(h,max(h,bed+.018),coastWinter);}\n';
 shader.vertexShader=uniforms+helpers+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoastXZ=position.xz; transformed.y+=coastHeight(coastXZ);');
 shader.fragmentShader=uniforms+helpers+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat cd=max(0.,coastD(coastXZ));float ca=coastAlong(coastXZ);float ph=coastPhase(coastXZ);float cn=.5+.5*sin(ca*4.3+cd*8.7+sin(ca*1.5))*sin(ca*7.9-cd*3.2);float crest=smoothstep(.28,.87,sin(ph)+cn*.28);float shore=exp(-cd/max(.5,coastWidth));float edge=exp(-cd*2.5)*coastTrace*(.35+.65*cn);float whitecap=smoothstep(.60,.98,coastWaves)*crest*.28;float foamAlpha=clamp(pow(coastFoam,.72)*min(1.,coastWaves*3.8)*(crest*shore*2.4+edge*1.5+whitecap),0.,.98);float winterFoam=clamp(crest*shore*1.15+edge*.45+whitecap,0.,1.)*coastFoam*min(1.,coastWaves*3.8);foamAlpha=mix(foamAlpha,min(.86,winterFoam),coastWinter);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.98,.97),foamAlpha); diffuseColor.a=mix(diffuseColor.a,1.,foamAlpha);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat ce=.08;float hx=(coastHeight(coastXZ+vec2(ce,0.))-coastHeight(coastXZ-vec2(ce,0.)))/(2.*ce);float hz=(coastHeight(coastXZ+vec2(0.,ce))-coastHeight(coastXZ-vec2(0.,ce)))/(2.*ce);normal=normalize(normal+mat3(viewMatrix)*vec3(-hx,0.,-hz));');
 };mat.customProgramCacheKey=()=> 'forma-sea-surf-r310-'+(season==='winter'?'winter':'summer');}

 waterOpticsR299(mat,{kind:r.kind,strength:r.waves,depth:r.depth});
 const seaGrid=()=>{const along=(width/2-p.a.x)*p.dx+(height/2-p.a.y)*p.dy,near=Math.max(width,height)*.85+25,far=Math.max(extent*.75,near+50);const xs=[-far,-near-20];for(let x=-near;x<near;x+=.85)xs.push(x);xs.push(near,near+20,far);const ds=[0,.15,.3];for(let d=.55;d<28;d+=.5)ds.push(d);ds.push(28,40,75,150,350,far,extent);const vs=[],uv=[],ix=[];for(let i=0;i<xs.length;i++)for(let j=0;j<ds.length;j++){const a=along+xs[i],d=ds[j],q=pos(p.a.x+p.dx*a-p.dy*p.sign*d,p.a.y+p.dy*a+p.dx*p.sign*d);vs.push(q.x,0,q.z);uv.push(q.x/4,q.z/4);if(i&&j){const k=i*ds.length+j;ix.push(k-ds.length-1,k-1,k-ds.length,k-ds.length,k-1,k);}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();if(geo.attributes.normal.getY(0)<0){for(let i=0;i<ix.length;i+=3){const tmp=ix[i];ix[i]=ix[i+1];ix[i+1]=tmp;}geo.setIndex(ix);geo.computeVertexNormals();}return geo;};
 const water=new T.Mesh(sea?seaGrid():poly(points),mat);water.position.y=r.level;water.userData.formaWater=true;water.userData.basinWave={clock,waves:r.waves,speed:r.speed,sea};water.renderOrder=2;g.add(water);
 // A separate near-parcel mesh is used for fog sampling, not the ocean horizon.
 if(sea){water.userData.fogFootprint=seaPolygon(p,width,height,Math.max(width,height)*1.05).map(v=>({x:v.x-width/2,z:v.y-height/2}));}
 // Real shoreline material follows the modified ground; no floating flat beach decal.
 if(typeof terrainAt==='function'){
  const color={sand:'#b2a58a',gravel:'#8f9086',rock:'#777a76',soil:'#78644e'}[r.bank],verts=[],uv=[],indices=[];
  const shoreWidth=r.beachWidth;
  let shore=sea?seaPolygon(p,width,height,groundExtent).filter(v=>Math.abs(p.signed(v.x,v.y))<.001):p.p;
  if(shore.length>=2){
   let area=0;for(let i=0;i<shore.length;i++){const a=shore[i],b=shore[(i+1)%shore.length];area+=a.x*b.y-b.x*a.y;}
   const closed=!sea,edges=closed?shore.length:shore.length-1;
   const samples=[];
   for(let i=0;i<edges;i++){
    const a=shore[i],b=shore[(i+1)%shore.length],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);if(l<.001)continue;
    const n=Math.max(1,Math.ceil(l/.8));for(let k=0;k<n;k++){const t=k/n;const x=a.x+dx*t,y=a.y+dy*t,nx=sea?p.dy*p.sign:(area>0?dy:-dy)/l,ny=sea?-p.dx*p.sign:(area>0?-dx:dx)/l;samples.push({x,y,nx,ny});}
   }
   if(sea){const a=shore.at(-1);samples.push({x:a.x,y:a.y,nx:p.dy*p.sign,ny:-p.dx*p.sign});}else if(samples.length)samples.push({...samples[0]});
   const cols=Math.max(2,Math.min(14,Math.ceil(shoreWidth/.7)));
   for(let i=0;i<samples.length;i++){const a=samples[i];for(let j=0;j<=cols;j++){const d=.04+shoreWidth*j/cols,q=pos(a.x+a.nx*d,a.y+a.ny*d);verts.push(q.x,terrainAt(q.x,q.z)+.026,q.z);uv.push(q.x*.8,q.z*.8);if(i&&j){const b=i*(cols+1)+j;indices.push(b-cols-2,b-1,b-cols-1,b-cols-1,b-1,b);}}}
   if(indices.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();shoreTintR304(T,geo,r,cols+1);const beachMat=shoreMaterialR299(T,shoreBaseR304(r.bank));beachMat.vertexColors=true;const beach=new T.Mesh(geo,beachMat);beach.userData.formaWeatherableSurface=true;beach.receiveShadow=true;shorePaintMeshR305(T,beach,r,pos);g.add(beach);if(r.stoneDensity>0||r.shoreGrass>0||r.shorePaint.length){const candidates=[];const step=Math.max(.14,r.stoneSize*.57,Math.sqrt(samples.length*.8*shoreWidth/2400));for(let i=0;i<samples.length;i++){const v=samples[i];for(let d=step*.5;d<shoreWidth-.1;d+=step){const jitter=.22*Math.sin(i*31.7+d*17.9),q=pos(v.x+v.nx*d+v.ny*jitter,v.y+v.ny*d-v.nx*jitter);candidates.push({x:q.x,z:q.z,t:d/shoreWidth});}}shoreScatterR304(T,g,r,candidates,terrainAt,(x,z)=>Math.abs(x)<width/2&&Math.abs(z)<height/2&&p.signed(x+width/2,z+height/2)<-.1&&p.signed(x+width/2,z+height/2)>-shoreWidth&&buildingProtection(x+width/2,z+height/2,buildings)>.95,pos);}}
  }
 }
 addWinterWaterR308(T,g,water,p,r.kind,{pos,width,height,season,terrainAt});
 return {group:g,water};
}
export function basinPrompt(objects,video=false){
 if(!Array.isArray(objects)||!objects.length)return '';
 return 'AUTHORED LAKES AND SEA: '+objects.slice(0,8).map(o=>{const r=normalizeBasin(o);return (r.kind==='sea'?'Sea coastline, water on '+r.side+' side':'Closed lake')+'; depth '+r.depth+' m; water level '+r.level+' m; bank height '+r.bankHeight+' m; beach width '+r.beachWidth+' m; bank material '+r.bank+'; wave strength '+r.waves+'%; wave speed '+r.speed+'%; foam '+r.foam+'%; '+shoreDescriptionR304(r)+' Exact contour '+JSON.stringify((o.points||[]).filter((_,i,a)=>i%Math.max(1,Math.ceil(a.length/12))===0||i===a.length-1).map(v=>[+v.x.toFixed(2),+v.y.toFixed(2)]));}).join('; ')+'. Preserve architecture, water boundary and protected terrain. '+(video?'Lake waves ripple naturally; ocean waves travel toward the existing beach and break into animated white foam, then dissipate, with stable shoreline and reflections. Respect zero wave and foam settings.':'OPEN SEA MUST NOT LOOK LIKE A RIVER: when sea is selected, preserve the existing camera and coastline but show a continuous open marine water body, coherent shoreward swell, not downstream current or an invented opposite bank. At waves 30–60 show distinct rolling crests; above 60 clearly visible breaking surf and reflected wave relief. Foam must be clearly visible in proportion to the selected foam and surf width, lace-like white foam at the waterline and around existing rocks, not merely rain rings; zero foam or waves means no breaking whitewater. Lakes stay enclosed with lake ripples. Preserve lighting, architecture, exact shore and all authored objects. Do not add islands, boats or objects.');
}
