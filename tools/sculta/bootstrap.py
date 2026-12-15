"""Install the tested Forma/Sculta CLI for Linux x86_64.
Usage: python3 bootstrap.py [path/to/forma-linux-x86_64-musl.tar.gz]
Uses official release on GitHub if no local archive is provided.
No third-party executable is committed to this repository.
"""
import hashlib
import io
import os
from pathlib import Path
import platform
import subprocess
import sys
import tarfile
import urllib.request

VERSION = "0.4.6"
ARCHIVE = "forma-linux-x86_64-musl.tar.gz"
SHA256 = "28716daf052b2cbb61773b75af420fb7f5ccf04e3617fb230baa583d2966fcd4"
URL = "https://github.com/wrong-nebula/sculta/releases/download/v" + VERSION + "/" + ARCHIVE
ROOT = Path(os.environ.get("SCULTA_HOME", str(Path.home() / ".local" / "share" / "forma-sculta" / VERSION))).expanduser()
BIN = ROOT / "forma"

def main():
    if platform.system() != "Linux" or platform.machine() not in ("x86_64", "AMD64"):
        raise SystemExit("This pinned installer supports Linux x86_64 only.")
    local = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if local is None:
        local = next((p for p in (Path.cwd() / ARCHIVE, Path("/mnt/data") / ARCHIVE) if p.is_file()), None)
    if local is not None:
        data = local.read_bytes()
    else:
        try:
            with urllib.request.urlopen(URL, timeout=30) as resp:
                data = resp.read()
        except Exception as exc:
            raise SystemExit(f"Download unavailable: {exc}. Attach {ARCHIVE} and retry.")
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise SystemExit("Archive SHA-256 does not match the previously tested upload. Do not execute it.")
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
        members = [m for m in archive.getmembers() if m.isfile() and m.name in ("forma", "./forma")]
        if len(members) != 1:
            raise SystemExit("Unexpected archive layout.")
        executable = archive.extractfile(members[0]).read()
    ROOT.mkdir(parents=True, exist_ok=True)
    tmp = ROOT / "forma.tmp"
    tmp.write_bytes(executable)
    tmp.chmod(0o755)
    tmp.replace(BIN)
    version = subprocess.check_output([str(BIN), "--version"], text=True).strip()
    if VERSION not in version:
        raise SystemExit("Unexpected executable version: " + version)
    print(version)
    print(BIN)

if __name__ == "__main__":
    main()
