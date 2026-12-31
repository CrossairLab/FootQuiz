const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{spawn}=require("node:child_process");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"footquiz-community-"));
process.env.FOOTQUIZ_DB=path.join(dir,"test.sqlite");
const child=spawn(process.execPath,["server.js"],{env:{...process.env,PORT:"39153"}});
child.stdout.once("data",async()=>{
 try{
  const base="http://127.0.0.1:39153";
  async function call(route,body,cookie){
    const r=await fetch(base+route,{method:body?"POST":"GET",headers:{...(body?{"Content-Type":"application/json"}:{}),...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});
    return {status:r.status,cookie:r.headers.get("set-cookie")?.split(";")[0],data:await r.json()};
  }
  const profile={name:"Giocatore",balance:0,earned:0};
  const a=await call("/api/account/register",{username:"Alpha",password:"password123",profile});
  const b=await call("/api/account/register",{username:"Bravo",password:"password123",profile});
  assert.equal(a.status,200);assert.equal(b.status,200);
  const x=await call("/api/room",{action:"matchmake",name:"Alpha",kind:"badge",level:"normal"},a.cookie);
  const y=await call("/api/room",{action:"matchmake",name:"Bravo",kind:"badge",level:"normal"},b.cookie);
  assert.equal(x.data.state.code,y.data.state.code);assert.equal(y.data.state.phase,"play");assert.equal(y.data.state.totalRounds,10);
  const {DatabaseSync}=require("node:sqlite"),db=new DatabaseSync(process.env.FOOTQUIZ_DB);
  const ids=db.prepare("SELECT id FROM accounts ORDER BY id").all();
  const store=require("./community-store.js");
  store.record({matchId:"test",players:[{accountId:ids[0].id,score:7},{accountId:ids[1].id,score:4}]});
  store.record({matchId:"test",players:[{accountId:ids[0].id,score:7},{accountId:ids[1].id,score:4}]});
  await call("/api/community/visibility",{public:true},a.cookie);await call("/api/community/visibility",{public:true},b.cookie);
  let follow=await call("/api/community/friends",{username:"Bravo"},a.cookie);assert.deepEqual(follow.data.friends,["Bravo"]);
  let rank=await call("/api/community/leaderboard?scope=friends",null,a.cookie);
  assert.equal(rank.data.rows.length,2);assert.equal(rank.data.rows[0].username,"Alpha");assert.equal(rank.data.rows[0].wins,1);
  assert.equal((await call("/api/community/friends")).status,401);
  assert.equal((await call("/api/community/leaderboard?scope=week")).data.rows[0].points,7);
  db.close();console.log("Matchmaking, amici e classifiche verificati.");
 }catch(e){console.error(e);process.exitCode=1}finally{child.kill()}
});
setTimeout(()=>{child.kill();process.exitCode=1},12000).unref();
