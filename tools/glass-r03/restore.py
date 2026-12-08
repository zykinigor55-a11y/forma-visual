import base64, gzip, hashlib, json
from pathlib import Path
root = Path(__file__).resolve().parent
payload = ''.join((root / f'source-{i:02}.b64').read_text().strip() for i in range(6))
assert len(payload) == 23356, 'Unexpected source bundle size'
raw = gzip.decompress(base64.b64decode(payload, validate=True))
assert hashlib.sha256(raw).hexdigest() == 'bd82aa04dd8ea07a1761c776fef21dedaecce1935ae93d7ee757a6595a949ea5', 'Approved source checksum mismatch'
files = json.loads(raw)
assert set(files) == {'build.py','render.py','glass-fill.js','viewer.html','README.md'}
for name, content in files.items():
    (root / name).write_bytes(content.encode('utf-8'))
    print('Restored',name)
