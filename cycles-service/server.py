import os, json, math, time, threading, subprocess, tempfile, secrets, hashlib, hmac, shutil, re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
TOKEN=os.environ.get("FORMA_BAKE_TOKEN","")
ORIGIN=os.environ.get("FORMA_ORIGIN","https://zykinigor55-a11y.github.io")
MAX_BODY=32*1024*1024
MAX_RESULT=100*1024*1024
MAX_TRI=int(os.environ.get("FORMA_MAX_TRI","250000"))
SAMPLES=int(os.environ.get("FORMA_SAMPLES","32"))
PPM=int(os.environ.get("FORMA_PPM","12"))
THREADS=int(os.environ.get("FORMA_THREADS","1"))
TIMEOUT=int(os.environ.get("FORMA_TIMEOUT","900"))
jobs={}
lock=threading.Lock()
root=Path(tempfile.mkdtemp(prefix="forma-jobs-"))
def number(x): return type(x) in (int,float) and math.isfinite(x) and abs(x)<=10000
def validate(p):
    if not isinstance(p,dict) or p.get("format")!="forma-cycles-scene-v1": raise ValueError("Invalid scene format")
    if not isinstance(p.get("signature"),str) or not re.fullmatch(r"forma-cycles-v1-[0-9a-f]{1,8}",p["signature"]): raise ValueError("Invalid signature")
    t=p.get("triangles")
    if not isinstance(t,list) or not t or len(t)%10 or len(t)>MAX_TRI*10 or not all(number(x) for x in t): raise ValueError("Triangle limit or invalid data")
    if not all(0<=t[i]<=1 for i in range(9,len(t),10)): raise ValueError("Invalid reflectance")
    sun=p.get("sun")
    if not isinstance(sun,list) or len(sun)!=3 or not all(number(x) for x in sun) or not .98<=math.hypot(*sun)<=1.02: raise ValueError("Invalid sun")
    charts=p.get("charts")
    if not isinstance(charts,list) or not 1<=len(charts)<=16: raise ValueError("Chart limit")
    keys=set(); texels=0; verts=0
    for c in charts:
        k=c.get("key"); side=c.get("side"); r=c.get("rect"); v=c.get("vertices"); n=c.get("normal")
        if not isinstance(k,str) or len(k)>256 or not isinstance(side,str) or not re.fullmatch(r"floor|ceiling|wall-[0-9]{1,3}",side) or (k,side) in keys: raise ValueError("Invalid chart")
        keys.add((k,side)); wall=side.startswith("wall-")
        if not isinstance(r,list) or len(r)!=(5 if wall else 4) or not all(number(x) for x in r): raise ValueError("Invalid chart bounds")
        w=math.hypot(r[2]-r[0],r[3]-r[1]) if wall else r[2]; h=r[4] if wall else r[3]
        if not .01<=w<=20 or not .01<=h<=20: raise ValueError("Chart dimensions")
        texels+=max(16,math.ceil(w*PPM))*max(16,math.ceil(h*PPM))
        if not isinstance(v,list) or not v or len(v)%9 or not all(number(x) for x in v): raise ValueError("Invalid receivers")
        verts+=len(v)
        if not isinstance(n,list) or len(n)!=3 or not all(number(x) for x in n) or not .98<=math.hypot(*n)<=1.02: raise ValueError("Invalid normal")
    if verts>MAX_TRI*9 or texels>1000000: raise ValueError("Receiver or texel limit")
def work(job,p):
    d=root/job; d.mkdir()
    try:
        (d/"scene.json").write_text(json.dumps(p,separators=(",",":")))
        with (d/"bake.log").open("w") as log:
            proc=subprocess.run(["blender","-b","-t",str(THREADS),"--python-exit-code","1","--python","/app/forma-cycles-bake.py","--",str(d/"scene.json"),str(d/"result.json"),"--samples",str(SAMPLES),"--ppm",str(PPM)],stdout=log,stderr=subprocess.STDOUT,timeout=TIMEOUT)
        out=d/"result.json"
        if proc.returncode or not out.is_file() or out.stat().st_size>MAX_RESULT: raise RuntimeError("Cycles failed: exit "+str(proc.returncode))
        with lock: jobs[job].update(state="done",finished=time.time())
    except Exception as e:
        with lock: jobs[job].update(state="error",error=str(e)[:200],finished=time.time())
    finally: (d/"scene.json").unlink(missing_ok=True)
def cleanup():
    now=time.time()
    for j,v in list(jobs.items()):
        if v["state"]!="running" and now-v.get("finished",now)>3600:
            jobs.pop(j,None); shutil.rmtree(root/j,ignore_errors=True)
class API(BaseHTTPRequestHandler):
    def end_headers(self):
        if self.headers.get("Origin")==ORIGIN:
            self.send_header("Access-Control-Allow-Origin",ORIGIN)
            self.send_header("Vary","Origin")
        self.send_header("Cache-Control","no-store")
        super().end_headers()
    def send_json(self,code,p):
        b=json.dumps(p).encode();self.send_response(code);self.send_header("Content-Type","application/json");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b)
    def auth(self):
        return bool(TOKEN) and hmac.compare_digest(self.headers.get("Authorization",""),"Bearer "+TOKEN)
    def do_OPTIONS(self):
        self.send_response(204);self.send_header("Access-Control-Allow-Methods","GET, POST, OPTIONS");self.send_header("Access-Control-Allow-Headers","Authorization, Content-Type");self.end_headers()
    def do_GET(self):
        if self.path=="/health":
            return self.send_json(200,{"service":"forma-cycles-v1","blender":bool(shutil.which("blender")),"configured":bool(TOKEN),"samples":SAMPLES,"ppm":PPM})
        if not self.auth():return self.send_json(401,{"error":"Access key required"})
        m=re.fullmatch(r"/jobs/([0-9a-f]{32})(/result)?",self.path)
        if not m:return self.send_json(404,{"error":"Not found"})
        j=m.group(1)
        with lock: cleanup(); v=jobs.get(j); v=dict(v) if v else None
        if not v:return self.send_json(404,{"error":"Job expired"})
        if m.group(2):
            if v["state"]!="done":return self.send_json(409,{"error":"Not ready"})
            try:
                with (root/j/"result.json").open("rb") as f:
                    self.send_response(200);self.send_header("Content-Type","application/json");self.send_header("Content-Length",str(os.fstat(f.fileno()).st_size));self.end_headers();shutil.copyfileobj(f,self.wfile)
            except OSError: pass
            return
        return self.send_json(200,v)
    def do_POST(self):
        if self.path!="/jobs":return self.send_json(404,{"error":"Not found"})
        if not self.auth():return self.send_json(401,{"error":"Access key required"})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=MAX_BODY:raise ValueError("Scene exceeds upload limit")
            raw=self.rfile.read(n);p=json.loads(raw);validate(p);key=hashlib.sha256(raw).hexdigest()
        except Exception as e:return self.send_json(400,{"error":str(e)[:200]})
        with lock:
            cleanup()
            for j,v in jobs.items():
                if v["key"]==key and v["state"] in ("running","done"):return self.send_json(200,{"id":j,"state":v["state"]})
            if any(v["state"]=="running" for v in jobs.values()) or len(jobs)>=8:return self.send_json(429,{"error":"Queue full"})
            j=secrets.token_hex(16);jobs[j]={"state":"running","key":key,"started":time.time()}
            threading.Thread(target=work,args=(j,p),daemon=True).start()
        return self.send_json(202,{"id":j,"state":"running"})
    def log_message(self,*args):pass
if __name__=="__main__":
    ThreadingHTTPServer(("0.0.0.0",int(os.environ.get("PORT","10000"))),API).serve_forever()
