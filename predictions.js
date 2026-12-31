(()=>{
  const names={PL:"Premier League",PD:"La Liga",BL1:"Bundesliga",SA:"Serie A",FL1:"Ligue 1",CL:"Champions League",EL:"Europa League"};
  const $=id=>document.getElementById(id);
  const el=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
  const normalize=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const storage="footquiz.predictions.v1";
  let saved={},feed=null,tab="matches",opened=false,serial=0;
  try{saved=JSON.parse(localStorage.getItem(storage)||"{}")||{}}catch{}
  function save(){try{localStorage.setItem(storage,JSON.stringify(saved))}catch{}window.dispatchEvent(new Event("footquiz:predictions"))}
  function message(s){$("predictionStatus").textContent=s}
  async function api(path){
    if(window.FootWeb?.static){
      if(path==="feed")return FootWebFootball.feed();
      if(path.startsWith("standings/"))return FootWebFootball.standings(path.slice(10));
      if(path.startsWith("match/"))return FootWebFootball.detail(path.slice(6));
      throw Error("Dati non disponibili.");
    }
    if(location.protocol==="file:")throw Error("Avvia il server con npm start per accedere ai dati delle partite.");
    let r=await fetch("/api/football/"+path);let data=await r.json();if(!r.ok)throw Error(data.error||"Dati non disponibili.");return data;
  }
  function selectTab(t){tab=t;["matches","standings","saved"].forEach(x=>$(x+"Tab").classList.toggle("chosen",x===t));render()}
  function league(){return $("leagueSelect").value}
  function selectOptions(){
    let select=$("leagueSelect");select.append(new Option("Tutte le competizioni","all"));
    Object.entries(names).forEach(([code,name])=>select.append(new Option(name,code)));
  }
  function score90(m){let s=m.regular||(m.duration==="REGULAR"||!m.duration?m.score:null);return s&&Number.isInteger(s.home)&&Number.isInteger(s.away)?s:null}
  function resolve(p,m,detail){
    if(["CANCELLED","AWARDED","SUSPENDED"].includes(m.status))return "void";
    if(m.status!=="FINISHED")return "pending";
    if(p.type==="scorer"){
      if(!detail||!Array.isArray(detail.goals))return "pending";
      return detail.goals.some(n=>normalize(n)===normalize(p.choice)||normalize(n).endsWith(normalize(p.choice))||normalize(p.choice).endsWith(normalize(n)))?"correct":"wrong";
    }
    let s=score90(m);if(!s)return "pending";
    if(p.type==="result")return (s.home>s.away?"1":s.home<s.away?"2":"X")===p.choice?"correct":"wrong";
    if(p.type==="goals")return (s.home+s.away>2.5?"Over":"Under")===p.choice?"correct":"wrong";
    return "pending";
  }
  async function settle(){
    if(!feed)return;
    for(const p of Object.values(saved)){
      if(p.status!=="pending")continue;
      let m=feed.matches.find(m=>m.id===p.matchId);if(!m)continue;
      let detail=null;
      if(p.type==="scorer"&&m.status==="FINISHED"){try{detail=await api("match/"+m.id)}catch{continue}}
      let status=resolve(p,m,detail);if(status==="pending")continue;
      p.status=status;
      if(status==="correct")FootProfile.predictionReward(p.id);
      save();
    }
  }
  async function refresh(){
    let n=++serial;message("Caricamento delle partite…");
    try{let data=await api("feed");if(n!==serial)return;feed=data;await settle();if(n!==serial)return;
      message((feed.notice||"Dati football-data.org · aggiornamento periodico")+" · "+new Date(feed.updated).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}));render();
    }catch(e){if(n!==serial)return;feed=null;message(e.message);$("predictionContent").replaceChildren();if(tab==="standings")render()}
  }
  function cardBase(title,sub){
    let card=el("article",undefined,"prediction-card");card.append(el("small",sub,"eyebrow"),el("h3",title));return card;
  }
  function addPick(m,type,choice){
    let id=m.id+"-"+type;
    if(Date.now()>=new Date(m.date).getTime()||!["SCHEDULED","TIMED"].includes(m.status)){message("La partita è già iniziata.");return}
    saved[id]={id,matchId:m.id,type,choice,match:m.home+" – "+m.away,league:m.league,date:m.date,status:"pending"};
    save();message("Pronostico salvato.");render();
  }
  function matchCard(m){
    let date=new Date(m.date).toLocaleString("it-IT",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
    let live=["IN_PLAY","LIVE","PAUSED","EXTRA_TIME","PENALTY_SHOOTOUT"].includes(m.status);
    let status=live?"● IN DIRETTA"+(m.minute?" · "+m.minute:""):m.status==="FINISHED"?"FINITA · "+new Date(m.date).toLocaleDateString("it-IT",{timeZone:"UTC"}):m.status==="UNCONFIRMED"?"Esito non aggiornato":m.dateOnly?new Date(m.date).toLocaleDateString("it-IT",{timeZone:"UTC"}):date;
    let card=cardBase(m.home+" – "+m.away,names[m.league]+" · "+status);
    if(m.score?.home!=null&&m.score?.away!=null)card.append(el("strong",m.score.home+" : "+m.score.away,"match-score"));
    if(["SCHEDULED","TIMED"].includes(m.status)&&Date.now()<new Date(m.date).getTime()){
      let form=el("div",undefined,"pick-form");
      [["result","Esito al 90°",["1","X","2"]],["goals","Gol al 90° (2,5)",["Over","Under"]]].forEach(([type,label,options])=>{
        let row=el("div",undefined,"pick-row");row.append(el("small",label));
        options.forEach(choice=>{let b=el("button",choice,"secondary");let existing=saved[m.id+"-"+type];b.classList.toggle("chosen",existing?.choice===choice);
          b.onclick=()=>addPick(m,type,choice);row.append(b)});form.append(row);
      });
      let row=el("div",undefined,"pick-row"),input=el("input");input.placeholder="Nome marcatore";input.maxLength=80;
      input.value=saved[m.id+"-scorer"]?.choice||"";
      let b=el("button","Salva marcatore","secondary");b.onclick=()=>{if(input.value.trim().length>=3)addPick(m,"scorer",input.value.trim());else message("Inserisci il nome completo del marcatore.")};
      if(!m.dateOnly){row.append(input,b);form.append(row)}form.append(el("small","I pronostici si chiudono a inizio giornata se manca orario."));card.append(form);
    }
    return card;
  }
  async function render(){
    let box=$("predictionContent");box.replaceChildren();
    if(tab==="saved"){
      let entries=Object.values(saved).sort((a,b)=>new Date(b.date)-new Date(a.date));
      if(!entries.length){box.append(el("p","Non hai ancora salvato pronostici."));return}
      let labels={result:"Esito",goals:"Over/Under 2,5",scorer:"Marcatore"},states={pending:"In attesa",correct:"Corretto · +20 gettoni",wrong:"Non corretto",void:"Annullato"};
      entries.forEach(p=>{let card=cardBase(p.match,names[p.league]);card.append(el("p",labels[p.type]+" · "+p.choice),el("small",states[p.status]));box.append(card)});return;
    }
    let code=league();
    if(tab==="matches"){
      if(!feed)return;
      let list=feed.matches.filter(m=>code==="all"||m.league===code).sort((a,b)=>new Date(a.date)-new Date(b.date));
      if(!list.length){box.append(el("p","Nessuna partita nel periodo o nella copertura selezionata."));return}
      list.forEach(m=>box.append(matchCard(m)));return;
    }
    if(code==="all"){box.append(el("p","Scegli una competizione per vedere la classifica."));return}
    box.append(el("p","Caricamento classifica…"));
    try{
      let data=await api("standings/"+code);if(tab!=="standings"||league()!==code)return;
      box.replaceChildren();if(!data.tables.length){box.append(el("p","Classifica non disponibile per questa fase."));return}
      data.tables.forEach(group=>{
        let card=cardBase(names[code],"CLASSIFICA"+(data.season?" · "+data.season:""));
        if(data.source)card.append(el("small",data.source+" · Ultima lettura "+new Date(data.updated).toLocaleTimeString("it-IT")));
        let table=el("table",undefined,"standings-table"),head=el("tr");
        ["#","Squadra","G","Pt"].forEach(t=>head.append(el("th",t)));table.append(head);
        group.table.forEach(r=>{let tr=el("tr");[r.position,r.team,r.played,r.points].forEach(t=>tr.append(el("td",t)));table.append(tr)});
        card.append(table);box.append(card);
      });
    }catch(e){box.replaceChildren(el("p",e.message))}
  }
  window.addEventListener("footquiz:account",()=>{
    try{saved=JSON.parse(localStorage.getItem(storage)||"{}")||{}}catch{saved={}}
    if(opened)render();
  });
  window.addEventListener("footquiz:home",()=>{opened=false;serial++});  selectOptions();
  $("openPredictions").onclick=()=>{opened=true;screen("predictions");refresh()};
  $("closePredictions").onclick=()=>{opened=false;serial++;screen("home")};
  $("refreshPredictions").onclick=refresh;
  $("matchesTab").onclick=()=>selectTab("matches");$("standingsTab").onclick=()=>selectTab("standings");$("savedTab").onclick=()=>selectTab("saved");
  $("leagueSelect").onchange=render;
  setInterval(()=>{if(opened&&document.visibilityState==="visible")refresh()},30000);
  document.addEventListener("visibilitychange",()=>{if(opened&&document.visibilityState==="visible")refresh()});
})();





