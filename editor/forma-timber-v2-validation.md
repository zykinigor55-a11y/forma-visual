# Timber Studio V2 validation

- Standalone viewer with WebGL1 and a local Canvas 3D fallback. Explicit renderer status, ResizeObserver, context-loss recovery, orbit/pan/pinch, zoom and object picking.
- Four regenerated wall types. Thickness, crown pitch, end extension, perpendicular half-lap option. Corner seating flats for lafet/log; exact approved original corner meshes remain separate reference assets.
- Windows/doors retain their wall references and dimensions on regeneration. Physical openings and seating flats; casing on both sides of the wall.
- Roof covers, framing, gutters, snow guards; independent whole-roof cover selection; matching first-wall section/pitch for gable crown profiles.
- Transactional parameter validation, no geometry clearing on rejected edits; undo/redo, duplicate-wall child openings, local autosave/resume, version 1/2 JSON import, OBJ export.
- Node geometry tests: 4 types × 3 sections, finite geometry/index bounds, corner and window seating flats at 250×333 and 400×500, roofs/covers/drains/snow guards, overlapping/out-of-bounds/orphaned openings, invalid section, JSON and OBJ round trip.
- Browser checked: Canvas fallback renders default house; profile switch/undo; 400×500 section and applying it to all walls; invalid aperture rolls back; reload restores 400×500; hide roof, layout and zoom controls; narrow 390px iframe layout. Hardware WebGL and physical Samsung tablet not available in the QA browser.

Limits: advanced manufactured corner joinery is not reproduced exactly; differing pitches need visual review; automatic roof expects one closed external wall contour (draw separate roofing volumes for more complex plans). OBJ is untextured geometry; interactive render materials are not bundled in OBJ.


## V3 application checks

- Nominal lafet polygon extracted from the original V14 GLB, with original groove
  and crown section. Exact 120mm seating flat / 25mm setback / 35mm shoulder tests
  at 250mm and 400mm wall thickness.
- Wooden window casings, independent bucks, recessed frames, gaskets, handles,
  glazing and folded sill/drip parts. Casings can be hidden or recolored per opening.
- Automatic terrace canopy volume, separate lower-roof layers, roof-linked beams
  and columns; tested on 10×12, 8×9 and 14×7 layouts.
- Rounded metal-tile ridge sections with overlaps, lower/upper valleys, cover cuts
  at valley channels, wind/eave flashings, two-row timber fascia and individual
  soffit boards. Boards remain when structural-frame display is switched off.
- Gutters, hooks, rounded pipe elbows, wall collars and lower discharge bends.
- Strip/slab foundation geometry, interior floor, waterproof layer, sloping mitred
  plinth flashing with drip return, separate terrace post footings; underground view.
- UI: per-deck roof settings, foundation controls, casing controls, component-group
  highlighting and generated component quantities. Software raster runs in a Worker;
  hardware WebGL remains the preferred path where available. Shared wall vertices
  are deduplicated without removing seating geometry.
- Browser: foundation switch, deck roof shape switch, casing finish and visibility,
  restoration, dynamic object selection; worker-ready state verified. Physical
  Samsung hardware and WebGL remain unverified in this environment.

Manufacturer assembly references (visual topology, not structural sizing):
- https://www.grandline.ru/uploads/files/instruktziya_po_montaju_metallocherepitsi_i_profnastila.pdf
- https://www.grandline.ru/uploads/files/instrukcii/vodostochnye-sistemy/grandline/instrukciya-po-montazhu-vodostochnyh-sistem-gl.pdf
- https://www.grandline.ru/uploads/files/instrukcii/fasadnye-materialy/fasadnye-paneli/instrukciya-po-montazhu-fasadnyh-panelei-gl.pdf

Foundation depth and widths are user-specified visualization dimensions. No bearing,
soil/frost or reinforcement analysis is performed. Original full corner joinery is
not yet the configurable editor joint. OBJ exports geometry without texture files.


## V4 editing and interface verification — 2026-11-30

- Shared wall endpoints move together; local orthogonal constraints preserve rectangular contours, including rotated rectangles. Numeric wall length and endpoint dragging use the same operation.
- Automatic roof volumes follow wall edits; explicitly attached secondary volumes scale with house bounds. Moving a roof manually detaches its footprint. Arbitrary manual roofs remain independent.
- Complementary corner notches now use wall directions instead of a world-X threshold. This is a half-lap approximation, not a verified proprietary Norwegian lock.
- New checks identify loose endpoints, unsupported non-right corners, mismatched crown pitch/base and narrow opening piers. Existing roof warnings appear in the same panel. These checks do not establish structural safety.
- Numeric changes survive object selection and are applied before JSON/OBJ download; invalid projects restore the complete previous document.
- Picking compares barycentric depth at the actual pointer location, matching raster occlusion.
- UI has three focused tool groups, searchable objects, explicit wall length, advanced coordinates and a mobile inspector sheet.
- Automated geometry regressions passed: all four wood families, three sections each, exact approved jamb dimensions at 250/400 mm, roof/accessory/foundation fixtures at three sizes, rotated shared-wall editing, roof resizing and crossing-triangle picking.
- Browser checks passed: 10→11 m resize and opposite-wall propagation; Undo; rejection and rollback of a 0.3 m wall containing windows; pending changes applied when selecting another wall; tool filtering; 390 px iframe without horizontal overflow; mobile inspector open/close.
- Tested cloud browser uses software rendering. Hardware WebGL and physical Samsung tablet performance remain unverified. Complex roof height steps still require checking; roof warnings are retained.
