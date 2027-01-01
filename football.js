const leagues={PL:"Premier League",PD:"La Liga",BL1:"Bundesliga",SA:"Serie A",FL1:"Ligue 1",CL:"Champions League",EL:"Europa League"};
const cache=new Map();
async function request(path,ttl=60000){
  let key=process.env.FOOTBALL_DATA_TOKEN;
  if(!key)throw Error("Configura FOOTBALL_DATA_TOKEN sul server per vedere i dati reali.");
  let hit=cache.get(path);if(hit?.pending)return hit.pending;if(hit&&Date.now()-hit.time<ttl)return hit.data;
  let pending=(async()=>{
    let r=await fetch("https://api.football-data.org/v4"+path,{headers:{"X-Auth-Token":key},signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw Error(r.status===403?"Competizione non inclusa nel piano dati.":r.status===429?"Limite richieste raggiunto. Riprova tra poco.":"Servizio dati temporaneamente non disponibile.");
    let data=await r.json();cache.set(path,{time:Date.now(),data});return data;
  })();
  cache.set(path,{pending,time:Date.now()});
  try{return await pending}catch(e){cache.delete(path);throw e}
}
async function available(){
  let data=await request("/competitions",3600000);
  return (data.competitions||[]).filter(c=>Object.hasOwn(leagues,c.code));
}
async function feed(){
  if(!process.env.FOOTBALL_DATA_TOKEN)return require("./espn.js").feed();
  let comps=await available();
  if(!comps.length)return {leagues:[],matches:[],updated:Date.now()};
  let day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
  let data=await request("/matches?dateFrom="+day(-2)+"&dateTo="+day(5)+"&competitions="+comps.map(c=>c.id).join(","));
  return {leagues:comps.map(c=>({code:c.code,name:leagues[c.code]})),matches:(data.matches||[]).filter(m=>Object.hasOwn(leagues,m.competition?.code)).map(m=>({
    id:m.id,league:m.competition.code,date:m.utcDate,status:m.status,minute:m.minute,
    home:m.homeTeam?.name||"Da definire",away:m.awayTeam?.name||"Da definire",homeLogo:m.homeTeam?.crest||"",awayLogo:m.awayTeam?.crest||"",
    score:m.score?.fullTime||{},regular:m.score?.regularTime||null,duration:m.score?.duration
  })),updated:Date.now()};
}
async function standings(code){
  if(!process.env.FOOTBALL_DATA_TOKEN)return require("./espn.js").standings(code);
  let comps=await available();if(!comps.some(c=>c.code===code))throw Error("Classifica non disponibile nel piano dati.");
  let data=await request("/competitions/"+code+"/standings",30000);
  return {tables:(data.standings||[]).filter(t=>t.type==="TOTAL").map(t=>({group:t.group||"",table:t.table.map(r=>({position:r.position,team:r.team.name,teamLogo:r.team.crest||"",played:r.playedGames,points:r.points}))}))};
}
async function detail(id){
  if(/^espn-\d+$/.test(id))return require("./espn.js").detail(id);
  if(!/^\d+$/.test(id))throw Error("Partita non valida.");
  let m=await request("/matches/"+id,60000);
  return {id:m.id,status:m.status,score:m.score,goals:Array.isArray(m.goals)&&(!m.score?.fullTime||m.score.fullTime.home+m.score.fullTime.away===0||m.goals.length>0)?m.goals.filter(g=>g.type!=="OWN"&&g.type!=="OWN_GOAL").map(g=>g.scorer?.name).filter(Boolean):null,
    players:[...new Set([...(m.homeTeam?.lineup||[]),...(m.awayTeam?.lineup||[]),...(m.homeTeam?.bench||[]),...(m.awayTeam?.bench||[])].map(p=>p.name).filter(Boolean))]};
}
module.exports={feed,standings,detail};




