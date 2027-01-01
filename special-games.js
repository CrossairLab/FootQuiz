const FootSpecial=(()=>{
 const node=typeof module!=="undefined"&&module.exports;
 const finals=node?require("./finals-data.js"):FootFinalsData;
 const peaks=node?require("./peaks.js"):FootPeaks;
 const pitch=node?require("./pitch.js"):FootPitch;
 const shuffle=(a,random=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 function formation(count,competition="all",random=Math.random){
  const pool=finals.filter(f=>competition==="all"||f.competition===competition),out=[];
  for(const f of shuffle(pool,random))for(const side of shuffle([0,1],random)){
   const lineup=f.lineups[side],missing=shuffle(Array.from({length:11},(_,i)=>i),random).slice(0,5).sort((a,b)=>a-b);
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
 function marketNext(left,recent=[]){
  let options=peaks.filter(p=>p.name!==left.name&&p.value!==left.value&&!recent.includes(p.name));
  if(!options.length)options=peaks.filter(p=>p.name!==left.name&&p.value!==left.value);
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
 return {formation,market,marketNext,publicRound,grade,norm};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootSpecial;
