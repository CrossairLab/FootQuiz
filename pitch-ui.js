const FootPitchUI=(()=>{
 const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const btn=(text,fn,cls)=>{const b=el("button",text,cls);b.type="button";b.onclick=fn;return b};
 function draw(q,body,submit,remoteGuess){
  const states=remoteGuess?null:FootHang.create(q.missing.map(i=>q.solutions[i]));
  let visible=remoteGuess?q.hang:FootHang.view(states),active=0,waiting=false;
  body.append(el("h3",q.title),el("p","Schiera i titolari mancanti di "+q.team+". Scegli una maglia e indovina il nome lettera per lettera.","pitch-intro"));
  const pitch=el("div",undefined,"football-pitch"),panel=el("div",undefined,"hang-panel"),actions=el("div",undefined,"special-actions");
  pitch.setAttribute("aria-label","Campo con formazione");body.append(pitch,panel,actions);
  const confirm=btn("Conferma formazione",()=>{if(!remoteGuess)submit(FootHang.answers(states))},"primary");
  const pass=btn("Termina con i tentativi fatti",()=>{if(!remoteGuess)submit(FootHang.answers(states))},"secondary");
  if(!remoteGuess)actions.append(confirm,pass);
  async function guess(kind,value){
   if(waiting)return;waiting=true;
   try{
    if(remoteGuess){const next=await remoteGuess(active,kind,value);if(!next)return;visible=next}
    else{FootHang.guess(states,active,kind,value);visible=FootHang.view(states)}
    if(visible[active].status!=="open"){const next=visible.findIndex(x=>x.status==="open");if(next>=0)active=next}
   }catch(e){panel.append(el("p",e.message,"special-note"))}
   finally{waiting=false;paint()}
  }
  function paint(){
   pitch.replaceChildren();panel.replaceChildren();
   for(const row of [...q.rows].reverse()){
    const line=el("div",undefined,"pitch-line");
    for(const slot of row){
     const idx=q.missing.indexOf(slot),s=visible[idx],name=q.lineup[slot];
     const label=idx<0?name:s.status==="won"?s.name:s.status==="lost"?"Non trovato":"? Scopri";
     const item=btn("",()=>{if(idx>=0&&s.status==="open"){active=idx;paint()}}, "pitch-player "+(idx<0?"known":s.status==="open"?"missing":"resolved")+(idx===active?" selected":""));
     item.disabled=idx<0||s.status!=="open";item.setAttribute("aria-label",idx<0?name:"Titolare "+(slot+1)+": "+label);
     item.append(el("span",idx<0?String(slot+1):s.status==="won"?"✓":"?", "shirt"),el("span",label,"shirt-name"));line.append(item);
    }pitch.append(line);
   }
   const done=visible.filter(s=>s.status!=="open").length;
   panel.append(el("div","Maglie completate "+done+" / "+visible.length,"hang-progress"));
   if(done===visible.length){panel.append(el("p","Tentativi completati."));confirm.disabled=false;return}
   confirm.disabled=true;
   const s=visible[active];panel.append(el("h4","Titolare "+(q.missing[active]+1)),el("p","Errori "+s.errors+" / 6","special-note"));
   const word=el("div",undefined,"hang-word");word.textContent=s.pattern.split(" ").join("   ");panel.append(word);
   const keyboard=el("div",undefined,"hang-keyboard");
   for(const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ"){const b=btn(c,()=>guess("letter",c),"hang-key");b.disabled=s.letters.includes(c);keyboard.append(b)}panel.append(keyboard);
   const form=el("form",undefined,"hang-form"),input=el("input");input.placeholder="Oppure scrivi il nome completo";input.maxLength=100;input.required=true;
   const b=el("button","Prova nome","secondary");b.type="submit";form.append(input,b);form.onsubmit=e=>{e.preventDefault();guess("name",input.value)};panel.append(form);
   panel.append(btn("Salta questa maglia",()=>guess("skip",""),"secondary"));
  }paint();
 }
 return {draw};
})();
