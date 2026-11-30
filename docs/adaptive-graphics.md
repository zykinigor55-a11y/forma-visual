# Adaptive outdoor viewport — R380

Layout uses screen size, orientation and touch controls. GPU budgets use GPU
capabilities, optional RAM/CPU hints, CPU submission cost and, when available,
asynchronous WebGL2 disjoint timer queries. Missing Safari device-memory hints
do not imply a weak phone. Manual quality overrides automatic selection;
context-loss recovery retains the conservative profile.

Outdoor changes:

- Directional solar penumbra uses light-space blocker separation, the shadow
  camera depth range, world units per shadow texel and apparent solar angle.
  This reuses the existing eight blocker taps. Spotlights retain their filter.
- Overcast weather increases source diffusion without modifying saved settings.
- The primary scene approximates ground bounce through the sky's lower
  hemisphere, removing the unoccluded directional lamp below the terrain.
- Mobile shadow prioritization always retains architecture, honors authored
  non-casters and uses hysteresis for nearby plant selection. Distant expensive
  imported plant casters may still be excluded under the mobile budget.
- GTAO/SSGI resolution and sample count follow the selected budget. Phones use
  SSAO; capable tablets can use GTAO/SSGI. These remain screen-space
  approximations, not full global illumination.

Automatic quality reduces after sustained overload, recovers only after
sustained headroom and does not upgrade from sparse idle frames. Resolution
changes are deferred during motion recording. Main solar/environment colours
and exposure do not depend on the performance tier. Project coordinates,
geometry, placements and measurements are not modified by the controller.

The nominal targets are 30 fps on mobile devices and 60 fps on desktop, with a
24 fps portable economy profile. Targets are not measured performance promises.
The existing diagnostic `FORMA_ADAPTIVE_LIGHT_R256()` reports CPU time and
optional GPU time separately from the target frame rate.

Validation: `node --test tests/adaptive-viewport.test.mjs` checks 14 cases,
including production integration, 60 Hz timestamp rounding, overload/recovery,
Safari hints, rotation, manual overrides, shadow hysteresis and disjoint queries.
Inline scripts pass Node syntax checking. Shader injection was checked against
the official Three.js r180 chunks. GPU rendering, visual quality and actual
phone/tablet frame rates still need real-device verification; the review browser
cannot create a WebGL context.
