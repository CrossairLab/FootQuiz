const $=id=>document.getElementById(id);
const normalize=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next}return row[b.length]}
const aliases={
  "Lionel Messi":["Messi","Leo Messi"],"Cristiano Ronaldo":["CR7","C Ronaldo","Cristiano"],"Ronaldo Nazário":["Ronaldo","R9","Ronaldo il Fenomeno"],
  "Gonzalo Higuaín":["Higuain","Higuaín","Gonzalo Higuain"],"Rangers":["Glasgow Rangers","Rangers FC"],"Como":["Como 1907","Como Calcio","Il Como"],"Juventus":["Juve"],"Inter":["Inter Milan","Internazionale"],"Milan":["AC Milan"],"Barcellona":["Barcelona","Barca"],"Bayern Monaco":["Bayern Munich","Bayern"],
  "Germania":["Germania Ovest"],"Paesi Bassi":["Olanda"],"Siviglia":["Sevilla"],"Stella Rossa Belgrado":["Stella Rossa","Red Star"],
  "Kylian Mbappé":["Mbappe"],"Gianluigi Buffon":["Gigi Buffon","Buffon"],"Paolo Maldini":["Maldini"],"Pelé":["Pele"],"Diego Maradona":["Maradona"],
  "Lothar Matthäus":["Matthaus"],"Luka Modric":["Modric"],"Alessandro Del Piero":["Del Piero"],"Roberto Baggio":["Baggio"],
  "Sergio Ramos":["Ramos"],"Marco van Basten":["Van Basten"],"Hellas Verona":["Verona"],"Atletico Madrid":["Atletico","Atletico de Madrid"],
  "Manchester United":["Man United","Manchester Utd"],"Manchester City":["Man City"],"Real Madrid":["Real"]
};
function labels(name){return [name,...(aliases[name]||[]),...(typeof FootCareers!=="undefined"?FootCareers.extraAliases[name]||[]:[])]}
function exact(name,query){return labels(name).some(s=>normalize(s)===normalize(query))}
function rank(name,query){
  let q=normalize(query);if(!q)return Infinity;
  return Math.min(...labels(name).map(label=>{
    let n=normalize(label);if(n===q)return 0;if(n.includes(q))return 1;
    let words=n.split(" "),parts=q.split(" ");
    let score=parts.reduce((sum,part)=>sum+Math.min(...words.map(w=>Math.min(distance(w,part),distance(w.slice(0,part.length),part)))),0);
    return score+1;
  }));
}function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let mode="", matchId="", session=null, timer=null, poll=null, generation=0, selected=null, choices=[], active=-1, current=null, phase="", key="", deadline=0, offset=0, local=null, busy=false;
function screen(id){if($("shareResult"))$("shareResult").hidden=true;["home","lobby","game","predictions"].forEach(x=>$(x).hidden=x!==id);window.scrollTo({top:0,behavior:"instant"})}
function clearTimers(){clearInterval(timer);clearInterval(poll);timer=null;poll=null}
function reset(){generation++;clearTimers();session=null;local=null;phase="";key="";busy=false;screen("home")}
document.querySelectorAll(".mode").forEach(b=>b.onclick=()=>{
  mode=b.dataset.mode;
  if(mode==="ai"||mode==="ai3"||mode==="teamAI")openDifficulty();
  else{ $("nickname").value=lobbyName(); $("lobbyTitle").textContent=mode==="teamOnline"?"Indovina la squadra online":mode==="duel"?"Duello 1 vs 1":"Triangolare 1 vs 1 vs 1";configureQuizUI(mode,"room");$("lobbyForm").hidden=false;$("waiting").hidden=true;$("error").textContent=location.protocol==="file:"?"Per le stanze online avvia il server con npm start.":"";screen("lobby") }
});
function lobbyName(){
  if(FootProfile.name!=="Giocatore")return FootProfile.name;
  let n="";try{n=sessionStorage.getItem("footquiz.guest.nick")||""}catch{}
  if(!n){n="Giocatore "+Math.random().toString(36).slice(2,6);try{sessionStorage.setItem("footquiz.guest.nick",n)}catch{}}
  return n;
}
let difficulty="normal";
try{let saved=localStorage.getItem("footquiz.difficulty");if(["easy","normal","hard"].includes(saved))difficulty=saved}catch{}
function highlightDifficulty(){
  document.querySelectorAll("[data-level]").forEach(b=>{b.classList.toggle("chosen",b.dataset.level===difficulty);b.setAttribute("aria-pressed",String(b.dataset.level===difficulty))});
}
function openDifficulty(){configureQuizUI(mode,"local");highlightDifficulty();$("difficultyDialog").showModal()}
document.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>{difficulty=b.dataset.level;try{localStorage.setItem("footquiz.difficulty",difficulty)}catch{}highlightDifficulty()});
$("closeDifficulty").onclick=()=>$("difficultyDialog").close();
$("playDifficulty").onclick=()=>{$("difficultyDialog").close();startLocal()};
function botAnswer(answers){
  let miss=difficulty==="easy" ? 0.25 : difficulty==="normal" ? 0.1 : 0.02;
  if(Math.random()<miss)return null;
  let weighted=answers.flatMap(a=>Array(difficulty==="easy"?(6-a[1])**2:difficulty==="hard"?a[1]**2:6-a[1]).fill(a));
  return weighted[Math.floor(Math.random()*weighted.length)];
}$("backLobby").onclick=()=>leave();
$("quit").onclick=()=>leave();
async function leave(){let old=session;reset();if(old){try{await api({action:"leave",...old})}catch{}}}
function scoreBoard(players){
  let box=$("scores");box.replaceChildren();
  players.forEach(p=>{
    let el=document.createElement("div");el.className="score";
    let n=document.createElement("small");
    if(p.photo){let img=document.createElement("img");img.src=p.photo;img.alt="";img.className="score-photo";n.append(img)}
    else if(p.icon)n.append(document.createTextNode(p.icon+" "));
    n.append(document.createTextNode(p.name));
    let v=document.createElement("strong");v.textContent=p.score+" pt";el.append(n,v);
    if(p.title){let t=document.createElement("small");t.textContent=p.title;el.append(t)}box.append(el);
  });
}function openQuestion(q,round,players,end){
  current=q;selected=null;choices=[];active=-1;phase="play";deadline=end;
  document.querySelector(".timerline span").textContent="◷ Tempo rimasto";$("round").textContent="Round "+(round+1)+" / "+(local?.qs.length||onlineTotal);$("prompt").textContent=q.q;
  $("entry").hidden=false;$("answer").value="";$("answer").disabled=false;$("confirm").disabled=true;$("skip").disabled=false;$("suggest").hidden=true;
  renderBadge(q);$("results").hidden=true;$("next").hidden=true;$("clock").textContent="20";scoreBoard(players);screen("game");
}
function renderBadge(q){
  let badge=q.type==="badge";
  $("badgeQuiz").hidden=!badge;$("entry").hidden=badge;$("confirm").hidden=badge;
  if(!badge)return;
  $("badgeImage").src=q.image;
  let box=$("badgeOptions");box.replaceChildren();
  q.options.forEach(name=>{let b=document.createElement("button");b.type="button";b.className="secondary";b.textContent=name;b.onclick=()=>sendAnswer(name);box.append(b)});
}
function tickClock(){
  if(phase!=="play")return;
  let ms=Math.max(0,deadline-(Date.now()+offset));
  $("clock").textContent=Math.ceil(ms/1000);$("bar").style.width=Math.min(100,ms/200)+"%";
  $("clock").style.color=ms<=5000?"#ff806d":"";
}
function startLocal(){
  offset=0;let dailyId=new Date().toISOString().slice(0,10);matchId="solo-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random());const config=getQuizSettings("local",difficulty,mode);local={dailyId,qs:mode==="event"?eventQuestions(difficulty,config.rounds):mode==="daily"?dailyTeamRounds(dailyId):mode==="teamAI"?teamRounds(config.level,config.rounds,Math.random,config.theme):FootQuizSettings.selectQuestions(questions,config),round:0,players:[{name:"Tu",score:0,title:FootProfile.title,icon:FootProfile.icon,photo:FootProfile.photo},...Array.from({length:mode==="daily"?0:mode==="ai3"?2:1},(_,i)=>({name:"IA "+(i+1),score:0}))],answer:null};
  key="";localRound();
}
function localRound(){clearInterval(timer);local.answer=null;openQuestion(local.qs[local.round],local.round,local.players,Date.now()+20000);tickClock();timer=setInterval(()=>{tickClock();if(phase==="play"&&Date.now()>=deadline)finishLocal()},100)}
function lockAnswer(){ [...$("badgeOptions").children].forEach(b=>b.disabled=true);$("answer").disabled=true;$("confirm").disabled=true;$("skip").disabled=true;$("suggest").hidden=true }
function finishLocal(){
  if(phase!=="play")return;tickClock();clearInterval(timer);phase="reveal";lockAnswer();
  let answers=[local.answer],pool=[...current.a];
  for(let i=1;i<local.players.length;i++){if(current.type==="badge"){let rate=difficulty==="easy"?.45:difficulty==="normal"?.7:.9;let correct=current.a[0][0];answers.push(Math.random()<rate?correct:current.options.filter(n=>n!==correct)[Math.floor(Math.random()*4)])}else{let answer=botAnswer(pool);answers.push(answer?answer[0]:null)}}
  let rows=local.players.map((p,i)=>{let a=current.a.find(a=>FootCatalog.same(a[0],answers[i]||""));let pts=a?a[1]:0;p.score+=pts;return {name:p.name,answer:answers[i]||"—",pts}});
  if(current.type==="badge")$("prompt").textContent="La squadra era "+current.a[0][0];document.querySelector(".timerline span").textContent="◷ Tempo fermato";showResults(rows,local.players,true);$("next").hidden=false;$("next").textContent=local.round===local.qs.length-1?"Classifica finale →":"Prossimo round →";
}
function showResults(rows,players,frozen=false){
  $("entry").hidden=true;$("badgeOptions").replaceChildren();$("results").hidden=false;$("results").replaceChildren();
  rows.forEach(r=>{let row=document.createElement("div");row.className="resultrow";let n=document.createElement("div");n.textContent=r.name+" · "+r.answer;let v=document.createElement("span");v.textContent="+"+r.pts+" pt";row.append(n,v);$("results").append(row)});
  scoreBoard(players);if(!frozen){$("clock").textContent="Fine";$("bar").style.width="0%"}
}
function finalScreen(players){
  if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent("footquiz:finished",{detail:{id:matchId,mode,players}}));
  phase="end";if(mode==="daily"&&local){
    const score=players[0].score,won=score===5&&FootProfile.dailyReward(local.dailyId);
    $("round").textContent="Sfida del giorno conclusa";$("prompt").textContent=score+"/5 risposte corrette"+(won?" · +50 gettoni":"");
    $("entry").hidden=true;$("results").hidden=true;$("clock").textContent="FIN";$("bar").style.width="100%";scoreBoard(players);$("next").hidden=false;$("next").textContent="Torna alla arena";return;
  }if(local&&players[0].score>0&&players[0].score===Math.max(...players.map(p=>p.score)))FootProfile.award(matchId);$("round").textContent="Partita conclusa";let max=Math.max(...players.map(p=>p.score));
  $("prompt").textContent="Vince "+players.filter(p=>p.score===max).map(p=>p.name).join(" e ")+"!";$("entry").hidden=true;$("results").hidden=true;$("clock").textContent="FIN";$("bar").style.width="100%";scoreBoard(players);$("next").hidden=false;$("next").textContent="Torna alla arena";
}
$("next").onclick=()=>{if(phase==="end"){leave();return}if(local&&phase==="reveal"){if(local.round===local.qs.length-1)finalScreen(local.players);else{local.round++;localRound()}}};
function suggest(){
  selected=null;active=-1;let q=$("answer").value.trim(),box=$("suggest");box.replaceChildren();choices=[];
  $("confirm").disabled=true;
  if(!normalize(q)||!current){box.hidden=true;return}
  let names=FootCatalog.candidates(current,q);
  let exactMatches=names.filter(name=>exact(name,q));
  if(exactMatches.length===1){selected=[exactMatches[0]];$("confirm").disabled=false}
  if(normalize(q).length<2){box.hidden=true;return}
  let limit=Math.max(2,Math.floor(normalize(q).length*.4)+1);
  choices=names.map(name=>({name,d:rank(name,q)})).filter(x=>x.d<=limit).sort((a,b)=>a.d-b.d||a.name.localeCompare(b.name)).slice(0,6).map(x=>[x.name]);
  choices.forEach((a,i)=>{let b=document.createElement("button");b.type="button";b.textContent=a[0];b.onclick=()=>pick(i);box.append(b)});box.hidden=!choices.length;
}function pick(i){if(!choices[i])return;selected=choices[i];$("answer").value=selected[0];$("suggest").hidden=true;$("confirm").disabled=false}
$("answer").addEventListener("input",suggest);
$("answer").addEventListener("keydown",e=>{
  if((e.key==="ArrowDown"||e.key==="ArrowUp")&&!$("suggest").hidden){e.preventDefault();active=(active+(e.key==="ArrowDown"?1:-1)+choices.length)%choices.length;[...$("suggest").children].forEach((b,i)=>b.classList.toggle("active",i===active))}
  if(e.key==="Enter"){e.preventDefault();if(selected)sendAnswer(selected[0]);else if(!$("suggest").hidden&&choices.length)pick(active<0?0:active)}
  if(e.key==="Escape")$("suggest").hidden=true;
});
document.addEventListener("click",e=>{if(!e.target.closest(".inputwrap"))$("suggest").hidden=true});
async function sendAnswer(answer){
  if(phase!=="play"||$("answer").disabled||Date.now()+offset>=deadline)return;
  if(local){local.answer=answer;finishLocal();return}
  if(!session)return;lockAnswer();
  try{let data=await api({action:"answer",...session,round:onlineRound,answer});apply(data.state)}
  catch{ $("prompt").textContent="Connessione interrotta. Riprova.";if(phase==="play"){$("answer").disabled=false;$("skip").disabled=false;$("confirm").disabled=!selected} }
}
$("confirm").onclick=()=>{if(selected)sendAnswer(selected[0])};$("skip").onclick=()=>sendAnswer("");
async function api(data){
  if(location.protocol==="file:")throw Error("Avvia il server con npm start per giocare online.");
  let res=await fetch("/api/room",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  let result=await res.json();if(!res.ok)throw Error(result.error||"Errore di connessione.");return result;
}
let onlineRound=0,onlineTotal=5;
async function enterRoom(action){
  if(busy)return;let name=$("nickname").value.trim();if(!name){$("error").textContent="Inserisci il tuo nome.";return}
  if(action==="matchmake"&&name==="Giocatore")name+=" "+Math.random().toString(36).slice(2,6);
  busy=true;$("error").textContent="";let gen=generation;
  try{
    let data=await api({action,name,title:FootProfile.title,icon:FootProfile.icon,photo:FootProfile.photo,capacity:mode==="trio"?3:2,kind:mode==="teamOnline"?"badge":"trivia",...getQuizSettings("room",difficulty,mode),code:$("roomCode").value.trim().toUpperCase()});
    if(gen!==generation)return;
    session={code:data.state.code,token:data.token};apply(data.state);
    poll=setInterval(async()=>{if(busy)return;busy=true;try{let d=await api({action:"state",...session});if(gen===generation)apply(d.state)}catch(e){if(gen===generation){$("error").textContent=e.message}}finally{busy=false}},350);
    timer=setInterval(tickClock,100);
  }catch(e){$("error").textContent=e.message==="Failed to fetch"?"Avvia il server con npm start per giocare online.":e.message}finally{busy=false}
}
$("create").onclick=()=>enterRoom("create");$("join").onclick=()=>enterRoom("join");
function apply(s){
  if(!s)return;matchId=s.matchId;onlineTotal=s.totalRounds||5;offset=s.now-Date.now();onlineRound=s.round;let k=s.phase+":"+s.round;
  if(s.phase==="wait"){$("lobbyForm").hidden=true;$("waiting").hidden=false;$("codeDisplay").textContent=s.code;$("members").textContent=s.players.map(p=>p.name).join(" · ");return}
  let players=s.players.map(p=>({name:p.id===s.you?p.name+" (tu)":p.name,score:p.score,answer:p.answer,points:p.points,title:p.title,icon:p.icon,photo:p.photo}));
  if(k!==key){
    key=k;
    if(s.phase==="play"){openQuestion(s.question,s.round,players,s.deadline);tickClock()}
    if(s.phase==="reveal"){phase="reveal";screen("game");$("round").textContent="Round "+(s.round+1)+" / "+(s.totalRounds||5);$("prompt").textContent=s.badgeAnswer?"La squadra era "+s.badgeAnswer:"Risposte del round";showResults(players.map(p=>({name:p.name,answer:p.answer||"—",pts:p.points})),players);$("next").hidden=true}
    if(s.phase==="end"){if(s.players.find(p=>p.id===s.you)?.score>0&&s.players.find(p=>p.id===s.you).score===Math.max(...s.players.map(p=>p.score)))FootProfile.award(s.matchId);screen("game");finalScreen(players);clearTimers()}
  }
  if(s.phase==="play"){deadline=s.deadline;if(s.answered)lockAnswer();tickClock()}
}














