(()=>{
 const $=id=>document.getElementById(id),dialog=$("specialDialog"),body=$("specialBody"),G=FootSpecial;
 let kind="",session=null,local=null,poll=null,clock=null,busy=false,generation=0,renderKey="",lastState=null;
 const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const button=(text,fn,cls="secondary")=>{const b=el("button",text,cls);b.type="button";b.onclick=fn;return b};
 const link=(text,url)=>{const a=el("a",text);a.href=url;a.target="_blank";a.rel="noopener";return a};
 function clear(){generation++;clearInterval(poll);clearInterval(clock);poll=clock=null;busy=false;renderKey="";lastState=null;local=null;session=null}
 function close(){const old=session;clear();dialog.close();if(old)call({action:"leave",...old}).catch(()=>{})}
 async function call(data){const r=await fetch("/api/special",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const d=await r.json();if(!r.ok)throw Error(d.error||"Connessione non disponibile.");return d}
 function field(label,values){const wrap=el("div"),l=el("label",label),s=el("select");for(const [v,t] of values){const o=el("option",t);o.value=v;s.append(o)}l.append(s);wrap.append(l);return [wrap,s]}
 function setup(k){
  clear();kind=k;$("specialTitle").textContent=k==="formation"?"Indovina la formazione":"Valore di mercato";body.replaceChildren();
  body.append(el("p",k==="formation"?"Completa i quattro titolari mancanti nelle finali storiche.":"Confronta due giocatori e scegli se il secondo vale di più o di meno."));
  const [competitionWrap,competition]=field("Competizione",[["all","Tutte"],["Mondiale","Mondiale"],["Europeo","Europeo"],["Champions League","Champions League"]]);
  const [countWrap,count]=field("Round",[["5","5"],["10","10"]]);if(k==="formation")count.value="5";
  const [nameWrap,name]=fieldName();
  const [codeWrap,code]=fieldName("Codice stanza","ABC123");
  body.append(nameWrap);if(k==="formation")body.append(competitionWrap);else body.append(el("p","Senza un servizio dati configurato si usano stime storiche con anno indicato.","special-note"));
  if(k==="market")body.append(countWrap);
  const error=el("p","","special-note");error.setAttribute("role","status");
  const config=()=>({mode:k,competition:k==="formation"?competition.value:"all",count:k==="formation"?5:Number(count.value),name:name.value.trim()||"Giocatore"});
  const actions=el("div",undefined,"special-actions");
  actions.append(button("Single player",()=>solo(config(),error),"primary"),button("Crea stanza online",()=>online({action:"create",...config()},error)));
  body.append(actions,codeWrap,button("Entra nella stanza",()=>online({action:"join",...config(),code:code.value.trim().toUpperCase()},error)),error);
 }
 function fieldName(label="Il tuo nome",placeholder="Giocatore"){const wrap=el("div"),l=el("label",label),i=el("input");i.placeholder=placeholder;i.maxLength=24;if(label==="Il tuo nome"&&typeof FootProfile!=="undefined"&&FootProfile.name!=="Giocatore")i.value=FootProfile.name;l.append(i);wrap.append(l);return [wrap,i]}
 async function solo(c,error){
  const gen=generation;error.textContent="Preparazione…";
  try{
   let rounds,dataMode="historical";
   if(kind==="formation")rounds=G.formation(c.count,c.competition);
   else{
    let data={mode:"historical",players:FootMarketSnapshot};
    try{if(location.protocol!=="file:")data=await call({action:"market"})}catch{}
    dataMode=data.mode;rounds=G.market(c.count,data.players);
   }
   if(gen!==generation)return;if(rounds.length<c.count)throw Error("Dati insufficienti.");
   local={rounds,round:0,score:0,dataMode};renderLocal();
  }catch(e){error.textContent=e.message}
 }
 async function online(data,error){
  if(busy)return;busy=true;const gen=generation;error.textContent="Connessione…";
  try{
   const d=await call(data);if(gen!==generation)return;
   session={code:d.state.code,token:d.token};renderOnline(d.state);
   poll=setInterval(async()=>{if(busy||!session)return;busy=true;try{const r=await call({action:"state",...session});if(gen===generation)renderOnline(r.state)}catch(e){if(gen===generation)status(e.message)}finally{busy=false}},500);
  }catch(e){error.textContent=e.message}finally{busy=false}
 }
 function status(msg){let s=body.querySelector(".special-status");if(!s){s=el("p","","special-status");body.append(s)}s.textContent=msg}
 function header(round,total,score,dataMode){
  const line=el("div",undefined,"special-head");line.append(el("strong","Round "+(round+1)+" / "+total),el("strong",score+" pt"));body.append(line);
  if(kind==="market")body.append(el("p",dataMode==="live"?"Valutazioni Sportmonks · aggiornamento secondo la fonte":"Modalità storica · valori al trasferimento, anni diversi","special-note"));
  if(kind==="market"&&dataMode!=="live")body.append(link("Fonte valori storici · Tiago Cumetti, CC BY 4.0","https://doi.org/10.5281/zenodo.17921143"));
 }
 function drawQuestion(q,submit){
  if(q.kind==="formation"){
   body.append(el("h3",q.title),el("p","Seleziona i quattro titolari mancanti in qualsiasi ordine · "+q.team));
   const grid=el("div",undefined,"lineup-grid"),selects=[];
   q.lineup.forEach((name,i)=>{
    const cell=el("div",undefined,"lineup-slot");cell.append(el("small","Titolare "+(i+1)));
    if(name)cell.append(el("strong",name));
    else{
     const s=el("select");s.setAttribute("aria-label","Titolare "+(i+1));const blank=el("option","Scegli…");blank.value="";s.append(blank);
     for(const n of q.options){const o=el("option",n);o.value=n;s.append(o)}selects.push(s);cell.append(s);
    }grid.append(cell);
   });
   body.append(grid);
   const confirm=button("Conferma formazione",()=>submit(selects.map(s=>s.value)),"primary");confirm.disabled=true;
   selects.forEach(s=>s.onchange=()=>{const v=selects.map(x=>x.value);confirm.disabled=v.some(x=>!x)||new Set(v).size!==v.length});body.append(confirm,button("Passa",()=>submit([])));
  }else{
   const cards=el("div",undefined,"market-cards");
   for(const [i,p] of [q.left,q.right].entries()){
    const card=el("div",undefined,"market-player"),img=el("img");img.src=p.image;img.alt=p.name;img.loading="lazy";card.append(img,el("strong",p.name));
    if(i===0)card.append(el("b",money(p.value)),el("small",p.year?"Riferimento "+p.year:""));
    if(p.source)card.append(link((p.artist||"Fonte")+" · "+(p.license||"Fonte dati"),p.source));
    if(p.licenseUrl)card.append(link("Licenza immagine",p.licenseUrl));
    cards.append(card);
   }
   body.append(cards,el("h3","Il secondo giocatore vale…"));
   const actions=el("div",undefined,"special-actions");actions.append(button("Di più ↑",()=>submit("higher"),"primary"),button("Di meno ↓",()=>submit("lower")));body.append(actions);
  }
 }
 const money=n=>new Intl.NumberFormat("it-IT",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
 function feedback(r,result){
  body.append(el("h3","Risultato del round"));
  if(r.kind==="formation"){
   body.append(el("p",r.title+" · "+r.team));
   const list=el("ul");r.lineup.forEach(n=>list.append(el("li",n)));body.append(list,link("Fonte formazione",r.source),el("p","Titolari indovinati: "+result.points+" / 4"));
  }else{
   body.append(el("p",r.right.name+" · "+money(r.right.value)+" ("+r.right.year+")"),el("p",r.answer==="higher"?"Vale di più.":"Vale di meno."),el("p",result.points?"Risposta corretta!":"Risposta errata."));
  }
 }
 function renderLocal(){
  const s=local,r=s.rounds[s.round];body.replaceChildren();header(s.round,s.rounds.length,s.score,s.dataMode);
  const q=G.publicRound(r);drawQuestion(q,a=>{
   const result=G.grade(r,a);s.score+=result.points;body.replaceChildren();header(s.round,s.rounds.length,s.score,s.dataMode);feedback(r,result);
   const end=s.round===s.rounds.length-1||(kind==="market"&&!result.points);
   body.append(button(end?"Vedi risultato":"Prossimo round →",()=>{if(end){body.replaceChildren(el("h3","Partita conclusa"),el("p","Punteggio: "+s.score),button("Rigioca",()=>setup(kind),"primary"));local=null}else{s.round++;renderLocal()}},"primary"));
  });
 }
 function renderOnline(s){
  clearInterval(clock);
  const key=s.phase+":"+s.round;if(key===renderKey)return;renderKey=key;lastState=s;body.replaceChildren();
  if(s.phase==="wait"){body.append(el("h3","Codice stanza: "+s.code),el("p","In attesa dell’avversario…"));return}
  if(s.phase==="end"){
   const mine=s.players[s.you].score,other=s.players[1-s.you].score;
   if(mine>0&&mine>=other&&typeof FootProfile!=="undefined")FootProfile.award("special-"+s.id);
   body.append(el("h3",mine===other?"Pareggio":mine>other?"Hai vinto!":"Partita conclusa"),el("p",s.players.map(p=>p.name+" · "+p.score+" pt").join("  |  ")),button("Torna alle modalità",()=>setup(kind),"primary"));
   clearInterval(poll);clearInterval(clock);session=null;return;
  }
  header(s.round,s.total,s.players[s.you].score,s.dataMode);
  body.append(el("p",s.players.map(p=>p.name+" · "+p.score+" pt").join("  |  ")));
  if(s.phase==="reveal"){feedback(s.solution.round,s.solution.results[s.you]);body.append(el("p","Prossimo round tra poco…"));return}
  const timer=el("p","","special-clock");body.append(timer);
  const offset=s.now-Date.now();clearInterval(clock);const tick=()=>{timer.textContent="Tempo: "+Math.max(0,Math.ceil((s.deadline-Date.now()-offset)/1000))+" s"};tick();clock=setInterval(tick,200);
  drawQuestion(s.question,async a=>{
   if(busy)return;busy=true;
   body.querySelectorAll("button,select").forEach(b=>b.disabled=true);
   try{const d=await call({action:"answer",...session,round:s.round,answer:a});if(d.state.phase==="play"&&d.state.answered)status("Risposta inviata. Attendi l’avversario.");else renderOnline(d.state)}
   catch(e){status(e.message);body.querySelectorAll("button,select").forEach(b=>b.disabled=false)}finally{busy=false}
  });
  if(s.answered){body.querySelectorAll("button,select").forEach(b=>b.disabled=true);status("Risposta inviata. Attendi l’avversario.")}
 }
 document.querySelectorAll("[data-special]").forEach(b=>b.onclick=()=>{setup(b.dataset.special);dialog.showModal()});
 $("specialClose").onclick=close;dialog.addEventListener("cancel",e=>{e.preventDefault();close()});
})();
