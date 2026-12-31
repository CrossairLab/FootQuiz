const assert=require("node:assert/strict"),{spawn}=require("node:child_process"),G=require("./special-games"),finals=require("./finals-data"),snapshot=require("./market-snapshot");
assert.equal(finals.length,15);assert(snapshot.length>=10);
for(const comp of ["all","Mondiale","Europeo","Champions League"]){
 const rounds=G.formation(5,comp);assert.equal(rounds.length,5);
 for(const r of rounds){const q=G.publicRound(r);assert.equal(q.lineup.filter(x=>x===null).length,4);assert.equal(G.grade(r,r.missing.map(i=>r.lineup[i])).points,4);assert.equal(G.grade(r,[]).points,0);assert.equal(G.grade(r,r.missing.map(i=>r.lineup[i]).reverse()).points,4)}
}
for(const r of G.market(10)){const q=G.publicRound(r);assert(!("value" in q.right));assert.equal(G.grade(r,r.answer).points,1)}
const child=spawn(process.execPath,["server.js"],{env:{...process.env,PORT:"39157",SPORTMONKS_TOKEN:""}});
const timeout=setTimeout(()=>{child.kill();process.exitCode=1;console.error("Timeout")},15000);
child.stdout.once("data",async()=>{
 try{
 const call=async d=>{let r=await fetch("http://127.0.0.1:39157/api/special",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)});assert(r.ok);return r.json()};
 for(const mode of ["formation","market"]){
  const a=await call({action:"create",name:"A",mode,count:5,competition:"Europeo"});
  const b=await call({action:"join",name:"B",mode,code:a.state.code});
  assert.equal(b.state.phase,"play");const q=b.state.question;
  const answer=mode==="formation"?[]:"higher";
  const x=await call({action:"answer",code:a.state.code,token:a.token,round:0,answer});assert.equal(x.state.phase,"play");
  const y=await call({action:"answer",code:a.state.code,token:b.token,round:0,answer});assert.equal(y.state.phase,"reveal");assert(y.state.solution);
  await call({action:"leave",code:a.state.code,token:a.token});
 }
 console.log("Finali, confronto valori e duelli speciali verificati.");
 }catch(e){console.error(e);process.exitCode=1}finally{clearTimeout(timeout);child.kill()}
});
