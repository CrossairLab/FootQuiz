const assert=require("node:assert/strict"),{spawn}=require("node:child_process"),G=require("./special-games"),H=require("./hangman"),P=require("./pitch"),finals=require("./finals-data"),peaks=require("./peaks");
assert(peaks.length>=10);
for(const f of finals)for(const side of [0,1]){
 const rows=P.rows(f.id,side);assert.deepEqual(rows.flat().sort((a,b)=>a-b),Array.from({length:11},(_,i)=>i));
 assert.equal(f.lineups[side].length,11);
}
for(const comp of ["all","Mondiale","Europeo","Champions League"]){
 const rounds=G.formation(5,comp);assert.equal(rounds.length,5);
 for(const r of rounds){
  const q=G.publicRound(r);assert.equal(q.lineup.filter(x=>x===null).length,5);
  assert.equal(G.grade(r,r.missing.map(i=>r.lineup[i])).points,5);assert.equal(G.grade(r,[]).points,0);
  assert.equal(G.grade(r,Array(5).fill(r.lineup[r.missing[0]])).points,1);
 }
}
const h=H.create(["Kylian Mbappé"]);assert(!H.view(h)[0].name);H.guess(h,0,"name","Kylian Mbappe");assert(H.done(h));assert.equal(H.answers(h)[0],"Kylian Mbappé");
const lost=H.create(["Messi"]);for(const c of "ABCDFG")H.guess(lost,0,"letter",c);assert.equal(lost[0].status,"lost");assert.equal(H.answers(lost)[0],"");
for(const r of G.market(10)){const q=G.publicRound(r);assert(!("value" in q.right));assert(!("peakSource" in q.right));assert.equal(G.grade(r,r.answer).points,1)}
let previous=peaks[0];for(let i=0;i<100;i++){const r=G.marketNext(previous);assert.notEqual(r.left.value,r.right.value);assert.equal(r.left.name,previous.name);assert.equal(G.grade(r,r.answer).points,1);previous=r.right}
const child=spawn(process.execPath,["server.js"],{env:{...process.env,PORT:"39157"}});
const timeout=setTimeout(()=>{child.kill();process.exitCode=1;console.error("Timeout")},15000);
child.stdout.once("data",async()=>{
 try{
 const call=async d=>{let r=await fetch("http://127.0.0.1:39157/api/special",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)});assert(r.ok);return r.json()};
 for(const mode of ["formation","market"]){
  const a=await call({action:"create",name:"A",mode,count:5,competition:"Europeo"});
  const b=await call({action:"join",name:"B",mode,code:a.state.code});
  assert.equal(b.state.phase,"play");
  if(mode==="formation"){
   assert(b.state.question.hang.every(x=>x.name===null));
   for(const p of [a,b])for(let i=0;i<5;i++){
    const d=await call({action:"guess",code:a.state.code,token:p.token,round:0,index:i,kind:"skip"});
    if(p===b&&i===4)assert.equal(d.state.phase,"reveal");
   }
  }else{
   await call({action:"answer",code:a.state.code,token:a.token,round:0,answer:"higher"});
   const d=await call({action:"answer",code:a.state.code,token:b.token,round:0,answer:"higher"});assert.equal(d.state.phase,"reveal");
  }
  await call({action:"leave",code:a.state.code,token:a.token});
 }
 console.log("Campo, impiccato, picchi e duelli verificati.");
 }catch(e){console.error(e);process.exitCode=1}finally{clearTimeout(timeout);child.kill()}
});
