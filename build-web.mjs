import {cp, readFile, writeFile, mkdir, rm, readdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {resolve, join} from "node:path";
const out=resolve("site");
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const files=["player-archive.js","portraits-data.js","career-mystery.js","career-mystery-ui.js","player-silhouette.svg","foottris-trophy.svg","foottris-data.js","foottris.js","foottris-ui.js","peaks.js","pitch.js","hangman.js","pitch-ui.js","finals-data.js","market-snapshot.js","special-games.js","special-ui.js","portraits","transfers-data.js","transfer-quiz.js","transfer-ui.js","careers.js","quiz-settings.js","quiz-ui.js","style.css","app.js","profile.js","questions.js","catalog.js","team-quiz.js","predictions.js","home-ui.js","community-ui.js","logo.png","stadium.svg","badges","pwa-icons","audio","web-ui.js","music-player.js"];
for(const file of files)await cp(file,join(out,file),{recursive:true});
let html=await readFile("index.html","utf8");
html=html.replace('href="/"','href="./"')
  .replace('<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/pwa-icons/icon-180.png">','<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./pwa-icons/icon-180.png">')
 .replace('<script src="questions.js">','<script src="web-mode.js"></script><script src="web-football.js"></script><script src="questions.js">')
 .replace('<script src="account.js"></script>','').replace('<script src="server-pwa.js"></script>','')
 .replace('</body>','<script src="web-ui.js"></script></body>');
await writeFile(join(out,"index.html"),html);
await writeFile(join(out,"web-mode.js"),"window.FootWeb={static:true};");
let football=await readFile("espn.js","utf8");
football=football.replace("module.exports=","window.FootWebFootball=");
await writeFile(join(out,"web-football.js"),"(function(){\n"+football+"\n})();");
const manifest={id:"./",name:"FootQuiz",short_name:"FootQuiz",description:"Sfide di cultura calcistica a tempo",start_url:"./",scope:"./",display:"standalone",background_color:"#090e1b",theme_color:"#090e1b",lang:"it",icons:[192,512].map(n=>({src:"./pwa-icons/icon-"+n+".png",sizes:n+"x"+n,type:"image/png",purpose:"any"}))};
await writeFile(join(out,"manifest.webmanifest"),JSON.stringify(manifest,null,2));
async function walk(dir,prefix=""){let result=[];for(const e of await readdir(dir,{withFileTypes:true})){let p=prefix+e.name;if(e.isDirectory())result.push(...await walk(join(dir,e.name),p+"/"));else result.push(p)}return result}
const assets=await walk(out);
const hash=createHash("sha256");
for(const file of assets)hash.update(await readFile(join(out,file)));
const version=hash.digest("hex").slice(0,12);
await writeFile(join(out,"sw.js"),`const CACHE="footquiz-${version}";
const ASSETS=${JSON.stringify(["./",...assets.map(x=>"./"+x)])};
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("footquiz-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=="GET"||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).catch(()=>caches.match(new URL("./index.html",scope))));return}
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});\n`);
console.log("FootQuiz PWA pronta in site/ · "+assets.length+" file");
