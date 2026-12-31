const {spawn}=require("node:child_process");
const child=spawn(process.execPath,["server.js"],{env:{...process.env,PORT:"39147"}});
child.stdout.once("data",async()=>{
 try{
 const call=async d=>{let r=await fetch("http://127.0.0.1:39147/api/room",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)});return r.json()};
 const a=await call({action:"create",name:"A",capacity:3});
 const b=await call({action:"join",name:"B",capacity:3,code:a.state.code});
 const c=await call({action:"join",name:"C",capacity:3,code:a.state.code});
 const d=await call({action:"answer",code:a.state.code,token:a.token,round:0,answer:c.state.question.a[0][0]});
 console.log(a.state.phase,b.state.phase,c.state.phase,c.state.players.length,d.state.answered);
 }catch(e){console.error(e)}finally{child.kill()}
});
setTimeout(()=>{child.kill()},8000).unref();
