const leagues={
  PL:["Premier League","eng.1"],PD:["La Liga","esp.1"],BL1:["Bundesliga","ger.1"],
  SA:["Serie A","ita.1"],FL1:["Ligue 1","fra.1"],CL:["Champions League","uefa.champions"],EL:["Europa League","uefa.europa"]
};
const cache=new Map();
async function request(path,ttl=25000){
  const hit=cache.get(path);
  if(hit&&Date.now()-hit.time<ttl)return hit.promise;
  const promise=(async()=>{
    const r=await fetch("https://site.api.espn.com"+path,{signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw Error("Fonte ESPN temporaneamente non disponibile.");
    return r.json();
  })();
  cache.set(path,{time:Date.now(),promise});
  try{return await promise}catch(e){cache.delete(path);throw e}
}
function slug(code){if(!Object.hasOwn(leagues,code))throw Error("Competizione non valida.");return leagues[code][1]}
function stat(entry,name){return entry.stats?.find(s=>s.name===name)?.value??null}
function tables(data){
  const result=[];
  function walk(node){
    if(node.standings?.entries?.length){
      result.push({group:node.name||"",table:node.standings.entries.map(e=>({
        position:stat(e,"rank"),team:e.team?.displayName||e.team?.name,played:stat(e,"gamesPlayed"),
        teamLogo:e.team?.logos?.[0]?.href||"",
        points:stat(e,"points"),wins:stat(e,"wins"),draws:stat(e,"ties"),losses:stat(e,"losses"),
        gf:stat(e,"pointsFor"),ga:stat(e,"pointsAgainst")
      })).sort((a,b)=>(a.position??999)-(b.position??999))});
    }
    for(const child of node.children||[])walk(child);
  }
  walk(data);return result;
}
async function standings(code){
  const path="/apis/v2/sports/soccer/"+slug(code)+"/standings";
  const data=await request(path);
  const result=tables(data);
  if(!result.length)throw Error("La fonte non fornisce una classifica per questa competizione.");
  return {tables:result,source:"ESPN",season:data.season?.displayName||"",updated:cache.get(path).time};
}
function eventToMatch(e,code){
  const c=e.competitions?.[0],home=c?.competitors?.find(x=>x.homeAway==="home"),away=c?.competitors?.find(x=>x.homeAway==="away");
  if(!home||!away||!e.date)return null;
  const type=c.status?.type||e.status?.type||{},name=type.name||"";
  let status=type.completed?"FINISHED":type.state==="in"?"IN_PLAY":type.state==="post"?"SUSPENDED":"SCHEDULED";
  if(/POSTPONED|CANCELED|CANCELLED/.test(name))status="CANCELLED";
  if(/HALFTIME|INTERMISSION/.test(name))status="PAUSED";
  const number=v=>v!==undefined&&v!==null&&v!==""&&Number.isFinite(Number(v))?Number(v):null;
  const decimal=v=>{let n=Number(String(v??"").replace("+",""));if(!Number.isFinite(n)||!n)return null;return Number((n>0?1+n/100:1+100/Math.abs(n)).toFixed(3))};
  const markets=(c.odds||[]).find(o=>o?.moneyline?.home&&o?.moneyline?.away);
  const line=markets?.overUnder??markets?.total?.over?.close?.line?.replace(/^o/i,"");
  const quote=(x)=>decimal(x?.close?.odds??x?.open?.odds);
  const odds=markets?{provider:markets.provider?.displayName||"ESPN",updated:Date.now(),result:{home:quote(markets.moneyline.home),draw:quote(markets.moneyline.draw||markets.drawOdds),away:quote(markets.moneyline.away)},totalLine:Number(line)||2.5,over:quote(markets.total?.over),under:quote(markets.total?.under)}:null;
  return {id:"espn-"+e.id,league:code,date:e.date,status,minute:c.status?.displayClock||e.status?.displayClock,
    home:home.team?.displayName||"Da definire",away:away.team?.displayName||"Da definire",
    homeLogo:home.team?.logo||"",awayLogo:away.team?.logo||"",odds,
    score:status==="SCHEDULED"?{}:{home:number(home.score),away:number(away.score)},
    duration:/PENALT/.test(name)?"PENALTY_SHOOTOUT":/AET|EXTRA_TIME/.test(name)?"EXTRA_TIME":"REGULAR"};
}
function dayString(offset){return new Date(Date.now()+offset*86400000).toISOString().slice(0,10).replace(/-/g,"")}
async function feed(){
  const tasks=[];
  for(const [code,[,id]] of Object.entries(leagues)){
    for(const offset of [-1,0,1,2]){
      const date=dayString(offset);
      tasks.push(request("/apis/site/v2/sports/soccer/"+id+"/scoreboard?dates="+date,offset===0?25000:120000)
        .then(d=>({code,events:d.events||[]})));
    }
  }
  const results=await Promise.allSettled(tasks),ok=results.filter(r=>r.status==="fulfilled").map(r=>r.value);
  if(!ok.length)throw Error("Risultati live temporaneamente non disponibili. Riprova tra poco.");
  const codes=new Set(ok.map(x=>x.code)),unique=new Map();
  for(const {code,events} of ok)for(const e of events){const m=eventToMatch(e,code);if(m)unique.set(m.id,m)}
  return {leagues:Object.entries(leagues).filter(([code])=>codes.has(code)).map(([code,[name]])=>({code,name})),
    matches:[...unique.values()],updated:Date.now(),source:"ESPN",
    notice:results.some(r=>r.status==="rejected")?"ESPN · copertura temporaneamente parziale":"ESPN · aggiornamento automatico"};
}
async function detail(id){
  if(!/^espn-\d+$/.test(id))throw Error("Partita non valida.");
  const event=id.slice(5);
  // ESPN summary requires the league slug. Find it from the cached scoreboard.
  const current=await feed(),match=current.matches.find(m=>m.id===id);
  if(!match)throw Error("Dettagli della partita non disponibili.");
  const d=await request("/apis/site/v2/sports/soccer/"+slug(match.league)+"/summary?event="+event,60000);
  const plays=d.keyEvents||d.plays;
  const goals=Array.isArray(plays)?plays.filter(p=>p.scoringPlay&&/goal/i.test(p.type?.text||p.text||"")&&!/own goal/i.test(p.text||""))
    .map(p=>p.participants?.[0]?.athlete?.displayName).filter(Boolean):null;
  return {id,status:match.status,goals:goals?.length?goals:null,players:[]};
}
module.exports={feed,standings,detail,tables,eventToMatch};
