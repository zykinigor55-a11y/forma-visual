const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const window={},context=vm.createContext({window,console});for(const f of ['forma-timber-edit-v4.js','roof-core-v3.js','forma-timber-roof-kit-v2.js','forma-construction-core-v1.js','forma-timber-details-v3.js','forma-timber-studio-core-v2.js'])vm.runInContext(readFileSync(path.join(__dirname,'../editor',f),'utf8'),context,{filename:f});
const C=window.FormaTimberStudio;
function fixture(type='lafet',width=.25,pitch=.333){let walls=[[0,0],[10,0],[10,12],[0,12]].map((a,i,ps)=>({id:'w'+i,a,b:ps[(i+1)%4],type,sectionWidth:width,courseHeight:pitch,joint:'lap',extension:.25,base:.48,height:3.1}));return {walls,openings:[{id:'win',wallId:'w0',offset:3,width:1.6,height:1.45,bottom:.85,kind:'window'}],roofs:[],beams:[],columns:[],decks:[],stairs:[],rails:[],roofCover:'tile',showFrame:true}}
function finite(m){assert(m.parts.length>0);for(let p of m.parts){assert(p.vs.every(v=>v.every(Number.isFinite)));for(let f of p.fs)assert(f.every(i=>Number.isInteger(i)&&i>=0&&i<p.vs.length))}}
for(let type of ['lafet','log','glulam','round'])for(let [width,pitch] of [[.25,.333],[.4,.5],[.8,.6]]){let d=fixture(type,width,pitch),m=C.build(d);finite(m);let points=m.parts.filter(p=>p.id==='w0'&&p.group!=='steel'&&p.group!=='glass').flatMap(p=>p.vs);assert(Math.min(...points.map(v=>v[0]))<-.25);assert(Math.max(...points.map(v=>Math.abs(v[2])))<=width/2+1e-6);assert(m.cutFaces>0);assert(d.openings[0].offset===3);assert(d.openings[0].width===1.6);console.log('PASS',type,width,pitch,m.vertices)}
// Actual seating faces survive resizing: measure flat face at the centre of an uncut crown.
for(let [width,pitch] of [[.25,.333],[.4,.5]]){let d=fixture('lafet',width,pitch),m=C.build(d),wall=m.parts.filter(p=>p.id==='w0'&&['cedar','timber_cut'].includes(p.group)).flatMap(p=>p.vs);let seat=wall.filter(v=>Math.abs(v[0]-(3-.8))<1e-6&&v[1]>1.33&&v[1]<2.78),body=wall.filter(v=>Math.abs(v[2])>width*.48);assert(seat.length>0);assert(seat.some(v=>Math.abs(v[2])<=width*.4+1e-6));assert(body.length>0);let corner=wall.filter(v=>Math.abs(v[0])<=width*.48+1e-6);assert(corner.some(v=>Math.abs(v[2])<=width*.4+1e-6));console.log('PASS corner and window seats',width)}
let d=fixture();d.roofs=C.autoRoof(d.walls,{kind:'gable'});finite(C.build(d));let a=C.build(d),b=C.build({...d,roofCover:'seam'});assert(a.parts.some(p=>p.group==='tile'));assert(b.parts.some(p=>p.group==='seam'));assert(a.parts.some(p=>p.group==='gutter'));assert(a.parts.some(p=>p.group==='snow'));console.log('PASS roof system');
let invalid=fixture();invalid.openings.push({...invalid.openings[0],id:'overlap'});assert.throws(()=>C.build(invalid),/пересекаются/);invalid=fixture();invalid.openings[0].offset=.1;assert.throws(()=>C.build(invalid),/границу/);invalid=fixture();invalid.openings[0].wallId='missing';assert.throws(()=>C.build(invalid),/отсутствует/);invalid=fixture();invalid.walls[0].sectionWidth=NaN;assert.throws(()=>C.build(invalid),/сечение/);console.log('PASS invalid projects and collisions');
let restored=JSON.parse(JSON.stringify(d));assert.equal(C.obj(C.build(restored)),C.obj(C.build(d)));assert.match(C.obj(a),/^# FORMA/);assert.throws(()=>C.autoRoof(d.walls.slice(0,3)),/Соедините/);console.log('PASS round trip and export');

// Regression: crossing triangles must occlude per pixel, independently of submission order.
vm.runInContext(readFileSync(path.join(__dirname,'../editor/forma-timber-view-v2.js'),'utf8'),context);
let red={p:[[0,0,-1],[10,0,1],[0,10,-1]],color:[1,0,0],light:1,kind:0,id:'a'},blue={p:[[0,0,0],[10,0,0],[0,10,0]],color:[0,0,1],light:1,kind:0,id:'b'};
let pixels=window.FormaTimberRaster([red,blue],10,10),reversed=window.FormaTimberRaster([blue,red],10,10);assert.equal(pixels[(1*10+1)*4],255);assert.equal(pixels[(1*10+7)*4+2],255);assert.deepEqual(pixels,reversed);console.log('PASS per-pixel occlusion for intersecting roof geometry');
// Construction is generated from arbitrary dimensions, not tied to one demonstration house.
for(let [W,D] of [[10,12],[8,9],[14,7]]){
 let d=fixture();d.walls=[[0,0],[W,0],[W,D],[0,D]].map((a,i,ps)=>({...d.walls[i],a,b:ps[(i+1)%4]}));d.roofs=C.autoRoof(d.walls,{kind:'gable'});let crossAlongX=d.roofs[0].dir==='y';d.roofs.push({id:'cross_roof',x:crossAlongX?0:W*.25,y:crossAlongX?D*.25:0,w:crossAlongX?W:W*.5,h:crossAlongX?D*.5:D,kind:'gable',dir:crossAlongX?'x':'y',pitch:32,eave:3.58,over:.5});
 d.decks=[{id:'terrace',poly:[[0,-3],[W,-3],[W,0],[0,0]],elevation:.6,width:.14,gap:.004,length:3,thickness:.028,angle:0,finish:'thermo',joists:true,joistStep:.4,roof:true,roofKind:'gable',roofPitch:24,roofOver:.45}];
 d.columns=[{id:'post',p:[W/2,-2.7],base:.6,height:2.8,bottom:.32,top:.28,shape:'round',support:'screw',lean:0,roofLinked:true}];d.beams=[{id:'porch_beam',type:'lafet',a:[.25,2.8,-2.7],b:[W-.25,2.8,-2.7],width:.25,height:.38,roll:0,roofLinked:true}];
 let m=C.build(d);finite(m);assert(m.roofVolumes.some(r=>r.terraceId==='terrace'));let roof=window.FormaRoofKit.solve(m.roofVolumes);for(let p of [[.1,-2.9],[W-.1,-2.9],[W/2,-1.5]])assert.notEqual(window.FormaRoofExtras.height(roof,p),null);
 for(let group of ['ridge','valley_lower','wind_flashing','wood_fascia_graphite','wood_soffit_cedar','downpipe','downpipe_clamp','plinth_flashing','foundation_buried'])assert(m.parts.some(p=>p.group===group),'Missing '+group);
 assert(m.parts.some(p=>p.detail==='terrace-post-footing'));assert(m.resolved.columns[0].height>2);assert(m.resolved.beams[0].a[1]>3);assert(m.details.ridge>0&&m.details.valley>0&&m.details.wind>0&&m.details.foundationFlashing>0);assert(m.parts.some(p=>p.detail==='window-casing'&&p.group==='wood_casing_graphite'));assert(m.parts.some(p=>p.detail==='window-buck'));assert(m.cutFaces>0);
 let bare=C.build({...d,decks:d.decks.map(t=>({...t,roof:false}))});assert(!bare.roofVolumes.some(r=>r.terraceId==='terrace'));console.log('PASS automatic construction',W,D,m.vertices,m.details);
}

// Exact approved lafet jamb dimensions at nominal and resized wall thicknesses.
for(let width of [.25,.4]){let d=fixture('lafet',width,.333),m=C.build(d),points=m.parts.filter(p=>p.id==='w0'&&['cedar','timber_cut'].includes(p.group)).flatMap(p=>p.vs),edge=3-.8,flat=width/2-.025;assert(points.some(v=>Math.abs(v[0]-(edge-.120))<1e-6&&Math.abs(Math.abs(v[2])-flat)<1e-6&&v[1]>1.33&&v[1]<2.78),'120mm flat / 25mm setback');assert(points.some(v=>Math.abs(v[0]-(edge-.155))<1e-6&&Math.abs(Math.abs(v[2])-width/2)<1e-6&&v[1]>1.33&&v[1]<2.78),'35mm shoulder transition');console.log('PASS approved jamb dimensions',width)}

// Editing topology must survive dimensions, rotation and automatic roof regeneration.
const E=window.FormaTimberEdit;
for(let angle of [0,Math.PI/4,Math.PI*.7]){
 let d=fixture(),rotate=p=>[p[0]*Math.cos(angle)-p[1]*Math.sin(angle),p[0]*Math.sin(angle)+p[1]*Math.cos(angle)];
 d.walls.forEach(w=>{w.a=rotate(w.a);w.b=rotate(w.b)});d.roofs=C.autoRoof(d.walls,{kind:'gable'});
 E.resize(d,'w0',11,{roofCore:C});
 assert(Math.abs(Math.hypot(...d.walls[0].b.map((v,i)=>v-d.walls[0].a[i]))-11)<1e-7);
 for(let i=0;i<4;i++)assert.deepEqual(d.walls[i].b,d.walls[(i+1)%4].a);
 assert.equal(d.openings[0].width,1.6);assert.equal(d.openings[0].offset,3);finite(C.build(d));
 assert.equal(E.diagnose(d).filter(c=>c.level==='warning').length,0);
 let u=[Math.cos(angle),Math.sin(angle)],v=[-u[1],u[0]];assert.notEqual(E.upperNotch(u,v),E.upperNotch(v,u));assert.equal(E.upperNotch(u,v),E.upperNotch(u.map(x=>-x),v));
}
let edited=fixture();edited.roofs=C.autoRoof(edited.walls,{kind:'gable'});edited.roofs.push({id:'cross',x:2,y:3,w:6,h:6,followBounds:true});E.resize(edited,'w0',12,{roofCore:C});assert(Math.abs(edited.roofs.find(r=>r.id==='cross').w-7.2)<1e-8);assert(edited.roofs.some(r=>r.followWalls));assert.throws(()=>E.resize(fixture(),'w0',.1),/Длина/);
assert(window.FormaTimberPickDepth(red.p,1,1)<window.FormaTimberPickDepth(blue.p,1,1));assert(window.FormaTimberPickDepth(red.p,7,1)>window.FormaTimberPickDepth(blue.p,7,1));assert.equal(window.FormaTimberPickDepth(red.p,12,12),null);
console.log('PASS connected wall editing, rotated corners, linked roofs and precise picking');
