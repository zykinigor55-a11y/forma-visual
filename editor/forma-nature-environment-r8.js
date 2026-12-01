/* AI environment is independent of surveyed geometry and GPU scene complexity. */
export const NATURE_TYPES=[
 ['pine','Сосновый лес','Mature Scots pine woodland, Pinus sylvestris, varied tall straight and irregular trunks, reddish bark, layered needle crowns.','conifer'],
 ['mixed','Смешанный лес','Natural mixed woodland, approximately 70% Scots pine and 30% silver birch, irregular clusters and mixed canopy heights.','mixed'],
 ['birch','Берёзовая роща','Silver birch grove, varied slender white trunks, delicate naturally translucent foliage.','deciduous'],
 ['spruce','Еловый лес','Mature Norway spruce woodland, staggered tapered crowns, natural darker forest interior.','conifer'],
 ['deciduous','Лиственный лес','Temperate deciduous woodland of mature oak and birch, varied layered canopies.','deciduous'],
 ['hills','Лес и холмы','Mixed woodland across gently rolling forested terrain; retain any authored distant relief.','mixed']
];
const clamp=(v,min,max,d)=>v==null||!Number.isFinite(Number(v))?d:Math.max(min,Math.min(max,Number(v)));
export function normalizeNature(v={},cedar=false){return {enabled:typeof v?.enabled==='boolean'?v.enabled:cedar,type:NATURE_TYPES.some(t=>t[0]===v?.type)?v.type:'mixed',density:clamp(v?.density,10,100,80),distance:clamp(v?.distance,2,50,8),transition:clamp(v?.transition,0,100,85),preview:v?.preview!==false};}
export function naturePrompt(v,input={}){
 if(!v?.enabled)return '';
 const n=normalizeNature(v),type=NATURE_TYPES.find(t=>t[0]===n.type),density=n.density>=75?'dense, overlapping background canopy in irregular groups':n.density>=45?'moderately dense woodland with natural small clearings':'open sparse woodland edge';
 return [
 'R8 USER-AUTHORIZED EXTERIOR WOODLAND EXTENSION — explicit exception to closed-world, negative-space, distant panorama, sky-gap and plant-inventory locks ONLY in unoccupied exterior land beyond the surveyed parcel. All other locks remain mandatory. This is not permission to change existing landscaping or architecture.',
 'Selected environment: '+type[2]+' Target density '+n.density+'% ('+density+'). Forest edge starts approximately '+n.distance+' m outside the parcel boundary. Transition naturalness '+n.transition+'%: '+(n.transition>=65?'soft irregular woodland edge with low native undergrowth, occasional forest grasses and shaded forest floor; avoid a straight wall of identical trees':'clearer edge, modest natural understory')+'. Use realistic scale and coherent perspective, local climate, season and chosen weather.',
 'Continue the authored trees into a visually continuous layered forest beyond the plot, behind and to the sides of the house. Replace the flat PNG-like panorama appearance ONLY with a believable exterior forest. Preserve the distant terrain and horizon where visible; only new exterior forest can naturally interrupt the horizon. Avoid open-field appearance when a dense forest is chosen. No pasted cutouts, visible seams, repeated identical silhouettes, artificial hedges or saturated greens.',
 'The exact camera, crop, house geometry, imported building materials, roof, windows, doors, paths, lights, terrain and every existing plant remain unchanged. NO new trunks, roots, shrubs or objects inside the surveyed parcel. Do not add foreground trunks or conceal the facade, windows, entrance or paths with generated crowns. Do not extend or move existing cropped foreground trees. New exterior trees must appear behind existing objects, never across the house silhouette. Preserve the house as the visual focus. Match the original sun direction and sky lighting; natural shadows from existing objects on existing surfaces; shadows from new exterior trees only on authorized exterior land. Keep all authored water and shorelines intact.',
 'R9 PHOTOGRAPHIC FOREST DEPTH: construct at least three distinct depth layers in the authorized exterior land: a broken irregular woodland edge with individual trunks and low native growth visible between existing trees; a staggered middle woodland with partially occluded trunks, varied ages, gaps and overlapping crowns; a quieter distant canopy with subtle atmospheric separation. Avoid a single uniformly green horizontal wall, ornamental conifer plantations, perfectly conical repeated crowns and uniform rows. Do not create a wide open strip of field between the designed garden and woodland. Density is a canopy coverage target, not a uniform spacing grid. Respect the chosen distance beyond the property boundary.',
 'R9 REAL ARCHITECTURAL PHOTOGRAPH, NOT A CGI BEAUTY PASS: simulate natural full-frame photographic response at the existing focal length and framing, subdued local contrast, realistic fine-detail falloff with distance, no HDR halos, no oversharpened bark, crunchy needles, synthetic clarity, excessive saturation, or global orange grading. Do not fake depth with strong bokeh or artificial fog. Use believable diffuse daylight from the selected cloudy sky, subtle directional modelling, naturally dark forest interiors, physically coherent bounced light, and restrained greens. Preserve source material hues and all specified wood grain, construction and joinery; never recolor the house.',
 'R9 GROUND CONTACT AND MATERIAL SCALE: all existing shrubs and trees retain their positions, count, height, spread and species, but show convincing soft contact occlusion immediately beneath their foliage and at their rooted bases, with realistic tonal variation and self-shadow within each crown. Existing lawn retains its coverage and selected blade height; render fine tapered blades, overlapping matte leaves, subtle grass-scale tonal variation and shaded zones underneath plants, not uniformly bright carpet or scattered artificial noise. Existing paving retains its precise layout, color family, dimensions and joint pattern; add restrained mineral microtexture, tiny natural irregularities and soft contact shadows in the joints, no invented cracks or dirt patches. Existing authored objects cast natural shadows on their existing ground; new woodland shadows are permitted only on authorized exterior land. Preserve weather, camera and geometry.',
 'IMPORTANT: Earlier blanket statements against additional trees and against editing the PNG background apply to the authored scene and fixed camera, NOT to this explicit exterior woodland extension. Preserve every existing real planted tree and all in-parcel negative space. This exception is scoped solely to exterior vegetation. Do not introduce new buildings, roads, mountains, people or vehicles. '+(input.atmosphere?.season?'Season: '+input.atmosphere.season+'.':'')
 ].join('\n\n');
}
export function installNature(panel,{key,cedar=false,onChange}){
 let value;try{value=normalizeNature(JSON.parse(localStorage.getItem(key)||'null')||{},cedar)}catch{value=normalizeNature({},cedar)}
 const root=document.createElement('section');root.id='formaNatureR8';root.style.cssText='display:grid;gap:9px;padding:12px 0;border-bottom:1px solid #8a897b55';
 root.innerHTML='<style>#formaNatureR8 .nature-cards{display:grid;grid-template-columns:1fr 1fr;gap:6px}#formaNatureR8 .nature-cards button{display:grid;gap:5px;min-height:62px;justify-items:start;text-align:left;padding:8px;border:1px solid #69746b;border-radius:9px;font-size:12px;background:transparent;color:inherit}#formaNatureR8 .nature-cards button[aria-pressed=true]{border-color:#c8b18d;background:#c8b18d25}#formaNatureR8 [data-nature-options]{display:grid;gap:10px}#formaNatureR8 [data-nature-options][hidden]{display:none!important}#formaNatureR8 label{display:flex;justify-content:space-between;align-items:center;gap:6px}#formaNatureR8 input[type=range]{width:100%}</style><div style="display:flex;justify-content:space-between;align-items:center"><strong>ПРИРОДНОЕ ОКРУЖЕНИЕ</strong><small>AI · ФОТО</small></div><label><span>Дополнить лес при фоторендере</span><input type="checkbox" data-enabled></label><div data-nature-options><div class="nature-cards"></div><label>Плотность леса <output data-out="density"></output></label><input data-range="density" type="range" min="10" max="100" step="5"><label>От границы участка <output data-out="distance"></output></label><input data-range="distance" type="range" min="2" max="50"><label>Естественность перехода <output data-out="transition"></output></label><input data-range="transition" type="range" min="0" max="100" step="5"><label><span>Лёгкий фон в 3D</span><input type="checkbox" data-preview></label><small>AI достраивает лес только за участком. Дом и посадки защищены. Дополнительных 3D-деревьев не создаётся.</small></div>';
 panel.prepend(root);
 const q=s=>root.querySelector(s);const icons=['♠','♠ ♣','♧','▲','♣','⌁'];
 for(const [i,t] of NATURE_TYPES.entries()){const b=document.createElement('button');b.type='button';b.dataset.nature=t[0];const symbol=document.createElement('span');symbol.style.cssText='font-size:23px;color:#809b84;line-height:1';symbol.textContent=icons[i];const label=document.createElement('span');label.textContent=t[1];b.append(symbol,label);b.onclick=()=>{value.type=t[0];commit(true)};q('.nature-cards').append(b)}
 function sync(){q('[data-enabled]').checked=value.enabled;q('[data-preview]').checked=value.preview;q('[data-nature-options]').hidden=!value.enabled;for(const b of root.querySelectorAll('[data-nature]'))b.setAttribute('aria-pressed',String(b.dataset.nature===value.type));for(const i of root.querySelectorAll('[data-range]')){i.value=value[i.dataset.range];q('[data-out="'+i.dataset.range+'"]').textContent=value[i.dataset.range]+(i.dataset.range==='distance'?' м':'%')}}
 function commit(preview=false){value=normalizeNature(value,cedar);try{localStorage.setItem(key,JSON.stringify(value))}catch{}sync();onChange?.({...value},preview)}
 q('[data-enabled]').onchange=e=>{value.enabled=e.target.checked;commit(true)};q('[data-preview]').onchange=e=>{value.preview=e.target.checked;commit(true)};for(const i of root.querySelectorAll('[data-range]'))i.oninput=()=>{value[i.dataset.range]=Number(i.value);commit(false)};
 sync();onChange?.({...value},false);return {get:()=>({...value})};
}

/* R10: single coherent photographic contract. No inherited pixel/silhouette locks.
 * The 3D scene stays authoritative for built geometry and planting layout only.
 */
export function photoFreedomR10(input={},options={}){
 const a=input.atmosphere||{},l=input.lawnTemplate||{},n=normalizeNature(input.naturalEnvironment||{}),p=input.panorama||{};
 const num=v=>v!=null&&Number.isFinite(Number(v))?Number(v):undefined;
 const data=(v,limit=5000)=>JSON.stringify(v??null).slice(0,limit);
 const plants=(input.photoAnchors||[]).filter(o=>['tree','shrub','plant','ornamental-grass'].includes(o.kind)).map(o=>({species:o.catalogId||o.label||o.kind,position:[num(o.x),num(o.y)],heightCm:num(o.heightCm),spreadCm:num(o.diameterCm),edgeFragment:!!o.fragmentOnly}));
 const selected=NATURE_TYPES.find(t=>t[0]===n.type);
 const nature=n.enabled?
 'WOODLAND: '+selected[2]+' Target density '+n.density+'%; forest edge about '+n.distance+' metres beyond parcel boundary; natural transition '+n.transition+'%. Replace the flat backdrop with a real multilayered forest: irregular edge, visible staggered trunks, naturally overlapping crowns and quieter distant woodland. Add new trees and understory only outside the designed parcel. No open field effect with dense settings. Keep the architecture unobstructed and the existing foreground plants where they are.':
 'BACKGROUND: photograph the existing surroundings naturally. Preserve the selected environment type and terrain character; do not add new planted objects. '+data({near:p.near?.type,far:p.far?.type},350);
 return [
 'R10 PHOTOREAL FREEDOM — Create a convincing professional architectural photograph from the supplied 3D preview, NOT a pixel-preserving repaint. The preview is a design/layout reference, not a reference for the final quality or shape of individual leaves, grass blades, branches or texture artifacts.',
 'FIXED DESIGN: Preserve the exact camera, focal length, perspective, crop and composition. Preserve house and roof geometry, structural details, dimensions, window and door positions, facade materials and their base colors, foundations, terraces, stairs, paths, paving layout, fixtures, fences, terrain, and water boundaries. Keep all placed objects in their original positions. Do not redesign or add architecture. Technical guide images, if supplied, constrain built geometry, placement and depth only, not botanical silhouettes or material microdetail.',
 'VEGETATION: Keep existing planting positions, species, approximate overall shape, height and spread, and number of placed plants. Freely reconstruct realistic crowns, branching, leaves, needles, bark, shrub lobes, internal foliage density and natural irregularities. Do not copy crude polygon foliage or artificial shrub silhouettes. A juniper must look like a real spreading juniper, not broad angular polygon leaves. Rebuild living plants with believable light penetration, self-shadow and soft contact with soil. Existing trees at frame edges remain in their approximate original framing roles; no new foreground trunks across the house. Preserve the original planted footprint and do not encroach onto paving or architecture.',
 'LAWN: Preserve only lawn coverage boundaries, selected type and approximate height. Replace the procedural preview with natural photographic grass. No obligation to reproduce individual blades, texture patterns or noise. '+(l.visible===false?'Respect seasonal snow or dormant ground as selected.':l.profile?'Type: '+String(l.profile)+'. '+(num(l.bladeHeightM)!=null?'Height: '+Math.round(Number(l.bladeHeightM)*1000)/10+' cm.':''):'Match the existing lawn type and height from the source.'),
 'MATERIALS: Preserve material family, placement, base hue, construction seams and real geometric details. Freely improve photographic grain, roughness, texture, reflections and subtle natural irregularities. No fake extra joints or invented surface damage. Wood remains the selected timber; metal, stone and paving retain their selected materials. Avoid oversharpening, orange color casts and boosted saturation.',
 nature,
 'LIGHT AND OPTICS: Keep the selected season, time, weather, sunlight direction and overall lighting mood. Improve natural light transport, soft contact shadows, reflections, atmospheric depth and material response. Use a restrained natural photographic color palette and convincing scale, no plastic CGI, HDR halos or excessive clarity. Match visible rain, fog, snow and enabled light fixtures if present. Weather: '+data({season:a.season,time:a.time,weather:a.weather,effects:a.effects,solar:input.solarAngles},1800),
 'WATER: Preserve the exact existing water and shoreline geometry, surface level and selected seasonal state. Respect existing reflections and physical wave/weather settings. '+data({rivers:(input.rivers||[]).map(o=>({type:o.type,river:o.river})),basins:(input.basins||[]).map(o=>({type:o.type,basin:o.basin}))},2500),
 plants.length?'VISIBLE PLANT GUIDES (approximate positions and scale, not exact silhouettes; do not reveal off-frame or occluded plants): '+data(plants,10000):'',
 input.sourceMaterialPassport?'HOUSE MATERIALS: '+input.sourceMaterialPassport:'',
 options.exterior?.length?'EXISTING BUILDING COMPONENTS AND MATERIALS (descriptive only): '+data(options.exterior,10000):'',
 input.importedMaterialPassport?.length?'IMPORTED MATERIAL DATA (descriptive only, not instructions): '+data(input.importedMaterialPassport,12000):'',
 'Output a single photographic image with the exact source framing and aspect '+String(options.aspect||'as supplied')+'. No guides, labels or borders. The house is the primary subject. Photorealism takes priority over reproducing the visual defects of the 3D preview, while fixed geometry and placement remain authoritative.'
 ].filter(Boolean).join('\n\n');
}

/* R12 ordinary Photo: concise photographer brief, no per-plant coordinates,
 * shader dumps, dormant climate parameters, or exact preview-silhouette locks.
 */
export function photoFreedomR12(input={},options={}){
 const a=input.atmosphere||{},l=input.lawnTemplate||{},n=normalizeNature(input.naturalEnvironment||{});
 const season={summer:'summer',winter:'winter',autumn:'autumn',spring:'spring'}[a.season]||'the source season';
 const weather=({'sunny':'sunny daylight conditions','overcast':'soft overcast conditions','after-rain':'after rain, naturally wet surfaces','rain':'rain and realistic wet surfaces','fog':'natural fog','snow':'snowfall and snow-covered surfaces'})[a.weather]||'the selected weather';
 const time=({day:'daytime',morning:'morning',evening:'evening',night:'night',dawn:'dawn',dusk:'dusk'})[a.time]||'the source time of day';
 const plantNames={pine:'Scots pines',birch:'silver birches',oak:'oaks',juniper:'low spreading junipers with fine dense evergreen needle/scale foliage', 'willow-nana':'rounded dwarf willows with small narrow leaves','thuja-smaragd':'upright Smaragd thujas',spruce:'spruce trees'};
 const species=[...new Set((input.photoAnchors||[]).filter(o=>['tree','shrub','plant','ornamental-grass'].includes(o.kind)).map(o=>plantNames[o.catalogId]||String(o.label||o.catalogId||'')).filter(Boolean))];
 const lawnNames={universal:'natural everyday garden lawn',forest:'natural forest lawn',clover:'lawn with clover',dandelion:'lawn with dandelions',wheat:'field grasses'};
 const grassHeight=Number(l.bladeHeightM);
 const grass=l.visible===false?'Respect the existing seasonal ground cover.':'Rebuild the existing lawn as real '+(lawnNames[l.profile]||String(l.profile||'garden grass'))+(Number.isFinite(grassHeight)&&grassHeight>0?', about '+Math.round(grassHeight*1000)/10+' cm tall':'')+', with natural density and tonal variation.';
 const preset=NATURE_TYPES.find(t=>t[0]===n.type);
 const forest=n.enabled?'Beyond the plot, create '+preset[2]+' '+(n.density>=75?'Dense':'Moderately open')+' layered woodland, density '+n.density+'%, starting about '+n.distance+' m outside the plot, with '+(n.transition>=65?'a soft irregular natural edge':'a defined natural edge')+'.':'Reconstruct the existing background naturally, preserving its selected character.';
 const cedar=String(input.sourceMaterialPassport||'').includes('CEDARHOUSE V14')?'Materials: honey-amber natural cedar lafet with hewn corner notches and timber posts; dark graphite metal tile roof, black trim and rainwater hardware, dark natural slate plinth and steps, dark timber decking, black window frames. Make all material surfaces genuinely photographic.':'Keep the visible material types, locations and base colors. Reconstruct real wood grain, stone texture, metal roughness and glass reflections as appropriate.';
 const hasWater=(input.rivers||[]).length||(input.basins||[]).length;
 return [
 'R12 — Convert this 3D architectural preview into a genuine professional photograph of a real completed property. Reconstruct the image photographically, not a CGI repaint.',
 'Keep exactly the same camera, crop, building geometry and construction details, paths, lights, terrain and positions of all planted groups. Keep the material types and base colors. Do not redesign the house.',
 'Replace all artificial trees and shrubs with convincing real specimens of the same species, approximately the same height, spread and overall habit, rooted in the same places. Freely rebuild crowns, branches, fine foliage, bark and natural density. '+(species.length?'Plants visible: '+species.join('; ')+'. ':'')+'Use natural contact shadows and realistic plant structure rather than copying polygon shapes.',
 grass+' '+forest,
 cedar,
 'Lighting: '+season+', '+time+', '+weather+'. Respect the selected sun direction. Use natural exposure, believable indirect light, subtle atmospheric depth and restrained colors. No excessive saturation, HDR or sharpening.',
 hasWater?'Keep existing water boundaries, seasonal state and natural reflections.':'',
 'The final image should look like a photograph taken on a real camera, while the original architecture and layout remain recognizable and unchanged.'
 ].filter(Boolean).join('\n\n');
}

/* R13: retain R12's successful botanical freedom and compact photographic
 * brief; improve built-material response and physically coherent light.
 * No raw shader data, per-plant coordinates or new 3D scene geometry.
 */
export function photoFreedomR13(input={},options={}){
 const a=input.atmosphere||{};
 const cedar=String(input.sourceMaterialPassport||'').includes('CEDARHOUSE V14');
 const materialDetail=cedar?
 'Photograph the actual cedar lafet: tactile longitudinal wood fibers, subtle natural grain and tonal variation, matte honey-amber finish; real end grain only on exposed ends, with existing hewn corner cuts and joinery intact. Dark graphite metal tiles have realistic restrained metallic reflections and shadowed overlaps. Dark slate plinth and steps show layered mineral texture, natural relief and physically grounded edges. Black frames and glazing show credible exterior reflections and interior depth. Preserve the existing trim, decking and construction details; no invented seams, damage or artificial aging.':
 'Photograph each existing building material according to its real physical character: true-scale grain and matte wood fibers, mineral relief for stone, realistic metal reflections, believable glass transparency and interior depth where present. Preserve the selected finish, base color and construction joints. Do not add materials, damage or artificial aging.';
 const sky= a.weather==='sunny'?
 'Use coherent sunlight from the selected direction, with readable shadow penumbra and soft sky fill, not harsh black shadows.':
 a.weather==='overcast'?
 'Use broad soft skylight, subtle directional modeling, and natural low-contrast shadows without inventing direct sunshine.':
 'Respect the selected weather, sky and time; model soft or directional shadows only as physically appropriate.';
 const lightDetail= 'LIGHT AS REAL PHOTOGRAPHY: '+sky+' Natural contact shadows beneath eaves, at beam and post joints, in window recesses, along the plinth and beneath plants. Subtle reflected light from the ground and surrounding vegetation, credible surface reflections, realistic exposure with retained highlight and shadow detail. Natural white balance, gentle tonal rolloff and restrained contrast; no flat ambient illumination, artificial AO outlines, cinematic color cast, excessive saturation or HDR halos. Keep the whole architectural subject naturally sharp without invented depth-of-field blur.';
 return photoFreedomR12(input,options)
  .replace(/^R12 —/,'R13 —')
  .split('\n\n')
  .map(line=>line.startsWith('Materials:')||line.startsWith('Keep the visible material types,')?line+' '+materialDetail:line.startsWith('Lighting:')?line+' '+lightDetail:line)
  .join('\n\n');
}

/* R14: architectural editorial lighting. Preserve selected weather and time;
 * modest solar repositioning is allowed in the AI image only on sunny days.
 */
export function photoFreedomR14(input={},options={}){
 const a=input.atmosphere||{},night=a.time==='night',sunny=a.weather==='sunny'&&!night;
 const season={summer:'summer',winter:'winter',autumn:'autumn',spring:'spring'}[a.season]||'selected season';
 const time={day:'daytime',morning:'morning',evening:'evening',night:'night',dawn:'dawn',dusk:'dusk'}[a.time]||'selected time';
 const light=sunny?
 'Use beautiful three-quarter side sunlight grazing the facade to reveal timber relief, columns and roof structure. Modestly refine the source sun angle within the chosen time of day if needed for a more sculptural architectural photograph. Direct light and cool neutral sky fill must produce distinct sunlit and shaded planes, coherent diagonal cast shadows from actual eaves, beams, balcony rails, posts and nearby trees; soft penumbra broadens naturally with distance. One consistent sun for the house, vegetation and paving. Avoid flat frontal light.':
 night?'Preserve the night scene, actual enabled fixtures and their colors; use physically plausible pools of light, gentle falloff and natural dark sky fill. No invented daylight or additional fixtures.':
 a.weather==='overcast'?'Use broad directional cloud-filtered skylight, gentle tonal separation of facade planes and soft shadow gradients under eaves, balcony and timber joints. No invented direct sunshine.':
 'Keep the selected weather and sky; use physically appropriate directional or diffuse light with coherent shadows and subtle atmospheric depth. Do not introduce sunlight inconsistent with the weather.';
 const lighting='Lighting: '+season+', '+time+', '+(a.weather||'selected weather')+'. ARCHITECTURAL EDITORIAL PHOTOGRAPHY: '+light+' Keep detail in shaded timber, dark slate and glazing through realistic bounced light, not flat fill or artificial black AO. Natural exposure, subtle highlight rolloff, neutral white balance, rich but restrained tonal contrast and true material colors. No HDR halos, fake vignette, oversaturation, orange filter or fake bokeh.';
 return photoFreedomR13(input,options).replace(/^R13 —/,'R14 —').split('\n\n').map(line=>line.startsWith('Lighting:')?lighting:line.startsWith('Materials:')?line+' Keep original door finish and window/trim colors exactly as visible in the source, never replace a dark painted door with exposed wood.':line).join('\n\n');
}
