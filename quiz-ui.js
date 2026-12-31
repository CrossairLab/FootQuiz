function configureQuizUI(mode,scope){
 const root=document.getElementById(scope==="room"?"roomQuizSettings":"localQuizSettings");
 if(!root)return;
 const badge=mode==="teamAI"||mode==="teamOnline",event=mode==="event";
 root.replaceChildren();
 function field(label,id,items,value){
  let wrap=document.createElement("div"),l=document.createElement("label"),s=document.createElement("select");
  l.htmlFor=id;l.textContent=label;s.id=id;
  for(const [v,t] of items){let o=document.createElement("option");o.value=v;o.textContent=t;s.append(o)}
  s.value=String(value);wrap.append(l,s);root.append(wrap);return s;
 }
 const prefix=scope==="room"?"room":"local";
 if(scope==="room")field("Difficoltà della partita",prefix+"QuizLevel",[["easy","Facile"],["normal","Normale"],["hard","Difficile"]],"normal");
 if(event){
  const p=document.createElement("p");p.textContent="Tema: "+(eventThemes[communityEvent]?.name||"Evento");root.append(p);
 }else{
  field("Tema",prefix+"QuizTheme",Object.entries(FootQuizSettings.themes).map(([k,v])=>[k,v.label]),"all");
 }
 let counts=FootQuizSettings.rounds;
 if(event){let n=questions.filter(q=>eventThemes[communityEvent].pattern.test(q.q)).length;counts=counts.filter(x=>x<=n)}
 field("Numero di round",prefix+"QuizRounds",counts.map(n=>[n,String(n)]),badge&&counts.includes(10)?10:5);
}
function getQuizSettings(scope,level,mode){
 const prefix=scope==="room"?"room":"local";
 const value=id=>document.getElementById(prefix+id)?.value;
 return FootQuizSettings.normalize({level:scope==="room"?value("QuizLevel"):level,theme:value("QuizTheme")||"all",rounds:value("QuizRounds")||((mode==="teamAI"||mode==="teamOnline")?10:5)});
}
