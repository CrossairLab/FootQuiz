const snapshot=require("./market-snapshot.js");
let cache=null;
async function marketData(){
 const token=process.env.SPORTMONKS_TOKEN;
 if(!token)return {mode:"historical",players:snapshot};
 if(cache&&Date.now()-cache.time<600000)return cache.data;
 try{
  const url=new URL("https://api.sportmonks.com/v3/football/expected-transfer-values");
  url.searchParams.set("api_token",token);url.searchParams.set("include","player");url.searchParams.set("per_page","100");
  const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error("Valori non disponibili");
  const body=await response.json();
  const players=(body.data||[]).filter(v=>v.value>0&&v.player?.display_name&&v.player?.image_path?.startsWith("https://"))
   .map(v=>({name:v.player.display_name,image:v.player.image_path,value:v.value,year:v.as_of_date||v.month,source:"https://www.sportmonks.com/football-api/sportmonks-expected-transfer-value/",artist:"Sportmonks",license:"Dati Sportmonks"}));
  if(new Set(players.map(p=>p.value)).size<2||new Set(players.map(p=>p.name)).size<4)throw Error("Dati insufficienti");
  const data={mode:"live",players};cache={time:Date.now(),data};return data;
 }catch{return {mode:"historical",players:snapshot,notice:"Fonte live non disponibile. Sono mostrate stime storiche."}}
}
module.exports={marketData};
