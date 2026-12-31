const crypto=require("node:crypto");
const leagues={PL:["Premier League","en.1"],PD:["La Liga","es.1"],BL1:["Bundesliga","de.1"],SA:["Serie A","it.1"],FL1:["Ligue 1","fr.1"]};
const cache=new Map();
const snapshots=new Set();
function season(now=new Date()){
  let y=now.getUTCFullYear()-(now.getUTCMonth()<6?1:0);
  return y+"-"+String(y+1).slice(-2);
}
async function load(code,year=season()){
  if(!Object.hasOwn(leagues,code))throw Error("Competizione non disponibile.");
  let key=code+"/"+year,old=cache.get(key);
  if(old&&Date.now()-old.time<900000)return old.promise;
  let promise=(async()=>{
    let url="https://raw.githubusercontent.com/openfootball/football.json/master/"+year+"/"+leagues[code][1]+".json";
    try{
      let r=await fetch(url,{signal:AbortSignal.timeout(5000)});
      if(!r.ok)throw Error("Calendario non disponibile per questa stagione.");
      let data=await r.json();snapshots.delete(key);return data.matches||[];
    }catch(e){
      try{
        let file=require("node:path").join(__dirname,"data",year+"-"+leagues[code][1]+".json");
        let data=JSON.parse(require("node:fs").readFileSync(file,"utf8"));
        snapshots.add(key);return data.matches||[];
      }catch{throw e}
    }  })();
  cache.set(key,{time:Date.now(),promise});
  try{return await promise}catch(e){cache.delete(key);throw e}
}
function id(code,year,m){return "open-"+crypto.createHash("sha256").update([code,year,m.round,m.team1,m.team2].join("|")).digest("hex").slice(0,20)}
async function feed(){
  let year=season(),results=await Promise.allSettled(Object.keys(leagues).map(async code=>({code,rows:await load(code,year)})));
  let available=results.filter(r=>r.status==="fulfilled").map(r=>r.value);
  if(!available.length)throw Error("Impossibile caricare i calendari pubblici. Riprova più tardi.");
  let today=Date.now(),matches=[];
  for(const {code,rows} of available){
    let latest=new Set(rows.filter(m=>Array.isArray(m.score?.ft)).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5));
    for(const m of rows){
    if(!m.date||!m.team1||!m.team2)continue;
    let date=m.date+"T00:00:00Z",time=Date.parse(date);
    if(!Number.isFinite(time))continue;
    let ft=m.score?.ft,finished=Array.isArray(ft)&&ft.length===2&&ft.every(Number.isInteger);
    if(!latest.has(m)&&(time>today+6*86400000||time<today))continue;
    matches.push({id:id(code,year,m),league:code,date,dateOnly:true,status:finished?"FINISHED":time<today?"UNCONFIRMED":"SCHEDULED",home:m.team1,away:m.team2,
      score:finished?{home:ft[0],away:ft[1]}:{},duration:"REGULAR"});
  }
  }
  let local=available.some(x=>snapshots.has(x.code+"/"+year));
  return {leagues:available.map(x=>({code:x.code,name:leagues[x.code][0]})),matches,updated:Date.now(),source:"openfootball",notice:local?"Copia locale OpenFootball 2026/27 · dati parziali, senza diretta.":"Calendari OpenFootball · aggiornamento periodico, senza diretta."};
}
async function standings(code){
  let rows=await load(code),table=new Map();
  function team(name){if(!table.has(name))table.set(name,{team:name,played:0,points:0,gf:0,ga:0});return table.get(name)}
  for(const m of rows){
    if(!m.team1||!m.team2)continue;
    let a=team(m.team1),b=team(m.team2),ft=m.score?.ft;
    if(!Array.isArray(ft)||ft.length!==2||!ft.every(Number.isInteger))continue;
    a.played++;b.played++;a.gf+=ft[0];a.ga+=ft[1];b.gf+=ft[1];b.ga+=ft[0];
    if(ft[0]>ft[1])a.points+=3;else if(ft[0]<ft[1])b.points+=3;else{a.points++;b.points++}
  }
  let ranked=[...table.values()].sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.team.localeCompare(b.team));
  return {tables:[{group:"Calcolata dai risultati disponibili",table:ranked.map((r,i)=>({...r,position:i+1}))}]};
}
module.exports={feed,standings,season};



