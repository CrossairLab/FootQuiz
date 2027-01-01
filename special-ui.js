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
  const hero=el("div",undefined,"special-hero "+(k==="formation"?"hero-pitch":"hero-market"));
  const art=el("div",undefined,"special-art");art.setAttribute("aria-hidden","true");
  if(k==="formation"){
   for(const count of [3,4,3,1]){const row=el("div",undefined,"art-row");for(let i=0;i<count;i++)row.append(el("span","●"));art.append(row)}
  }else{
   for(const p of [FootPeaks[0],FootPeaks[2]]){const img=el("img");img.src=p.image;img.alt="";art.append(img)}
  }
  const intro=el("div",undefined,"special-hero-copy");
  intro.append(el("span",k==="formation"?"MATCH DAY · ARCHIVIO FINALI":"CAREER PEAK · MERCATO","special-kicker"),
   el("h3",k==="formation"?"Scendi in campo":"Chi ha raggiunto il picco più alto?"),
   el("p",k==="formation"?"Completa gli undici titolari delle grandi finali. Clicca sulle maglie vuote e trova i nomi con l’impiccato.":"Confronta i picchi di carriera e costruisci la serie più lunga. Una risposta sbagliata chiude la sfida in singolo."));
  hero.append(intro,art);body.append(hero);
  const settings=el("div",undefined,"special-settings");settings.append(el("h3","Prepara la partita"));
  const [levelWrap,level]=field("Difficoltà",[["easy","Facile · campioni famosi"],["normal","Normale"],["hard","Difficile"]]);
  const [competitionWrap,competition]=field("Competizione",[["all","Tutte"],["Mondiale","Mondiale"],["Europeo","Europeo"],["Champions League","Champions League"]]);
  const [countWrap,count]=field("Round online",[["5","5"],["10","10"],["20","20"]]);
  const [nameWrap,name]=fieldName();settings.append(nameWrap,levelWrap);
  if(k==="formation")settings.append(competitionWrap);else settings.append(countWrap,el("p","In singolo la serie è infinita. In 1 vs 1 vince la serie più lunga. Picchi storici dell’archivio selezionato.","special-note"));
  body.append(settings);
  const error=el("p","","special-note");error.setAttribute("role","status");
  const config=()=>({mode:k,level:level.value,competition:k==="formation"?competition.value:"all",count:k==="formation"?5:Number(count.value),name:name.value.trim()||"Giocatore"});
  const actions=el("div",undefined,"special-actions");
  actions.append(button("▶ Gioca da solo",()=>solo(config(),error),"primary"),button("Crea stanza 1 vs 1",()=>online({action:"create",...config()},error)));
  const join=el("details",undefined,"special-join");join.append(el("summary","Hai un codice stanza?"));
  const [codeWrap,code]=fieldName("Codice stanza","ABC123");join.append(codeWrap,button("Entra nella stanza",()=>online({action:"join",...config(),code:code.value.trim().toUpperCase()},error),"primary"));
  body.append(actions,join,error);
 }

 function fieldName(label="Il tuo nome",placeholder="Giocatore"){const wrap=el("div"),l=el("label",label),i=el("input");i.placeholder=placeholder;i.maxLength=24;if(label==="Il tuo nome"&&typeof FootProfile!=="undefined"&&FootProfile.name!=="Giocatore")i.value=FootProfile.name;l.append(i);wrap.append(l);return [wrap,i]}
 async function solo(c,error){
  const gen=generation;error.textContent="Preparazione…";
  try{
   if(kind==="market"){startMarketSolo(c.level);return}
   let rounds,dataMode="historical";
   if(kind==="formation")rounds=G.formation(c.count,c.competition,Math.random,c.level);
   else{
    let data={mode:"historical",players:FootPeaks};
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
  if(kind==="market")body.append(el("p","Picchi di carriera · archivio Transfermarkt","special-note"),link("Fonte dati · archivio al 6 luglio 2026","https://github.com/dcaribou/transfermarkt-datasets"));
  
 }
 function drawQuestion(q,submit){
  if(q.kind==="formation"){
   const remoteGuess=session?async(index,kind,value)=>{
    const d=await call({action:"guess",...session,round:lastState.round,index,kind,value});
    if(d.state.phase!=="play"){renderOnline(d.state);return null}
    return d.state.question.hang;
   }:null;
   FootPitchUI.draw(q,body,submit,remoteGuess);
  }else{
   const cards=el("div",undefined,"market-cards peak-cards");
   for(const [i,p] of [q.left,q.right].entries()){
    const card=el("div",undefined,"market-player"),img=el("img");img.src=p.image||"player-silhouette.svg";img.alt=p.name;img.onerror=()=>{img.onerror=null;img.src="player-silhouette.svg"};
    card.append(el("small",i===0?"PICCO NOTO":"DA INDOVINARE","peak-label"),img,el("strong",p.name));
    if(i===0)card.append(el("b",money(p.value)),link("Fonte del picco",p.peakSource));
    else card.append(el("b","? €","peak-hidden"));
    if(p.source)card.append(link((p.artist||"Fonte")+" · "+(p.license||"Immagine"),p.source));
    if(p.licenseUrl)card.append(link("Licenza immagine",p.licenseUrl));
    cards.append(card);
   }
   body.append(cards,el("h3","Il secondo giocatore ha raggiunto un valore…"));
   const actions=el("div",undefined,"special-actions");actions.append(button("Più alto ↑",()=>submit("higher"),"primary"),button("Più basso ↓",()=>submit("lower")));body.append(actions);
  }
 }

 const money=n=>new Intl.NumberFormat("it-IT",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
 const bestKey="footquiz-market-streak-best";
 function bestSaved(){try{return Math.max(0,Number(localStorage.getItem(bestKey))||0)}catch{return 0}}
 function saveBest(n){try{localStorage.setItem(bestKey,String(Math.max(n,bestSaved())))}catch{}}
 function resultBanner(ok,title,detail){
  const box=el("div",undefined,"result-banner "+(ok===null?"result-neutral":ok?"result-win":"result-loss"));box.setAttribute("role","status");
  const mark=el("span",ok===null?"•":ok?"✓":"×","result-mark");mark.setAttribute("aria-hidden","true");
  const copy=el("div");copy.append(el("small",ok===null?"ESITO ROUND":ok?"RISPOSTA CORRETTA":"RISPOSTA ERRATA","result-kicker"),el("strong",title),el("p",detail));
  box.append(mark,copy);return box;
 }
 function startMarketSolo(level="normal"){
  const pool=G.marketPlayers(level),first=G.market(1,pool)[0];local={current:first,streak:0,best:bestSaved(),recent:[first.left.name,first.right.name],level};renderMarketSolo();
 }
 function renderMarketSolo(){
  const s=local,r=s.current;body.replaceChildren();
  const stats=el("div",undefined,"streak-stats");stats.append(el("strong","🔥 Serie "+s.streak),el("span","Record personale "+s.best));body.append(stats);
  drawQuestion(G.publicRound(r),answer=>{
   const result=G.grade(r,answer);if(result.points){s.streak++;s.best=Math.max(s.best,s.streak);saveBest(s.best)}
   body.replaceChildren();body.append(resultBanner(!!result.points,result.points?"Serie a "+s.streak:"Serie terminata",result.points?"Continua per superare il tuo record.":"Hai raggiunto una serie di "+s.streak+". Record personale "+s.best+"."));
   feedback(r,result);
   if(result.points)body.append(button("Prossimo confronto →",()=>{
    s.current=G.marketNext(r.right,s.recent,s.level);s.recent=[...s.recent,s.current.right.name].slice(-6);renderMarketSolo();
   },"primary"));
   else body.append(button("Riprova il record",startMarketSolo,"primary"));
  });
 }
 function feedback(r,result){
  body.append(el("h3","Risultato del round"));
  if(r.kind==="formation"){
   body.append(el("p",r.title+" · "+r.team));
   const list=el("ul");r.lineup.forEach(n=>list.append(el("li",n)));body.append(list,link("Fonte formazione",r.source),el("p","Titolari indovinati: "+result.points+" / 5"));
  }else{
   body.append(el("p",r.right.name+" · "+money(r.right.value)),el("p",r.answer==="higher"?"Picco più alto.":"Picco più basso."),link("Fonte del picco",r.right.peakSource),el("p",result.points?"Risposta corretta!":"Risposta errata."));
  }
 }
 function renderLocal(){
  const s=local,r=s.rounds[s.round];body.replaceChildren();header(s.round,s.rounds.length,s.score,s.dataMode);
  const q=G.publicRound(r);if(r.kind==="formation")q.solutions=r.lineup;drawQuestion(q,a=>{
   const result=G.grade(r,a);s.score+=result.points;body.replaceChildren();header(s.round,s.rounds.length,s.score,s.dataMode);body.append(resultBanner(result.points===5?true:result.points===0?false:null,result.points===5?"Formazione perfetta":"Round concluso","Titolari trovati: "+result.points+" / 5"));feedback(r,result);
   const end=s.round===s.rounds.length-1||(kind==="market"&&!result.points);
   body.append(button(end?"Vedi risultato":"Prossimo round →",()=>{if(end){body.replaceChildren(el("h3","Partita conclusa"),el("p","Punteggio: "+s.score),button("Rigioca",()=>setup(kind),"primary"));local=null}else{s.round++;renderLocal()}},"primary"));
  });
 }
 function renderOnline(s){
  const key=s.phase+":"+s.round;if(key===renderKey)return;clearInterval(clock);renderKey=key;lastState=s;body.replaceChildren();
  if(s.phase==="wait"){body.append(el("h3","Codice stanza: "+s.code),el("p","In attesa dell’avversario…"));return}
  if(s.phase==="end"){
   const me=s.players[s.you],them=s.players[1-s.you];const mine=kind==="market"?me.best:me.score,other=kind==="market"?them.best:them.score;
   if(mine>0&&mine>=other&&typeof FootProfile!=="undefined")FootProfile.award("special-"+s.id);
   body.append(resultBanner(mine===other?null:mine>other,mine===other?"Pareggio":mine>other?"Hai vinto!":"Partita conclusa",kind==="market"?"Migliore serie · "+mine:"Punteggio · "+mine),el("p",s.players.map(p=>p.name+" · "+p.score+" pt").join("  |  ")),button("Torna alle modalità",()=>setup(kind),"primary"));
   clearInterval(poll);clearInterval(clock);session=null;return;
  }
  header(s.round,s.total,s.players[s.you].score,s.dataMode);
  body.append(el("p",s.players.map(p=>p.name+" · "+p.score+" pt").join("  |  ")));
  if(s.phase==="reveal"){const result=s.solution.results[s.you];body.append(resultBanner(kind==="market"?!!result.points:result.points===5?true:result.points===0?false:null,kind==="market"?(result.points?"Serie a "+s.players[s.you].streak:"Serie interrotta"):"Round concluso",kind==="market"?"Record di partita "+s.players[s.you].best:"Titolari trovati: "+result.points+" / 5"));feedback(s.solution.round,result);body.append(el("p","Prossimo round tra poco…"));return}
  if(kind==="market")body.append(el("p","Serie "+s.players[s.you].streak+" · Record "+s.players[s.you].best,"streak-stats"));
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

