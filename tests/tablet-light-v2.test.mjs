import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {viewportCapabilities,viewportPolicy,createViewportGovernor} from '../editor/forma-adaptive-viewport-v1.js';
import {shaftVisibility,shaftBufferSize,createSunShaftPass} from '../editor/forma-sun-shafts-v1.js';
const tab={width:1280,height:800,mobile:true,touch:true,memory:8,cores:8,capable:true};
test('Tab S10 Ultra class starts safely regardless of large RAM and CPU counts',()=>{
 for(const memory of [0,8,12,16]){
  const c=viewportCapabilities({...tab,memory}),g=createViewportGovernor(c),p=viewportPolicy(c,{tier:g.tier});
  assert.equal(g.tier,1);assert.ok(p.maxPixels<=1200000);assert.ok(p.shadow<=2048);
  assert.equal(p.gi,false);assert.equal(p.aoMode,'ssao');assert.equal(p.temporal,false);assert.equal(p.reflectionSize,0);
 }
});
test('portable motion and rest reuse all render buffer dimensions',()=>{
 const c=viewportCapabilities(tab);
 for(let tier=0;tier<=c.ceiling;tier++){
  const a=viewportPolicy(c,{tier,moving:true}),b=viewportPolicy(c,{tier,moving:false});
  for(const key of ['ratio','maxPixels','shadow','aoScale','aoSamples','giScale','giSamples','shaftWidth','post'])assert.equal(a[key],b[key],key);
 }
});
test('repeated severe stalls cannot reset the overload protection',()=>{
 const c=viewportCapabilities(tab),g=createViewportGovernor(c);
 for(let i=1;i<=20;i++)g.sample(i*1500,450,{moving:true});
 assert.equal(g.tier,0);
 const weaker=createViewportGovernor(c);
 for(let i=1;i<=6;i++)weaker.sample(i*1600,90,{moving:true});
 assert.equal(weaker.tier,0);
});
test('event/update jank is counted even when render submission is fast',()=>{
 const g=createViewportGovernor(viewportCapabilities(tab));
 for(let i=1;i<=5;i++)g.sample(i*100,2,{moving:true,elapsedMs:100});
 assert.equal(g.tier,0);
});
test('no promotion from short bursts or sparse idle frames',()=>{
 const c=viewportCapabilities(tab),g=createViewportGovernor(c);
 for(let i=0;i<100;i++)g.sample(i*33,2);assert.equal(g.tier,1);
 for(let i=0;i<300;i++)g.sample(6000+i*2000,2);assert.equal(g.tier,1);
});
test('Chrome desktop mode still treats a touch tablet as portable',()=>{
 const c=viewportCapabilities({...tab,mobile:false});assert.equal(c.device,'tablet');assert.equal(c.portable,true);
 assert.equal(viewportPolicy(c,{tier:2}).gi,false);assert.ok(viewportPolicy(c,{tier:2}).shadow<=2048);
});
test('sun shafts require foliage, direct sun and a source in front of the camera',()=>{
 const good={enabled:true,amount:18,elevation:25,weather:'sunny',sunIntensity:3,facing:.8,x:0,y:0,foliage:true};
 assert.ok(shaftVisibility(good)>0&&shaftVisibility(good)<.05);
 for(const change of [{enabled:false},{moving:true},{amount:0},{elevation:-1},{weather:'overcast'},{weather:'rain'},{sunIntensity:0},{facing:-.8},{x:1.3},{foliage:false}])assert.equal(shaftVisibility({...good,...change}),0);
 assert.ok(shaftVisibility({...good,x:1.05})<shaftVisibility(good));
});
test('shaft buffers remain small in portrait, landscape and 8K',()=>{
 for(const [w,h] of [[2560,1600],[1600,2560],[7680,4320]]){
  const s=shaftBufferSize(w,h,192);assert.ok(s.width<=192&&s.height<=192);assert.ok(s.width*s.height<=192*192);
  assert.ok(Math.abs(s.width/s.height-w/h)<.02);
 }
});
function mockThree(){
 class Value{constructor(...args){this.args=args;}clone(){return new Value(...this.args);}copy(){return this;}set(){return this;}}
 class Target{constructor(w,h){this.width=w;this.height=h;this.texture={};}dispose(){this.disposed=true;}}
 class Material{constructor(config){Object.assign(this,config);}dispose(){this.disposed=true;}}
 class Scene{constructor(){this.children=[];}add(o){this.children.push(o);}traverse(f){this.children.forEach(f);}}
 class Geometry{dispose(){this.disposed=true;}}
 class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.isMesh=true;}}
 return {Vector2:Value,Vector3:Value,Vector4:Value,Color:Value,WebGLRenderTarget:Target,ShaderMaterial:Material,Scene,Camera:Value,PlaneGeometry:Geometry,Mesh,DepthTexture:Value};
}
test('shaft pass reuses depth, is throttled, restores targets and frees resources',()=>{
 const T=mockThree(),pass=createSunShaftPass(T,2560,1600,{portable:true,maxSide:192}),depth={},light={x:.5,y:.5};
 let target={original:true},draws=0;const original=target;
 const renderer={getRenderTarget:()=>target,setRenderTarget:t=>target=t,render(s){draws++;assert.equal(s.children.length,1);assert.equal(s.children[0].material.uniforms.depth.value,depth);}};
 pass.render(renderer,depth,light,1000,'same');pass.render(renderer,depth,light,1050,'same');assert.equal(draws,1);assert.equal(target,original);
 pass.render(renderer,depth,light,1200,'same');assert.equal(draws,2);
 renderer.render=()=>{throw Error('GPU loss');};assert.throws(()=>pass.render(renderer,depth,light,1400,'same'));assert.equal(target,original);
 pass.dispose();
});
test('portable post pipeline uses six-sample quarter-size AO and a 1px unused GI target',()=>{
 const file=readFileSync(new URL('../editor/forma-photoreal-render-r88.js',import.meta.url),'utf8');
 const source=file.slice(file.indexOf('function makePipeline('),file.indexOf('// R238: bounded'));
 const c=viewportCapabilities(tab),budget=viewportPolicy(c,{tier:1}),T=mockThree();
 const ctx={GTAO:null};vm.createContext(ctx);vm.runInContext(source,ctx);
 const state=ctx.makePipeline(T,{}, {userData:{}},{projectionMatrixInverse:{clone:()=>({})},projectionMatrix:{elements:[1,0,0,0,0,1]},matrixWorld:{clone:()=>({})},near:.1,far:600},1000,600,true,'ssao',budget);
 assert.equal(state.aw,250);assert.equal(state.ah,150);assert.equal(state.aoMat.defines.AO_SAMPLES,6);
 assert.equal(state.giTarget.width,1);assert.equal(state.giTarget.height,1);
 assert.ok(state.mat.fragmentShader.includes('uniform vec3 sunShaftTint;\n'));
 assert.ok(!state.mat.fragmentShader.includes('sunShaftTint;\\n'));
});
