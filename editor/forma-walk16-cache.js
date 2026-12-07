/* Small binary lightmap cache. The editor can proceed if IndexedDB is unavailable. */
(() => {
 let opening;
 function database(){
  return opening??=new Promise((resolve,reject)=>{
   const request=indexedDB.open('forma-walk16-lightmaps',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('maps',{keyPath:'key'});
   request.onsuccess=()=>resolve(request.result);
   request.onerror=request.onblocked=()=>reject(request.error);
  });
 }
 async function read(key){
  try{
   const db=await database();
   return await new Promise((resolve,reject)=>{
    const request=db.transaction('maps').objectStore('maps').get(key);
    request.onsuccess=()=>resolve(request.result?.value);
    request.onerror=()=>reject(request.error);
   });
  }catch{return undefined}
 }
 async function write(key,value){
  try{
   const db=await database();
   const store=db.transaction('maps','readwrite').objectStore('maps');
   store.put({key,value,time:Date.now()});
   const request=store.getAll();
   request.onsuccess=()=>{
    const stale=request.result.sort((a,b)=>b.time-a.time).slice(16);
    for(const record of stale)store.delete(record.key);
   };
  }catch{/* optional cache */}
 }
 window.FormaWalk16Cache={read,write};
})();
