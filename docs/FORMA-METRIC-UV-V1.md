# FORMA METRIC UV V1
## Standard
- Texture physical width/length in metres; never normalize a rigid object to 0..1 merely because its size changes.
- Oak06 uses the declared 1.6 m x 0.2 m tile (8:1). Square FORMA V2 uses 1.2 m x 1.2 m; these are default virtual tile dimensions, not measured manufacturer dimensions.
- For generated rigid geometry, split UV at face projection changes; preserve geometry shape and original normals. Assign longitudinal grain by part orientation. Independent cross-cut end-grain material only for explicitly solid wood; veneer/panel uses longitudinal edge mapping without fake plywood layers. The current cross-cut texture is procedural and color-matched, not a scan of the actual board.
- Keep floor board atlases, existing imported GLB UV, material slots and authored seams; for arbitrary meshes use measured UV scale per slot instead of destructively remapping.
- All available PBR maps use the same transform. Material brush auto-fit supports generated box/rounded box/cylinder/plane; restore original geometry when clearing assignment. Complex authored UV islands need separate QA/re-authoring where distorted.
- First integration: oak showcase table, shared-library window reveals, shared-library wardrobe panels and material brush. Do not modify lighting, exterior render or existing floor UV.
- R03.3: retain glass transmission, reduce stochastic coverage of whisky and ice; still drinks have no generated carbonation. Nano Banana interior manifest includes exact per-glass settings and wood grain metadata. AI result can still deviate; compare with source viewport.
## Acceptance
Compare rectangular and round solid wood objects, thick/thin edges, veneer panels, arbitrary materials, existing imported objects and mobile. Verify scale, direction, crispness, no regressions in magnetic placement. Unit-test UV coordinates and syntax. Actual visual validation and device performance are required before approving quality.