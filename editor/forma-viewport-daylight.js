// Scoped to interactive frames. Capture and authored light settings use the original values.
export function daylightWeight(height, view) {
 if (view === 'walk') return 1;
 const t = Math.max(0, Math.min(1, (height - 3) / 13));
 return 1 - t * t * (3 - 2 * t);
}

function mixNeutral(color, neutral, amount) {
 color.r += (neutral - color.r) * amount;
 color.g += (neutral - color.g) * amount;
 color.b += (neutral - color.b) * amount;
}

export function beginViewportDaylight(scene, renderer, amount, keepShadows) {
 const sun = scene.getObjectByName('sun');
 if (!sun?.castShadow || sun.intensity <= 0 || (!amount && !keepShadows)) return null;
 if (!amount && renderer.shadowMap.enabled) return null;
 const sky = scene.getObjectByName('forma-sky-fill');
 const bounce = scene.getObjectByName('forma-bounced-fill');
 const shadowMap = renderer.shadowMap;
 const shadows = shadowMap.enabled;
 const exposure = renderer.toneMappingExposure;
 const sunColor = sun.color.clone();
 const sunIntensity = sun.intensity;
 const skyColor = sky?.groundColor.clone();
 const skyIntensity = sky?.intensity;
 const bounceColor = bounce?.color.clone();
 const bounceIntensity = bounce?.intensity;
 const shadowIntensity = sun.shadow.intensity;

 // Reduce the warm cast and specular clipping on white façades. Keep the sun vector.
 mixNeutral(sun.color, 1, amount * .61);
 sun.intensity *= 1 - amount * .045;
 renderer.toneMappingExposure *= 1 - amount * .018;
 sun.shadow.intensity *= 1 - amount * .025;
 if (sky) {
  mixNeutral(sky.groundColor, .17, amount * .48);
  sky.intensity *= 1 + amount * .13;
 }
 if (bounce) {
  mixNeutral(bounce.color, .83, amount * .62);
  bounce.intensity *= 1 + amount * .36;
 }
 if (keepShadows && !shadows) {
  shadowMap.enabled = true;
  if (!sun.shadow.map) shadowMap.needsUpdate = true;
 }

 return () => {
  sun.color.copy(sunColor);
  sun.intensity = sunIntensity;
  sun.shadow.intensity = shadowIntensity;
  renderer.toneMappingExposure = exposure;
  shadowMap.enabled = shadows;
  if (sky) {
   sky.groundColor.copy(skyColor);
   sky.intensity = skyIntensity;
  }
  if (bounce) {
   bounce.color.copy(bounceColor);
   bounce.intensity = bounceIntensity;
  }
 };
}
