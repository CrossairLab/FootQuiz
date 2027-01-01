(()=>{
  const names={PL:"Premier League",PD:"La Liga",BL1:"Bundesliga",SA:"Serie A",FL1:"Ligue 1",CL:"Champions League",EL:"Europa League"};
  const $=id=>document.getElementById(id);
  const normalize=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const storage="footquiz.predictions.v1";
  let raw={};try{raw=JSON.parse(localStorage.getItem(storage)||"{}")||{}}catch{}
  const saved={entries:raw.entries||Object.fromEntries(Object.entries(raw).filter(([k,v])=>k!=="draft"&&k!=="slips"&&v&&v.matchId)),draft:Array.isArray(raw.draft)?raw.draft:[],slips:Array.isArray(raw.slips)?raw.slips:[]};
  let feed=null,tab="matches",opened=false,serial=0,placing=false;
  const el=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
  function save(){try{localStorage.setItem(storage,JSON.stringify(saved))}catch{}window.dispatchEvent(new Event("footquiz:predictions"))}
  function message(s){$("predictionStatus").textContent=s}
  async function api(path){
    if(window.FootWeb?.static){if(path==="feed")return FootWebFootball.feed();if(path.startsWith("standings/"))return FootWebFootball.standings(path.slice(10));if(path.startsWith("match/"))return FootWebFootball.detail(path.slice(6));throw Error("Dati non disponibili.")}
    if(location.protocol==="file:")throw Error("Avvia il server con npm start per accedere ai dati delle partite.");
    let r=await fetch("/api/football/"+path);let data=await r.json();if(!r.ok)throw Error(data.error||"Dati non disponibili.");return data;
  }
  function selectTab(t){tab=t;["matches","standings","saved"].forEach(x=>$(x+"Tab").classList.toggle("chosen",x===t));render()}
  function league(){return $("leagueSelect").value}
  function selectOptions(){let s=$("leagueSelect");s.append(new Option("Tutte le competizioni","all"));Object.entries(names).forEach(([c,n])=>s.append(new Option(n,c)))}
  function score90(m){let s=m.regular||(m.duration==="REGULAR"||!m.duration?m.score:null);return s&&Number.isInteger(s.home)&&Number.isInteger(s.away)?s:null}
  function resolve(p,m){
    if(["CANCELLED","AWARDED","SUSPENDED"].includes(m.status))return "void";
    if(m.status!=="FINISHED")return "pending";
    let s=score90(m);if(!s)return "pending";
    if(p.type==="result")return (s.home>s.away?"1":s.home<s.away?"2":"X")==p.choice?"correct":"wrong";
    if(p.type==="goals")return (s.home+s.away>Number(p.line||2.5)?"Over":"Under")==p.choice?"correct":"wrong";
    return "pending";
  }
  async function settle(){
    if(!feed)return;
    for(const p of Object.values(saved.entries)){
      if(p.status!=="pending")continue;let m=feed.matches.find(x=>x.id===p.matchId);if(!m)continue;
      if(p.type==="scorer"&&m.status==="FINISHED"){try{let d=await api("match/"+m.id);p.status=d.goals?.some(n=>normalize(n)===normalize(p.choice))?"correct":"wrong"}catch{continue}}
      else p.status=resolve(p,m);if(p.status==="pending")continue;if(p.status==="correct")FootProfile.predictionReward(p.id);save();
    }
    for(const slip of saved.slips){
      if(slip.status!=="pending")continue;
      for(const p of slip.picks){if(p.status!=="pending")continue;let m=feed.matches.find(x=>x.id===p.matchId);if(m)p.status=resolve(p,m)}
      if(slip.picks.some(p=>p.status==="wrong")){slip.status="lost";slip.settled=Date.now();save();continue}
      if(!slip.picks.every(p=>p.status==="correct"||p.status==="void"))continue;
      let multiplier=slip.picks.filter(p=>p.status!=="void").reduce((v,p)=>v*p.odds,1),payout=Math.floor(slip.stake*multiplier);
      slip.status="won";slip.payout=payout;slip.settled=Date.now();FootProfile.wagerReward(slip.id,payout);save();
    }
  }
  async function refresh(){
    let n=++serial;message("Caricamento partite, risultati e quote…");
    try{let data=await api("feed");if(n!==serial)return;feed=data;await settle();if(n!==serial)return;message((feed.notice||"Dati partite · ESPN")+" · aggiornato alle "+new Date(feed.updated).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit",second:"2-digit"}));render()}
    catch(e){if(n!==serial)return;feed=null;message(e.message);$("predictionContent").replaceChildren()}
  }
  function cardBase(title,sub){let c=el("article",undefined,"prediction-card");c.append(el("small",sub,"eyebrow"),el("h3",title));return c}
  function logo(name,url,cls="team-crest"){
    if(!url)return el("span",String(name||"⚽").slice(0,1),cls+" crest-fallback");let img=el("img");img.src=url;img.alt="Stemma "+name;img.loading="lazy";img.className=cls;img.referrerPolicy="no-referrer";img.onerror=()=>{img.replaceWith(el("span",String(name||"⚽").slice(0,1),cls+" crest-fallback"))};return img;
  }
  const money=n=>Number(n).toLocaleString("it-IT");
  function addPick(m,type,choice,odds,line){
    if(Date.now()>=new Date(m.date).getTime()||!["SCHEDULED","TIMED"].includes(m.status)){message("La partita è già iniziata: la selezione è chiusa.");return}
    let key=m.id+"-"+type,at=saved.draft.findIndex(x=>x.key===key);
    const pick={key,matchId:m.id,type,choice,odds,line,home:m.home,away:m.away,homeLogo:m.homeLogo,awayLogo:m.awayLogo,league:m.league,date:m.date,status:"pending"};
    if(at>=0&&saved.draft[at].choice===choice)saved.draft.splice(at,1);else if(at>=0)saved.draft[at]=pick;else saved.draft.push(pick);
    save();render();message("Schedina aggiornata.");
  }
  function outcome(m,type,choice,odds,label,line){
    if(!Number.isFinite(odds)||odds<1)return null;let selected=saved.draft.some(p=>p.key===m.id+"-"+type&&p.choice===choice);
    let b=el("button",undefined,"odds-pick"+(selected?" chosen":""));b.append(el("small",label),el("strong",odds.toFixed(2)));b.type="button";
    b.onclick=()=>addPick(m,type,choice,odds,line);return b;
  }
  function matchCard(m){
    let date=new Date(m.date).toLocaleString("it-IT",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
    let live=["IN_PLAY","LIVE","PAUSED","EXTRA_TIME","PENALTY_SHOOTOUT"].includes(m.status);
    let status=live?"● LIVE"+(m.minute?" · "+m.minute:""):m.status==="FINISHED"?"FINITA":m.status==="UNCONFIRMED"?"Esito da aggiornare":date;
    let card=cardBase("",names[m.league]+" · "+status);let title=card.querySelector("h3");title.className="fixture-title";
    title.append(logo(m.home,m.homeLogo),el("span",m.home),el("b","–","fixture-dash"),logo(m.away,m.awayLogo),el("span",m.away));
    if(m.score?.home!=null&&m.score?.away!=null)card.append(el("strong",m.score.home+" : "+m.score.away,"match-score"));
    if(["SCHEDULED","TIMED"].includes(m.status)&&Date.now()<new Date(m.date).getTime()){
      const odds=m.odds,markets=el("div",undefined,"match-markets");
      if(odds?.result){let row=el("div",undefined,"odds-row");row.append(el("small","Esito · 90′","market-label"));
        [["1",odds.result.home,"1 · "+m.home],["X",odds.result.draw,"X · Pareggio"],["2",odds.result.away,"2 · "+m.away]].forEach(([ch,q,label])=>{let b=outcome(m,"result",ch,q,label);if(b)row.append(b)});if(row.children.length>1)markets.append(row)}
      if(odds?.over&&odds?.under){let row=el("div",undefined,"odds-row");row.append(el("small","Totale gol · "+(odds.totalLine||2.5),"market-label"));
        [["Over",odds.over],["Under",odds.under]].forEach(([ch,q])=>{let b=outcome(m,"goals",ch,q,ch+" "+(odds.totalLine||2.5),odds.totalLine||2.5);if(b)row.append(b)});if(row.children.length>1)markets.append(row)}
      if(markets.children.length){card.append(markets,el("small","Quote "+(odds.provider||"ESPN")+" · valori decimali · aggiornamento feed "+new Date(odds.updated||feed.updated).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}),"odds-source"))}
      else card.append(el("p","Quote prepartita non disponibili per questa gara nel feed live.","odds-unavailable"));
    }
    return card;
  }
  function slipDraft(){
    let panel=el("section",undefined,"slip-panel"),top=el("div",undefined,"slip-head");top.append(el("div","LA TUA SCHEDINA","eyebrow"),el("strong",saved.draft.length+" selezioni"));panel.append(top);
    if(!saved.draft.length)panel.append(el("p","Seleziona una quota da una partita per iniziare."));
    saved.draft.forEach(p=>{let row=el("div",undefined,"slip-pick");row.append(logo(p.home,p.homeLogo),el("span",p.home+" – "+p.away+" · "+(p.type==="result"?p.choice+" (90′)":p.choice+" "+p.line)),el("strong",p.odds.toFixed(2)));let x=el("button","×");x.type="button";x.setAttribute("aria-label","Rimuovi selezione");x.onclick=()=>{saved.draft=saved.draft.filter(a=>a.key!==p.key);save();render()};row.append(x);panel.append(row)});
    let multi=saved.draft.reduce((v,p)=>v*p.odds,1),controls=el("div",undefined,"slip-controls"),label=el("label","Puntata in gettoni");let stake=el("input");stake.type="number";stake.min="1";stake.step="1";stake.max=String(FootProfile.balance);stake.placeholder="Es. 50";stake.value=saved.stakeDraft||"";stake.inputMode="numeric";label.append(stake);
    let summary=el("div",undefined,"slip-summary"),mult=el("span","Quota totale "+(saved.draft.length?multi.toFixed(2):"—")),amountLine=el("span","Somma scommessa: "+(Number(stake.value)>0?money(Number(stake.value)):"—")+" gettoni"),win=el("strong","Vincita potenziale: "+(Number(stake.value)>0&&saved.draft.length?money(Math.floor(Number(stake.value)*multi)):"—")+" gettoni");summary.append(mult,amountLine,win);
    stake.oninput=()=>{saved.stakeDraft=stake.value;amountLine.textContent="Somma scommessa: "+(Number(stake.value)>0?money(Number(stake.value)):"—")+" gettoni";win.textContent="Vincita potenziale: "+(Number(stake.value)>0&&saved.draft.length?money(Math.floor(Number(stake.value)*multi)):"—")+" gettoni";save()};
    let place=el("button","Scommetti","primary");place.type="button";place.disabled=!saved.draft.length||placing;
    place.onclick=()=>{
      let amount=Number(stake.value);
      if(placing)return;if(!Number.isSafeInteger(amount)||amount<1){message("Scegli una puntata intera di almeno 1 gettone.");return}
      if(amount>FootProfile.balance){message("Gettoni insufficienti. Saldo: "+FootProfile.balance+".");return}
      const picks=saved.draft.map(p=>({...p}));if(picks.some(p=>Date.now()>=new Date(p.date).getTime())){message("Una partita è iniziata: rimuovi le selezioni chiuse.");return}
      const returnAmount=Math.floor(amount*multi);if(!Number.isSafeInteger(returnAmount)||returnAmount>1000000000){message("La vincita potenziale supera il limite della schedina. Riduci puntata o selezioni.");return}
      const id=typeof crypto.randomUUID==="function"?crypto.randomUUID():Date.now()+"-"+Math.random().toString(16).slice(2);
      let slip={id,picks,stake:amount,multiplier:multi,payout:returnAmount,status:"pending",created:Date.now()};
      placing=true;saved.slips.unshift(slip);saved.draft=[];delete saved.stakeDraft;save();
      if(!FootProfile.spendCoins(amount)){saved.slips=saved.slips.filter(x=>x.id!==id);saved.draft=picks;placing=false;save();message("Saldo cambiato: aggiorna la schedina e riprova.");return}
      placing=false;selectTab("saved");message("Schedina confermata: "+amount+" gettoni puntati. Risultati bloccati, non puoi ritirare o modificare la schedina.");
    };
    controls.append(label,summary,place);panel.append(controls,el("small","La puntata viene scalata subito. Se una selezione perde, perdi la puntata; se tutte sono corrette vinci il ritorno indicato. Non è possibile annullare una schedina confermata.","slip-rules"));return panel;
  }
  function renderSlipHistory(box){
    const list=el("div",undefined,"slip-history");
    saved.slips.forEach(s=>{
      let title=s.picks.map(p=>p.home+" – "+p.away).join(" · ");let state=s.status==="pending"?"IN GIOCO":s.status==="won"?"VINTA · +"+money(s.payout)+" gettoni":"PERSA · −"+money(s.stake)+" gettoni";
      let c=cardBase(title,state);c.classList.add("slip-history-card");s.picks.forEach(p=>c.append(el("p",(p.type==="result"?"Esito 90′":"Gol totali "+p.line)+" · "+p.choice+" · quota "+Number(p.odds).toFixed(2)+" · "+(p.status==="pending"?"in attesa":p.status==="correct"?"corretta":p.status==="void"?"annullata":p.status==="wrong"?"errata":""))));c.append(el("strong","Puntata "+money(s.stake)+" · quota "+Number(s.multiplier).toFixed(2)+(s.status==="won"?" · ritorno "+money(s.payout):" · possibile ritorno "+money(s.payout)),"slip-total"));list.append(c);
    });
    if(!saved.slips.length)list.append(el("p","Non hai schedine ancora. Le partite vinte aggiungono i gettoni al saldo."));
    box.append(slipDraft(),list);
  }
  async function render(){
    let box=$("predictionContent");box.replaceChildren();
    if(tab==="saved"){renderSlipHistory(box);return}
    let code=league();
    if(tab==="matches"){
      if(!feed)return;let list=feed.matches.filter(m=>code==="all"||m.league===code).sort((a,b)=>new Date(a.date)-new Date(b.date));
      if(!list.length){box.append(el("p","Nessuna partita nel periodo o nella copertura della fonte."));return}
      let intro=el("div",undefined,"center-note");intro.append(el("strong","Schedina FootQuiz · gettoni di gioco"),el("span","Seleziona quote prepartita e combina più gare. Quote ESPN, operatore DraftKings dove disponibile; aggiornamenti dal feed live."));box.append(intro);
      list.forEach(m=>box.append(matchCard(m)));box.append(slipDraft());return;
    }
    if(code==="all"){box.append(el("p","Scegli una competizione per vedere la classifica."));return}
    box.append(el("p","Caricamento classifica…"));
    try{
      let data=await api("standings/"+code);if(tab!=="standings"||league()!==code)return;box.replaceChildren();
      if(!data.tables.length){box.append(el("p","Classifica non disponibile per questa fase."));return}
      data.tables.forEach(group=>{let card=cardBase(names[code],"CLASSIFICA"+(data.season?" · "+data.season:""));if(data.source)card.append(el("small",data.source+" · aggiornata alle "+new Date(data.updated).toLocaleTimeString("it-IT")));
        let table=el("table",undefined,"standings-table"),head=el("tr");["#","Squadra","G","Pt"].forEach(t=>head.append(el("th",t)));table.append(head);
        group.table.forEach(r=>{let tr=el("tr");tr.append(el("td",r.position));let td=el("td",undefined,"standing-team");td.append(logo(r.team,r.teamLogo),el("span",r.team));tr.append(td,el("td",r.played),el("td",r.points));table.append(tr)});card.append(table);box.append(card)});
    }catch(e){box.replaceChildren(el("p",e.message))}
  }
  window.addEventListener("footquiz:account",()=>{try{let d=JSON.parse(localStorage.getItem(storage)||"{}");saved.entries=d.entries||Object.fromEntries(Object.entries(d).filter(([k,v])=>k!=="draft"&&k!=="slips"&&v&&v.matchId));saved.slips=Array.isArray(d.slips)?d.slips:[];saved.draft=Array.isArray(d.draft)?d.draft:[]}catch{saved.entries={};saved.slips=[];saved.draft=[]}if(opened)render()});
  window.addEventListener("footquiz:home",()=>{opened=false;serial++});
  selectOptions();$("savedTab").textContent="Schedine";$("openPredictions").onclick=()=>{opened=true;screen("predictions");refresh()};$("closePredictions").onclick=()=>{opened=false;serial++;screen("home")};$("refreshPredictions").onclick=refresh;
  $("matchesTab").onclick=()=>selectTab("matches");$("standingsTab").onclick=()=>selectTab("standings");$("savedTab").onclick=()=>selectTab("saved");$("leagueSelect").onchange=render;
  setInterval(()=>{if(opened&&document.visibilityState==="visible")refresh()},30000);document.addEventListener("visibilitychange",()=>{if(opened&&document.visibilityState==="visible")refresh()});
})();
