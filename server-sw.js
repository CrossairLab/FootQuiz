const CACHE="footquiz-server-v7";
const ASSETS=["/portraits/lionel-messi.jpg","/portraits/cristiano-ronaldo.jpg","/portraits/kylian-mbapp.jpg","/portraits/erling-haaland.jpg","/portraits/jude-bellingham.jpg","/portraits/mohamed-salah.jpg","/portraits/harry-kane.jpg","/portraits/robert-lewandowski.jpg","/portraits/kevin-de-bruyne.jpg","/portraits/neymar.jpg","/portraits/karim-benzema.jpg","/portraits/antoine-griezmann.jpg","/","/index.html","/style.css","/app.js","/finals-data.js","/peaks.js","/pitch.js","/hangman.js","/pitch-ui.js","/market-snapshot.js","/special-games.js","/special-ui.js","/transfers-data.js","/transfer-quiz.js","/transfer-ui.js","/careers.js","/quiz-settings.js","/quiz-ui.js","/profile.js","/questions.js","/catalog.js","/team-quiz.js","/predictions.js","/account.js","/home-ui.js","/community-ui.js","/logo.png","/stadium.svg","/server-pwa.js","/manifest.webmanifest","/pwa-icons/icon-180.png","/pwa-icons/icon-192.png","/pwa-icons/icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("footquiz-server-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==self.location.origin||u.pathname.startsWith("/api/"))return;
  if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).catch(()=>caches.match("/index.html")));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)));
});
