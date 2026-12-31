const assert=require("node:assert/strict");
process.env.FOOTBALL_DATA_TOKEN="test";
let calls=0;
global.fetch=async url=>{
  calls++;
  let data=url.endsWith("/competitions")?{competitions:[{id:2019,code:"SA"},{id:2001,code:"CL"}]}:
    url.includes("/matches?")?{matches:[{id:1,competition:{code:"SA"},utcDate:"2027-01-01T12:00:00Z",status:"SCHEDULED",homeTeam:{name:"Como"},awayTeam:{name:"Roma"},score:{fullTime:{home:null,away:null}}}]}:
    url.includes("/standings")?{standings:[{type:"TOTAL",table:[{position:1,team:{name:"Como"},playedGames:1,points:3}]}]}:
    {id:1,status:"FINISHED",score:{fullTime:{home:1,away:0}},goals:[{type:"REGULAR",scorer:{name:"Test Player"}}]};
  return {ok:true,json:async()=>data};
};
(async()=>{
  const f=require("./football.js");
  const [a,b]=await Promise.all([f.feed(),f.feed()]);
  assert.equal(a.matches[0].home,"Como");assert.equal(b.leagues.length,2);
  assert.equal(calls,2);
  assert.equal((await f.standings("SA")).tables[0].table[0].points,3);
  assert.equal((await f.detail("1")).goals[0],"Test Player");
  console.log("Feed, cache, classifica e marcatori verificati.");
})().catch(e=>{console.error(e);process.exitCode=1});
