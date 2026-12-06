// R19.2: selective green albedo correction; no changes to authored materials.
const amount={value:0},depthAmount={value:0},contrastAmount={value:0};
const records=new WeakMap();
let lastRoot=null,lastScan=-Infinity,wasActive=false;
export function foliageGradeR192(root,active,{isPlant,terrain,turf,force=false,chroma=.28,depth=0,contrast=0}={}){
 amount.value=active?chroma:0;depthAmount.value=active?depth:0;contrastAmount.value=active?contrast:0;
 if(!active){wasActive=false;return;}
 if(!root)return;
 const now=performance.now();
 if(!force&&wasActive&&root===lastRoot&&now-lastScan<900)return;
 lastRoot=root;lastScan=now;wasActive=true;
 const plants=new Set(),protectedMats=new Set(),groundMats=new Set();
 function visit(node,eligible,building,ground=false){
  const key=node.userData?.key;
  if(typeof key==='string'){
   building=/^(house|building):/.test(key);
   eligible=!building&&!!isPlant?.(key);
  }
  if(node===terrain||node===turf||node.name==='forma-close-turf-detail'){eligible=true;ground=true;}
  if(node.isMesh){
   for(const m of Array.isArray(node.material)?node.material:[node.material]){
    if(!m)continue;
    const name=[node.name,m.name].join(' ');
    const lawn=building&&/\b(lawn|grass|turf)\b|газон|трава/i.test(name)&&!/roof|wall|facade|fascia|brick|paving|concrete|stone|window|column|canopy|fixture|frame|trim|кровл|фасад|кирпич|стен|окн/i.test(name);
    ((eligible&&!building)||lawn?plants:protectedMats).add(m);if(ground||lawn||/\b(lawn|grass|turf)\b/i.test(name))groundMats.add(m);
   }
  }
  for(const child of node.children||[])visit(child,eligible,building,ground);
 }
 visit(root,false,false);
 for(const m of protectedMats){const rec=records.get(m);if(rec)rec.allowed.value=0;}
 for(const m of plants){
  if(protectedMats.has(m)||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial))continue;
  let rec=records.get(m);
  if(rec){rec.allowed.value=1;rec.foreground.value=groundMats.has(m)?0:1;continue;}
  installGradeR194(m,{value:1},{value:groundMats.has(m)?0:1});
 }
}
// Reuse only the vegetation correction on temporary RAW materials.
export function copyFoliageGradeR194(source,target){const r=records.get(source);if(r&&r.allowed.value>0)installGradeR194(target,r.allowed,r.foreground);}
function installGradeR194(m,allowed,foreground){
  const prior=m.onBeforeCompile,key=m.customProgramCacheKey?.()||'';
  records.set(m,{allowed,foreground});
  m.onBeforeCompile=function(shader,renderer){
   prior?.call(this,shader,renderer);
   if(!shader.fragmentShader.includes('#include <alphamap_fragment>')||!shader.fragmentShader.includes('#include <common>'))return;
   shader.uniforms.formaFoliageGradeR192=amount;
   shader.uniforms.formaFoliageAllowedR192=allowed;shader.uniforms.formaFoliageContrastR194=contrastAmount;
   const canDepth=shader.vertexShader.includes('#include <project_vertex>')&&shader.vertexShader.includes('#include <common>');
   if(canDepth){shader.uniforms.formaDepthR193=depthAmount;shader.uniforms.formaForegroundR193=foreground;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying float vFormaDepthR193;').replace('#include <project_vertex>','#include <project_vertex>\nvFormaDepthR193=gl_Position.w;');}
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float formaFoliageGradeR192; uniform float formaFoliageAllowedR192; uniform float formaFoliageContrastR194;'+(canDepth?'\nvarying float vFormaDepthR193; uniform float formaDepthR193; uniform float formaForegroundR193;':'')).replace('#include <alphamap_fragment>',[
    'vec3 formaGreenRgbR192=diffuseColor.rgb;',
    'float formaGreenMaskR192=smoothstep(0.015,0.10,formaGreenRgbR192.g-formaGreenRgbR192.r)*smoothstep(0.015,0.12,formaGreenRgbR192.g-formaGreenRgbR192.b);',
    'float formaGreenYR192=dot(formaGreenRgbR192,vec3(0.2126,0.7152,0.0722));',
    'diffuseColor.rgb=mix(formaGreenRgbR192,vec3(formaGreenYR192),formaFoliageGradeR192*formaFoliageAllowedR192*formaGreenMaskR192);',
    (canDepth?'diffuseColor.rgb *= 1.0-formaDepthR193*formaForegroundR193*formaFoliageAllowedR192*(1.0-smoothstep(2.0,8.0,vFormaDepthR193));':''),
    '#include <alphamap_fragment>'
   ].join('\n'));
   if(shader.fragmentShader.includes('#include <opaque_fragment>'))shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
    'float formaLYR194=dot(outgoingLight,vec3(0.2126,0.7152,0.0722));',
    'float formaCompR194=formaLYR194/(1.0+0.65*max(0.0,formaLYR194-0.12));',
    'float formaAdjustedR194=mix(formaLYR194,formaCompR194,formaFoliageContrastR194*formaFoliageAllowedR192*formaGreenMaskR192);',
    'outgoingLight*=formaAdjustedR194/max(formaLYR194,0.0001);',
    '#include <opaque_fragment>'
   ].join('\n'));
  };
  m.customProgramCacheKey=()=>key+'|forma-cinematic-foliage-r194';m.needsUpdate=true;
}
