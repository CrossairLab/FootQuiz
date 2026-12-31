const FootSpecial=(()=>{
 const finals=typeof module!=="undefined"&&module.exports?require("./finals-data.js"):FootFinalsData;
 const snapshot=typeof module!=="undefined"&&module.exports?require("./market-snapshot.js"):FootMarketSnapshot;
 const shuffle=(a,random=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 function formation(count,competition="all",random=Math.random){
  const pool=finals.filter(f=>competition==="all"||f.competition===competition),out=[];
  for(const f of shuffle(pool,random)){
   for(const side of shuffle([0,1],random)){
    const lineup=f.lineups[side],missing=shuffle(Array.from({length:11},(_,i)=>i),random).slice(0,4).sort((a,b)=>a-b);
    const distract=shuffle(finals.flatMap(x=>x.lineups.flat()),random).filter(n=>!lineup.some(p=>norm(p)===norm(n)));
    const options=shuffle([...missing.map(i=>lineup[i]),...new Set(distract.slice(0,8))],random);
    out.push({kind:"formation",title:f.competition+" "+f.year+" · "+f.teams[0]+" – "+f.teams[1],team:f.teams[side],lineup,missing,options,source:f.source});
    if(out.length>=count)return out;
   }
  }
  return out;
 }
 function market(count,players=snapshot,random=Math.random){
  if(players.length<2)return [];
  let out=[],seen=new Set(),attempts=0;
  while(out.length<count&&attempts++<count*100){
   const left=players[Math.floor(random()*players.length)],right=players[Math.floor(random()*players.length)];
   if(left.name===right.name||left.value===right.value)continue;
   const key=[left.name,right.name].sort().join("|");if(seen.has(key))continue;seen.add(key);
   out.push({kind:"market",left,right,answer:right.value>left.value?"higher":"lower"});
  }
  return out;
 }
 function publicRound(r){
  if(r.kind==="formation")return {kind:r.kind,title:r.title,team:r.team,lineup:r.lineup.map((n,i)=>r.missing.includes(i)?null:n),missing:r.missing,options:r.options,source:r.source};
  const {value,year,...right}=r.right;
  return {kind:r.kind,left:r.left,right};
 }
 function grade(r,answer){
  if(r.kind==="market")return {points:answer===r.answer?1:0,correct:r.answer,values:[r.left.value,r.right.value],right:r.right.name};
  const a=Array.isArray(answer)?answer:[];
  const chosen=new Set(a.map(norm));
  return {points:r.missing.reduce((n,slot)=>n+(chosen.has(norm(r.lineup[slot]))?1:0),0),correct:r.missing.map(i=>r.lineup[i])};
 }
 return {formation,market,publicRound,grade,norm};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootSpecial;
