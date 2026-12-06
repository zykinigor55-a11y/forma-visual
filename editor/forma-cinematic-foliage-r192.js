// R19.2: selective green albedo correction; no changes to authored materials.
const amount={value:0};
const records=new WeakMap();
let lastRoot=null,lastScan=-Infinity,wasActive=false;
export function foliageGradeR192(root,active,{isPlant,terrain,turf,force=false}={}){
 amount.value=active?.28:0;
 if(!active){wasActive=false;return;}
 if(!root)return;
 const now=performance.now();
 if(!force&&wasActive&&root===lastRoot&&now-lastScan<900)return;
 lastRoot=root;lastScan=now;wasActive=true;
 const plants=new Set(),protectedMats=new Set();
 function visit(node,eligible,building){
  const key=node.userData?.key;
  if(typeof key==='string'){
   building=/^(house|building):/.test(key);
   eligible=!building&&!!isPlant?.(key);
  }
  if(node===terrain||node===turf||node.name==='forma-close-turf-detail')eligible=true;
  if(node.isMesh){
   for(const m of Array.isArray(node.material)?node.material:[node.material]){
    if(!m)continue;
    const name=[node.name,m.name].join(' ');
    const lawn=building&&/\b(lawn|grass|turf)\b|газон|трава/i.test(name)&&!/roof|wall|facade|fascia|brick|paving|concrete|stone|window|column|canopy|fixture|frame|trim|кровл|фасад|кирпич|стен|окн/i.test(name);
    ((eligible&&!building)||lawn?plants:protectedMats).add(m);
   }
  }
  for(const child of node.children||[])visit(child,eligible,building);
 }
 visit(root,false,false);
 for(const m of protectedMats){const rec=records.get(m);if(rec)rec.allowed.value=0;}
 for(const m of plants){
  if(protectedMats.has(m)||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial))continue;
  let rec=records.get(m);
  if(rec){rec.allowed.value=1;continue;}
  const allowed={value:1},prior=m.onBeforeCompile,key=m.customProgramCacheKey?.()||'';
  records.set(m,{allowed});
  m.onBeforeCompile=function(shader,renderer){
   prior?.call(this,shader,renderer);
   if(!shader.fragmentShader.includes('#include <alphamap_fragment>')||!shader.fragmentShader.includes('#include <common>'))return;
   shader.uniforms.formaFoliageGradeR192=amount;
   shader.uniforms.formaFoliageAllowedR192=allowed;
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float formaFoliageGradeR192; uniform float formaFoliageAllowedR192;').replace('#include <alphamap_fragment>',[
    'vec3 formaGreenRgbR192=diffuseColor.rgb;',
    'float formaGreenMaskR192=smoothstep(0.015,0.10,formaGreenRgbR192.g-formaGreenRgbR192.r)*smoothstep(0.015,0.12,formaGreenRgbR192.g-formaGreenRgbR192.b);',
    'float formaGreenYR192=dot(formaGreenRgbR192,vec3(0.2126,0.7152,0.0722));',
    'diffuseColor.rgb=mix(formaGreenRgbR192,vec3(formaGreenYR192),formaFoliageGradeR192*formaFoliageAllowedR192*formaGreenMaskR192);',
    '#include <alphamap_fragment>'
   ].join('\n'));
  };
  m.customProgramCacheKey=()=>key+'|forma-cinematic-foliage-r192';m.needsUpdate=true;
 }
}
