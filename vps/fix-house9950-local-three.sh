#!/usr/bin/env bash
set -Eeuo pipefail
export LC_ALL=C
exec 9>/run/lock/forma-interior-photo-n3.lock
flock -n 9 || { echo "Another update is running"; exit 1; }
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,urllib.request,urllib.parse,re,json,tarfile,io,hashlib,base64,tempfile,shutil,os,datetime
root=pathlib.Path(sys.argv[1]).resolve(); editor=root/'editor'; html=editor/'forma-house9950-review-r38.html'
repo='https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual/f14a9661e66fbe4ce6bc9b69e59d178e9882ec26/'
site='https://abstract-soothing-wheat.mchost.tools/forma-visual/'
vendor=editor/'vendor'/'three-0.169.0'
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'FORMA deployment verification','Cache-Control':'no-cache'}),timeout=45) as r:
        return r.read(),r.headers.get_content_type()
def js(data):
    return bool(data.strip()) and not data.lstrip().lower().startswith((b'<!doctype',b'<html',b'<?xml'))
source=html.read_text(encoding='utf-8')
if 'openHousePhotoN3' not in source: raise SystemExit('Expected R38.31 or newer; no change')
if 'R38.32' in source: print('R38.32 already present; verifying dependencies')
with tempfile.TemporaryDirectory() as d:
    stage=pathlib.Path(d)
    if not (vendor/'build/three.module.js').is_file():
        print('Downloading pinned Three.js 0.169.0 from npm',flush=True)
        meta=json.loads(get('https://registry.npmjs.org/three/0.169.0')[0])
        tgz=get('https://registry.npmjs.org/three/-/three-0.169.0.tgz')[0]
        expected=meta['dist']['integrity']
        if expected != 'sha512-'+base64.b64encode(hashlib.sha512(tgz).digest()).decode(): raise SystemExit('Three.js integrity mismatch')
        tree=stage/'vendor'
        with tarfile.open(fileobj=io.BytesIO(tgz),mode='r:gz') as t:
            for m in t:
                if not m.isfile() or not (m.name.startswith('package/build/') or m.name.startswith('package/examples/jsm/')): continue
                rel=pathlib.PurePosixPath(m.name).relative_to('package')
                if '..' in rel.parts: raise SystemExit('Unsafe package path')
                dest=tree.joinpath(*rel.parts);dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(t.extractfile(m).read())
        if not (tree/'build/three.module.js').is_file(): raise SystemExit('Incomplete Three.js package')
        vendor.parent.mkdir(parents=True,exist_ok=True)
        if vendor.exists(): raise SystemExit('Partial vendor directory already exists; no HTML change')
        shutil.copytree(tree,vendor)
    maps=re.search(r'<script\s+type="importmap">\s*(.*?)\s*</script>',source,re.S)
    if not maps: raise SystemExit('Import map not found')
    im=json.loads(maps.group(1)); im['imports']['three']='./vendor/three-0.169.0/build/three.module.js';im['imports']['three/addons/']='./vendor/three-0.169.0/examples/jsm/'
    updated=source[:maps.start(1)]+json.dumps(im,separators=(',',':'))+source[maps.end(1):]
    updated=updated.replace('R38.31','R38.32')
    module=re.search(r'<script\s+type="module">([\s\S]*?)</script>',updated)
    if not module: raise SystemExit('3D module not found')
    pattern=re.compile(r'''(?:\bimport\s+(?:[^;'"]*?\sfrom\s*)?|\bexport\s+[^;'"]*?\sfrom\s*)['"]([^'"]+)['"]''')
    visited=set(); failures=[]; repaired=[]
    def visit(spec,parent):
        if spec=='three': p=vendor/'build/three.module.js'
        elif spec.startswith('three/addons/'): p=vendor/'examples/jsm'/spec[len('three/addons/'):]
        elif spec.startswith('.'): p=parent.parent/spec.split('?')[0].split('#')[0]
        else:
            if spec.startswith(('https://','http://')): print('EXTERNAL',spec,flush=True)
            return
        p=p.resolve()
        if not p.is_relative_to(root): raise SystemExit('Dependency outside site: '+str(p))
        if p in visited: return
        visited.add(p); rel=p.relative_to(root).as_posix()
        if not p.is_file():
            if p.is_relative_to(vendor): failures.append('Missing vendor '+rel);return
            print('RESTORE MISSING',rel,flush=True)
            try:
                data,ct=get(repo+urllib.parse.quote(rel,safe='/'))
                if not js(data): raise ValueError('Not JavaScript')
                p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data);repaired.append(rel)
            except Exception as e: failures.append(rel+': '+str(e));return
        data=p.read_bytes()
        if not js(data): failures.append('Invalid local module '+rel);return
        try:
            served,ct=get(site+urllib.parse.quote(rel,safe='/')+'?verify=3832')
            if ct not in ('application/javascript','text/javascript','application/ecmascript','text/ecmascript') or not js(served): raise ValueError('Wrong MIME/body: '+ct)
            if served!=data: raise ValueError('HTTP content differs from disk')
        except Exception as e: failures.append('HTTP '+rel+': '+str(e))
        for sub in pattern.findall(data.decode('utf-8',errors='replace')): visit(sub,p)
    for spec in pattern.findall(module.group(1)): visit(spec,html)
    print('Dependencies checked:',len(visited),'restored:',len(repaired),flush=True)
    if failures:
        for fail in failures: print('FAILED',fail)
        raise SystemExit('Dependency check failed; original HTML preserved')
    backup=root.parent.parent/'backups'/('house-local-three-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
    backup.mkdir(parents=True,exist_ok=True);shutil.copy2(html,backup/html.name)
    temp=html.with_suffix('.html.new');temp.write_text(updated,encoding='utf-8');os.chmod(temp,0o644);os.replace(temp,html)
    try:
        served,ct=get(site+'editor/'+html.name+'?verify=3832-'+str(os.stat(html).st_mtime_ns))
        if b'R38.32' not in served or b'./vendor/three-0.169.0/build/three.module.js' not in served: raise ValueError('Live HTML version not verified')
    except Exception:
        shutil.copy2(backup/html.name,html);raise
    print('R38.32 INSTALLED; Three.js served locally; backup:',backup)
PY
