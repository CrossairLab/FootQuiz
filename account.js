(()=>{
  const $=id=>document.getElementById(id);
  const predKey="footquiz.predictions.v1",activeKey="footquiz.account.active",backupKey="footquiz.guest.backup";
  let account=null,register=false,applying=false,dirty=false,saving=null,timer=null,ready=false;
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
  const remove=k=>{try{localStorage.removeItem(k)}catch{}};
  const notice=s=>$("accountNotice").textContent=s;
  async function api(route,body){
    if(location.protocol==="file:")throw Error("Avvia il server con npm start e apri http://localhost:3000.");
    let r=await fetch("/api/account/"+route,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{});
    let data=await r.json();if(!r.ok)throw Error(data.error||"Errore di connessione.");return data;
  }
  function ui(){
    $("accountOpen").textContent=account?"Account":"Accedi";
    $("accountGuest").hidden=!!account;$("accountMember").hidden=!account;
    $("accountTitle").textContent=account?"Il tuo account":register?"Crea account":"Accedi";
    $("accountName").textContent=account?"Connesso come "+account.username:"";
    $("accountSubmit").textContent=register?"Crea account":"Accedi";
    $("accountSwitch").textContent=register?"Hai già un account? Accedi":"Crea un account";
    $("accountPassword").autocomplete=register?"new-password":"current-password";
  }
  function localData(){return {profile:FootProfile.snapshot(),predictions:read(predKey)||{}}}
  function apply(data){
    applying=true;
    try{
      FootProfile.restore(data?.profile||null);write(predKey,data?.predictions||{});
      window.dispatchEvent(new Event("footquiz:account"));
    }finally{applying=false}
  }
  function activate(a){
    account={username:a.username,revision:a.revision};write(activeKey,a.username);
    dirty=false;apply(a);ui();
  }
  function changed(){
    if(!account||applying)return;dirty=true;clearTimeout(timer);timer=setTimeout(()=>flush(),250);
  }
  async function flush(){
    clearTimeout(timer);
    if(saving){await saving;if(dirty)return flush();return true}
    if(!account||!dirty)return true;
    dirty=false;
    saving=(async()=>{
      try{let r=await api("save",{...localData(),revision:account.revision});account.revision=r.revision;notice("Profilo e gettoni salvati nel database.");return true}
      catch(e){dirty=true;notice("Salvataggio sospeso. "+e.message);$("accountOpen").textContent="Account •";return false}
    })();
    let ok=await saving;saving=null;
    if(ok&&dirty)return flush();
    return ok;
  }
  window.addEventListener("footquiz:profile",changed);window.addEventListener("footquiz:predictions",changed);
  $("accountOpen").onclick=()=>{notice("");ui();$("accountDialog").showModal()};
  $("closeAccount").onclick=()=>$("accountDialog").close();
  $("accountSwitch").onclick=()=>{register=!register;notice("");ui()};
  $("accountForm").onsubmit=async e=>{
    e.preventDefault();if(!ready)return;
    let username=$("accountUsername").value.trim(),password=$("accountPassword").value;
    $("accountSubmit").disabled=true;
    try{
      let guest=localData();
      let r=await api(register?"register":"login",{username,password,...(register?guest:{})});
      write(backupKey,guest);activate(r.account);$("accountPassword").value="";notice("Accesso effettuato.");
    }catch(e){notice(e.message)}finally{$("accountSubmit").disabled=false}
  };
  $("accountSync").onclick=async()=>{dirty=true;await flush()};
  $("accountReload").onclick=async()=>{
    if(!confirm("Caricare il profilo dal database? Le modifiche locali non salvate saranno sostituite."))return;
    if(saving)await saving;
    try{let r=await api("me");if(!r.account)throw Error("Accedi di nuovo.");activate(r.account);notice("Profilo caricato dal database.")}catch(e){notice(e.message)}
  };
  $("accountLogout").onclick=async()=>{
    if(!(await flush())){if(!confirm("Il salvataggio non è riuscito. Uscire comunque?"))return}
    try{await api("logout");account=null;remove(activeKey);apply(read(backupKey));remove(backupKey);ui();notice("Hai effettuato l’uscita.")}
    catch(e){notice(e.message)}
  };
  $("homeLogo").onclick=e=>{
    e.preventDefault();window.dispatchEvent(new Event("footquiz:home"));
    leave();
  };
  (async()=>{
    ui();
    if(location.protocol==="file:"){ready=true;return}
    try{
      let r=await api("me");
      if(r.account)activate(r.account);
      else if(read(activeKey)){remove(activeKey);apply(read(backupKey));remove(backupKey)}
    }catch{notice("Impossibile collegarsi al server. Riprova dopo averlo avviato.")}
    finally{ready=true}
  })();
})();
