# Tablet performance and sunlight update

The reported device is Samsung Galaxy Tab S10 Ultra in Chrome. This change does
not infer GPU performance from its RAM or CPU core count. Automatic graphics
starts at Standard and only promotes after sustained measured headroom.

Portable budget:

- Fixed shadow map per tier: 1024 or 2048, independent of camera motion.
- Standard starts at a 1.1-million-pixel cap and a 0.9 maximum pixel ratio.
- Quarter-dimension, six-sample SSAO remains available during camera motion.
- No automatic desktop GTAO, SSGI, TAA or six-view local reflection capture.
- Solar blocker search uses four taps on portable devices, eight on desktop.
- Mild clear-sky fill reduction and canopy ambient depth improve separation
  without changing the sun, exposure, albedo, saturation or measured geometry.

The governor measures all work inside the submitted animation frame, plus GPU
time where available. Continuous-frame intervals also detect jank outside the
render call. Severe stalls trigger an immediate downgrade. Long gaps reset
promotion history but cannot erase an actual overload. Background-tab pauses
do not count as continuous motion frames.

Sun rays have mirrored controls in the existing desktop and quick sun panels,
with a restrained default of 18%. They use the existing alpha-tested depth to
approximate screen-space atmospheric scattering through real occluder gaps.
They need visible foliage, direct sunlight and a source in front of the camera;
they disappear in motion, overcast/rain, at night and in economy mode. Their
buffer is at most 192 pixels on its longest side on portable devices, 384 on
desktop. No additional scene render or billboard beam geometry is used. This
is a screen-space approximation, not full volumetric light transport.

Validation: 24 unit/integration cases cover overload recovery, long stalls,
continuous-frame jank, portable motion/rest buffer stability, ray conditions,
shader assembly, resource disposal and small render-target budgets. Scripts
pass Node syntax checks. The review browser cannot create a WebGL context, so
visual appearance, shader compilation on the device and actual S10 Ultra frame
rates are not claimed as verified. The nominal portable goal is 30 fps.

Banana prompt, paid-request code, capture and result-processing functions are
unchanged. No paid image-generation requests were submitted.
