import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {viewportCapabilities,viewportPolicy,createViewportGovernor,pixelRatioFor,createGpuFrameTimer,balanceOutdoorLighting,cloudShadowSoftness} from '../editor/forma-adaptive-viewport-v1.js';
import {applyRealModelShadowBudget} from '../editor/forma-landscape-3d-shadow-budget.js';
import {createFrameGate} from '../editor/forma-landscape-3d-frame-gate.js';
import {installSoftPenumbra,bindPhysicalSunShadows,updatePhysicalSunShadow} from '../editor/forma-photoreal-render-r88.js';

const phone={width:390,height:844,mobile:true,touch:true,memory:4,cores:8,capable:true};
const tablet={width:1024,height:1366,mobile:true,touch:true,memory:8,cores:8,capable:true};
const workstation={width:2560,height:1440,name:'NVIDIA GeForce RTX 4080',memory:16,cores:16,capable:true};
test('rounded display timestamps retain a frame every refresh at 60 Hz',()=>{
 const gate=createFrameGate();
 for(let i=0;i<120;i++)assert.equal(gate.allow(Math.round(i*1000/60*10)/10,{cameraMoved:true,interval:1000/60}),true);
 assert.equal(gate.allow(2010,{interval:1000/60}),false);
});
test('RAM omission on Safari and tablet rotation do not become a weak phone',()=>{
 for(const [width,height] of [[1024,1366],[1366,1024],[768,1024],[1024,768]]){
  const caps=viewportCapabilities({...tablet,width,height,memory:0});
  assert.equal(caps.device,'tablet');assert.equal(caps.ceiling,2);
  assert.equal(caps.initialTier,1);assert.equal(viewportPolicy(caps).aoMode,'ssao');assert.equal(viewportPolicy(caps).gi,false);assert.ok(viewportPolicy(caps).shadow<=2048);
 }
});
test('a resized powerful desktop keeps GPU capability independent of layout',()=>{
 for(const width of [390,800,1920]){
  const caps=viewportCapabilities({...workstation,width});assert.equal(caps.ceiling,3);
  assert.equal(viewportPolicy(caps).gi,true);assert.equal(caps.targetFPS,60);
 }
});
test('mobile profiles cap cost while retaining shadows, even in economy',()=>{
 const caps=viewportCapabilities(phone);
 assert.equal(caps.device,'phone');assert.equal(caps.ceiling,1);
 for(const tier of [0,1]){
  const p=viewportPolicy(caps,{tier});assert.ok(p.shadow>=1024);assert.equal(p.gi,false);
  assert.equal(viewportPolicy(caps,{tier,moving:true}).post,tier>0);
 }
});
test('manual choice takes precedence; GPU recovery always wins',()=>{
 const caps=viewportCapabilities(phone),p=viewportPolicy(caps,{choice:'ultra',tier:0});
 assert.equal(p.tier,3);assert.ok(p.shadow<=2048);
 assert.equal(viewportPolicy(caps,{choice:'ultra',recovery:true}).tier,0);
 assert.equal(viewportCapabilities({...workstation,software:true}).ceiling,0);
});
test('4K and retina displays stay within the requested drawing-buffer budget',()=>{
 for(const d of [phone,tablet,workstation])for(const moving of [false,true]){
  const p=viewportPolicy(viewportCapabilities(d),{moving});
  const ratio=pixelRatioFor(p,{width:3840,height:2160,dpr:3});
  // A floor of .5 protects legibility; these normal 4K budgets remain above it.
  assert.ok(3840*2160*ratio*ratio<=Math.max(p.maxPixels,3840*2160*.25)+1);
  assert.ok(ratio<=p.ratio);assert.ok(ratio>=.5);
 }
});
test('overload adapts within five submitted frames without permanently locking economy',()=>{
 const g=createViewportGovernor(viewportCapabilities(workstation));
 assert.equal(g.tier,2);for(let i=0;i<5;i++)g.sample(i*40,45,{moving:true});assert.equal(g.tier,1);
 for(let i=5;i<10;i++)g.sample(i*40,45,{moving:true});assert.equal(g.tier,1);
 for(let i=0;i<5;i++)g.sample(2600+i*40,45,{moving:true});assert.equal(g.tier,0);
 for(let i=0;i<200;i++)g.sample(30000+i*33,2,{moving:true});assert.equal(g.tier,1);
});
test('isolated slow frames and idle gaps cannot cause quality flicker',()=>{
 const g=createViewportGovernor(viewportCapabilities(workstation));
 for(let i=0;i<30;i++)g.sample(i*33,i%4===0?50:3);assert.equal(g.tier,2);
 for(let i=0;i<5;i++)g.sample(3000+i*40,50);assert.equal(g.tier,1);
 for(let i=0;i<200;i++)g.sample(10000+i*2000,1);assert.equal(g.tier,1);
 g.sample(NaN,2);g.sample(1000000,Infinity);assert.equal(g.tier,1);
});
function model(key,x,{cast=true}={}){
 const mesh={isMesh:true,castShadow:cast,userData:{}};
 return {userData:{realGlb:true,key},position:{x,y:0,z:0},mesh,traverse(fn){fn(mesh);}};
}
test('shadow budget preserves architecture and authored non-casters',()=>{
 const house=model('house:main',100),building=model('building:garage',150),a=model('object:a',1),b=model('object:b',2),disabled=model('object:off',.5,{cast:false});
 const root={children:[house,building,a,b,disabled]},camera={position:{x:0,y:0,z:0}};
 applyRealModelShadowBudget(root,camera,{mobile:true,maxCasters:1});
 assert.equal(house.mesh.castShadow,true);assert.equal(building.mesh.castShadow,true);assert.equal(disabled.mesh.castShadow,false);
 applyRealModelShadowBudget(root,camera,{mobile:false});
 assert.equal(a.mesh.castShadow,true);assert.equal(b.mesh.castShadow,true);assert.equal(disabled.mesh.castShadow,false);
});
test('shadow selection has hysteresis across the nearest-tree boundary',()=>{
 const a=model('object:a',-1),b=model('object:b',1),root={children:[a,b]},camera={position:{x:-.05,y:0,z:0}};
 applyRealModelShadowBudget(root,camera,{mobile:true,maxCasters:1});assert.equal(a.mesh.castShadow,true);
 camera.position.x=.02;assert.equal(applyRealModelShadowBudget(root,camera,{mobile:true,maxCasters:1}),false);
 camera.position.x=.6;applyRealModelShadowBudget(root,camera,{mobile:true,maxCasters:1});assert.equal(b.mesh.castShadow,true);
});
test('GPU queries are asynchronous, bounded and invalidated by disjoint state',()=>{
 let available=false,disjoint=false,results=0,deletes=0,begins=0,active=null;
 const ext={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2};
 const gl={QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,CURRENT_QUERY:5,getExtension:()=>ext,isContextLost:()=>false,getParameter:()=>disjoint,getQuery:()=>active,createQuery:()=>({}),beginQuery(t,q){begins++;active=q;},endQuery(){active=null;},deleteQuery(){deletes++;},getQueryParameter(q,p){if(p===3)return available;results++;return 22000000;}};
 const t=createGpuFrameTimer(gl);for(let i=0;i<8;i++){t.begin();t.end();}
 assert.equal(begins,3);assert.equal(t.poll(),null);assert.equal(results,0);
 available=true;assert.equal(t.poll(),22);assert.equal(deletes,3);
 t.begin();t.end();disjoint=true;assert.equal(t.poll(),null);assert.equal(t.lastMs,null);assert.equal(results,3);
 assert.equal(createGpuFrameTimer({getExtension:()=>null}).supported,false);
});
test('ground bounce no longer emits an unoccluded directional light',()=>{
 let mix=0;const sky={groundColor:{lerp(c,k){mix=k;}}},bounce={color:{},intensity:.2};
 balanceOutdoorLighting(sky,bounce);assert.equal(bounce.intensity,0);assert.ok(mix>0&&mix<=.25);
 assert.ok(cloudShadowSoftness(2,'overcast',1)>cloudShadowSoftness(2,'sunny',0));
});
test('solar filtering retains material hooks and uses world-space shadow scale',()=>{
 let prior=0;const mat={isMeshStandardMaterial:true,onBeforeCompile(){prior++;},customProgramCacheKey:()=> 'foliage'};
 const root={traverse(fn){fn({isMesh:true,receiveShadow:true,material:mat});}};
 bindPhysicalSunShadows(root);bindPhysicalSunShadows(root);
 const shader={uniforms:{}};mat.onBeforeCompile(shader,{});assert.equal(prior,1);
 updatePhysicalSunShadow({shadow:{camera:{left:-10,right:10,bottom:-10,top:10,near:1,far:101},mapSize:{x:2048}}},{softness:2});
 assert.equal(shader.uniforms.formaSunShadowTexel.value,20/2048);assert.equal(shader.uniforms.formaSunShadowDepth.value,100);
 assert.ok(mat.customProgramCacheKey().startsWith('foliage'));
 updatePhysicalSunShadow({shadow:{camera:{left:-10,right:10,bottom:-10,top:10,near:1,far:101},mapSize:{x:2048}}},{portable:true});assert.equal(shader.uniforms.formaSunShadowSamples.value,4);
 const T={ShaderChunk:{shadowmap_pars_fragment:'float getShadow( ){\nvec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n}',lights_fragment_begin:'colour *= getShadow( spotShadowMap[ i ], size );\ncolour *= getShadow( directionalShadowMap[ i ], size );'}};
 assert.equal(installSoftPenumbra(T),true);assert.equal(installSoftPenumbra(T),false);
 assert.match(T.ShaderChunk.lights_fragment_begin,/formaFilteringSun=true;\ncolour \*= getShadow\( directionalShadowMap/);
 assert.ok(T.ShaderChunk.lights_fragment_begin.startsWith('colour *= getShadow( spotShadowMap'));
});
test('production adaptive integration changes draw resolution without touching the project',()=>{
 const html=readFileSync(new URL('../editor/forma-landscape-3d.html',import.meta.url),'utf8');
 const source=html.slice(html.indexOf('function applyAdaptiveSceneQualityR256('),html.indexOf('function trackAdaptiveSceneR256('));
 const project={objects:[{id:'tree',x:3,y:4,height:6}],house:{width:10}},snapshot=JSON.stringify(project);
 const caps=viewportCapabilities(phone),policy=viewportPolicy(caps,{moving:true});
 let ratio=1,size=2048,released=0,updated=0;
 const sun={shadow:{map:null,mapSize:{x:2048,set(n){size=n;this.x=n;}}}};
 const ctx={performance:{now:()=>1000},adaptiveSceneEnabledR256:()=>true,sceneAdaptiveR256:{phase:'detail',lastSwitch:0},viewportCapsV1:()=>caps,policyV1:()=>policy,pixelRatioFor,
  state:{},motionR156:{active:false},activeViewportPolicyV1:viewportPolicy(caps),document:{body:{dataset:{}}},window:{devicePixelRatio:3},canvas:{clientWidth:390,clientHeight:750},
  renderer:{capabilities:{maxTextureSize:4096},getPixelRatio:()=>ratio,setPixelRatio:n=>ratio=n,shadowMap:{}},scene:{getObjectByName:()=>sun},
  invalidateTurfDetail(){},resize(){},updateSun(){updated++;},releasePhotorealPipeline(){released++;},renderGate:{invalidate(){}},temporalRevisionR238:0,doc:project};
 vm.createContext(ctx);vm.runInContext(source,ctx);assert.equal(ctx.applyAdaptiveSceneQualityR256(1000,true,true),true);
 assert.equal(size,2048);assert.equal(ratio,.9);assert.equal(updated,0);assert.equal(released,0);assert.equal(JSON.stringify(project),snapshot);
 assert.equal(ctx.applyAdaptiveSceneQualityR256(2000,false,true),true);assert.equal(updated,0);assert.equal(released,0);assert.equal(ratio,.9);
 ctx.motionR156.active=true;assert.equal(ctx.applyAdaptiveSceneQualityR256(3000,false,true),true);assert.equal(size,2048);
});

