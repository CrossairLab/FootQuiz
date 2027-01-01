const crypto=require("node:crypto"),G=require("./foottris.js");
const rooms=new Map(),turnTime=45000;
function advance(r){if(r.phase==="play"&&!r.board.winner&&Date.now()>=r.deadline){G.pass(r.board);r.deadline=Date.now()+turnTime}}
function view(r,p){advance(r);return {code:r.code,phase:r.phase,level:r.level,you:p.mark,players:r.players.map(x=>({name:x.name,mark:x.mark})),board:r.phase==="wait"?null:r.board,deadline:r.deadline,now:Date.now()}}
async function handle(req,res){
 const send=(status,data)=>{res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(data))};
 try{
  if(req.method!=="POST"){send(405,{error:"Metodo non valido."});return}
  let body="";for await(const chunk of req){body+=chunk;if(body.length>8000){send(413,{error:"Richiesta troppo grande."});return}}
  const d=JSON.parse(body);
  if(d.action==="create"||d.action==="join"){
   const name=String(d.name||"").trim().slice(0,24);if(!name){send(400,{error:"Inserisci il tuo nome."});return}
   let r;
   if(d.action==="create"){
    const level=["easy","normal","hard"].includes(d.level)?d.level:"normal";let code;
    do{code=crypto.randomBytes(3).toString("hex").toUpperCase()}while(rooms.has(code));
    r={code,level,board:G.create(level),phase:"wait",players:[],deadline:0,created:Date.now()};rooms.set(code,r);
   }else{
    r=rooms.get(String(d.code||"").toUpperCase());
    if(!r||r.phase!=="wait"||r.players[0]?.name.toLowerCase()===name.toLowerCase()){send(400,{error:"Stanza non disponibile o nome già usato."});return}
   }
   const p={name,mark:r.players.length?"O":"X",token:crypto.randomBytes(16).toString("hex")};r.players.push(p);
   if(r.players.length===2){r.phase="play";r.deadline=Date.now()+turnTime}
   send(200,{token:p.token,state:view(r,p)});return;
  }
  const r=rooms.get(String(d.code||"").toUpperCase()),p=r?.players.find(x=>x.token===d.token);
  if(!p){send(400,{error:"Stanza non disponibile."});return}
  if(d.action==="leave"){rooms.delete(r.code);send(200,{ok:true});return}
  advance(r);
  if(d.action==="pass"){
   if(r.phase!=="play"||r.board.winner||r.board.turn!==p.mark){send(400,{error:"Non è il tuo turno."});return}
   G.pass(r.board);r.deadline=Date.now()+turnTime;
  }
  if(d.action==="move"){
   if(r.phase!=="play"||r.board.winner||r.board.turn!==p.mark){send(400,{error:"Non è il tuo turno."});return}
   const result=G.move(r.board,d.cell,String(d.name||"").slice(0,100));
   if(!result.changed){send(400,{error:"Casella non disponibile."});return}
   r.deadline=Date.now()+turnTime;
  }
  send(200,{state:view(r,p)});
 }catch{send(400,{error:"Richiesta non valida."})}
}
setInterval(()=>{for(const [code,r] of rooms)if(Date.now()-r.created>7200000)rooms.delete(code)},60000).unref();
module.exports={handle};
