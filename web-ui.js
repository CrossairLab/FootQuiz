(()=>{
 const $=id=>document.getElementById(id);
 let installPrompt=null;
 const dialog=document.createElement("dialog");
 dialog.id="webDialog";
 dialog.innerHTML='<div class="dialog-head"><div><div class="eyebrow">FOOTQUIZ WEB</div><h2 id="webTitle"></h2></div><button class="secondary" id="webClose" aria-label="Chiudi">✕</button></div><p id="webMessage"></p><button class="primary" id="webDone">Ho capito</button>';
 document.body.append(dialog);
 function show(title,message){$("webTitle").textContent=title;$("webMessage").textContent=message;if(!dialog.open)dialog.showModal()}
 $("webClose").onclick=$("webDone").onclick=()=>dialog.close();
 $("homeLogo").onclick=e=>{e.preventDefault();window.dispatchEvent(new Event("footquiz:home"));leave()};
 const install=$("accountOpen");install.textContent="↓ Installa app";
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e});
 window.addEventListener("appinstalled",()=>{installPrompt=null;install.hidden=true});
 if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)install.hidden=true;
 install.onclick=async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();return}
 show("Installa FootQuiz","Su Chrome o Edge apri il menu del browser e scegli Installa FootQuiz o Installa app. Su iPhone e iPad, in Safari usa Condividi → Aggiungi alla schermata Home.");};
 document.addEventListener("click",e=>{
  const target=e.target.closest('[data-mode="duel"],[data-mode="trio"],[data-mode="teamOnline"],#communityMatch,#communityRank');
  if(!target)return;
  e.preventDefault();e.stopImmediatePropagation();
  show("Modalità online","Questa versione web salva i progressi sul dispositivo. Duelli tra dispositivi, amici e classifiche globali richiedono un server condiviso. Puoi già giocare contro i bot.");
 },true);
 const info=$("infoDialog");
 info.querySelector("p").textContent="Il profilo e i gettoni vengono salvati in questo browser. Se cancelli i dati del browser, potresti perdere i progressi. Questa versione non sincronizza account o stanze online.";
 if("serviceWorker" in navigator&&window.isSecureContext)navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
