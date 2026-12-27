"""Assemble the browser-only WebXR build on Render."""
from pathlib import Path
from hashlib import sha256
from io import BytesIO
from zipfile import ZipFile

data = b"".join(p.read_bytes() for p in sorted(Path(".").glob("game.part*")))
if sha256(data).hexdigest() != "f761bf62d6e7d40848130c7acbfa63801bacc6e56b6340fb92cde3faef0cdda4":
    raise ValueError("Invalid bundle")
with ZipFile(BytesIO(data)) as game:
    for name in game.namelist():
        if Path(name).is_absolute() or ".." in Path(name).parts:
            raise ValueError(name)
    game.extractall("public")
root = Path("public")
for name in ["index.html", "app.js", "xr.js", "models/mixer_lod1.glb"]:
    if not (root / name).is_file():
        raise FileNotFoundError(name)
print("Olivier v12 ready.")
