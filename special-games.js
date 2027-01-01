const FootSpecial=(()=>{
 const node=typeof module!=="undefined"&&module.exports;
 const finals=node?require("./finals-data.js"):FootFinalsData;
 const basePeaks=node?require("./peaks.js"):FootPeaks;
 const archive=node?require("./player-archive.js"):typeof FootPlayerArchive!=="undefined"?FootPlayerArchive:null;
 const pitch=node?require("./pitch.js"):FootPitch;
 const shuffle=(a,random=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const peaks=[...basePeaks],known=new Set(peaks.map(p=>norm(p.name)));
 const easyMarketNames=new Set(["Cristiano Ronaldo","Lionel Messi","Kylian Mbappé","Erling Haaland","Neymar","Mohamed Salah","Robert Lewandowski","Kevin De Bruyne","Luka Modrić","Karim Benzema","Antoine Griezmann","Zlatan Ibrahimović","Sergio Agüero","Wayne Rooney","Gareth Bale","Eden Hazard","Andrea Pirlo","Andrés Iniesta","Xavi","Francesco Totti","Gonzalo Higuaín","David de Gea","Sergio Ramos","Toni Kroos","Lamine Yamal","Julián Álvarez","Harry Kane","Gianluigi Buffon","Paul Pogba","Raheem Sterling","Sadio Mané","Ángel Di María","Edinson Cavani","Jude Bellingham","Vinícius Júnior","Ronaldo Nazário","Ronaldinho","Thierry Henry","David Beckham","Didier Drogba"].map(norm));
 if(archive)for(const p of archive.players)if(p.marketValue>0&&!known.has(norm(p.name))){peaks.push({name:p.name,image:"player-silhouette.svg",value:p.marketValue,peakSource:"https://github.com/dcaribou/transfermarkt-datasets",year:null});known.add(norm(p.name))}
 function formation(count,competition="all",random=Math.random,level="normal"){
  let pool=finals.filter(f=>competition==="all"||f.competition===competition);
  if(level==="easy")pool=pool.filter(f=>f.year>=2010);
  else if(level==="normal")pool=pool.filter(f=>f.year>=1998);
  const out=[];
  for(const f of shuffle(pool,random))for(const side of shuffle([0,1],random)){
   const lineup=f.lineups[side],missingCount=level==="easy"?3:level==="hard"?7:5,missing=shuffle(Array.from({length:11},(_,i)=>i),random).slice(0,missingCount).sort((a,b)=>a-b);
   out.push({kind:"formation",title:f.competition+" "+f.year+" · "+f.teams.join(" – "),team:f.teams[side],lineup,missing,rows:f.rows?.[side]||pitch.rows(f.id,side),source:f.source});
   if(out.length>=count)return out;
  }return out;
 }
 function market(count,players=peaks,random=Math.random){
  const pool=shuffle(players,random),out=[];if(pool.length<2)return out;
  let left=pool.pop();
  while(out.length<count&&pool.length){
   const index=pool.findIndex(p=>p.value!==left.value);if(index<0)break;
   const right=pool.splice(index,1)[0];out.push({kind:"market",left,right,answer:right.value>left.value?"higher":"lower"});left=right;
  }return out;
 }
 function marketPlayers(level="normal"){if(level==="easy")return peaks.filter(p=>easyMarketNames.has(norm(p.name)));if(level==="normal")return basePeaks;return peaks}
 function marketNext(left,recent=[],level="normal"){
  const pool=marketPlayers(level);
  let options=pool.filter(p=>p.name!==left.name&&p.value!==left.value&&!recent.includes(p.name));
  if(!options.length)options=pool.filter(p=>p.name!==left.name&&p.value!==left.value);
  const right=options[Math.floor(Math.random()*options.length)];
  return {kind:"market",left,right,answer:right.value>left.value?"higher":"lower"};
 }
 function publicRound(r){
  if(r.kind==="formation")return {kind:r.kind,title:r.title,team:r.team,lineup:r.lineup.map((n,i)=>r.missing.includes(i)?null:n),missing:r.missing,rows:r.rows};
  const {value,year,peakSource,...right}=r.right;
  return {kind:r.kind,left:r.left,right};
 }
 function grade(r,answer){
  if(r.kind==="market")return {points:answer===r.answer?1:0,correct:r.answer,values:[r.left.value,r.right.value],right:r.right.name};
  const a=Array.isArray(answer)?answer:[];
  return {points:r.missing.reduce((n,slot,i)=>n+(norm(a[i])===norm(r.lineup[slot])?1:0),0),correct:r.missing.map(i=>r.lineup[i])};
 }
 return {formation,market,marketNext,marketPlayers,publicRound,grade,norm};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootSpecial;
