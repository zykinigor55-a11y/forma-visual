/** FORMA CAMERA ORBIT — world-anchored architecture and environment.
 * Camera inference from one flat photograph is approximate; a new CAD view is authoritative when supplied.
 */
const DIRECTIONS=Object.freeze({left:'counterclockwise to CAMERA-LEFT',right:'clockwise to CAMERA-RIGHT'});
const ANGLES=new Set([30,45,90]);
export function normalizeCameraOrbit(input){
 if(!input||typeof input!=='object')throw Object.assign(Error('Выберите направление нового ракурса.'),{status:400});
 const direction=String(input.direction||'');
 const degrees=Number(input.degrees);
 const sourceMode=input.sourceMode==='cad'?'cad':'inferred';
 if(!Object.hasOwn(DIRECTIONS,direction)||!ANGLES.has(degrees))throw Object.assign(Error('Доступен поворот камеры на 30°, 45° или 90° влево или вправо.'),{status:400});
 return {direction,degrees,sourceMode};
}
export function cameraOrbitPrompt(request,{referenceProvided=false}={}){
 if(request?.mode==='point-v1')return pointCameraPrompt(request,{referenceProvided});
 const v=normalizeCameraOrbit(request);
 if(v.sourceMode==='cad'&&!referenceProvided)throw Object.assign(Error('Для точного ракурса загрузите CAD-скриншот нового вида.'),{status:400});
 const anchor=[
  'SAME BUILDING + SAME WORLD ANCHOR: IMAGE 1 is the approved previous architectural PHOTO, containing the exact approved house design, facade palette, landscaping species, specific tree identities, ground plane, pathways, fences, pool, rocks, terrace, driveways and light/weather/season.',
  'THIS IS NOT A NEW ARCHITECTURAL PROJECT OR ANOTHER LANDSCAPE. Treat the visible world as one fixed three-dimensional scene. Move only the virtual camera; do not shuffle the site objects as decorations.',
  'WORLD-SPACE CONTINUITY IS CRITICAL: a tree behind the right house corner remains behind that physical corner; a path ending at the porch still ends there; a pond, gate, fence and planting bed retain their positions, spacing and size relative to the building and one another. Their SCREEN positions naturally change due to parallax and occlusion, not because the site layout has been rearranged.',
  'REPROJECT every landmark through the new camera angle, maintaining approximate world coordinates, plausible parallax, shared scale, silhouettes and shadows. Keep season, sky character, time of day, lighting direction and species identical unless physically altered by visibility.',
  'Keep house materials exactly as approved in IMAGE 1: cladding, colors, stone, roof, windows, doors, trims, drainage, terrace finish and any visible special details. Keep physical real-world sizes and construction logic stable.',
  'NO new houses, roof shapes, windows, doors, garden elements, cars, pools, paths or decorative plantings; do not replace trees with random species or copy a flat background. Never flip or mirror the scene.',
  'Any newly revealed surfaces that are not documented by the input images are hypotheses, NOT established geometry: infer conservatively and avoid unsupported detailed claims. If geometry accuracy matters, require a separate CAD screenshot from the requested new viewpoint.',
  'Deliver ONE natural professional architectural photograph. No split screen, duplicate buildings, collage, picture-in-picture, overlays, text, arrows, wireframes, AI artifacts or camera-control marks.'
 ];
 const movement='CAMERA MOVE: orbit '+v.degrees+' degrees '+DIRECTIONS[v.direction]+' around the SAME house, with the same camera height, field-of-view character and approximate subject distance. Camera position changes; geometry and objects do not.';
 if(v.sourceMode==='cad')return [
  'TWO-REFERENCE CAMERA-LOCKED ORBIT. IMAGE 1 is the previously APPROVED photographed scene and unique source of the world layout, authentic material palette, lighting, vegetation identities and atmosphere.',
  'IMAGE 2 is the user-uploaded CAD/SketchUp/Revit screenshot FROM THE REQUESTED NEW CAMERA ANGLE. IMAGE 2 is the strict source of the new camera framing, house geometry, outlines, roof, openings and visible construction. IMAGE 2 is NOT a source for landscape redesign or replacement of approved facade materials.',
  movement,
  ...anchor,
  'FINAL CAMERA: reproduce the new view and geometry of IMAGE 2 while transferring the SAME WORLD-SPACE landscaping, materials and lighting from IMAGE 1 to the locations their objects occupy when reprojected around the house. Do not simply overlay Image 1 onto Image 2. If an object becomes occluded, omit its hidden parts; never force all landmarks into view.'
 ].join('\n\n');
 return [
  'APPROXIMATE SINGLE-PHOTO CAMERA ORBIT — NO OTHER CAD VIEW SUPPLIED. IMAGE 1 is the approved photorealistic house and world layout. This task is an inferred new view, not a dimensional survey.',
  movement,
  ...anchor,
  'Reconstruct approximate hidden views cautiously. Reproject ground and all identifiable site landmarks as rigid positions relative to the SAME house. Do not merely crop, pan, flip or rotate the 2D photograph in-place, and do not generate a wholly different garden.',
  'Output perspective must DIFFER visibly from IMAGE 1 while remaining plausible. State no claim of exact unseen-side architecture in image.'
 ].join('\n\n');
}

/** Point camera laboratory. Only the explicit point-v1 request opts in. */
function pointCameraPrompt(v,{referenceProvided=false}={}){
 const fail=()=>{throw Object.assign(Error('Некорректные параметры AI CAMERA.'),{status:400})};
 const number=(x,min,max)=>{if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max)fail();return x};
 const point=(p)=>{if(!p||typeof p!=='object')fail();return [number(p.x,0,1),number(p.y,0,1)]};
 const [px,py]=point(v.position),[tx,ty]=point(v.target);
 const yaw=number(v.yaw,-90,90),height=number(v.height,.3,30),lens=number(v.lens,16,135),zoom=number(v.zoom,1,5);
 const sourceMode=v.sourceMode==='cad'?'cad':'inferred';
 if(sourceMode==='cad'&&!referenceProvided)throw Object.assign(Error('Загрузите технический кадр новой камеры.'),{status:400});
 const pct=(n)=>Math.round(n*100);
 return [
  'FORMA AI CAMERA POINT V1. Only the camera and framing may change. The requested new viewpoint takes priority over generic source-camera framing instructions; retain the world, not the original screen coordinates.',
  'IMAGE 1 is the approved photograph and sole authority for the exact existing house or room, material finishes, texture scale, facade openings, roof, structural geometry, furnishings, planting, site layout, weather, time of day, and light direction. Never redesign or add objects.',
  sourceMode==='cad'?'IMAGE 2 is a clean CAD/WebGL screenshot from the desired new camera. Use it as the authoritative new geometry and framing. Transfer photographic materials, world layout and lighting from IMAGE 1. Do not copy its crude render appearance.': 'The single photograph cannot reveal exact hidden geometry. Infer only conservatively; preserve all identifiable landmarks in world space. If IMAGE 2 is supplied, it is an annotated copy of IMAGE 1, indicating requested position and target, not a second actual photograph. Never reproduce annotation marks.',
  'IMAGE-RELATIVE GUIDANCE: requested ground/position marker is '+pct(px)+'% from left and '+pct(py)+'% from top of IMAGE 1; attention target is '+pct(tx)+'% from left and '+pct(ty)+'% from top. These are visual cues, not surveyed world coordinates. Place the desired target near the center of the resulting photograph. Respect actual occlusions and depth.',
  'Camera: approximate horizontal orbit '+Math.abs(yaw)+' degrees '+(yaw<0?'toward camera-left':yaw>0?'toward camera-right':'(no orbit)')+', height '+height.toFixed(1)+' meters above ground, '+lens+' mm full-frame-equivalent lens; requested framing emphasis '+zoom.toFixed(1)+'x. Lens is a photographic perspective cue; zoom describes composition tightness, not a calibrated physical camera distance.',
  'Generate one new high-quality architectural photograph. Maintain verticals except physically appropriate high/low views, realistic perspective and the natural original color grade. Maintain world-space shadows and object identity. No overlays, arrows, markers, text, borders, extra objects, duplicate building, mirrored layout, or invented decorative changes.',
  'For a CAD-guided shot the technical reference determines actual framing and projection; numerical guidance is secondary. For an inferred shot prioritize coherent plausible new perspective rather than a distorted exact match to the marker.'
 ].join('\n\n');
}
