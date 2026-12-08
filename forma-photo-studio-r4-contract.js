/** Shared vocabulary and the isolated Nano Banana contract for Photo Studio R4. */
export const LIGHT = {
  keep: ['Исходный', 'Preserve the exact existing illumination and exposure.', [1, 1, 0]],
  day: ['Солнечный день', 'Clear natural daytime sunlight, clean blue sky and physically realistic directional shadows.', [1.07, 1.08, 0]],
  scandi: ['Скандинавский день', 'Clean neutral Nordic daylight, clear blue sky and distinct coherent shadows. Keep whites neutral and vegetation restrained.', [1.08, 1.15, -.12]],
  soft: ['Мягкий дневной', 'Soft bright daytime light with gentle shadows.', [1.04, .93, 0]],
  overcast: ['Пасмурный', 'Bright overcast daylight, soft ambient illumination without hard sun shadows.', [.97, .86, -.06]],
  golden: ['Золотой час', 'Low warm golden-hour sunlight, long coherent shadows, neutral natural materials.', [1, 1.06, .28]],
  evening: ['Вечер', 'Warm evening sunlight, restrained warm interior window lighting.', [.86, 1.02, .22]],
  blue: ['Синий час', 'Blue hour with cool sky and believable warm interior and outdoor lights.', [.70, .97, -.4]],
  night: ['Ночь', 'Dark natural night sky, physically plausible architectural and landscape luminaires.', [.43, 1.14, -.28]]
};
export const SEASON = {
  keep: ['Как снято', 'Preserve the existing season.'],
  summer: ['Лето', 'Summer foliage and natural restrained greens.'],
  spring: ['Весна', 'Natural early spring vegetation.'],
  autumn: ['Осень', 'Natural autumn foliage, preserve plant species and locations.'],
  winter: ['Зима', 'Winter with plausible snow accumulation and bare deciduous trees.']
};
export const WEATHER = {
  keep: ['Как снято', 'Preserve weather.'],
  clear: ['Ясное небо', 'Clear sky.'],
  clouds: ['Облачность', 'Natural cloud cover.'],
  rain: ['После дождя', 'After rain, subtle physically plausible wet reflections and damp surfaces; no exaggerated gloss.'],
  fog: ['Туман', 'Light realistic ground mist, preserve architecture clarity.']
};
export const ASSETS = {
  man: ['Мужчина', 'Люди', 'one adult man', 1, .42, 1.78],
  woman: ['Женщина', 'Люди', 'one adult woman', 1, .42, 1.68],
  child: ['Ребёнок', 'Люди', 'one child', 1, .40, 1.15],
  couple: ['Пара', 'Люди', 'exactly two adults together as one couple', 2, .82, 1.72],
  sitting: ['Человек сидит', 'Люди', 'one seated adult', 1, .68, 1.15],
  standing: ['Человек стоит', 'Люди', 'one standing adult', 1, .42, 1.73],
  walking: ['Человек идёт', 'Люди', 'one walking adult', 1, .54, 1.73],
  golden: ['Золотистый ретривер', 'Животные', 'one Golden Retriever dog, golden retriever breed, a quadruped', 1, 1.5, .62],
  lab: ['Лабрадор', 'Животные', 'one Labrador dog', 1, 1.5, .61],
  spitz: ['Шпиц', 'Животные', 'one Pomeranian dog', 1, 1, .28],
  cat: ['Кошка', 'Животные', 'one domestic cat', 1, 1.45, .32],
  dog: ['Другая порода', 'Животные', 'one dog of the breed specified by the user', 1, 1.45, .55],
  rover: ['Range Rover', 'Автомобили', 'one Range Rover', 1, 2.55, 1.85],
  sedan: ['Седан', 'Автомобили', 'one sedan', 1, 2.7, 1.5],
  suv: ['Внедорожник', 'Автомобили', 'one SUV', 1, 2.5, 1.78],
  lounger: ['Шезлонг', 'Мебель', 'one outdoor lounger', 1, 2.3, .62],
  chair: ['Кресло', 'Мебель', 'one outdoor chair', 1, .9, .9],
  sofa: ['Диван', 'Мебель', 'one outdoor sofa', 1, 2.05, .84],
  table: ['Стол', 'Мебель', 'one outdoor table without any chairs', 1, 1.5, .76],
  parasol: ['Зонт', 'Мебель', 'one outdoor parasol', 1, 1.3, 2.4],
  planter: ['Кашпо', 'Ландшафт', 'one planter with its plant', 1, .8, .8],
  shrub: ['Кустарник', 'Ландшафт', 'one shrub', 1, 1.3, .95],
  lamp: ['Светильник', 'Ландшафт', 'one landscape light', 1, .36, .65],
  decor: ['Декор', 'Ландшафт', 'one decorative item as described', 1, 1, .6]
};
export const LOCKS = {
  architecture: ['Архитектура', 'Keep roof, facade, footprint, construction edges, openings, dimensions and proportions intact.'],
  materials: ['Материалы', 'Keep material identity, base hues, texture scale and boundaries.'],
  camera: ['Камера', 'Keep exact framing, projection and alignment of the prepared base frame.'],
  environment: ['Окружение', 'Keep site layout, vegetation species and positions, paths, grading, street and surrounding structures.'],
  placement: ['Расположение объектов', 'Preserve the count and position of all existing objects; change only the explicitly selected object.'],
  lighting: ['Освещение', 'Preserve illumination, timing, shadow direction and existing light fixtures.'],
  color: ['Цветокоррекция', 'Preserve the source grade and hue relationships. Only specified illumination and weather may change their physical appearance.']
};

export const SURFACES = {
  path: {label: 'Дорожка', materials: {slabs: ['Шаговые плиты', 'separated rectangular stepping slabs'], pavers: ['Брусчатка', 'matte stone pavers'], gravel: ['Гравий', 'compacted gravel']}},
  gravel: {label: 'Отсыпка', materials: {granite: ['Серый гранит', 'natural grey crushed granite'], limestone: ['Светлый известняк', 'light neutral limestone chips'], pebbles: ['Галька', 'rounded river pebbles']}},
  water: {label: 'Лужа', materials: {rain: ['Дождевая вода', 'a shallow irregular rain puddle']}}
};
export const EDGES = {
  soft: ['Естественный', 'an uneven, physically plausible edge'],
  straight: ['Чёткий', 'a crisp, aligned and restrained edge']
};

export function studioR4Prompt(q, {material, reference, mask}) {
  const fail = () => { throw Object.assign(Error('Некорректные настройки PHOTO STUDIO R4.'), {status: 400, code: 'studio_r4_invalid'}); };
  const n = (v, min, max) => {
    if (!Number.isFinite(v) || v < min || v > max) fail();
    return v;
  };
  const pick = (dict, k) => {
    if (!Object.hasOwn(dict, k)) fail();
    return dict[k];
  };
  const flag = v => {
    if (typeof v !== 'boolean') fail();
    return v;
  };
  const coord = v => (n(v, 0, 1) * 100).toFixed(1) + '%';
  if (!q || q.version !== 4 || !q.locks) fail();
  const rules = Object.entries(LOCKS).filter(([key]) => flag(q.locks[key])).map(([key, [, rule]]) => key === 'placement' && Array.isArray(q.objects) && q.objects.length ? 'Preserve every existing subject except for the explicitly numbered placement edits.' : rule);
  const base = [
    'FORMA PHOTO STUDIO R4. Edit the supplied, approved architectural photograph. Preserve the identity of the site and existing vehicles. Geometry and composition have priority over decorative detail. Retain natural material hues and restrained vegetation saturation.',
    ...rules,
    'Return exactly one clean photograph. No guide graphics, borders, captions, duplicates or collage.'
  ];
  function placementInstructions(objects, required = false) {
    if (!Array.isArray(objects) || objects.length > 12 || (required && !objects.length)) fail();
    const ids = new Set();
    return objects.map((o,i) => {
      if (!o || !/^[a-zA-Z0-9-]{8,50}$/.test(o.id) || ids.has(o.id)) fail();
      ids.add(o.id);
      const a = pick(ASSETS, o.kind);
      if (o.quantity !== a[3]) fail();
      const action = pick({add:'Add',replace:'Replace the indicated nonstructural subject with',remove:'Remove the indicated nonstructural subject (do not add)'},o.action);
      const r = o.region;
      if (!r || r.left >= r.right || r.top >= r.bottom) fail();
      const area = [r.left,r.top,r.right,r.bottom].map(coord).join(', ');
      const note = typeof o.note === 'string' ? o.note.replace(/[\r\n]/g,' ').slice(0,180) : '';
      return `MARKER ${i+1}: ${action} ${a[2]}. Count ${a[3]}; source-image ground anchor ${coord(o.x)} left, ${coord(o.y)} top; source-image height ${coord(n(o.screenHeight,.02,.75))}; physical height ${n(o.height,.1,8)}m, width ${n(o.physicalWidth,.01,80).toFixed(2)}m, orientation ${n(o.rotation,-180,180)} degrees; source region ${area}. ${a[1] === 'Люди' ? 'Gaze '+n(o.gaze,-90,90)+' degrees.' : ''} ${note ? 'Appearance: '+note : ''} ${a[1] === 'Животные' ? 'This is an animal, never a human.' : ''}`;
    });
  }
  if (q.operation === 'objects') {
    if (!mask || !material || reference || !q.locks.camera || q.object) fail();
    const instructions = placementInstructions(q.objects,true);
    return [...base,
      'IMAGE 1 is the exact original photograph and registration target. IMAGE 2 is a numbered placement diagram on the original photo, not a style reference. IMAGE 3 is a PNG mask: only transparent regions may change. Keep original camera, lighting and every unmasked pixel.',
      'Complete EVERY numbered edit independently in the same result. Multiple identical subjects at different markers are separate individuals, never merge or omit them. Match ground contact, perspective, scale and natural contact shadows. No changes elsewhere.',
      ...instructions,
      'Before returning, check each numbered edit and exact requested subject count. Remove all diagram graphics from the final photograph.'
    ].join('\n');
  }
  if (q.operation === 'surface') {
    const spec = q.surface;
    if (!mask || reference || material || !q.locks.camera || !spec) fail();
    const category = pick(SURFACES, spec.kind);
    const [, description] = pick(category.materials, spec.material);
    const [, edge] = pick(EDGES, spec.edge);
    const detail = spec.kind === 'water'
      ? 'Existing sky, building and vegetation must be reflected consistently with the source camera and light. Reflection strength ' + n(spec.reflection, 0, 100) + '/100. Match ground depressions with restrained highlights and realistic shallow water contact.'
      : spec.kind === 'gravel' ? 'Approximate grain size ' + n(spec.grain, 4, 60) + ' mm. Keep aggregate irregular with fine contact shadows.'
        : 'Follow the supplied winding corridor along the existing terrain. Respect its width and perspective taper, and keep individual paving elements plausibly sized.';
    return [...base,
      'IMAGE 1 is the pixel registration target. Preserve camera, crop, exposure, existing atmospheric conditions, geometry, structures, steps and objects.',
      'IMAGE 2 is the PNG mask. Only transparent areas may change. The requested surface material supersedes the existing material inside the editable area only. Opaque islands inside the mask are protected, including plants, borders, steps and objects.',
      'Render ' + description + ' within the transparent contour with ' + edge + '. ' + detail,
      'Preserve every exterior pixel and keep the original aspect ratio. No new objects elsewhere.'
    ].join('\n');
  }
  if (q.operation === 'object') {
    const o = q.object;
    if (!mask || reference || !q.locks.camera || !o || !/^[a-zA-Z0-9-]{8,50}$/.test(o.id)) fail();
    const asset = pick(ASSETS, o.kind);
    const action = pick({add: 'Add', remove: 'Remove', replace: 'Replace the single indicated nonstructural object with'}, o.action);
    if (o.quantity !== asset[3]) fail();
    const r = o.region;
    if (!r || r.left >= r.right || r.top >= r.bottom) fail();
    const area = `left ${coord(r.left)}, top ${coord(r.top)}, right ${coord(r.right)}, bottom ${coord(r.bottom)}`;
    const anchor = `${coord(o.x)} from the left, ${coord(o.y)} from the top`;
    const scale = n(o.screenHeight, .02, .75);
    const note = typeof o.note === 'string' ? o.note.replace(/[\r\n]/g, ' ').slice(0, 180) : '';
    return [...base,
      'IMAGE 1 is the exact composition and pixel registration target. Keep aspect, position, horizon, projection, crop, perspective, exposure and color grade.',
      material ? 'IMAGE 2 shows the appearance of the single target only. Do not copy its background or other objects.' : '',
      `IMAGE ${material ? 3 : 2} is the PNG location mask for edit ${o.id}; the transparent area is editable and the opaque exterior is protected. Mask bounds: ${area}. Do not modify the architecture or existing objects elsewhere inside or outside the area.`,
      o.action === 'remove' ? `${action} the single marked nonstructural object at ${anchor}. Reconstruct the background and the associated shadow or reflection. Do not add any object.` :
        `${action} ${asset[2]} and no other new subjects. Exactly ${asset[3]} new individual(s) in this edit. Ground contact is ${anchor}; visible object height is about ${(scale * 100).toFixed(1)}% of the image height, physical height cue ${n(o.height, .1, 8)} m and width cue ${n(o.physicalWidth, .01, 80).toFixed(2)} m, orientation ${n(o.rotation, -180, 180)}°. ${asset[1] === 'Люди' ? `Direct the person's gaze ${n(o.gaze, -90, 90)}° relative to the body.` : ''} Match perspective, occlusion, shadows and reflections. Keep the complete object inside the mask.`,
      asset[1] === 'Животные' ? 'The new subject is an animal. Never substitute or add any human.' : '',
      note ? 'User appearance detail for this target only: ' + note : ''
    ].filter(Boolean).join('\n');
  }
  if (q.operation !== 'scene' || q.object) fail();
  if (q.camera === 'cad') {
    if (!material || q.locks.camera) fail();
    base.push('IMAGE 2 is a technical render from the actual CAD camera. It is authoritative for visible geometry, perspective and crop. IMAGE 1 supplies photographic materials, environment and lighting. Never copy technical shading.');
    if (reference) base.push('IMAGE 3 is registered depth, brighter near and darker far. Use it as a spatial guide.');
    if (mask) {
      if (!reference) fail();
      base.push('IMAGE 4 is a registered contour image, not an edit mask. Use the linework only to preserve silhouettes and occlusions.');
    }
  } else if (q.camera === 'points') {
    if (!material || reference || mask || q.locks.camera || !q.view) fail();
    const c = q.view;
    const instructions = placementInstructions(q.objects || []);
    base.push('IMAGE 1 is the pristine source photograph and the identity authority. IMAGE 2 is a schematic camera-and-placement diagram on that same original photograph. Never copy its marks, text or cones. Infer a plausible new photographic viewpoint, not a stretched or warped version of the source.',
      `Camera ground position on original photo: ${coord(c.positionX)} from left, ${coord(c.positionY)} from top. Look at source point ${coord(c.aimX)} from left, ${coord(c.aimY)} from top. Camera height ${n(c.height,.3,12)} m, full-frame focal length ${n(c.lens,16,135)} mm, zoom cue ${n(c.zoom,1,5)}x. Relative yaw ${n(c.yaw,-90,90)}°, tilt ${n(c.pitch,-45,45)}°. Keep all structural lines straight, preserve column proportions and roof geometry. Position and aim are semantic guidance, not calibrated 3D coordinates. Reconstruct only plausibly inferred occluded portions.`,
      ...instructions,
      instructions.length ? 'Apply EVERY requested numbered edit in the new camera view, maintaining its world placement relative to the original scene landmarks; do not omit any visible requested subject. Keep all unedited subjects. Check count and type before returning.' : 'Preserve existing objects and do not introduce new ones.');
  } else {
    if (material || reference || mask) fail();
    if (q.camera === 'depth') {
      if (q.locks.camera) fail();
      const c = q.view;
      if (!c) fail();
      base.push(`IMAGE 1 is an approximate depth reprojection. Preserve its field of view and composition. Requested camera orbit ${n(c.yaw, -20, 20)}°, tilt ${n(c.pitch, -12, 12)}°, focal length ${n(c.lens, 16, 135)} mm. Fill only the visible technical grid gaps conservatively, preserving known boundaries and scene landmarks.`);
    } else if (q.camera !== 'prepared') fail();
    else base.push('IMAGE 1 is the final camera and crop reference. Preserve its field of view, framing, verticals, perspective and geometry.');
  }
  if (q.camera !== 'points') base.push('No new objects, no object removal or replacement.');
  if (!q.locks.lighting) {
    const l = q.light;
    if (!l) fail();
    const adjustments = [
      l.azimuth === null ? 'Preserve source sun azimuth.' : 'Relative sun azimuth ' + n(l.azimuth, -180, 180) + '° from the camera-facing side.',
      l.elevation === null ? 'Use elevation natural to the preset.' : 'Sun elevation ' + n(l.elevation, 0, 85) + '°.',
      n(l.intensity, 0, 100) === 50 ? '' : 'Light strength ' + l.intensity + '/100.',
      n(l.softness, 0, 100) === 50 ? '' : 'Shadow softness ' + l.softness + '/100.',
      flag(l.windows) ? 'Turn on existing window lights.' : 'Preserve existing window light state.',
      flag(l.decor) ? 'Turn on existing decorative lights.' : 'Preserve existing decorative light state.',
      flag(l.garden) ? 'Turn on existing landscape lights.' : 'Preserve existing landscape light state.'
    ];
    const preset = pick(LIGHT, l.preset)[1];
    const explicit = l.azimuth !== null || l.elevation !== null || l.intensity !== 50 || l.softness !== 50 || l.windows || l.decor || l.garden;
    base.push('LIGHT: ' + (l.preset === 'keep' && explicit ? 'Keep the source lighting character except for the explicit adjustments.' : preset) + ' ' + adjustments.filter(Boolean).join(' '));
  }
  if (!q.locks.color) {
    const l = q.light;
    if (!l) fail();
    const temperature = n(l.temperature, 2800, 9500), exposure = n(l.exposure, -2, 2), contrast = n(l.contrast, -40, 40);
    if (temperature !== 5600 || exposure || contrast) base.push(`Tone: ${temperature === 5600 ? 'Keep the source white balance' : 'color temperature target ' + temperature + 'K'}, exposure adjustment ${exposure} EV, contrast adjustment ${contrast}. Maintain natural material hues.`);
  }
  base.push('ATMOSPHERE: ' + pick(SEASON, q.season)[1] + ' ' + pick(WEATHER, q.weather)[1] +
    ' Retain the same buildings, hardscape, surroundings and planting composition. Alter only requested seasonal or weather effects.');
  return base.join('\n');
}
