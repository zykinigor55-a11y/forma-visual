// ALFA R282 — exact original generator in a dedicated Web Worker.
self.onmessage=async e=>{
 try{
  const {dimensions,source}=e.data;
  const cdn='https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
  importScripts(cdn+'pyodide.js');
  const py=await loadPyodide({indexURL:cdn});
  await py.loadPackage(['numpy','scipy','shapely','Pillow','micropip']);
  await py.runPythonAsync("import micropip\nawait micropip.install(['trimesh==4.11.1','networkx==3.6.1'])");
  const response=await fetch(source);if(!response.ok)throw Error('Не загружен исходник R282');
  py.FS.writeFile('/tmp/build_alpha.py',await response.text());
  py.globals.set('alpha_dimensions',JSON.stringify(dimensions));
  await py.runPythonAsync(`import json, sys, runpy
w,d,r=json.loads(alpha_dimensions)
sys.argv=['build_alpha.py','--width',str(w),'--length',str(d),'--rise',str(r),'--out','/tmp/alpha','--no-render']
runpy.run_path('/tmp/build_alpha.py',run_name='__main__')`);
  const bytes=py.FS.readFile('/tmp/alpha/ALFA_R282.glb');const buffer=bytes.slice().buffer;
  self.postMessage({buffer},[buffer]);
 }catch(e){self.postMessage({error:String(e.message||e)});}
};
