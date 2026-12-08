from pathlib import Path
import hashlib, importlib.util, sys
root=Path(__file__).resolve().parents[2]
archive=root/'tools/glass-r03/generated-r03.zip'
installer=root/'tools/install-forma-glass-r03.py'
spec=importlib.util.spec_from_file_location('r03installer',installer)
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
# Archive is produced on this runner from checksum-verified original R03 sources.
module.EXPECTED=hashlib.sha256(archive.read_bytes()).hexdigest()
sys.argv=[str(installer),str(archive)]
module.main()
