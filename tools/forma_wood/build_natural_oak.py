"""Build FORMA WOOD 01 from freely redistributable CC0 photographic maps.
Run: python tools/forma_wood/build_natural_oak.py
Static runtime assets -> editor/wood-collection/natural-oak/
Individual 4096x512 masters -> wood-masters/ (CI artifact, not Git).
Masters are resampled crops of photoscans, not independent full-board scans.
"""
import io, json, math, hashlib, random, time
from pathlib import Path
import numpy as np
import requests
from PIL import Image

OUT=Path("editor/wood-collection/natural-oak")
MASTERS=Path("wood-masters/natural-oak")
CACHE=Path("/tmp/forma-wood-sources")
SOURCES=["oak_veneer_01","oak_veneer_03","oak_veneer_04"]
CHANNELS={"albedo":"diff","normal":"nor_gl","roughness":"rough","height":"disp"}
COLS,ROWS=4,8
SIZES={"desktop":(1024,144,8),"mobile":(512,72,4)}
MASTER=(4096,512)
session=requests.Session()
session.headers["User-Agent"]="FORMA-Wood-Collection/1.0 (CC0 texture processing)"
def get(url):
    last=None
    for attempt in range(3):
        try:
            response=session.get(url,timeout=(20,120))
            response.raise_for_status()
            return response.content
        except Exception as e:
            last=e; time.sleep(2**attempt)
    raise RuntimeError(f"Download failed: {url}") from last
def source(asset):
    try:
        meta=json.loads(get("https://api.polyhaven.com/files/"+asset))
        if not isinstance(meta,dict):meta={}
    except Exception:
        meta={}
    print("API keys",asset,list(meta),flush=True)
    maps={}
    for name,key in CHANNELS.items():
        fn=CACHE/(asset+"-"+name)
        if not fn.exists():
            candidates=[]
            aliases={"diff":["diff","Diffuse","diffuse"],"nor_gl":["nor_gl","Normal (GL)"],"rough":["rough","Rough","roughness"],"disp":["disp","Displacement","displacement"]}
            for alias in aliases[key]:
                options=meta.get(alias,{})
                if not isinstance(options,dict):continue
                for res in ("4k","2k","1k"):
                    for fmt in ("jpg","png"):
                        candidate=options.get(res,{}).get(fmt,{})
                        if isinstance(candidate,dict) and candidate.get("url"):candidates.append(candidate["url"])
            for res in ("4k","2k","1k"):
                for fmt in ("jpg","png"):
                    candidates.append(f"https://dl.polyhaven.org/file/ph-assets/Textures/{fmt}/{res}/{asset}/{asset}_{key}_{res}.{fmt}")
            last=None
            for url in dict.fromkeys(candidates):
                try:
                    r=session.get(url,timeout=(15,90))
                    r.raise_for_status()
                    with Image.open(io.BytesIO(r.content)) as probe:probe.verify()
                    fn.write_bytes(r.content)
                    print("DOWNLOADED",asset,key,url,flush=True)
                    break
                except Exception as e:last=e
            if not fn.exists():raise RuntimeError(f"Missing verified image {asset}/{key}") from last
        image=Image.open(io.BytesIO(fn.read_bytes()))
        maps[name]=image.convert("RGB" if name in ("albedo","normal") else "L")
    a=np.asarray(maps["albedo"].convert("L").resize((256,256)),dtype=np.float32)
    # More variation across the grain than along it. Align long grain to X.
    rotate=np.mean(np.abs(np.diff(a,axis=1)))>np.mean(np.abs(np.diff(a,axis=0)))
    if rotate:
        for name,img in maps.items():
            img=img.transpose(Image.Transpose.ROTATE_270)
            if name=="normal":
                n=np.array(img)
                x=n[:,:,0].copy();n[:,:,0]=n[:,:,1];n[:,:,1]=255-x
                img=Image.fromarray(n)
            maps[name]=img
    print("SOURCE",asset,{k:v.size for k,v in maps.items()},"rotated",bool(rotate),flush=True)
    return maps,bool(rotate)
def crop(img,rect,size):
    x,y,w,h=rect;W,H=img.size
    box=(round(x*W),round(y*H),round((x+w)*W),round((y+h)*H))
    return img.crop(box).resize(size,Image.Resampling.LANCZOS)
def normalize_rough(im):
    # Relative modulation: shader finish slider controls nominal roughness.
    a=np.asarray(im,dtype=np.float32)/255
    v=np.clip(.90+(a-np.median(a))*.32,.76,1.0)
    return Image.fromarray(np.round(v*255).astype(np.uint8))
def pad(im,w,h,g):
    mode=im.mode
    inner=im.resize((w-2*g,h-2*g),Image.Resampling.LANCZOS)
    arr=np.asarray(inner)
    ext=np.pad(arr,((g,g),(g,g))+(((0,0),) if arr.ndim==3 else ()),mode="edge")
    return Image.fromarray(ext,mode)
def main():
    OUT.mkdir(parents=True,exist_ok=True);MASTERS.mkdir(parents=True,exist_ok=True);CACHE.mkdir(parents=True,exist_ok=True)
    rng=random.Random(2731)
    atlases={label:{k:Image.new("RGB" if k in ("albedo","normal") else "L",(w*COLS,h*ROWS),(128,128,255) if k=="normal" else ((156,134,108) if k=="albedo" else 230)) for k in CHANNELS} for label,(w,h,g) in SIZES.items()}
    manifest={"id":"forma-wood-01-natural-oak","revision":1,"license":"CC0 source material","sourceLicense":"https://polyhaven.com/license","count":30,"masterSize":list(MASTER),"masterDetail":"Resampled aligned photographic crops, not native 4096px independent scans","grid":[COLS,ROWS],"atlas":{},"sources":[],"boards":[],"finishes":{"matte":{"roughness":.83,"normalScale":.42,"clearcoat":.04,"envMultiplier":.85},"oil":{"roughness":.59,"normalScale":.48,"clearcoat":.10,"envMultiplier":1},"lacquer":{"roughness":.40,"normalScale":.35,"clearcoat":.26,"envMultiplier":1.05},"semigloss":{"roughness":.25,"normalScale":.28,"clearcoat":.42,"envMultiplier":1.05}}}
    hashes=set()
    for source_idx,asset in enumerate(SOURCES):
        maps,rotated=source(asset)
        W,H=maps["albedo"].size
        manifest["sources"].append({"id":asset,"url":"https://polyhaven.com/a/"+asset,"rotatedClockwise":rotated,"nativeSize":[W,H]})
        for j in range(10):
            i=source_idx*10+j
            # 10 separate bands along the width; aligned source rect for every PBR channel.
            cw=.72+rng.random()*.23
            ch=cw*W/H/8
            if ch>.19:
                ch=.19;cw=ch*H/W*8
            x=rng.random()*(1-cw)
            y=(j+.5)/10-ch/2+(rng.random()-.5)*.023
            y=max(0,min(1-ch,y));rect=(x,y,cw,ch)
            board=MASTERS/f"plank-{i+1:02d}";board.mkdir(exist_ok=True)
            for key,img in maps.items():
                master=crop(img,rect,MASTER)
                # Preserve source roughness in master; relative map only in runtime atlas.
                suffix="png" if key in ("normal","height") else "webp"
                kwargs={"quality":94,"method":4} if suffix=="webp" else {"compress_level":4}
                master.save(board/(key+"."+suffix),**kwargs)
                if key=="albedo":
                    digest=hashlib.sha256(master.tobytes()).hexdigest()
                    if digest in hashes:raise RuntimeError("Duplicate plank")
                    hashes.add(digest)
                runtime=normalize_rough(master) if key=="roughness" else master
                for label,(tw,th,g) in SIZES.items():
                    atlases[label][key].paste(pad(runtime,tw,th,g),((i%COLS)*tw,(i//COLS)*th))
            manifest["boards"].append({"id":i+1,"source":asset,"crop":[round(v,7) for v in rect]})
            print("BOARD",i+1,"/30",flush=True)
    for label,(tw,th,g) in SIZES.items():
        entry={"tile":[tw,th],"gutter":g,"files":{}}
        for key,img in atlases[label].items():
            ext="webp" if key=="albedo" else "png"
            name=f"{label}-{key}.{ext}"
            img.save(OUT/name,**({"quality":91,"method":4} if ext=="webp" else {"compress_level":6}))
            entry["files"][key]=name
        manifest["atlas"][label]=entry
    assert len(hashes)==30
    (OUT/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
    (MASTERS/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
    print("VALIDATED: 30 distinct albedo masters, 120 aligned master maps, 8 atlases",flush=True)
if __name__=="__main__":main()
