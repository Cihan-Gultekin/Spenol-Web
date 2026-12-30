const C='spenol-v5',F=['./','index.html','app.js','sync.js','verbs.js','data.js','nunito.ttf','manifest.json','icon180.png','icon512.png']
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(!e.request.url.startsWith(self.location.origin)||e.request.method!=='GET')return
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))}
