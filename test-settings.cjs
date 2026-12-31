const assert=require("node:assert/strict"),{spawn}=require("node:child_process");
const S=require("./quiz-settings"),Q=require("./questions"),C=require("./catalog"),{FootTeams,teamRounds}=require("./team-quiz");
assert(C.has("Gonzalo Higuaín"));assert(C.has("Rangers"));
for(const theme of Object.keys(S.themes))for(const level of S.levels)for(const rounds of S.rounds){
 const qs=S.selectQuestions(Q,{theme,level,rounds});
 assert.equal(qs.length,rounds,theme+level);assert.equal(new Set(qs.map(q=>q.q)).size,rounds);
 for(const q of qs)for(const [a] of q.a)assert(C.options(q).some(n=>C.same(n,a)),q.q+" "+a);
 const badges=teamRounds(level,rounds,Math.random,theme);
 assert.equal(badges.length,rounds,theme);assert.equal(new Set(badges.map(q=>q.image)).size,rounds);
 for(const q of badges){assert.equal(q.options.length,5);assert(q.options.includes(q.a[0][0]))}
}
const child=spawn(process.execPath,["server.js"],{env:{...process.env,PORT:"39153"}});
child.stdout.once("data",async()=>{
 try{
 const call=async body=>{let r=await fetch("http://127.0.0.1:39153/api/room",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});return r.json()};
 const a=await call({action:"create",name:"A",capacity:3,theme:"scotland",level:"hard",rounds:7});
 assert.equal(a.state.settings.theme,"scotland");assert.equal(a.state.totalRounds,7);
 const b=await call({action:"join",name:"B",capacity:3,code:a.state.code});
 const c=await call({action:"join",name:"C",capacity:3,code:a.state.code});
 assert.equal(c.state.phase,"play");assert.deepEqual(c.state.settings,a.state.settings);
 const d=await call({action:"create",name:"D",kind:"badge",theme:"scotland",level:"easy",rounds:10});
 const e=await call({action:"join",name:"E",kind:"badge",code:d.state.code});
 assert.equal(e.state.totalRounds,10);assert(FootTeams.some(t=>t.image===e.state.question.image&&t.country==="scotland"));
 console.log("Temi, livelli, round e stanze verificati.");
 }catch(e){console.error(e);process.exitCode=1}finally{child.kill()}
});
setTimeout(()=>child.kill(),10000).unref();

