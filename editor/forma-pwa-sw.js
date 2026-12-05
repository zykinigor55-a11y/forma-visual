// FORMA R36.14.4: network-first (no persistent cache) for editor navigation and release checks.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin)return;
 const scope=new URL(self.registration.scope);
 if(!u.pathname.startsWith(scope.pathname))return;
 const release=u.pathname===new URL('forma-release.json',scope).pathname;
 const updateCheck=u.pathname===new URL('forma-preview.html',scope).pathname&&u.searchParams.has('_update');
 if(r.mode==='navigate'||release||updateCheck)e.respondWith(fetch(r,{cache:'no-store'}));
});
