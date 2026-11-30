import test from 'node:test';
import assert from 'node:assert/strict';
import {microSample,surfaceDetailProfile,installSurfaceDetail} from '../editor/forma-material-detail-v1.js';
import {stepIdleReflection,canCaptureIdleReflection} from '../editor/forma-idle-reflection-v1.js';
import {createMaterialLab,MATERIAL_LAB_ID} from '../editor/forma-material-lab-v1.js';
import {calibrateScenePBR} from '../editor/forma-pbr-engine-r70.js';
const T={DataTexture:class{constructor(data,width,height){Object.assign(this,{data,width,height});}},Vector4:class{constructor(...v){this.v=v;}},NoColorSpace:'linear',ShaderChunk:{lights_fragment_begin:'#if ( NUM_DIR_LIGHTS > 0 )\nRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n#endif'}};
const mat=(name,extra={})=>({name,isMeshStandardMaterial:true,roughness:.8,metalness:0,envMapIntensity:1,userData:{},...extra});
test('micro texture is deterministic, bounded and periodic at tile seams',()=>{
 for(const kind of ['wood','bark','mineral'])for(let i=0;i<40;i++){
  const u=i/39,v=(i*7%40)/40,a=microSample(kind,u,v);
  assert.deepEqual(a,microSample(kind,u,v));assert.ok(a.every(x=>x>=0&&x<=1));
  microSample(kind,0,v).forEach((x,k)=>assert.ok(Math.abs(x-microSample(kind,1,v)[k])<1e-10));
  microSample(kind,u,0).forEach((x,k)=>assert.ok(Math.abs(x-microSample(kind,u,1)[k])<1e-10));
 }
});
test('portable detail bounds texture memory and skips optical/leaf materials',()=>{
 for(const role of ['wood','bark','mineral','ground']){const p=surfaceDetailProfile(role,{portable:true});assert.equal(p.size,128);assert.ok(p.height<=.00022);}
 for(const role of ['glass','water','leaf','needle','metal','surface'])assert.equal(surfaceDetailProfile(role),null);
});
test('detail hook chains authored shaders and retains maps, albedo and shared texture',()=>{
 let chained=0;const color={},map={},normalMap={},roughnessMap={},m=mat('concrete',{color,map,normalMap,roughnessMap,onBeforeCompile:s=>{chained++;s.uniforms.authored={value:1};},customProgramCacheKey:()=> 'authored'});
 assert.ok(installSurfaceDetail(T,{},m,'mineral',{portable:true}));assert.equal(installSurfaceDetail(T,{},m,'mineral'),false);
 const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <roughnessmap_fragment>\n#include <normal_fragment_maps>'};m.onBeforeCompile(shader);
 assert.equal(chained,1);assert.equal(m.color,color);assert.equal(m.map,map);assert.equal(m.normalMap,normalMap);assert.equal(m.roughnessMap,roughnessMap);
 assert.ok(m.customProgramCacheKey().startsWith('authored|'));assert.ok(!shader.fragmentShader.includes('diffuseColor'));
 assert.ok(shader.fragmentShader.indexOf('vec2 formaMicroHR')<shader.fragmentShader.indexOf('float formaMicroH'));
 assert.equal((shader.fragmentShader.match(/texture2D\(/g)||[]).length,1);assert.ok(!shader.fragmentShader.includes('\\n'));
 const n=mat('stone');installSurfaceDetail(T,{},n,'mineral',{portable:true});const next={uniforms:{},vertexShader:'',fragmentShader:''};n.onBeforeCompile(next);assert.equal(next.uniforms.formaMicroTex.value,shader.uniforms.formaMicroTex.value);
});
test('PBR calibration preserves alpha, colour and authored foliage transmission',()=>{
 const color={},leaf=mat('leaf',{color,alphaTest:.4,opacity:.73,userData:{formaAuthoredTransmissionR232:true}}),glass=mat('glass',{color,isMeshPhysicalMaterial:true,transparent:true,roughness:.01,envMapIntensity:2}),water=mat('water',{isMeshPhysicalMaterial:true}),wood=mat('timber',{metalness:.4});
 const root={children:[leaf,glass,water,wood].map(material=>({isMesh:true,name:material.name,userData:{},material,children:[]}))};
 const stats=calibrateScenePBR(T,root,{physicalDetail:true,portable:true});
 assert.equal(leaf.color,color);assert.equal(leaf.alphaTest,.4);assert.equal(leaf.opacity,.73);assert.equal(leaf.userData.formaThinTransmissionR63,undefined);
 assert.equal(glass.color,color);assert.equal(glass.envMapIntensity,1.1);assert.equal(glass.ior,1.5);assert.equal(water.ior,1.333);assert.equal(wood.metalness,0);assert.equal(stats.microSurfaces,1);
});
test('reflection captures one face per idle step and completes only at six',()=>{
 const job={face:0},faces=[];let clock=0;
 for(let i=0;i<6;i++){
  const result=stepIdleReflection(job,{now:i*350,portable:true},f=>faces.push(f),()=>clock++);
  assert.equal(result,i===5?'complete':'pending');
  assert.equal(stepIdleReflection(job,{now:i*350+10,portable:true},()=>assert.fail('cadence'),()=>clock++),'waiting');
 }
 assert.deepEqual(faces,[0,1,2,3,4,5]);
});
test('reflection aborts on expensive work or renderer failure',()=>{
 let clock=0;const job={face:0};assert.equal(stepIdleReflection(job,{now:0,portable:true},()=>{},()=>{clock+=13;return clock;}),'aborted');assert.equal(job.face,0);
 assert.equal(stepIdleReflection({face:0},{now:0},()=>{throw Error('lost');}),'aborted');
 assert.equal(stepIdleReflection({face:0},{now:0,ready:false},()=>assert.fail()),'waiting');
});
test('portable reflections require measured headroom and idle high quality',()=>{
 const good={portable:true,tier:2,cpuMs:5,gpuMs:5,plants:3};assert.equal(canCaptureIdleReflection(good),true);
 for(const change of [{tier:1},{gpuMs:null},{gpuMs:11},{cpuMs:11},{plants:13},{moving:true},{hidden:true}])assert.equal(canCaptureIdleReflection({...good,...change}),false);
});
test('material lab clones input and uses its own project identity',()=>{
 const fresh={house:{x:3},atmosphere:{time:'night'},objects:[]},before=structuredClone(fresh),lab=createMaterialLab(fresh);
 assert.deepEqual(fresh,before);assert.equal(lab.project.objects.length,3);assert.equal(lab.extras[0].type,'lake');assert.ok(MATERIAL_LAB_ID.includes('material-light-lab'));assert.equal(lab.project.atmosphere.time,'day');
});
