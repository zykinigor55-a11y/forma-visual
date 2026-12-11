import {winterWaterSettingsR308,winterEffectiveWaterR308,addWinterWaterR308} from './forma-water-winter-r308.js?v=R310';
import {riverBotanySettingsR307,riverBotanyLayoutR307,riverBotanyMeshR307,riverBotanyPromptR307} from './forma-river-botany-r307.js?v=R311';
import {shoreMaterialR299,waterOpticsR299,shoreStonesR301,SHORE_TYPES_R304,shoreSettingsR304,shoreBaseR304,shoreScatterR304,shoreTintR304,shoreDescriptionR304,shorePaintMeshR305} from './forma-water-material-r299.js?v=R309';
// Procedural river modifier. Source heightmap is never mutated.
const clamp=(v,a,b,d)=>v==null||v===''||!Number.isFinite(Number(v))?d:Math.max(a,Math.min(b,Number(v)));
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function normalizeRiver(o={}){
 const p=o.river||o,bank=SHORE_TYPES_R304.includes(p.bank)?p.bank:'grass';
 return {width:clamp(p.width,.5,50,8),depth:clamp(p.depth,.1,5,1.5),left:clamp(p.left,0,6,1.2),right:clamp(p.right,0,6,1.2),slope:clamp(p.slope,0,100,45),influence:clamp(p.influence,1,50,12),variation:clamp(p.variation,0,100,15),flow:clamp(p.flow,0,100,35),reverse:!!p.reverse,mode:['local','natural','high'].includes(p.mode)?p.mode:'natural',bank,...shoreSettingsR304(p,bank),...riverBotanySettingsR307(p),...winterWaterSettingsR308(p,'river'),level:clamp(p.level,-12,8,-1),widthKeys:Array.isArray(p.widthKeys)?p.widthKeys.slice(0,64).map(k=>({t:clamp(k.t,0,1,0),width:clamp(k.width,.5,50,8)})).sort((a,b)=>a.t-b.t):[]};
}
export function riverPath(points){
 let p=(Array.isArray(points)?points:[]).filter(v=>Number.isFinite(v.x)&&Number.isFinite(v.y)).filter((v,i,a)=>!i||Math.hypot(v.x-a[i-1].x,v.y-a[i-1].y)>.08);
 if(p.length<2)return p;
 // Corner cutting, endpoints fixed; bound path complexity.
 if(p.length>80)p=p.filter((_,i)=>i%Math.ceil(p.length/80)===0||i===p.length-1);
 for(let pass=0;pass<2;pass++){const q=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];q.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75});}q.push(p.at(-1));p=q;}
 return p;
}
export function prepareRiver(o){
 const r=normalizeRiver(o),p=o.points||[],segments=[];let length=0;
 for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);if(l<.001)continue;segments.push({a,b,dx,dy,l,start:length});length+=l;}
 const widthAt=t=>{const keys=[{t:0,width:r.width},...r.widthKeys,{t:1,width:r.width}].sort((a,b)=>a.t-b.t);let v=r.width;for(let i=1;i<keys.length;i++)if(t<=keys[i].t){const a=keys[i-1],b=keys[i];v=a.width+(b.width-a.width)*((t-a.t)/Math.max(.0001,b.t-a.t));break;}return Math.max(.5,v*(1+r.variation/100*.22*(Math.sin(t*17.3)+.45*Math.sin(t*39.1))));};
 const maxWidth=Math.max(r.width,...r.widthKeys.map(k=>k.width))*1.32,reach=maxWidth/2+Math.max(r.influence,r.shoreWidth)+2;
 // Spatial hash: query only nearby centerline segments.
 const cell=Math.max(2,Math.min(12,reach/2)),bins=new Map();
 for(const s of segments){for(let x=Math.floor((Math.min(s.a.x,s.b.x)-reach)/cell);x<=Math.floor((Math.max(s.a.x,s.b.x)+reach)/cell);x++)for(let y=Math.floor((Math.min(s.a.y,s.b.y)-reach)/cell);y<=Math.floor((Math.max(s.a.y,s.b.y)+reach)/cell);y++){const key=x+','+y;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(s);}}
 return {r,segments,length,widthAt,nearest(x,y){let best=null,d2=Infinity;for(const s of bins.get(Math.floor(x/cell)+','+Math.floor(y/cell))||[]){const u=Math.max(0,Math.min(1,((x-s.a.x)*s.dx+(y-s.a.y)*s.dy)/(s.l*s.l))),vx=x-s.a.x-u*s.dx,vy=y-s.a.y-u*s.dy,d=vx*vx+vy*vy;if(d<d2){d2=d;best={distance:Math.sqrt(d),left:s.dx*vy-s.dy*vx<0,t:(s.start+u*s.l)/length};}}if(best)best.half=widthAt(best.t)/2;return best;}};
}
export function buildingProtection(x,y,buildings){
 let weight=1;for(const b of buildings){if(!b||!Number.isFinite(Number(b.x))||!Number.isFinite(Number(b.y)))continue;const a=(Number(b.rotation)||0)*Math.PI/180,dx=x-b.x,dy=y-b.y,u=Math.cos(a)*dx+Math.sin(a)*dy,v=-Math.sin(a)*dx+Math.cos(a)*dy;
 const d=Math.hypot(Math.max(0,Math.abs(u)-(Number(b.width)||8)/2-1.5),Math.max(0,Math.abs(v)-(Number(b.height)||8)/2-1.5));weight=Math.min(weight,smooth(d/3));}return weight;
}
export function riverTerrain(base,x,y,rivers,buildings){
 if(!rivers.length)return base;const protection=buildingProtection(x,y,buildings);if(protection===0)return base;
 let result=base,bestWeight=0;
 for(const p of rivers){const n=p.nearest(x,y);if(!n)continue;const r=p.r,dist=n.distance,half=n.half,bank=(n.left?r.left:r.right)*(r.mode==='high'?1.35:1);
 const shoulder=Math.max(.35,Math.min(r.influence*.65,bank*(1.9-r.slope/65)+.4)),outer=r.mode==='local'?Math.min(r.influence,shoulder+1.5):r.influence;
 let target,weight;if(dist<=half){const q=dist/Math.max(.25,half);const edge=half-dist,shelf=Math.min(half*.65,r.shallows);target=r.level-(edge<shelf?.035+(Math.min(.3,r.depth*.45)-.035)*smooth(edge/Math.max(.01,shelf)):Math.min(.3,r.depth*.45)+(r.depth-Math.min(.3,r.depth*.45))*smooth((edge-shelf)/Math.max(.01,half-shelf)));weight=1;}else{const d=dist-half;if(d>=outer)continue;target=r.level-.035+(bank+.035)*smooth(d/shoulder)+Math.sin(x*1.8+y*.63)*Math.sin(y*1.4-x*.39)*Math.sin(Math.PI*Math.min(1,d/outer))*r.erosion/100*.22;weight=1-smooth(d/outer);}
 if(weight>bestWeight){const bedProtection=dist<=half&&protection>=.01?1:protection;result=base+(target-base)*weight*bedProtection;bestWeight=weight;}
 }return result;
}
export function riverRows(p,step=.5){
 const out=[];for(const s of p.segments){const n=Math.max(1,Math.ceil(s.l/step));for(let i=0;i<n;i++){const u=i/n;out.push({x:s.a.x+s.dx*u,y:s.a.y+s.dy*u,tx:s.dx/s.l,ty:s.dy/s.l,t:(s.start+s.l*u)/p.length});}}const s=p.segments.at(-1);if(s)out.push({x:s.b.x,y:s.b.y,tx:s.dx/s.l,ty:s.dy/s.l,t:1});
 for(let i=1;i<out.length-1;i++){const a=out[i-1],b=out[i+1],l=Math.hypot(b.x-a.x,b.y-a.y)||1;out[i].tx=(b.x-a.x)/l;out[i].ty=(b.y-a.y)/l;}
 return out.map(v=>({...v,half:p.widthAt(v.t)/2}));
}
export function riverConflict(p,buildings){
 for(const v of riverRows(p,.3))for(const k of [-1,-.5,0,.5,1])if(buildingProtection(v.x-v.ty*v.half*k,v.y+v.tx*v.half*k,buildings)<.01)return true;return false;
}
export function riverMesh(T,p,{pos,terrainAt,texture,width=Infinity,height=Infinity,buildings=[],season='summer'}){
 const g=new T.Group(),r=winterEffectiveWaterR308(p.r,'river',season),rows=riverRows(p,.45);
 if(rows.length<2)return {group:g,water:null};
 const strip=(range,material,water=false,uvRange=[0,1])=>{const vs=[],uv=[],ix=[];for(let i=0;i<rows.length;i++){const v=rows[i],offsets=range(v);for(let j=0;j<2;j++){const k=offsets[j],a=pos(v.x-v.ty*k,v.y+v.tx*k);vs.push(a.x,water?r.level+.018:terrainAt(a.x,a.z)+.018,a.z);uv.push(water?v.t*p.length/4:a.x*.8,water?uvRange[j]:a.z*.8);}if(i){const a=(i-1)*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();const m=new T.Mesh(geo,material);g.add(m);return m;};
 const mat=new T.MeshPhysicalMaterial({color:'#527c83',roughness:.19,metalness:.02,transparent:true,opacity:.86,depthWrite:false,clearcoat:.8,side:T.DoubleSide,bumpMap:texture,bumpScale:.019,envMapIntensity:1});
 waterOpticsR299(mat,{kind:'river',strength:r.ripple,depth:r.depth});
 const previous=mat.onBeforeCompile,clock={value:0};mat.onBeforeCompile=function(shader,renderer){previous.call(this,shader,renderer);shader.uniforms.riverTime={value:clock.value};shader.uniforms.riverTime=clock;shader.uniforms.riverClarity={value:r.clarity/100};shader.uniforms.riverCurrent={value:r.flow/100*(r.reverse?-1:1)};shader.uniforms.riverRipple={value:r.ripple/100};shader.uniforms.riverFoam={value:r.riverFoam/100};shader.vertexShader='varying vec2 riverUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriverUV=uv;');shader.fragmentShader='varying vec2 riverUV; uniform float riverTime,riverClarity,riverCurrent,riverRipple,riverFoam;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat re=min(riverUV.y,1.-riverUV.y);float phase=riverUV.x*17.-riverTime*riverCurrent*3.+sin(riverUV.y*21.)*.65;float rv=sin(phase+sin(riverUV.y*29.)*.4);float foam=riverFoam*abs(riverCurrent)*smoothstep(.78,.99,rv)*exp(-re*18.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.94,.91),foam);diffuseColor.a=mix(.88, .27+(.35*(1.-riverClarity)),exp(-re*9.)*riverClarity);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rv*.10*riverRipple,.08,.45);');};mat.customProgramCacheKey=()=> 'forma-river-current-r307';
 
 const water=strip(v=>[-v.half,v.half],mat,true);water.userData.formaWater=true;water.userData.riverFlow=r.flow;water.userData.riverReverse=r.reverse;water.userData.riverClock=clock;water.renderOrder=2;
 for(const sign of [-1,1]){const bed=strip(v=>[sign*Math.max(0,v.half-Math.min(v.half*.65,r.shallows)),sign*v.half],shoreMaterialR299(T,'sand'));bed.receiveShadow=true;}
 for(const sign of [-1,1]){const cols=8;for(let j=0;j<cols;j++){const mat=shoreMaterialR299(T,shoreBaseR304(r.bank));mat.color.setScalar(1-Math.exp(-j/cols*5)*r.wetness/100*.32);const beach=strip(v=>[sign*(v.half+.04+r.shoreWidth*j/cols),sign*(v.half+.04+r.shoreWidth*(j+1)/cols)],mat);beach.receiveShadow=true;shorePaintMeshR305(T,beach,r,pos);}}
 if(r.stoneDensity>0||r.shoreGrass>0||r.shorePaint.length){const candidates=[],band=r.shoreWidth;for(let i=0;i<rows.length;i++){const v=rows[i];for(const sign of [-1,1])for(let d=.12;d<band;d+=Math.max(.11,r.stoneSize*.45)){const k=sign*(v.half+d+.07*Math.sin(i*27.3+d*19)),q=pos(v.x-v.ty*k+v.tx*.22*Math.sin(i*17+d*9),v.y+v.tx*k+v.ty*.22*Math.sin(i*17+d*9));candidates.push({x:q.x,z:q.z,t:d/band});}}shoreScatterR304(T,g,r,candidates,terrainAt,(x,z)=>{const origin=pos(0,0),px=x-origin.x,py=z-origin.z,n=p.nearest(px,py);return px>=0&&py>=0&&px<=width&&py<=height&&n&&n.distance>n.half&&n.distance<n.half+r.shoreWidth&&buildingProtection(px,py,buildings)>.95;},pos);}
 const layout=riverBotanyLayoutR307({...p,r},rows,{width,height,protect:(x,y)=>buildingProtection(x,y,buildings)>.95,bedHeight:(x,y)=>{const q=pos(x,y);return terrainAt(q.x,q.z);}});riverBotanyMeshR307(T,g,r,layout,{pos,terrainAt,season});g.userData.riverBotanyLayoutR308=layout;addWinterWaterR308(T,g,water,p,'river',{pos,width,height,season,terrainAt});g.userData.riverBotanyR307=Object.fromEntries(Object.entries(layout).map(([k,v])=>[k,v.length]));
 return {group:g,water};
}
export function riverPrompt(rivers,video=false){
 if(!Array.isArray(rivers)||!rivers.length)return '';
 return 'EXISTING PROCEDURAL RIVERS: preserve exact source centerline, width, terrain contours, bank elevations and building platform. '+rivers.slice(0,15).map(o=>{const r=normalizeRiver(o);return 'River width '+r.width+' m; width variations '+r.variation+'%; local width stations '+JSON.stringify(r.widthKeys)+'; depth '+r.depth+' m; left/right bank heights '+r.left+'/'+r.right+' m; bank material '+r.bank+'; '+shoreDescriptionR304(r)+' Level '+r.level+' m; flow '+r.flow+'%, '+(r.reverse?'reverse':'along drawn line')+'; '+riverBotanyPromptR307(r)+' Centerline '+JSON.stringify((o.points||[]).filter((_,i,a)=>i%Math.max(1,Math.ceil(a.length/20))===0||i===a.length-1).map(v=>[+v.x.toFixed(2),+v.y.toFixed(2)]));}).join('; ')+'. '+(video?'Visible coherent downstream surface motion along bends, natural ripple advection, stable banks, fog follows existing river; no changes to geometry.':'Photographically natural water depth, reflections and existing shoreline; never add bridges, move house or invent water.');
}
