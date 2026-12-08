# FORMA GLASS / R03
20 original procedural glassware assets. Dimensions in metres, origin at the bottom centre. 60 GLB files: 20 standard, 20 lower-detail, 20 extra-mesh packs. Each standard and LOD GLB contains the default drink, and ice/bubbles where appropriate. Previews are offline mesh renders, not generated images and not screenshots of the Three.js viewer.

## Viewer
Unzip, open a terminal in this directory, run `python -m http.server 8000`, and open `http://localhost:8000/viewer.html`. Internet access is needed for the Three.js CDN imports. Choose model, drink, level, ice count, tint, garnish and detail. The renderer is screen-space WebGL, not an offline path tracer. Runtime transparent layers may render differently from the offline preview.

## Three.js integration
```js
import { loadGlass, GLASS_FILLS, GLASS_TINTS, GARNISH } from './glass-fill.js';
const entry = catalog.items.find(x => x.id === '05');
const glass = await loadGlass(THREE, gltfLoader, entry, '/assets/glass/', { lod: true });
scene.add(glass.root);
glass.setFill('whiskyIce');
glass.setLevel(0.35); // fraction of inner bowl height (not volume), 0–0.97
 glass.setIce(3);
glass.setIceSize("large"); // small | standard | large (constrained by vessel)
glass.setVolumeMl(120); // optional volume-based fill; bowl capacity limited
glass.setTint('graphite');
glass.setGarnish('orange');
const saved = glass.getSettings();
// After reloading the same asset:
glass.restore(saved);
```
R03 adds rounded lips, revised diamond grooves, optical color corrections, internal ice inclusions, and instanced runtime bubbles. Size and fill volume are constrained by the interior profile; the volume is an approximation that does not subtract ice displacement. The runtime rebuilds the fluid mesh using the vessel profile, not by scaling a fixed shape. Ice is generated as rounded irregular meshes; tiny air inclusions are separate meshes. Garnish is procedural runtime geometry. The standalone GLBs contain only default contents; dynamic controls require the JS module. `root.userData.anchor` identifies the bottom-centre attachment reference; surface snapping itself must be supplied by the editor. Set `{lod:true}` for lighter geometry. Use scene environment lighting for dielectric materials. Actual transparency quality and performance need to be tested in the target WebGL engine and on the target device. The LOD mode is a manual choice, not automatic distance switching.

## QA
All 60 GLBs checked for valid header, finite geometry, loading through trimesh; all original solid meshes checked for watertightness, positive volume and consistent winding. Ice vertex positions checked against the vessel interior profile. JavaScript module and viewer script syntax checked with Node. The offline previews use a simplified dielectric ray renderer, not a fully unbiased path tracer. Screen-space transmission approximates thickness and nested transparent media; it cannot guarantee physically exact refraction or caustics. The browser viewer has not been run end-to-end on the target tablet/editor. This archive is not deployed to FORMA VISUAL.


### FORMA VISUAL integration

The collection is installed in the interior editor (`editor/forma-interior-lab.html`) under Декор → Бокалы и стаканы. In walk mode use the Декор menu to place glassware on supporting surfaces and select the placed object to edit its drink settings. The standalone preview is `viewer.html`. Browser/device QA is separate from the successful asset build.
