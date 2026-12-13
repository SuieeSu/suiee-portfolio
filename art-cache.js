const prefix='suiee-art-'
const version=prefix+'20261213-1'
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==version) await caches.delete(key)
 await self.clients.claim()
})()))
// Cache only the portfolio artwork. Never intercept video ranges or navigation.
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==location.origin||url.search||req.headers.has('range')||
 !/^\/espresso-(?:lib\.js|model\.bin|poster\.webp)$/.test(url.pathname)&& !/^\/(?:display\/(?:1200|1920|2880)-\d{1,2}|\d{1,2}|previews|coffee-preview)\.(?:webp|avif)$/.test(url.pathname)) return
 event.respondWith((async()=>{
  const cache=await caches.open(version).catch(()=>null)
  if(!cache)return fetch(req)
  const saved=await cache.match(req).catch(()=>null)
  if(saved && req.cache!=='reload' && Date.now()-Number(saved.headers.get('x-local-time'))<86400000)return saved
  try{
   const response=await fetch(req)
   if(response.status===200){
    const headers=new Headers(response.headers)
    headers.set('x-local-time',String(Date.now()))
    const copy=new Response(response.clone().body,{headers})
    event.waitUntil(cache.put(req,copy).catch(()=>{}))
   }
   return response
  }catch(error){if(saved)return saved;throw error}
 })())
})
