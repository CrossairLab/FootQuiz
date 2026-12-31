const assert=require("node:assert/strict"),{spawn}=require("node:child_process");
const child=spawn(process.execPath,["server.js"],{env:{...process.env,PORT:"39149"}});
child.stdout.once("data",async()=>{
 try{
  const call=async body=>{let r=await fetch("http://127.0.0.1:39149/api/room",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});return {status:r.status,...await r.json()}};
  let a=await call({action:"create",name:"A",kind:"badge",level:"hard",capacity:2});
  let b=await call({action:"join",name:"B",kind:"badge",code:a.state.code,capacity:2});
  assert.equal(b.state.phase,"play");assert.equal(b.state.totalRounds,10);assert.equal(b.state.question.options.length,5);
  assert.equal(b.state.question.a,undefined);assert(b.state.question.image.endsWith(".svg"));
  let c=await call({action:"answer",code:a.state.code,token:a.token,round:0,answer:b.state.question.options[0]});
  assert(c.state.answered);
  let img=await fetch("http://127.0.0.1:39149/"+b.state.question.image);assert.equal(img.status,200);
  console.log("Duello online degli stemmi con 10 round verificato.");
 }catch(e){console.error(e);process.exitCode=1}finally{child.kill()}
});
setTimeout(()=>child.kill(),10000).unref();
