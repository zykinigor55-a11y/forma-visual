import json, os, time, urllib.request, struct, hashlib, shutil, re
from pathlib import Path
root=Path('output/chairs').resolve();root.mkdir(parents=True,exist_ok=True)
assets=Path('editor/assets/interior-chairs')
specs=[
('arc','ARC','Innerscene','https://www.innerscene.com/tools/library/3d-parts/arc-oak-upholstered-dining-chair-09932cbc','https://www.innerscene.com/api/library/arc-oak-upholstered-dining-chair-09932cbc/download'),
('gather','Gather','Innerscene','https://www.innerscene.com/tools/library/3d-parts/gather-dining-armchair-ee459660','https://www.innerscene.com/api/library/gather-dining-armchair-ee459660/download'),
('loop','Loop','Innerscene','https://www.innerscene.com/tools/library/3d-parts/loop-loop-arm-dining-chair-a8ae772c','https://www.innerscene.com/api/library/loop-loop-arm-dining-chair-a8ae772c/download'),
('tevy-dining','Dining Chair','tevy','https://tevy.dev/models/dining-chair','https://tevy.dev/models/dining-chair/v1/lod0.glb')]
def get(u):
    for n in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'FORMA asset intake/1.0','Accept':'*/*'}),timeout=45) as f:return f.read(80*1024*1024)
        except Exception as e:
            if n==4:raise
            time.sleep(3*(n+1))
def intake():
    rows=[]
    for key,name,source,page,url in specs:
        r=dict(id='forma-chair-'+key,name=name,source=source,page=page,download=url,license='CC0')
        try:
            if not re.search(r'\bCC0\b',get(page).decode('utf-8','replace'),re.I):raise ValueError('CC0 not found')
            data=get(url)
            if len(data)<20 or data[:4]!=b'glTF' or struct.unpack_from('<II',data,4)!=(2,len(data)):raise ValueError('Invalid GLB')
            f=root/(r['id']+'.glb');f.write_bytes(data)
            r.update(status='downloaded',file=str(f),sha256=hashlib.sha256(data).hexdigest())
        except Exception as e:r.update(status='download_failed',error=str(e))
        print(r['id'],r['status'],r.get('error',''),flush=True);rows.append(r)
    (root/'intake.json').write_text(json.dumps(rows,indent=2))
def publish():
    rows=json.loads((root/'catalog.json').read_text())
    rows=[r for r in rows if r['status']=='rendered']
    if not rows:raise RuntimeError('No verified models; production unchanged')
    assets.mkdir(parents=True,exist_ok=True)
    catalog=[]
    for r in rows:
        key=r['id'];w,d,h=r['dimensions_m']
        if not all(.25<=n<=1.5 for n in (w,d,h)):raise ValueError('Unreasonable bounds '+key)
        for sub,suf in [('models','.glb'),('cards','_light.webp'),('cards','_dark.webp')]:
            p=root/sub/(key+suf)
            if not p.is_file() or p.stat().st_size==0:raise ValueError('Missing '+str(p))
            shutil.copy2(p,assets/p.name)
        catalog.append(dict(key=key,name=r['name'],width=w,length=d,height=h,type='chair',file=key+'.glb',source=r['source'],url=r['page'],license='CC0',triangles=r['triangles']))
    (assets/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
    html=Path('editor/forma-interior-lab.html');s=html.read_text()
    if 'const FORMA_CHAIRS=' in s:raise RuntimeError('Existing chairs integration; refusing duplicate patch')
    def rep(a,b):
        nonlocal s
        if s.count(a)!=1:raise RuntimeError('Editor patch anchor missing/ambiguous: '+a[:80])
        s=s.replace(a,b,1)
    rep('id="diningCatalog">Обеденные столы · 10 моделей</button>','id="diningCatalog">Обеденные столы · 10 моделей</button><button id="chairCatalog">Современные стулья · '+str(len(catalog))+' модели</button>')
    rep('<option value="dining">Обеденные столы · 10</option>','<option value="dining">Обеденные столы · 10</option><option value="chair">Современные стулья · '+str(len(catalog))+'</option>')
    rep('SAN.push(...DINING);','SAN.push(...DINING);\nconst FORMA_CHAIRS='+json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+';\nSAN.push(...FORMA_CHAIRS);\nconst FORMA_CHAIR_BASE="assets/interior-chairs/";')
    rep("async function sanGet(key){let db=", "async function sanGet(key){if(FORMA_CHAIRS.some(a=>a.file===key)){let response=await fetch(FORMA_CHAIR_BASE+key);if(!response.ok)throw new Error('Не удалось загрузить модель: '+key);return await response.arrayBuffer()}let db=")
    rep("async function sanSync(){for(let a of SAN){if(a.type==='mbb')","async function sanSync(){for(let a of SAN){if(a.type==='chair'){sanReady.add(a.key);continue}if(a.type==='mbb')")
    rep("!['dining','mbb'].includes(a.type)","!['dining','mbb','chair'].includes(a.type)")
    rep("f==='dining'?'FORMA · DINING V03':'FORMA · САНТЕХНИКА'","f==='dining'?'FORMA · DINING V03':f==='chair'?'FORMA · СОВРЕМЕННЫЕ СТУЛЬЯ':'FORMA · САНТЕХНИКА'")
    rep("f==='dining'?' · Импортируйте архив FORMA_DINING_COLLECTION_V03.zip один раз.':' · Остальные GLB импортируются.'","f==='dining'?' · Импортируйте архив FORMA_DINING_COLLECTION_V03.zip один раз.':f==='chair'?' · CC0 · модели загружаются с сайта автоматически.':' · Остальные GLB импортируются.'")
    rep("if(a.type==='mbb'){mbbCard(c,a);g.append(c);continue}","if(a.type==='mbb'){mbbCard(c,a);g.append(c);continue}if(a.type==='chair'){chairCard(c,a);g.append(c);continue}")
    rep("function sanCards(){", """function chairCard(c,a){c.classList.add('mbbCard');const pic=document.createElement('div');pic.className='mbbPreview';const img=document.createElement('img');img.alt=a.name+' · Blender Cycles';img.loading='lazy';img.src=FORMA_CHAIR_BASE+a.key+'_light.webp';img.style.width='100%';img.style.objectFit='contain';pic.append(img);let title=document.createElement('h4');title.textContent=a.name;let meta=document.createElement('small');meta.textContent=[a.width,a.length,a.height].map(n=>Math.round(n*1000)).join(' × ')+' мм · '+a.source+' · CC0';let view=document.createElement('button');view.textContent='Проверить 3D';view.onclick=()=>sanShow(a);let place=document.createElement('button');place.textContent='Установить на план';place.onclick=()=>{sanReady.add(a.key);$('sanDialog').close();sanActive=a;choose('sanitary');msg('Укажите положение: '+a.name)};c.append(pic,title,meta,view,place)}
function sanCards(){""")
    rep("mount:['dining','shower','mbb'].includes(a.type)","mount:['dining','shower','mbb','chair'].includes(a.type)")
    rep("function sanDraw(a){if(a.type==='mbb')","""function sanDraw(a){if(a.type==='chair'){const p=screen(a.a),w=a.width*scale,d=a.length*scale;cx.save();cx.translate(p.x,p.y);cx.rotate((a.rotation||0)*Math.PI/180);cx.fillStyle=a.id===archSelected?'#d9ba86':'#c3b5a1';cx.strokeStyle='#766957';cx.lineWidth=1;cx.beginPath();cx.roundRect(-w*.43,-d*.30,w*.86,d*.80,Math.min(w,d)*.12);cx.fill();cx.stroke();cx.beginPath();cx.roundRect(-w/2,-d/2,w,d*.19,Math.min(w,d)*.06);cx.fill();cx.stroke();cx.restore();return}if(a.type==='mbb')""")
    rep("$('diningCatalog').onclick=()=>","$('chairCatalog').onclick=()=>{$('sanFilter').value='chair';$('sanDialog').showModal();sanList();for(const a of FORMA_CHAIRS)sanReady.add(a.key);sanCards()};$('diningCatalog').onclick=()=>")
    html.write_text(s)
    print('PRODUCTION FILES READY',len(catalog),flush=True)
if __name__=='__main__':
    import sys
    (intake if sys.argv[1]=='intake' else publish)()
