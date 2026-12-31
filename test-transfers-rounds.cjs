const assert=require("node:assert/strict"),{spawn}=require("node:child_process");
const T=require("./transfer-quiz"),C=require("./catalog");
assert(T.data.players.length>40000);
for(const theme of ["all","serieA","liga","premier","bundes","ligue1","scotland"]){
 for(const level of ["easy","normal","hard"]){
  const qs=T.select(theme,level,30);assert.equal(qs.length,30);
  for(const q of qs){assert(q.a.length);assert(q.a.every(([n])=>C.options(q).includes(n)));assert(C.candidates(q,q.a[0][0]).includes(q.a[0][0]))}
 }
}
const child=spawn(process.execPath,["server.js"],{env:{...process.env,PORT:"39156"}});
const timeout=setTimeout(()=>{child.kill();console.error("Timeout");process.exitCode=1},15000);
child.stdout.once("data",async()=>{
 try{
 const call=async d=>{const r=await fetch("http://127.0.0.1:39156/api/room",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)});assert(r.ok);return r.json()};
 const a=await call({action:"create",name:"A",capacity:3,rounds:3});
 const b=await call({action:"join",name:"B",capacity:3,code:a.state.code});
 const c=await call({action:"join",name:"C",capacity:3,code:a.state.code});
 assert.equal(c.state.phase,"play");
 const answer=(p,value)=>call({action:"answer",code:a.state.code,token:p.token,round:0,answer:value});
 const first=await answer(a,"");assert.equal(first.state.phase,"play");
 const second=await answer(b,"");assert.equal(second.state.phase,"play");
 const last=await answer(c,"");assert.equal(last.state.phase,"reveal");assert(last.state.deadline>Date.now());
 assert.equal(last.state.players.length,3);assert(last.state.players.every(p=>p.answer==="—"));
 const repeat=await call({action:"state",code:a.state.code,token:a.token});assert.equal(repeat.state.phase,"reveal");
 const d=await call({action:"create",name:"D",kind:"badge"});
 const e=await call({action:"join",name:"E",kind:"badge",code:d.state.code});
 const x=await call({action:"answer",code:d.state.code,token:d.token,round:0,answer:e.state.question.options[0]});
 assert.equal(x.state.phase,"play");
 const y=await call({action:"answer",code:d.state.code,token:e.token,round:0,answer:""});assert.equal(y.state.phase,"reveal");
 console.log("Trasferimenti e chiusura anticipata di duelli e triangolari verificati.");
 }catch(e){console.error(e);process.exitCode=1}finally{clearTimeout(timeout);child.kill()}
});
