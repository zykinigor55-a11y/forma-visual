// R9: shared botanical lighting, no changes to source assets.
export function botanicalMaterial(T,m,id){
 if(!m?.isMeshStandardMaterial)return;
 const name=(m.name||'').toLowerCase(),wood=/bark|wood|rhizom|root|twig|branch|stem|culm|rachis/.test(name),flower=/flower|bristle|spike|inflores|seed|panicle/.test(name);
 m.roughness=wood?.97:.92;m.metalness=0;if('clearcoat'in m)m.clearcoat=0;if('specularIntensity'in m)m.specularIntensity=.24;m.envMapIntensity=.22;
 if(m.emissive)m.emissive.set(0x000000);if(m.normalScale)m.normalScale.multiplyScalar(wood?.9:.7);
 if(!wood&&!flower){m.roughnessMap=null;if(m.color){if(id==='pennisetum')m.color.multiply(new T.Color('#a8ba89'));else if(id==='boxwood')m.color.multiply(new T.Color('#d9dfce'));else if(id==='fern-original')m.color.multiply(new T.Color('#c8d5b3'));}if(id==='pennisetum'&&m.vertexColors)m.color.multiplyScalar(.88)}
 if(wood&&id==='fern-original'&&m.color)m.color.multiply(new T.Color('#b7b296'));
 if(flower&&id==='pennisetum'&&m.color)m.color.multiply(new T.Color('#d5c9a6'));
 if(!wood&&!flower){m.side=T.DoubleSide;const prior=m.onBeforeCompile,pk=m.customProgramCacheKey.bind(m);m.onBeforeCompile=function(shader,renderer){prior.call(this,shader,renderer);const chunk=T.ShaderChunk.lights_physical_pars_fragment,needle=/reflectedLight\.directDiffuse\s*\+=\s*irradiance\s*\*\s*BRDF_Lambert\(\s*material\.diffuseColor\s*\)\s*;/;if(chunk&&needle.test(chunk)&&shader.fragmentShader.includes('#include <lights_physical_pars_fragment>'))shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',chunk.replace(needle,x=>x+'\n reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(material.diffuseColor) * max(0., dot(-geometryNormal,directLight.direction)) * 0.22;'));};m.customProgramCacheKey=()=>pk()+'|forma-r9-leaf';}
 m.needsUpdate=true;
}
export function grassLight(T,m,clock){
 m.onBeforeCompile=shader=>{shader.uniforms.formaTime=clock;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform float formaTime;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec3 a=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float f=clamp(position.y,0.,1.); transformed.x+=sin(formaTime*1.4+a.x*.85+a.z*.37)*.10*f*f; transformed.z+=sin(formaTime*1.1+a.z*.7)*.08*f*f;\n#endif');shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n#ifdef USE_MAP\n diffuseColor.rgb*=mix(.78,1.04,smoothstep(0.,.9,vMapUv.y));\n#endif');};m.customProgramCacheKey=()=> 'forma-r9-grass';m.needsUpdate=true;
}
