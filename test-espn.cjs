const assert=require("node:assert/strict");
let calls=0;
global.fetch=async url=>{
  calls++;
  const data=url.includes("/standings")?{season:{displayName:"2026-27"},children:[{name:"League",standings:{entries:[
    {team:{displayName:"Roma"},stats:[{name:"rank",value:1},{name:"gamesPlayed",value:12},{name:"points",value:30}]}
  ]}}]}:{events:[{id:"123",date:"2027-01-02T12:00Z",competitions:[{
    status:{type:{state:"in",name:"STATUS_IN_PROGRESS"},displayClock:"34'"},
    competitors:[{homeAway:"home",team:{displayName:"Roma"},score:"1"},{homeAway:"away",team:{displayName:"Como"},score:"0"}]
  }]}]};
  return {ok:true,json:async()=>data};
};
(async()=>{
  const e=require("./espn.js");
  const [a,b]=await Promise.all([e.standings("SA"),e.standings("SA")]);
  assert.equal(calls,1);assert.equal(a.tables[0].table[0].played,12);assert.equal(b.source,"ESPN");
  const f=await e.feed();assert.equal(f.leagues.length,7);assert.equal(f.matches[0].status,"IN_PLAY");
  assert.equal(f.matches[0].score.home,1);assert.equal(f.matches[0].id,"espn-123");
  await assert.rejects(()=>e.standings("INVALID"));
  console.log("Classifiche aggiornate e risultati live verificati.");
})().catch(e=>{console.error(e);process.exitCode=1});
