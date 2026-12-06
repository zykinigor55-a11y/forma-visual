// R9.3: harmonize foliage albedo in linear RGB, preserving luminance detail and non-green colors.
const tuned=new WeakSet();
export function balanceGreen(T,m,{card=false,round=false,grass=false}={}){
 if(!m?.isMeshStandardMaterial||tuned.has(m))return;m.roughness=.94;m.metalness=0;
 if('clearcoat'in m)m.clearcoat=0;if('specularIntensity'in m)m.specularIntensity=.22;
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey(),blend=card?.72:grass?.47:.48;
 m.onBeforeCompile=function(shader,renderer){prior.call(this,shader,renderer);
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
 'vec3 formaLeaf=diffuseColor.rgb; float formaY=dot(formaLeaf,vec3(.2126,.7152,.0722)); float formaMask=smoothstep(.008,.065,formaLeaf.g-max(formaLeaf.r,formaLeaf.b)*.95); vec3 formaNeutral=formaY*vec3(.84,1.085,.66); float formaBlend='+blend.toFixed(2)+'*formaMask; diffuseColor.rgb=mix(formaLeaf,formaNeutral,formaBlend);'+(card?' diffuseColor.rgb*=mix(1.,.87,formaMask);':''));
 if(round)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n#ifdef USE_MAP\n vec2 formaUV=(vMapUv-.5)*2.; vec3 formaN=normalize(vec3(formaUV.x*.82,formaUV.y*.82,sqrt(max(.06,1.-dot(formaUV,formaUV)*.70)))); normal=normalize(mix(normal,formaN,.76));\n#endif');
 };m.customProgramCacheKey=()=>key+'|forma93-'+Number(card)+Number(round)+Number(grass);m.needsUpdate=true;tuned.add(m);
}
export function litCard(T,tex,round=false){
 const m=new T.MeshStandardMaterial({map:tex,color:'#d6ddcf',alphaTest:round?.28:.34,side:T.DoubleSide,roughness:.98,metalness:0,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.035});
 balanceGreen(T,m,{card:true,round});return m;
}
export function foliagePart(m){return /leaf|foliage|pinnule|lamina|blade|spray/i.test((m.name||'')+' '+(m.map?.name||''))||(!/bark|wood|rhizom|root|twig|branch|stem|culm|rachis|flower|bristle|spike|inflores|seed|panicle/i.test(m.name||'')&&m.vertexColors&&m.side===2);}
