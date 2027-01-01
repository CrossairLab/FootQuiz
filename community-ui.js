let communityEvent="serie";
const eventThemes={
  serie:{name:"Leggende della Serie A",pattern:/Serie A|campionato italiano|Juventus|Milan|Inter/i},
  champions:{name:"Notte di Champions",pattern:/Champions League|Coppa dei Campioni/i},
  world:{name:"Storie dei Mondiali",pattern:/Mondial/i}
};
function eventQuestions(level,count=5){
  const pattern=eventThemes[communityEvent].pattern;
  const focused=questions.filter(q=>q.level===level&&pattern.test(q.q));
  const wider=FootQuizSettings.selectQuestions(questions,{level,theme:"all",rounds:count}).filter(q=>q.level===level&&!pattern.test(q.q));
  return [...shuffle(focused),...shuffle(wider)].slice(0,count);
}
(()=>{
  const $=id=>document.getElementById(id),dialog=$("communityDialog"),content=$("communityContent");
  const normalize=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const el=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
  const button=(label,fn)=>{let b=el("button",label,"secondary");b.type="button";b.onclick=fn;return b};
  const notice=t=>$("communityNotice").textContent=t;
  function show(title){$("communityTitle").textContent=title;content.replaceChildren();notice("");if(!dialog.open)dialog.showModal()}
  async function api(path,body){
    const r=await fetch("/api/community/"+path,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{});
    const d=await r.json();if(!r.ok)throw Error(d.error||"Operazione non riuscita.");return d;
  }
  $("communityClose").onclick=()=>dialog.close();
  async function ranks(scope="global"){
    show("Classifiche");const tabs=el("div",undefined,"tabs");
    for(const [key,label] of [["global","Globale"],["week","Settimana"],["friends","Amici"]]){
      let b=button(label,()=>ranks(key));b.classList.toggle("chosen",scope===key);tabs.append(b);
    }
    content.append(tabs);
    const visibility=el("div",undefined,"visibility-setting");content.append(visibility);
    try{
      const v=await api("visibility");if(!dialog.open||scope!==currentScope)return;
      const label=el("label"),check=el("input");check.type="checkbox";check.checked=v.public;
      label.append(check,document.createTextNode(" Mostra il mio nome utente e i risultati nelle classifiche"));visibility.append(label);
      check.onchange=async()=>{try{await api("visibility",{public:check.checked});ranks(scope)}catch(e){check.checked=!check.checked;notice(e.message)}};
    }catch{visibility.append(el("small","Accedi per partecipare alle classifiche pubbliche."))}

    if(scope==="friends"){
      const form=el("form",undefined,"friend-form"),input=el("input");input.placeholder="Nome utente amico";input.required=true;input.maxLength=24;
      const submit=el("button","Aggiungi","primary");form.append(input,submit);content.append(form);
      form.onsubmit=async e=>{e.preventDefault();try{await api("friends",{username:input.value});ranks("friends")}catch(x){notice(x.message)}};
      try{const d=await api("friends");if(!dialog.open||scope!==currentScope)return;
        d.friends.forEach(name=>{let row=el("div",undefined,"friend-row");row.append(el("span",name),button("Rimuovi",async()=>{try{await api("friends",{username:name,remove:true});ranks("friends")}catch(e){notice(e.message)}}));content.append(row)});
      }catch(e){notice(e.message)}
    }
    const box=el("div",undefined,"rank-list");content.append(box);box.append(el("p","Caricamento…"));
    try{
      const data=await api("leaderboard?scope="+scope);if(!dialog.open||scope!==currentScope)return;
      box.replaceChildren();
      box.append(el("small",scope==="week"?"Settimana da lunedì UTC · duelli online con account":"Duelli online con account · vittorie e punti"));
      if(!data.rows.length){box.append(el("p","Nessuna partita classificata per ora."));return}
      const table=el("table",undefined,"standings-table"),head=el("tr");
      ["#","Giocatore","Squadra","Vittorie","Punti"].forEach(x=>head.append(el("th",x)));table.append(head);
      data.rows.forEach(r=>{let tr=el("tr");tr.append(el("td",r.position),el("td",r.username));let teamCell=el("td",undefined,"standing-team");let team=typeof FootTeams!=="undefined"&&FootTeams.find(t=>normalize(t.name)===normalize(r.team||""));if(team){let img=el("img");img.src="/"+team.image;img.alt="Stemma "+team.name;img.loading="lazy";teamCell.append(img,el("span",r.team))}else teamCell.append(el("span",r.team||"—"));tr.append(teamCell,el("td",r.wins),el("td",r.points));table.append(tr)});box.append(table);
    }catch(e){box.replaceChildren(el("p",e.message))}
  }
  let currentScope="global";
  const originalRanks=ranks;
  ranks=async function(scope="global"){currentScope=scope;return originalRanks(scope)};
  $("communityRank").onclick=()=>ranks();
  $("communityMatch").onclick=()=>{
    document.querySelector('[data-mode="duel"]').click();
  };
  const lobbyActions=document.querySelector(".lobby-actions");
  const matchButton=button("Trova avversario",()=>enterRoom("matchmake"));lobbyActions.append(matchButton);
  document.querySelectorAll(".mode").forEach(b=>b.addEventListener("click",()=>{matchButton.hidden=!["duel","teamOnline"].includes(b.dataset.mode)}));
  $("communityTrophies").onclick=()=>{
    show("I tuoi trofei");const p=FootProfile.snapshot(),s=p.stats||{};
    const trophies=[
      ["Prima partita",s.played||0,1],["Vincitore",p.wins||0,1],["Dieci vittorie",p.wins||0,10],
      ["Maestro degli stemmi",s.badgeCorrect||0,30],["Stemma perfetto",s.perfectBadges||0,1],
      ["Campione del Mondo",p.earned||0,10000]
    ];
    trophies.forEach(([name,n,total])=>{
      let row=el("article",undefined,"trophy-row");row.append(el("strong",(n>=total?"🏆 ":"🎖️ ")+name),el("small",Math.min(n,total)+" / "+total));
      let progress=el("progress");progress.max=total;progress.value=Math.min(n,total);row.append(progress);content.append(row);
    });
  };
  $("communityEvents").onclick=()=>{
    show("Eventi a tema");content.append(el("p","Scegli un tema e gioca cinque domande contro il bot."));
    Object.entries(eventThemes).forEach(([id,t])=>content.append(button(t.name+" →",()=>{
      communityEvent=id;mode="event";dialog.close();openDifficulty();
    })));
  };
  function roomLink(){
    const u=new URL(location.origin+location.pathname);u.searchParams.set("room",$("codeDisplay").textContent.trim());u.searchParams.set("mode",mode);return u.href;
  }
  async function shareLink(){
    const link=roomLink();
    if(navigator.share){try{await navigator.share({title:"Sfida FootQuiz",text:"Entra nella mia stanza FootQuiz",url:link});return}catch(e){if(e.name==="AbortError")return}}
    try{await navigator.clipboard.writeText(link)}catch{$("inviteLink").hidden=false;$("inviteLink").value=link;$("inviteLink").select();return}
    $("inviteLink").hidden=false;$("inviteLink").value=link;
  }
  $("inviteRoom").onclick=shareLink;
  const params=new URLSearchParams(location.search),room=params.get("room"),type=params.get("mode");
  if(!window.FootWeb?.static&&room&&/^[A-F0-9]{6}$/i.test(room)&&["duel","trio","teamOnline"].includes(type)){
    document.querySelector('[data-mode="'+type+'"]').click();$("roomCode").value=room.toUpperCase();$("nickname").focus();
    history.replaceState(null,"",location.pathname);
  }
  let result=null;
  window.addEventListener("footquiz:finished",e=>{
    const d=e.detail,me=d.players.find(p=>p.name.endsWith(" (tu)"))||d.players[0];
    const won=me.score>0&&me.score===Math.max(...d.players.map(p=>p.score));
    FootProfile.recordPlay(d.id,d.mode,me.score,won);
    result={score:me.score,won,mode:d.mode};$("shareResult").hidden=false;
  });
  function resultCanvas(){
    const c=document.createElement("canvas");c.width=1080;c.height=1350;const g=c.getContext("2d");
    let grad=g.createLinearGradient(0,0,1080,1350);grad.addColorStop(0,"#263e62");grad.addColorStop(1,"#090e1b");g.fillStyle=grad;g.fillRect(0,0,c.width,c.height);
    g.strokeStyle="#ffffff22";g.lineWidth=4;g.strokeRect(65,65,950,1220);g.beginPath();g.arc(810,900,230,0,Math.PI*2);g.stroke();
    g.fillStyle="#ffcf32";g.font="bold 60px sans-serif";g.fillText("FOOTQUIZ",110,190);
    g.fillStyle="#ffffff";g.font="bold 74px sans-serif";g.fillText("Risultato arena",110,360);
    g.font="bold 160px sans-serif";g.fillStyle="#ffcf32";g.fillText(String(result.score)+" pt",110,610);
    g.fillStyle="#ffffff";g.font="42px sans-serif";g.fillText(result.won?"Vittoria in partita":"Partita completata",110,710);
    g.fillStyle="#b9c9de";g.font="36px sans-serif";g.fillText("Sfida la tua cultura calcistica",110,1180);return c;
  }
  $("shareResult").onclick=async()=>{
    if(!result)return;
    const blob=await new Promise(resolve=>resultCanvas().toBlob(resolve,"image/png"));if(!blob)return;
    const file=new File([blob],"footquiz-risultato.png",{type:"image/png"});
    if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:"FootQuiz"});return}catch(e){if(e.name==="AbortError")return}}
    const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
})();

