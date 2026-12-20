#!/usr/bin/env python3
"""FORMA: optimize PWA startup without changing switch, icon or editor HTML."""
import fcntl, os, stat, tempfile, shutil, sys, time, subprocess
from pathlib import Path
ROOT=Path('/var/www/html/forma-visual/editor')
P=ROOT/'forma-pwa-sw.js'
B=Path('/srv/forma-visual/backups')
URL='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'
OLD="// FORMA R36.14.4: network-first (no persistent cache) for editor navigation and release checks.\nself.addEventListener('install',()=>self.skipWaiting());\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',e=>{\n const r=e.request,u=new URL(r.url);\n if(r.method!=='GET'||u.origin!==self.location.origin)return;\n const scope=new URL(self.registration.scope);\n if(!u.pathname.startsWith(scope.pathname))return;\n const release=u.pathname===new URL('forma-release.json',scope).pathname;\n const updateCheck=u.pathname===new URL('forma-preview.html',scope).pathname&&u.searchParams.has('_update');\n if(r.mode==='navigate'||release||updateCheck)e.respondWith(fetch(r,{cache:'no-store'}));\n});\n".encode()
NEW="// FORMA: parallel navigation preload; keep live release checks network-only.\nself.addEventListener('install',()=>self.skipWaiting());\nself.addEventListener('activate',e=>e.waitUntil((async()=>{\n try{if(self.registration.navigationPreload)await self.registration.navigationPreload.enable()}catch{}\n await self.clients.claim();\n})()));\nself.addEventListener('fetch',e=>{\n const r=e.request,u=new URL(r.url);\n if(r.method!=='GET'||u.origin!==self.location.origin)return;\n const scope=new URL(self.registration.scope);\n if(!u.pathname.startsWith(scope.pathname))return;\n const release=u.pathname===new URL('forma-release.json',scope).pathname;\n const updateCheck=u.pathname===new URL('forma-preview.html',scope).pathname&&u.searchParams.has('_update');\n if(release||updateCheck){e.respondWith(fetch(r,{cache:'no-store'}));return}\n if(r.mode==='navigate')e.respondWith((async()=>{\n  try{\n   const p=await e.preloadResponse;\n   if(p&&p.ok&&!p.redirected&&/(?:^|,)\\s*(?:no-store|no-cache|max-age=0)(?:\\s*,|\\s*$)/i.test(p.headers.get('Cache-Control')||''))return p;\n  }catch{}\n  return fetch(r,{cache:'no-store'});\n })());\n});\n".encode()
def write(data, meta):
    with tempfile.NamedTemporaryFile(dir=P.parent,prefix='.forma-sw-',delete=False) as t:
        temp=Path(t.name)
        try:
            t.write(data);t.flush()
            if (os.fstat(t.fileno()).st_uid,os.fstat(t.fileno()).st_gid)!=(meta.st_uid,meta.st_gid):
                os.fchown(t.fileno(),meta.st_uid,meta.st_gid)
            os.fchmod(t.fileno(),stat.S_IMODE(meta.st_mode));os.fsync(t.fileno())
            os.replace(temp,P)
        finally: temp.unlink(missing_ok=True)
def main():
    if P.is_symlink() or not P.is_file(): raise RuntimeError('Service worker not found; no changes')
    B.mkdir(parents=True,exist_ok=True)
    with (B/'.forma-ux-deploy.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        original=P.read_bytes()
        if original==NEW: print('Already installed');return
        if original!=OLD: raise RuntimeError('Unexpected service worker version; no changes')
        html=(ROOT/'forma-preview.html').read_bytes()
        if b'id="obPower"' not in html or b'};begin()})();</script>' not in html: raise RuntimeError('Restored launch switch not confirmed; no changes')
        if shutil.which('node'):
            subprocess.run(['node','--check','--input-type=commonjs'],input=NEW,check=True)
        headers=subprocess.check_output(['curl','-fsSI','--max-time','15',URL+'forma-preview.html?startup-check='+str(time.time_ns())]).decode(errors='replace')
        import re
        if not re.search(r'^cache-control:\s*[^\r\n]*\b(?:no-cache|no-store|max-age=0)\b',headers,re.I|re.M):
            print('HTML headers do not guarantee freshness; preload optimization skipped safely. No changes.');return
        if P.read_bytes()!=original: raise RuntimeError('Concurrent update; no changes')
        meta=P.stat()
        backup=Path(tempfile.mkdtemp(prefix='forma-startup-',dir=B))/P.name
        shutil.copy2(P,backup)
        write(NEW,meta)
        try:
            live=subprocess.check_output(['curl','-fsS','--compressed','--max-time','15','-H','Cache-Control: no-cache',URL+P.name+'?startup-check='+str(time.time_ns())])
            if live!=NEW: raise RuntimeError('Published worker differs')
        except BaseException:
            if P.read_bytes()==NEW: write(original,meta)
            print('Verification failed; rollback attempted. Backup: '+str(backup),file=sys.stderr)
            raise
        print('OK: navigation preload enabled; editor HTML, icons and animation untouched.')
        print('Backup: '+str(backup))
if __name__=='__main__':
    try: main()
    except Exception as e:
        print(str(e),file=sys.stderr);sys.exit(1)
