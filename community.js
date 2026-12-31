const store=require("./community-store.js"),accounts=require("./accounts.js");
function reply(res,status,data){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(data))}
async function handle(req,res,url){
  const user=accounts.identity(req),id=user?.id;
  try{
    if(url.pathname==="/api/community/visibility"&&["GET","POST"].includes(req.method)){
      if(!id){reply(res,401,{error:"Accedi per gestire la visibilità."});return}
      let value;
      if(req.method==="POST"){let body="";for await(const chunk of req){body+=chunk;if(body.length>1000)throw Error("Richiesta troppo grande.")}value=JSON.parse(body).public;if(typeof value!=="boolean")throw Error("Valore non valido.")}
      reply(res,200,{public:store.visibility(id,value)});return;
    }
    if(req.method==="GET"&&url.pathname==="/api/community/leaderboard"){
      const scope=url.searchParams.get("scope")||"global";
      if(!["global","week","friends"].includes(scope))throw Error("Classifica non valida.");
      reply(res,200,{rows:store.leaderboard(id,scope),weekStart:store.weekStart()});return;
    }
    if(req.method==="GET"&&url.pathname==="/api/community/friends"){
      if(!id){reply(res,401,{error:"Accedi per gestire gli amici."});return}
      reply(res,200,{friends:store.friends(id)});return;
    }
    if(req.method==="POST"&&url.pathname==="/api/community/friends"){
      if(!id){reply(res,401,{error:"Accedi per gestire gli amici."});return}
      let body="";for await(const chunk of req){body+=chunk;if(body.length>1000)throw Error("Richiesta troppo grande.")}
      const data=JSON.parse(body);reply(res,200,{friends:store.follow(id,data.username,data.remove===true)});return;
    }
    reply(res,404,{error:"Pagina non trovata."});
  }catch(e){reply(res,400,{error:e.message||"Operazione non riuscita."})}
}
module.exports={handle,...store};
