const {DatabaseSync}=require("node:sqlite");
const crypto=require("node:crypto");
const fs=require("node:fs"),path=require("node:path");
const dbFile=process.env.FOOTQUIZ_DB||path.join(__dirname,"data","footquiz.sqlite");
fs.mkdirSync(path.dirname(dbFile),{recursive:true});
const db=new DatabaseSync(dbFile);
db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    salt TEXT NOT NULL, password_hash TEXT NOT NULL, profile TEXT NOT NULL,
    predictions TEXT NOT NULL DEFAULT '{}', revision INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY, account_id INTEGER NOT NULL, expires INTEGER NOT NULL
  );
`);
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
const passwordHash=(p,s)=>crypto.scryptSync(p,s,64).toString("hex");
const cookie=req=>String(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("footquiz_session="))?.slice("footquiz_session=".length)||"";
function current(req){
  let token=cookie(req);if(!token)return null;
  return db.prepare("SELECT a.* FROM accounts a JOIN sessions s ON a.id=s.account_id WHERE s.token_hash=? AND s.expires>?").get(hash(token),Date.now())||null;
}
function session(res,id){
  let token=crypto.randomBytes(32).toString("hex"),age=30*24*60*60;
  db.prepare("INSERT INTO sessions(token_hash,account_id,expires) VALUES(?,?,?)").run(hash(token),id,Date.now()+age*1000);
  res.setHeader("Set-Cookie","footquiz_session="+token+"; HttpOnly; SameSite=Lax; Path=/; Max-Age="+age+(process.env.FOOTQUIZ_HTTPS==="1"?"; Secure":""));
}
function reply(res,code,data){res.writeHead(code,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(data))}
function view(a){return {username:a.username,profile:JSON.parse(a.profile),predictions:JSON.parse(a.predictions),revision:a.revision}}
function validProfile(p){return p&&typeof p==="object"&&!Array.isArray(p)&&JSON.stringify(p).length<120000&&typeof p.name==="string"&&p.name.length<=24&&Number.isSafeInteger(p.balance)&&p.balance>=0&&Number.isSafeInteger(p.earned)&&p.earned>=0}
async function handle(req,res,route){
  if(req.method==="GET"&&route==="me"){let a=current(req);reply(res,200,{account:a?view(a):null});return}
  if(req.method!=="POST"){reply(res,405,{error:"Metodo non disponibile."});return}
  try{
    let body="";for await(const chunk of req){body+=chunk;if(body.length>250000){reply(res,413,{error:"Dati troppo grandi."});return}}
    let data=JSON.parse(body||"{}");
    if(route==="register"||route==="login"){
      let username=String(data.username||"").trim(),password=String(data.password||"");
      if(!/^[a-zA-Z0-9_]{3,24}$/.test(username)||password.length<8||password.length>128){reply(res,400,{error:"Nome da 3 a 24 caratteri alfanumerici o underscore, password da 8 a 128 caratteri."});return}
      let a=db.prepare("SELECT * FROM accounts WHERE username=?").get(username);
      if(route==="register"){
        if(a){reply(res,409,{error:"Nome utente già utilizzato."});return}
        if(!validProfile(data.profile)){reply(res,400,{error:"Profilo iniziale non valido."});return}
        let salt=crypto.randomBytes(16).toString("hex");
        db.prepare("INSERT INTO accounts(username,salt,password_hash,profile,predictions) VALUES(?,?,?,?,?)").run(username,salt,passwordHash(password,salt),JSON.stringify(data.profile),JSON.stringify(data.predictions||{}));
        a=db.prepare("SELECT * FROM accounts WHERE username=?").get(username);
      }else{
        if(!a||!crypto.timingSafeEqual(Buffer.from(a.password_hash,"hex"),Buffer.from(passwordHash(password,a.salt),"hex"))){reply(res,401,{error:"Nome o password non corretti."});return}
      }
      session(res,a.id);reply(res,200,{account:view(a)});return;
    }
    let a=current(req);if(!a){reply(res,401,{error:"Accedi per continuare."});return}
    if(route==="logout"){
      db.prepare("DELETE FROM sessions WHERE token_hash=?").run(hash(cookie(req)));
      res.setHeader("Set-Cookie","footquiz_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");reply(res,200,{ok:true});return;
    }
    if(route==="save"){
      if(!validProfile(data.profile)||!data.predictions||typeof data.predictions!=="object"||JSON.stringify(data.predictions).length>100000){reply(res,400,{error:"Profilo non valido."});return}
      if(data.revision!==a.revision){reply(res,409,{error:"Il profilo è stato aggiornato su un altro dispositivo."});return}
      db.prepare("UPDATE accounts SET profile=?, predictions=?, revision=revision+1 WHERE id=?").run(JSON.stringify(data.profile),JSON.stringify(data.predictions),a.id);
      reply(res,200,{revision:a.revision+1});return;
    }
    reply(res,404,{error:"Operazione non trovata."});
  }catch{reply(res,400,{error:"Impossibile completare l’operazione."})}
}
module.exports={handle,identity:req=>{const a=current(req);return a?{id:a.id,username:a.username}:null}};
