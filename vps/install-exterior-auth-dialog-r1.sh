#!/usr/bin/env bash
set -Eeuo pipefail
exec 9>/run/lock/forma-exterior-hybrid.lock
flock -n 9 || exit 1
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time,json
root=pathlib.Path(sys.argv[1]);p=root/'editor/forma-landscape-projects-r5.html'
s=p.read_text(encoding='utf-8')
marker='FORMA AUTH DIALOG R1'
if marker in s:print('Already installed');sys.exit(0)
patches=json.loads("[[\"function requestFormaTokenR300(){\",\"// FORMA AUTH DIALOG R1\\nfunction openFormaAuthDialogR1(){\\n const old=document.getElementById('forma-auth-dialog-r1');if(old){old.querySelector('input').focus();return;}\\n const d=document.createElement('dialog');d.id='forma-auth-dialog-r1';d.style.cssText='width:min(90vw,390px);box-sizing:border-box;padding:22px;border:1px solid #84755f;border-radius:14px;background:#24282a;color:#eee;z-index:2147483647';\\n const title=document.createElement('h3');title.textContent='Пароль FORMA';\\n const note=document.createElement('p');note.textContent='Введите действующий пароль доступа к рендеру. Он сохраняется только в браузере этого устройства. Генерация не запускается.';\\n const f=document.createElement('form');f.style.cssText='display:grid;gap:12px';\\n const input=document.createElement('input');input.type='password';input.autocomplete='current-password';input.placeholder='Пароль FORMA';input.required=true;input.style.cssText='width:100%;box-sizing:border-box;padding:12px;font-size:16px';\\n const statusText=document.createElement('small');statusText.setAttribute('role','status');\\n const save=document.createElement('button');save.type='submit';save.textContent='Сохранить пароль';save.style.cssText='padding:12px;background:#d7c3a0;color:#242422';\\n const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Отмена';cancel.onclick=()=>d.close();\\n f.onsubmit=e=>{e.preventDefault();const v=input.value.trim();if(!/^[\\\\x21-\\\\x7e]{1,512}$/.test(v)){statusText.textContent='Введите пароль без пробелов и кириллицы.';return;}try{localStorage.setItem(formaTokenKeyR300,v);formaAccessTokenR274=v;}catch{statusText.textContent='Браузер не разрешил сохранение пароля.';return;}input.value='';d.close();status('Пароль сохранён. Проверьте авторизацию через бесплатную проверку API.');};\\n f.append(input,statusText,save,cancel);d.append(title,note,f);document.body.append(d);d.addEventListener('close',()=>{input.value='';d.remove()},{once:true});d.showModal();input.focus();\\n}\\n\\nfunction requestFormaTokenR300(){\"],[\"const unavailable=!renderer||gpuLostR75||!!renderer.getContext().isContextLost();\",\"const authButtonR1=document.createElement('button');authButtonR1.type='button';authButtonR1.textContent='Ввести / изменить пароль FORMA';authButtonR1.style.cssText='min-height:44px;border:1px solid #bca17b';authButtonR1.onclick=openFormaAuthDialogR1;card.append(authButtonR1);\\n const unavailable=!renderer||gpuLostR75||!!renderer.getContext().isContextLost();\"],[\"const reason=error?.message||'Неизвестная ошибка';\",\"const reason=error?.message||'Неизвестная ошибка';\\n  if(/HTTP\\\\s*401|неверный пароль|проверьте пароль/i.test(reason)){clearFormaTokenR300();fatalR363=true;if(error?.notDispatched)billingUnknownR363=false;if(!series)openFormaAuthDialogR1();}\"]]")
for a,b in patches:
 if s.count(a)!=1:raise SystemExit('Version conflict: '+a[:110]+'; NO changes')
 s=s.replace(a,b,1)
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK',flush=True)
 backup=root.parent.parent/'backups'/('exterior-auth-r1-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
 try:
  t=p.with_name(p.name+'.auth-new');t.write_text(s,encoding='utf-8');os.chmod(t,0o644);os.replace(t,p)
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:live=r.read().decode('utf-8')
  if marker not in live:raise RuntimeError('Live check failed')
 except BaseException:
  shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
 print('FORMA AUTH DIALOG R1 INSTALLED; backup:',backup)
PY
