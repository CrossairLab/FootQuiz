const FootTransferQuiz=(()=>{
 const data=typeof module!=="undefined"&&module.exports?require("./transfers-data.js"):FootTransferData;
 const archive=typeof module!=="undefined"&&module.exports?require("./player-archive.js"):typeof FootPlayerArchive!=="undefined"?FootPlayerArchive:null;
 const buckets=new Map(),byName=new Map();let clubNames=[],mergedPlayers=[];
 let ready=false;
 function init(){
  if(ready)return;ready=true;
  const groups=new Map(),frequency=new Map(),clubIds=new Map();clubNames=[...data.clubs];
  const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  clubNames.forEach((name,id)=>clubIds.set(norm(name),id));
  const clubId=name=>{const key=norm(name);if(clubIds.has(key))return clubIds.get(key);const id=clubNames.length;clubNames.push(name);clubIds.set(key,id);return id};
  const sourcePlayers=data.players.map(([name,birth,edges])=>[name,birth,edges]);
  if(archive)for(const p of archive.players)if(p.moves?.length)sourcePlayers.push([p.name,p.birth,p.moves.map(([year,from,to,ft,tt])=>[year,clubId(from),clubId(to),ft,tt])]);
  const merged=new Map();for(const [name,birth,edges] of sourcePlayers){const key=norm(name);if(!merged.has(key))merged.set(key,{name,birth,edges:[]});const target=merged.get(key),seen=new Set(target.edges.map(e=>e.join("|")));for(const e of edges){const sig=e.join("|");if(!seen.has(sig)){target.edges.push(e);seen.add(sig)}}}
  mergedPlayers=[...merged.values()];
  for(const {name,edges} of mergedPlayers){
   byName.set(name,edges);
   for(const [year,from,to,sourceTheme,targetTheme] of edges){
    const key=year+"|"+clubNames[from]+"|"+clubNames[to];
    let group=groups.get(key);
    if(!group){group={year,from,to,names:[],themes:new Set()};groups.set(key,group)}
    if(!group.names.includes(name))group.names.push(name);
    if(sourceTheme)group.themes.add(sourceTheme);if(targetTheme)group.themes.add(targetTheme);
    frequency.set(from,(frequency.get(from)||0)+1);frequency.set(to,(frequency.get(to)||0)+1);
   }
  }
  const ranked=[...frequency].sort((a,b)=>b[1]-a[1]),rank=new Map(ranked.map(([id],i)=>[id,i]));
  for(const g of groups.values()){
   const n=Math.max(rank.get(g.from)??9999,rank.get(g.to)??9999);
   const level=n<100?"easy":n<500?"normal":"hard";
   for(const theme of ["all",...g.themes]){
    const key=theme+"|"+level;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(g);
   }
  }
 }
 function select(theme,level,count,random=Math.random){
  init();
  const levels=[level,...["easy","normal","hard"].filter(x=>x!==level)];
  const out=[],seen=new Set();
  for(const l of levels){
   const pool=buckets.get(theme+"|"+l)||[];
   let attempts=0;
   while(out.length<count&&pool.length&&attempts++<count*20){
    const g=pool[Math.floor(random()*pool.length)],from=clubNames[g.from],to=clubNames[g.to];
    let q,a,answerKind;
    if(random()<.5){
     q="Nomina un calciatore con un trasferimento registrato da "+from+" a "+to+" nel "+g.year+".";
     a=g.names.map((n,i)=>[n,Math.min(5,1+i)]);answerKind="player";
    }else{
     const name=g.names[Math.floor(random()*g.names.length)];
     const targets=[...new Set((byName.get(name)||[]).filter(([y,f])=>y===g.year&&clubNames[f]===from).map(e=>clubNames[e[2]]))];
     q="Qual è il club di destinazione del trasferimento di "+name+" da "+from+" nel "+g.year+"?";
     a=targets.map((n,i)=>[n,Math.min(5,1+i)]);answerKind="club";
    }
    if(!a.length||seen.has(q))continue;
    seen.add(q);out.push({q,a,level:l,type:"transfer",answerKind});
   }
   if(out.length>=count)break;
  }
  return out;
 }
 function playerNames(){init();return mergedPlayers.map(p=>p.name)}
 function clubList(){init();return clubNames}
 return {select,data,playerNames,clubList};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootTransferQuiz;
