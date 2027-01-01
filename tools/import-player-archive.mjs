import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import readline from "node:readline";

const sourceDir=path.resolve(process.argv[2]||".build/player-source");
const output=path.resolve(process.argv[3]||"player-archive.js");
const cutoff="2026-07-06";
const top5=new Set(["GB1","ES1","L1","IT1","FR1"]);
const leagueInfo={
  "eng.1":{name:"Premier League",theme:"premier",code:"GB1"},
  "esp.1":{name:"La Liga",theme:"liga",code:"ES1"},
  "ger.1":{name:"Bundesliga",theme:"bundes",code:"L1"},
  "ita.1":{name:"Serie A",theme:"serieA",code:"IT1"},
  "fra.1":{name:"Ligue 1",theme:"ligue1",code:"FR1"}
};

function parseLine(line){
  const out=[];let value="",quoted=false;
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(quoted){if(c==='"'&&line[i+1]==='"'){value+='"';i++}else if(c==='"')quoted=false;else value+=c}
    else if(c==='"')quoted=true;
    else if(c===","){out.push(value);value=""}
    else value+=c;
  }
  out.push(value);return out;
}
async function csv(file,visit){
  const input=(await import("node:fs")).default.createReadStream(path.join(sourceDir,file)).pipe(zlib.createGunzip());
  const lines=readline.createInterface({input,crlfDelay:Infinity});let header=null;
  for await(const line of lines){if(!header){header=parseLine(line);continue}if(!line)continue;const values=parseLine(line),row={};for(let i=0;i<header.length;i++)row[header[i]]=values[i]||"";await visit(row)}
}
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const clubs=new Map(),players=new Map(),appearances=new Map(),moves=new Map();
for(const file of ["players.csv.gz","transfers.csv.gz","clubs.csv.gz","competitions.csv.gz","appearances.csv.gz"]){try{await fs.access(path.join(sourceDir,file))}catch{throw Error("Manca il file "+file+". Scarica i CSV compressi Transfermarkt nel percorso "+sourceDir)}}

await csv("clubs.csv.gz",r=>{if(r.club_id)clubs.set(r.club_id,{name:r.name,competition:r.domestic_competition_id})});
await csv("players.csv.gz",r=>{if(!r.player_id||!r.name)return;players.set(r.player_id,{id:r.player_id,name:r.name,birth:(r.date_of_birth||"").slice(0,4),nation:r.country_of_citizenship||"",currentClub:r.current_club_name||"",currentCompetition:r.current_club_domestic_competition_id||"",lastSeason:r.last_season||"",peak:Number(r.highest_market_value_in_eur)||0})});
await csv("appearances.csv.gz",r=>{
  if(!top5.has(r.competition_id)||!r.player_id)return;
  let set=appearances.get(r.player_id);if(!set)appearances.set(r.player_id,set=new Set());
  if(r.player_club_id)set.add(r.player_club_id);
});
await csv("transfers.csv.gz",r=>{
  if(!r.player_id||!r.from_club_id||!r.to_club_id||!r.transfer_date||r.transfer_date>cutoff)return;
  const from=clubs.get(r.from_club_id),to=clubs.get(r.to_club_id),isTop=top5.has(from?.competition)||top5.has(to?.competition);
  if(!isTop&&!appearances.has(r.player_id))return;
  let list=moves.get(r.player_id);if(!list)moves.set(r.player_id,list=[]);
  list.push({date:r.transfer_date,from:r.from_club_name||from?.name||"",to:r.to_club_name||to?.name||"",fromTheme:Object.values(leagueInfo).find(x=>x.code===from?.competition)?.theme||"",toTheme:Object.values(leagueInfo).find(x=>x.code===to?.competition)?.theme||""});
});

const eligible=new Set([...appearances.keys(),...moves.keys()]);
const archivePlayers=[];
for(const id of eligible){
  const p=players.get(id);if(!p)continue;
  const ids=appearances.get(id)||new Set(),careerClubs=[...ids].map(k=>clubs.get(k)?.name).filter(Boolean);
  const history=(moves.get(id)||[]).sort((a,b)=>a.date.localeCompare(b.date));
  for(const move of history){if(move.from)careerClubs.push(move.from);if(move.to)careerClubs.push(move.to)}
  if(p.currentClub)careerClubs.push(p.currentClub);
  const seen=new Set(),uniqueClubs=careerClubs.filter(name=>{let key=norm(name);if(!key||seen.has(key))return false;seen.add(key);return true});
  archivePlayers.push({name:p.name,birth:p.birth,nation:p.nation,currentClub:p.currentClub,lastSeason:p.lastSeason,marketValue:p.peak,clubs:uniqueClubs,
    playedClubs:[...new Set([...ids].map(k=>clubs.get(k)?.name).filter(Boolean))],
    moves:history.map(x=>[Number(x.date.slice(0,4)),x.from,x.to,x.fromTheme,x.toTheme])});
}
archivePlayers.sort((a,b)=>a.name.localeCompare(b.name,"it"));

const squadPlayers=new Map();
async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error("ESPN "+r.status+" su "+url);return r.json()}
const roots=Object.keys(leagueInfo);
for(const league of roots){
  const list=await json("https://site.api.espn.com/apis/site/v2/sports/soccer/"+league+"/teams?limit=1000");
  const teams=(list.sports?.[0]?.leagues?.[0]?.teams||[]).map(x=>x.team).filter(Boolean);
  for(let i=0;i<teams.length;i+=10){
    const batch=teams.slice(i,i+10);
    await Promise.all(batch.map(async team=>{
      try{
        const roster=await json("https://site.api.espn.com/apis/site/v2/sports/soccer/"+league+"/teams/"+team.id+"/roster");
        for(const a of roster.athletes||[]){
          const name=a.displayName||a.fullName;if(!name)continue;const key=norm(name);
          squadPlayers.set(key,{name,nation:a.citizenship||"",club:team.displayName||team.name,league:leagueInfo[league].name});
        }
      }catch(e){console.warn("Rosa non disponibile:",team.displayName||team.name,e.message)}
    }));
  }
}

const payload={
  source:"dcaribou/transfermarkt-datasets · giocatori, presenze e movimenti fino al 6 luglio 2026",
  license:"CC0-1.0",licenseUrl:"https://creativecommons.org/publicdomain/zero/1.0/",updated:"2026-07-06",
  currentSource:"ESPN roster endpoint",currentSeason:"2026-27",currentFetchedAt:new Date().toISOString(),
  players:archivePlayers,squads:[...squadPlayers.values()].sort((a,b)=>a.name.localeCompare(b.name,"it"))
};
await fs.writeFile(output,"const FootPlayerArchive="+JSON.stringify(payload)+";\nif(typeof module!==\"undefined\"&&module.exports)module.exports=FootPlayerArchive;\n");
console.log(`Archivio creato: ${archivePlayers.length} giocatori storici, ${archivePlayers.filter(p=>p.moves.length).length} con trasferimenti, ${squadPlayers.size} calciatori nelle rose 2026-27.`);
