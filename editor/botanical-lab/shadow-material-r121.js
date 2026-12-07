// Preserve geometry material groups: trees may have a single material or an array.
export function cloneCasterMaterials(source){
 const clone=m=>{if(!m||typeof m.clone!=='function')throw new TypeError('Invalid tree shadow material');const c=m.clone();c.colorWrite=false;c.depthWrite=false;c.alphaToCoverage=false;c.transparent=false;return c;};
 if(Array.isArray(source)){const out=[];try{for(const m of source)out.push(clone(m));return out}catch(e){disposeCasterMaterials(out);throw e}}
 return clone(source);
}
export function disposeCasterMaterials(source){for(const m of Array.isArray(source)?source:[source])m?.dispose?.();}
