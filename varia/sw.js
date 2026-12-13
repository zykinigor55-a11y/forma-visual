const nameV='varia-6.1.1-b',base=self.registration.scope
self.addEventListener('install',e=>e.waitUntil(caches.open(nameV).then(c=>c.addAll(['./','install.js','manifest.json','icon-192.png','icon-180.png','style.css','font.ttf','icons.js','app.js','school.js','lessons.js','scenes.js','motion.js','room.webp','cat.webp','dog.webp'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(base))return
 e.respondWith(caches.open(nameV).then(async c=>{
 let hit=await c.match(e.request)
 if(hit&&/\.(webp|ttf)$/.test(e.request.url))return hit
 try{let res=await fetch(e.request);if(res.ok)await c.put(e.request,res.clone());return res}catch{return hit||Response.error()}
 }))
})
