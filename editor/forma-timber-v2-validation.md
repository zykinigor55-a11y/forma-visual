# Timber Studio V2 validation

- Standalone viewer with WebGL1 and a local Canvas 3D fallback. Explicit renderer status, ResizeObserver, context-loss recovery, orbit/pan/pinch, zoom and object picking.
- Four regenerated wall types. Thickness, crown pitch, end extension, perpendicular half-lap option. Corner seating flats for lafet/log; exact approved original corner meshes remain separate reference assets.
- Windows/doors retain their wall references and dimensions on regeneration. Physical openings and seating flats; casing on both sides of the wall.
- Roof covers, framing, gutters, snow guards; independent whole-roof cover selection; matching first-wall section/pitch for gable crown profiles.
- Transactional parameter validation, no geometry clearing on rejected edits; undo/redo, duplicate-wall child openings, local autosave/resume, version 1/2 JSON import, OBJ export.
- Node geometry tests: 4 types × 3 sections, finite geometry/index bounds, corner and window seating flats at 250×333 and 400×500, roofs/covers/drains/snow guards, overlapping/out-of-bounds/orphaned openings, invalid section, JSON and OBJ round trip.
- Browser checked: Canvas fallback renders default house; profile switch/undo; 400×500 section and applying it to all walls; invalid aperture rolls back; reload restores 400×500; hide roof, layout and zoom controls; narrow 390px iframe layout. Hardware WebGL and physical Samsung tablet not available in the QA browser.

Limits: advanced manufactured corner joinery is not reproduced exactly; differing pitches need visual review; automatic roof expects one closed external wall contour (draw separate roofing volumes for more complex plans). OBJ is untextured geometry; interactive render materials are not bundled in OBJ.
