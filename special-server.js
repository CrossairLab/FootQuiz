const crypto=require("node:crypto"),game=require("./special-games.js"),{marketData}=require("./special-market.js");
const hang=require("./hangman.js");
const rooms=new Map(),duration=30000,reveal=4000;
const token=()=>crypto.randomBytes(16).toString("hex");
function advance(r){
 const now=Date.now();
 if(r.phase==="play"&&(now>=r.deadline||r.players.every(p=>p.answer!==null))){
  r.phase="reveal";r.deadline=now+reveal;
  for(const p of r.players){p.result=game.grade(r.rounds[r.round],p.answer);p.score+=p.result.points;if(r.mode==="market"){p.streak=p.result.points?p.streak+1:0;p.best=Math.max(p.best,p.streak)}}
 }else if(r.phase==="reveal"&&now>=r.deadline){
  if(r.round===r.rounds.length-1){r.phase="end";r.deadline=0}
  else {r.round++;r.phase="play";r.deadline=now+(r.mode==="formation"?180000:duration);for(const p of r.players){p.answer=null;p.result=null}}
 }
}
function view(r,p){
 advance(r);
 const current=r.rounds[r.round];
 if(r.phase==="play"&&r.mode==="formation"&&p.hangRound!==r.round){p.hangRound=r.round;p.hang=hang.create(current.missing.map(i=>current.lineup[i]))}
 const question=r.phase==="play"?game.publicRound(current):null;
 if(question&&r.mode==="formation")question.hang=hang.view(p.hang);
 return {id:r.id,code:r.code,phase:r.phase,round:r.round,total:r.rounds.length,deadline:r.deadline,now:Date.now(),you:p.id,mode:r.mode,level:r.level,dataMode:r.dataMode,
  question,
  solution:r.phase==="reveal"||r.phase==="end"?{round:current,results:r.players.map(x=>x.result)}:null,
  players:r.players.map(x=>({name:x.name,score:x.score,streak:x.streak,best:x.best})),answered:p.answer!==null};
}
function valid(q,a){
 if(q.kind==="market")return a==="higher"||a==="lower";
 return Array.isArray(a)&&a.length===q.missing.length&&a.every(n=>typeof n==="string"&&n.length<=100);
}
async function handle(req,res){
 const send=(status,obj)=>{res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(obj))};
 try{
  if(req.method!=="POST"){send(405,{error:"Metodo non valido"});return}
  let body="";for await(const chunk of req){body+=chunk;if(body.length>20000){send(413,{error:"Richiesta troppo grande"});return}}
  const d=JSON.parse(body);
  if(d.action==="market"){send(200,await marketData());return}
  if(d.action==="create"||d.action==="join"){
   const name=String(d.name||"Giocatore").trim().slice(0,24)||"Giocatore";let r;
   if(d.action==="create"){
    const mode=d.mode==="market"?"market":"formation",count=[10,20].includes(Number(d.count))?Number(d.count):5,level=["easy","normal","hard"].includes(d.level)?d.level:"normal";
    let rounds,dataMode="historical";
    if(mode==="market"){const data=await marketData();dataMode=data.mode;rounds=game.market(count,game.marketPlayers(level))}
    else rounds=game.formation(5,["Mondiale","Europeo","Champions League"].includes(d.competition)?d.competition:"all",Math.random,level);
    if(rounds.length<(mode==="formation"?5:count)){send(503,{error:"Dati insufficienti per la partita."});return}
    let code;do{code=crypto.randomBytes(3).toString("hex").toUpperCase()}while(rooms.has(code));
    r={id:crypto.randomUUID(),code,mode,level,dataMode,rounds,round:0,phase:"wait",deadline:0,created:Date.now(),players:[]};rooms.set(code,r);
   }else{
    r=rooms.get(String(d.code||"").toUpperCase());
    if(!r||r.phase!=="wait"||r.players.length!==1||r.mode!==d.mode){send(400,{error:"Stanza non disponibile."});return}
    if(r.players[0].name.toLowerCase()===name.toLowerCase()){send(400,{error:"Scegli un nome diverso."});return}
   }
   const p={id:r.players.length,token:token(),name,score:0,streak:0,best:0,answer:null,result:null};r.players.push(p);
   if(r.players.length===2){r.phase="play";r.deadline=Date.now()+(r.mode==="formation"?180000:duration)}
   send(200,{token:p.token,state:view(r,p)});return;
  }
  const r=rooms.get(String(d.code||"").toUpperCase()),p=r?.players.find(p=>p.token===d.token);
  if(!p){send(400,{error:"Stanza non disponibile."});return}
  advance(r);
  if(d.action==="guess"&&r.mode==="formation"&&r.phase==="play"&&p.answer===null&&d.round===r.round){
   if(p.hangRound!==r.round){p.hangRound=r.round;p.hang=hang.create(r.rounds[r.round].missing.map(i=>r.rounds[r.round].lineup[i]))}
   if(Number.isInteger(d.index)&&d.index>=0&&d.index<p.hang.length)hang.guess(p.hang,d.index,d.kind,String(d.value||"").slice(0,100));
   if(hang.done(p.hang))p.answer=hang.answers(p.hang);
  }
  if(d.action==="answer"&&r.phase==="play"&&p.answer===null&&d.round===r.round&&valid(r.rounds[r.round],d.answer))p.answer=d.answer;
  if(d.action==="leave"){rooms.delete(r.code);send(200,{ok:true});return}
  send(200,{state:view(r,p)});
 }catch{send(400,{error:"Richiesta non valida."})}
}
setInterval(()=>{for(const [code,r] of rooms)if(Date.now()-r.created>7200000)rooms.delete(code)},60000).unref();
module.exports={handle,valid};
