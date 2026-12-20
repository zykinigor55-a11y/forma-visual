#!/usr/bin/env python3
"""FORMA VISUAL: guarded mobile toolbar deployment for MCHost."""
import base64, fcntl, hashlib, os, shutil, stat, subprocess, sys, tempfile, time, zlib
from pathlib import Path
ROOT=Path('/var/www/html/forma-visual/editor')
BACKUP=Path('/srv/forma-visual/backups')
URL='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor'
HTML='forma-landscape-3d.html'
OLD='e2d64cecea45569caa66f2404d8d2bd146dad2a37488bc3ed1c497a4011e1312'
NEW='107e654940af1f3538e7d6f7ba5a9104f072fc9f2aa0efac30a8a58825955258'
PATCHES=[(b'</head>', b'<link rel="stylesheet" href="forma-landscape-one-row-r1.css?v=1">\n</head>'), (b'</body>', b'<script defer src="forma-landscape-one-row-r1.js?v=1"></script>\n</body>')]
ASSETS={'forma-landscape-one-row-r1.css': ('bdd75a63801c9045db379f2706ec0874b1fd94a056cbe10d015803ece995c336', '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'), 'forma-landscape-one-row-r1.js': ('ef1f0ddeb925fe73c68cae6d0ab451fdef5a4c8c712156a53d4a162eb325d125', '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')}

def sha(b): return hashlib.sha256(b).hexdigest()

def validate():
    if not ROOT.is_dir():
        raise RuntimeError('Не найдена папка редактора MCHost.')
    html=ROOT/HTML
    if html.is_symlink() or not html.is_file():
        raise RuntimeError('Не удалось проверить страницу редактора. Ничего не изменено.')
    old=html.read_bytes()
    if sha(old)!=OLD:
        raise RuntimeError('Версия 3D-редактора изменилась. Ничего не записано.')
    out={}
    for n,(digest,encoded) in ASSETS.items():
        dest=ROOT/n
        if dest.exists() or dest.is_symlink():
            raise RuntimeError('Такой файл уже существует: '+n+'. Ничего не записано.')
        raw=zlib.decompress(base64.b64decode(encoded,validate=True))
        if sha(raw)!=digest: raise RuntimeError('Нарушена контрольная сумма пакета.')
        out[n]=raw
    for a,b in PATCHES:
        if old.count(a)!=1: raise RuntimeError('Разметка страницы отличается.')
        old=old.replace(a,b)
    if sha(old)!=NEW: raise RuntimeError('Нарушена контрольная сумма страницы.')
    out[HTML]=old
    return out

def install(dst, raw, original):
    with tempfile.NamedTemporaryFile(dir=ROOT,prefix='.forma-dock-',delete=False) as t:
        temp=Path(t.name)
        try:
            t.write(raw);t.flush()
            if original:
                owned=os.fstat(t.fileno())
                if (owned.st_uid,owned.st_gid)!=(original.st_uid,original.st_gid):
                    os.fchown(t.fileno(),original.st_uid,original.st_gid)
                os.fchmod(t.fileno(),stat.S_IMODE(original.st_mode))
            else: os.fchmod(t.fileno(),0o644)
            os.fsync(t.fileno())
            os.replace(temp,dst)
        finally: temp.unlink(missing_ok=True)

def apply(payload):
    copy=Path(tempfile.mkdtemp(prefix='forma-one-row-',dir=BACKUP))
    original=(ROOT/HTML).stat()
    shutil.copy2(ROOT/HTML,copy/HTML)
    done=[]
    try:
        for n,raw in payload.items():
            install(ROOT/n,raw,original if n==HTML else None);done.append(n)
        query=str(time.time_ns())
        print('Сверяю три опубликованных файла…',flush=True)
        for n,raw in payload.items():
            downloaded=subprocess.check_output(['curl','-fsS','--compressed','--retry','2','--max-time','14','-H','Cache-Control: no-cache',URL+'/'+n+'?dock-check='+query])
            if sha(downloaded)!=sha(raw): raise RuntimeError('Сайт отдаёт старый или другой файл: '+n)
    except BaseException:
        for n in reversed(done):
            if n==HTML: install(ROOT/n,(copy/n).read_bytes(),original)
            else: (ROOT/n).unlink()
        print('Изменения отменены. Копия: '+str(copy),file=sys.stderr)
        raise
    print('Готово. Копия: '+str(copy))
    print(URL+'/'+HTML+'?direct=1&v=one-row-r1')

def main():
    if sys.argv[1:]==['--check']: print('Проверено: '+', '.join(validate()));return
    if sys.argv[1:]: raise RuntimeError('Допустим только параметр --check.')
    BACKUP.mkdir(parents=True,exist_ok=True)
    with (BACKUP/'.forma-ux-deploy.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        apply(validate())

if __name__=='__main__':
    try: main()
    except (OSError,ValueError,RuntimeError,subprocess.SubprocessError,KeyboardInterrupt) as e:
        print(str(e),file=sys.stderr)
        raise SystemExit(1)
