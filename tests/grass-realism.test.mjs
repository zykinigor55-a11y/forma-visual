import test from 'node:test';
import assert from 'node:assert/strict';
import {createDenseLawn,lawnBladeBudget} from '../editor/forma-dense-lawn-r378.js';
class Value{lerp(){return this;}clone(){return new Value();}copy(){return this;}set(){return this;}multiplyScalar(){return this;}}
class Group{constructor(){this.children=[];this.userData={};}add(x){this.children.push(x);}}
let material;
const T={Group,MeshStandardMaterial:class{constructor(p){Object.assign(this,p);material=this;}dispose(){}},Color:Value,Object3D:Value,Vector3:Value,Quaternion:Value,ShaderChunk:{lights_physical_pars_fragment:'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );'}};
for(const quality of ['standard','high','ultra'])test('grass generator starts in '+quality,()=>{
 const root=createDenseLawn(T,{profile:{height:.1,width:.002,density:1e-8,variation:.2,palette:['#456234'],previewQualityR385:quality,microGrassR264:true,volumePreviewR231:true},focus:{x:0,z:0},mobile:true,low:true,terrainAt:()=>0,contains:()=>false});
 assert.equal(root.userData.bladeCount,0);
 const shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'#include <lights_physical_pars_fragment>\n#include <aomap_fragment>'};material.onBeforeCompile(shader);
 assert.ok(shader.fragmentShader.includes('formaBack*.22+formaForward*.04'));assert.ok(!shader.fragmentShader.includes('vec3(.96,1.0,.77)'));assert.ok(shader.fragmentShader.includes('mix(.84,1.,rootAO264)'));assert.ok(!shader.fragmentShader.includes('\\n'));
});
test('Ultra increases only the allowed density budget; recovery stays bounded',()=>{assert.ok(lawnBladeBudget('ultra').nearStep<lawnBladeBudget('standard').nearStep);assert.equal(lawnBladeBudget('ultra',true).nearStep,.96);assert.equal(lawnBladeBudget('ultra').widthScale,.64);});
