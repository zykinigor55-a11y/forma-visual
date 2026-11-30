# FORMA ROOF V4 — validation

Isolated development module. Main editor and approved timber source GLBs unchanged.

Code-level tests (mock DOM, not real browser): L, T, U, convex pentagon and concave diagonal preview; cover change, direct edit handler, undo. T-shaped tile test generated 25,670 vertices and 2,870 parts; all exported vertex coordinates finite and all face indices valid. Native WebGL rendering and touch operation not independently verified.

Concave diagonal roof uses subdivided nearest-boundary height approximation, not straight skeleton. Exact ridges, valleys, offsets and roof components are not enabled for that approximation. Convex and orthogonal cases use V3 planar envelope.

Gable and extension profiles are sampled from the approved glulam V4, lafet V14, round cedar V10 and rounded V1 GLB cross sections (some profiles simplified). Full source meshes, UV textures, interlocking joinery and structural details not integrated. Roof parts use generic solid visual geometry, not manufacturer-specific engineered systems; no structural load or hydraulic capacity checks. Snow guards, gutter/downpipe layout and soffits require geometry and placement review. OBJ is a component mesh export, not guaranteed manifold solid.

Files: roof-lab-v4.html, roof-core-v3.js, roof-kit-v4.js, roof-view-v4.js. GitHub Pages availability unconfirmed. No claim of 9/10 readiness.
