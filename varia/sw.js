const nameV='varia-6.9-photo-numbered',base=self.registration.scope
self.addEventListener('install',e=>e.waitUntil(caches.open(nameV).then(c=>c.addAll(['./',"covers/art-1.png","covers/english-1.png","covers/english-2.png","covers/math-1.png","covers/math-2.png","covers/music-1.png","covers/reading-1.png","covers/reading-2.png","covers/russian-1.png","covers/russian-2.png","covers/sport-1.png","covers/tech-1.png","covers/world-1.png","covers/world-2.png",'install-model.js','install.js','manifest.json','icon-192.png','icon-180.png','style.css','font.ttf','icons.js','child.js','app.js','school.js','lessons.js','scenes.js','motion.js','pet-beat.js','book-model.js','school-set.js','answer-index.js','answer-cards.js','answers.js','textbooks.js','book-routing.js','publisher-catalog.js','photo-fallback.js','vendor/ocr/tesseract.min.js','vendor/ocr/worker.min.js','vendor/ocr/tesseract-core-lstm.wasm.js','vendor/ocr/rus.traineddata.gz','homework-model.js','homework-extra.js','homework.js','vendor/pdf.min.mjs','vendor/pdf.worker.min.mjs','vendor/pdf.renderer.min.mjs','room.webp','cat.webp','dog.webp','catMore.webp','dogRun.webp'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('varia-6.9-photo-')&&n!==nameV)await caches.delete(n);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(base))return
 e.respondWith(caches.open(nameV).then(async c=>{
 let hit=await c.match(e.request)
 if(hit&&/\.(webp|ttf)$/.test(e.request.url))return hit
 try{let res=await fetch(e.request);if(res.ok)await c.put(e.request,res.clone());return res}catch{return hit||(e.request.mode==='navigate'&&await c.match('./'))||Response.error()}
 }))
})
