/* Essence Billing offline support: app opens and works without internet */
const CACHE="essence-beta-3.5.0";
const CORE=["./","index.html","manifest.json","icon-192.png","icon-512.png","lib/jspdf.umd.min.js","lib/jspdf.plugin.autotable.min.js","lib/xlsx.full.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(/(^|\.)google(apis)?\.com$/.test(u.hostname)&&!/fonts\./.test(u.hostname))return;
 const page=r.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith("index.html");
 if(page&&u.origin===location.origin){ /* network first, so updates arrive; cached copy when offline */
  e.respondWith(fetch(r).then(res=>{if(res.ok&&!u.search){const c=res.clone();caches.open(CACHE).then(ca=>ca.put("index.html",c))}return res}).catch(()=>caches.match("index.html")));return}
 /* libraries, icons, fonts: cache first */
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const c=res.clone();caches.open(CACHE).then(ca=>ca.put(r,c))}return res}).catch(()=>m)));
});
