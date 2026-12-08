#!/usr/bin/env python3
"""Install the approved FORMA GLASS R03 archive, without changing its meshes.
Run from the root of a clean gh-pages checkout:
    python tools/install-forma-glass-r03.py /path/to/FORMA-GLASS-R03.zip
Then test the editor and commit/push the changed editor/ directory.
The installer does not push, overwrite an existing installation or touch lighting.
"""
import argparse, hashlib, json, pathlib, shutil, tempfile, zipfile

EXPECTED = "5492abba0cf5f27399a4d94b6d0ab19dbb7dee5a8d1c3fad0afc5f7c1466ede4"
PATCHES = json.loads(r'''[["<button id=\"textileCatalog\">Декор · Текстиль</button>","<button id=\"textileCatalog\">Декор · Текстиль</button><button id=\"glassCatalog\">Декор · Бокалы и стаканы · 20</button>"],["<option value=\"textile\">Декор · Текстиль</option>","<option value=\"textile\">Декор · Текстиль</option><option value=\"glassware\">Декор · Бокалы и стаканы · 20</option>"],["const formaOnlinePending=new Map();","/* FORMA_GLASS_R03_APPROVED */\nconst FORMA_GLASS_R03_BASE=new URL('./assets/glass-r03/',location.href).href;\nconst FORMA_GLASS_R03=__ENTRIES__;\nSAN.push(...FORMA_GLASS_R03);\nconst formaGlassFiles=new Map(FORMA_GLASS_R03.map(e=>[e.file,e]));\nlet formaGlassRuntime;\nasync function formaGlassLoad(T,loader,def,a){\n const api=await(formaGlassRuntime||=import(FORMA_GLASS_R03_BASE+'glass-fill.js'));\n const g=await api.loadGlass(T,loader,def.glassEntry,FORMA_GLASS_R03_BASE,{lod:matchMedia('(pointer:coarse)').matches});\n if(a.glassSettings){g.restore(a.glassSettings);if(a.glassSettings.volumeMl!=null)g.setVolumeMl(a.glassSettings.volumeMl);}\n return g.root;\n}\nfunction formaGlassSettings(def){let e=def.glassEntry;return {fill:e.defaultFill,level:e.liquidLevel,ice:e.defaultIce,tint:'original',garnish:'none',iceSize:'standard'};}\nfunction formaGlassPanel(panel,a,def,save){\n const state={...formaGlassSettings(def),...a.glassSettings};\n const field=(title,options,value,change)=>{const label=document.createElement('label'),sel=document.createElement('select');label.textContent=title;for(const [k,v] of options)sel.add(new Option(v,k));sel.value=String(value);sel.onchange=()=>save(()=>{a.glassSettings={...state,...change(sel.value)}});label.append(sel);panel.append(label);};\n field('Напиток',[['empty','Пустой'],['water','Вода'],['waterIce','Вода со льдом'],['white','Белое вино'],['red','Красное вино'],['rose','Розовое вино'],['champagne','Шампанское'],['whisky','Виски'],['whiskyIce','Виски со льдом'],['cocktail','Коктейль']],state.fill,k=>({fill:k,ice:k.endsWith('Ice')?2:0,volumeMl:null}));\n const label=document.createElement('label'),num=document.createElement('input');label.textContent='Уровень жидкости, %';num.type='number';num.min=0;num.max=97;num.step=1;num.value=Math.round(state.level*100);num.onchange=()=>save(()=>{a.glassSettings={...state,level:Math.max(0,Math.min(97,Number(num.value)||0))/100,volumeMl:null}});label.append(num);panel.append(label);\n const vol=document.createElement('label'),ml=document.createElement('input');vol.textContent='Объём, мл (приблизительно)';ml.type='number';ml.min=0;ml.max=def.glassEntry.capacityMl;ml.placeholder='По уровню';ml.value=state.volumeMl??'';ml.onchange=()=>save(()=>{a.glassSettings={...state,volumeMl:ml.value===''?null:Math.max(0,Math.min(def.glassEntry.capacityMl,Number(ml.value)||0))}});vol.append(ml);panel.append(vol);\n field('Лёд',Array.from({length:6},(_,i)=>[i,String(i)]),state.ice,k=>({ice:Number(k)}));\n field('Размер льда',[['small','Мелкий'],['standard','Обычный'],['large','Крупный']],state.iceSize,k=>({iceSize:k}));\n field('Стекло',[['original','Оригинальное'],['clear','Прозрачное'],['graphite','Графит'],['amber','Янтарное'],['olive','Оливковое'],['emerald','Изумрудное'],['cobalt','Кобальтовое']],state.tint,k=>({tint:k}));\n field('Декор напитка',[['none','Без декора'],['lemon','Лимон'],['lime','Лайм'],['orange','Апельсин'],['mint','Мята'],['rosemary','Розмарин'],['olive','Оливка'],['straw','Трубочка']],state.garnish,k=>({garnish:k}));\n}\nconst formaOnlinePending=new Map();"],["async function sanHas(key){if(FORMA_ONLINE_SANITARY_V1.has(key))","async function sanHas(key){if(formaGlassFiles.has(key))return true;if(FORMA_ONLINE_SANITARY_V1.has(key))"],["async function sanGet(key){let local;","async function sanGet(key){if(formaGlassFiles.has(key)){const e=formaGlassFiles.get(key).glassEntry;const r=await fetch(FORMA_GLASS_R03_BASE+e.model);if(!r.ok)throw Error('GLB HTTP '+r.status);return r.arrayBuffer()}let local;"],["!['dining','mbb','mbb-built','mbb-preset','textile'].includes(a.type)","!['dining','mbb','mbb-built','mbb-preset','textile','glassware'].includes(a.type)"],["f==='textile'?'FORMA · ДЕКОР / ТЕКСТИЛЬ':'FORMA · САНТЕХНИКА'","f==='textile'?'FORMA · ДЕКОР / ТЕКСТИЛЬ':f==='glassware'?'FORMA · GLASS R03':'FORMA · САНТЕХНИКА'"],["for(let a of visible){let c=document.createElement('article');c.className='sanCard';if(a.type==='textile')","if(f==='glassware')$('sanStatus').textContent='20 моделей · установка на поверхности в режиме прогулки';for(let a of visible){let c=document.createElement('article');c.className='sanCard';if(a.type==='glassware'){const im=document.createElement('img');im.src=FORMA_GLASS_R03_BASE+a.glassEntry.preview;im.alt=a.name;im.loading='lazy';im.style.cssText='width:100%;aspect-ratio:1;object-fit:contain;background:#202124;border-radius:8px';const h=document.createElement('h4');h.textContent=a.name;const v=document.createElement('a');v.href=FORMA_GLASS_R03_BASE+'viewer.html?model='+a.glassEntry.id;v.target='_blank';v.rel='noopener';v.textContent='Настроить в 3D-студии';c.append(im,h,v);g.append(c);continue}if(a.type==='textile')"],["$('textileCatalog').onclick=()=>{$('sanFilter').value='textile';$('sanDialog').showModal();sanList();sanCards()};","$('textileCatalog').onclick=()=>{$('sanFilter').value='textile';$('sanDialog').showModal();sanList();sanCards()};$('glassCatalog').onclick=()=>{$('sanFilter').value='glassware';$('sanDialog').showModal();sanList();sanCards()};"],["textileMaterial:asset.textileMaterial,config:asset.config","textileMaterial:asset.textileMaterial,glassSettings:asset.glassSettings,config:asset.config"],["let model;if(def.type==='mbb-preset')","let model;if(def.type==='glassware'){try{model=await formaGlassLoad(T,loader,def,a)}catch(e){upholsteryNotes.push(def.name+': '+e.message);continue}if(run!==sanGeneration)return;sanReady.add(def.key)}else if(def.type==='mbb-preset')"],["if(a.type!=='textile'||!a.decorAnchor)continue;","if(!['textile','glassware'].includes(a.type)||!a.decorAnchor)continue;"],["if(a.type==='textile'){const fabric=select('Материал ткани · Мои PBR'","if(a.type==='glassware'&&def)formaGlassPanel(panel,a,def,save);if(a.type==='textile'){const fabric=select('Материал ткани · Мои PBR'"],["if(a.type==='textile'&&def)btn('Переставить с магнитом'","if(['textile','glassware'].includes(a.type)&&def)btn('Переставить с магнитом'"],["for(const a of entries)btn(a.name,()=>void decorChoose(a));if(!entries.length)notice('Текстиль пока недоступен.')","for(const a of entries)btn(a.name,()=>void decorChoose(a));if(!entries.length)notice('Текстиль пока недоступен.');const details=make('details');details.append(make('summary','Посуда · FORMA GLASS R03 · 20'));panel.append(details);for(const a of FORMA_GLASS_R03){const b=btn('',()=>void decorChoose(a),details);b.style.cssText='display:flex;align-items:center;gap:8px;width:100%;text-align:left';const im=image(FORMA_GLASS_R03_BASE+a.glassEntry.preview,b,a.name);im.style.cssText='width:54px;height:54px;object-fit:contain;border-radius:6px';b.append(document.createTextNode(a.name));}"],["['textile','shower','wc','bidet','mixer','wallmixer'].includes(owner.a.type)","['textile','glassware','shower','wc','bidet','mixer','wallmixer'].includes(owner.a.type)"],["const y=Math.max(...levels)+.004;d.ghost","const y=Math.max(...levels)+(d.def.type==='glassware'?.0005:.004);d.ghost"],["modelId:def.key,name:def.name,type:'textile',width:def.width","modelId:def.key,name:def.name,type:def.type,width:def.width"],["q.a.type==='shower'||q.a.type==='textile'","q.a.type==='shower'||['textile','glassware'].includes(q.a.type)"],["btn('Копия',()=>save(()=>{let b=clone(a);b.id=id();b.a.x+=.5;b.b.x+=.5;S.arch.push(b)}),actions)","if(a.type!=='glassware')btn('Копия',()=>save(()=>{let b=clone(a);b.id=id();b.a.x+=.5;b.b.x+=.5;S.arch.push(b)}),actions)"]]''')

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=pathlib.Path)
    parser.add_argument("--check", action="store_true", help="Validate archive and editor anchors only")
    args = parser.parse_args()
    root = pathlib.Path.cwd()
    html = root / "editor/forma-interior-lab.html"
    dest = root / "editor/assets/glass-r03"
    if not html.is_file():
        raise SystemExit("Run in the forma-visual repository root")
    if hashlib.sha256(args.archive.read_bytes()).hexdigest() != EXPECTED:
        raise SystemExit("Archive SHA-256 differs from approved R03")
    with zipfile.ZipFile(args.archive) as z:
        if z.testzip():
            raise SystemExit("Archive CRC failed")
        catalog = json.loads(z.read("catalog.json"))
        items = catalog["items"]
        if len(items) != 20 or len({e["id"] for e in items}) != 20:
            raise SystemExit("Unexpected catalog")
        wanted = {"catalog.json","glass-fill.js","viewer.html","README.md","render-grid.jpg","build.py","render.py"}
        for e in items:
            for k in ("model","lodModel","extras","preview"):
                wanted.add(e[k])
                if e[k].endswith(".glb"):
                    data=z.read(e[k])
                    if data[:4] != b"glTF" or int.from_bytes(data[4:8],"little") != 2 or int.from_bytes(data[8:12],"little") != len(data):
                        raise SystemExit("Invalid GLB: "+e[k])
        if not wanted <= set(z.namelist()):
            raise SystemExit("Missing archive files")
        entries=[dict(key="glass-r03-"+e["id"],name=e["name"],width=e["widthM"],length=e["widthM"],height=e["heightM"],type="glassware",file="glass-r03-"+e["id"]+".glb",mount=0,glassEntry=e) for e in items]
        old=html.read_text(encoding="utf-8")
        if "FORMA_GLASS_R03_APPROVED" in old or dest.exists():
            raise SystemExit("R03 already installed; no changes made")
        new=old
        for before,after in PATCHES:
            if new.count(before)!=1:
                raise SystemExit("Editor changed, cannot safely patch anchor: "+before[:100])
            new=new.replace(before,after.replace("__ENTRIES__",json.dumps(entries,ensure_ascii=False,separators=(",",":"))),1)
        if args.check:
            print("Archive and all editor anchors verified; no changes made")
            return
        dest.parent.mkdir(parents=True,exist_ok=True)
        with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
            stage=pathlib.Path(tmp)/"glass-r03"
            stage.mkdir()
            for name in sorted(wanted):
                target=stage/name
                target.parent.mkdir(parents=True,exist_ok=True)
                target.write_bytes(z.read(name))
            view=stage/"viewer.html"
            v=view.read_text(encoding="utf-8")
            anchor="await select();</script>"
            if v.count(anchor)!=1:
                raise SystemExit("Viewer anchor missing")
            v=v.replace(anchor,"const initial=new URLSearchParams(location.search).get('model');if(catalog.items.some(e=>e.id===initial))model.value=initial;await select();</script>")
            view.write_text(v,encoding="utf-8")
            shutil.move(str(stage),dest)
        try:
            html.write_text(new,encoding="utf-8")
        except Exception:
            shutil.rmtree(dest)
            raise
        print("Installed exact R03 assets and integration. Run browser QA, then git add editor/ && git commit && git push.")
if __name__ == "__main__":
    main()
