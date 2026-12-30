const C='spenol-v1',F=['./','index.html','app.js','data.js','manifest.json','icon180.png','icon512.png']
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)))
self.onfetch=e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))
