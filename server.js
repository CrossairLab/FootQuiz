const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const questions = require("./questions.js");
const settings=require("./quiz-settings.js");
const catalog = require("./catalog.js");
const football = require("./football.js");
const accounts = require("./accounts.js");
const community=require("./community.js");
const {FootTeams,teamRounds}=require("./team-quiz.js");
const rooms = new Map();
const duration = 20000, reveal = 6000, triviaCount = 5, badgeCount = 10;
const shuffle = list => { const a = [...list]; for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a };
function advance(r) {
  const now=Date.now();
  if(r.phase==="play" && (now>=r.deadline || r.players.every(p=>p.answer!==null))){
    r.phase="reveal";r.deadline=now+reveal;
    r.players.forEach(p=>{p.last=p.answer;const a=r.questions[r.round].a.find(a=>catalog.same(a[0],p.answer));p.points=a?a[1]:0;p.score+=p.points});
  } else if(r.phase==="reveal" && now>=r.deadline){
    if(r.round===r.questions.length-1){r.phase="end";r.deadline=0}
    else {r.round++;r.phase="play";r.deadline=now+duration;r.players.forEach(p=>{p.answer=null;p.last=null})}
  }
}
function state(r,token){
  advance(r);
  if(r.phase==="end"&&!r.recorded){community.record(r);r.recorded=true}
  const p=r.players.find(p=>p.token===token);
  return {matchId:r.matchId,code:r.code,settings:r.settings,phase:r.phase,round:r.round,totalRounds:r.questions.length,deadline:r.deadline,now:Date.now(),you:p.id,
    players:r.players.map(x=>({id:x.id,name:x.name,title:x.title,icon:x.icon,photo:x.photo,score:x.score,points:x.points||0,answer:r.phase==="reveal"||r.phase==="end"?x.last:null})),
    question:r.phase==="play"?(r.kind==="badge"?{type:"badge",q:r.questions[r.round].q,image:r.questions[r.round].image,options:r.questions[r.round].options}:r.questions[r.round]):null,badgeAnswer:r.kind==="badge"&&r.phase==="reveal"?r.questions[r.round].a[0][0]:null,answered:p.answer!==null};
}
function respond(res,status,data){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(data))}
function add(r,name,title,icon,photo,accountId){const token=crypto.randomBytes(18).toString("hex");r.players.push({token,id:r.players.length,name,accountId,title:String(title||"Esordiente").slice(0,40),icon:String(icon||"⚽").slice(0,8),photo:typeof photo==="string"&&photo.startsWith("data:image/jpeg;base64,")&&photo.length<100000?photo:"",score:0,answer:null,last:null});return token}
function start(r){if(r.players.length===r.capacity){r.phase="play";r.deadline=Date.now()+duration}}
const files={"/":"index.html","/index.html":"index.html","/style.css":"style.css","/app.js":"app.js","/player-archive.js":"player-archive.js","/portraits-data.js":"portraits-data.js","/career-mystery.js":"career-mystery.js","/career-mystery-ui.js":"career-mystery-ui.js","/player-silhouette.svg":"player-silhouette.svg","/transfers-data.js":"transfers-data.js","/transfer-quiz.js":"transfer-quiz.js","/transfer-ui.js":"transfer-ui.js","/finals-data.js":"finals-data.js","/market-snapshot.js":"market-snapshot.js","/special-games.js":"special-games.js","/foottris-trophy.svg":"foottris-trophy.svg","/foottris-data.js":"foottris-data.js","/foottris.js":"foottris.js","/foottris-ui.js":"foottris-ui.js","/peaks.js":"peaks.js","/pitch.js":"pitch.js","/hangman.js":"hangman.js","/pitch-ui.js":"pitch-ui.js","/special-ui.js":"special-ui.js","/careers.js":"careers.js","/quiz-settings.js":"quiz-settings.js","/quiz-ui.js":"quiz-ui.js","/profile.js":"profile.js","/questions.js":"questions.js","/catalog.js":"catalog.js","/team-quiz.js":"team-quiz.js","/predictions.js":"predictions.js","/account.js":"account.js","/logo.png":"logo.png","/home-ui.js":"home-ui.js","/stadium.svg":"stadium.svg","/community-ui.js":"community-ui.js","/music-player.js":"music-player.js","/audio/xxxtentacion-moonlight.mp3":"audio/xxxtentacion-moonlight.mp3","/audio/binki-landline.mp3":"audio/binki-landline.mp3","/audio/joy-crookes-feet-dont-fail-me-now.mp3":"audio/joy-crookes-feet-dont-fail-me-now.mp3"};
const types={".webmanifest":"application/manifest+json",".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".png":"image/png",".svg":"image/svg+xml",".jpg":"image/jpeg",".mp3":"audio/mpeg"};
http.createServer(async(req,res)=>{
  const url=new URL(req.url,"http://localhost");
  if(req.method==="GET" && ["/pwa-icons/icon-180.png","/pwa-icons/icon-192.png","/pwa-icons/icon-512.png","/manifest.webmanifest","/server-pwa.js","/server-sw.js"].includes(url.pathname)){const file=url.pathname.slice(1);res.writeHead(200,{"Content-Type":types[path.extname(file)]});fs.createReadStream(path.join(__dirname,file)).pipe(res);return}
  if(req.method==="GET"&&url.pathname==="/api/status"){respond(res,200,{ok:true});return}
  if(url.pathname==="/api/foottris"){await require("./foottris-server.js").handle(req,res);return}
  if(url.pathname==="/api/career-mystery"){await require("./career-mystery-server.js").handle(req,res);return}
  if(url.pathname==="/api/special"){await require("./special-server.js").handle(req,res);return}
  if(req.method==="GET"&&/^\/portraits\/[a-z0-9-]+\.jpg$/.test(url.pathname)){const file=path.join(__dirname,url.pathname);if(!fs.existsSync(file)){respond(res,404,{error:"Immagine non trovata"});return}res.writeHead(200,{"Content-Type":"image/jpeg"});fs.createReadStream(file).pipe(res);return}
  if(url.pathname.startsWith("/api/community/")){await community.handle(req,res,url);return}
  if(url.pathname.startsWith("/api/account/")){
    await accounts.handle(req,res,url.pathname.slice("/api/account/".length));return;
  }  if(req.method==="GET"&&url.pathname.startsWith("/api/football/")){
    try{
      const route=url.pathname.slice("/api/football/".length);
      let result;
      if(route==="feed")result=await football.feed();
      else if(/^standings\/[A-Z0-9]+$/.test(route))result=await football.standings(route.split("/")[1]);
      else if(/^match\/(?:espn-)?\d+$/.test(route))result=await football.detail(route.split("/")[1]);
      else{respond(res,404,{error:"Dati non trovati."});return}
      respond(res,200,result);
    }catch(e){respond(res,503,{error:e.message||"Dati non disponibili."})}return;
  }  if(req.method==="GET"&&FootTeams.some(t=>"/"+t.image===url.pathname)){res.writeHead(200,{"Content-Type":"image/svg+xml"});fs.createReadStream(path.join(__dirname,url.pathname.slice(1))).pipe(res);return}
  if(req.method==="GET" && files[url.pathname]){
    const file=files[url.pathname];res.writeHead(200,{"Content-Type":types[path.extname(file)]});fs.createReadStream(path.join(__dirname,file)).pipe(res);return;
  }
  if(req.method!=="POST"||url.pathname!=="/api/room"){respond(res,404,{error:"Pagina non trovata"});return}
  try{
    let body="";for await(const chunk of req){body+=chunk;if(body.length>120000){respond(res,413,{error:"Richiesta troppo grande"});return}}
    const data=JSON.parse(body);
    if(data.action==="create"||data.action==="join"||data.action==="matchmake"){
      const name=String(data.name||"").trim().slice(0,24);
      if(!name){respond(res,400,{error:"Inserisci il tuo nome."});return}
      let r;
      const config=settings.normalize({...data,rounds:data.rounds??(data.kind==="badge"?badgeCount:triviaCount)});
      const makeQuestions=kind=>kind==="badge"?teamRounds(config.level,config.rounds,Math.random,config.theme):settings.selectQuestions(questions,config);
      const identity=accounts.identity(req),rating=community.rankingRating(identity?.id);
      if(data.action==="matchmake"){
        const kind=data.kind==="badge"?"badge":"trivia",level=["easy","normal","hard"].includes(data.level)?data.level:"normal";
        r=[...rooms.values()].find(x=>x.matchmaking&&x.phase==="wait"&&x.kind===kind&&x.settings?.level===config.level&&x.settings?.theme===config.theme&&x.settings?.rounds===config.rounds&&x.players.length===1&&
          x.players[0].name.toLowerCase()!==name.toLowerCase()&&(!identity||x.players[0].accountId!==identity.id)&&
          (Math.abs(x.rating-rating)<=250||Date.now()-x.created>30000));
        if(!r){
          let code;do{code=crypto.randomBytes(3).toString("hex").toUpperCase()}while(rooms.has(code));
          r={matchId:crypto.randomUUID(),code,kind,capacity:2,players:[],phase:"wait",round:0,deadline:0,
            questions:makeQuestions(kind),settings:config,
            created:Date.now(),matchmaking:true,rating,level};rooms.set(code,r);
        }
      }else if(data.action==="create"){
        let code;do{code=crypto.randomBytes(3).toString("hex").toUpperCase()}while(rooms.has(code));
        const kind=data.kind==="badge"?"badge":"trivia",level=["easy","normal","hard"].includes(data.level)?data.level:"normal";
        r={matchId:crypto.randomUUID(),code,kind,capacity:kind==="badge"?2:data.capacity===3?3:2,players:[],phase:"wait",round:0,deadline:0,questions:makeQuestions(kind),settings:config,created:Date.now()};rooms.set(code,r);
      }else{
        r=rooms.get(String(data.code||"").toUpperCase());
        if(!r||r.phase!=="wait"||r.players.length>=r.capacity||r.capacity!==(data.capacity===3?3:2)||r.kind!==(data.kind==="badge"?"badge":"trivia")){respond(res,400,{error:"Stanza inesistente o già iniziata."});return}
        if(r.players.some(p=>p.name.toLowerCase()===name.toLowerCase())){respond(res,400,{error:"Scegli un nome diverso dagli altri."});return}
      }
      const token=add(r,name,data.title,data.icon,data.photo,identity?.id||null);start(r);respond(res,200,{token,state:state(r,token)});return;
    }
    const r=rooms.get(String(data.code||"").toUpperCase());
    const p=r?.players.find(p=>p.token===data.token);
    if(!r||!p){respond(res,400,{error:"Stanza non disponibile."});return}
    advance(r);
    if(data.action==="answer" && r.phase==="play" && p.answer===null && data.round===r.round){
      const answer=String(data.answer||"");
      if(answer===""||(r.kind==="badge"?r.questions[r.round].options:catalog.options(r.questions[r.round])).includes(answer))p.answer=answer||"—";
    }
    if(data.action==="leave"){
      if(r.phase==="wait"){rooms.delete(r.code)}
      else {p.answer=p.answer??"—"}
      respond(res,200,{ok:true});return;
    }
    respond(res,200,{state:state(r,data.token)});
  }catch{respond(res,400,{error:"Richiesta non valida."})}
}).listen(Number(process.env.PORT)||3000,process.env.HOST||"0.0.0.0",()=>console.log("FootQuiz disponibile su http://localhost:"+(process.env.PORT||3000)));
setInterval(()=>{for(const [code,r] of rooms){if(Date.now()-r.created>2*60*60*1000 || (r.phase==="wait"&&Date.now()-r.created>15*60*1000))rooms.delete(code)}},60000).unref();
