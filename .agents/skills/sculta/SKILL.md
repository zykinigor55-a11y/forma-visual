---
name: sculta
description: Create real editable 3D geometry with the pinned Sculta (Forma) CLI. Use for requests such as «открой скульпта», «открой Sculta», «сделай 3D модель через Sculta», and geometry tasks explicitly requesting this engine.
---
# Sculta workflow for FORMA VISUAL

The engine is the upstream GPL-3.0-or-later Sculta project (https://github.com/wrong-nebula/sculta), unrelated to the FORMA VISUAL brand. Pin the tested version 0.4.6.

1. Reuse an existing verified Linux x86_64 executable if available. Otherwise run `python3 tools/sculta/bootstrap.py` from the repository root, optionally passing the local `forma-linux-x86_64-musl.tar.gz` archive. In an offline sandbox, the archive must be attached or already present. The installer checks the exact SHA-256 of the previously tested archive. Never bypass it silently.
2. Run the returned executable with `--version` and `spec` to get its native modeling syntax. Use `spec --topic curves`, `deform`, `uv`, or `scene` as needed.
3. Establish real dimensions, reference sources, materials and independent named parts. Save original editable .forma source. Do not substitute image generation for 3D modeling.
4. Evaluate with strict geometry checks, explicit units and full-scene export, e.g. `forma eval --strict --scene --unit mm --out model.glb --render preview.png model.forma`. Run critique/lint and inspect the preview. Report warnings, approximate dimensions and unverified details.
5. Deliver .forma source, .glb for the web editor and preview; optional .obj/.stl/.step/.blend when requested and verified. Keep output assets separate from the live site unless the user requests publication.
6. If the engine cannot run, say so and request the archive instead of pretending it was installed or substituting a generated picture.

The GitHub repository stores the workflow and bootstrap, not the third-party binary itself. Ordinary ChatGPT conversations do not automatically load a GitHub skill; fetch this file if available when the activation phrase is used. Codex with the repository opened can discover this repository-local skill.
