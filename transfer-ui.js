(()=>{
 const data=FootTransferData,dialog=document.getElementById("transferDialog"),input=document.getElementById("transferSearch"),results=document.getElementById("transferResults"),detail=document.getElementById("transferDetail");
 const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const index=data.players.map(p=>[norm(p[0]),p]);
 function showPlayer(p){
  results.replaceChildren();detail.replaceChildren();
  const title=document.createElement("h3");title.textContent=p[0];detail.append(title);
  const list=document.createElement("ul");
  for(const [year,from,to] of [...p[2]].sort((a,b)=>a[0]-b[0])){
   const li=document.createElement("li");li.textContent=year+" · "+data.clubs[from]+" → "+data.clubs[to];list.append(li);
  }
  detail.append(list);
 }
 input.addEventListener("input",()=>{
  results.replaceChildren();detail.replaceChildren();const q=norm(input.value);if(q.length<2)return;
  const matches=index.filter(([name])=>name.includes(q)).slice(0,15);
  if(!matches.length){const p=document.createElement("p");p.textContent="Nessun giocatore trovato.";results.append(p)}
  for(const [,p] of matches){const b=document.createElement("button");b.type="button";b.className="secondary";b.textContent=p[0];b.onclick=()=>showPlayer(p);results.append(b)}
 });
 document.getElementById("openTransfers").onclick=()=>{document.getElementById("infoDialog").close();dialog.showModal();input.focus()};
 document.getElementById("closeTransfers").onclick=()=>dialog.close();
})();
