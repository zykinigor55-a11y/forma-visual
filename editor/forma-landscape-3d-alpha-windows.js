import {alphaOpeningPlanes,ALFA_OPENING_DETAIL} from './forma-landscape-3d-alpha-openings.js?v=alpha-wall-240-v1-20261122';
import {normalizeNightInterior,interiorLightColor,interiorLightLevels} from './forma-landscape-3d-night-interior.js?v=R273';
/* FORMA / ALFA: transparent architectural window assembly.
 * Architectural visualization only, not manufacturer shop drawings.
 * Units: metres; facade front is local +Z.
 * Front-facing insulated glazing and slim charcoal aluminium sections,
 * plus a restrained visible interior so panes do not look like solid blue panels.
 */
function finish(T,color,roughness=.6,metalness=0){
 return new T.MeshStandardMaterial({color,roughness,metalness});
}
function addBox(T,g,size,at,mat,part){
 const m=new T.Mesh(new T.BoxGeometry(...size),mat);
 m.position.set(...at);
 // Glass layers must NEVER cast opaque GPU shadow-map silhouettes over
 // the room behind them; three.js transparent PBR panes are visual only.
 m.castShadow=!(/glass|pane|glaz/i.test(String(part)));
 m.receiveShadow=true;m.userData.architecturePart=part;g.add(m);return m;
}
function addBeam(T,g,a,b,profile,mat,part){
 const from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from);
 const m=addBox(T,g,[profile,profile,delta.length()],
  [(from.x+to.x)/2,(from.y+to.y)/2,(from.z+to.z)/2],mat,part);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),delta.normalize());
 return m;
}
function addTriangle(T,g,x,yTop,yBase,z,mat,part){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([
  -x,yBase,z,x,yBase,z,0,yTop,z
 ],3));
 geometry.computeVertexNormals();
 const m=new T.Mesh(geometry,mat);m.castShadow=false;m.receiveShadow=false;
 m.userData.architecturePart=part;g.add(m);return m;
}
function glassMaterial(T,{night=false,inner=false,interior=null}={}){
 const cfg=normalizeNightInterior(interior),levels=interiorLightLevels(cfg);
 const lit=night&&levels.enabled,
  visible=lit&&cfg.visibility!=='off',
  clarity=cfg.visibility==='full'?1:cfg.visibility==='partial'?.55:0;
 // Source geometry, glazed area, two pane depths and 140mm installation
 // are untouched. Only authored translucency and indoor light change.
 const baseOpacity=inner?.12:night?.59:.39;
 const opacity=visible?(inner?.10:Math.max(.15,.54-.22*clarity-levels.glassClarity)):
  night?(inner?.22:.81):baseOpacity;
 const temp=interiorLightColor(cfg.temperature);
 const m=new T.MeshPhysicalMaterial({
  color:inner?'#A1A7A5':night?'#555C5E':'#8A9393',
  roughness:inner?.075:.055,metalness:0,
  transparent:true,opacity,depthWrite:false,side:T.DoubleSide,ior:1.52,
  clearcoat:.76,clearcoatRoughness:.055,envMapIntensity:inner?.40:1.38,
  emissive:temp,
  emissiveIntensity:visible?levels.windowEmission*(inner?.12:.45):0
 });
 m.userData.alphaSmokedGlass={
  tinted:true,tint:'graphite-smoke',isInnerLeaf:inner,
  privacyTint:true,nightInteriorVisibility:visible?cfg.visibility:'off'
 };
 return m;
}
// R274: aperture-local polygon clipping. Frame face width and depth are
// independent, and every individual glass unit terminates inside its profile.
function clipAlpha(poly,axis,limit,keepGreater){
 const out=[];
 if(!poly.length)return out;
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];
  const da=(a[axis]-limit)*(keepGreater?1:-1);
  const db=(b[axis]-limit)*(keepGreater?1:-1);
  if(da>=-1e-9)out.push(a);
  if((da< -1e-9&&db>=-1e-9)||(da>=-1e-9&&db< -1e-9)){
   const t=(limit-a[axis])/(b[axis]-a[axis]);
   out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
  }
 }
 return out.filter((p,i)=>!i||Math.hypot(p[0]-out[i-1][0],p[1]-out[i-1][1])>1e-7);
}
function alphaCell(poly,x0,x1,y0,y1){
 let p=poly;
 for(const [a,v,k] of [[0,x0,true],[0,x1,false],[1,y0,true],[1,y1,false]]){
  if(Number.isFinite(v))p=clipAlpha(p,a,v,k);
 }
 return p;
}
function alphaPolygonArea(p){
 return Math.abs(p.reduce((a,v,i)=>{const q=p[(i+1)%p.length];return a+v[0]*q[1]-v[1]*q[0]},0))*.5;
}
function alphaShape(T,p,hole=null){
 const s=new T.Shape();s.moveTo(...p[0]);for(const v of p.slice(1))s.lineTo(...v);s.closePath();
 if(hole&&hole.length>=3){const h=new T.Path();const a=[...hole].reverse();h.moveTo(...a[0]);for(const v of a.slice(1))h.lineTo(...v);h.closePath();s.holes.push(h);}
 return s;
}
function alphaPanel(T,g,p,z,depth,mat,part,hole=null){
 if(p.length<3||alphaPolygonArea(p)<1e-6)return null;
 const shape=alphaShape(T,p,hole);
 const geo=depth>0?new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1,curveSegments:1}):new T.ShapeGeometry(shape,1);
 const m=new T.Mesh(geo,mat);m.position.z=z;m.castShadow=!(/glass|pane|gasket/.test(part));m.receiveShadow=m.castShadow;
 m.userData.architecturePart=part;g.add(m);return m;
}
function alphaInsetTriangle(G,base,top,m){
 const H=top-base,diag=Math.hypot(G,H),yb=base+m,yt=top-m*diag/G;
 const xb=G*(top-yb)/H-m*diag/H;
 return xb>0&&yt>yb?[[-xb,yb],[xb,yb],[0,yt]]:[];
}

export function addAlphaGlazedFacade(T,g,{
 w,d,eave,rise,half,front,glassBase,top,glassHalf,doorTop,doorW,night=false,interior=null
}){
 const planes=alphaOpeningPlanes(front),{zOuter,zInner,zFrameFront,zFrameBack,
  zGlassOuter,zGlassInner}=planes;
 const thickness=ALFA_OPENING_DETAIL.frameDepth;
 // ALL profiles, seals, glazing, tracks and handles use the same cassette.
 // The old front + 0.0xx offsets made the window appear glued ON the facade.
 const zFrameCenter=(zFrameFront+zFrameBack)*.5;
 const frame=finish(T,'#252D30',.37,.22),
  sash=finish(T,'#30383B',.42,.15),
  seal=finish(T,'#171D1F',.96,.02),
  spacer=finish(T,'#4A504D',.58,.18),
  wood=finish(T,'#82705D',.79,.01),
  trackMat=finish(T,'#636965',.48,.31);
 const outerGlass=glassMaterial(T,{night,interior}),
  innerGlass=glassMaterial(T,{night,inner:true,interior});
 const doorBottom=.49,doorHeight=doorTop-doorBottom,
  midY=(doorBottom+doorTop)*.5,leafW=doorW/4,doorHalf=doorW*.5;
 // Independent insulated glass units, bounded by full-depth aluminium
 // extrusions. All profiles stay inside the actual facade aperture.
 const height=top-glassBase,face=Math.min(.069,glassHalf*.15,height*.10);
 const mullion=face*.82,transom=face*.80,gasket=Math.min(.009,face*.16);
 const outer=[[-glassHalf,glassBase],[glassHalf,glassBase],[0,top]];
 const inner=alphaInsetTriangle(glassHalf,glassBase,top,face);
 const paneBoundary=alphaInsetTriangle(glassHalf,glassBase,top,face+gasket);
 const zBack=zFrameBack;
 if(inner.length&&paneBoundary.length){
  alphaPanel(T,g,outer,zBack,thickness,frame,'alpha-gable-mitred-perimeter',inner);
  const sideX=Math.min(doorW*.25,glassHalf*.51);
  const xs=[-Infinity,-sideX,0,sideX,Infinity];
  const ys=[-Infinity,glassBase+height*.35,glassBase+height*.67,Infinity];
  for(const x of xs.slice(1,-1)){
   const p=alphaCell(inner,x-mullion/2,x+mullion/2,-Infinity,Infinity);
   alphaPanel(T,g,p,zBack,thickness,frame,'alpha-gable-clipped-vertical-mullion');
  }
  for(const y of ys.slice(1,-1))for(let i=0;i<xs.length-1;i++){
   const p=alphaCell(inner,xs[i]+mullion/2,xs[i+1]-mullion/2,y-transom/2,y+transom/2);
   alphaPanel(T,g,p,zBack,thickness,frame,'alpha-gable-segmented-horizontal-transom');
  }
  let units=0;
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
   const cell=alphaCell(inner,xs[i]+mullion/2,xs[i+1]-mullion/2,ys[j]+transom/2,ys[j+1]-transom/2);
   const p=alphaCell(paneBoundary,xs[i]+mullion/2+gasket,xs[i+1]-mullion/2-gasket,ys[j]+transom/2+gasket,ys[j+1]-transom/2-gasket);
   if(p.length<3||alphaPolygonArea(p)<.00025)continue;
   alphaPanel(T,g,cell,zFrameFront-.014,.012,seal,'alpha-gable-unit-perimeter-gasket',p);
   alphaPanel(T,g,p,zGlassInner,0,innerGlass,'alpha-gable-individual-glass-inner');
   alphaPanel(T,g,p,zGlassOuter,0,outerGlass,'alpha-gable-individual-glass-outer');
   units++;
  }
  g.userData.alphaGableUnits=units;
 }
 // Exposed structural rafters stay behind the inner wall.
 for(const side of [-1,1]){
  addBeam(T,g,[side*glassHalf,glassBase,zInner-.08],[0,top,zInner-.08],.106,wood,'alpha-interior-glazed-rafter');
 }
 // Sliding aperture's opening remains exactly the same; the actual window
 // frame lives INSIDE the 240mm-thick wall, not on the exterior.
 addBox(T,g,[doorW+.075,.081,thickness],
  [0,doorTop-.017,zFrameCenter],frame,'alpha-sliding-head-profile');
 addBox(T,g,[doorW+.075,.068,thickness],
  [0,doorBottom+.018,zFrameCenter],frame,'alpha-sliding-thermal-threshold');
 for(const x of [-doorHalf+.035,doorHalf-.035]){
  addBox(T,g,[.069,doorHeight-.05,thickness],
   [x,midY,zFrameCenter],frame,'alpha-sliding-exterior-jamb');
  addBox(T,g,[.013,doorHeight-.10,.011],
   [x,midY,zFrameFront-.009],seal,'alpha-sliding-jamb-gasket');
 }
 // Four independently framed insulating units; the centre two have a
 // separate recessed track. Frame faces meet at the meeting stiles.
 for(let i=0;i<4;i++){
  const x=-doorHalf+(i+.5)*leafW,atY=midY;
  const leafFace=Math.min(.045,leafW*.12);
  const leafHeight=doorHeight-.14,leafWidth=leafW-.006;
  const glassW=leafWidth-2*leafFace,glassH=leafHeight-2*leafFace;
  const dz=(i===1||i===2)?-.020:0;
  const zS=zFrameCenter+dz*.5,sd=.042;
  for(const side of [-1,1]){
   addBox(T,g,[leafFace,leafHeight,sd],[x+side*(leafWidth-leafFace)/2,atY,zS],sash,'alpha-sliding-leaf-stile');
   addBox(T,g,[glassW,leafFace,sd],[x,atY+side*(leafHeight-leafFace)/2,zS],sash,'alpha-sliding-leaf-rail');
  }
  addBox(T,g,[glassW,glassH,ALFA_OPENING_DETAIL.paneThickness],[x,atY,zGlassOuter+dz],outerGlass,'alpha-sliding-low-iron-exterior-pane');
  addBox(T,g,[glassW,glassH,ALFA_OPENING_DETAIL.paneThickness],[x,atY,zGlassInner+dz],innerGlass,'alpha-sliding-low-iron-interior-pane');
  for(const side of [-1,1]){
   addBox(T,g,[.008,glassH,.010],[x+side*(glassW*.5-.006),atY,(zGlassOuter+zGlassInner)*.5+dz],spacer,'alpha-sliding-glass-spacer-vertical');
   addBox(T,g,[glassW,.008,.010],[x,atY+side*(glassH*.5-.006),(zGlassOuter+zGlassInner)*.5+dz],spacer,'alpha-sliding-glass-spacer-horizontal');
  }
 }
 // Both rail grooves belong to the thermally drained sill, not the deck.
 for(const zz of [zFrameFront-.020,zFrameFront-.058]){
  addBox(T,g,[doorW-.17,.006,.013],
   [0,doorBottom+.041,zz],trackMat,'alpha-drained-dual-rail');
 }
 const handle=finish(T,'#9EA29E',.34,.38);
 for(const x of [-.068,.068]){
  addBox(T,g,[.020,.17,.017],
   [x,1.42,zFrameFront-.013],handle,'alpha-sliding-recessed-pull');
  addBox(T,g,[.028,.034,.020],
   [x,1.42,zFrameFront-.019],seal,'alpha-sliding-handle-mount');
 }
 g.userData.alphaFenestration={
  gable:'individually clipped insulating units, mitred perimeter and full-depth profiles',
  gableUnits:g.userData.alphaGableUnits||0,
  entry:'four recessed low-iron insulated sliding leaves',
  doubleGlazed:true,glazingTransparent:true,visualSpecificationOnly:true,
  outerFacadeZ:zOuter,innerWallZ:zInner,windowFrontZ:zFrameFront,
  glassOuterZ:zGlassOuter,glassInnerZ:zGlassInner,
  wallThicknessM:ALFA_OPENING_DETAIL.wallThickness,
  frameRecessM:ALFA_OPENING_DETAIL.frameRecess
 };
}
export function addAlphaVisibleInterior(T,g,{w,d,eave,rise,half,night=false,interior=null}){
 const cfg=normalizeNightInterior(interior),levels=interiorLightLevels(cfg),
  lit=night&&levels.enabled,
  readable=!night||lit&&cfg.visibility!=='off';
 const indoorGroup=new T.Group();indoorGroup.name='alpha-furnished-interior';
 g.add(indoorGroup);
 // Indoor furniture and fixtures can be hidden WITHOUT deleting the model.
 // The structural A-frame and glazed volume remain unchanged.
 const furnishings=indoorGroup;
 // Keep all objects comfortably INSIDE the roof and the original footprint.
 const wood=finish(T,'#6A5B4E',.89,0),timber=finish(T,'#86725E',.76,.01);
 const dark=finish(T,'#373C39',.95),warm=finish(T,'#B3A086',.92);
 const metal=finish(T,'#353738',.59,.19);
 // Real oak floor and timber pick up subtle indirect warm bounce from indoor fixtures.
 if(lit){
  const hue=interiorLightColor(cfg.temperature);
  for(const [surface,amount] of [[wood,levels.floorEmission],[timber,levels.floorEmission*.45],[warm,levels.floorEmission*.7]]){
   surface.emissive.set(hue);surface.emissiveIntensity=amount;
  }
 }
 const zBack=-d/2+.48,depth=d-.90;
 // Visible timber floor recedes from transparent entrance to back wall.
 addBox(T,g,[w-.70,.065,depth],[0,.505,(zBack+d/2-.42)/2],
  wood,'alpha-visible-interior-solid-oak-floor');
 // Exposed A-frame structural timber at three well-spaced truss locations.
 for(const z of [zBack+.45,-.2,d/2-1.05]){
  for(const sign of [-1,1]){
   addBeam(T,g,[sign*(half-.32),eave+.045,z],[0,eave+rise-.30,z],
    .138,timber,'alpha-visible-interior-structural-rafter');
  }
 }
 // Partial mezzanine and a dark railing, clearly behind upper glazing.
 const mezzDepth=d*.46,zMezz=zBack+mezzDepth*.5;
 addBox(T,g,[2.65,.12,mezzDepth],[0,3.18,zMezz],
  wood,'alpha-interior-mezzanine-oak-slab');
 addBox(T,g,[2.65,.055,.055],[0,4.04,zBack+mezzDepth],
  dark,'alpha-interior-mezzanine-guard-top');
 for(const x of [-1.26,-.64,0,.64,1.26]){
  addBox(T,g,[.035,.74,.035],[x,3.64,zBack+mezzDepth],
   metal,'alpha-interior-mezzanine-railing-post');
 }
 // A modest recognisable interior, not a blank rear-wall plane:
 // dark sofa, warm rug, small timber table. All remain static, cheap geometry.
 addBox(T,furnishings,[2.26,.09,1.35],[-.82,.556,d*.05],
  warm,'alpha-interior-lounge-rug');
 addBox(T,furnishings,[1.72,.36,.80],[-1.02,.77,d*.11],
  dark,'alpha-interior-sofa-seat');
 addBox(T,furnishings,[1.72,.71,.17],[-1.02,.93,d*.11-.34],
  dark,'alpha-interior-sofa-back');
 addBox(T,furnishings,[.94,.065,.49],[.73,.91,d*.12],
  timber,'alpha-interior-coffee-table-top');
 for(const x of [.36,1.10])for(const z of [d*.12-.19,d*.12+.19]){
  addBox(T,furnishings,[.036,.36,.036],[x,.71,z],metal,
   'alpha-interior-coffee-table-leg');
 }
 furnishings.visible=readable;
 // Interior warm luminaires are low-energy emissive strips and read from
 // outside without making the facade an unrealistic backlit billboard.
 const lamp=new T.MeshStandardMaterial({
  color:'#C4A986',roughness:.42,emissive:interiorLightColor(cfg.temperature),
  emissiveIntensity:lit?levels.fixtureEmission:.005
 });
 const lights=lit?levels.pointIntensity:0;
 for(const z of [zBack+2.6,zBack+5.0]){
  const fixture=addBox(T,g,[.85,.026,.041],[0,3.05,z],lamp,
   'alpha-interior-warm-luminaire');
  fixture.visible=lit;
  if(lit&&typeof T.PointLight==='function'){
   const bulb=new T.PointLight(interiorLightColor(cfg.temperature),
    lights*1.05,Math.min(5.5,d*.55),2);
   bulb.position.set(0,2.86,z);bulb.castShadow=false;
   bulb.userData.architecturePart='alpha-interior-artificial-light';
   g.add(bulb);
  }
 }
 if(lit&&typeof T.PointLight==='function'){
  const entryLight=new T.PointLight(interiorLightColor(cfg.temperature),
   lights*.40,Math.min(4.5,d*.55),2);
  entryLight.position.set(-.45,2.36,d/2-1.5);
  entryLight.castShadow=false;
  entryLight.userData.architecturePart='alpha-interior-entrance-light';
  g.add(entryLight);
  const floorGlow=new T.PointLight(interiorLightColor(cfg.temperature),lights*.16,3.2,2);floorGlow.position.set(.55,.93,d*.08);floorGlow.castShadow=false;floorGlow.userData.architecturePart='alpha-interior-artificial-light';g.add(floorGlow);
 }
 g.userData.alphaInterior={visibleBehindGlass:readable,mezzanine:true,
  internalFurniture:true,addedWithinOriginalFootprint:true,
  lightsEnabled:lit,visibility:readable?cfg.visibility:'off',
  brightness:cfg.brightness,temperature:cfg.temperature,windowGlow:cfg.windowGlow};
}
