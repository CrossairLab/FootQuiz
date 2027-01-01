(()=>{
 const $=id=>document.getElementById(id),dialog=$("footTrisDialog"),body=$("footTrisBody"),G=FootTris;
 let session=null,state=null,local=false,selected=-1,level="normal",poll=null,tick=null,botTimer=null,deadline=0,stamp="",busy=false,generation=0;
 const el=(tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const btn=(text,fn,cls="secondary")=>{let b=el("button",text,cls);b.type="button";b.onclick=fn;return b};
 const field=(title,placeholder)=>{let wrap=el("label",title),input=el("input");input.placeholder=placeholder;input.maxLength=80;wrap.append(input);return [wrap,input]};
 function clear(){generation++;clearInterval(poll);clearInterval(tick);clearTimeout(botTimer);poll=tick=botTimer=null;session=state=null;local=false;selected=-1;stamp="";busy=false}
 async function call(data){let r=await fetch("/api/foottris",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}),d=await r.json();if(!r.ok)throw Error(d.error||"Connessione non disponibile.");return d}
 function close(){const old=session;clear();dialog.close();if(old)call({action:"leave",...old}).catch(()=>{})}
 function setup(){
  clear();body.replaceChildren();
  const hero=el("div",undefined,"tris-hero"),copy=el("div"),art=el("div",undefined,"tris-art");art.setAttribute("aria-hidden","true");
  for(const x of ["X","","O","","X","","O","","X"])art.append(el("span",x));
  copy.append(el("small","QUIZ STRATEGICO","special-kicker"),el("h3","Tre in linea, calcio al centro"),el("p","Scegli una casella e trova un calciatore che soddisfi entrambi i criteri. Tre simboli in linea vincono la partita."));
  hero.append(copy,art);body.append(hero);
  const settings=el("div",undefined,"tris-settings"),[nameWrap,name]=field("Il tuo nome","Giocatore");
  name.maxLength=24;if(typeof FootProfile!=="undefined"&&FootProfile.name!=="Giocatore")name.value=FootProfile.name;
  settings.append(nameWrap,el("h4","Difficoltà"));
  const levels=el("div",undefined,"tris-levels");
  for(const [id,title,desc] of [["easy","Facile","Incroci con più risposte"],["normal","Normale","Griglia equilibrata"],["hard","Difficile","Incroci più rari · bot strategico"]]){
   let b=btn("",()=>{level=id;paintLevels()},"tris-level");b.dataset.level=id;b.append(el("strong",title),el("small",desc));levels.append(b);
  }
  function paintLevels(){for(const b of levels.children){b.classList.toggle("chosen",b.dataset.level===level);b.setAttribute("aria-pressed",String(b.dataset.level===level))}}paintLevels();
  settings.append(levels);body.append(settings);
  const error=el("p","","special-note");error.setAttribute("role","status");
  const playerName=()=>name.value.trim()||"Giocatore";
  const actions=el("div",undefined,"special-actions");
  actions.append(btn("▶ Contro il bot",()=>startBot(playerName()),"primary"),btn("Crea stanza online",()=>online({action:"create",name:playerName(),level},error)));
  const join=el("details",undefined,"special-join"),[codeWrap,code]=field("Codice stanza","ABC123");code.maxLength=6;
  join.append(el("summary","Entra nella stanza di un amico"),codeWrap,btn("Entra",()=>online({action:"join",name:playerName(),code:code.value.trim().toUpperCase()},error),"primary"));
  body.append(actions,join,error,el("p","Archivio ampliato · "+FootTrisData.people.length+" calciatori tra rose, carriere e finali storiche. Ogni turno dura 45 secondi; un errore passa il turno all’avversario.","special-note"));
 }
 function startBot(name){
  clear();local=true;state={phase:"play",level,you:"X",players:[{name,mark:"X"},{name:"Bot",mark:"O"}],board:G.create(level)};
  deadline=Date.now()+45000;render();startClock();
 }
 async function online(data,error){
  if(busy)return;busy=true;let gen=generation;error.textContent="Connessione…";
  try{
   let d=await call(data);if(gen!==generation)return;
   session={code:d.state.code,token:d.token};state=d.state;deadline=state.deadline;stamp="";render();startClock();
   poll=setInterval(async()=>{if(busy||!session)return;busy=true;try{let r=await call({action:"state",...session});if(gen===generation){state=r.state;deadline=state.deadline;render()}}catch(e){if(gen===generation)notice(e.message)}finally{busy=false}},650);
  }catch(e){error.textContent=e.message}finally{busy=false}
 }
 function notice(msg){let n=body.querySelector(".tris-notice");if(!n){n=el("p","","tris-notice");n.setAttribute("role","status");body.append(n)}n.textContent=msg;n.classList.toggle("tris-correct",msg.startsWith("✓"));n.classList.toggle("tris-wrong",msg.startsWith("×"));}
 function startClock(){
  clearInterval(tick);tick=setInterval(()=>{
   const timer=body.querySelector(".tris-clock");if(timer)timer.textContent=Math.max(0,Math.ceil((deadline-Date.now())/1000))+" s";
   if(local&&state?.phase==="play"&&!state.board.winner&&Date.now()>=deadline){
    if(state.board.turn==="X"){G.pass(state.board);selected=-1;deadline=Date.now()+45000;render();scheduleBot()}
   }
  },200);
 }
 function scheduleBot(){
  clearTimeout(botTimer);if(!local||!state||state.board.winner||state.board.turn!=="O")return;
  botTimer=setTimeout(()=>{if(!local||!state||state.board.winner||state.board.turn!=="O")return;
   const move=G.bot(state.board,level);if(move)G.move(state.board,move.cell,move.name);else G.pass(state.board);
   selected=-1;deadline=Date.now()+45000;render();
  },750);
 }
 async function act(cell,name,pass=false){
  if(busy||!state||state.board?.winner)return;
  selected=-1;
  if(local){if(state.board.turn!=="X")return;if(pass)G.pass(state.board);else G.move(state.board,cell,name);deadline=Date.now()+45000;render();scheduleBot();return}
  busy=true;let gen=generation;
  try{const d=await call({action:pass?"pass":"move",...session,cell,name});if(gen===generation){state=d.state;deadline=state.deadline;render()}}
  catch(e){notice(e.message)}finally{busy=false}
 }

 function criterion(id){
  const c=FootTrisData.byCriterion.get(id),item=el("div",undefined,"tris-criterion "+(c?"criterion-"+c.type:""));
  if(!c)return item;
  const icon=el("span",undefined,"criterion-icon");icon.setAttribute("aria-hidden","true");
  if(c.type==="t"){
   const img=el("img");img.src="/foottris-trophy.svg";img.alt="";img.className="criterion-trophy trophy-"+id.slice(2);icon.append(img);
  }else if(c.type==="n"){
   icon.append(el("span",flags[FootTrisData.norm(c.label)]||"⚽","criterion-flag"));
  }else{
   const team=typeof FootTeams!=="undefined"&&FootTeams.find(t=>FootTrisData.norm(t.name)===FootTrisData.norm(c.label));
   if(team){const img=el("img");img.src="/"+team.image;img.alt="";img.loading="lazy";icon.append(img)}
   else icon.append(el("span",c.label.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase(),"criterion-monogram"));
  }
  item.append(icon,el("small",c.type==="c"?"CLUB":c.type==="n"?"NAZIONALE":"TROFEO"),el("strong",c.label));
  item.setAttribute("aria-label",(c.type==="c"?"Club ":c.type==="n"?"Nazionale ":"Trofeo ")+c.label);return item;
 }
 const flags={"argentina":"🇦🇷","brasile":"🇧🇷","italia":"🇮🇹","francia":"🇫🇷","spagna":"🇪🇸","germania":"🇩🇪","inghilterra":"🏴","portogallo":"🇵🇹","paesibassi":"🇳🇱","uruguay":"🇺🇾","camerun":"🇨🇲","costadavorio":"🇨🇮","senegal":"🇸🇳","norvegia":"🇳🇴","polonia":"🇵🇱","croazia":"🇭🇷","belgio":"🇧🇪","svezia":"🇸🇪","danimarca":"🇩🇰","ucraina":"🇺🇦","grecia":"🇬🇷","russia":"🇷🇺","repubblicaceca":"🇨🇿","galles":"🏴","scozia":"🏴","irlanda":"🇮🇪","galles":"🏴","austria":"🇦🇹","svizzera":"🇨🇭","gabon":"🇬🇦"};
 function render(){
  if(!state)return;
  const key=JSON.stringify([state.phase,state.board,state.players,state.you]);
  if(key===stamp)return;stamp=key;body.replaceChildren();
  if(state.phase==="wait"){
   body.append(el("h3","Stanza "+state.code),el("p","Condividi il codice con il tuo avversario. In attesa…"),btn("Copia codice",()=>navigator.clipboard?.writeText(state.code).then(()=>notice("Codice copiato.")).catch(()=>notice("Codice: "+state.code))));
   return;
  }
  const b=state.board,mine=b.turn===state.you,who=state.players.find(p=>p.mark===b.turn)?.name||"Avversario";
  const head=el("div",undefined,"tris-head"),players=el("div",undefined,"tris-players");
  for(const p of state.players){const tag=el("span",p.mark+" · "+p.name,"tris-tag tag-"+p.mark);if(p.mark===b.turn&&!b.winner)tag.classList.add("active");players.append(tag)}
  head.append(players,el("strong",b.winner?"Fine partita":"◷ 45 s","tris-clock"));body.append(head);
  if(b.winner){
   const win=state.players.find(p=>p.mark===b.winner)?.name;
   body.append(el("div",b.winner==="draw"?"Pareggio":win+" vince!","tris-result"));
  }else body.append(el("p",mine?"Tocca a te. Scegli una casella.":"Turno di "+who+".","tris-turn"));
  const field=el("div",undefined,"tris-field"),grid=el("div",undefined,"tris-grid");grid.append(el("div","CALCIATORI","tris-corner"));
  for(const id of b.cols)grid.append(criterion(id));
  for(let row=0;row<3;row++){
   grid.append(criterion(b.rows[row]));
   for(let col=0;col<3;col++){
    const i=row*3+col,c=b.cells[i],cell=btn("",()=>{selected=i;renderPanel()}, "tris-cell "+(c?"cell-"+c.mark:""));
    cell.disabled=!!c||!mine||!!b.winner;cell.setAttribute("aria-label",G.label(b.rows[row])+" + "+G.label(b.cols[col])+(c?" · "+(c.name||"Non disponibile"):""));
    cell.append(el("strong",c?c.mark:"＋"),el("small",c?(c.name||"Chiusa"):"Scegli"));grid.append(cell);
   }
  }field.append(grid);body.append(field);
  if(b.last){const p=state.players.find(p=>p.mark===b.last.mark);notice(b.last.valid?"✓ "+(p?.name||"Giocatore")+" ha trovato "+b.last.name+".":"× "+(p?.name||"Giocatore")+" ha sbagliato o ha passato. Il turno passa all’avversario.");}
  body.append(el("div",undefined,"tris-panel"));
  if(!b.winner&&mine)body.append(btn("Passa turno",()=>act(-1,"",true)));
  if(b.winner)body.append(btn("Nuova partita",()=>{const old=session;if(old)call({action:"leave",...old}).catch(()=>{});setup()},"primary"));
 }
 function renderPanel(){
  const panel=body.querySelector(".tris-panel");if(!panel||!state?.board||state.board.turn!==state.you||state.board.winner)return;
  panel.replaceChildren();let b=state.board,i=selected;if(i<0||b.cells[i])return;
  panel.append(el("h4",G.label(b.rows[Math.floor(i/3)])+" + "+G.label(b.cols[i%3])));
  const form=el("form",undefined,"tris-form"),[label,input]=field("Nome del calciatore","Cerca un giocatore…"),suggest=el("div",undefined,"tris-suggest");
  input.autocomplete="off";input.required=true;
  const submit=el("button","Conferma","primary");submit.type="submit";
  input.oninput=()=>{suggest.replaceChildren();for(const name of G.suggest(input.value))suggest.append(btn(name,()=>{input.value=name;suggest.replaceChildren();input.focus()},"tris-suggestion"))};
  form.append(label,suggest,submit,btn("Annulla",()=>{selected=-1;panel.replaceChildren()}));
  form.onsubmit=e=>{e.preventDefault();act(i,input.value.trim())};panel.append(form);input.focus();
 }
 $("openFootTris").onclick=()=>{setup();dialog.showModal()};$("footTrisClose").onclick=close;dialog.addEventListener("cancel",e=>{e.preventDefault();close()});
})();
