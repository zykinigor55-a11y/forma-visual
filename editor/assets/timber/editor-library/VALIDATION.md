# Approved template mesh validation

Node-like JavaScript execution of the actual repository scripts and exact uploaded Git blobs. Test fixture: rectangular 10×12m, 4 walls, 9 apertures, gable roof. Checks: finite vertices, valid indices, no source mesh vertices inside apertures, four template-backed walls per supported type, round log fallback. No browser or visual test yet. 

```json
[
  {
    "type": "lafet",
    "w": 0.25,
    "lod": "LOD1",
    "walls": 4,
    "faces": 214704,
    "vertices": 177567,
    "openingIntrusion": false,
    "valid": true,
    "ms": 3045,
    "warnings": []
  },
  {
    "type": "lafet",
    "w": 0.4,
    "lod": "LOD1",
    "walls": 4,
    "faces": 114011,
    "vertices": 103000,
    "openingIntrusion": false,
    "valid": true,
    "ms": 1761,
    "warnings": []
  },
  {
    "type": "glulam",
    "w": 0.24,
    "lod": "LOD1",
    "walls": 4,
    "faces": 91752,
    "vertices": 138900,
    "openingIntrusion": false,
    "valid": true,
    "ms": 1228,
    "warnings": []
  },
  {
    "type": "log",
    "w": 0.626,
    "lod": "LOD1",
    "walls": 4,
    "faces": 736556,
    "vertices": 480045,
    "openingIntrusion": false,
    "valid": true,
    "ms": 10211,
    "warnings": []
  },
  {
    "type": "log",
    "w": 0.626,
    "lod": "LOD2",
    "walls": 4,
    "faces": 555095,
    "vertices": 366864,
    "openingIntrusion": false,
    "valid": true,
    "ms": 7758,
    "warnings": []
  },
  {
    "type": "round",
    "w": 0.28,
    "lod": "LOD1",
    "walls": 0,
    "faces": 0,
    "vertices": 33842,
    "openingIntrusion": false,
    "valid": true,
    "ms": 329,
    "warnings": []
  }
]
```
