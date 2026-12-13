const V='noxtez-v22',SHELL=['./','app.js?v=22','supabase.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(path=>new Request(new URL(path,self.location.href),{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('noxtez-v')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(u.pathname===new URL('manifest.webmanifest',self.registration.scope).pathname&&u.searchParams.has('brand')){
  e.respondWith(caches.open('noxtez-branding').then(async cache=>(await cache.match(r))||fetch(new URL('manifest.webmanifest',self.registration.scope))));
  return;
}
if(r.mode==='navigate'){e.respondWith(fetch(r,{cache:'no-cache'}).catch(()=>caches.match('./')));return}
e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r)))});

self.addEventListener('message',event=>{
  const message=event.data;
  if(message?.type!=='branding'||!/^app-icon-[\da-f-]+-192\.png$/i.test(message.id))return;
  const sizes=[192,512];
  let icons;
  try{
    icons=sizes.map(size=>{
      const src=new URL(message.icons?.[size]);
      if(src.protocol!=='https:'||!src.pathname.endsWith(message.id.replace('-192.png','-'+size+'.png')))throw Error('Invalid app icon');
      return {src:src.href,sizes:size+'x'+size,type:'image/png'};
    });
  }catch(e){return}
  event.waitUntil((async()=>{
    const manifestUrl=new URL('manifest.webmanifest',self.registration.scope);
    const response=await fetch(manifestUrl);
    if(!response.ok)return;
    const manifest=await response.json(),cache=await caches.open('noxtez-branding');
    manifest.icons=icons;
    manifestUrl.searchParams.set('brand',message.id);
    await cache.put(manifestUrl,new Response(JSON.stringify(manifest),{headers:{'Content-Type':'application/manifest+json'}}));
    event.ports[0]?.postMessage('ready');
  })());
});
self.addEventListener('notificationclick',event=>{
  const url=new URL(event.notification.data?.url||'./',self.registration.scope);
  event.notification.close();
  if(!url.href.startsWith(self.registration.scope))return;
  event.waitUntil(clients.openWindow(url.href));
});
