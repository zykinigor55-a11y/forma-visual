# Timber Studio V2 material sources

The approved reference source files remain unchanged in their original archives.
This directory contains web-size derivatives only, not a replacement for those assets.

- cedar.jpg: resized (1024²) from forma_cedar_seamless_v14.jpg, FORMA_TIMBER_V14_APPROVED.zip.
- endgrain.jpg: resized (1024²) from forma_cedar_endgrain_v14.jpg, same archive.
- log-cedar.jpg: 1024² JPEG derivative of the embedded “Honey hewn cedar 1” image from forma_rublenoe_corner_v10.glb, FORMA_TIMBER_RUBLENOE_APPROVED.zip.
- lafet-reference.jpg / log-reference.jpg: web-size reference images from the same archives.

The editor regenerates visual wall profiles, openings, seating flats and perpendicular half-lap intersections. It does **not** load or reproduce the complete approved Norwegian/Canadian joinery meshes. Corner seat flats and opening jamb seats are geometry and are covered by tests at 250×333 and 400×500 mm. Other wall sizes are visual design parameters; no manufacturing or structural validation is claimed.

## V3 section and assembly

`lafet-approved-profile.json` contains the cross section extracted at X=0.7m from
`Wall_0` in `forma_lafet_window_v14.glb`, without changing that original asset.
The wall generator retains the polygon's longitudinal groove and crown bevels.
Window seating flats use the original V9/V14 parameters (120 / 25 / 35 mm),
rather than the earlier proportional approximation. Original corner joinery is
still a separate reference, not the editor's regenerated half-lap option.
Wood casing construction follows the approved round-log casing script: 210 mm
side boards, 35 mm thickness, butt-jointed header/lower boards; sizes adapt to the
rough opening and can be adjusted in the inspector.
