#!/usr/bin/env python3
"""Restore original FORMA launch gate only, without replacing the site."""
import fcntl, os, stat, tempfile, shutil, sys, time, subprocess
from pathlib import Path
P=Path('/var/www/html/forma-visual/editor/forma-preview.html')
B=Path('/srv/forma-visual/backups')
URL='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/forma-preview.html'
PAIRS=[["/* The launch animation is an optional presentation, never a gate. */\nif(new URLSearchParams(location.search).get('previewIntro')==='1')document.documentElement.classList.add('forma-studio-booting','forma-intro-pending');","/* Always show the original FORMA switch on page entry. */\ndocument.documentElement.classList.add('forma-studio-booting','forma-intro-pending');"],["power.removeAttribute('aria-disabled');recover.hidden=false;status.textContent=","power.removeAttribute('aria-disabled');recover.hidden=true;status.textContent="],["};if(preview)begin()})();</script>","};begin()})();</script>"]]
def patch(raw):
    for marker in (b'id="obPower"', b'FORMA common 14 ms click', b'ob-running', b'id="obRecover"'):
        if raw.count(marker)<1: raise RuntimeError('Original launch missing; no changes: '+str(marker))
    new=raw
    for old, replacement in PAIRS:
        a,b=old.encode(),replacement.encode()
        if new.count(a)!=1: raise RuntimeError('Unexpected launch version; no changes: '+old[:90])
        new=new.replace(a,b,1)
    return new
def write(data, meta):
    with tempfile.NamedTemporaryFile(dir=P.parent,prefix='.forma-launch-',delete=False) as t:
        temp=Path(t.name)
        try:
            t.write(data);t.flush()
            if (os.fstat(t.fileno()).st_uid,os.fstat(t.fileno()).st_gid)!=(meta.st_uid,meta.st_gid):
                os.fchown(t.fileno(),meta.st_uid,meta.st_gid)
            os.fchmod(t.fileno(),stat.S_IMODE(meta.st_mode));os.fsync(t.fileno())
            os.replace(temp,P)
        finally: temp.unlink(missing_ok=True)
def main():
    if P.is_symlink() or not P.is_file(): raise RuntimeError('Live HTML not found; no changes')
    if sys.argv[1:]==['--check']:
        patch(P.read_bytes());print('OK: exactly three launch-only replacements');return
    if sys.argv[1:]: raise RuntimeError('Only --check accepted')
    B.mkdir(parents=True,exist_ok=True)
    with (B/'.forma-ux-deploy.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        original=P.read_bytes();meta=P.stat();new=patch(original)
        backup=Path(tempfile.mkdtemp(prefix='forma-launch-restore-',dir=B))/P.name
        shutil.copy2(P,backup)
        if P.read_bytes()!=original: raise RuntimeError('File changed concurrently; aborted')
        write(new,meta)
        try:
            live=subprocess.check_output(['curl','-fsS','--compressed','--retry','2','--max-time','15','-H','Cache-Control: no-cache',URL+'?launch-check='+str(time.time_ns())])
            if live!=new: raise RuntimeError('Live response differs from patched HTML')
        except BaseException:
            if P.read_bytes()==new: write(original,meta)
            print('Verification failed; rollback attempted. Backup: '+str(backup),file=sys.stderr)
            raise
        print('OK: original switch, click and animation restored. Backup: '+str(backup))
        print(URL+'?v=launch-restore-r1')
if __name__=='__main__':
    try: main()
    except Exception as e:
        print(str(e),file=sys.stderr);sys.exit(1)
