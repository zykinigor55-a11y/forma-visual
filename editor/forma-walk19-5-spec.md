# WALK 19.5 — Natural Satin + Daylight GI

## Scope
WebGL only; keep approved six independent oak albedos, no Banana changes, no changes to curtains or furniture. Preserve WALK 19.4 and user projects.

## Implementation
- Daylight transport: 8 diffuse bounces; lightmaps 5 texels/m and 56 rays per patch, photo 8 texels/m and 96 rays. Use estimated linear oak reflectance 0.43 for the structural floor instead of the dark seam material. Track paths touching the floor separately for subtle warm bounce; separate sky and sun weights. Invalidate old bake cache.
- Sky: modest increase in daylight contribution; contact radius 0.42 m and limited AO strength; soften sun shadow filter. No change to exposure or light direction by default.
- Natural Satin Oil: base roughness multiplier 0.72 with existing grain-derived maps (effective typical ~0.5), normal scale 0.27, clearcoat 0.08, IOR 1.48, material anisotropy 0.19. Bevel rougher than face. Keep 6 separate albedo, normal, roughness and dielectric specular maps, no touching identical patterns.
- Physical UV reference 1.38 x 0.1725 m: crop short boards with stable offsets, mirror-repeat beyond source dimensions; reference is an artistic scale, not calibrated scan. Maintain geometry and actual procurement dimensions.
- Bevel width >=1.3 mm, joint >=0.55 mm (retain proven geometry); soften bevel tint and improve oblique texture filtering, close-view DPR cap 1.5. Check distant seam aliasing visually; no claim it is fully eliminated.
- Layout update preserves valid walk camera position, orientation and FOV; fallback to existing floor camera if invalid.
- Preserve straight third/half/random, English herringbone and French chevron and costs.

## Acceptance
1. Compare same camera and light settings against 19.4. White walls have natural gradients and floor bounce; no blown highlights or black corners.
2. Low camera looking toward window: broad soft satin reflection moves with camera; individual board grain remains recognizable, no mirror effect.
3. Herringbone / chevron: physical scale, no neighbor repetitions; check clipped ends and seams.
4. Inspect contact under furniture and distant seams; no persistent dotted line or z-fighting.
5. Switching layout must retain valid camera pose, chosen room, and fill fields.
6. Test phone GPU load, cached GI, shader errors, and render after settling. Existing WebGL fallback remains.
7. Compare daytime and evening before promoting to main editor.

## Verification status
Worker transport synthetic test and JavaScript parsing passed. Real browser render, shader compilation, mobile performance and visual acceptance remain unverified. GI is approximate diffuse transport, not full RGB path tracing. Planar reflection is updated when camera settles; native anisotropy is not a guarantee of directional planar blur. 
