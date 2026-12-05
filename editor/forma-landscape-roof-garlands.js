/* FORMA VISUAL — architectural roof-line garlands, metres.
 * The fixture is a decoration attached to existing roof fascia/soffit.
 * Default OFF. No house positions, footprint, windows or roof geometry change.
 */
export const ROOF_GARLAND_DEFAULTS=Object.freeze({
 enabled:false,type:'retro',temperature:'warm',brightness:65,placement:'front'
});
const clamp=(value,min,max,otherwise)=>Number.isFinite(Number(value))
 ?Math.max(min,Math.min(max,Math.round(Number(value)))):otherwise;
export function normalizeRoofGarland(raw){
 const g=raw&&typeof raw==='object'?raw:{};
 return {
  enabled:g.enabled===true,
  type:['retro','led','icicle'].includes(g.type)?g.type:'retro',
  temperature:['warm','cool'].includes(g.temperature)?g.temperature:'warm',
  brightness:clamp(g.brightness,0,400,65),
  placement:['front','perimeter'].includes(g.placement)?g.placement:'front'
 };
}
export function garlandLayout({width=8,depth=8,height=3,rise=2,overhang=.36,style='barn',roof='gable',placement='front'}={}){
 const w=Math.max(2,Number(width)||8),d=Math.max(2,Number(depth)||8);
 const over=Math.max(.1,Math.min(1.5,Number(overhang)||.36));
 const front=d*.5+over+.022,back=-front,half=w*.5+over+.006;
 const isA=style==='alpha'||style==='aframe';
 const eave=isA?style==='alpha'?.65:Number(height)||.65:Number(height)||3;
 const peak=isA?Math.max(4.2,Math.min(8,Number(rise)||w*.79)):
  Math.max(.5,Math.min(4,Number(rise)||w*.22));
 const paths=[];
 // Foremost sloping trim of A-frame/gable, following existing fascia.
 if(roof==='gable'||isA){
  paths.push([[-half,eave-.10,front],[0,eave+peak-.13,front],[half,eave-.10,front]]);
  if(placement==='perimeter'){
   paths.push([[-half,eave-.10,back],[0,eave+peak-.13,back],[half,eave-.10,back]]);
   paths.push([[-half,eave-.12,front],[-half,eave-.12,back]]);
   paths.push([[half,eave-.12,front],[half,eave-.12,back]]);
  }
 }else{
  const y=eave+(roof==='flat'?.43:-.10);
  paths.push([[-half,y,front],[half,y,front]]);
  if(placement==='perimeter'){
   paths.push([[-half,y,back],[half,y,back]]);
   paths.push([[-half,y,front],[-half,y,back]]);
   paths.push([[half,y,front],[half,y,back]]);
  }
 }
 return paths;
}
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
function sampledSegments(paths,spacing,cap){
 const samples=[],segments=[],normals=[],cableSpans=[];
 for(const path of paths){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],length=distance(a,b);
   const steps=Math.max(1,Math.round(length/spacing));
   segments.push([a,b]);
   const sideRun=Math.abs(b[2]-a[2])>Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);
   const normal=sideRun?[Math.sign(a[0])||1,0,0]:[0,0,Math.sign(a[2])||1];
   for(let j=0;j<steps;j++){
    const at=t=>a.map((v,k)=>v+(b[k]-v)*t);
    cableSpans.push([at(j/steps),at((j+1)/steps)]);
   }
   for(let j=0;j<=steps;j++){
    if(samples.length>=cap)break;
    // avoid duplicating the corner fixture between adjacent slopes
    if(i>1&&j===0)continue;
    const t=j/steps;
    samples.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);
    normals.push(normal);
   }
  }
 }
 return {samples,segments,normals,cableSpans};
}
export function addRoofGarland(T,building,{width,depth,eave,roof='gable',style='barn',rise=2,overhang=.36,night=false}={}){
 const cfg=normalizeRoofGarland(building?.garland);
 if(!cfg.enabled)return null;
 const group=new T.Group();group.name='forma-roof-garland';
 group.userData.architecturePart='architectural-roof-string-lights';
 group.userData.garland={...cfg};
 const isLit=night&&cfg.brightness>0;
 const hue=cfg.temperature==='cool'?'#D7EEFF':'#FFAD3F';
 const pitch=cfg.type==='retro'?.63:cfg.type==='icicle'?.32:.24;
 const paths=garlandLayout({width,depth,height:eave,rise,overhang,roof,style,placement:cfg.placement});
 const {samples,normals,cableSpans}=sampledSegments(paths,pitch,340);
 if(!samples.length)return null;
 // R398: physical cable and mount hardware; preserve all bulb/light transforms.
 const wireMat=new T.MeshStandardMaterial({color:'#292B2A',metalness:.05,roughness:.86});
 const hardwareMat=new T.MeshStandardMaterial({color:'#252729',metalness:.38,roughness:.64});
 const cablePieces=[];
 const addCable=(a,b,radius)=>{if(distance(a,b)>.0001)cablePieces.push({a,b,radius});};
 const retroCable=cfg.type==='retro';
 const cableRadius=retroCable?.0045:.0028;
 for(const [a,b] of cableSpans){
  // Small sag between actual clips, not a long unsupported span.
  const sag=Math.min(.012,distance(a,b)*.022);
  let last=a;
  for(let j=1;j<=4;j++){
   const t=j/4,p=a.map((v,k)=>v+(b[k]-v)*t);
   p[1]-=4*sag*t*(1-t);
   addCable(last,p,cableRadius);last=p;
  }
 }
 const socketGeometry=new T.CylinderGeometry(cfg.type==='retro'?.028:.011,cfg.type==='retro'?.028:.011,
  cfg.type==='retro'?.065:.032,7);
 const socketMat=new T.MeshStandardMaterial({color:'#292B2A',metalness:.25,roughness:.65});
 const socket= new T.InstancedMesh(socketGeometry,socketMat,samples.length);
 const dummy=new T.Object3D();
 const maxDrop=cfg.type==='retro'?.15:.055;
 const socketHeight=retroCable?.065:.032;
 const mountGeo=new T.BoxGeometry(1,1,1);
 const mounts=new T.InstancedMesh(mountGeo,hardwareMat,samples.length);
 mounts.name='roof-garland-fascia-clips';
 const glandGeo=new T.CylinderGeometry(1,1,1,8);
 const glands=new T.InstancedMesh(glandGeo,wireMat,samples.length);
 glands.name='roof-garland-socket-strain-relief';
 const strapGeo=new T.BoxGeometry(1,1,1);
 const straps=new T.InstancedMesh(strapGeo,hardwareMat,samples.length);
 straps.name='roof-garland-cable-retaining-straps';
 for(let i=0;i<samples.length;i++){
  const p=samples[i],n=normals[i],socketY=p[1]-maxDrop*.4;
  dummy.position.set(p[0],socketY,p[2]);
  dummy.scale.set(1,1,1);dummy.updateMatrix();socket.setMatrixAt(i,dummy.matrix);
  // On Alpha the closed roof cassette face lies 22 mm behind the front
  // cable (6 mm behind side runs). A small clip bridges to the solid face.
  const reach=n[2]!==0?.022:.006,clipDepth=reach+.014;
  const clipWidth=retroCable?.032:.021;
  dummy.position.set(p[0]-n[0]*reach*.5,p[1],p[2]-n[2]*reach*.5);
  dummy.scale.set(n[0]?clipDepth:clipWidth,.026,n[2]?clipDepth:clipWidth);
  dummy.updateMatrix();mounts.setMatrixAt(i,dummy.matrix);
  dummy.position.set(p[0]+n[0]*.003,p[1],p[2]+n[2]*.003);
  dummy.scale.set(n[0]?.012:clipWidth*.66,.018,n[2]?.012:clipWidth*.66);
  dummy.updateMatrix();straps.setMatrixAt(i,dummy.matrix);
  const top=socketY+socketHeight*.5,gl=retroCable?.012:.005;
  dummy.position.set(p[0],top+gl*.35,p[2]);
  dummy.scale.set(retroCable?.009:.005,gl,retroCable?.009:.005);
  dummy.updateMatrix();glands.setMatrixAt(i,dummy.matrix);
  // Drop ends at the cable gland, never passes through socket or glass.
  addCable(p,[p[0],top+gl*.65,p[2]],cableRadius);
 }
 socket.name='roof-garland-weatherproof-sockets';
 for(const m of [socket,mounts,glands,straps]){m.instanceMatrix.needsUpdate=true;group.add(m);}
 dummy.scale.set(1,1,1);
 const bulbs=[];
 if(cfg.type==='icicle'){
  // Individual short curtains suspended from the *existing* roof trim.
  // Staggered but deterministic: no animation needed to read as "дождик".
  samples.forEach((p,i)=>{
   const drop=.19+((i*7)%6)*.09,counts=2+((i*5)%3);
   addCable([p[0],p[1]-.04,p[2]],[p[0],p[1]-drop,p[2]],cableRadius*.8);
   for(let j=1;j<=counts;j++)bulbs.push([p[0],p[1]-.04-drop*j/(counts+1),p[2]]);
  });
 }else samples.forEach(p=>bulbs.push([p[0],p[1]-maxDrop,p[2]]));
 const cableGeo=new T.CylinderGeometry(1,1,1,6);
 const cables=new T.InstancedMesh(cableGeo,wireMat,cablePieces.length);
 const up=new T.Vector3(0,1,0),direction=new T.Vector3();
 for(let i=0;i<cablePieces.length;i++){
  const {a,b,radius}=cablePieces[i];
  direction.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const len=direction.length();
  dummy.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
  dummy.quaternion.setFromUnitVectors(up,direction.normalize());
  dummy.scale.set(radius,len+.001,radius);dummy.updateMatrix();
  cables.setMatrixAt(i,dummy.matrix);
 }
 cables.instanceMatrix.needsUpdate=true;cables.name='garland-attached-cables';group.add(cables);
 dummy.quaternion.identity();dummy.scale.set(1,1,1);
 const retro=cfg.type==='retro';
 const bulbRadius=retro?.058:cfg.type==='icicle'?.014:.023;
 const bulbGeo=retro?new T.SphereGeometry(bulbRadius,8,6):new T.IcosahedronGeometry(bulbRadius,0);
 const bulbMat=new T.MeshStandardMaterial({
  color:isLit?hue:'#B8AD96',metalness:0,roughness:retro?.23:.4,
  emissive:hue,emissiveIntensity:isLit?(.20+2.25*(cfg.brightness<=100?Math.pow(cfg.brightness/100,1.25):cfg.brightness/100)):0
 });
 const instances=new T.InstancedMesh(bulbGeo,bulbMat,bulbs.length);
 for(let i=0;i<bulbs.length;i++){
  dummy.position.set(...bulbs[i]);
  dummy.scale.set(1,retro?1.25:1,1);
  dummy.updateMatrix();instances.setMatrixAt(i,dummy.matrix);
 }
 instances.instanceMatrix.needsUpdate=true;
 instances.name='roof-garland-'+cfg.type+'-'+cfg.temperature;
 group.add(instances);
 if(isLit){
  const haloGeo=new T.PlaneGeometry(1,1),haloMat=new T.ShaderMaterial({uniforms:{hue:{value:new T.Color(hue)},strength:{value:Math.min(.78,.24+cfg.brightness/400*.54)}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,vertexShader:`varying vec2 vUv;void main(){vUv=uv;vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 vUv;uniform vec3 hue;uniform float strength;void main(){float r=length(vUv-.5)*2.;float a=exp(-r*r*7.)*(1.-smoothstep(.65,1.,r))*strength;gl_FragColor=vec4(hue,a);\n#include <colorspace_fragment>\n}`});
  const halos=new T.InstancedMesh(haloGeo,haloMat,bulbs.length);for(let i=0;i<bulbs.length;i++){dummy.position.set(...bulbs[i]);dummy.scale.setScalar(retro?.43:.23);dummy.updateMatrix();halos.setMatrixAt(i,dummy.matrix);}halos.instanceMatrix.needsUpdate=true;halos.frustumCulled=false;halos.raycast=()=>{};halos.renderOrder=8;group.add(halos);
 }
 // Only two tiny unshadowed light sources even when dozens of bulbs are rendered.
 // On phones this avoids dozens of dynamic punctual lights and GPU stalls.
 if(isLit&&typeof T.PointLight==='function'){
  const count=Math.min(2,paths.length);
  for(let i=0;i<count;i++){
   const span=paths[i],a=span[0],b=span[Math.floor(span.length/2)];
   const lamp=new T.PointLight(hue,.4+2.8*(cfg.brightness<=100?Math.pow(cfg.brightness/100,1.3):cfg.brightness/100),Math.min(5,Math.max(2,width*.35)),2);
   lamp.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5-.28,(a[2]+b[2])*.5);
   lamp.castShadow=false;lamp.userData.architecturePart='roof-trim-garland-light';group.add(lamp);
  }
 }
 return group;
}
export function roofGarlandPhotoContract(building){
 const g=normalizeRoofGarland(building?.garland);
 if(!g.enabled)return 'ROOF GARLAND: None on this building. Do not add fairy lights or hanging strings to this roof.';
 const placement=g.placement==='front'?'Front gable / front eave ONLY; on an A-frame follow BOTH existing sloped front fascia edges exactly.':'Follow the existing front and rear gables and side eaves around the perimeter exactly, only where visible.';
 const type=g.type==='retro'?
 'RETRO FESTOON STRING LIGHTS, NOT micro LEDs: Individual clear glass, slightly vertically elongated globe / vintage Edison filament bulbs, each approximately 11.6 cm in diameter and 14.5 cm tall, with visible dark cylindrical sockets about 5.6 cm wide and 6.5 cm high. Each bulb hangs vertically under the black/dark weatherproof cable, centre about 15 cm below the cable; nominal spacing 63 cm along the fascia. Preserve the visible count, spacing and attachment positions of the actual source bulbs. Render real clear glass envelope, a distinct luminous filament inside, socket, cable, subtle glass reflections and tiny local halo. At distance retain visibly separate bulb silhouettes as far as resolution permits, not featureless glowing dots. Do not replace with tiny fairy lights, a continuous LED strip, embedded spotlights, bare light points or giant lanterns.':
 g.type==='icicle'?
 'ICICLE / LIGHT RAIN: Dark main cable with separate short hanging vertical strands at nominal 32 cm spacing; variable strand lengths approximately 19–64 cm, each carrying 2–4 individual small LED points about 2.8 cm in diameter. Keep the exact source strand layout and count, no uniform curtain, no large retro bulbs or continuous luminous strip.':
 'MICRO LED STRING: Single dark fine cable following fascia, small distinct LED bulbs about 4.6 cm in diameter at nominal 24 cm spacing; centre about 5.5 cm below cable. Keep source count and spacing; no large Edison bulbs, icicle curtains or continuous luminous tape.';
 const color=g.temperature==='warm'?(g.type==='retro'?'Warm amber incandescent-style appearance, approximately 2200–2400 K.':'Warm white appearance, not cool blue.'):'Cool white appearance, not amber; retain the selected cool hue.';
 return 'R284 ROOF GARLAND FIXTURE IDENTITY — HARD LOCK: '+placement+' '+type+' '+color+
 ' Authored relative brightness '+g.brightness+'%. '+(g.brightness===0?'Bulbs are off; retain glass, sockets and cable with no glow. ':'Match the visible source on/off state and exposure; prevent clipping and excessive bloom from obscuring bulb shape. ')+
 ' MECHANICAL ATTACHMENT HARD LOCK: the dark main cable is fixed to the existing solid roof fascia / closed verge cassette by discrete small weatherproof clips, with only a slight natural sag between adjacent clips. Each visible socket has a short cable drop entering its upper strain-relief gland; the glass envelope seats in the lower socket. Every visible cable must be continuous to the actual roof-mounted main cable; no unexplained cable disappearing into empty space, unattached socket, giant pendant or unsupported hanging lamp. If the attachment falls outside the authored camera crop, do not reframe or invent a support. Preserve actual roof structure, silhouette, windows and all fixture locations. No additional or detached light fixtures. Physical dimensions and spacing describe the existing model, not permission to resize or add fixtures. This fixture-specific identity takes priority over any generic lighting or glow instruction.';
}
