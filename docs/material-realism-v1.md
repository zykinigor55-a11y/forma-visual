# R384 material and light refinement

Architecture, stone, soil and bark receive cached, metre-scaled micro height and roughness. One extra texture sample per affected fragment; shared 128px textures on portable devices, 256px on desktops. Detail fades with distance. Existing albedo, normal/roughness maps, UVs, geometry and document coordinates remain authoritative.

Glass and water use restrained roughness and reflection intensity; foliage keeps shadow-aware thin transmission without the former backface colour lift. This is a real-time approximation, not path tracing or full subsurface transport. Existing contact AO and R383 sunlight shafts are retained without adding another full-screen pass.

Local glass reflections capture a single cubemap face per idle step. Portable capture requires high tier, fresh measured GPU time below 10ms, CPU below 10ms, at most 12 plants and no interaction. Default portable standard tier does not capture. Face budget overruns abort; an incomplete cubemap is never attached. Cube size is 32px portable / 128px desktop. Existing water reflection fallback remains unchanged.

`?scene=material-lab-v1&v=384` opens a separately stored comparison scene with ALFA house, birch, lawn, paving and pond. It does not replace the active project.

Validation: Node tests cover texture continuity, preserved authored inputs, shader hook assembly, material calibration, reflection scheduling/budget failure and isolated scene creation. Existing adaptive-light tests also run. Browser environment cannot create WebGL, so actual appearance, compiled GPU shaders and FPS on Galaxy Tab S10 Ultra / Chrome require device verification. Banana generation/capture code is unchanged; no paid generation was run.
