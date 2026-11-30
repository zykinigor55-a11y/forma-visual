# Current editor implementation · Timber Studio V3

The shared application entry is `editor/forma-timber-studio-v1.html` (stable URL).
The V3 scripts now regenerate configurable timber walls, physical window/door openings,
wooden casings and jamb seats; terrace canopies; complete roof finishes; strip/slab
foundation geometry with waterproofing and a mitred metal plinth flashing.

Lafet wall section is extracted directly from approved V14 `Wall_0` geometry.
Approved nominal jamb seats retain 120 mm flats, 25 mm setback and 35 mm transition.
These dimensions are also checked after changing wall thickness. Casings use the
board assembly of the approved round-log reference, with selectable graphite or
natural timber finish. The complete approved original corner joint meshes remain
separate references; the editor corner option is a regenerated visual half-lap.

See `forma-timber-v2-validation.md` for current checks and implementation limits.
The following is the original reference archive record, retained for provenance.

# FORMA TIMBER — wooden house section

Approved references: lafet V14, handcrafted round log corner V10 and window V11, glulam V4. Preserve originals.

Size tests accepted 2026-11-30 for visual comparison only: glulam 400x500 mm (profile regeneration); lafet 400x500 mm and round log diameter 800 mm (mesh transformation prototypes, not validated parametric joinery). Rounded log V1 is a new unapproved visual prototype with nominal diameter 280 mm, machined saddle and longitudinal groove, no hand-hewn flats. Proposed diameter range 160–400 mm.

## Binary archive supplied separately
FORMA_TIMBER_SIZE_TESTS_AND_ROUNDED_V1.zip, 66779608 bytes. ZIP CRC checked. The following assets have not been uploaded as binary files to GitHub; this record is not a binary backup.

| Asset | Bytes | SHA-256 |
|---|---:|---|
| timber_test/glulam_400x500.glb | 4829872 | f599417af917901fedd1fc6ac96c314eac7cc086ae95b364f03ebb68acf56e4b |
| timber_test/lafet_400x500.glb | 23481360 | 4d4e6cb824b7f029978c98d17c582810632de8fad9e5c7d90d740dc383cccad5 |
| timber_test/log_800.glb | 40486372 | 83db5ada650e33bf69da08337c3ffa16777a71ef36d8993f3ed131050f33f498 |
| forma_rounded_log_v1.glb | 5475320 | 1a09ee0cc9589bc37899f667e98f026e975a5101cece2a4738d668d558182091 |
| build_rounded_log_v1.py | 2694 | 4ebef49fd8b46c03454986357e9562d2a825281620ac5d82bb86f06956d273c9 |

## Proposed editor architecture (not implemented)
Walls: 4 types; per-wall section, crown height, material, corner joint, extension length per crown, window and door cuts. Maintain wall reference lines and openings when regenerating; handle partial crowns, collision and UV scale explicitly.
Roof: separate roof geometry (gable, hip, shed, multi-slope), slope and overhangs, ridge and valleys. Timber subsystem: stepped gable crowns, ridge and intermediate purlins, projecting crowns and brackets, cylindrical or rectangular posts, beams; snapping to wall axes and roof planes. Covering: rafters, eaves/soffits, roofing, ridge caps, flashing, snow guards, gutters. Visual-only not engineered design; structural sizing and settlement/sliding connections need independent professional validation.
